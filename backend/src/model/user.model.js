import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config  from "../config/config.js";
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  phone: { type: String, required: true },
  
  // 🛺 Driver Specific Details
  vehicleType: { type: String, enum: ['auto', 'cab', 'bus', 'truck'], required: true },
  vehicleNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
  drivingLicenseUrl: { type: String, default: "" },
  rcUrl: { type: String, default: "" },
  isKycVerified: { type: Boolean, default: true },
  walletBalance: { type: Number, default: 0 },
  lastLocation: {
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },
    accuracy: { type: Number, default: null },
    speed: { type: Number, default: null },
    heading: { type: Number, default: null },
    updatedAt: { type: Date, default: null },
  },
}, { timestamps: true });

// Password Hashing Hook
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next;  //yha next( ) tha 
});

//token generation
userSchema.methods.generateToken = async function (role){
    const token = jwt.sign({_id:this._id,role},config.JWT_SECRET,{expiresIn:"24h"})
    return token
}

// Password Compare Method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User //jo chaho vo naam de skte ho
