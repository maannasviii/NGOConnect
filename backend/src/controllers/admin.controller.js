import User from '../models/User.js';
import Event from '../models/Event.js';
import Organization from '../models/Organization.js';
import Registration from '../models/Registration.js';
import Donation from '../models/Donation.js';
import { createNotification } from './notification.controller.js';
import bcrypt from 'bcryptjs';

// ─── GET /api/admin/dashboard ─────────────────────────────────────────────────
// Platform-wide stats overview
export const getDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalNGOs,
      totalEvents,
      totalRegistrations,
      totalDonationsResult,
      recentUsers,
      recentEvents,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'ngo' }),
      Event.countDocuments(),
      Registration.countDocuments(),
      Donation.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
      User.find({ role: 'user' }).sort({ createdAt: -1 }).limit(5).select('fullName email createdAt'),
      Event.find().sort({ createdAt: -1 }).limit(5).select('title category date organizer').populate('organizer', 'name'),
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalNGOs,
        totalEvents,
        totalRegistrations,
        totalDonated: totalDonationsResult[0]?.total || 0,
      },
      recentUsers,
      recentEvents,
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/admin/users ─────────────────────────────────────────────────────
// List all users with role filter
export const getAllUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) filter.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email:    { $regex: search, $options: 'i' } },
    ];

    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-passwordHash')
        .populate('linkedOrganization', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      User.countDocuments(filter),
    ]);

    res.json({ success: true, total, page: parseInt(page), totalPages: Math.ceil(total / limit), users });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/admin/users/ngo ────────────────────────────────────────────────
// Create an NGO login account and link it to an Organization
export const createNGOAccount = async (req, res, next) => {
  try {
    const { fullName, email, password, organizationId } = req.body;
    if (!fullName || !email || !password || !organizationId) {
      return res.status(400).json({ success: false, message: 'fullName, email, password, organizationId are required' });
    }

    const org = await Organization.findById(organizationId);
    if (!org) return res.status(404).json({ success: false, message: 'Organization not found' });

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ success: false, message: 'Email already registered' });

    const user = await User.create({
      fullName,
      email,
      passwordHash: password,
      role: 'ngo',
      linkedOrganization: organizationId,
    });

    res.status(201).json({
      success: true,
      message: `NGO account created for ${org.name}`,
      user: { _id: user._id, fullName: user.fullName, email: user.email, role: user.role, linkedOrganization: organizationId },
    });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/admin/users/admin ──────────────────────────────────────────────
// Promote a user to admin role
export const promoteToAdmin = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: 'admin' },
      { new: true }
    ).select('-passwordHash');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: `${user.fullName} promoted to admin`, user });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/admin/users/:id ──────────────────────────────────────────────
export const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/admin/events ────────────────────────────────────────────────────
// All events with full details
export const getAllEvents = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, category, search } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const skip = (page - 1) * limit;
    const [events, total] = await Promise.all([
      Event.find(filter)
        .populate('organizer', 'name logoUrl isVerified')
        .sort({ date: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Event.countDocuments(filter),
    ]);

    res.json({ success: true, total, page: parseInt(page), totalPages: Math.ceil(total / limit), events });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/admin/events ───────────────────────────────────────────────────
// Admin creates an event for any org
export const createEvent = async (req, res, next) => {
  try {
    const event = await Event.create(req.body);
    res.status(201).json({ success: true, event });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/admin/events/:id ────────────────────────────────────────────────
// Admin updates any event
export const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, event });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/admin/events/:id ─────────────────────────────────────────────
// Admin deletes any event
export const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    // Clean up registrations
    await Registration.deleteMany({ event: req.params.id });
    res.json({ success: true, message: 'Event and its registrations deleted' });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/admin/events/:id/feature ───────────────────────────────────────
// Toggle featured / highlighted status
export const toggleEventFeature = async (req, res, next) => {
  try {
    const { isFeatured, isHighlighted } = req.body;
    const update = {};
    if (typeof isFeatured === 'boolean')    update.isFeatured    = isFeatured;
    if (typeof isHighlighted === 'boolean') update.isHighlighted = isHighlighted;
    const event = await Event.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, event });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/admin/organizations ─────────────────────────────────────────────
export const getAllOrganizations = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, verified } = req.query;
    const filter = {};
    if (verified !== undefined) filter.isVerified = verified === 'true';

    const skip = (page - 1) * limit;
    const [orgs, total] = await Promise.all([
      Organization.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
      Organization.countDocuments(filter),
    ]);
    res.json({ success: true, total, page: parseInt(page), totalPages: Math.ceil(total / limit), organizations: orgs });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/admin/organizations/:id/verify ─────────────────────────────────
// Verify or unverify an NGO
export const verifyOrganization = async (req, res, next) => {
  try {
    const { isVerified, adminRemarks } = req.body;
    const org = await Organization.findByIdAndUpdate(
      req.params.id,
      { isVerified },
      { new: true }
    );
    if (!org) return res.status(404).json({ success: false, message: 'Organization not found' });

    // Notify linked NGO account if exists
    const ngoUser = await User.findOne({ linkedOrganization: req.params.id, role: 'ngo' });
    if (ngoUser) {
      await createNotification({
        recipient: ngoUser._id,
        title: isVerified ? '✅ Organisation Verified!' : 'Verification Status Changed',
        message: isVerified
          ? `${org.name} has been verified on NGO Connect. Your profile now shows the verified badge!`
          : `Verification status for ${org.name} has been updated. ${adminRemarks || ''}`,
        type: 'ngo_verified',
        refModel: 'Organization',
        refId: org._id,
      });
    }

    res.json({ success: true, message: `Organisation ${isVerified ? 'verified' : 'unverified'}`, organization: org });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/admin/organizations/:id ──────────────────────────────────────
export const deleteOrganization = async (req, res, next) => {
  try {
    await Organization.findByIdAndDelete(req.params.id);
    // Remove linked NGO user account
    await User.deleteMany({ linkedOrganization: req.params.id, role: 'ngo' });
    res.json({ success: true, message: 'Organisation and linked NGO accounts deleted' });
  } catch (err) {
    next(err);
  }
};