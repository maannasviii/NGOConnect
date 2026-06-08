import api from './api.js';

const notificationService = {
  // Get all notifications (paginated)
  getNotifications: (page = 1, limit = 20) =>
    api.get(`/notifications?page=${page}&limit=${limit}`),

  // Get unread count (for bell badge)
  getUnreadCount: () =>
    api.get('/notifications/unread-count'),

  // Mark single notification as read
  markAsRead: (id) =>
    api.put(`/notifications/${id}/read`),

  // Mark all as read
  markAllAsRead: () =>
    api.put('/notifications/read-all'),

  // Delete single
  deleteNotification: (id) =>
    api.delete(`/notifications/${id}`),

  // Clear all
  clearAll: () =>
    api.delete('/notifications'),
};

export default notificationService;