const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  parking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Parking',
    required: true,
  },
  floorNumber: {
    type: Number,
    required: true,
  },
  slotId: {
    type: String,
    required: true,
  },
  ownerName: {
    type: String,
    required: true,
    trim: true,
  },
  phoneNumber: {
    type: String,
    required: true,
    trim: true,
  },
  vehicleNumber: {
    type: String,
    required: true,
    trim: true,
  },
  vehicleType: {
    type: String,
    required: true,
    trim: true,
    enum: ['car', 'bike', 'van', 'truck', 'scooter'],
    default: 'car',
  },
  bookingCode: {
    type: String,
    required: true,
    unique: true,
  },
  entryTime: {
    type: Date,
    default: Date.now,
  },
  exitTime: {
    type: Date,
  },
  paidAmount: {
    type: Number,
    default: 0,
  },
  isExited: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Booking', bookingSchema);
