import express from 'express';
import { getProfile, updateProfile, uploadProfileImage, getBadges, getAttendedEvents, getDonationHistory } from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import upload from '../middleware/upload.middleware.js';

const router = express.Router();

router.use(protect);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/profile/image', upload.single('image'), uploadProfileImage);
router.get('/profile/badges', getBadges);
router.get('/profile/events', getAttendedEvents);
router.get('/profile/donations', getDonationHistory);

export default router;
