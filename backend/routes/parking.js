const express = require('express');
const auth = require('../middleware/auth');
const Parking = require('../models/Parking');

const router = express.Router();

const toRadians = (degrees) => (degrees * Math.PI) / 180;

const getDistanceKm = (lat1, lng1, lat2, lng2) => {
  const earthRadiusKm = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
};

const normalizeLocation = (location) => {
  if (!location) return null;
  if (location.lat != null && location.lng != null) return { lat: location.lat, lng: location.lng };
  if (location.latitude != null && location.longitude != null) return { lat: location.latitude, lng: location.longitude };
  return null;
};

router.get('/', async (req, res) => {
  try {
    const parkingSpots = await Parking.find().sort({ name: 1 });
    const spotsWithCalculatedSlots = parkingSpots.map((spot) => ({
      ...spot.toObject(),
      availableSlots: spot.floors.reduce((sum, floor) => sum + floor.availableSlots, 0),
    }));
    res.json(spotsWithCalculatedSlots);
  } catch (err) {
    res.status(500).json({ message: 'Unable to fetch parking data.' });
  }
});

router.get('/nearest', async (req, res) => {
  try {
    const { lat, lng, maxDistance = 15 } = req.query;
    if (lat == null || lng == null) {
      return res.status(400).json({ message: 'lat and lng query parameters are required.' });
    }

    const userLat = parseFloat(lat);
    const userLng = parseFloat(lng);
    const maxDist = parseFloat(maxDistance);
    if (Number.isNaN(userLat) || Number.isNaN(userLng) || Number.isNaN(maxDist)) {
      return res.status(400).json({ message: 'lat, lng, and maxDistance must be numeric values.' });
    }

    const parkingSpots = await Parking.find();
    const spotsWithDistance = parkingSpots
      .map((spot) => {
        const spotLocation = normalizeLocation(spot.location);
        if (!spotLocation) return null;
        const distance = getDistanceKm(userLat, userLng, spotLocation.lat, spotLocation.lng);
        // Calculate availableSlots from floors
        const availableSlots = spot.floors.reduce((sum, floor) => sum + floor.availableSlots, 0);
        return {
          _id: spot._id,
          name: spot.name,
          address: spot.address,
          location: spotLocation,
          totalSlots: spot.totalSlots,
          availableSlots,
          vehicleTypes: spot.vehicleTypes,
          distance: Number(distance.toFixed(2)),
        };
      })
      .filter((spot) => spot && spot.availableSlots > 0 && spot.distance <= maxDist)
      .sort((a, b) => a.distance - b.distance);

    res.json(spotsWithDistance);
  } catch (err) {
    res.status(500).json({ message: 'Unable to fetch nearest parking locations.' });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { name, address, location, totalSlots, availableSlots, vehicleTypes } = req.body;
    const normalizedLocation = normalizeLocation(location);
    if (!name || !address || !normalizedLocation || totalSlots == null || availableSlots == null) {
      return res.status(400).json({ message: 'Missing parking location fields.' });
    }

    const parking = new Parking({
      name,
      address,
      location: normalizedLocation,
      totalSlots,
      availableSlots,
      vehicleTypes,
    });

    await parking.save();
    res.status(201).json(parking);
  } catch (err) {
    res.status(500).json({ message: 'Unable to create parking location.' });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const parking = await Parking.findById(req.params.id);
    if (!parking) return res.status(404).json({ message: 'Parking location not found.' });

    if (req.body.location) {
      const normalizedLocation = normalizeLocation(req.body.location);
      if (!normalizedLocation) {
        return res.status(400).json({ message: 'Invalid location format.' });
      }
      req.body.location = normalizedLocation;
    }

    Object.assign(parking, req.body);
    await parking.save();
    res.json(parking);
  } catch (err) {
    res.status(500).json({ message: 'Unable to update parking location.' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const parking = await Parking.findById(req.params.id);
    if (!parking) return res.status(404).json({ message: 'Parking location not found.' });

    await parking.deleteOne();
    res.json({ message: 'Parking location deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Unable to delete parking location.' });
  }
});

module.exports = router;
