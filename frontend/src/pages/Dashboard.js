import { useEffect, useMemo, useState } from 'react';
import api from '../api/axiosConfig';
import ParkingCard from '../components/ParkingCard';
import Spinner from '../components/Spinner';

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

function Dashboard() {
  const [parking, setParking] = useState([]);
  const [nearest, setNearest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setError('');
      try {
        const response = await api.get('/parking');
        setParking(response.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const availability = useMemo(() => {
    const total = parking.reduce((sum, item) => sum + item.totalSlots, 0);
    const available = parking.reduce((sum, item) => sum + item.availableSlots, 0);
    const full = parking.filter((item) => item.availableSlots === 0).length;
    return { total, available, full, count: parking.length };
  }, [parking]);

  useEffect(() => {
    if (!parking.length || !userLocation) return;

    let closest = null;
    let closestDistance = Infinity;

    parking.forEach((spot) => {
      const distance = getDistanceKm(
        userLocation.lat,
        userLocation.lng,
        spot.location.lat,
        spot.location.lng
      );
      if (distance < closestDistance && spot.availableSlots > 0) {
        closestDistance = distance;
        closest = spot;
      }
    });

    if (closest) {
      setNearest(closest);
    }
  }, [parking, userLocation]);

  const handleEnableLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }

    setLocationError('');
    setNearest(null);
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        setLocationError('');
      },
      (error) => {
        let errorMsg = 'Unable to get your location.';
        if (error.code === error.PERMISSION_DENIED) {
          errorMsg = 'Location permission denied. Please enable location in browser settings.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMsg = 'Location information is unavailable.';
        } else if (error.code === error.TIMEOUT) {
          errorMsg = 'Location request timed out.';
        }
        setLocationError(errorMsg);
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  };

  if (loading) return <Spinner />;

  return (
    <section className="dashboard-page">
      <div className="grid-summary">
        <div className="stat-card">
          <h4>Total locations</h4>
          <p>{availability.count}</p>
        </div>
        <div className="stat-card">
          <h4>Total slots</h4>
          <p>{availability.total}</p>
        </div>
        <div className="stat-card">
          <h4>Available slots</h4>
          <p>{availability.available}</p>
        </div>
        <div className="stat-card">
          <h4>Full now</h4>
          <p>{availability.full}</p>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}
      {locationError && <div className="alert">{locationError}</div>}

      <div className="card highlight-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3>Nearest Available Parking</h3>
            {userLocation ? (
              <p style={{ fontSize: '0.9rem', color: '#666' }}>
                📍 Location enabled ({userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)})
              </p>
            ) : (
              <p style={{ fontSize: '0.9rem', color: '#999' }}>Enable location to find nearest parking</p>
            )}
          </div>
          <button 
            className="btn-primary" 
            onClick={handleEnableLocation}
            style={{ marginTop: 0 }}
          >
            {userLocation ? 'Change Location' : 'Enable Location'}
          </button>
        </div>

        {nearest ? (
          <div style={{ marginTop: '16px' }}>
            <p><strong>{nearest.name}</strong></p>
            <p>{nearest.address}</p>
            <p style={{ color: '#0984e3', fontWeight: 'bold', fontSize: '1.05rem' }}>
              📏 Distance: {getDistanceKm(userLocation.lat, userLocation.lng, nearest.location.lat, nearest.location.lng).toFixed(2)} km
            </p>
            <p>✓ Available slots: {nearest.availableSlots} / {nearest.totalSlots}</p>
          </div>
        ) : userLocation ? (
          <div style={{ marginTop: '16px' }}>
            <p style={{ color: '#e74c3c' }}>❌ No available parking nearby</p>
            <p style={{ fontSize: '0.9rem', color: '#666' }}>All nearby parking spots are full. Try changing your location.</p>
          </div>
        ) : (
          <div style={{ marginTop: '16px' }}>
            <p style={{ color: '#999' }}>Click "Enable Location" to find the nearest available parking</p>
          </div>
        )}
      </div>

      <div className="section-header">
        <h3>Parking Locations</h3>
      </div>
      <div className="grid-cards">
        {parking.map((parkingSpot) => (
          <ParkingCard key={parkingSpot._id} parking={parkingSpot} userLocation={userLocation} />
        ))}
      </div>
    </section>
  );
}

export default Dashboard;
