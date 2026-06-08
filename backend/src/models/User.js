import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },

    // ── Role ────────────────────────────────────────────────────────────────
    // 'user'  → regular volunteer (default)
    // 'ngo'   → NGO representative — linked to one Organization
    // 'admin' → Super Admin — full platform control
    role: {
      type: String,
      enum: ['user', 'ngo', 'admin'],
      default: 'user',
      index: true,
    },

    // NGO accounts are linked to exactly one Organization document
    linkedOrganization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      default: null,
    },

    // ── Profile ──────────────────────────────────────────────────────────────
    profileImage: { type: String, default: '' },
    bio:          { type: String, default: '', maxlength: 500 },
    interests:    [{ type: String, enum: ['Environment', 'Social', 'Cleanliness', 'Awareness', 'Donation'] }],
    skills:       [{ type: String }],
    availability: { type: String, default: '' }, // e.g. "Weekends"
    socialLinks:  { instagram: String, linkedin: String, twitter: String },

    // ── Stats & Community ──────────────────────────────────────────────────
    badges:                [{ type: mongoose.Schema.Types.ObjectId, ref: 'Badge' }],
    totalEventsAttended:   { type: Number, default: 0 },
    totalHoursVolunteered: { type: Number, default: 0 },
    totalDonated:          { type: Number, default: 0 },
    impactScore:           { type: Number, default: 0 },
    city:                  { type: String, default: '' },

    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function () {
  if (!this.isModified('passwordHash')) return;
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.passwordHash);
};

// Never expose passwordHash in JSON responses
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

const User = mongoose.model('User', userSchema);
export default User;