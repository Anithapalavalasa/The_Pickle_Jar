const express = require('express');
const { body } = require('express-validator');
const adminAuthController = require('../controllers/adminAuthController');
const adminController = require('../controllers/adminController');
const { requireAdmin } = require('../middleware/authMiddleware');
const { adminAuthLimiter } = require('../middleware/rateLimiters');
const { uploadImage } = require('../middleware/uploadMiddleware');
const { handleValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

// Strictly separate Admin / Supplier Authentication
router.post(
  '/auth/login',
  adminAuthLimiter,
  [
    body('email').isEmail().withMessage('Valid admin email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  handleValidationErrors,
  adminAuthController.loginAdmin
);

router.get('/auth/me', requireAdmin, adminAuthController.getAdminMe);

// All routes below require valid Admin JWT
router.use(requireAdmin);

router.get('/dashboard', adminController.getDashboardStats);
router.post('/upload', uploadImage.single('image'), adminController.adminUploadImage);

// Products
router.get('/products', adminController.adminListProducts);
router.post(
  '/products',
  [
    body('categoryId').isInt().withMessage('Valid category is required.'),
    body('name').trim().isLength({ min: 2 }).withMessage('Product name is required.'),
    body('shortDescription').trim().notEmpty().withMessage('Short description is required.'),
    body('description').trim().notEmpty().withMessage('Full description is required.'),
    body('ingredients').trim().notEmpty().withMessage('Ingredients are required.'),
    body('imageUrl').trim().notEmpty().withMessage('Product image is required.'),
    body('variants').isArray({ min: 1 }).withMessage('At least one variant is required.'),
  ],
  handleValidationErrors,
  adminController.adminCreateProduct
);
router.put(
  '/products/:id',
  [
    body('categoryId').isInt().withMessage('Valid category is required.'),
    body('name').trim().isLength({ min: 2 }).withMessage('Product name is required.'),
    body('shortDescription').trim().notEmpty().withMessage('Short description is required.'),
    body('description').trim().notEmpty().withMessage('Full description is required.'),
    body('ingredients').trim().notEmpty().withMessage('Ingredients are required.'),
    body('imageUrl').trim().notEmpty().withMessage('Product image is required.'),
  ],
  handleValidationErrors,
  adminController.adminUpdateProduct
);
router.delete('/products/:id', adminController.adminDeleteProduct);

// Categories
router.get('/categories', adminController.adminListCategories);
router.post(
  '/categories',
  [body('name').trim().isLength({ min: 2 }).withMessage('Category name is required.')],
  handleValidationErrors,
  adminController.adminSaveCategory
);
router.delete('/categories/:id', adminController.adminDeleteCategory);

// Inventory
router.get('/inventory', adminController.adminListInventory);
router.patch(
  '/inventory/:variantId',
  [body('currentStock').isInt({ min: 0 }).withMessage('Stock quantity must be 0 or greater.')],
  handleValidationErrors,
  adminController.adminAdjustInventory
);

// Orders
router.get('/orders', adminController.adminListOrders);
router.patch('/orders/:id/status', adminController.adminUpdateOrderStatus);

// Customers
router.get('/customers', adminController.adminListCustomers);
router.get('/customers/:id/orders', adminController.adminGetCustomerOrders);

// Content & Business Settings
router.get('/content', adminController.adminGetContentAndSettings);
router.put('/settings', adminController.adminUpdateSettings);

router.post(
  '/banners',
  [body('title').trim().notEmpty().withMessage('Banner title is required.')],
  handleValidationErrors,
  adminController.adminSaveBanner
);
router.delete('/banners/:id', adminController.adminDeleteBanner);

router.post(
  '/testimonials',
  [
    body('customer_name').trim().notEmpty().withMessage('Customer name is required.'),
    body('comment').trim().notEmpty().withMessage('Testimonial comment is required.'),
  ],
  handleValidationErrors,
  adminController.adminSaveTestimonial
);
router.delete('/testimonials/:id', adminController.adminDeleteTestimonial);

router.post(
  '/coupons',
  [
    body('code').trim().notEmpty().withMessage('Coupon code is required.'),
    body('discount_value').isFloat({ gt: 0 }).withMessage('Discount value must be greater than 0.'),
  ],
  handleValidationErrors,
  adminController.adminSaveCoupon
);
router.delete('/coupons/:id', adminController.adminDeleteCoupon);

router.patch('/messages/:id', adminController.adminUpdateMessageStatus);

// WhatsApp Business Cloud API Settings & Logs
router.get('/whatsapp', adminController.adminGetWhatsAppOverview);
router.put('/whatsapp/settings', adminController.adminUpdateWhatsAppSettings);
router.post('/whatsapp/retry/:logId', adminController.adminRetryWhatsAppLog);

module.exports = router;
