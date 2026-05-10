const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { generateOTP, sendOTPEmail } = require('../utils/otp');
const { protect } = require('../middleware/auth');

// Helper: create JWT token
const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// ─────────────────────────────────────────────────────────────────────────────
// CUSTOMER SIGNUP - Step 1: Register + Send OTP
// POST /api/auth/customer/signup
// ─────────────────────────────────────────────────────────────────────────────
router.post('/customer/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    // Check if email already exists and is verified
    const existingUser = await User.findOne({ email });
    if (existingUser && existingUser.isVerified) {
      return res.status(400).json({ message: 'Email already registered. Please login.' });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    let user;
    if (existingUser) {
      // Update existing unverified user (resend OTP scenario)
      existingUser.name = name;
      existingUser.password = password;
      existingUser.otp = { code: otp, expiresAt: otpExpiresAt };
      user = await existingUser.save();
    } else {
      // Create new user
      user = await User.create({
        name,
        email,
        password,
        role: 'customer',
        isVerified: false,
        otp: { code: otp, expiresAt: otpExpiresAt }
      });
    }

    // Send OTP email
    const emailResult = await sendOTPEmail(email, otp, name);

    res.status(201).json({
      message: 'OTP sent to your email. Please verify to complete signup.',
      userId: user._id
    });

  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// CUSTOMER SIGNUP - Step 2: Verify OTP
// POST /api/auth/customer/verify-otp
// ─────────────────────────────────────────────────────────────────────────────
router.post('/customer/verify-otp', async (req, res) => {
  try {
    const { userId, otp } = req.body;

    if (!userId || !otp) {
      return res.status(400).json({ message: 'User ID and OTP are required.' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Check OTP validity
    if (!user.otp || !user.otp.code) {
      return res.status(400).json({ message: 'No OTP found. Please signup again.' });
    }
    if (user.otp.code !== otp) {
      return res.status(400).json({ message: 'Incorrect OTP. Please try again.' });
    }
    if (user.otp.expiresAt < new Date()) {
      return res.status(400).json({ message: 'OTP has expired. Please signup again.' });
    }

    // Mark user as verified and clear OTP
    user.isVerified = true;
    user.otp = undefined;
    await user.save();

    // Issue JWT and log them in directly
    const token = signToken(user._id);

    res.json({
      message: 'Email verified! Welcome to TripServe 🎉',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    console.error('OTP verify error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// CUSTOMER / VENDOR LOGIN
// POST /api/auth/login
// ─────────────────────────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    // Find user by email and role
    const user = await User.findOne({ email, role: role || 'customer' });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    // Customers must verify email first
    if (user.role === 'customer' && !user.isVerified) {
      return res.status(401).json({ message: 'Please verify your email before logging in.' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = signToken(user._id);

    res.json({
      message: `Welcome back, ${user.name}! 👋`,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        businessName: user.businessName,
        serviceType: user.serviceType
      }
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// VENDOR SIGNUP (no OTP needed - vendors are trusted businesses)
// POST /api/auth/vendor/signup
// ─────────────────────────────────────────────────────────────────────────────
router.post('/vendor/signup', async (req, res) => {
  try {
    const { name, email, password, businessName, serviceType } = req.body;

    if (!name || !email || !password || !businessName || !serviceType) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Email already registered.' });
    }

    const vendor = await User.create({
      name,
      email,
      password,
      role: 'vendor',
      isVerified: true,  // Vendors are pre-verified
      businessName,
      serviceType
    });

    const token = signToken(vendor._id);

    res.status(201).json({
      message: 'Vendor account created successfully!',
      token,
      user: {
        id: vendor._id,
        name: vendor.name,
        email: vendor.email,
        role: vendor.role,
        businessName: vendor.businessName,
        serviceType: vendor.serviceType
      }
    });

  } catch (err) {
    console.error('Vendor signup error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET CURRENT USER (protected)
// GET /api/auth/me
// ─────────────────────────────────────────────────────────────────────────────
router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
