import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { adminOnly } from '../middleware/role.middleware.js';
import {
  getDashboard,
  getAllUsers,
  createNGOAccount,
  promoteToAdmin,
  deleteUser,
  getAllEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  toggleEventFeature,
  getAllOrganizations,
  verifyOrganization,
  deleteOrganization,
} from '../controllers/admin.controller.js';

const router = express.Router();

// All routes require authentication + admin role
router.use(protect, adminOnly);

// Dashboard
router.get('/dashboard', getDashboard);

// User management
router.get('/users', getAllUsers);
router.post('/users/ngo', createNGOAccount);
router.put('/users/:id/promote-admin', promoteToAdmin);
router.delete('/users/:id', deleteUser);

// Event management (full control)
router.get('/events', getAllEvents);
router.post('/events', createEvent);
router.put('/events/:id', updateEvent);
router.delete('/events/:id', deleteEvent);
router.put('/events/:id/feature', toggleEventFeature);

// Organisation management
router.get('/organizations', getAllOrganizations);
router.put('/organizations/:id/verify', verifyOrganization);
router.delete('/organizations/:id', deleteOrganization);

export default router;