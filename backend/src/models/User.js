import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    profileImage: { type: String, default: null },
    bio: { type: String, maxlength: 300, default: '' },
    joinedAt: { type: Date, default: Date.now },
    interests: [
      {
        type: String,
        enum: ['Environment', 'Social', 'Cleanliness', 'Awareness', 'Donation'],
      },
    ],
    totalEventsAttended: { type: Number, default: 0 },
    totalHoursVolunteered: { type: Number, default: 0 },
    totalDonated: { type: Number, default: 0 },
    badges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Badge' }],
    registeredEvents: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'Registration' },
    ],
    donationHistory: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'Donation' },
    ],
    isAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Indexes
userSchema.index({ interests: 1 });

const User = mongoose.model('User', userSchema);
export default User;
