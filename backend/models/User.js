const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * Single User model handles both customers and vendors.
 * role field differentiates between them.
 * OTP is stored temporarily for signup verification.
 */
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['customer', 'vendor'],
    default: 'customer'
  },
  isVerified: {
    type: Boolean,
    default: false   // customers must verify via OTP; vendors start verified
  },
  // OTP fields (used during signup)
  otp: {
    code: String,
    expiresAt: Date
  },
  // Vendor-specific
  businessName: String,
  serviceType: String,  // e.g. "Hotel", "Flight", "Tour Package"
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

// Compare passwords
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
