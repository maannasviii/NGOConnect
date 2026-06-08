import Registration from '../models/Registration.js';
import Event from '../models/Event.js';
import { createNotification } from './notification.controller.js';

// ─── GET /api/applications/my ─────────────────────────────────────────────────
// Volunteer: view their own applications + status tracking
export const getMyApplications = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { user: req.user._id };
    if (status) filter.status = status;

    const applications = await Registration.find(filter)
      .populate('event', 'title imageUrl date time location category organizer spotsLeft')
      .populate({ path: 'event', populate: { path: 'organizer', select: 'name logoUrl' } })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, count: applications.length, applications });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/applications/:id/withdraw ────────────────────────────────────
// Volunteer: withdraw a pending application
export const withdrawApplication = async (req, res, next) => {
  try {
    const registration = await Registration.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (!['pending', 'confirmed'].includes(registration.status)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot withdraw an application that is already attended or rejected',
      });
    }

    // Restore spot if it was confirmed
    if (registration.status === 'confirmed') {
      await Event.findByIdAndUpdate(registration.event, {
        $inc: { spotsLeft: registration.numberOfPeople, participantCount: -registration.numberOfPeople },
      });
    }

    registration.status = 'cancelled';
    await registration.save();

    res.json({ success: true, message: 'Application withdrawn successfully', registration });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/applications/event/:eventId ─────────────────────────────────────
// Org / Admin: get all applications for an event
export const getEventApplications = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { event: req.params.eventId };
    if (status) filter.status = status;

    const applications = await Registration.find(filter)
      .populate('user', 'fullName email profileImage totalEventsAttended')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, count: applications.length, applications });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/applications/:id/accept ─────────────────────────────────────────
// Org / Admin: accept a pending application
export const acceptApplication = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id).populate('user', 'fullName').populate('event', 'title');

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (registration.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Application is not in pending state' });
    }

    // Check spots
    const event = await Event.findById(registration.event._id);
    if (event.spotsLeft < registration.numberOfPeople) {
      return res.status(400).json({ success: false, message: 'Not enough spots available' });
    }

    registration.status = 'confirmed';
    await registration.save();

    // Deduct spots
    await Event.findByIdAndUpdate(registration.event._id, {
      $inc: { spotsLeft: -registration.numberOfPeople, participantCount: registration.numberOfPeople },
    });

    // Notify the volunteer
    await createNotification({
      recipient: registration.user._id,
      title: '🎉 Application Accepted!',
      message: `Your application for "${registration.event.title}" has been accepted. We look forward to seeing you!`,
      type: 'application_accepted',
      refModel: 'Registration',
      refId: registration._id,
    });

    res.json({ success: true, message: 'Application accepted', registration });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/applications/:id/reject ─────────────────────────────────────────
// Org / Admin: reject an application
export const rejectApplication = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id).populate('user', 'fullName').populate('event', 'title');

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    const { reason } = req.body;
    registration.status = 'rejected';
    if (reason) registration.rejectionReason = reason;
    await registration.save();

    // Notify the volunteer
    await createNotification({
      recipient: registration.user._id,
      title: 'Application Update',
      message: `Your application for "${registration.event.title}" was not accepted this time. Thank you for your interest!`,
      type: 'application_rejected',
      refModel: 'Registration',
      refId: registration._id,
    });

    res.json({ success: true, message: 'Application rejected', registration });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/applications/:id/mark-attended ──────────────────────────────────
// Org / Admin: mark a confirmed attendee as attended (triggers badge + cert logic)
export const markAttended = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id).populate('user').populate('event');

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (registration.status !== 'confirmed') {
      return res.status(400).json({ success: false, message: 'Only confirmed registrations can be marked attended' });
    }

    registration.status = 'attended';
    await registration.save();

    // Notify volunteer
    await createNotification({
      recipient: registration.user._id,
      title: '✅ Attendance Confirmed',
      message: `Your attendance at "${registration.event.title}" has been confirmed. A certificate will be issued shortly!`,
      type: 'certificate_issued',
      refModel: 'Event',
      refId: registration.event._id,
    });

    res.json({ success: true, message: 'Marked as attended', registration });
  } catch (err) {
    next(err);
  }
};