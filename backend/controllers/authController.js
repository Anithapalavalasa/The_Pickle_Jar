const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const config = require('../config/env');

function signCustomerToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      tokenType: 'customer',
    },
    config.jwt.customerSecret,
    { expiresIn: config.jwt.customerExpiresIn }
  );
}

async function registerCustomer(req, res, next) {
  try {
    const { fullName, email, phone, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.query(
      'INSERT INTO users (full_name, email, phone, password_hash) VALUES (?, ?, ?, ?)',
      [fullName.trim(), normalizedEmail, phone.trim(), passwordHash]
    );

    const user = {
      id: result.insertId,
      full_name: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
    };

    const token = signCustomerToken(user);
    res.status(201).json({
      message: 'Welcome to The Pickle Jar! Your account has been created.',
      token,
      user,
    });
  } catch (err) {
    next(err);
  }
}

async function loginCustomer(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const [rows] = await pool.query(
      'SELECT id, full_name, email, phone, password_hash, created_at FROM users WHERE email = ?',
      [normalizedEmail]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const userRow = rows[0];
    const isMatch = await bcrypt.compare(password, userRow.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const user = {
      id: userRow.id,
      full_name: userRow.full_name,
      email: userRow.email,
      phone: userRow.phone,
      created_at: userRow.created_at,
    };

    const token = signCustomerToken(user);
    res.json({
      message: 'Logged in successfully.',
      token,
      user,
    });
  } catch (err) {
    next(err);
  }
}

async function getProfile(req, res, next) {
  try {
    const [addresses] = await pool.query(
      'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC',
      [req.user.id]
    );
    res.json({
      user: req.user,
      addresses,
    });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { fullName, phone } = req.body;
    await pool.query(
      'UPDATE users SET full_name = ?, phone = ? WHERE id = ?',
      [fullName.trim(), phone.trim(), req.user.id]
    );
    const [rows] = await pool.query(
      'SELECT id, full_name, email, phone, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    res.json({
      message: 'Profile updated successfully.',
      user: rows[0],
    });
  } catch (err) {
    next(err);
  }
}

async function listAddresses(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC',
      [req.user.id]
    );
    res.json({ addresses: rows });
  } catch (err) {
    next(err);
  }
}

async function addAddress(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { label, fullName, phone, addressLine, city, state, pinCode, isDefault } = req.body;
    await conn.beginTransaction();

    if (isDefault) {
      await conn.query('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.id]);
    }

    const [result] = await conn.query(
      `INSERT INTO addresses (user_id, label, full_name, phone, address_line, city, state, pin_code, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        (label || 'Home').trim(),
        fullName.trim(),
        phone.trim(),
        addressLine.trim(),
        city.trim(),
        state.trim(),
        pinCode.trim(),
        isDefault ? 1 : 0,
      ]
    );

    await conn.commit();
    const [created] = await pool.query('SELECT * FROM addresses WHERE id = ?', [result.insertId]);
    res.status(201).json({
      message: 'Address saved successfully.',
      address: created[0],
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

async function deleteAddress(req, res, next) {
  try {
    const [result] = await pool.query(
      'DELETE FROM addresses WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Address not found.' });
    }
    res.json({ message: 'Address removed.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  registerCustomer,
  loginCustomer,
  getProfile,
  updateProfile,
  listAddresses,
  addAddress,
  deleteAddress,
};
