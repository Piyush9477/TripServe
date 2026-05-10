const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const { protect, authorize } = require('../middleware/auth');

// ─────────────────────────────────────────────────────────────────────────────
// GET VENDOR DASHBOARD - all bookings for this vendor
// GET /api/vendor/bookings
// ─────────────────────────────────────────────────────────────────────────────
router.get('/bookings', protect, authorize('vendor'), async (req, res) => {
  try {
    // Bookings this vendor accepted
    const myBookings = await Booking.find({ vendor: req.user._id })
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });

    // Pending bookings from ALL customers (available to accept)
    const pendingBookings = await Booking.find({ status: 'pending', vendor: null })
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });

    res.json({ myBookings, pendingBookings });
  } catch (err) {
    console.error('Vendor bookings error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// ACCEPT A BOOKING (Vendor)
// PUT /api/vendor/bookings/:id/accept
// ─────────────────────────────────────────────────────────────────────────────
router.put('/bookings/:id/accept', protect, authorize('vendor'), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    if (booking.status !== 'pending') {
      return res.status(400).json({ message: 'This booking is no longer available.' });
    }
    if (booking.vendor) {
      return res.status(400).json({ message: 'This booking is already accepted by another vendor.' });
    }

    // Assign this vendor to the booking
    booking.vendor = req.user._id;
    booking.status = 'accepted';
    booking.acceptedAt = new Date();
    await booking.save();

    await booking.populate('customer', 'name email');
    await booking.populate('vendor', 'name businessName');

    res.json({
      message: 'Booking accepted successfully! 🎉',
      booking
    });

  } catch (err) {
    console.error('Accept booking error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// MARK BOOKING AS DELIVERED (Vendor)
// PUT /api/vendor/bookings/:id/deliver
// ─────────────────────────────────────────────────────────────────────────────
router.put('/bookings/:id/deliver', protect, authorize('vendor'), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found.' });
    }
    // Only the vendor who accepted can mark as delivered
    if (booking.vendor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized. You did not accept this booking.' });
    }
    if (booking.status !== 'accepted') {
      return res.status(400).json({ message: `Cannot deliver booking with status: ${booking.status}` });
    }

    booking.status = 'delivered';
    booking.deliveredAt = new Date();
    await booking.save();

    await booking.populate('customer', 'name email');

    res.json({
      message: 'Service marked as delivered! ✅',
      booking
    });

  } catch (err) {
    console.error('Deliver booking error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
