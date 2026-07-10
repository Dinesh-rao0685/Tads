import mongoose from 'mongoose';

const walletSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  balance: { type: mongoose.Types.Decimal128, default: 0.00 },
  role: { type: String, enum: ['company', 'transit_admin'] }
});

const Wallet = mongoose.model('Wallet', walletSchema);
export default Wallet