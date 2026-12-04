const { pool } = require('../config/db');

async function getStorefrontData(req, res, next) {
  try {
    const [settingsRows] = await pool.query('SELECT * FROM business_settings WHERE id = 1');
    const [banners] = await pool.query(
      'SELECT * FROM banners WHERE is_active = 1 ORDER BY display_order ASC, id ASC'
    );
    const [testimonials] = await pool.query(
      `SELECT id, customer_name, location, rating, comment, created_at
       FROM reviews
       WHERE is_featured_testimonial = 1 AND is_approved = 1
       ORDER BY id ASC`
    );
    const [coupons] = await pool.query(
      `SELECT code, description, discount_type, discount_value, min_order_amount
       FROM coupons
       WHERE is_active = 1 AND (expires_at IS NULL OR expires_at > NOW())
       ORDER BY id ASC`
    );

    res.json({
      settings: settingsRows[0] || {},
      banners,
      testimonials,
      activeCoupons: coupons,
    });
  } catch (err) {
    next(err);
  }
}

async function subscribeNewsletter(req, res, next) {
  try {
    const email = req.body.email.trim().toLowerCase();
    await pool.query(
      'INSERT INTO newsletter_subscribers (email) VALUES (?) ON DUPLICATE KEY UPDATE email = VALUES(email)',
      [email]
    );
    res.status(201).json({
      message: 'Thank you for subscribing to The Pickle Jar updates & offers!',
    });
  } catch (err) {
    next(err);
  }
}

async function submitContactMessage(req, res, next) {
  try {
    const { name, phone, email, subject, message } = req.body;
    await pool.query(
      `INSERT INTO contact_messages (name, phone, email, subject, message)
       VALUES (?, ?, ?, ?, ?)`,
      [
        name.trim(),
        (phone || '').trim(),
        email.trim().toLowerCase(),
        (subject || 'General Inquiry').trim(),
        message.trim(),
      ]
    );
    res.status(201).json({
      message: 'Thank you for reaching out! We have received your message and will respond shortly.',
    });
  } catch (err) {
    next(err);
  }
}

async function getDbCart(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT ci.id, ci.quantity, ci.product_id, ci.variant_id, ci.selected_spice_level,
              p.name, p.slug, p.image_url, p.is_available AS product_available,
              pv.label AS variant_label, pv.price, pv.is_available AS variant_available
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       JOIN product_variants pv ON pv.id = ci.variant_id
       WHERE ci.user_id = ?`,
      [req.user.id]
    );
    res.json({ items: rows });
  } catch (err) {
    next(err);
  }
}

async function syncDbCart(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { items } = req.body;
    await conn.beginTransaction();
    await conn.query('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);

    if (Array.isArray(items)) {
      for (const item of items) {
        if (item.productId && item.variantId && Number(item.quantity) > 0) {
          const spice = (item.selectedSpiceLevel || 'Spicy').slice(0, 60);
          await conn.query(
            `INSERT INTO cart_items (user_id, product_id, variant_id, selected_spice_level, quantity)
             VALUES (?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE quantity = VALUES(quantity)`,
            [req.user.id, Number(item.productId), Number(item.variantId), spice, Number(item.quantity)]
          );
        }
      }
    }

    await conn.commit();
    res.json({ message: 'Cart synchronized.' });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

module.exports = {
  getStorefrontData,
  subscribeNewsletter,
  submitContactMessage,
  getDbCart,
  syncDbCart,
};
