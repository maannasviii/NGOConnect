import api from './api.js';

const applicationService = {
  // Volunteer: get my applications
  getMyApplications: (status) => {
    const params = status ? `?status=${status}` : '';
    return api.get(`/applications/my${params}`);
  },

  // Volunteer: withdraw application
  withdrawApplication: (id) =>
    api.put(`/applications/${id}/withdraw`),

  // Org/Admin: get applications for an event
  getEventApplications: (eventId, status) => {
    const params = status ? `?status=${status}` : '';
    return api.get(`/applications/event/${eventId}${params}`);
  },

  // Org/Admin: accept application
  acceptApplication: (id) =>
    api.put(`/applications/${id}/accept`),

  // Org/Admin: reject application
  rejectApplication: (id, reason) =>
    api.put(`/applications/${id}/reject`, { reason }),

  // Org/Admin: mark attended
  markAttended: (id) =>
    api.put(`/applications/${id}/mark-attended`),
};

export default applicationService;