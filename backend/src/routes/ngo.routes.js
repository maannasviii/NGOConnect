import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { ngoOrAdmin } from '../middleware/role.middleware.js';
import upload from '../middleware/upload.middleware.js';
import {
  getNGODashboard,
  getMyEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  getEventApplications,
  acceptApplication,
  rejectApplication,
  markAttended,
  updateOrgProfile,
} from '../controllers/ngo.controller.js';

const router = express.Router();

// All routes require authentication + ngo (or admin) role
router.use(protect, ngoOrAdmin);

// Dashboard
router.get('/dashboard', getNGODashboard);

// Organisation profile
router.put('/profile', updateOrgProfile);

// Event management
router.get('/events', getMyEvents);
router.post('/events', upload.single('image'), createEvent);
router.put('/events/:id', upload.single('image'), updateEvent);
router.delete('/events/:id', deleteEvent);

// Application management per event
router.get('/events/:id/applications', getEventApplications);
router.put('/events/:id/applications/:appId/accept', acceptApplication);
router.put('/events/:id/applications/:appId/reject', rejectApplication);
router.put('/events/:id/applications/:appId/attend', markAttended);

export default router;