const { pool } = require('../config/db');
const config = require('../config/env');
const { attachVariantsToProducts } = require('./productController');
const whatsappService = require('../services/whatsappService');

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

async function getDashboardStats(req, res, next) {
  try {
    const [[orderTotals]] = await pool.query(`
      SELECT
        COUNT(*) AS totalOrders,
        COALESCE(SUM(CASE WHEN order_status NOT IN ('Cancelled', 'Rejected') THEN total_amount ELSE 0 END), 0) AS totalRevenue,
        COALESCE(SUM(CASE WHEN DATE(created_at) = CURDATE() AND order_status NOT IN ('Cancelled', 'Rejected') THEN total_amount ELSE 0 END), 0) AS dailyRevenue,
        COALESCE(SUM(CASE WHEN created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) AND order_status NOT IN ('Cancelled', 'Rejected') THEN total_amount ELSE 0 END), 0) AS weeklyRevenue,
        COALESCE(SUM(CASE WHEN YEAR(created_at) = YEAR(CURDATE()) AND MONTH(created_at) = MONTH(CURDATE()) AND order_status NOT IN ('Cancelled', 'Rejected') THEN total_amount ELSE 0 END), 0) AS monthlyRevenue,
        SUM(CASE WHEN order_status = 'Pending' THEN 1 ELSE 0 END) AS pendingOrders,
        SUM(CASE WHEN order_status = 'Delivered' THEN 1 ELSE 0 END) AS deliveredOrders
      FROM orders
    `);

    const [[customerTotals]] = await pool.query('SELECT COUNT(*) AS totalCustomers FROM users');
    const [[productTotals]] = await pool.query('SELECT COUNT(*) AS totalProducts FROM products WHERE is_archived = 0');

    const [[inventorySummary]] = await pool.query(`
      SELECT
        COUNT(*) AS totalSkus,
        SUM(CASE WHEN GREATEST(0, current_stock - reserved_stock) = 0 THEN 1 ELSE 0 END) AS outOfStockCount,
        SUM(CASE WHEN GREATEST(0, current_stock - reserved_stock) > 0 AND GREATEST(0, current_stock - reserved_stock) <= low_stock_threshold THEN 1 ELSE 0 END) AS lowStockCount
      FROM inventory inv
      JOIN products p ON p.id = inv.product_id AND p.is_archived = 0
    `);

    const [recentOrders] = await pool.query(`
      SELECT id, order_number, customer_name, customer_phone, total_amount, order_status, payment_method, payment_status, created_at
      FROM orders
      ORDER BY created_at DESC
      LIMIT 8
    `);

    const [statusBreakdown] = await pool.query(`
      SELECT order_status AS status, COUNT(*) AS count
      FROM orders
      GROUP BY order_status
    `);

    const [categoryBreakdown] = await pool.query(`
      SELECT
        COALESCE(c.name, 'Other') AS category,
        COALESCE(SUM(oi.line_total), 0) AS revenue,
        COALESCE(SUM(oi.quantity), 0) AS units
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id AND o.order_status NOT IN ('Cancelled', 'Rejected')
      LEFT JOIN products p ON p.id = oi.product_id
      LEFT JOIN categories c ON c.id = p.category_id
      GROUP BY COALESCE(c.name, 'Other')
    `);

    const [dailySales] = await pool.query(`
      SELECT
        DATE_FORMAT(created_at, '%Y-%m-%d') AS day,
        DATE_FORMAT(created_at, '%d %b') AS label,
        COUNT(*) AS orders,
        COALESCE(SUM(CASE WHEN order_status NOT IN ('Cancelled', 'Rejected') THEN total_amount ELSE 0 END), 0) AS revenue
      FROM orders
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d'), DATE_FORMAT(created_at, '%d %b')
      ORDER BY day ASC
    `);

    const [monthlySales] = await pool.query(`
      SELECT
        DATE_FORMAT(created_at, '%Y-%m') AS monthKey,
        DATE_FORMAT(created_at, '%b %Y') AS label,
        COUNT(*) AS orders,
        COALESCE(SUM(CASE WHEN order_status NOT IN ('Cancelled', 'Rejected') THEN total_amount ELSE 0 END), 0) AS revenue
      FROM orders
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m'), DATE_FORMAT(created_at, '%b %Y')
      ORDER BY monthKey ASC
    `);

    const [topProducts] = await pool.query(`
      SELECT
        oi.product_name AS name,
        SUM(oi.quantity) AS unitsSold,
        SUM(oi.line_total) AS revenue
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id AND o.order_status NOT IN ('Cancelled', 'Rejected')
      GROUP BY oi.product_name
      ORDER BY unitsSold DESC
      LIMIT 6
    `);

    res.json({
      summary: {
        totalOrders: Number(orderTotals.totalOrders || 0),
        totalRevenue: Number(orderTotals.totalRevenue || 0),
        dailyRevenue: Number(orderTotals.dailyRevenue || 0),
        weeklyRevenue: Number(orderTotals.weeklyRevenue || 0),
        monthlyRevenue: Number(orderTotals.monthlyRevenue || 0),
        totalCustomers: Number(customerTotals.totalCustomers || 0),
        totalProducts: Number(productTotals.totalProducts || 0),
        pendingOrders: Number(orderTotals.pendingOrders || 0),
        deliveredOrders: Number(orderTotals.deliveredOrders || 0),
        lowStockCount: Number(inventorySummary?.lowStockCount || 0),
        outOfStockCount: Number(inventorySummary?.outOfStockCount || 0),
        totalSkus: Number(inventorySummary?.totalSkus || 0),
      },
      recentOrders,
      charts: {
        statusBreakdown,
        categoryBreakdown,
        dailySales,
        monthlySales,
        topProducts,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function adminUploadImage(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: 'Please select an image file to upload.' });
  }
  const imageUrl = `/uploads/${req.file.filename}`;
  res.status(201).json({
    message: 'Image uploaded successfully.',
    imageUrl,
  });
}

async function adminListProducts(req, res, next) {
  try {
    const { search, categoryId, availability, includeArchived } = req.query;
    const conditions = [];
    const params = [];

    if (includeArchived !== 'true') {
      conditions.push('p.is_archived = 0');
    }
    if (search && search.trim()) {
      conditions.push('(p.name LIKE ? OR p.short_description LIKE ?)');
      const term = `%${search.trim()}%`;
      params.push(term, term);
    }
    if (categoryId && categoryId !== 'ALL') {
      conditions.push('p.category_id = ?');
      params.push(Number(categoryId));
    }
    if (availability === 'available') {
      conditions.push('p.is_available = 1');
    } else if (availability === 'unavailable') {
      conditions.push('p.is_available = 0');
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${where}
       ORDER BY p.id DESC`,
      params
    );
    const products = await attachVariantsToProducts(rows);
    res.json({ products });
  } catch (err) {
    next(err);
  }
}

async function adminCreateProduct(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const {
      categoryId,
      name,
      shortDescription,
      description,
      ingredients,
      spiceLevel,
      spiceCustomizationEnabled,
      isSpiceMandatory,
      spiceOptions,
      spiceExtraCharges,
      promoLabel,
      discountPercent,
      isCombo,
      isSamplePrice,
      imageUrl,
      isBestSeller,
      isFeatured,
      isAvailable,
      variants,
    } = req.body;

    if (!Array.isArray(variants) || variants.length === 0) {
      return res.status(400).json({ message: 'At least one quantity/price option is required.' });
    }

    let baseSlug = slugify(name);
    if (!baseSlug) baseSlug = `product-${Date.now()}`;
    const [existingSlug] = await pool.query('SELECT id FROM products WHERE slug = ?', [baseSlug]);
    const finalSlug = existingSlug.length > 0 ? `${baseSlug}-${Date.now()}` : baseSlug;

    const spiceOptionsJson = JSON.stringify(
      Array.isArray(spiceOptions) && spiceOptions.length > 0
        ? spiceOptions
        : ['Mild', 'Medium', 'Spicy', 'Extra Spicy']
    );
    const spiceExtraChargesJson = JSON.stringify(
      spiceExtraCharges && typeof spiceExtraCharges === 'object' ? spiceExtraCharges : {}
    );

    await conn.beginTransaction();

    const [prodRes] = await conn.query(
      `INSERT INTO products (
        category_id, name, slug, short_description, description, ingredients,
        spice_level, spice_customization_enabled, is_spice_mandatory,
        spice_options_json, spice_extra_charges_json,
        promo_label, discount_percent, is_combo, is_sample_price,
        image_url, is_best_seller, is_featured, is_available, is_archived
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        Number(categoryId),
        name.trim(),
        finalSlug,
        shortDescription.trim(),
        description.trim(),
        ingredients.trim(),
        spiceLevel || 'Spicy',
        spiceCustomizationEnabled !== false ? 1 : 0,
        isSpiceMandatory !== false ? 1 : 0,
        spiceOptionsJson,
        spiceExtraChargesJson,
        (promoLabel || '').trim(),
        Math.min(90, Math.max(0, Number(discountPercent || 0))),
        isCombo ? 1 : 0,
        isSamplePrice ? 1 : 0,
        imageUrl.trim(),
        isBestSeller ? 1 : 0,
        isFeatured ? 1 : 0,
        isAvailable !== false ? 1 : 0,
      ]
    );

    const productId = prodRes.insertId;
    for (let i = 0; i < variants.length; i++) {
      const v = variants[i];
      const stockVal = v.stockQty !== undefined ? Number(v.stockQty) : 30;
      const [varRes] = await conn.query(
        `INSERT INTO product_variants (
          product_id, label, weight_grams, price, stock_qty, is_available, display_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          productId,
          String(v.label).trim(),
          v.weightGrams ? Number(v.weightGrams) : null,
          Number(v.price),
          stockVal,
          v.isAvailable !== false ? 1 : 0,
          i + 1,
        ]
      );

      await conn.query(
        `INSERT INTO inventory (product_id, variant_id, current_stock, reserved_stock, sold_quantity, low_stock_threshold)
         VALUES (?, ?, ?, 0, 0, ?)`,
        [productId, varRes.insertId, stockVal, Number(v.lowStockThreshold || 5)]
      );
    }

    await conn.commit();

    const [created] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`,
      [productId]
    );
    const [enriched] = await attachVariantsToProducts(created);

    res.status(201).json({
      message: 'Product created successfully.',
      product: enriched,
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

async function adminUpdateProduct(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const productId = Number(req.params.id);
    const {
      categoryId,
      name,
      shortDescription,
      description,
      ingredients,
      spiceLevel,
      spiceCustomizationEnabled,
      isSpiceMandatory,
      spiceOptions,
      spiceExtraCharges,
      promoLabel,
      discountPercent,
      isCombo,
      isSamplePrice,
      imageUrl,
      isBestSeller,
      isFeatured,
      isAvailable,
      variants,
    } = req.body;

    const [existing] = await pool.query('SELECT id FROM products WHERE id = ?', [productId]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const spiceOptionsJson = JSON.stringify(
      Array.isArray(spiceOptions) && spiceOptions.length > 0
        ? spiceOptions
        : ['Mild', 'Medium', 'Spicy', 'Extra Spicy']
    );
    const spiceExtraChargesJson = JSON.stringify(
      spiceExtraCharges && typeof spiceExtraCharges === 'object' ? spiceExtraCharges : {}
    );

    await conn.beginTransaction();

    await conn.query(
      `UPDATE products SET
        category_id = ?, name = ?, short_description = ?, description = ?,
        ingredients = ?, spice_level = ?,
        spice_customization_enabled = ?, is_spice_mandatory = ?,
        spice_options_json = ?, spice_extra_charges_json = ?,
        promo_label = ?, discount_percent = ?, is_combo = ?, is_sample_price = ?,
        image_url = ?, is_best_seller = ?, is_featured = ?, is_available = ?
      WHERE id = ?`,
      [
        Number(categoryId),
        name.trim(),
        shortDescription.trim(),
        description.trim(),
        ingredients.trim(),
        spiceLevel || 'Spicy',
        spiceCustomizationEnabled !== false ? 1 : 0,
        isSpiceMandatory !== false ? 1 : 0,
        spiceOptionsJson,
        spiceExtraChargesJson,
        (promoLabel || '').trim(),
        Math.min(90, Math.max(0, Number(discountPercent || 0))),
        isCombo ? 1 : 0,
        isSamplePrice ? 1 : 0,
        imageUrl.trim(),
        isBestSeller ? 1 : 0,
        isFeatured ? 1 : 0,
        isAvailable ? 1 : 0,
        productId,
      ]
    );

    if (Array.isArray(variants) && variants.length > 0) {
      const incomingIds = variants.filter((v) => v.id).map((v) => Number(v.id));
      if (incomingIds.length > 0) {
        await conn.query(
          'DELETE FROM product_variants WHERE product_id = ? AND id NOT IN (?)',
          [productId, incomingIds]
        );
      } else {
        await conn.query('DELETE FROM product_variants WHERE product_id = ?', [productId]);
      }

      for (let i = 0; i < variants.length; i++) {
        const v = variants[i];
        const stockVal = v.stockQty !== undefined ? Number(v.stockQty) : 30;
        if (v.id) {
          await conn.query(
            `UPDATE product_variants SET
              label = ?, weight_grams = ?, price = ?, stock_qty = ?, is_available = ?, display_order = ?
             WHERE id = ? AND product_id = ?`,
            [
              String(v.label).trim(),
              v.weightGrams ? Number(v.weightGrams) : null,
              Number(v.price),
              stockVal,
              v.isAvailable !== false ? 1 : 0,
              i + 1,
              Number(v.id),
              productId,
            ]
          );

          await conn.query(
            `INSERT INTO inventory (product_id, variant_id, current_stock, reserved_stock, sold_quantity)
             VALUES (?, ?, ?, 0, 0)
             ON DUPLICATE KEY UPDATE current_stock = VALUES(current_stock)`,
            [productId, Number(v.id), stockVal]
          );
        } else {
          const [varRes] = await conn.query(
            `INSERT INTO product_variants (
              product_id, label, weight_grams, price, stock_qty, is_available, display_order
            ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              productId,
              String(v.label).trim(),
              v.weightGrams ? Number(v.weightGrams) : null,
              Number(v.price),
              stockVal,
              v.isAvailable !== false ? 1 : 0,
              i + 1,
            ]
          );
          await conn.query(
            `INSERT INTO inventory (product_id, variant_id, current_stock, reserved_stock, sold_quantity)
             VALUES (?, ?, ?, 0, 0)`,
            [productId, varRes.insertId, stockVal]
          );
        }
      }
    }

    await conn.commit();

    const [updated] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`,
      [productId]
    );
    const [enriched] = await attachVariantsToProducts(updated);

    res.json({
      message: 'Product updated successfully.',
      product: enriched,
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

async function adminDeleteProduct(req, res, next) {
  try {
    const productId = Number(req.params.id);
    const [prod] = await pool.query('SELECT id, name FROM products WHERE id = ?', [productId]);
    if (prod.length === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    // Preserve historical order records by archiving instead of destroying ordered products
    const [history] = await pool.query(
      'SELECT COUNT(*) AS count FROM order_items WHERE product_id = ?',
      [productId]
    );

    if (Number(history[0].count) > 0) {
      await pool.query(
        'UPDATE products SET is_archived = 1, is_available = 0 WHERE id = ?',
        [productId]
      );
      return res.json({
        archived: true,
        message: `"${prod[0].name}" has existing order history, so it was archived and hidden from the store instead of deleting historical records.`,
      });
    }

    await pool.query('DELETE FROM products WHERE id = ?', [productId]);
    res.json({
      archived: false,
      message: `"${prod[0].name}" deleted permanently.`,
    });
  } catch (err) {
    next(err);
  }
}

// CATEGORIES MANAGEMENT
async function adminListCategories(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT c.*, COUNT(p.id) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id AND p.is_archived = 0
      GROUP BY c.id
      ORDER BY c.display_order ASC, c.id ASC
    `);
    res.json({ categories: rows });
  } catch (err) {
    next(err);
  }
}

async function adminSaveCategory(req, res, next) {
  try {
    const { id, name, description, display_order, is_active } = req.body;
    const cleanSlug = slugify(name);
    if (id) {
      await pool.query(
        `UPDATE categories SET name = ?, slug = ?, description = ?, display_order = ?, is_active = ?
         WHERE id = ?`,
        [name.trim(), cleanSlug, (description || '').trim(), Number(display_order || 0), is_active ? 1 : 0, id]
      );
    } else {
      await pool.query(
        `INSERT INTO categories (name, slug, description, display_order, is_active)
         VALUES (?, ?, ?, ?, ?)`,
        [name.trim(), cleanSlug, (description || '').trim(), Number(display_order || 0), is_active !== false ? 1 : 0]
      );
    }
    const [categories] = await pool.query('SELECT * FROM categories ORDER BY display_order ASC, id ASC');
    res.json({ message: 'Category saved successfully.', categories });
  } catch (err) {
    next(err);
  }
}

async function adminDeleteCategory(req, res, next) {
  try {
    const [used] = await pool.query(
      'SELECT COUNT(*) AS cnt FROM products WHERE category_id = ? AND is_archived = 0',
      [req.params.id]
    );
    if (Number(used[0].cnt) > 0) {
      return res.status(400).json({
        message: 'Cannot delete a category that still contains active products. Reassign products first.',
      });
    }
    await pool.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
}

// INVENTORY MANAGEMENT
async function adminListInventory(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT
        pv.id AS variant_id,
        pv.product_id,
        pv.label AS variant_label,
        pv.price,
        pv.is_available AS variant_available,
        p.name AS product_name,
        p.image_url,
        p.is_available AS product_available,
        c.name AS category_name,
        COALESCE(inv.current_stock, pv.stock_qty) AS current_stock,
        COALESCE(inv.reserved_stock, 0) AS reserved_stock,
        GREATEST(0, COALESCE(inv.current_stock, pv.stock_qty) - COALESCE(inv.reserved_stock, 0)) AS available_stock,
        COALESCE(inv.sold_quantity, 0) AS sold_quantity,
        COALESCE(inv.low_stock_threshold, 5) AS low_stock_threshold,
        COALESCE(inv.last_adjustment_note, '') AS last_adjustment_note,
        inv.updated_at
      FROM product_variants pv
      JOIN products p ON p.id = pv.product_id AND p.is_archived = 0
      JOIN categories c ON c.id = p.category_id
      LEFT JOIN inventory inv ON inv.variant_id = pv.id
      ORDER BY available_stock ASC, p.name ASC
    `);
    res.json({ inventory: rows });
  } catch (err) {
    next(err);
  }
}

async function adminAdjustInventory(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const variantId = Number(req.params.variantId);
    const { currentStock, lowStockThreshold, note, isAvailable } = req.body;

    const [rows] = await conn.query(
      'SELECT id, product_id FROM product_variants WHERE id = ?',
      [variantId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Variant not found.' });
    }

    const stockNum = Math.max(0, Number(currentStock));
    const thresholdNum = Math.max(0, Number(lowStockThreshold ?? 5));

    await conn.beginTransaction();

    await conn.query(
      `INSERT INTO inventory (product_id, variant_id, current_stock, reserved_stock, sold_quantity, low_stock_threshold, last_adjustment_note)
       VALUES (?, ?, ?, 0, 0, ?, ?)
       ON DUPLICATE KEY UPDATE
         current_stock = VALUES(current_stock),
         low_stock_threshold = VALUES(low_stock_threshold),
         last_adjustment_note = VALUES(last_adjustment_note)`,
      [rows[0].product_id, variantId, stockNum, thresholdNum, (note || '').trim()]
    );

    await conn.query(
      'UPDATE product_variants SET stock_qty = ?, is_available = ? WHERE id = ?',
      [stockNum, isAvailable !== false ? 1 : 0, variantId]
    );

    await conn.commit();
    res.json({ message: 'Inventory updated successfully.' });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

// ORDERS MANAGEMENT + STOCK TRANSITIONS + CUSTOMER WHATSAPP NOTIFICATIONS
async function adminListOrders(req, res, next) {
  try {
    const { search, status, startDate, endDate } = req.query;
    const conditions = [];
    const params = [];

    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      conditions.push('(order_number LIKE ? OR customer_name LIKE ? OR customer_phone LIKE ?)');
      params.push(term, term, term);
    }
    if (status && status !== 'ALL') {
      conditions.push('order_status = ?');
      params.push(status);
    }
    if (startDate) {
      conditions.push('DATE(created_at) >= ?');
      params.push(startDate);
    }
    if (endDate) {
      conditions.push('DATE(created_at) <= ?');
      params.push(endDate);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const [orders] = await pool.query(
      `SELECT * FROM orders ${where} ORDER BY created_at DESC`,
      params
    );

    if (orders.length === 0) {
      return res.json({ orders: [] });
    }

    const orderIds = orders.map((o) => o.id);
    const [items] = await pool.query('SELECT * FROM order_items WHERE order_id IN (?)', [orderIds]);
    const itemMap = new Map();
    for (const item of items) {
      if (!itemMap.has(item.order_id)) itemMap.set(item.order_id, []);
      itemMap.get(item.order_id).push(item);
    }

    res.json({
      orders: orders.map((o) => ({
        ...o,
        items: itemMap.get(o.id) || [],
      })),
    });
  } catch (err) {
    next(err);
  }
}

async function adminUpdateOrderStatus(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { orderStatus, paymentStatus } = req.body;
    const validStatuses = [
      'Pending',
      'Confirmed',
      'Rejected',
      'Preparing',
      'Dispatched',
      'Delivered',
      'Cancelled',
    ];
    if (orderStatus && !validStatuses.includes(orderStatus)) {
      return res.status(400).json({ message: 'Invalid order status.' });
    }

    await conn.beginTransaction();

    const [existingRows] = await conn.query('SELECT * FROM orders WHERE id = ? FOR UPDATE', [
      req.params.id,
    ]);
    if (existingRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Order not found.' });
    }

    const prevOrder = existingRows[0];
    const prevStatus = prevOrder.order_status;
    const nextOrderStatus = orderStatus || prevStatus;
    const nextPaymentStatus = paymentStatus || prevOrder.payment_status;

    const committedStates = new Set(['Confirmed', 'Preparing', 'Dispatched', 'Delivered']);
    const closedStates = new Set(['Rejected', 'Cancelled']);

    if (prevStatus !== nextOrderStatus) {
      const [orderItems] = await conn.query('SELECT * FROM order_items WHERE order_id = ?', [
        prevOrder.id,
      ]);

      // Pending -> Confirmed/Preparing/Dispatched/Delivered: finalize stock deduction & increment sold_quantity
      if (prevStatus === 'Pending' && committedStates.has(nextOrderStatus)) {
        for (const item of orderItems) {
          if (!item.variant_id) continue;
          await conn.query(
            `UPDATE inventory
             SET current_stock = GREATEST(0, current_stock - ?),
                 reserved_stock = GREATEST(0, reserved_stock - ?),
                 sold_quantity = sold_quantity + ?
             WHERE variant_id = ?`,
            [item.quantity, item.quantity, item.quantity, item.variant_id]
          );
          await conn.query(
            'UPDATE product_variants SET stock_qty = GREATEST(0, stock_qty - ?) WHERE id = ?',
            [item.quantity, item.variant_id]
          );
        }
      }

      // Pending -> Rejected/Cancelled: release reserved_stock
      if (prevStatus === 'Pending' && closedStates.has(nextOrderStatus)) {
        for (const item of orderItems) {
          if (!item.variant_id) continue;
          await conn.query(
            `UPDATE inventory
             SET reserved_stock = GREATEST(0, reserved_stock - ?)
             WHERE variant_id = ?`,
            [item.quantity, item.variant_id]
          );
        }
      }

      // Confirmed/Preparing/Dispatched -> Cancelled/Rejected: restore current_stock & reverse sold_quantity
      if (committedStates.has(prevStatus) && closedStates.has(nextOrderStatus)) {
        for (const item of orderItems) {
          if (!item.variant_id) continue;
          await conn.query(
            `UPDATE inventory
             SET current_stock = current_stock + ?,
                 sold_quantity = GREATEST(0, sold_quantity - ?)
             WHERE variant_id = ?`,
            [item.quantity, item.quantity, item.variant_id]
          );
          await conn.query(
            'UPDATE product_variants SET stock_qty = stock_qty + ? WHERE id = ?',
            [item.quantity, item.variant_id]
          );
        }
      }
    }

    await conn.query(
      'UPDATE orders SET order_status = ?, payment_status = ? WHERE id = ?',
      [nextOrderStatus, nextPaymentStatus, req.params.id]
    );

    await conn.commit();

    const [updatedRows] = await pool.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    const updatedOrder = updatedRows[0];

    let customerNotification = null;
    if (prevStatus !== nextOrderStatus && updatedOrder.whatsapp_consent) {
      const eventMap = {
        Confirmed: 'CONFIRMED',
        Rejected: 'REJECTED',
        Preparing: 'PREPARING',
        Dispatched: 'DISPATCHED',
        Delivered: 'DELIVERED',
        Cancelled: 'CANCELLED',
      };
      const eventType = eventMap[nextOrderStatus];
      if (eventType) {
        const [settingsRows] = await pool.query('SELECT * FROM business_settings WHERE id = 1');
        customerNotification = await whatsappService
          .notifyCustomerOrderEvent(updatedOrder, eventType, settingsRows[0] || {})
          .catch(() => null);
      }
    }

    res.json({
      message: `Order ${updatedOrder.order_number} updated to ${nextOrderStatus}.`,
      order: updatedOrder,
      customerNotification,
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

async function adminListCustomers(req, res, next) {
  try {
    const [customers] = await pool.query(`
      SELECT
        u.id, u.full_name, u.email, u.phone, u.created_at,
        COUNT(o.id) AS order_count,
        COALESCE(SUM(CASE WHEN o.order_status NOT IN ('Cancelled', 'Rejected') THEN o.total_amount ELSE 0 END), 0) AS total_spent
      FROM users u
      LEFT JOIN orders o ON o.user_id = u.id
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `);
    res.json({ customers });
  } catch (err) {
    next(err);
  }
}

async function adminGetCustomerOrders(req, res, next) {
  try {
    const [customerRows] = await pool.query(
      'SELECT id, full_name, email, phone, created_at FROM users WHERE id = ?',
      [req.params.id]
    );
    if (customerRows.length === 0) {
      return res.status(404).json({ message: 'Customer not found.' });
    }

    const [orders] = await pool.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.params.id]
    );
    const orderIds = orders.map((o) => o.id);
    const itemMap = new Map();
    if (orderIds.length > 0) {
      const [items] = await pool.query('SELECT * FROM order_items WHERE order_id IN (?)', [orderIds]);
      for (const item of items) {
        if (!itemMap.has(item.order_id)) itemMap.set(item.order_id, []);
        itemMap.get(item.order_id).push(item);
      }
    }

    res.json({
      customer: customerRows[0],
      orders: orders.map((o) => ({ ...o, items: itemMap.get(o.id) || [] })),
    });
  } catch (err) {
    next(err);
  }
}

async function adminGetContentAndSettings(req, res, next) {
  try {
    const [[settings]] = await pool.query('SELECT * FROM business_settings WHERE id = 1');
    const [banners] = await pool.query('SELECT * FROM banners ORDER BY display_order ASC, id ASC');
    const [testimonials] = await pool.query('SELECT * FROM reviews ORDER BY is_featured_testimonial DESC, id DESC');
    const [coupons] = await pool.query('SELECT * FROM coupons ORDER BY id DESC');
    const [messages] = await pool.query('SELECT * FROM contact_messages ORDER BY created_at DESC');

    res.json({
      settings: settings || {},
      banners,
      testimonials,
      coupons,
      messages,
    });
  } catch (err) {
    next(err);
  }
}

function validateAndNormalizeWhatsAppNumber(rawValue) {
  const trimmed = String(rawValue || '').trim();
  if (!trimmed) return '';
  const digits = trimmed.replace(/\D/g, '');
  if (!/^[1-9]\d{10,14}$/.test(digits)) {
    const err = new Error(
      'Please enter a valid WhatsApp business number including country code (11 to 15 digits, e.g. 919876543210 or +91 98765 43210).'
    );
    err.statusCode = 400;
    throw err;
  }
  return digits;
}

async function adminUpdateSettings(req, res, next) {
  try {
    const s = req.body;
    const normalizedWhatsApp = validateAndNormalizeWhatsAppNumber(s.whatsapp_number);
    await pool.query(
      `UPDATE business_settings SET
        business_name = ?, tagline = ?, hero_headline = ?, hero_subtitle = ?, hero_image_url = ?,
        about_story = ?, contact_phone = ?, whatsapp_number = ?, contact_email = ?,
        business_address = ?, business_hours = ?, instagram_url = ?, facebook_url = ?, youtube_url = ?,
        delivery_charge = ?, free_delivery_threshold = ?, min_order_amount = ?, allowed_pin_codes = ?,
        store_is_open = ?, store_closed_message = ?,
        whatsapp_supplier_notify_enabled = ?, whatsapp_customer_notify_enabled = ?,
        whatsapp_supplier_template = ?, whatsapp_customer_template_prefix = ?
      WHERE id = 1`,
      [
        (s.business_name || 'THE PICKLE JAR').trim(),
        (s.tagline || 'Royal Taste. Your Spice. Your Price.').trim(),
        (s.hero_headline || 'Experience the Royal Taste of Andhra!').trim(),
        (s.hero_subtitle || '').trim(),
        (s.hero_image_url || '/images/hero-andhra-chicken-pickle.jpg').trim(),
        (s.about_story || '').trim(),
        (s.contact_phone || '').trim(),
        normalizedWhatsApp,
        (s.contact_email || '').trim(),
        (s.business_address || '').trim(),
        (s.business_hours || '').trim(),
        (s.instagram_url || '').trim(),
        (s.facebook_url || '').trim(),
        (s.youtube_url || '').trim(),
        Number(s.delivery_charge ?? 60),
        Number(s.free_delivery_threshold ?? 999),
        Number(s.min_order_amount ?? 250),
        (s.allowed_pin_codes || '').trim(),
        s.store_is_open ? 1 : 0,
        (s.store_closed_message || '').trim(),
        s.whatsapp_supplier_notify_enabled !== 0 ? 1 : 0,
        s.whatsapp_customer_notify_enabled !== 0 ? 1 : 0,
        (s.whatsapp_supplier_template || 'royal_ruchulu_new_order_supplier').trim(),
        (s.whatsapp_customer_template_prefix || 'royal_ruchulu_order_update').trim(),
      ]
    );
    const [[updated]] = await pool.query('SELECT * FROM business_settings WHERE id = 1');
    res.json({ message: 'Settings saved successfully.', settings: updated });
  } catch (err) {
    next(err);
  }
}

async function adminSaveBanner(req, res, next) {
  try {
    const { id, title, subtitle, badge_text, cta_text, cta_link, image_url, is_active, display_order } = req.body;
    if (id) {
      await pool.query(
        `UPDATE banners SET title = ?, subtitle = ?, badge_text = ?, cta_text = ?, cta_link = ?, image_url = ?, is_active = ?, display_order = ?
         WHERE id = ?`,
        [title, subtitle || '', badge_text || '', cta_text || 'Shop Now', cta_link || '/shop/pickles', image_url || '', is_active ? 1 : 0, Number(display_order || 0), id]
      );
    } else {
      await pool.query(
        `INSERT INTO banners (title, subtitle, badge_text, cta_text, cta_link, image_url, is_active, display_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [title, subtitle || '', badge_text || '', cta_text || 'Shop Now', cta_link || '/shop/pickles', image_url || '', is_active !== false ? 1 : 0, Number(display_order || 0)]
      );
    }
    const [banners] = await pool.query('SELECT * FROM banners ORDER BY display_order ASC, id ASC');
    res.json({ message: 'Banner saved.', banners });
  } catch (err) {
    next(err);
  }
}

async function adminDeleteBanner(req, res, next) {
  try {
    await pool.query('DELETE FROM banners WHERE id = ?', [req.params.id]);
    res.json({ message: 'Banner deleted.' });
  } catch (err) {
    next(err);
  }
}

async function adminSaveTestimonial(req, res, next) {
  try {
    const { id, customer_name, location, rating, comment, is_featured_testimonial, is_approved } = req.body;
    if (id) {
      await pool.query(
        `UPDATE reviews SET customer_name = ?, location = ?, rating = ?, comment = ?, is_featured_testimonial = ?, is_approved = ?
         WHERE id = ?`,
        [customer_name, location || '', Number(rating || 5), comment, is_featured_testimonial ? 1 : 0, is_approved ? 1 : 0, id]
      );
    } else {
      await pool.query(
        `INSERT INTO reviews (customer_name, location, rating, comment, is_featured_testimonial, is_approved)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [customer_name, location || '', Number(rating || 5), comment, is_featured_testimonial !== false ? 1 : 0, is_approved !== false ? 1 : 0]
      );
    }
    const [testimonials] = await pool.query('SELECT * FROM reviews ORDER BY is_featured_testimonial DESC, id DESC');
    res.json({ message: 'Testimonial saved.', testimonials });
  } catch (err) {
    next(err);
  }
}

async function adminDeleteTestimonial(req, res, next) {
  try {
    await pool.query('DELETE FROM reviews WHERE id = ?', [req.params.id]);
    res.json({ message: 'Review removed.' });
  } catch (err) {
    next(err);
  }
}

async function adminSaveCoupon(req, res, next) {
  try {
    const { id, code, description, discount_type, discount_value, min_order_amount, max_discount_amount, is_active } = req.body;
    const normalizedCode = code.trim().toUpperCase();
    if (id) {
      await pool.query(
        `UPDATE coupons SET code = ?, description = ?, discount_type = ?, discount_value = ?, min_order_amount = ?, max_discount_amount = ?, is_active = ?
         WHERE id = ?`,
        [
          normalizedCode,
          description || '',
          discount_type || 'PERCENT',
          Number(discount_value),
          Number(min_order_amount || 0),
          max_discount_amount ? Number(max_discount_amount) : null,
          is_active ? 1 : 0,
          id,
        ]
      );
    } else {
      await pool.query(
        `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          normalizedCode,
          description || '',
          discount_type || 'PERCENT',
          Number(discount_value),
          Number(min_order_amount || 0),
          max_discount_amount ? Number(max_discount_amount) : null,
          is_active !== false ? 1 : 0,
        ]
      );
    }
    const [coupons] = await pool.query('SELECT * FROM coupons ORDER BY id DESC');
    res.json({ message: 'Coupon saved.', coupons });
  } catch (err) {
    next(err);
  }
}

async function adminDeleteCoupon(req, res, next) {
  try {
    await pool.query('DELETE FROM coupons WHERE id = ?', [req.params.id]);
    res.json({ message: 'Coupon deleted.' });
  } catch (err) {
    next(err);
  }
}

async function adminUpdateMessageStatus(req, res, next) {
  try {
    const { status } = req.body;
    await pool.query('UPDATE contact_messages SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Message status updated.' });
  } catch (err) {
    next(err);
  }
}

// WHATSAPP BUSINESS CLOUD API OVERVIEW & LOGS
async function adminGetWhatsAppOverview(req, res, next) {
  try {
    const [[settings]] = await pool.query(
      `SELECT whatsapp_number, whatsapp_supplier_notify_enabled,
              whatsapp_customer_notify_enabled, whatsapp_supplier_template,
              whatsapp_customer_template_prefix
       FROM business_settings WHERE id = 1`
    );

    const [logs] = await pool.query(`
      SELECT l.*, o.order_number, o.customer_name
      FROM whatsapp_notification_logs l
      JOIN orders o ON o.id = l.order_id
      ORDER BY l.created_at DESC
      LIMIT 60
    `);

    const phoneId = config.whatsapp.phoneNumberId;
    const maskedPhoneId =
      phoneId && phoneId.length > 4
        ? `${'*'.repeat(phoneId.length - 4)}${phoneId.slice(-4)}`
        : phoneId
        ? 'Configured'
        : '';

    const enrichedLogs = logs.map((log) => ({
      ...log,
      manualFallbackUrl: whatsappService.buildManualWhatsAppLink(
        log.recipient_phone || settings?.whatsapp_number || '',
        log.message_body
      ),
    }));

    res.json({
      apiConfigured: whatsappService.isWhatsAppApiConfigured(),
      apiVersion: config.whatsapp.apiVersion,
      phoneNumberIdMasked: maskedPhoneId,
      useTemplates: config.whatsapp.useTemplates,
      settings: settings || {},
      logs: enrichedLogs,
    });
  } catch (err) {
    next(err);
  }
}

async function adminUpdateWhatsAppSettings(req, res, next) {
  try {
    const {
      whatsapp_number,
      whatsapp_supplier_notify_enabled,
      whatsapp_customer_notify_enabled,
      whatsapp_supplier_template,
      whatsapp_customer_template_prefix,
    } = req.body;

    const normalizedWhatsApp = validateAndNormalizeWhatsAppNumber(whatsapp_number);

    await pool.query(
      `UPDATE business_settings SET
        whatsapp_number = ?,
        whatsapp_supplier_notify_enabled = ?,
        whatsapp_customer_notify_enabled = ?,
        whatsapp_supplier_template = ?,
        whatsapp_customer_template_prefix = ?
       WHERE id = 1`,
      [
        normalizedWhatsApp,
        whatsapp_supplier_notify_enabled ? 1 : 0,
        whatsapp_customer_notify_enabled ? 1 : 0,
        (whatsapp_supplier_template || 'royal_ruchulu_new_order_supplier').trim(),
        (whatsapp_customer_template_prefix || 'royal_ruchulu_order_update').trim(),
      ]
    );

    res.json({ message: 'WhatsApp notification settings saved.' });
  } catch (err) {
    next(err);
  }
}

async function adminRetryWhatsAppLog(req, res, next) {
  try {
    const result = await whatsappService.retryNotificationLog(Number(req.params.logId));
    res.json({
      message: result.sent
        ? 'WhatsApp notification sent successfully.'
        : result.skippedDuplicate
        ? 'Notification was already sent previously.'
        : result.error || 'Could not send notification.',
      result,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboardStats,
  adminUploadImage,
  adminListProducts,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  adminListCategories,
  adminSaveCategory,
  adminDeleteCategory,
  adminListInventory,
  adminAdjustInventory,
  adminListOrders,
  adminUpdateOrderStatus,
  adminListCustomers,
  adminGetCustomerOrders,
  adminGetContentAndSettings,
  adminUpdateSettings,
  adminSaveBanner,
  adminDeleteBanner,
  adminSaveTestimonial,
  adminDeleteTestimonial,
  adminSaveCoupon,
  adminDeleteCoupon,
  adminUpdateMessageStatus,
  adminGetWhatsAppOverview,
  adminUpdateWhatsAppSettings,
  adminRetryWhatsAppLog,
};
