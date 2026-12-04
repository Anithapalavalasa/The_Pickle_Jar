const express = require('express');
const { body } = require('express-validator');
const storefrontController = require('../controllers/storefrontController');
const { requireCustomer } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

router.get('/', storefrontController.getStorefrontData);

router.post(
  '/newsletter',
  [body('email').isEmail().withMessage('Please enter a valid email address.')],
  handleValidationErrors,
  storefrontController.subscribeNewsletter
);

router.post(
  '/contact',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('message').trim().isLength({ min: 5 }).withMessage('Please enter your message.'),
  ],
  handleValidationErrors,
  storefrontController.submitContactMessage
);

router.get('/cart', requireCustomer, storefrontController.getDbCart);
router.put('/cart', requireCustomer, storefrontController.syncDbCart);

module.exports = router;
