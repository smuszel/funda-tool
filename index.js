const express = require('express');
const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const app = express();
const port = 3000;

// Target emails are hardcoded as an array
const targetEmails = ['stanislaw.muszel@gmail.com'];

// --- Nodemailer Transporter Setup ---
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_PORT == 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// --- GET Request Handler ---
// This route listens for a GET request and expects a query parameter "?content=..."
app.get('/send-email', async (req, res) => {
  // 1. Get the content from the URL query parameter
  const emailContent = req.query.content;

  if (!emailContent) {
    return res.status(400).json({
      message: 'Error: Missing "content" query parameter.',
      example_usage: `http://localhost:${port}/send-email?content=Hello%20World`,
    });
  }

  // 2. Define the email options
  const mailOptions = {
    from: process.env.SMTP_USER,
    to: targetEmails.join(', '), // Comma-separated list of recipients
    subject: 'test', // Hardcoded subject
    text: emailContent, // Dynamic content from the URL
  };

  try {
    // 3. Send the email
    let info = await transporter.sendMail(mailOptions);

    console.log(
      `Email sent successfully to ${targetEmails.length} recipients with content: "${emailContent}"`,
    );
    console.log('Message ID:', info.messageId);

    // 4. Send a success response
    res.status(200).json({
      message: `Email successfully triggered and sent to ${targetEmails.length} recipients.`,
      sent_content: emailContent,
      messageId: info.messageId,
    });
  } catch (error) {
    console.error('Error sending email:', error);

    // 5. Send an error response
    res.status(500).json({
      message: 'Failed to send email due to a server error.',
      error: error.message,
    });
  }
});

// --- Start the Server ---
app.listen(port, () => {
  console.log(`🚀 Server listening at http://localhost:${port}`);
  console.log(`\nReady to receive GET requests (Use ?content=YOUR_MESSAGE in the URL)`);
});
