-- ROYAL RUCHULU - MySQL Database Schema
-- "Every Bite Has a Royal Taste!"

CREATE DATABASE IF NOT EXISTS royal_ruchulu
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE royal_ruchulu;

-- 1. Customers table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email),
  INDEX idx_users_phone (phone)
) ENGINE=InnoDB;

-- 2. Admin users table (strictly separate from customer users)
CREATE TABLE IF NOT EXISTS admin_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin', 'manager') NOT NULL DEFAULT 'super_admin',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_login_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_admin_email (email)
) ENGINE=InnoDB;

-- 3. Product categories
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  description VARCHAR(400) DEFAULT '',
  display_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_categories_slug (slug)
) ENGINE=InnoDB;

-- 4. Products table
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(160) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  short_description VARCHAR(260) NOT NULL,
  description TEXT NOT NULL,
  ingredients TEXT NOT NULL,
  spice_level VARCHAR(40) NOT NULL DEFAULT 'Spicy',
  spice_customization_enabled TINYINT(1) NOT NULL DEFAULT 1,
  is_spice_mandatory TINYINT(1) NOT NULL DEFAULT 1,
  spice_options_json TEXT NULL,
  spice_extra_charges_json TEXT NULL,
  promo_label VARCHAR(80) DEFAULT '',
  discount_percent DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  is_combo TINYINT(1) NOT NULL DEFAULT 0,
  is_sample_price TINYINT(1) NOT NULL DEFAULT 1,
  image_url VARCHAR(500) NOT NULL,
  is_best_seller TINYINT(1) NOT NULL DEFAULT 0,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  is_archived TINYINT(1) NOT NULL DEFAULT 0,
  rating DECIMAL(2,1) NOT NULL DEFAULT 4.8,
  review_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category FOREIGN KEY (category_id)
    REFERENCES categories(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX idx_products_category (category_id),
  INDEX idx_products_slug (slug),
  INDEX idx_products_best_seller (is_best_seller),
  INDEX idx_products_available (is_available)
) ENGINE=InnoDB;

-- 5. Product variants (weights for pickles, portions for curries)
CREATE TABLE IF NOT EXISTS product_variants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  label VARCHAR(80) NOT NULL,
  weight_grams INT NULL DEFAULT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock_qty INT NOT NULL DEFAULT 50,
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  display_order INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_variants_product FOREIGN KEY (product_id)
    REFERENCES products(id) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX idx_variants_product (product_id)
) ENGINE=InnoDB;

-- 5b. Dedicated inventory tracking per variant
CREATE TABLE IF NOT EXISTS inventory (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  variant_id INT NOT NULL UNIQUE,
  current_stock INT NOT NULL DEFAULT 30,
  reserved_stock INT NOT NULL DEFAULT 0,
  sold_quantity INT NOT NULL DEFAULT 0,
  low_stock_threshold INT NOT NULL DEFAULT 5,
  last_adjustment_note VARCHAR(255) DEFAULT '',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_inventory_product FOREIGN KEY (product_id)
    REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT fk_inventory_variant FOREIGN KEY (variant_id)
    REFERENCES product_variants(id) ON DELETE CASCADE,
  INDEX idx_inventory_product (product_id),
  INDEX idx_inventory_stock (current_stock)
) ENGINE=InnoDB;

-- 6. Database-backed cart items for logged-in customers
CREATE TABLE IF NOT EXISTS cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  variant_id INT NOT NULL,
  selected_spice_level VARCHAR(60) NOT NULL DEFAULT 'Spicy',
  quantity INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_cart_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_product FOREIGN KEY (product_id)
    REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_variant FOREIGN KEY (variant_id)
    REFERENCES product_variants(id) ON DELETE CASCADE,
  UNIQUE KEY uq_cart_user_variant_spice (user_id, variant_id, selected_spice_level),
  INDEX idx_cart_user (user_id)
) ENGINE=InnoDB;

-- 7. Saved customer delivery addresses
CREATE TABLE IF NOT EXISTS addresses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  label VARCHAR(60) NOT NULL DEFAULT 'Home',
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address_line VARCHAR(300) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pin_code VARCHAR(15) NOT NULL,
  is_default TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_addresses_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_addresses_user (user_id)
) ENGINE=InnoDB;

-- 8. Promotional coupons
CREATE TABLE IF NOT EXISTS coupons (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(40) NOT NULL UNIQUE,
  description VARCHAR(200) DEFAULT '',
  discount_type ENUM('PERCENT', 'FLAT') NOT NULL DEFAULT 'PERCENT',
  discount_value DECIMAL(10,2) NOT NULL,
  min_order_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  max_discount_amount DECIMAL(10,2) NULL DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  expires_at DATETIME NULL DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_coupons_code (code)
) ENGINE=InnoDB;

-- 9. Orders table
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(40) NOT NULL UNIQUE,
  user_id INT NULL DEFAULT NULL,
  customer_name VARCHAR(120) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  customer_email VARCHAR(160) DEFAULT '',
  delivery_address VARCHAR(350) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pin_code VARCHAR(15) NOT NULL,
  delivery_instructions VARCHAR(400) DEFAULT '',
  payment_method ENUM('COD', 'ONLINE_RAZORPAY') NOT NULL DEFAULT 'COD',
  payment_status ENUM('PENDING', 'PAID', 'FAILED') NOT NULL DEFAULT 'PENDING',
  razorpay_order_id VARCHAR(120) DEFAULT NULL,
  razorpay_payment_id VARCHAR(120) DEFAULT NULL,
  order_status ENUM('Pending', 'Confirmed', 'Rejected', 'Preparing', 'Dispatched', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Pending',
  whatsapp_consent TINYINT(1) NOT NULL DEFAULT 0,
  coupon_code VARCHAR(40) DEFAULT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  delivery_charge DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(10,2) NOT NULL,
  estimated_delivery VARCHAR(120) DEFAULT '1-2 business days (Curries same day local)',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_orders_number (order_number),
  INDEX idx_orders_user (user_id),
  INDEX idx_orders_status (order_status),
  INDEX idx_orders_created (created_at)
) ENGINE=InnoDB;

-- 10. Order line items
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NULL DEFAULT NULL,
  variant_id INT NULL DEFAULT NULL,
  product_name VARCHAR(160) NOT NULL,
  variant_label VARCHAR(80) NOT NULL,
  selected_spice_level VARCHAR(60) DEFAULT '',
  spice_extra_charge DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  unit_price DECIMAL(10,2) NOT NULL,
  quantity INT NOT NULL,
  line_total DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id)
    REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id)
    REFERENCES products(id) ON DELETE SET NULL,
  CONSTRAINT fk_order_items_variant FOREIGN KEY (variant_id)
    REFERENCES product_variants(id) ON DELETE SET NULL,
  INDEX idx_order_items_order (order_id)
) ENGINE=InnoDB;

-- 11. Customer reviews & homepage testimonials
CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NULL DEFAULT NULL,
  user_id INT NULL DEFAULT NULL,
  customer_name VARCHAR(120) NOT NULL,
  location VARCHAR(100) DEFAULT '',
  rating TINYINT NOT NULL DEFAULT 5,
  comment TEXT NOT NULL,
  is_featured_testimonial TINYINT(1) NOT NULL DEFAULT 0,
  is_approved TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reviews_product FOREIGN KEY (product_id)
    REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_reviews_product (product_id),
  INDEX idx_reviews_featured (is_featured_testimonial)
) ENGINE=InnoDB;

-- 12. Business settings (single row configuration managed via Admin Dashboard)
CREATE TABLE IF NOT EXISTS business_settings (
  id INT PRIMARY KEY DEFAULT 1,
  business_name VARCHAR(120) NOT NULL DEFAULT 'THE PICKLE JAR',
  tagline VARCHAR(200) NOT NULL DEFAULT 'Royal Taste. Your Spice. Your Price.',
  hero_headline VARCHAR(220) NOT NULL DEFAULT 'Experience the Royal Taste of Andhra!',
  hero_subtitle VARCHAR(350) NOT NULL DEFAULT 'Authentic Pickles and Traditional Non-Veg Delights, Made with Love.',
  hero_image_url VARCHAR(500) NOT NULL DEFAULT '/images/hero-andhra-chicken-pickle.jpg',
  about_story TEXT NOT NULL,
  contact_phone VARCHAR(40) NOT NULL DEFAULT '',
  whatsapp_number VARCHAR(40) NOT NULL DEFAULT '',
  contact_email VARCHAR(160) NOT NULL DEFAULT '',
  business_address VARCHAR(350) NOT NULL DEFAULT '',
  business_hours VARCHAR(180) NOT NULL DEFAULT 'Mon - Sun: 9:00 AM - 9:00 PM',
  instagram_url VARCHAR(255) DEFAULT '',
  facebook_url VARCHAR(255) DEFAULT '',
  youtube_url VARCHAR(255) DEFAULT '',
  delivery_charge DECIMAL(10,2) NOT NULL DEFAULT 60.00,
  free_delivery_threshold DECIMAL(10,2) NOT NULL DEFAULT 999.00,
  min_order_amount DECIMAL(10,2) NOT NULL DEFAULT 250.00,
  allowed_pin_codes TEXT,
  store_is_open TINYINT(1) NOT NULL DEFAULT 1,
  store_closed_message VARCHAR(300) DEFAULT 'We are temporarily paused for fresh batch preparation. Please check back shortly!',
  whatsapp_supplier_notify_enabled TINYINT(1) NOT NULL DEFAULT 1,
  whatsapp_customer_notify_enabled TINYINT(1) NOT NULL DEFAULT 1,
  whatsapp_supplier_template VARCHAR(120) DEFAULT 'royal_ruchulu_new_order_supplier',
  whatsapp_customer_template_prefix VARCHAR(120) DEFAULT 'royal_ruchulu_order_update',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 13. Promotional banners managed via Admin Dashboard
CREATE TABLE IF NOT EXISTS banners (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  subtitle VARCHAR(300) DEFAULT '',
  badge_text VARCHAR(80) DEFAULT 'Special Offer',
  cta_text VARCHAR(80) DEFAULT 'Shop Now',
  cta_link VARCHAR(180) DEFAULT '/shop/pickles',
  image_url VARCHAR(500) DEFAULT '',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 14. Newsletter subscribers
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(160) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 15. Contact form inquiries
CREATE TABLE IF NOT EXISTS contact_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) DEFAULT '',
  email VARCHAR(160) NOT NULL,
  subject VARCHAR(180) DEFAULT '',
  message TEXT NOT NULL,
  status ENUM('NEW', 'READ', 'RESOLVED') NOT NULL DEFAULT 'NEW',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 16. WhatsApp Notification Delivery & Error Logs
CREATE TABLE IF NOT EXISTS whatsapp_notification_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  recipient_type ENUM('SUPPLIER', 'CUSTOMER') NOT NULL,
  recipient_phone VARCHAR(40) NOT NULL DEFAULT '',
  event_type ENUM('ORDER_PLACED', 'CONFIRMED', 'REJECTED', 'PREPARING', 'DISPATCHED', 'DELIVERED', 'CANCELLED') NOT NULL,
  template_name VARCHAR(120) DEFAULT '',
  message_body TEXT NOT NULL,
  provider ENUM('WHATSAPP_CLOUD_API', 'MANUAL_FALLBACK') NOT NULL DEFAULT 'WHATSAPP_CLOUD_API',
  status ENUM('QUEUED', 'SENT', 'DELIVERED', 'FAILED', 'SKIPPED_NOT_CONFIGURED') NOT NULL DEFAULT 'QUEUED',
  provider_message_id VARCHAR(160) DEFAULT NULL,
  error_message VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_wa_logs_order FOREIGN KEY (order_id)
    REFERENCES orders(id) ON DELETE CASCADE,
  UNIQUE KEY uq_wa_order_recipient_event (order_id, recipient_type, event_type),
  INDEX idx_wa_logs_order (order_id),
  INDEX idx_wa_logs_status (status)
) ENGINE=InnoDB;
