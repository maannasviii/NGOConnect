import Event from '../models/Event.js';
import Organization from '../models/Organization.js';
import User from '../models/User.js';

// @desc    Get all events (paginated, filterable)
// @route   GET /api/events
// @access  Public
export const getEvents = async (req, res, next) => {
  try {
    const { category, search, date, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (search) filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
    if (date) {
      const start = new Date(`${date}-01`);
      const end = new Date(start);
      end.setMonth(end.getMonth() + 1);
      filter.date = { $gte: start, $lt: end };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Event.countDocuments(filter);
    const events = await Event.find(filter)
      .populate('organizer', 'name logoUrl description')
      .sort({ date: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      count: events.length,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit)),
      events,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get highlighted events (for homepage banner)
// @route   GET /api/events/highlighted
// @access  Public
export const getHighlightedEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ isHighlighted: true })
      .populate('organizer', 'name logoUrl')
      .sort({ date: 1 })
      .limit(5);
    res.status(200).json({ success: true, events });
  } catch (error) {
    next(error);
  }
};

// @desc    Get upcoming events
// @route   GET /api/events/upcoming
// @access  Public
export const getUpcomingEvents = async (req, res, next) => {
  try {
    const { limit = 6 } = req.query;
    const events = await Event.find({ date: { $gte: new Date() } })
      .populate('organizer', 'name logoUrl')
      .sort({ date: 1 })
      .limit(Number(limit));
    res.status(200).json({ success: true, events });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single event by ID
// @route   GET /api/events/:id
// @access  Public
export const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      'organizer',
      'name logoUrl description mission location contactEmail'
    ).lean();
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.organizer) {
      const adminUser = await User.findOne({ linkedOrganization: event.organizer._id }).select('_id');
      if (adminUser) {
        event.organizer.adminId = adminUser._id;
      }
    }

    res.status(200).json({ success: true, event });
  } catch (error) {
    next(error);
  }
};

// @desc    Get events by category
// @route   GET /api/events/category/:category
// @access  Public
export const getEventsByCategory = async (req, res, next) => {
  try {
    const { category } = req.params;
    const events = await Event.find({ category })
      .populate('organizer', 'name logoUrl')
      .sort({ date: 1 });
    res.status(200).json({ success: true, category, count: events.length, events });
  } catch (error) {
    next(error);
  }
};

// @desc    Create event (Admin)
// @route   POST /api/events
// @access  Protected/Admin
export const createEvent = async (req, res, next) => {
  try {
    const { capacity } = req.body;
    const eventData = { ...req.body };
    if (capacity && !eventData.spotsLeft) eventData.spotsLeft = capacity;

    const event = await Event.create(eventData);

    // Update org event count and list
    await Organization.findByIdAndUpdate(event.organizer, {
      $push: { events: event._id },
      $inc: { totalEvents: 1 },
    });

    res.status(201).json({ success: true, event });
  } catch (error) {
    next(error);
  }
};

// @desc    Update event (Admin)
// @route   PUT /api/events/:id
// @access  Protected/Admin
export const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.status(200).json({ success: true, event });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete event (Admin)
// @route   DELETE /api/events/:id
// @access  Protected/Admin
export const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.status(200).json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    next(error);
  }
};
