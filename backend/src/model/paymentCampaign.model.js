import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  totalBudget: { type: mongoose.Types.Decimal128, required: true }, // 2000
  printingFee: { type: mongoose.Types.Decimal128, default: 1000 },
  status: { type: String, enum: ['pending', 'active', 'completed'], default: 'pending' },
  weeklyBudget: { type: mongoose.Types.Decimal128, required: true }, // 500
  createdAt: { type: Date, default: Date.now }
});

const PaymentCampaign = mongoose.model('Campaign', campaignSchema);
export default PaymentCampaign