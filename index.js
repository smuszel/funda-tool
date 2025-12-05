const express = require('express');
const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const app = express();
const port = 3000;

const targetEmails = ['stanislaw.muszel@gmail.com'];
// ----------------------------------------------------

// Middleware to parse incoming JSON request bodies
app.use(express.json());

// --- Nodemailer Transporter Setup ---
// Configure the transporter with your SMTP server details from the .env file
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_PORT == 465, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// --- POST Request Handler ---
// Listen for POST requests at the /send-email endpoint
app.post('/send-email', async (req, res) => {
  // 1. Define the email options
  const mailOptions = {
    from: process.env.SMTP_USER, // Sender address
    // --- 🎯 MODIFICATION: Join the array into a comma-separated string ---
    to: targetEmails.join(', '), // Nodemailer accepts a comma-separated string for multiple recipients
    // ---------------------------------------------------------------------
    subject: 'test', // Subject of the email
    text: 'test', // Plain text body of the email
  };

  try {
    // 2. Send the email
    let info = await transporter.sendMail(mailOptions);

    console.log(`Email sent successfully to ${targetEmails.length} recipients!`);
    console.log('Message ID:', info.messageId);

    // 3. Send a success response back to the client
    res.status(200).json({
      message: `Email successfully sent to ${targetEmails.length} recipients.`,
      recipients: targetEmails,
      messageId: info.messageId,
    });
  } catch (error) {
    console.error('Error sending email:', error);

    // 4. Send an error response
    res.status(500).json({
      message: 'Failed to send email.',
      error: error.message,
    });
  }
});

// --- Start the Server ---
app.listen(port, () => {
  console.log(`🚀 Server listening at http://localhost:${port}`);
  console.log(`\nReady to receive POST requests at http://localhost:${port}/send-email`);
});
