// ===========================================
// Trade Pro - Auth Context (Global State)
// ===========================================
// Manages authentication state across the entire app
// Provides login, register, and logout functions

import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getProfile } from '../services/api';

const AuthContext = createContext();

/**
 * Custom hook to access auth context
 * Usage: const { user, login, logout } = useAuth();
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

/**
 * AuthProvider component - wraps the app to provide auth state
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount, check if user data exists in localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('tradepro_user');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);

      // Verify token is still valid by fetching profile
      getProfile()
        .then((res) => {
          // Update user data with latest from server
          const updatedUser = {
            ...parsed,
            balance: res.data.data.balance,
            role: res.data.data.role,
            name: res.data.data.name,
          };
          setUser(updatedUser);
          localStorage.setItem('tradepro_user', JSON.stringify(updatedUser));
        })
        .catch(() => {
          // Token expired - clear storage
          localStorage.removeItem('tradepro_user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  /**
   * Login function - authenticates user and stores token
   */
  const login = async (email, password) => {
    const response = await loginUser({ email, password });
    const userData = response.data.data;
    setUser(userData);
    localStorage.setItem('tradepro_user', JSON.stringify(userData));
    return userData;
  };

  /**
   * Register function - creates account and auto-logs in
   */
  const register = async (name, email, password) => {
    const response = await registerUser({ name, email, password });
    const userData = response.data.data;
    setUser(userData);
    localStorage.setItem('tradepro_user', JSON.stringify(userData));
    return userData;
  };

  /**
   * Logout function - clears user state and localStorage
   */
  const logout = () => {
    setUser(null);
    localStorage.removeItem('tradepro_user');
  };

  /**
   * Update user balance in context (after buy/sell)
   */
  const updateBalance = (newBalance) => {
    const updatedUser = { ...user, balance: newBalance };
    setUser(updatedUser);
    localStorage.setItem('tradepro_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateBalance,
        isAdmin: user?.role === 'admin',
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
