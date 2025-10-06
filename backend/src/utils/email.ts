import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const requiredEmailEnv = ['EMAIL_HOST', 'EMAIL_PORT', 'EMAIL_USER', 'EMAIL_PASS'];
for (const key of requiredEmailEnv) {
  if (!process.env[key]) {
    console.warn(`Email config: ${key} is missing; email sending may fail.`);
  }
}

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT || 0),
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export default transporter;
