import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: [
        'application_accepted',
        'application_rejected',
        'event_reminder',
        'badge_earned',
        'certificate_issued',
        'ngo_verified',
        'new_message',
        'general',
      ],
      default: 'general',
      index: true,
    },
    read: {
      type: Boolean,
      default: false,
      index: true,
    },
    // Optional reference to related resource
    refModel: {
      type: String,
      enum: ['Event', 'Registration', 'Badge', 'Certificate', 'Organization', 'Conversation'],
    },
    refId: {
      type: mongoose.Schema.Types.ObjectId,
    },
  },
  { timestamps: true }
);

// Compound index for fast unread count queries
notificationSchema.index({ recipient: 1, read: 1 });
notificationSchema.index({ recipient: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;