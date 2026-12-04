const crypto = require('crypto');
const config = require('../config/env');

function isRazorpayConfigured() {
  return Boolean(config.razorpay.keyId && config.razorpay.keySecret);
}

async function createRazorpayOrder({ amountPaise, receipt, notes = {} }) {
  if (!isRazorpayConfigured()) {
    const err = new Error(
      'Online payment gateway (Razorpay) is not configured yet. Please select Cash on Delivery.'
    );
    err.statusCode = 503;
    throw err;
  }

  const credentials = Buffer.from(
    `${config.razorpay.keyId}:${config.razorpay.keySecret}`
  ).toString('base64');

  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${credentials}`,
    },
    body: JSON.stringify({
      amount: Math.round(amountPaise),
      currency: 'INR',
      receipt,
      notes,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    const err = new Error(`Payment gateway rejected order creation: ${errorBody}`);
    err.statusCode = 502;
    throw err;
  }

  const order = await response.json();
  return {
    razorpayOrderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: config.razorpay.keyId,
  };
}

function verifyRazorpaySignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  if (!isRazorpayConfigured()) {
    return false;
  }
  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }

  const expected = crypto
    .createHmac('sha256', config.razorpay.keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(String(razorpaySignature), 'utf8');
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

module.exports = {
  isRazorpayConfigured,
  createRazorpayOrder,
  verifyRazorpaySignature,
};
