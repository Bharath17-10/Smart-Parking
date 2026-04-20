const express = require('express');
const auth = require('../middleware/auth');
const Parking = require('../models/Parking');
const Booking = require('../models/Booking');

const rates = {
  bike: 70,
  car: 100,
  truck: 150,
  van: 120,
  scooter: 70,
};

const calculatePayment = (vehicleType, entryTime, exitTime) => {
  const rate = rates[vehicleType] || 100;
  const durationHours = Math.max(1, Math.ceil((exitTime - new Date(entryTime)) / (1000 * 60 * 60)));
  return {
    rate,
    durationHours,
    amount: durationHours * rate,
  };
};

module.exports = (io) => {
  const router = express.Router();

  router.get('/bookings', auth, async (req, res) => {
    try {
      const bookings = await Booking.find({ isExited: false }).populate('parking');
      res.json(bookings);
    } catch (err) {
      res.status(500).json({ message: 'Unable to retrieve bookings.' });
    }
  });

  router.post('/entry', auth, async (req, res) => {
    try {
      const { parkingId, ownerName, phoneNumber, vehicleNumber, vehicleType } = req.body;
      if (!parkingId || !ownerName || !phoneNumber || !vehicleNumber || !vehicleType) {
        return res.status(400).json({ message: 'All booking fields are required.' });
      }

      const parking = await Parking.findById(parkingId);
      if (!parking) return res.status(404).json({ message: 'Parking not found.' });
      if (parking.availableSlots <= 0) {
        return res.status(400).json({ message: 'No available slots. Parking is full.' });
      }

      // DSA concept: Find empty slot using linear search through floors and slots
      let assignedFloor = null;
      let assignedSlot = null;
      for (const floor of parking.floors) {
        if (floor.availableSlots > 0) {
          for (const slot of floor.slots) {
            if (!slot.occupied) {
              assignedFloor = floor;
              assignedSlot = slot;
              break;
            }
          }
          if (assignedSlot) break;
        }
      }

      if (!assignedSlot) {
        return res.status(400).json({ message: 'No available slots found.' });
      }

      const booking = new Booking({
        parking: parking._id,
        floorNumber: assignedFloor.floorNumber,
        slotId: assignedSlot.slotId,
        ownerName,
        phoneNumber,
        vehicleNumber,
        vehicleType,
        bookingCode: `BK${Date.now()}${Math.floor(Math.random() * 1000)}`,
      });
      await booking.save();
      await booking.populate('parking');

      // Update slot
      assignedSlot.occupied = true;
      assignedSlot.vehicleType = vehicleType;
      assignedSlot.booking = booking._id;

      // Update floor and parking available slots
      assignedFloor.availableSlots -= 1;
      parking.availableSlots -= 1;

      await parking.save();
      io.emit('slotUpdate', parking);

      res.json({ parking, booking });
    } catch (err) {
      res.status(500).json({ message: 'Unable to process vehicle entry.' });
    }
  });

  router.post('/exit', auth, async (req, res) => {
    try {
      const { bookingId } = req.body;
      const booking = await Booking.findById(bookingId).populate('parking');
      if (!booking) return res.status(404).json({ message: 'Booking not found.' });
      if (booking.isExited) {
        return res.status(400).json({ message: 'This vehicle has already exited.' });
      }

      const payment = calculatePayment(booking.vehicleType, booking.entryTime, new Date());
      booking.exitTime = new Date();
      booking.paidAmount = payment.amount;
      booking.isExited = true;
      await booking.save();

      const parking = await Parking.findById(booking.parking._id);
      if (parking) {
        // Find and free the slot
        const floor = parking.floors.find(f => f.floorNumber === booking.floorNumber);
        if (floor) {
          const slot = floor.slots.find(s => s.slotId === booking.slotId);
          if (slot) {
            slot.occupied = false;
            slot.vehicleType = undefined;
            slot.booking = undefined;
            floor.availableSlots += 1;
          }
        }
        parking.availableSlots = Math.min(parking.totalSlots, parking.availableSlots + 1);
        await parking.save();
        io.emit('slotUpdate', parking);
      }

      res.json({ booking, parking, payment });
    } catch (err) {
      res.status(500).json({ message: 'Unable to process vehicle exit.' });
    }
  });

  return router;
};
