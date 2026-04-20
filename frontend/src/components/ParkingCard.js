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

function ParkingCard({ parking, userLocation }) {
  const fullness = parking.availableSlots / parking.totalSlots;
  const status = fullness === 0 ? 'Full' : fullness < 0.3 ? 'Almost Full' : 'Available';
  const color = fullness === 0 ? '#e74c3c' : fullness < 0.3 ? '#f39c12' : '#2ecc71';

  return (
    <article className="parking-card">
      <div className="parking-header">
        <div>
          <h3>{parking.name}</h3>
          <p>{parking.address}</p>
        </div>
        <span className="status-pill" style={{ backgroundColor: color }}>
          {status}
        </span>
      </div>

      <div className="parking-meta">
        <div>
          <strong>Total</strong>
          <span>{parking.totalSlots}</span>
        </div>
        <div>
          <strong>Available</strong>
          <span>{parking.availableSlots}</span>
        </div>
        <div>
          <strong>Occupied</strong>
          <span>{parking.totalSlots - parking.availableSlots}</span>
        </div>
        {userLocation && parking.location && (
          <div>
            <strong>Distance</strong>
            <span>{getDistanceKm(userLocation.lat, userLocation.lng, parking.location.lat, parking.location.lng).toFixed(2)} km</span>
          </div>
        )}
      </div>

      <div className="parking-types">
        <strong>Vehicles:</strong>
        <span>{parking.vehicleTypes.join(', ')}</span>
      </div>
    </article>
  );
}

export default ParkingCard;
