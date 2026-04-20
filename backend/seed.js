const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Parking = require('./models/Parking');

dotenv.config();

const generateFloors = (totalSlots, availableSlots, vehicleTypes) => {
  const floors = [];
  let remainingSlots = totalSlots;
  let remainingAvailable = availableSlots;
  const numFloors = Math.min(3, Math.ceil(totalSlots / 20)); // up to 3 floors, min 20 slots per floor

  for (let i = 0; i < numFloors; i++) {
    const floorSlots = i === numFloors - 1 ? remainingSlots : Math.floor(remainingSlots / (numFloors - i));
    const floorAvailable = Math.min(floorSlots, remainingAvailable);
    remainingSlots -= floorSlots;
    remainingAvailable -= floorAvailable;

    const slots = [];
    for (let j = 1; j <= floorSlots; j++) {
      const slotId = `F${i + 1}-S${j}`;
      const occupied = j > floorAvailable;
      slots.push({
        slotId,
        occupied,
        vehicleType: occupied ? vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)] : undefined,
      });
    }

    floors.push({
      floorNumber: i + 1,
      type: i === 0 ? 'ground' : 'multi-storey',
      totalSlots: floorSlots,
      availableSlots: floorAvailable,
      slots,
    });
  }

  return floors;
};

const seedData = [
  {
    name: 'City Center Garage',
    address: '45 Main St, Downtown',
    location: { lat: 31.2530, lng: 75.7060 },
    totalSlots: 92,
    availableSlots: 35,
    vehicleTypes: ['car', 'bike'],
  },
  {
    name: 'Riverfront Parking',
    address: '210 River Ave',
    location: { lat: 31.2490, lng: 75.7065 },
    totalSlots: 70,
    availableSlots: 12,
    vehicleTypes: ['car', 'bike', 'scooter'],
  },
  {
    name: 'Market Street Lot',
    address: '12 Market St',
    location: { lat: 31.2575, lng: 75.7000 },
    totalSlots: 44,
    availableSlots: 5,
    vehicleTypes: ['car'],
  },
  {
    name: 'Hilltop Plaza Parking',
    address: '88 Hilltop Rd',
    location: { lat: 31.2605, lng: 75.7130 },
    totalSlots: 56,
    availableSlots: 20,
    vehicleTypes: ['car', 'truck'],
  },
  {
    name: 'Green Avenue Deck',
    address: '320 Green Ave',
    location: { lat: 31.2485, lng: 75.7090 },
    totalSlots: 60,
    availableSlots: 28,
    vehicleTypes: ['car', 'bike', 'scooter'],
  },
  {
    name: 'Lakeside Mall Parking',
    address: '150 Lake St',
    location: { lat: 31.2555, lng: 75.7180 },
    totalSlots: 80,
    availableSlots: 41,
    vehicleTypes: ['car', 'truck', 'bike'],
  },
];

const seedParking = async () => {
  await connectDB();
  await Parking.deleteMany({});

  const dataWithFloors = seedData.map((data) => ({
    ...data,
    floors: generateFloors(data.totalSlots, data.availableSlots, data.vehicleTypes),
  }));

  await Parking.insertMany(dataWithFloors);
  console.log('Sample parking data with floors and slots seeded.');
  process.exit();
};

seedParking().catch((err) => {
  console.error(err);
  process.exit(1);
});
