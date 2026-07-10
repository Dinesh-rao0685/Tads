import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema({
  companyId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Company', 
    required: true 
  },
  // Backend Campaign Model
applicants: [
  {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // आपकी ड्राइवर/यूजर टेबल का नाम
  }
],
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  posterUrl: { type: String, required: true }, // अभी के लिए टेस्टिंग के लिए डायरेक्ट स्ट्रिंग डालेंगे
  budget: { type: Number, required: true },
  duration: { type: Number, required: true },
  vehicleTypeRequired: { type: String, enum: ['auto', 'cab', 'bus', 'truck'], required: true },
  targetArea: { type: String, required: true }, // e.g., "Malviya Nagar, Jaipur"
  status: { 
    type: String, 
    enum: ['active', 'paused', 'completed'], 
    default: 'active' 
  }
}, { timestamps: true });

const Campaign = mongoose.model("Campaign", campaignSchema);
export default Campaign