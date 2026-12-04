const express = require('express');
const { body } = require('express-validator');
const paymentController = require('../controllers/paymentController');
const { handleValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

router.get('/config', paymentController.getPaymentConfig);

router.post(
  '/razorpay/verify',
  [
    body('orderNumber').notEmpty().withMessage('Order number is required.'),
    body('razorpayOrderId').notEmpty().withMessage('Razorpay order ID is required.'),
    body('razorpayPaymentId').notEmpty().withMessage('Razorpay payment ID is required.'),
    body('razorpaySignature').notEmpty().withMessage('Razorpay signature is required.'),
  ],
  handleValidationErrors,
  paymentController.verifyRazorpayPayment
);

module.exports = router;
