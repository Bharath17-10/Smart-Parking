import { useEffect, useMemo, useState } from 'react';
import api from '../api/axiosConfig';
import ParkingCard from '../components/ParkingCard';
import Spinner from '../components/Spinner';

const VEHICLE_TYPES = ['car', 'bike', 'scooter'];

function ParkingList() {
  const [parking, setParking] = useState([]);
  const [filters, setFilters] = useState({ type: '', availability: '', search: '', distance: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchParking = async () => {
      setLoading(true);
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
    fetchParking();
  }, []);

  const filtered = useMemo(() => {
    return parking
      .filter((spot) => {
        if (filters.type && !spot.vehicleTypes.includes(filters.type)) return false;
        if (filters.availability === 'available' && spot.availableSlots === 0) return false;
        if (filters.availability === 'full' && spot.availableSlots > 0) return false;
        if (filters.search) {
          const searchText = filters.search.toLowerCase();
          return spot.name.toLowerCase().includes(searchText) || spot.address.toLowerCase().includes(searchText);
        }
        return true;
      })
      .slice(0, 40);
  }, [parking, filters]);

  if (loading) return <Spinner />;

  return (
    <section className="parking-page">
      <div className="page-header">
        <div>
          <h2>Search Parking</h2>
          <p>Use filters to find spots that fit your vehicle and availability needs.</p>
        </div>
      </div>

      <div className="filter-row">
        <label>
          Vehicle type
          <select name="type" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
            <option value="">All</option>
            {VEHICLE_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </label>

        <label>
          Availability
          <select name="availability" value={filters.availability} onChange={(e) => setFilters({ ...filters, availability: e.target.value })}>
            <option value="">Any</option>
            <option value="available">Available</option>
            <option value="full">Full</option>
          </select>
        </label>

        <label className="search-field">
          Search
          <input type="text" name="search" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} placeholder="Parking name or address" />
        </label>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="grid-cards">
        {filtered.length > 0 ? (
          filtered.map((spot) => <ParkingCard key={spot._id} parking={spot} />)
        ) : (
          <div className="card empty-state">No parking spots match your criteria.</div>
        )}
      </div>
    </section>
  );
}

export default ParkingList;
