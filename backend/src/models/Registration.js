import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    numberOfPeople: { type: Number, default: 1, min: 1, max: 10 },
    emergencyContactName: { type: String, default: '' },
    emergencyContactPhone: { type: String, default: '' },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled', 'attended'],
      default: 'confirmed',
    },
    registeredAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Compound unique index: one registration per user per event
registrationSchema.index({ user: 1, event: 1 }, { unique: true });
registrationSchema.index({ event: 1 });

const Registration = mongoose.model('Registration', registrationSchema);
export default Registration;
