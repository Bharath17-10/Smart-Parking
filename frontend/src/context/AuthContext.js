import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('parking_token') || '');
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('parking_user');
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem('parking_token', token);
    } else {
      localStorage.removeItem('parking_token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('parking_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('parking_user');
    }
  }, [user]);

  const login = (authToken, userData) => {
    setToken(authToken);
    setUser(userData);
  };

  const logout = () => {
    setToken('');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
