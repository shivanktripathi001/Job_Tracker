const express = require('express');
const router = express.Router();
const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// ✅ REGISTER
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  // Check if email already exists
  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).json({ error: err });

    if (results.length > 0) {
      return res.status(400).json({ message: 'Email already exists!' });
    }

    // Encrypt password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new user
    db.query('INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword], (err, result) => {
        if (err) return res.status(500).json({ error: err });
        res.json({ message: 'Registration successful!' });
      });
  });
});

// ✅ LOGIN
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  // Check if user exists
  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).json({ error: err });

    if (results.length === 0) {
      return res.status(400).json({ message: 'Invalid email or password!' });
    }

    const user = results[0];

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password!' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      'jwt_secret_key',
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  });
});


// ✅ GET - Get user profile
router.get('/profile', (req, res) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ message: 'No token!' });

  const jwt = require('jsonwebtoken');
  const decoded = jwt.verify(token, 'jwt_secret_key');

  db.query('SELECT id, name, email, role, created_at FROM users WHERE id = ?',
    [decoded.id], (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.json(result[0]);
    });
});

// ✅ PUT - Update name
router.put('/profile', (req, res) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ message: 'No token!' });

  const jwt = require('jsonwebtoken');
  const decoded = jwt.verify(token, 'jwt_secret_key');
  const { name } = req.body;

  db.query('UPDATE users SET name = ? WHERE id = ?',
    [name, decoded.id], (err) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: 'Profile updated successfully!' });
    });
});

// ✅ PUT - Change password
router.put('/change-password', (req, res) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ message: 'No token!' });

  const jwt = require('jsonwebtoken');
  const bcrypt = require('bcryptjs');
  const decoded = jwt.verify(token, 'jwt_secret_key');
  const { currentPassword, newPassword } = req.body;

  // Get user from DB
  db.query('SELECT * FROM users WHERE id = ?',
    [decoded.id], async (err, results) => {
      if (err) return res.status(500).json({ error: err });

      const user = results[0];

      // Check current password
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Current password is incorrect!' });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password
      db.query('UPDATE users SET password = ? WHERE id = ?',
        [hashedPassword, decoded.id], (err) => {
          if (err) return res.status(500).json({ error: err });
          res.json({ message: 'Password changed successfully!' });
        });
    });
});

module.exports = router;