import mongoose from 'mongoose';

// आपके मौजूदा assignmentSchema में ये फ़ील्ड्स सुनिश्चित करें:
const assignmentSchema = new mongoose.Schema({
  campaignId: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true },
  driverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { 
    type: String, 
    enum: ['applied', 'approved', 'running', 'paused', 'completed','rejected','pending'], 
    default: 'pending' 
  },
  totalMilestonesPaid: { type: Number, default: 0 }, // अब तक कितनी बार पैसे मिले
  lastVerifiedAt: { type: Date, default: Date.now }, // आखिरी बार कब फोटो अप्रूव हुई थी
proofs: [
  {
    odometerValue: Number,
    vehicleImage: String,
    odometerImage: String,
    latitude: Number,   // 👈 लाइव लैटीट्यूड
    longitude: Number,  // 👈 लाइव लॉन्गीट्यूड
    status: { 
      type: String, 
      enum: ['pending', 'approved', 'rejected'], 
      default: 'pending' // 👈 हर नए प्रूफ का डिफॉल्ट स्टेटस
    },
    submittedAt: { type: Date, default: Date.now }
  }
]
}, { timestamps: true });

// एक ड्राइवर एक कैंपेन में एक ही बार अप्लाई कर सके (Duplicate Avoidance)
assignmentSchema.index({ campaignId: 1, driverId: 1 }, { unique: true });

const Assignment = mongoose.model('Assignment', assignmentSchema);
export default Assignment