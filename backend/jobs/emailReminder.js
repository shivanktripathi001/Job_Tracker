const cron = require('node-cron');
const db = require('../config/db');
const { sendEmail } = require('../config/mailer');

// ✅ Runs every day at 8:00 AM - Day before reminder
cron.schedule('0 8 * * *', () => {
  console.log('Running day before interview reminder job...');
  sendInterviewReminders('tomorrow');
});

// ✅ Runs every minute - checks for interviews in next 10 minutes
cron.schedule('* * * * *', () => {
  sendInterviewReminders('10minutes');
});

function sendInterviewReminders(type) {
  let sql;

  if (type === 'tomorrow') {
    sql = `
      SELECT 
        a.company, 
        a.position, 
        a.interview_date, 
        a.interview_time,
        a.interview_stage,
        u.email as user_email,
        u.name as user_name
      FROM applications a
      JOIN users u ON a.user_id = u.id
      WHERE a.interview_date = DATE_ADD(CURDATE(), INTERVAL 1 DAY)
      AND a.interview_date IS NOT NULL
    `;
  } else {
    sql = `
      SELECT 
        a.company, 
        a.position, 
        a.interview_date, 
        a.interview_time,
        a.interview_stage,
        u.email as user_email,
        u.name as user_name
      FROM applications a
      JOIN users u ON a.user_id = u.id
      WHERE a.interview_date = CURDATE()
      AND a.interview_time IS NOT NULL
      AND TIMEDIFF(a.interview_time, DATE_FORMAT(NOW(), '%H:%i:%s')) 
        BETWEEN '00:00:00' AND '00:10:00'
    `;
  }

  db.query(sql, (err, results) => {
    if (err) {
      console.error('Error fetching interviews:', err);
      return;
    }

    if (results.length === 0) {
      if (type === 'tomorrow') {
        console.log('No interviews scheduled for tomorrow!');
      }
      return;
    }

    console.log(`Found ${results.length} interviews!`);

    // ✅ Send email to each user
    results.forEach(interview => {
      sendReminderEmail(interview, type);
    });
  });
}

async function sendReminderEmail(interview, type) {
  // ✅ Different subject based on type
  const subject = type === 'tomorrow'
    ? `🎯 Interview Reminder - ${interview.company} Tomorrow!`
    : `⏰ Your Interview at ${interview.company} Starts in 10 Minutes!`;

  // ✅ Different header color based on type
  const headerColor = type === 'tomorrow' ? '#2c3e50' : '#e74c3c';

  // ✅ Different header text based on type
  const headerText = type === 'tomorrow'
    ? '📅 Interview Tomorrow!'
    : '⏰ Interview in 10 Minutes!';

  // ✅ Different message based on type
  const message = type === 'tomorrow'
    ? 'You have an interview scheduled for tomorrow!'
    : 'Your interview starts in just 10 minutes! Get ready!';

  // ✅ Different tips based on type
  const tips = type === 'tomorrow'
    ? `
      <div style="background: #d5f5e3; padding: 15px; 
        border-radius: 8px; margin: 20px 0;">
        <p style="color: #27ae60; margin: 0; font-weight: bold;">
          💡 Tips for tomorrow:
        </p>
        <ul style="color: #2c3e50; margin-top: 10px;">
          <li>Research the company thoroughly</li>
          <li>Prepare your answers for common questions</li>
          <li>Get a good night sleep</li>
          <li>Arrive 10 minutes early</li>
        </ul>
      </div>
    `
    : `
      <div style="background: #fde8e8; padding: 15px; 
        border-radius: 8px; margin: 20px 0;">
        <p style="color: #e74c3c; margin: 0; font-weight: bold;">
          ⚡ Last minute checklist:
        </p>
        <ul style="color: #2c3e50; margin-top: 10px;">
          <li>Check your internet connection</li>
          <li>Have your resume ready</li>
          <li>Find a quiet place</li>
          <li>Take a deep breath and stay calm!</li>
        </ul>
      </div>
    `;

  // ✅ Build HTML email
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; 
      margin: 0 auto; padding: 20px;">
      
      <div style="background-color: ${headerColor}; padding: 20px; 
        border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0;">🗂️ Job Tracker</h1>
        <p style="color: white; margin: 5px 0 0 0;">
          ${headerText}
        </p>
      </div>

      <div style="background-color: #f8f9fa; padding: 30px; 
        border-radius: 0 0 10px 10px;">
        
        <h2 style="color: #2c3e50;">
          Hey ${interview.user_name}! 👋
        </h2>
        
        <p style="color: #7f8c8d; font-size: 16px;">
          ${message}
        </p>

        <div style="background: white; padding: 20px; 
          border-radius: 8px; 
          border-left: 4px solid ${headerColor};
          margin: 20px 0;">
          
          <h3 style="color: #2c3e50; margin-top: 0;">
            📋 Interview Details
          </h3>

          <table style="width: 100%;">
            <tr>
              <td style="color: #7f8c8d; padding: 8px 0;">
                🏢 Company
              </td>
              <td style="color: #2c3e50; font-weight: bold;">
                ${interview.company}
              </td>
            </tr>
            <tr>
              <td style="color: #7f8c8d; padding: 8px 0;">
                💼 Position
              </td>
              <td style="color: #2c3e50; font-weight: bold;">
                ${interview.position}
              </td>
            </tr>
            <tr>
              <td style="color: #7f8c8d; padding: 8px 0;">
                📅 Date
              </td>
              <td style="color: #2c3e50; font-weight: bold;">
                ${new Date(interview.interview_date)
                  .toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
              </td>
            </tr>
            <tr>
              <td style="color: #7f8c8d; padding: 8px 0;">
                🕐 Time
              </td>
              <td style="color: #2c3e50; font-weight: bold;">
                ${interview.interview_time || 'Not specified'}
              </td>
            </tr>
            <tr>
              <td style="color: #7f8c8d; padding: 8px 0;">
                🎯 Stage
              </td>
              <td style="color: #2c3e50; font-weight: bold;">
                ${interview.interview_stage || 'Not specified'}
              </td>
            </tr>
          </table>
        </div>

        ${tips}

        <p style="color: #7f8c8d; text-align: center; 
          font-size: 14px; margin-top: 20px;">
          Good luck with your interview! 🍀
        </p>

      </div>
    </div>
  `;

  try {
    await sendEmail(interview.user_email, subject, htmlContent);
    console.log(`${type === 'tomorrow'
      ? 'Day before' : '10 minute'} 
      reminder sent to ${interview.user_email} 
      for ${interview.company}`);
  } catch (err) {
    console.error(`Failed to send email to 
      ${interview.user_email}:`, err);
  }
}

module.exports = { sendInterviewReminders };