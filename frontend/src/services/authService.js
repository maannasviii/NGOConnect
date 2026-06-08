import api from './api.js';

export const requestSignupOtp = (data) => api.post('/auth/signup', data);
export const verifySignupOtp = (data) => api.post('/auth/verify-otp', data);
export const resendSignupOtp = (data) => api.post('/auth/resend-otp', data);
export const login = (data) => api.post('/auth/login', data);
export const logout = () => api.post('/auth/logout');
export const getMe = () => api.get('/auth/me');
