import User from '../models/User.js';
import Registration from '../models/Registration.js';
import Donation from '../models/Donation.js';

// @desc    Get own profile
// @route   GET /api/users/profile
// @access  Protected
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-passwordHash')
      .populate('badges');
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Update profile
// @route   PUT /api/users/profile
// @access  Protected
export const updateProfile = async (req, res, next) => {
  try {
    const { fullName, bio, interests } = req.body;
    const updates = {};
    if (fullName) updates.fullName = fullName;
    if (bio !== undefined) updates.bio = bio;
    if (interests) updates.interests = interests;

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-passwordHash');

    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload profile image
// @route   POST /api/users/profile/image
// @access  Protected
export const uploadProfileImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image uploaded' });
    }
    const profileImage = req.file.path;
    await User.findByIdAndUpdate(req.user._id, { profileImage });
    res.status(200).json({ success: true, profileImage });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's badges
// @route   GET /api/users/profile/badges
// @access  Protected
export const getBadges = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('badges');
    res.status(200).json({ success: true, badges: user.badges });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's attended events
// @route   GET /api/users/profile/events
// @access  Protected
export const getAttendedEvents = async (req, res, next) => {
  try {
    const registrations = await Registration.find({
      user: req.user._id,
      status: { $in: ['confirmed', 'attended'] },
    }).populate({
      path: 'event',
      select: 'title category date location imageUrl organizer',
      populate: { path: 'organizer', select: 'name logoUrl' },
    });

    const events = registrations.map((r) => r.event).filter(Boolean);
    res.status(200).json({ success: true, events });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's donation history
// @route   GET /api/users/profile/donations
// @access  Protected
export const getDonationHistory = async (req, res, next) => {
  try {
    const donations = await Donation.find({ donor: req.user._id })
      .populate('organization', 'name logoUrl')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, donations });
  } catch (error) {
    next(error);
  }
};
