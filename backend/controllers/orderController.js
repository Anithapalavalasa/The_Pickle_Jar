const crypto = require('crypto');
const { pool } = require('../config/db');
const paymentService = require('../services/paymentService');
const whatsappService = require('../services/whatsappService');

// In-memory idempotency store to prevent duplicate orders on rapid retries/clicks
const inFlightOrderRequests = new Map();
const completedOrderResponses = new Map();
const IDEMPOTENCY_TTL_MS = 5 * 60 * 1000;

function pruneCompletedOrders() {
  const now = Date.now();
  for (const [key, entry] of completedOrderResponses.entries()) {
    if (now - entry.createdAt > IDEMPOTENCY_TTL_MS) {
      completedOrderResponses.delete(key);
    }
  }
}

function generateOrderNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomInt(1000, 9999);
  return `RR-${y}${m}${d}-${rand}`;
}

async function computeCouponDiscount(code, subtotal, db = pool) {
  if (!code || !code.trim()) {
    return { valid: false, discountAmount: 0, coupon: null, message: null };
  }
  const normalized = code.trim().toUpperCase();
  const [rows] = await db.query(
    `SELECT * FROM coupons
     WHERE code = ? AND is_active = 1 AND (expires_at IS NULL OR expires_at > NOW())`,
    [normalized]
  );

  if (rows.length === 0) {
    return { valid: false, discountAmount: 0, coupon: null, message: 'Invalid or expired coupon code.' };
  }

  const coupon = rows[0];
  if (subtotal < Number(coupon.min_order_amount)) {
    return {
      valid: false,
      discountAmount: 0,
      coupon: null,
      message: `Minimum order of ₹${Number(coupon.min_order_amount).toFixed(0)} required for ${coupon.code}.`,
    };
  }

  let discount = 0;
  if (coupon.discount_type === 'PERCENT') {
    discount = (subtotal * Number(coupon.discount_value)) / 100;
    if (coupon.max_discount_amount !== null) {
      discount = Math.min(discount, Number(coupon.max_discount_amount));
    }
  } else {
    discount = Number(coupon.discount_value);
  }

  discount = Math.min(Number(discount.toFixed(2)), subtotal);
  return {
    valid: true,
    discountAmount: discount,
    coupon,
    message: `Coupon ${coupon.code} applied! You saved ₹${discount.toFixed(2)}.`,
  };
}

async function validateCoupon(req, res, next) {
  try {
    const { code, subtotal } = req.body;
    const numericSubtotal = Number(subtotal || 0);
    const result = await computeCouponDiscount(code, numericSubtotal);
    if (!result.valid) {
      return res.status(400).json({ message: result.message });
    }
    res.json({
      valid: true,
      code: result.coupon.code,
      discountAmount: result.discountAmount,
      description: result.coupon.description,
      message: result.message,
    });
  } catch (err) {
    next(err);
  }
}

async function createOrder(req, res, next) {
  const clientRequestId =
    typeof req.body?.clientRequestId === 'string' ? req.body.clientRequestId.trim() : '';

  if (clientRequestId) {
    pruneCompletedOrders();
    const cached = completedOrderResponses.get(clientRequestId);
    if (cached) {
      return res.status(cached.statusCode).json(cached.payload);
    }
    if (inFlightOrderRequests.has(clientRequestId)) {
      const result = await inFlightOrderRequests.get(clientRequestId);
      if (result.error) {
        return next(result.error);
      }
      return res.status(result.statusCode).json(result.payload);
    }
  }

  let resolveInFlight;
  if (clientRequestId) {
    const promise = new Promise((resolve) => {
      resolveInFlight = resolve;
    });
    inFlightOrderRequests.set(clientRequestId, promise);
  }

  let conn = null;
  let txStarted = false;
  let settledInFlight = false;
  const sendError = async (statusCode, message) => {
    if (conn && txStarted) {
      try {
        await conn.rollback();
      } catch (rbErr) {
        console.error('[Order Rollback Error]', rbErr.message);
      }
      txStarted = false;
    }
    const errResp = { statusCode, payload: { message } };
    if (resolveInFlight && !settledInFlight) {
      settledInFlight = true;
      resolveInFlight(errResp);
    }
    return res.status(statusCode).json(errResp.payload);
  };

  try {
    const {
      customerName,
      customerPhone,
      customerEmail,
      deliveryAddress,
      city,
      state,
      pinCode,
      deliveryInstructions,
      paymentMethod,
      couponCode,
      whatsappConsent,
      items,
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return sendError(400, 'Your cart is empty.');
    }

    const variantIds = [
      ...new Set(
        items
          .map((i) => Number(i.variantId))
          .filter((id) => Number.isInteger(id) && id > 0)
      ),
    ];
    if (variantIds.length === 0) {
      return sendError(400, 'Selected product option is invalid. Please refresh your cart.');
    }

    conn = await pool.getConnection();

    const [settingsRows] = await conn.query('SELECT * FROM business_settings WHERE id = 1');
    const settings = settingsRows[0] || {
      store_is_open: 1,
      min_order_amount: 250,
      delivery_charge: 60,
      free_delivery_threshold: 999,
      allowed_pin_codes: '',
      store_closed_message: 'Store is currently paused.',
    };

    if (!settings.store_is_open) {
      return sendError(
        400,
        settings.store_closed_message || 'Store is temporarily not accepting orders.'
      );
    }

    if (settings.allowed_pin_codes && settings.allowed_pin_codes.trim()) {
      const allowedPins = settings.allowed_pin_codes
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      if (allowedPins.length > 0 && !allowedPins.includes(String(pinCode).trim())) {
        return sendError(
          400,
          `Sorry, we currently deliver only to PIN codes: ${allowedPins.join(', ')}.`
        );
      }
    }

    if (paymentMethod === 'ONLINE_RAZORPAY' && !paymentService.isRazorpayConfigured()) {
      return sendError(
        503,
        'Online payment gateway (Razorpay) is not configured yet. Please choose Cash on Delivery to place your order.'
      );
    }

    await conn.beginTransaction();
    txStarted = true;

    const [variantRows] = await conn.query(
      `SELECT pv.id AS variant_id, pv.product_id, pv.label AS variant_label, pv.price,
              pv.stock_qty, pv.is_available AS variant_available,
              p.name AS product_name, p.is_available AS product_available, p.is_archived,
              p.spice_level AS default_spice_level,
              p.spice_customization_enabled, p.is_spice_mandatory,
              p.spice_options_json, p.spice_extra_charges_json,
              p.discount_percent,
              c.slug AS category_slug,
              inv.id AS inventory_id,
              COALESCE(inv.current_stock, pv.stock_qty) AS current_stock,
              COALESCE(inv.reserved_stock, 0) AS reserved_stock
       FROM product_variants pv
       JOIN products p ON p.id = pv.product_id
       JOIN categories c ON c.id = p.category_id
       LEFT JOIN inventory inv ON inv.variant_id = pv.id
       WHERE pv.id IN (?)
       FOR UPDATE`,
      [variantIds]
    );

    const variantMap = new Map(variantRows.map((v) => [v.variant_id, v]));
    const verifiedItems = [];
    let subtotal = 0;
    let hasCurries = false;

    for (const item of items) {
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
        return sendError(400, 'Invalid item quantity.');
      }
      const v = variantMap.get(Number(item.variantId));
      if (!v || v.is_archived) {
        return sendError(400, 'One of the selected product options is no longer available.');
      }
      if (!v.product_available || !v.variant_available) {
        return sendError(400, `${v.product_name} (${v.variant_label}) is currently unavailable.`);
      }

      const availableStock = Math.max(0, Number(v.current_stock) - Number(v.reserved_stock));
      if (availableStock < qty) {
        return sendError(
          400,
          availableStock === 0
            ? `${v.product_name} (${v.variant_label}) is out of stock.`
            : `Only ${availableStock} left in stock for ${v.product_name} (${v.variant_label}).`
        );
      }

      // Server-side validation of spice customization & extra charge
      let selectedSpiceLevel = v.default_spice_level || 'Spicy';
      let spiceExtraCharge = 0;
      if (v.spice_customization_enabled) {
        let allowedSpices = ['Mild', 'Medium', 'Spicy', 'Extra Spicy'];
        try {
          const parsed = JSON.parse(v.spice_options_json || '[]');
          if (Array.isArray(parsed) && parsed.length > 0) allowedSpices = parsed;
        } catch {}

        const requestedSpice = (item.selectedSpiceLevel || '').trim();
        if (requestedSpice) {
          if (!allowedSpices.includes(requestedSpice)) {
            return sendError(
              400,
              `Invalid spice level "${requestedSpice}" selected for ${v.product_name}.`
            );
          }
          selectedSpiceLevel = requestedSpice;
        } else if (v.is_spice_mandatory && !allowedSpices.includes(selectedSpiceLevel)) {
          return sendError(400, `Please select a spice level for ${v.product_name}.`);
        }

        try {
          const chargesMap = JSON.parse(v.spice_extra_charges_json || '{}');
          if (chargesMap && chargesMap[selectedSpiceLevel] !== undefined) {
            spiceExtraCharge = Math.max(0, Number(chargesMap[selectedSpiceLevel] || 0));
          }
        } catch {}
      }

      v.reserved_stock = Number(v.reserved_stock) + qty;

      if (v.category_slug === 'non-veg-curries') {
        hasCurries = true;
      }

      const basePrice = Number(v.price);
      const discountPct = Math.min(90, Math.max(0, Number(v.discount_percent || 0)));
      const discountedBase = basePrice * (1 - discountPct / 100);
      const unitPrice = Number((discountedBase + spiceExtraCharge).toFixed(2));
      const lineTotal = Number((unitPrice * qty).toFixed(2));
      subtotal += lineTotal;
      verifiedItems.push({
        productId: v.product_id,
        variantId: v.variant_id,
        productName: v.product_name,
        variantLabel: v.variant_label,
        selectedSpiceLevel,
        spiceExtraCharge,
        unitPrice,
        quantity: qty,
        lineTotal,
        baseStock: Number(v.current_stock),
      });
    }

    subtotal = Number(subtotal.toFixed(2));
    if (subtotal < Number(settings.min_order_amount)) {
      return sendError(
        400,
        `Minimum order amount is ₹${Number(settings.min_order_amount).toFixed(0)}.`
      );
    }

    let discountAmount = 0;
    let appliedCoupon = null;
    if (couponCode && couponCode.trim()) {
      const couponResult = await computeCouponDiscount(couponCode, subtotal, conn);
      if (!couponResult.valid) {
        return sendError(400, couponResult.message);
      }
      discountAmount = couponResult.discountAmount;
      appliedCoupon = couponResult.coupon.code;
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const deliveryCharge =
      discountedSubtotal >= Number(settings.free_delivery_threshold)
        ? 0
        : Number(settings.delivery_charge);
    const totalAmount = Number((discountedSubtotal + deliveryCharge).toFixed(2));

    const estimatedDelivery = hasCurries
      ? 'Same-day local dispatch (freshly cooked to order) / 1-2 days pickles'
      : 'Dispatched within 24 hours; delivery in 2-4 business days';

    let orderNumber = generateOrderNumber();
    for (let attempt = 0; attempt < 5; attempt++) {
      const [dup] = await conn.query('SELECT id FROM orders WHERE order_number = ?', [orderNumber]);
      if (dup.length === 0) break;
      orderNumber = generateOrderNumber();
    }

    let razorpayPayload = null;
    if (paymentMethod === 'ONLINE_RAZORPAY') {
      razorpayPayload = await paymentService.createRazorpayOrder({
        amountPaise: Math.round(totalAmount * 100),
        receipt: orderNumber,
        notes: { orderNumber, customerPhone: customerPhone.trim() },
      });
    }

    const [orderRes] = await conn.query(
      `INSERT INTO orders (
        order_number, user_id, customer_name, customer_phone, customer_email,
        delivery_address, city, state, pin_code, delivery_instructions,
        payment_method, payment_status, razorpay_order_id, order_status, whatsapp_consent,
        coupon_code, subtotal, discount_amount, delivery_charge, total_amount, estimated_delivery
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderNumber,
        req.user ? req.user.id : null,
        customerName.trim(),
        customerPhone.trim(),
        (customerEmail || '').trim(),
        deliveryAddress.trim(),
        city.trim(),
        state.trim(),
        pinCode.trim(),
        (deliveryInstructions || '').trim(),
        paymentMethod,
        'PENDING',
        razorpayPayload ? razorpayPayload.razorpayOrderId : null,
        'Pending',
        whatsappConsent ? 1 : 0,
        appliedCoupon,
        subtotal,
        discountAmount,
        deliveryCharge,
        totalAmount,
        estimatedDelivery,
      ]
    );

    const orderId = orderRes.insertId;

    for (const item of verifiedItems) {
      await conn.query(
        `INSERT INTO order_items (
          order_id, product_id, variant_id, product_name, variant_label,
          selected_spice_level, spice_extra_charge, unit_price, quantity, line_total
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.productId,
          item.variantId,
          item.productName,
          item.variantLabel,
          item.selectedSpiceLevel,
          item.spiceExtraCharge,
          item.unitPrice,
          item.quantity,
          item.lineTotal,
        ]
      );

      await conn.query(
        `INSERT INTO inventory (product_id, variant_id, current_stock, reserved_stock, sold_quantity)
         VALUES (?, ?, ?, ?, 0)
         ON DUPLICATE KEY UPDATE reserved_stock = reserved_stock + VALUES(reserved_stock)`,
        [item.productId, item.variantId, item.baseStock, item.quantity]
      );
    }

    if (req.user) {
      await conn.query('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    }

    await conn.commit();
    txStarted = false;

    const [createdOrderRows] = await conn.query('SELECT * FROM orders WHERE id = ?', [orderId]);
    const [createdItems] = await conn.query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
    const createdOrder = createdOrderRows[0];

    let supplierNotification = null;
    let customerNotification = null;
    try {
      supplierNotification = await whatsappService.notifySupplierNewOrder(
        createdOrder,
        createdItems,
        settings
      );
      if (createdOrder.whatsapp_consent) {
        customerNotification = await whatsappService.notifyCustomerOrderEvent(
          createdOrder,
          'ORDER_PLACED',
          settings
        );
      }
    } catch (waErr) {
      console.error('[WhatsApp Order Notify Error]', waErr.message);
    }

    const successPayload = {
      message:
        paymentMethod === 'COD'
          ? 'Order placed successfully! Thank you for choosing The Pickle Jar.'
          : 'Order initiated. Complete verified Razorpay payment to confirm.',
      order: {
        ...createdOrder,
        items: createdItems,
      },
      razorpay: razorpayPayload,
      notifications: {
        supplier: supplierNotification,
        customer: customerNotification,
      },
    };

    if (clientRequestId) {
      completedOrderResponses.set(clientRequestId, {
        statusCode: 201,
        payload: successPayload,
        createdAt: Date.now(),
      });
      if (resolveInFlight) resolveInFlight({ statusCode: 201, payload: successPayload });
    }

    res.status(201).json(successPayload);
  } catch (err) {
    if (conn && txStarted) {
      try {
        await conn.rollback();
      } catch (rbErr) {
        console.error('[Order Rollback Error]', rbErr.message);
      }
    }
    if (resolveInFlight && !settledInFlight) {
      settledInFlight = true;
      resolveInFlight({ error: err });
    }
    next(err);
  } finally {
    if (clientRequestId) {
      inFlightOrderRequests.delete(clientRequestId);
    }
    if (conn) {
      conn.release();
    }
  }
}

async function getMyOrders(req, res, next) {
  try {
    const [orders] = await pool.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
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

async function trackOrder(req, res, next) {
  try {
    const { orderNumber } = req.params;
    const { phone } = req.query;

    const [orders] = await pool.query('SELECT * FROM orders WHERE order_number = ?', [
      orderNumber.trim(),
    ]);

    if (orders.length === 0) {
      return res.status(404).json({ message: 'Order not found. Please check your Order ID.' });
    }

    const order = orders[0];
    const isOwner = req.user && order.user_id === req.user.id;
    const normalizedPhone = (phone || '').replace(/\D/g, '');
    const orderPhone = (order.customer_phone || '').replace(/\D/g, '');
    const phoneMatches =
      normalizedPhone.length >= 4 &&
      (orderPhone === normalizedPhone || orderPhone.endsWith(normalizedPhone.slice(-4)));

    if (!isOwner && !phoneMatches) {
      return res.status(403).json({
        message: 'Please provide the mobile number used during checkout to track this order.',
        requiresPhoneVerification: true,
      });
    }

    const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    res.json({
      order: {
        ...order,
        items,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  validateCoupon,
  createOrder,
  getMyOrders,
  trackOrder,
};
