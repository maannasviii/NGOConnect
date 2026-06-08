import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import Organization from '../models/Organization.js';
import { createNotification } from './notification.controller.js';

// Helper: ensure the logged-in NGO user owns the event
const assertOwnership = async (eventId, orgId) => {
  const event = await Event.findById(eventId);
  if (!event) return { error: 'Event not found', status: 404 };
  if (event.organizer.toString() !== orgId.toString()) {
    return { error: 'You do not manage this event', status: 403 };
  }
  return { event };
};

// ─── GET /api/ngo/dashboard ───────────────────────────────────────────────────
export const getNGODashboard = async (req, res, next) => {
  try {
    const orgId = req.user.linkedOrganization;
    if (!orgId) return res.status(400).json({ success: false, message: 'No linked organisation' });

    const [org, totalEvents, upcomingEvents, totalRegistrations] = await Promise.all([
      Organization.findById(orgId),
      Event.countDocuments({ organizer: orgId }),
      Event.find({ organizer: orgId, date: { $gte: new Date() } })
        .sort({ date: 1 })
        .limit(5)
        .select('title date spotsLeft participantCount'),
      Registration.countDocuments({
        event: { $in: await Event.find({ organizer: orgId }).distinct('_id') },
      }),
    ]);

    res.json({
      success: true,
      organization: org,
      stats: { totalEvents, totalRegistrations },
      upcomingEvents,
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/ngo/events ──────────────────────────────────────────────────────
// List all events owned by this NGO
export const getMyEvents = async (req, res, next) => {
  try {
    const orgId = req.user.linkedOrganization;
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const [events, total] = await Promise.all([
      Event.find({ organizer: orgId }).sort({ date: -1 }).skip(skip).limit(parseInt(limit)),
      Event.countDocuments({ organizer: orgId }),
    ]);

    res.json({ success: true, total, page: parseInt(page), totalPages: Math.ceil(total / limit), events });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/ngo/events ─────────────────────────────────────────────────────
// NGO creates an event (organizer auto-set to their org)
export const createEvent = async (req, res, next) => {
  try {
    const orgId = req.user.linkedOrganization;
    if (!orgId) return res.status(400).json({ success: false, message: 'No linked organisation' });

    const eventData = { ...req.body, organizer: orgId };
    if (typeof eventData.location === 'string') {
      try { eventData.location = JSON.parse(eventData.location); } catch (e) {}
    }
    if (eventData.capacity !== undefined) {
      eventData.spotsLeft = eventData.capacity;
    }
    if (req.file) {
      eventData.imageUrl = req.file.path;
    }

    const event = await Event.create(eventData);
    res.status(201).json({ success: true, event });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/ngo/events/:id ──────────────────────────────────────────────────
export const updateEvent = async (req, res, next) => {
  try {
    const { error, status, event } = await assertOwnership(req.params.id, req.user.linkedOrganization);
    if (error) return res.status(status).json({ success: false, message: error });

    // NGO cannot change organizer or toggle featured (admin-only)
    const { organizer, isFeatured, isHighlighted, ...allowedUpdates } = req.body;
    Object.assign(event, allowedUpdates);
    await event.save();

    res.json({ success: true, event });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/ngo/events/:id ───────────────────────────────────────────────
export const deleteEvent = async (req, res, next) => {
  try {
    const { error, status, event } = await assertOwnership(req.params.id, req.user.linkedOrganization);
    if (error) return res.status(status).json({ success: false, message: error });

    await event.deleteOne();
    await Registration.deleteMany({ event: req.params.id });
    res.json({ success: true, message: 'Event deleted' });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/ngo/events/:id/applications ─────────────────────────────────────
// Applications for one of this NGO's events
export const getEventApplications = async (req, res, next) => {
  try {
    const { error, status } = await assertOwnership(req.params.id, req.user.linkedOrganization);
    if (error) return res.status(status).json({ success: false, message: error });

    const { status: appStatus } = req.query;
    const filter = { event: req.params.id };
    if (appStatus) filter.status = appStatus;

    const applications = await Registration.find(filter)
      .populate('user', 'fullName email profileImage totalEventsAttended')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: applications.length, applications });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/ngo/events/:id/applications/:appId/accept ───────────────────────
export const acceptApplication = async (req, res, next) => {
  try {
    const { error, status } = await assertOwnership(req.params.id, req.user.linkedOrganization);
    if (error) return res.status(status).json({ success: false, message: error });

    const reg = await Registration.findById(req.params.appId).populate('user', 'fullName').populate('event', 'title');
    if (!reg) return res.status(404).json({ success: false, message: 'Application not found' });
    if (reg.status !== 'pending') return res.status(400).json({ success: false, message: 'Application is not pending' });

    reg.status = 'confirmed';
    await reg.save();

    await Event.findByIdAndUpdate(req.params.id, {
      $inc: { spotsLeft: -reg.numberOfPeople, participantCount: reg.numberOfPeople },
    });

    await createNotification({
      recipient: reg.user._id,
      title: '🎉 Application Accepted!',
      message: `Your application for "${reg.event.title}" has been accepted!`,
      type: 'application_accepted',
      refModel: 'Registration',
      refId: reg._id,
    });

    res.json({ success: true, message: 'Application accepted', registration: reg });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/ngo/events/:id/applications/:appId/reject ───────────────────────
export const rejectApplication = async (req, res, next) => {
  try {
    const { error, status } = await assertOwnership(req.params.id, req.user.linkedOrganization);
    if (error) return res.status(status).json({ success: false, message: error });

    const reg = await Registration.findById(req.params.appId).populate('user', 'fullName').populate('event', 'title');
    if (!reg) return res.status(404).json({ success: false, message: 'Application not found' });

    reg.status = 'rejected';
    reg.rejectionReason = req.body.reason || '';
    await reg.save();

    await createNotification({
      recipient: reg.user._id,
      title: 'Application Update',
      message: `Your application for "${reg.event.title}" was not accepted this time.`,
      type: 'application_rejected',
      refModel: 'Registration',
      refId: reg._id,
    });

    res.json({ success: true, message: 'Application rejected', registration: reg });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/ngo/events/:id/applications/:appId/attend ───────────────────────
export const markAttended = async (req, res, next) => {
  try {
    const { error, status } = await assertOwnership(req.params.id, req.user.linkedOrganization);
    if (error) return res.status(status).json({ success: false, message: error });

    const reg = await Registration.findById(req.params.appId).populate('user').populate('event', 'title');
    if (!reg) return res.status(404).json({ success: false, message: 'Application not found' });
    if (reg.status !== 'confirmed') return res.status(400).json({ success: false, message: 'Only confirmed registrations can be marked attended' });

    reg.status = 'attended';
    await reg.save();

    await createNotification({
      recipient: reg.user._id,
      title: '✅ Attendance Confirmed',
      message: `Your attendance at "${reg.event.title}" has been confirmed. Certificate coming soon!`,
      type: 'certificate_issued',
      refModel: 'Event',
      refId: reg.event._id,
    });

    res.json({ success: true, message: 'Marked as attended', registration: reg });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/ngo/profile ─────────────────────────────────────────────────────
// NGO updates their organisation profile
export const updateOrgProfile = async (req, res, next) => {
  try {
    const orgId = req.user.linkedOrganization;
    const allowedFields = ['description', 'mission', 'contactEmail', 'contactPhone', 'website', 'pastActivities', 'coverImageUrl', 'logoUrl'];
    const updates = {};
    allowedFields.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const org = await Organization.findByIdAndUpdate(orgId, updates, { new: true });
    if (!org) return res.status(404).json({ success: false, message: 'Organisation not found' });
    res.json({ success: true, organization: org });
  } catch (err) {
    next(err);
  }
};