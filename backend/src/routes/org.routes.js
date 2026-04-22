import express from 'express';
import {
  getOrganizations, getFeaturedOrganizations, getOrganizationById,
  getOrgEvents, getPastActivities, createOrganization, updateOrganization,
} from '../controllers/org.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', getOrganizations);
router.get('/featured', getFeaturedOrganizations);
router.get('/:id', getOrganizationById);
router.get('/:id/events', getOrgEvents);
router.get('/:id/past-activities', getPastActivities);
router.post('/', protect, adminOnly, createOrganization);
router.put('/:id', protect, adminOnly, updateOrganization);

export default router;
