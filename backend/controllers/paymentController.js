const { pool } = require('../config/db');
const config = require('../config/env');
const paymentService = require('../services/paymentService');
const whatsappService = require('../services/whatsappService');

async function getPaymentConfig(req, res) {
  const configured = paymentService.isRazorpayConfigured();
  res.json({
    razorpayEnabled: configured,
    keyId: configured ? config.razorpay.keyId : null,
  });
}

async function verifyRazorpayPayment(req, res, next) {
  const conn = await pool.getConnection();
  try {
    if (!paymentService.isRazorpayConfigured()) {
      return res.status(503).json({
        message: 'Online payment gateway is not configured.',
      });
    }

    const { orderNumber, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    const [orders] = await pool.query(
      'SELECT * FROM orders WHERE order_number = ? AND razorpay_order_id = ?',
      [orderNumber, razorpayOrderId]
    );
    if (orders.length === 0) {
      return res.status(404).json({ message: 'Matching order not found.' });
    }

    const order = orders[0];
    const isValid = paymentService.verifyRazorpaySignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    if (!isValid) {
      await pool.query("UPDATE orders SET payment_status = 'FAILED' WHERE id = ?", [order.id]);
      return res.status(400).json({ message: 'Payment signature verification failed.' });
    }

    await conn.beginTransaction();

    await conn.query(
      `UPDATE orders
       SET payment_status = 'PAID', razorpay_payment_id = ?, order_status = 'Confirmed'
       WHERE id = ?`,
      [razorpayPaymentId, order.id]
    );

    if (order.order_status === 'Pending') {
      const [items] = await conn.query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
      for (const item of items) {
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

    await conn.commit();

    const [updated] = await pool.query('SELECT * FROM orders WHERE id = ?', [order.id]);
    const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
    const [settingsRows] = await pool.query('SELECT * FROM business_settings WHERE id = 1');

    if (updated[0].whatsapp_consent) {
      await whatsappService
        .notifyCustomerOrderEvent(updated[0], 'CONFIRMED', settingsRows[0] || {})
        .catch(() => {});
    }

    res.json({
      message: 'Payment verified and order confirmed!',
      order: {
        ...updated[0],
        items,
      },
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

module.exports = {
  getPaymentConfig,
  verifyRazorpayPayment,
};
