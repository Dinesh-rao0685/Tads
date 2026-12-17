import mongoose from 'mongoose';

const withdrawalSchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 1 },
    upiId: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['pending', 'processed', 'failed'],
      default: 'processed',
    },
    referenceId: { type: String, required: true },
    requestedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const walletSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    balance: { type: mongoose.Types.Decimal128, default: 0.00 },
    totalWithdrawn: { type: Number, default: 0 },
    role: { type: String, enum: ['driver', 'company', 'transit_admin'], default: 'driver' },
    withdrawals: [withdrawalSchema],
  },
  { timestamps: true }
);

const Wallet = mongoose.model('Wallet', walletSchema);
export default Wallet;
