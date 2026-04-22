import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    shortDescription: { type: String, maxlength: 150 },
    imageUrl: { type: String, default: null },
    category: {
      type: String,
      enum: ['Environment', 'Social', 'Cleanliness', 'Awareness', 'Donation'],
      required: true,
    },
    tags: [{ type: String }],
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    date: { type: Date, required: true },
    time: { type: String },
    location: {
      name: { type: String },
      coordinates: {
        lat: { type: Number },
        lng: { type: Number },
      },
    },
    ageGroup: { type: String, default: 'All ages' },
    ticketPrice: { type: Number, default: 0 },
    capacity: { type: Number },
    spotsLeft: { type: Number },
    participantCount: { type: Number, default: 0 },
    isHighlighted: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    registrations: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'Registration' },
    ],
  },
  { timestamps: true }
);

// Indexes
eventSchema.index({ category: 1 });
eventSchema.index({ date: 1 });
eventSchema.index({ isHighlighted: 1 });
eventSchema.index({ isFeatured: 1 });
eventSchema.index({ organizer: 1 });

const Event = mongoose.model('Event', eventSchema);
export default Event;
