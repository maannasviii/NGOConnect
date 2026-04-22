import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login as loginAPI, signup as signupAPI, logout as logoutAPI } from '../services/authService.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true); // true while restoring session

  // Restore session on app launch
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('ngo_token');
        const storedUser = await AsyncStorage.getItem('ngo_user');
        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
      } catch (e) {
        console.log('Session restore error:', e);
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  const login = async (email, password) => {
    const response = await loginAPI({ email, password });
    const { token: newToken, user: newUser } = response.data;
    await Promise.all([
      AsyncStorage.setItem('ngo_token', newToken),
      AsyncStorage.setItem('ngo_user', JSON.stringify(newUser)),
    ]);
    setToken(newToken);
    setUser(newUser);
    return newUser;
  };

  const signup = async (fullName, email, password) => {
    const response = await signupAPI({ fullName, email, password });
    const { token: newToken, user: newUser } = response.data;
    await Promise.all([
      AsyncStorage.setItem('ngo_token', newToken),
      AsyncStorage.setItem('ngo_user', JSON.stringify(newUser)),
    ]);
    setToken(newToken);
    setUser(newUser);
    return newUser;
  };

  const logout = async () => {
    try {
      await logoutAPI();
    } catch (e) {
      // Ignore API errors on logout
    }
    await Promise.all([
      AsyncStorage.removeItem('ngo_token'),
      AsyncStorage.removeItem('ngo_user'),
    ]);
    setToken(null);
    setUser(null);
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
    AsyncStorage.setItem('ngo_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{ user, token, isAuthenticated: !!token, loading, login, signup, logout, updateUserState }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
