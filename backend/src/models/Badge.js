import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String },
    emoji: { type: String, default: '🏅' },
    iconUrl: { type: String, default: null },
    criteria: {
      type: {
        type: String,
        enum: [
          'events_attended',
          'hours_volunteered',
          'donations_made',
          'first_donation',
          'category_specific',
          'total_donated',
        ],
      },
      threshold: { type: Number },
      category: { type: String },
    },
  },
  { timestamps: true }
);

const Badge = mongoose.model('Badge', badgeSchema);
export default Badge;
