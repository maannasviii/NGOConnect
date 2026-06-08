import Registration from '../models/Registration.js';
import Event from '../models/Event.js';
import User from '../models/User.js';
import Badge from '../models/Badge.js';

// Helper: check and award badges after registration
const checkAndAwardBadges = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    const registrationCount = await Registration.countDocuments({
      user: userId,
      status: { $in: ['confirmed', 'attended'] },
    });

    const allBadges = await Badge.find({ 'criteria.type': 'registration_count' });

    for (const badge of allBadges) {
      const alreadyHas = user.badges.some((b) => b.toString() === badge._id.toString());
      if (!alreadyHas && registrationCount >= badge.criteria.threshold) {
        user.badges.push(badge._id);
      }
    }

    await user.save();
  } catch (err) {
    console.error('Badge check error:', err.message);
  }
};

// @desc    Register for an event
// @route   POST /api/registrations
// @access  Protected
export const registerForEvent = async (req, res, next) => {
  try {
    const { eventId, numberOfPeople = 1, emergencyContact, notes } = req.body;

    if (!eventId) {
      return res.status(400).json({ success: false, message: 'eventId is required' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const now = new Date();
    if (event.date && new Date(event.date) < now) {
      return res.status(400).json({ success: false, message: 'Registration is closed for this event' });
    }

    // Check for duplicate registration
    const existing = await Registration.findOne({ user: req.user._id, event: eventId });
    if (existing) {
      return res.status(409).json({ success: false, message: 'You are already registered for this event' });
    }

    // Check available spots
    if (event.spotsLeft !== null && event.spotsLeft !== undefined && event.spotsLeft < numberOfPeople) {
      return res.status(400).json({ success: false, message: 'Not enough spots available' });
    }

    // Atomically decrement spots
   /*if (event.spotsLeft !== null && event.spotsLeft !== undefined) {
      await Event.findByIdAndUpdate(eventId, {
        $inc: { spotsLeft: -numberOfPeople, participantCount: numberOfPeople },
      });
    }*/

    const registration = await Registration.create({
      user: req.user._id,
      event: eventId,
      numberOfPeople,
      emergencyContact,
      notes,
      status: 'pending',
    });

    // Award badges asynchronously (non-blocking)
    checkAndAwardBadges(req.user._id).catch(() => {});

    const populated = await registration.populate([
      { path: 'event', select: 'title date location category imageUrl' },
    ]);

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel a registration
// @route   DELETE /api/registrations/:id
// @access  Protected
export const cancelRegistration = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }

    // Only owner can cancel
    if (registration.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this registration' });
    }

    if (registration.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Registration is already cancelled' });
    }

    // Restore spots
    await Event.findByIdAndUpdate(registration.event, {
      $inc: { spotsLeft: registration.numberOfPeople, participantCount: -registration.numberOfPeople },
    });

    registration.status = 'cancelled';
    await registration.save();

    res.json({ success: true, message: 'Registration cancelled successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's registrations
// @route   GET /api/registrations/my
// @access  Protected
export const getMyRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find({ user: req.user._id })
      .populate('event', 'title date location category imageUrl status organization')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: registrations.length, data: registrations });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registrations for an event (admin only)
// @route   GET /api/registrations/event/:eventId
// @access  Admin
export const getEventRegistrations = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [registrations, total] = await Promise.all([
      Registration.find({ event: eventId })
        .populate('user', 'fullName email profileImageUrl')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Registration.countDocuments({ event: eventId }),
    ]);

    res.json({
      success: true,
      count: registrations.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      data: registrations,
    });
  } catch (error) {
    next(error);
  }
};
