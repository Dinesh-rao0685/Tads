import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config  from "../config/config.js";

const companySchema = new mongoose.Schema({
  companyName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  phone: { type: String, required: true },
  
  // 🏢 Company Specific Details
  gstin: { type: String, unique: true, sparse: true, uppercase: true, trim: true },
  businessType: { type: String, required: true }, 
  isKycVerified: { type: Boolean, default: false }
}, { timestamps: true });

// Password Hashing Hook
companySchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next;
});

//token generation
companySchema.methods.generateToken = async function (role){
    const token = jwt.sign({_id:this._id,role},config.JWT_SECRET,{expiresIn:"24h"})
    return token
}

// Password Compare Method
companySchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};
const Company = mongoose.model('Company', companySchema);
export default Company