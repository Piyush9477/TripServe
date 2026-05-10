const nodemailer = require('nodemailer');

/**
 * Generates a 6-digit OTP and returns it.
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Creates a nodemailer transporter.
 * Uses Gmail in production; for demo we use Ethereal (fake SMTP) as fallback.
 * 
 * For production: set EMAIL_USER and EMAIL_PASS env vars with a real Gmail
 * and enable "App Passwords" in Google Account settings.
 */
const createTransporter = async () => {
  // If real credentials provided, use Gmail
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS && 
      process.env.EMAIL_PASS !== 'demo_password') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }

  // Otherwise use Ethereal (catches emails without sending - good for demo)
  const testAccount = await nodemailer.createTestAccount();
  const transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });
  return transporter;
};

/**
 * Sends OTP email to the customer during signup.
 * Returns { success, previewUrl } - previewUrl is available for Ethereal test emails.
 */
const sendOTPEmail = async (email, otp, name) => {
  try {
    const transporter = await createTransporter();

    const mailOptions = {
      from: `"TripServe 🌍" <${process.env.EMAIL_USER || 'noreply@tripserve.com'}>`,
      to: email,
      subject: 'Your TripServe Verification OTP',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #003580, #0071c2); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">TripServe 🌍</h1>
            <p style="color: #a8d4f5; margin: 5px 0 0;">Your Travel Companion</p>
          </div>
          <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 8px 8px;">
            <h2 style="color: #003580;">Hello, ${name}! 👋</h2>
            <p style="color: #555; font-size: 16px;">Use this OTP to verify your email and complete signup:</p>
            <div style="background: white; border: 2px dashed #0071c2; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
              <span style="font-size: 42px; font-weight: bold; letter-spacing: 10px; color: #003580;">${otp}</span>
            </div>
            <p style="color: #888; font-size: 14px;">⏰ This OTP expires in <strong>10 minutes</strong>.</p>
            <p style="color: #888; font-size: 14px;">If you didn't request this, please ignore this email.</p>
          </div>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    
    // For Ethereal test emails, return the preview URL
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log('📧 OTP Email Preview URL:', previewUrl);
    }

    return { success: true, previewUrl };
  } catch (err) {
    console.error('Email send error:', err.message);
    return { success: false, error: err.message };
  }
};

module.exports = { generateOTP, sendOTPEmail };
