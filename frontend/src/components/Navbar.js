import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { token, logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="brand">Smart Parking Finder</div>
      <nav>
        <NavLink to="/">Dashboard</NavLink>
        <NavLink to="/parking">Parking List</NavLink>
        <NavLink to="/map">Map View</NavLink>
        {token ? (
          <>
            <NavLink to="/entry">Vehicle Entry</NavLink>
            <NavLink to="/exit">Vehicle Exit</NavLink>
            <button className="btn-link" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </nav>
      {token && <div className="nav-user">{user?.name}</div>}
    </header>
  );
}

export default Navbar;
