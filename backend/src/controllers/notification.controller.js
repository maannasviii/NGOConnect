import Notification from '../models/Notification.js';

// ─── GET /api/notifications ───────────────────────────────────────────────────
// Get all notifications for the authenticated user (paginated)
export const getNotifications = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      Notification.find({ recipient: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments({ recipient: req.user._id }),
    ]);

    res.json({
      success: true,
      count: notifications.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      notifications,
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/notifications/unread-count ─────────────────────────────────────
// Get count of unread notifications (for bell badge)
export const getUnreadCount = async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({
      recipient: req.user._id,
      read: false,
    });
    res.json({ success: true, count });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/notifications/:id/read ─────────────────────────────────────────
// Mark a single notification as read
export const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user._id },
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    res.json({ success: true, notification });
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/notifications/read-all ─────────────────────────────────────────
// Mark ALL notifications as read
export const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, read: false },
      { read: true }
    );
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/notifications/:id ───────────────────────────────────────────
// Delete a single notification
export const deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      recipient: req.user._id,
    });

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    res.json({ success: true, message: 'Notification deleted' });
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/notifications ────────────────────────────────────────────────
// Clear all notifications for user
export const clearAllNotifications = async (req, res, next) => {
  try {
    await Notification.deleteMany({ recipient: req.user._id });
    res.json({ success: true, message: 'All notifications cleared' });
  } catch (err) {
    next(err);
  }
};

// ─── HELPER (used internally by other controllers) ───────────────────────────
// createNotification({ recipient, title, message, type, refModel, refId })
export const createNotification = async ({ recipient, title, message, type = 'general', refModel, refId }) => {
  try {
    await Notification.create({ recipient, title, message, type, refModel, refId });
  } catch (err) {
    // Non-blocking — notification failure should never break primary action
    console.error('Notification creation failed:', err.message);
  }
};