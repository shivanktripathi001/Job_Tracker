const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const applicationRoutes = require('./routes/applications');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');

app.use('/api/applications', applicationRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// ✅ Start Email Reminder Job
require('./jobs/emailReminder');
console.log('Email reminder job started!');

// ✅ TEST ONLY - Remove after testing
const { sendInterviewReminders } = require('./jobs/emailReminder');
app.get('/test-email', (req, res) => {
  sendInterviewReminders('tomorrow');
  sendInterviewReminders('10minutes');
  res.json({ message: 'Test emails triggered!' });
});

// Test route
app.get('/', (req, res) => {
  res.send('Job Tracker Backend is Running!');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});