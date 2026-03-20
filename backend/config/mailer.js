const { BrevoClient } = require('@getbrevo/brevo');
require('dotenv').config();

const sendEmail = async (to, subject, htmlContent) => {
  const client = new BrevoClient({
    apiKey: process.env.BREVO_API_KEY
  });

  try {
    const result = await client.transactionalEmails.sendTransacEmail({
      sender: {
        email: process.env.SENDER_EMAIL,
        name: process.env.SENDER_NAME
      },
      to: [{ email: to }],
      subject,
      htmlContent
    });
    console.log('Email sent successfully:', result);
    return result;
  } catch (err) {
    console.error('Email sending failed:', err);
    throw err;
  }
};

module.exports = { sendEmail };
