import express from 'express';
import {
  getEvents, getHighlightedEvents, getUpcomingEvents,
  getEventById, getEventsByCategory, createEvent, updateEvent, deleteEvent,
} from '../controllers/event.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', getEvents);
router.get('/highlighted', getHighlightedEvents);
router.get('/upcoming', getUpcomingEvents);
router.get('/category/:category', getEventsByCategory);
router.get('/:id', getEventById);
router.post('/', protect, adminOnly, createEvent);
router.put('/:id', protect, adminOnly, updateEvent);
router.delete('/:id', protect, adminOnly, deleteEvent);

export default router;
