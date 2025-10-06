import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Validate email configuration
const EMAIL_HOST = process.env.EMAIL_HOST;
const EMAIL_PORT = process.env.EMAIL_PORT;
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const EMAIL_SECURE = process.env.EMAIL_SECURE === 'true';

if (!EMAIL_HOST || !EMAIL_PORT || !EMAIL_USER || typeof EMAIL_PASS === 'undefined') {
  console.warn(
    'Warning: Email configuration is incomplete. Email functionality will not work properly. ' +
    'Please set EMAIL_HOST, EMAIL_PORT, EMAIL_USER, and EMAIL_PASS in your environment variables.'
  );
}

const transporter = nodemailer.createTransport({
  host: EMAIL_HOST || 'localhost',
  port: Number(EMAIL_PORT) || 587,
  secure: EMAIL_SECURE,
  auth: {
    user: EMAIL_USER || '',
    pass: EMAIL_PASS || '',
  },
});

export default transporter;
