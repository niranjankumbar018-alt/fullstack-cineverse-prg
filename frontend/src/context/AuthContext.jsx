import { createContext, useCallback, useEffect, useState } from 'react';
import {
  getUserProfile,
  loginUser,
  registerUser,
  updateUserProfile,
} from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('cineverse_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() =>
    localStorage.getItem('cineverse_token')
  );
  const [loading, setLoading] = useState(Boolean(token));

  const persistSession = (userData, jwtToken) => {
    localStorage.setItem('cineverse_token', jwtToken);
    localStorage.setItem('cineverse_user', JSON.stringify(userData));
    setToken(jwtToken);
    setUser(userData);
  };

  const logout = useCallback(() => {
    localStorage.removeItem('cineverse_token');
    localStorage.removeItem('cineverse_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!localStorage.getItem('cineverse_token')) {
      setLoading(false);
      return null;
    }
    try {
      const data = await getUserProfile();
      if (data?.user) {
        localStorage.setItem('cineverse_user', JSON.stringify(data.user));
        setUser(data.user);
      }
      return data;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    persistSession(data.user, data.token);
    return data;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    persistSession(data.user, data.token);
    return data;
  };

  const updateProfile = async (payload) => {
    const data = await updateUserProfile(payload);
    if (data?.user) {
      localStorage.setItem('cineverse_user', JSON.stringify(data.user));
      setUser(data.user);
    }
    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshProfile,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
