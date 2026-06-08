import Organization from '../models/Organization.js';
import Event from '../models/Event.js';
import User from '../models/User.js';

// @desc    Get all organizations (paginated)
// @route   GET /api/organizations
// @access  Public
export const getOrganizations = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, category } = req.query;
    const filter = {};
    if (category) filter.category = category;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Organization.countDocuments(filter);
    const organizations = await Organization.find(filter)
      .select('-pastActivities -events')
      .sort({ isVerified: -1, totalVolunteers: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({ success: true, count: organizations.length, total, organizations });
  } catch (error) {
    next(error);
  }
};

// @desc    Get featured organizations
// @route   GET /api/organizations/featured
// @access  Public
export const getFeaturedOrganizations = async (req, res, next) => {
  try {
    const organizations = await Organization.find({ isFeatured: true })
      .select('name logoUrl description totalEvents totalVolunteers isVerified category')
      .limit(6);
    res.status(200).json({ success: true, organizations });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single organization
// @route   GET /api/organizations/:id
// @access  Public
export const getOrganizationById = async (req, res, next) => {
  try {
    const org = await Organization.findById(req.params.id).select('-events').lean();
    if (!org) return res.status(404).json({ success: false, message: 'Organization not found' });
    
    // Find the admin user for messaging
    const adminUser = await User.findOne({ linkedOrganization: org._id }).select('_id');
    if (adminUser) {
      org.adminId = adminUser._id;
    }

    res.status(200).json({ success: true, organization: org });
  } catch (error) {
    next(error);
  }
};

// @desc    Get events for an organization
// @route   GET /api/organizations/:id/events
// @access  Public
export const getOrgEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.params.id })
      .sort({ date: 1 })
      .limit(10);
    res.status(200).json({ success: true, events });
  } catch (error) {
    next(error);
  }
};

// @desc    Get past activities for an org
// @route   GET /api/organizations/:id/past-activities
// @access  Public
export const getPastActivities = async (req, res, next) => {
  try {
    const org = await Organization.findById(req.params.id).select('pastActivities');
    if (!org) return res.status(404).json({ success: false, message: 'Organization not found' });
    res.status(200).json({ success: true, pastActivities: org.pastActivities });
  } catch (error) {
    next(error);
  }
};

// @desc    Create organization (Admin)
// @route   POST /api/organizations
// @access  Protected/Admin
export const createOrganization = async (req, res, next) => {
  try {
    const org = await Organization.create(req.body);
    res.status(201).json({ success: true, organization: org });
  } catch (error) {
    next(error);
  }
};

// @desc    Update organization (Admin)
// @route   PUT /api/organizations/:id
// @access  Protected/Admin
export const updateOrganization = async (req, res, next) => {
  try {
    const org = await Organization.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!org) return res.status(404).json({ success: false, message: 'Organization not found' });
    res.status(200).json({ success: true, organization: org });
  } catch (error) {
    next(error);
  }
};
