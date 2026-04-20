import { useEffect, useState } from 'react';
import api from '../api/axiosConfig';
import Spinner from '../components/Spinner';
import { QRCodeCanvas } from 'qrcode.react';

function VehicleEntry() {
  const [parking, setParking] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('car');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    // Load booking from localStorage on mount
    const savedBooking = localStorage.getItem('currentBooking');
    if (savedBooking) {
      try {
        setBooking(JSON.parse(savedBooking));
      } catch (err) {
        console.error('Error loading saved booking:', err);
      }
    }

    const fetchParking = async () => {
      setError('');
      try {
        const response = await api.get('/parking');
        setParking(response.data.filter((slot) => slot.availableSlots > 0));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchParking();
  }, []);

  const handleClearBooking = () => {
    setBooking(null);
    localStorage.removeItem('currentBooking');
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const response = await api.post('/slots/entry', {
        parkingId: selectedId,
        ownerName,
        phoneNumber,
        vehicleNumber,
        vehicleType,
      });
      const { parking, booking } = response.data;
      setMessage(`Booked ${booking.vehicleType} ${booking.vehicleNumber} for ${booking.ownerName} at Floor ${booking.floorNumber}, Slot ${booking.slotId}. Available slots now: ${parking.availableSlots}`);
      setBooking(booking);
      // Save booking to localStorage for persistence
      localStorage.setItem('currentBooking', JSON.stringify(booking));
      setParking((prev) => prev.map((item) => item._id === parking._id ? parking : item));
      setSelectedId('');
      setOwnerName('');
      setPhoneNumber('');
      setVehicleNumber('');
      setVehicleType('car');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <section className="form-page">
      <div className="card form-card">
        <h2>Vehicle Entry</h2>
        <p>Select a parking location and record the vehicle arrival.</p>
        {error && <div className="alert">{error}</div>}
        {message && <div className="success">{message}</div>}
        <form onSubmit={handleSubmit}>
          <label>
            Parking location
            <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} required>
              <option value="">Select location</option>
              {parking.map((spot) => (
                <option key={spot._id} value={spot._id}>
                  {spot.name} ({spot.availableSlots} free)
                </option>
              ))}
            </select>
          </label>
          <label>
            Owner name
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Enter vehicle owner name"
              required
            />
          </label>
          <label>
            Phone number
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="Enter contact number"
              required
            />
          </label>
          <label>
            Vehicle number
            <input
              type="text"
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value)}
              placeholder="Enter vehicle registration number"
              required
            />
          </label>
          <label>
            Vehicle type
            <select value={vehicleType} onChange={(e) => setVehicleType(e.target.value)} required>
              <option value="car">Car</option>
              <option value="bike">Bike</option>
              <option value="van">Van</option>
              <option value="truck">Truck</option>
              <option value="scooter">Scooter</option>
            </select>
          </label>
          <button type="submit" className="btn-primary" disabled={!selectedId || !ownerName || !phoneNumber || !vehicleNumber}>
            Book Slot
          </button>
        </form>

        {booking && (
          <div className="card" style={{ marginTop: '20px' }}>
            <h3>Booking Confirmed</h3>
            <p><strong>Booking Code:</strong> {booking.bookingCode}</p>
            <p><strong>Vehicle:</strong> {booking.vehicleNumber}</p>
            <p><strong>Owner:</strong> {booking.ownerName}</p>
            <p><strong>Type:</strong> {booking.vehicleType}</p>
            <p><strong>Parking:</strong> {booking.parking.name}</p>
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <h4>Show This QR at Parking Entry</h4>
              <QRCodeCanvas
                value={`BOOKING:${booking.bookingCode}|VEHICLE:${booking.vehicleNumber}|OWNER:${booking.ownerName}`}
                size={220}
                level="H"
              />
              <p style={{ marginTop: '10px', fontSize: '0.9rem', color: '#666' }}>
                Scan this QR at the parking gate to confirm your slot
              </p>
            </div>
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <button 
                type="button" 
                className="btn-primary" 
                onClick={handleClearBooking}
                style={{ backgroundColor: '#dc3545' }}
              >
                Clear Booking
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default VehicleEntry;
