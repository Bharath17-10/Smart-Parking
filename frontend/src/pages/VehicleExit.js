import { useEffect, useMemo, useState } from 'react';
import api from '../api/axiosConfig';
import Spinner from '../components/Spinner';
import { QRCodeCanvas } from 'qrcode.react';

function VehicleExit() {
  const [bookings, setBookings] = useState([]);
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      setError('');
      try {
        const response = await api.get('/slots/bookings');
        setBookings(response.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const selectedBooking = useMemo(
    () => bookings.find((booking) => booking._id === selectedBookingId),
    [bookings, selectedBookingId]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setPaymentDetails(null);
    setLoading(true);

    try {
      const response = await api.post('/slots/exit', { bookingId: selectedBookingId });
      const { booking, payment } = response.data;
      setMessage(`Vehicle exit processed for ${booking.vehicleNumber}.`);
      setPaymentDetails(payment);
      setBookings((prev) => prev.filter((item) => item._id !== booking._id));
      setSelectedBookingId('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    setError('');
    setMessage('Payment completed successfully.');
    setPaymentDetails(null);
  };

  if (loading) return <Spinner />;

  return (
    <section className="form-page">
      <div className="card form-card">
        <h2>Vehicle Exit</h2>
        <p>Select a booked vehicle and record its exit to show the payment summary.</p>
        {error && <div className="alert">{error}</div>}
        {message && <div className="success">{message}</div>}
        <form onSubmit={handleSubmit}>
          <label>
            Booked vehicle
            <select value={selectedBookingId} onChange={(e) => setSelectedBookingId(e.target.value)} required>
              <option value="">Select a booked vehicle</option>
              {bookings.map((booking) => (
                <option key={booking._id} value={booking._id}>
                  {booking.vehicleNumber} - {booking.ownerName} ({booking.vehicleType}) @ {booking.parking.name}
                </option>
              ))}
            </select>
          </label>

          {selectedBooking && (
            <div className="card">
              <h3>Booking Details</h3>
              <p><strong>Owner:</strong> {selectedBooking.ownerName}</p>
              <p><strong>Vehicle:</strong> {selectedBooking.vehicleNumber}</p>
              <p><strong>Type:</strong> {selectedBooking.vehicleType}</p>
              <p><strong>Parking:</strong> {selectedBooking.parking.name}</p>
              <p><strong>Booked at:</strong> {new Date(selectedBooking.entryTime).toLocaleString()}</p>
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={!selectedBookingId}>
            Exit Vehicle
          </button>
        </form>

        {paymentDetails && (
          <div className="card" style={{ marginTop: '20px' }}>
            <h3>Payment Summary</h3>
            <p><strong>Rate:</strong> ₹{paymentDetails.rate}/hr</p>
            <p><strong>Hours charged:</strong> {paymentDetails.durationHours} hr</p>
            <p><strong>Total amount:</strong> ₹{paymentDetails.amount}</p>
            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <h4>Scan to Pay</h4>
              <QRCodeCanvas
                value={`upi://pay?pa=merchant@upi&pn=SmartParking&am=${paymentDetails.amount}&cu=INR&tn=ParkingPayment`}
                size={200}
                level="M"
              />
              <p style={{ marginTop: '10px', fontSize: '0.9rem', color: '#666' }}>
                UPI Payment QR Code for ₹{paymentDetails.amount}
              </p>
              <button
                type="button"
                className="btn-primary"
                style={{ marginTop: '20px' }}
                onClick={handlePaymentSuccess}
              >
                Payment Success
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default VehicleExit;
