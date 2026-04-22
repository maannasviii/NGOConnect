import api from './api.js';

export const makeDonation = (data) => api.post('/donations', data);
export const getMyDonations = () => api.get('/donations/my');
export const getOrgDonationStats = (orgId) => api.get(`/donations/organization/${orgId}`);
