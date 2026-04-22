import express from 'express';
import { makeDonation, getMyDonations, getOrgDonationStats } from '../controllers/donation.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/', protect, makeDonation);
router.get('/my', protect, getMyDonations);
router.get('/organization/:orgId', getOrgDonationStats);

export default router;
