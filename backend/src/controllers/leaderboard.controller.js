import User from '../models/User.js';
import Registration from '../models/Registration.js';
import Donation from '../models/Donation.js';

// ─── GET /api/leaderboard ─────────────────────────────────────────────────────
// Top volunteers & organizations leaderboard
export const getLeaderboard = async (req, res, next) => {
  try {
    const { type = 'hours', limit = 10 } = req.query;

    let sortField;
    switch (type) {
      case 'events':
        sortField = 'totalEventsAttended';
        break;
      case 'donations':
        sortField = 'totalDonated';
        break;
      default:
        sortField = 'totalHoursVolunteered';
    }

    const topVolunteers = await User.find()
      .select('fullName profileImage totalHoursVolunteered totalEventsAttended totalDonated badges joinedAt')
      .sort({ [sortField]: -1 })
      .limit(parseInt(limit))
      .lean();

    // Add rank
    const ranked = topVolunteers.map((user, index) => ({
      ...user,
      rank: index + 1,
    }));

    res.json({ success: true, type, leaderboard: ranked });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/impact ──────────────────────────────────────────────────────────
// Personal impact dashboard for the authenticated user
export const getImpactDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Registrations breakdown
    const registrations = await Registration.find({
      user: userId,
      status: { $in: ['confirmed', 'attended'] },
    })
      .populate('event', 'category date')
      .lean();

    // Donation breakdown
    const donations = await Donation.find({ donor: userId, status: 'completed' })
      .populate('organization', 'name category')
      .lean();

    // Category distribution for events
    const categoryCount = {};
    const monthlyEvents = {};
    registrations.forEach((reg) => {
      const cat = reg.event?.category || 'Other';
      categoryCount[cat] = (categoryCount[cat] || 0) + 1;

      const month = new Date(reg.event?.date).toLocaleString('default', { month: 'short', year: '2-digit' });
      monthlyEvents[month] = (monthlyEvents[month] || 0) + 1;
    });

    // Monthly donations
    const monthlyDonations = {};
    donations.forEach((don) => {
      const month = new Date(don.createdAt).toLocaleString('default', { month: 'short', year: '2-digit' });
      monthlyDonations[month] = (monthlyDonations[month] || 0) + don.amount;
    });

    // Calculate impact score (simple formula)
    const impactScore = Math.round(
      req.user.totalHoursVolunteered * 10 +
        req.user.totalEventsAttended * 5 +
        (req.user.totalDonated || 0) * 0.5
    );

    res.json({
      success: true,
      impact: {
        totalHoursVolunteered: req.user.totalHoursVolunteered || 0,
        totalEventsAttended: req.user.totalEventsAttended || 0,
        totalDonated: req.user.totalDonated || 0,
        impactScore,
        badgeCount: req.user.badges?.length || 0,
        categoryDistribution: Object.entries(categoryCount).map(([name, count]) => ({ name, count })),
        monthlyEvents: Object.entries(monthlyEvents).map(([month, count]) => ({ month, count })),
        monthlyDonations: Object.entries(monthlyDonations).map(([month, amount]) => ({ month, amount })),
      },
    });
  } catch (err) {
    next(err);
  }
};