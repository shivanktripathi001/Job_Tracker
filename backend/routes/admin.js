const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authMiddleware = require('../middleware/auth');

// Apply auth middleware to all admin routes
router.use(authMiddleware);

// ✅ Middleware to check if user is admin
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied! Admins only.' });
  }
  next();
};

// Apply admin check to all routes
router.use(isAdmin);

// GET - Admin Dashboard Stats
router.get('/stats', (req, res) => {
  const stats = {};

  // Get total users
  db.query('SELECT COUNT(*) as totalUsers FROM users', (err, result) => {
    if (err) return res.status(500).json({ error: err });
    stats.totalUsers = result[0].totalUsers;

    // Get total applications
    db.query('SELECT COUNT(*) as totalApplications FROM applications',
      (err, result) => {
        if (err) return res.status(500).json({ error: err });
        stats.totalApplications = result[0].totalApplications;

        // Get applications by status
        db.query(`SELECT status, COUNT(*) as count 
          FROM applications GROUP BY status`,
          (err, result) => {
            if (err) return res.status(500).json({ error: err });
            stats.byStatus = result;

            res.json(stats);
          });
      });
  });
});

// GET - All Users with their application count
router.get('/users', (req, res) => {
  const sql = `
    SELECT 
      u.id, u.name, u.email, u.role, u.created_at,
      COUNT(a.id) as totalApplications
    FROM users u
    LEFT JOIN applications a ON u.id = a.user_id
    GROUP BY u.id
    ORDER BY u.created_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// GET - All Applications from all users
router.get('/applications', (req, res) => {
  const sql = `
    SELECT a.*, u.name as user_name, u.email as user_email
    FROM applications a
    JOIN users u ON a.user_id = u.id
    ORDER BY a.created_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// DELETE - Delete a user
router.delete('/users/:id', (req, res) => {
  db.query('DELETE FROM users WHERE id = ?',
    [req.params.id], (err) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: 'User deleted successfully!' });
    });
});

module.exports = router;