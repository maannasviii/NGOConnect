import express from 'express';
import { registerForEvent, cancelRegistration, getMyRegistrations, getEventRegistrations } from '../controllers/registration.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);
router.post('/', registerForEvent);
router.delete('/:id', cancelRegistration);
router.get('/my', getMyRegistrations);
router.get('/event/:eventId', adminOnly, getEventRegistrations);

export default router;
