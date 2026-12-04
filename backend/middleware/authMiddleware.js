const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { pool } = require('../config/db');

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

async function requireCustomer(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    const decoded = jwt.verify(token, config.jwt.customerSecret);
    if (decoded.tokenType !== 'customer') {
      return res.status(403).json({ message: 'Invalid customer session.' });
    }

    const [rows] = await pool.query(
      'SELECT id, full_name, email, phone, created_at FROM users WHERE id = ?',
      [decoded.id]
    );
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Account not found.' });
    }

    req.user = rows[0];
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Session expired or invalid. Please log in again.' });
  }
}

async function optionalCustomer(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, config.jwt.customerSecret);
    if (decoded.tokenType !== 'customer') {
      req.user = null;
      return next();
    }

    const [rows] = await pool.query(
      'SELECT id, full_name, email, phone FROM users WHERE id = ?',
      [decoded.id]
    );
    req.user = rows.length > 0 ? rows[0] : null;
    next();
  } catch {
    req.user = null;
    next();
  }
}

async function requireAdmin(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({ message: 'Admin authentication required.' });
    }

    const decoded = jwt.verify(token, config.jwt.adminSecret);
    if (decoded.tokenType !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    }

    const [rows] = await pool.query(
      'SELECT id, full_name, email, role, is_active FROM admin_users WHERE id = ?',
      [decoded.id]
    );
    if (rows.length === 0 || !rows[0].is_active) {
      return res.status(403).json({ message: 'Admin account is disabled or not found.' });
    }

    req.admin = rows[0];
    next();
  } catch {
    return res.status(401).json({ message: 'Admin session expired or invalid.' });
  }
}

module.exports = {
  requireCustomer,
  optionalCustomer,
  requireAdmin,
};
