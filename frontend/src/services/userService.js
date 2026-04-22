import api from './api.js';

export const getProfile = () => api.get('/users/profile');
export const updateProfile = (data) => api.put('/users/profile', data);
export const getBadges = () => api.get('/users/profile/badges');
export const getAttendedEvents = () => api.get('/users/profile/events');
export const getDonationHistory = () => api.get('/users/profile/donations');
export const registerForEvent = (data) => api.post('/registrations', data);
export const cancelRegistration = (id) => api.delete(`/registrations/${id}`);
export const getMyRegistrations = () => api.get('/registrations/my');
export const getCategories = () => api.get('/categories');
