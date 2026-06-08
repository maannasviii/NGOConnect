import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  if (Platform.OS === 'android') return 'http://10.210.4.171:5000/api';
  return 'http://10.210.4.171:5000/api'; // For web and iOS simulator
};

const API_URL = getBaseUrl();

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('ngo_token');
      if (!config.headers) config.headers = {};
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.log('Auth interceptor error:', e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let onUnauthorized = null;
export const setUnauthorizedCallback = (cb) => { onUnauthorized = cb; };

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await Promise.all([AsyncStorage.removeItem('ngo_token'), AsyncStorage.removeItem('ngo_user')]);
      if (onUnauthorized) onUnauthorized();
    }
    return Promise.reject(error);
  }
);

export default api;
