import Company from '../model/company.model.js';
import Assignment from "../model/assignment.model.js";
import jwt from 'jsonwebtoken';

import { BlacklistToken } from '../model/blackListedToken.model.js';

export const registerCompany = async (req, res) => {
  try {
    const { companyName, email, password, phone, gstin, businessType } = req.body;

    const companyExists = await Company.findOne({ email });
    if (companyExists) return res.status(400).json({ message: 'Company already exists with this email' });

    const company = await Company.create({ companyName, email, password, phone, gstin, businessType });
      const token = await company.generateToken("Company")
      console.log(token)
     if(!token) return res.status(400).json({message:"Token not generated"})

      res.cookie("token",token)
    res.status(201).json({
      _id: company._id,
      companyName: company.companyName,
      email: company.email,
      role: 'company',
      token: token,
    });
} catch (error) {
  console.error("registerCompany error:", error);
  res.status(500).json({ message: "Server Error", error: error.message });
}
};

// @desc    Login Company
export const loginCompany = async (req, res) => {
  try {
    const { email, password } = req.body;

    const company = await Company.findOne({ email });
    if (!company) return res.status(401).json({ message: 'Invalid email or password' });

    const isMatch = await company.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });
        const token = await company.generateToken("Company")
      console.log(token)
     if(!token) return res.status(400).json({message:"Token not generated"})

      // On your backend (Login / Registration route)
res.cookie("token", token, {
  httpOnly: true,
  secure: true,      // Must be true on Render (HTTPS)
  sameSite: "none",  // Must be "none" for cross-origin tracking
  maxAge: 24 * 60 * 60 * 1000 
});
      
    res.json({
      _id: company._id,
      companyName: company.companyName,
      email: company.email,
      role: 'company',
      token:token,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};


//logout company
export const logoutCompany = async(req,res)=>{
const token = req.cookies.token || req.haders.authorization?.split(' ')[1]
await BlacklistToken.create({ token })

res.clearCookie(token)
res.status(200).json({message:"user logged out successfully"})
}






// 📋 1. सभी ड्राइवर्स के पेंडिंग प्रूफ्स की लिस्ट निकालना
export const getPendingProofs = async (req, res) => {
  try {
    // ऐसे असाइनमेंट्स ढूंढो जिनके proofs एरे में कम से कम एक प्रूफ का स्टेटस 'pending' हो
    const pendingAssignments = await Assignment.find({
      'proofs.status': 'pending'
    })
    .populate('driverId', 'name email phone') // ड्राइवर की डिटेल्स साथ लाने के लिए
    .populate('campaignId', 'title');         // कैंपेन का नाम लाने के लिए

    // फ्रंटएंड के काम को आसान बनाने के लिए डेटा को थोड़ा साफ़ (Flatten) कर देते हैं
    const cleanList = [];
    pendingAssignments.forEach(assignment => {
      assignment.proofs.forEach(proof => {
        if (proof.status === 'pending') {
          cleanList.push({
            assignmentId: assignment._id,
            proofId: proof._id,
            driverName: assignment.driverId?.name || 'Unknown',
            campaignTitle: assignment.campaignId?.title || 'N/A',
            odometerValue: proof.odometerValue,
            vehicleImage: proof.vehicleImage,
            odometerImage: proof.odometerImage,
            latitude: proof.latitude,
            longitude: proof.longitude,
            submittedAt: proof.submittedAt
          });
        }
      });
    });

    return res.status(200).json({ success: true, data: cleanList });
  } catch (error) {
    console.error("Fetch pending proofs error:", error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

// 🎯 2. किसी स्पेसिफिक प्रूफ को Approve या Reject करना
 // अपना सही पाथ चेक कर लें


export const verifyDriverProof = async (req, res) => {
  try {
    const { assignmentId, proofId } = req.params; 
    const { action, rejectionReason } = req.body;  

    // 🔍 1. पहले Assignment ID से पैरेंट डॉक्यूमेंट ढूंढें
    const assignment = await Assignment.findById(assignmentId);

    // अगर असाइनमेंट ही नहीं मिला (तो समझो फ्रंटएंड से गलत assignmentId आ रही है)
    if (!assignment) {
      return res.status(404).json({ 
        success: false, 
        message: `Assignment not found! Please check if the Assignment ID (${assignmentId}) is correct.` 
      });
    }

    // 📟 2. मोंगोस के इन-बिल्ट .id() मेथड से एरे के अंदर का विशिष्ट प्रूफ ढूंढें
    const proof = assignment.proofs.id(proofId);
    
    // अगर असाइनमेंट मिल गया पर उसके अंदर इस ID का कोई प्रूफ नहीं है
    if (!proof) {
      return res.status(404).json({ 
        success: false, 
        message: `Proof log not found! This assignment doesn't contain a proof with ID: ${proofId}` 
      });
    }

    // 🎯 3. प्रूफ के डेटा को सीधे अपडेट करें
    proof.status = action;
    proof.reviewedAt = new Date();
    
    if (action === 'rejected') {
      proof.rejectionReason = rejectionReason;
    } else {
      proof.rejectionReason = ""; // अप्रूव होने पर पुराना रिजेक्शन क्लियर करें
    }

    // 💾 4. पैरेंट डॉक्यूमेंट को सेव करें (इससे 'new' वाली डेप्रिकेशन वार्निंग भी खत्म)
    await assignment.save();

    // 📢 5. सॉकेट ट्रिगर (Real-time updates)
   // 🎯 company.controller.js के अंदर सॉकेट वाला हिस्सा बदलें

// io.emit की जगह अब हम सिर्फ़ टारगेटेड ड्राइवर के रूम में सिग्नल भेजेंगे 🤫
const io = req.app.get('io');
if (io) {
  const driverRoomId = assignment.driverId.toString(); // ड्राइवर की मोंगो आईडी को स्ट्रिंग में बदला
  
  io.to(driverRoomId).emit('proof_status_updated', {
    assignmentId: assignment._id,
    proofId: proof._id,
    status: action,
    verificationStatus: action,
    reviewedAt: proof.reviewedAt,
    rejectionReason: action === 'rejected' ? rejectionReason : null
  });
  io.to(driverRoomId).emit('driver_jobs_updated', {
    assignmentId: assignment._id,
  });
  io.to(driverRoomId).emit('wallet_updated', {
    reason: `proof_${action}`,
  });
  
  console.log(`📡 Secure real-time status '${action}' sent strictly to Room/Driver ID: ${driverRoomId}`);
}

    return res.status(200).json({
      success: true,
      message: `Proof has been successfully ${action}! 🎉`,
      data: assignment
    });

  } catch (error) {
    console.error("Verify proof error:", error); 
    return res.status(500).json({ 
      success: false, 
      message: "Internal Server Error during verification processing.",
      error: error.message 
    });
  }
};
