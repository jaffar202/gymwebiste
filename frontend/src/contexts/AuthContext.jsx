import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../api/index.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem('fittrack_token');
    const storedUser = localStorage.getItem('fittrack_user');
    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {}
    }
    // Verify token is still valid
    if (token) {
      authAPI.getMe()
        .then(data => {
          const u = data.data || data.user || data;
          setUser(u);
          localStorage.setItem('fittrack_user', JSON.stringify(u));
        })
        .catch(() => {
          localStorage.removeItem('fittrack_token');
          localStorage.removeItem('fittrack_user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authAPI.login(credentials);
    const token = data.token || data.data?.token;
    const userData = data.user || data.data?.user || data.data;
    if (token) {
      localStorage.setItem('fittrack_token', token);
      localStorage.setItem('fittrack_user', JSON.stringify(userData));
      setUser(userData);
    }
    return userData;
  }, []);

  const register = useCallback(async (formData) => {
    const data = await authAPI.register(formData);
    const token = data.token || data.data?.token;
    const userData = data.user || data.data?.user || data.data;
    if (token) {
      localStorage.setItem('fittrack_token', token);
      localStorage.setItem('fittrack_user', JSON.stringify(userData));
      setUser(userData);
    }
    return userData;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('fittrack_token');
    localStorage.removeItem('fittrack_user');
    setUser(null);
  }, []);

  const updateUser = useCallback((updates) => {
    setUser(prev => {
      const updated = { ...prev, ...updates };
      localStorage.setItem('fittrack_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;

