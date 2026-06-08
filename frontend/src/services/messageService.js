import api from './api.js';

const messageService = {
  // Get all conversations
  getConversations: () =>
    api.get('/messages/conversations'),

  // Start or get existing conversation
  getOrCreateConversation: (participantId) =>
    api.post('/messages/conversations', { participantId }),

  // Get messages in a conversation
  getMessages: (conversationId, page = 1) =>
    api.get(`/messages/conversations/${conversationId}?page=${page}&limit=30`),

  // Send a message
  sendMessage: (conversationId, content) =>
    api.post(`/messages/conversations/${conversationId}/messages`, { content }),

  // Total unread count
  getTotalUnreadCount: () =>
    api.get('/messages/unread-count'),
};

export default messageService;