const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const { protect, authorize } = require('../middleware/auth');

// ─────────────────────────────────────────────────────────────────────────────
// CREATE A BOOKING (Customer only)
// POST /api/bookings
// ─────────────────────────────────────────────────────────────────────────────
router.post('/', protect, authorize('customer'), async (req, res) => {
  try {
    const { serviceType, serviceDetails, totalAmount } = req.body;

    if (!serviceType || !totalAmount) {
      return res.status(400).json({ message: 'Service type and amount are required.' });
    }

    const booking = await Booking.create({
      customer: req.user._id,
      serviceType,
      serviceDetails,
      totalAmount,
      status: 'pending'
    });

    // Populate customer info before returning
    await booking.populate('customer', 'name email');

    res.status(201).json({
      message: 'Booking created successfully! Waiting for a vendor to accept.',
      booking
    });

  } catch (err) {
    console.error('Create booking error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET MY BOOKINGS (Customer's own bookings)
// GET /api/bookings/my
// ─────────────────────────────────────────────────────────────────────────────
router.get('/my', protect, authorize('customer'), async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id })
      .populate('vendor', 'name businessName serviceType')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (err) {
    console.error('Get bookings error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET ALL PENDING BOOKINGS (visible to vendors to accept)
// GET /api/bookings/pending
// ─────────────────────────────────────────────────────────────────────────────
router.get('/pending', protect, authorize('vendor'), async (req, res) => {
  try {
    const bookings = await Booking.find({ status: 'pending', vendor: null })
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
