import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { getLeaderboard } from '../controllers/leaderboard.controller.js';
import { getImpactDashboard } from '../controllers/leaderboard.controller.js';

const router = express.Router();

router.get('/leaderboard', getLeaderboard);
router.get('/impact', protect, getImpactDashboard);

export default router;