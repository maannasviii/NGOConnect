import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import {
  getConversations,
  getOrCreateConversation,
  getMessages,
  sendMessage,
  getTotalUnreadCount,
} from '../controllers/message.controller.js';

const router = express.Router();

router.use(protect);

router.get('/unread-count', getTotalUnreadCount);
router.get('/conversations', getConversations);
router.post('/conversations', getOrCreateConversation);
router.get('/conversations/:conversationId', getMessages);
router.post('/conversations/:conversationId/messages', sendMessage);

export default router;