import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  campaignId: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true },
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amountTransferred: { type: mongoose.Types.Decimal128, required: true }, // कुल 500
  transitShare: { type: mongoose.Types.Decimal128, required: true },     // 50 (10%)
  driverShare: { type: mongoose.Types.Decimal128, required: true },      // 450 (90%)
  weekNumber: { type: Number, required: true },
  proofApproved: { type: Boolean, default: false },
  processedAt: { type: Date }
});

const Transaction = mongoose.model('Transaction', transactionSchema);
export default Transaction  


