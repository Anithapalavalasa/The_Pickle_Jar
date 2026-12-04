const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const NODE_ENV = process.env.NODE_ENV || 'development';

if (NODE_ENV === 'production') {
  const required = ['DB_HOST', 'DB_USER', 'DB_NAME', 'JWT_CUSTOMER_SECRET', 'JWT_ADMIN_SECRET'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
  }
}

const config = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: NODE_ENV,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'royal_ruchulu',
  },
  jwt: {
    customerSecret: process.env.JWT_CUSTOMER_SECRET || 'dev_only_customer_secret_replace_in_env',
    adminSecret: process.env.JWT_ADMIN_SECRET || 'dev_only_admin_secret_replace_in_env',
    customerExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    adminExpiresIn: process.env.ADMIN_JWT_EXPIRES_IN || '12h',
  },
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
  },
  whatsapp: {
    apiVersion: process.env.WHATSAPP_API_VERSION || 'v20.0',
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
    businessAccountId: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '',
    useTemplates: String(process.env.WHATSAPP_USE_TEMPLATES || 'false').toLowerCase() === 'true',
    supplierTemplate:
      process.env.WHATSAPP_SUPPLIER_TEMPLATE || 'royal_ruchulu_new_order_supplier',
    customerTemplatePrefix:
      process.env.WHATSAPP_CUSTOMER_TEMPLATE_PREFIX || 'royal_ruchulu_order_update',
  },
};

if (config.jwt.customerSecret === config.jwt.adminSecret) {
  throw new Error('JWT_CUSTOMER_SECRET and JWT_ADMIN_SECRET must be distinct values.');
}

module.exports = config;
