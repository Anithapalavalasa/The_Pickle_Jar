const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const config = require('../config/env');

async function loginAdmin(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const [rows] = await pool.query(
      'SELECT id, full_name, email, password_hash, role, is_active FROM admin_users WHERE email = ?',
      [normalizedEmail]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid admin credentials.' });
    }

    const admin = rows[0];
    if (!admin.is_active) {
      return res.status(403).json({ message: 'This admin account is deactivated.' });
    }

    const isMatch = await bcrypt.compare(password, admin.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid admin credentials.' });
    }

    await pool.query('UPDATE admin_users SET last_login_at = NOW() WHERE id = ?', [admin.id]);

    const token = jwt.sign(
      {
        id: admin.id,
        email: admin.email,
        role: admin.role,
        tokenType: 'admin',
      },
      config.jwt.adminSecret,
      { expiresIn: config.jwt.adminExpiresIn }
    );

    res.json({
      message: 'Admin authentication successful.',
      token,
      admin: {
        id: admin.id,
        full_name: admin.full_name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getAdminMe(req, res) {
  res.json({ admin: req.admin });
}

module.exports = {
  loginAdmin,
  getAdminMe,
};
