import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import {
  getLeaderboard,
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  getFriendsList,
  getFriendsActivity,
} from '../controllers/community.controller.js';

const router = express.Router();

// All community routes require auth
router.use(protect);

router.get('/leaderboard', getLeaderboard);
router.post('/request/:id', sendFriendRequest);
router.put('/accept/:id', acceptFriendRequest);
router.put('/reject/:id', rejectFriendRequest);
router.get('/friends', getFriendsList);
router.get('/activity', getFriendsActivity);

export default router;
