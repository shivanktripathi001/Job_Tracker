const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authMiddleware = require('../middleware/auth');

// Apply auth middleware to all routes
router.use(authMiddleware);

// GET all applications of logged in user
router.get('/', (req, res) => {
  const { status } = req.query;
  let sql = 'SELECT * FROM applications WHERE user_id = ?';
  const params = [req.user.id];

  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  }

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// GET single application
router.get('/:id', (req, res) => {
  db.query('SELECT * FROM applications WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json(result[0]);
  });
});

// POST - Add new application
router.post('/', (req, res) => {
  const {
    company, position, status, date,
    interview_stage, notes, interview_date, interview_time
  } = req.body;

  const sql = `INSERT INTO applications 
    (company, position, status, date, interview_stage, 
    notes, interview_date, interview_time, user_id) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

  db.query(sql,
    [company, position, status, date, interview_stage,
      notes, interview_date, interview_time, req.user.id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: 'Application added!', id: result.insertId });
    });
});

// PUT - Update application
router.put('/:id', (req, res) => {
  const {
    company, position, status, date,
    interview_stage, notes, interview_date, interview_time
  } = req.body;

  const sql = `UPDATE applications SET 
    company=?, position=?, status=?, date=?, 
    interview_stage=?, notes=?, 
    interview_date=?, interview_time=?
    WHERE id=? AND user_id=?`;

  db.query(sql,
    [company, position, status, date,
      interview_stage, notes, interview_date, interview_time,
      req.params.id, req.user.id],
    (err) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: 'Application updated!' });
    });
});

// DELETE - Remove application
router.delete('/:id', (req, res) => {
  db.query('DELETE FROM applications WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id], (err) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: 'Application deleted!' });
    });
});

module.exports = router;