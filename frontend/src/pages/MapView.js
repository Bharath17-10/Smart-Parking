import { useCallback, useEffect, useMemo, useState } from 'react';
import { GoogleMap, InfoWindow, Marker, useJsApiLoader } from '@react-google-maps/api';
import api from '../api/axiosConfig';
import Spinner from '../components/Spinner';

const defaultCenter = { lat: 40.73061, lng: -73.935242 };
const mapContainerStyle = { width: '100%', height: '580px' };

function MapView() {
  const [userLocation, setUserLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState('idle');
  const [locationError, setLocationError] = useState('');
  const [parkingList, setParkingList] = useState([]);
  const [selectedSpot, setSelectedSpot] = useState(null);
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const googleMapsKey = process.env.REACT_APP_GOOGLE_MAPS_KEY;
  const { isLoaded, loadError } = useJsApiLoader({ googleMapsApiKey: googleMapsKey });
  const mapCenter = userLocation || defaultCenter;
  const osmBounds = {
    west: mapCenter.lng - 0.05,
    south: mapCenter.lat - 0.03,
    east: mapCenter.lng + 0.05,
    north: mapCenter.lat + 0.03,
  };
  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${osmBounds.west}%2C${osmBounds.south}%2C${osmBounds.east}%2C${osmBounds.north}&layer=mapnik&marker=${mapCenter.lat}%2C${mapCenter.lng}`;

  const handleGeoSuccess = useCallback((position) => {
    const newLocation = {
      lat: position.coords.latitude,
      lng: position.coords.longitude,
    };
    setUserLocation(newLocation);
    setLocationStatus('ready');
    setLocationError('');
  }, []);

  const handleGeoError = useCallback((error) => {
    const message =
      error.code === 1
        ? 'Location permission denied. Click enable location to try again.'
        : 'Unable to determine your location. Please try again in a moment.';
    setLocationError(message);
    setLocationStatus('error');
    setIsLoading(false);
  }, []);

  const fetchLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError('Your browser does not support location services.');
      setLocationStatus('error');
      return;
    }

    setLocationStatus('loading');
    setLocationError('Fetching your live location...');

    navigator.geolocation.getCurrentPosition(handleGeoSuccess, handleGeoError, {
      enableHighAccuracy: true,
      maximumAge: 15000,
      timeout: 20000,
    });
  }, [handleGeoError, handleGeoSuccess]);

  const fetchNearestParking = useCallback(async (location) => {
    if (!location) return;
    setIsLoading(true);
    setApiError('');

    try {
      const response = await api.get(`/parking/nearest?lat=${location.lat}&lng=${location.lng}`);
      setParkingList(response.data);
    } catch (err) {
      setApiError(err.message || 'Unable to load nearest parking locations.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLocation();
  }, [fetchLocation]);

  useEffect(() => {
    if (userLocation) {
      fetchNearestParking(userLocation);
    }
  }, [fetchNearestParking, userLocation]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (locationStatus === 'ready') {
        fetchLocation();
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [fetchLocation, locationStatus]);

  const nearestAvailable = useMemo(() => {
    return parkingList.find((spot) => spot.availableSlots > 0);
  }, [parkingList]);

  if (loadError) {
    return <div className="alert">Google Maps failed to load. Check your API key and network connection.</div>;
  }

  if (googleMapsKey && !isLoaded) {
    return <Spinner />;
  }

  return (
    <section className="map-page">
      <div className="page-header">
        <div>
          <h2>Live Location & Nearest Parking</h2>
          <p>See your current position and the closest parking spots nearby.</p>
        </div>
        <button className="btn-primary" type="button" onClick={fetchLocation}>
          Find Nearest Parking
        </button>
      </div>

      {(locationStatus === 'loading' || isLoading) && <Spinner />}
      {locationError && <div className="alert">{locationError}</div>}
      {apiError && <div className="alert">{apiError}</div>}

      <div className="nearest-panel">
        <div className="card nearest-card">
          <h3>Nearest Parking</h3>
          {nearestAvailable ? (
            <div>
              <h4>{nearestAvailable.name}</h4>
              <p>{nearestAvailable.address}</p>
              <p>Distance: {nearestAvailable.distance} km</p>
              <p>Available slots: {nearestAvailable.availableSlots}</p>
              <a
                className="link-button"
                href={`https://www.google.com/maps/dir/?api=1&destination=${nearestAvailable.location.lat},${nearestAvailable.location.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                Open in Google Maps
              </a>
            </div>
          ) : (
            <p>No nearby available parking found yet.</p>
          )}
        </div>

        <div className="card parking-list-card">
          <h3>Nearest Parking List</h3>
          {parkingList.length === 0 ? (
            <p>Parking data will appear here after location is enabled.</p>
          ) : (
            parkingList.slice(0, 6).map((spot) => (
              <div key={spot._id} className={`parking-row ${spot.availableSlots > 0 ? 'available' : 'full'}`}>
                <div>
                  <strong>{spot.name}</strong>
                  <p>{spot.address}</p>
                </div>
                <div>
                  <span>{spot.distance} km</span>
                  <span>{spot.availableSlots} free</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="map-wrapper">
        {googleMapsKey ? (
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={userLocation || defaultCenter}
            zoom={13}
          >
            {userLocation && <Marker position={userLocation} label="You" />}

            {parkingList.map((spot) => (
              <Marker
                key={spot._id}
                position={spot.location}
                onClick={() => setSelectedSpot(spot)}
              />
            ))}

            {selectedSpot && (
              <InfoWindow
                position={selectedSpot.location}
                onCloseClick={() => setSelectedSpot(null)}
              >
                <div>
                  <h4>{selectedSpot.name}</h4>
                  <p>{selectedSpot.address}</p>
                  <p>Distance: {selectedSpot.distance} km</p>
                  <p>Available: {selectedSpot.availableSlots}</p>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        ) : (
          <div className="osm-fallback">
            <div className="alert">
              Google Maps API key is missing. Showing OpenStreetMap fallback.
              To enable full Google Maps functionality, set <code>REACT_APP_GOOGLE_MAPS_KEY</code> in <code>frontend/.env</code> and restart the app.
            </div>
            <iframe
              title="OpenStreetMap fallback"
              src={osmUrl}
              width="100%"
              height="580"
              style={{ border: 0 }}
              loading="lazy"
            />
          </div>
        )}
      </div>
    </section>
  );
}

export default MapView;
