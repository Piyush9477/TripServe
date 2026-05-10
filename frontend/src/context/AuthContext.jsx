import { createContext, useContext, useState, useEffect } from 'react';
import { getMe } from '../api';

/**
 * AuthContext provides global authentication state.
 * Wraps the entire app so any component can access user info.
 */
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while checking existing session

  // On app load, check if there's a saved token and fetch user
  useEffect(() => {
    const token = localStorage.getItem('tripserve_token');
    if (token) {
      getMe()
        .then(res => setUser(res.data.user))
        .catch(() => {
          // Token expired or invalid — clear it
          localStorage.removeItem('tripserve_token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('tripserve_token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('tripserve_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for easy access
export const useAuth = () => useContext(AuthContext);
