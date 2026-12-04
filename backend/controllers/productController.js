const { pool } = require('../config/db');

function parseJsonSafe(str, fallback) {
  if (!str) return fallback;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function hydrateProductMeta(product) {
  const defaultOptions = ['Mild', 'Medium', 'Spicy', 'Extra Spicy'];
  const parsedOptions = parseJsonSafe(product.spice_options_json, defaultOptions);
  const parsedCharges = parseJsonSafe(product.spice_extra_charges_json, {});
  return {
    ...product,
    spiceOptions: Array.isArray(parsedOptions) && parsedOptions.length > 0 ? parsedOptions : defaultOptions,
    spiceExtraCharges: parsedCharges && typeof parsedCharges === 'object' ? parsedCharges : {},
  };
}

async function attachVariantsToProducts(products, { onlyAvailableInStock = false } = {}) {
  if (products.length === 0) return [];
  const productIds = products.map((p) => p.id);
  const [variants] = await pool.query(
    `SELECT
       pv.*,
       COALESCE(inv.current_stock, pv.stock_qty) AS current_stock,
       COALESCE(inv.reserved_stock, 0) AS reserved_stock,
       GREATEST(0, COALESCE(inv.current_stock, pv.stock_qty) - COALESCE(inv.reserved_stock, 0)) AS available_stock,
       COALESCE(inv.sold_quantity, 0) AS sold_quantity,
       COALESCE(inv.low_stock_threshold, 5) AS low_stock_threshold
     FROM product_variants pv
     LEFT JOIN inventory inv ON inv.variant_id = pv.id
     WHERE pv.product_id IN (?)
     ORDER BY pv.display_order ASC, pv.price ASC`,
    [productIds]
  );

  const variantMap = new Map();
  for (const v of variants) {
    if (onlyAvailableInStock && (!v.is_available || Number(v.available_stock) <= 0)) {
      continue;
    }
    if (!variantMap.has(v.product_id)) {
      variantMap.set(v.product_id, []);
    }
    variantMap.get(v.product_id).push(v);
  }

  return products.map((p) =>
    hydrateProductMeta({
      ...p,
      variants: variantMap.get(p.id) || [],
    })
  );
}

async function listProducts(req, res, next) {
  try {
    const {
      category,
      search,
      bestSeller,
      featured,
      spiceLevel,
      availability,
      minPrice,
      maxPrice,
      sort,
    } = req.query;

    const conditions = ['p.is_archived = 0', 'c.is_active = 1'];
    const params = [];

    // Consumers only see active/published products; availability filter can inspect in_stock vs out_of_stock
    if (availability !== 'all') {
      conditions.push('p.is_available = 1');
    }

    if (category) {
      conditions.push('c.slug = ?');
      params.push(category);
    }
    if (search && search.trim()) {
      conditions.push('(p.name LIKE ? OR p.short_description LIKE ? OR p.ingredients LIKE ?)');
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }
    if (bestSeller === 'true' || bestSeller === '1') {
      conditions.push('p.is_best_seller = 1');
    }
    if (featured === 'true' || featured === '1') {
      conditions.push('p.is_featured = 1');
    }
    if (spiceLevel) {
      conditions.push('p.spice_level = ?');
      params.push(spiceLevel);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    let orderBy = 'ORDER BY p.is_best_seller DESC, p.id ASC';
    if (sort === 'rating') {
      orderBy = 'ORDER BY p.rating DESC, p.review_count DESC';
    } else if (sort === 'newest') {
      orderBy = 'ORDER BY p.created_at DESC';
    } else if (sort === 'name') {
      orderBy = 'ORDER BY p.name ASC';
    }

    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${whereClause}
       ${orderBy}`,
      params
    );

    let enriched = await attachVariantsToProducts(rows, { onlyAvailableInStock: false });

    // Compute in-stock status per product so Out of Stock badge can show if requested,
    // while default consumer catalog filters by available variants unless showing out-of-stock
    enriched = enriched.map((p) => {
      const hasStock = p.variants.some(
        (v) => Boolean(v.is_available) && Number(v.available_stock) > 0
      );
      return { ...p, hasStock };
    });

    if (availability === 'in_stock') {
      enriched = enriched.filter((p) => p.is_available && p.hasStock);
    } else if (availability === 'out_of_stock') {
      enriched = enriched.filter((p) => !p.is_available || !p.hasStock);
    } else if (!availability) {
      // Default customer view: active, available, and with at least one variant
      enriched = enriched.filter((p) => p.is_available && p.variants.length > 0);
    }

    if (minPrice !== undefined && minPrice !== '') {
      const minP = Number(minPrice);
      enriched = enriched.filter((p) =>
        p.variants.some((v) => Number(v.price) >= minP)
      );
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      const maxP = Number(maxPrice);
      enriched = enriched.filter((p) =>
        p.variants.some((v) => Number(v.price) <= maxP)
      );
    }

    if (sort === 'price_asc' || sort === 'price_desc') {
      enriched.sort((a, b) => {
        const minA = a.variants[0]?.price || 0;
        const minB = b.variants[0]?.price || 0;
        return sort === 'price_asc' ? minA - minB : minB - minA;
      });
    }

    res.json({ products: enriched });
  } catch (err) {
    next(err);
  }
}

async function listCategories(req, res, next) {
  try {
    const [categories] = await pool.query(
      'SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order ASC, id ASC'
    );
    res.json({ categories });
  } catch (err) {
    next(err);
  }
}

async function getProductBySlug(req, res, next) {
  try {
    const { slugOrId } = req.params;
    const isNumeric = /^\d+$/.test(slugOrId);

    const [rows] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.is_archived = 0 AND ${isNumeric ? 'p.id = ?' : 'p.slug = ?'}`,
      [slugOrId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const [product] = await attachVariantsToProducts(rows, { onlyAvailableInStock: false });

    const [relatedRows] = await pool.query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.category_id = ? AND p.id != ? AND p.is_available = 1 AND p.is_archived = 0
       ORDER BY p.is_best_seller DESC, p.rating DESC
       LIMIT 4`,
      [product.category_id, product.id]
    );
    const relatedProducts = (
      await attachVariantsToProducts(relatedRows, { onlyAvailableInStock: true })
    ).filter((p) => p.variants.length > 0);

    const [reviews] = await pool.query(
      `SELECT id, customer_name, location, rating, comment, created_at
       FROM reviews
       WHERE product_id = ? AND is_approved = 1
       ORDER BY created_at DESC`,
      [product.id]
    );

    res.json({
      product,
      relatedProducts,
      reviews,
    });
  } catch (err) {
    next(err);
  }
}

async function addProductReview(req, res, next) {
  try {
    const { productId } = req.params;
    const { customerName, location, rating, comment } = req.body;

    const [productRows] = await pool.query(
      'SELECT id FROM products WHERE id = ? AND is_archived = 0',
      [productId]
    );
    if (productRows.length === 0) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    await pool.query(
      `INSERT INTO reviews (product_id, user_id, customer_name, location, rating, comment, is_approved)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [
        productId,
        req.user ? req.user.id : null,
        (req.user ? req.user.full_name : customerName).trim(),
        (location || '').trim(),
        Number(rating),
        comment.trim(),
      ]
    );

    const [stats] = await pool.query(
      'SELECT ROUND(AVG(rating), 1) AS avg_rating, COUNT(*) AS total FROM reviews WHERE product_id = ? AND is_approved = 1',
      [productId]
    );
    await pool.query('UPDATE products SET rating = ?, review_count = ? WHERE id = ?', [
      stats[0].avg_rating || 5.0,
      stats[0].total || 1,
      productId,
    ]);

    res.status(201).json({ message: 'Thank you for your review!' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listProducts,
  listCategories,
  getProductBySlug,
  addProductReview,
  attachVariantsToProducts,
};
