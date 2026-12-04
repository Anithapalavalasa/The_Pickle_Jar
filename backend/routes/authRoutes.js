const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { requireCustomer } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiters');
const { handleValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

router.post(
  '/register',
  authLimiter,
  [
    body('fullName').trim().isLength({ min: 2, max: 120 }).withMessage('Full name is required.'),
    body('email').isEmail().withMessage('Valid email address is required.'),
    body('phone').trim().isLength({ min: 8, max: 20 }).withMessage('Valid mobile number is required.'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long.'),
  ],
  handleValidationErrors,
  authController.registerCustomer
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Valid email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  handleValidationErrors,
  authController.loginCustomer
);

router.get('/me', requireCustomer, authController.getProfile);

router.put(
  '/me',
  requireCustomer,
  [
    body('fullName').trim().isLength({ min: 2, max: 120 }).withMessage('Full name is required.'),
    body('phone').trim().isLength({ min: 8, max: 20 }).withMessage('Valid mobile number is required.'),
  ],
  handleValidationErrors,
  authController.updateProfile
);

router.get('/addresses', requireCustomer, authController.listAddresses);

router.post(
  '/addresses',
  requireCustomer,
  [
    body('fullName').trim().notEmpty().withMessage('Recipient name is required.'),
    body('phone').trim().isLength({ min: 8, max: 20 }).withMessage('Mobile number is required.'),
    body('addressLine').trim().isLength({ min: 5 }).withMessage('Delivery address is required.'),
    body('city').trim().notEmpty().withMessage('City is required.'),
    body('state').trim().notEmpty().withMessage('State is required.'),
    body('pinCode').trim().isLength({ min: 5, max: 12 }).withMessage('Valid PIN code is required.'),
  ],
  handleValidationErrors,
  authController.addAddress
);

router.delete('/addresses/:id', requireCustomer, authController.deleteAddress);

module.exports = router;
