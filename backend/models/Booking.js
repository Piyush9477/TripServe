const mongoose = require('mongoose');

/**
 * Booking model represents a service booking by a customer.
 * Status flow: pending → accepted → delivered
 */
const bookingSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null   // null until a vendor accepts the booking
  },
  serviceType: {
    type: String,
    required: true,
    enum: ['Hotel', 'Flight', 'Tour Package', 'Car Rental', 'Cruise']
  },
  serviceDetails: {
    destination: String,
    checkIn: Date,
    checkOut: Date,
    guests: Number,
    specialRequests: String
  },
  totalAmount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'delivered', 'cancelled'],
    default: 'pending'
  },
  // Timestamps for each status change
  acceptedAt: Date,
  deliveredAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Booking', bookingSchema);
