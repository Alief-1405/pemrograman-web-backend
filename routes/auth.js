const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const pool = require('../database');

// POST - Login
router.post('/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        status: 400,
        message: 'Username dan password harus diisi'
      });
    }

    // Cari user di database
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);

    if (rows.length === 0) {
      return res.status(401).json({
        status: 401,
        message: 'Username atau password salah'
      });
    }

    const user = rows[0];

    // Verifikasi password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({
        status: 401,
        message: 'Username atau password salah'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role
      },
      process.env.JWT_SECRET || 'sinema_jayakarta_secret_key',
      { expiresIn: '24h' }
    );

    res.json({
      status: 200,
      message: 'Login berhasil',
      data: {
        user: {
          id: user.id,
          username: user.username,
          role: user.role
        },
        token: token
      }
    });

  } catch (error) {
    res.status(500).json({
      status: 500,
      message: 'Error login',
      error: error.message
    });
  }
});

// POST - Logout
router.post('/auth/logout', (req, res) => {
  // Untuk JWT, logout cukup dengan menghapus token di client side
  res.json({
    status: 200,
    message: 'Logout berhasil'
  });
});

// GET - Verify token (untuk cek status login)
router.get('/auth/verify', (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      status: 401,
      message: 'Token tidak ditemukan'
    });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'sinema_jayakarta_secret_key', (err, user) => {
    if (err) {
      return res.status(403).json({
        status: 403,
        message: 'Token tidak valid'
      });
    }

    res.json({
      status: 200,
      message: 'Token valid',
      data: {
        user: user
      }
    });
  });
});

module.exports = router;