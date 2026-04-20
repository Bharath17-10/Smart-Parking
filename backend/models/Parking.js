const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  slotId: {
    type: String,
    required: true,
  },
  occupied: {
    type: Boolean,
    default: false,
  },
  vehicleType: {
    type: String,
    enum: ['car', 'bike', 'van', 'truck', 'scooter'],
  },
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
  },
});

const floorSchema = new mongoose.Schema({
  floorNumber: {
    type: Number,
    required: true,
  },
  type: {
    type: String,
    enum: ['ground', 'multi-storey'],
    default: 'ground',
  },
  totalSlots: {
    type: Number,
    required: true,
    min: 0,
  },
  availableSlots: {
    type: Number,
    required: true,
    min: 0,
  },
  slots: [slotSchema],
});

const parkingSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  address: {
    type: String,
    required: true,
    trim: true,
  },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  totalSlots: {
    type: Number,
    required: true,
    min: 0,
  },
  availableSlots: {
    type: Number,
    required: true,
    min: 0,
  },
  floors: [floorSchema],
  vehicleTypes: {
    type: [String],
    default: ['car'],
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Parking', parkingSchema);
