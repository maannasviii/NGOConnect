import api from './api.js';

export const getOrganizations = (params) => api.get('/organizations', { params });
export const getFeaturedOrganizations = () => api.get('/organizations/featured');
export const getOrganizationById = (id) => api.get(`/organizations/${id}`);
export const getOrgEvents = (id) => api.get(`/organizations/${id}/events`);
export const getOrgPastActivities = (id) => api.get(`/organizations/${id}/past-activities`);
