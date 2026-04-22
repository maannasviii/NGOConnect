import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    logoUrl: { type: String, default: null },
    coverImageUrl: { type: String, default: null },
    description: { type: String, default: '' },
    mission: { type: String, default: '' },
    founderName: { type: String, default: '' },
    founderAvatarUrl: { type: String, default: null },
    foundedYear: { type: Number },
    location: { type: String, default: '' },
    category: [
      {
        type: String,
        enum: ['Environment', 'Social', 'Cleanliness', 'Awareness', 'Donation'],
      },
    ],
    contactEmail: { type: String, default: '' },
    contactPhone: { type: String, default: '' },
    website: { type: String, default: '' },
    totalEvents: { type: Number, default: 0 },
    totalVolunteers: { type: Number, default: 0 },
    isVerified: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    events: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }],
    pastActivities: [
      {
        title: { type: String },
        description: { type: String },
        imageUrl: { type: String },
        impactMetric: { type: String },
        date: { type: Date },
      },
    ],
  },
  { timestamps: true }
);

// Indexes
organizationSchema.index({ category: 1 });
organizationSchema.index({ isVerified: 1 });

const Organization = mongoose.model('Organization', organizationSchema);
export default Organization;
