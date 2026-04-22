import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: 'USD' },
    paymentMethod: {
      type: String,
      enum: ['card', 'digital_wallet'],
      default: 'card',
    },
    transactionId: { type: String, default: null },
    donorEmail: { type: String },
    message: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'completed',
    },
  },
  { timestamps: true }
);

// Indexes
donationSchema.index({ donor: 1 });
donationSchema.index({ organization: 1 });
donationSchema.index({ createdAt: -1 });

const Donation = mongoose.model('Donation', donationSchema);
export default Donation;
