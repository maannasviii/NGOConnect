import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { setUnauthorizedCallback } from '../services/api';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser]                   = useState(null);
  const [token, setToken]                 = useState(null);
  const [isAuthenticated, setIsAuth]      = useState(false);
  const [loading, setLoading]             = useState(true);

  // Derived role helpers
  const isAdmin = user?.role === 'admin';
  const isNGO   = user?.role === 'ngo';
  const isUser  = user?.role === 'user';

  useEffect(() => {
    loadStoredAuth();
    setUnauthorizedCallback(() => {
      setToken(null);
      setUser(null);
      setIsAuth(false);
    });
  }, []);

  const loadStoredAuth = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('ngo_token');
      const storedUser  = await AsyncStorage.getItem('ngo_user');
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        setIsAuth(true);
        api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
      }
    } catch (err) {
      console.error('Auth load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: t, user: u } = res.data;
    await AsyncStorage.setItem('ngo_token', t);
    await AsyncStorage.setItem('ngo_user', JSON.stringify(u));
    api.defaults.headers.common['Authorization'] = `Bearer ${t}`;
    setToken(t);
    setUser(u);
    setIsAuth(true);
    return u; // caller can inspect u.role for redirect logic
  };

  const register = async (fullName, email, password) => {
    const res = await api.post('/auth/signup', { fullName, email, password });
    const { token: t, user: u } = res.data;
    await AsyncStorage.setItem('ngo_token', t);
    await AsyncStorage.setItem('ngo_user', JSON.stringify(u));
    api.defaults.headers.common['Authorization'] = `Bearer ${t}`;
    setToken(t);
    setUser(u);
    setIsAuth(true);
    return u;
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['ngo_token', 'ngo_user']);
    delete api.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
    setIsAuth(false);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    AsyncStorage.setItem('ngo_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{
      user, token, isAuthenticated, loading,
      isAdmin, isNGO, isUser,
      login, register, logout, updateUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
