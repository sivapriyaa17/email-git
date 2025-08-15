'use strict';
require('dotenv').config();
const nodemailer = require('nodemailer');

module.exports.sendEmail = async (event) => {
  try {
    // Parse JSON body
    let body;
    try {
      body = JSON.parse(event.body);
    } catch (parseError) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: 'Invalid JSON in request body' }),
      };
    }

    const { receiver_email, subject, body_text } = body;

    // Validate required fields
    if (!receiver_email || !subject || !body_text) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: 'receiver_email, subject, and body_text are required' }),
      };
    }

    // Configure email transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
      connectionTimeout: 10000, // 10 seconds
    });

    // Send email
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: receiver_email,
      subject: subject,
      text: body_text,
    });

    // Success
    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Email sent successfully' }),
    };
  } catch (error) {
    console.error(error);

    // Map specific errors to HTTP codes
    let statusCode = 500;
    let message = 'Internal Server Error';

    if (error.response && error.response.includes('Invalid login')) {
      statusCode = 401;
      message = 'Authentication failed. Check EMAIL_USER and EMAIL_PASSWORD.';
    } else if (error.code === 'ENOTFOUND') {
      statusCode = 503;
      message = 'SMTP server not reachable.';
    }

    return {
      statusCode: statusCode,
      body: JSON.stringify({ message, error: error.message }),
    };
  }
};
