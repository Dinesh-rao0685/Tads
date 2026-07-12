import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema({
  campaignId: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true },
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { 
    type: String, 
    enum: ['applied', 'approved', 'running', 'paused', 'completed', 'rejected', 'pending'], 
    default: 'pending' 
  },
  totalMilestonesPaid: { type: Number, default: 0 },
  lastVerifiedAt: { type: Date, default: Date.now }, 
  proofs: [
    {
      odometerValue: { type: Number, required: true },
      vehicleImage: { type: String, required: true },
      odometerImage: { type: String, required: true },
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true },
      status: { 
        type: String, 
        enum: ['pending', 'approved', 'rejected'], 
        default: 'pending' 
      },
      rejectionReason: { type: String, default: '' },
      submittedAt: { type: Date, default: Date.now },
      reviewedAt: { type: Date, default: Date.now } // 👈 आपके बैकएंड टाइम लॉजिक के लिए यह बेहद ज़रूरी है!
    }
  ]
}, { timestamps: true });

assignmentSchema.index({ campaignId: 1, driverId: 1 }, { unique: true });

const Assignment = mongoose.model('Assignment', assignmentSchema);
export default Assignment;
const Assignment = mongoose.model('Assignment', assignmentSchema);
export default Assignment
