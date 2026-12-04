const express = require('express');
const { body } = require('express-validator');
const productController = require('../controllers/productController');
const { optionalCustomer } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

router.get('/categories', productController.listCategories);
router.get('/', productController.listProducts);
router.get('/:slugOrId', productController.getProductBySlug);

router.post(
  '/:productId/reviews',
  optionalCustomer,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
    body('comment').trim().isLength({ min: 5, max: 800 }).withMessage('Please write at least 5 characters.'),
  ],
  handleValidationErrors,
  productController.addProductReview
);

module.exports = router;
