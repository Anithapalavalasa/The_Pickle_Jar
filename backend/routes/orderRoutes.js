const express = require('express');
const { body } = require('express-validator');
const orderController = require('../controllers/orderController');
const { requireCustomer, optionalCustomer } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

router.post(
  '/validate-coupon',
  [body('code').trim().notEmpty().withMessage('Please enter a coupon code.')],
  handleValidationErrors,
  orderController.validateCoupon
);

router.post(
  '/',
  optionalCustomer,
  [
    body('customerName').trim().isLength({ min: 2 }).withMessage('Customer full name is required.'),
    body('customerPhone').trim().isLength({ min: 8, max: 20 }).withMessage('Valid mobile number is required.'),
    body('customerEmail').optional({ values: 'falsy' }).isEmail().withMessage('Please enter a valid email address.'),
    body('deliveryAddress').trim().isLength({ min: 5 }).withMessage('Delivery address is required.'),
    body('city').trim().notEmpty().withMessage('City is required.'),
    body('state').trim().notEmpty().withMessage('State is required.'),
    body('pinCode').trim().isLength({ min: 5, max: 12 }).withMessage('Valid PIN code is required.'),
    body('paymentMethod').isIn(['COD', 'ONLINE_RAZORPAY']).withMessage('Select a valid payment method.'),
    body('items').isArray({ min: 1 }).withMessage('Your cart must contain at least one item.'),
  ],
  handleValidationErrors,
  orderController.createOrder
);

router.get('/my-orders', requireCustomer, orderController.getMyOrders);
router.get('/track/:orderNumber', optionalCustomer, orderController.trackOrder);

module.exports = router;
