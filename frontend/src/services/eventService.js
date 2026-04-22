import api from './api.js';

export const getEvents = (params) => api.get('/events', { params });
export const getHighlightedEvents = () => api.get('/events/highlighted');
export const getUpcomingEvents = (limit = 6) => api.get('/events/upcoming', { params: { limit } });
export const getEventById = (id) => api.get(`/events/${id}`);
export const getEventsByCategory = (category) => api.get(`/events/category/${category}`);
