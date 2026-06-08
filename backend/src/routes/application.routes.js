import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import {
  getMyApplications,
  withdrawApplication,
  getEventApplications,
  acceptApplication,
  rejectApplication,
  markAttended,
} from '../controllers/application.controller.js';

const router = express.Router();

router.use(protect);

// Volunteer routes
router.get('/my', getMyApplications);
router.put('/:id/withdraw', withdrawApplication);

// Org / Admin routes
router.get('/event/:eventId', getEventApplications);
router.put('/:id/accept', acceptApplication);
router.put('/:id/reject', rejectApplication);
router.put('/:id/mark-attended', markAttended);

export default router;