const nodemailer = require('nodemailer');
require('dotenv').config();

let transporter;

if (process.env.SMTP_HOST && process.env.SMTP_USER) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
} else {
  // Fallback - logger transport
  transporter = {
    sendMail: async (mailOptions) => {
      console.log('--- MAIL (dev fallback) ---');
      console.log(mailOptions);
      console.log('--- END MAIL ---');
      return Promise.resolve();
    }
  };
}

async function sendMail({ to, subject, text, html }) {
  try {
    await transporter.sendMail({
      from: process.env.FROM_EMAIL || (process.env.SMTP_USER || 'no-reply@example.com'),
      to,
      subject,
      text,
      html
    });
  } catch (error) {
    console.error('Error sending email:', error);
  }
}

module.exports = { sendMail };