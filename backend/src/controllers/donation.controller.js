import mongoose from 'mongoose';
import Donation from '../models/Donation.js';
import Organization from '../models/Organization.js';
import User from '../models/User.js';
import Badge from '../models/Badge.js';

const checkDonationBadges = async (userId) => {
  const user = await User.findById(userId).populate('badges');
  const awarded = [];
  const allBadges = await Badge.find({ 'criteria.type': { $in: ['first_donation', 'donations_made'] } });
  const earnedIds = user.badges.map((b) => b._id.toString());

  for (const badge of allBadges) {
    if (earnedIds.includes(badge._id.toString())) continue;
    const donationCount = await Donation.countDocuments({ donor: userId, status: 'completed' });
    let shouldAward = false;
    if (badge.criteria.type === 'first_donation' && donationCount >= 1) shouldAward = true;
    if (badge.criteria.type === 'donations_made' && donationCount >= badge.criteria.threshold) shouldAward = true;
    if (shouldAward) {
      await User.findByIdAndUpdate(userId, { $push: { badges: badge._id } });
      awarded.push(badge.name);
    }
  }
  return awarded;
};

// @desc  Make a donation
// @route POST /api/donations
export const makeDonation = async (req, res, next) => {
  try {
    const { organizationId, amount, paymentMethod = 'card', donorEmail, message } = req.body;
    if (!organizationId || !amount) {
      return res.status(400).json({ success: false, message: 'organizationId and amount are required' });
    }
    const org = await Organization.findById(organizationId);
    if (!org) return res.status(404).json({ success: false, message: 'Organization not found' });

    const transactionId = `txn_mock_${Date.now()}`;
    const donation = await Donation.create({
      donor: req.user._id,
      organization: organizationId,
      amount,
      paymentMethod,
      transactionId,
      donorEmail: donorEmail || req.user.email,
      message,
      status: 'completed',
    });

    await User.findByIdAndUpdate(req.user._id, {
      $inc: { totalDonated: amount },
      $push: { donationHistory: donation._id },
    });

    await donation.populate('organization', 'name logoUrl');
    const badgesAwarded = await checkDonationBadges(req.user._id);

    res.status(201).json({ success: true, donation, badgesAwarded });
  } catch (error) {
    next(error);
  }
};

// @desc  Get my donations
// @route GET /api/donations/my
export const getMyDonations = async (req, res, next) => {
  try {
    const donations = await Donation.find({ donor: req.user._id })
      .populate('organization', 'name logoUrl')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, donations });
  } catch (error) {
    next(error);
  }
};

// @desc  Get public donation stats for org
// @route GET /api/donations/organization/:orgId
export const getOrgDonationStats = async (req, res, next) => {
  try {
    const stats = await Donation.aggregate([
      { $match: { organization: new mongoose.Types.ObjectId(req.params.orgId), status: 'completed' } },
      { $group: { _id: null, totalDonations: { $sum: 1 }, totalAmountRaised: { $sum: '$amount' } } },
    ]);
    const result = stats[0] || { totalDonations: 0, totalAmountRaised: 0 };
    res.status(200).json({ success: true, organizationId: req.params.orgId, ...result });
  } catch (error) {
    next(error);
  }
};
