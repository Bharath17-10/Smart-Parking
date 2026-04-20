import { Route, Routes, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ParkingList from './pages/ParkingList';
import VehicleEntry from './pages/VehicleEntry';
import VehicleExit from './pages/VehicleExit';
import MapView from './pages/MapView';

function App() {
  const { token } = useAuth();

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-content">
        <Routes>
          <Route path="/login" element={!token ? <Login /> : <Navigate to="/" />} />
          <Route path="/register" element={!token ? <Register /> : <Navigate to="/" />} />
          <Route path="/" element={<Dashboard />} />
          <Route path="/parking" element={<ParkingList />} />
          <Route path="/entry" element={token ? <VehicleEntry /> : <Navigate to="/login" />} />
          <Route path="/exit" element={token ? <VehicleExit /> : <Navigate to="/login" />} />
          <Route path="/map" element={<MapView />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
