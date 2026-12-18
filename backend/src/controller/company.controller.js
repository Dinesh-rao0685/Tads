import Company from '../model/company.model.js';
import Assignment from "../model/assignment.model.js";
import Campaign from "../model/campaign.model.js";
import Wallet from "../model/wallet.model.js";
import jwt from 'jsonwebtoken';

import { BlacklistToken } from '../model/blackListedToken.model.js';
import { extractBearerOrCookieToken, getAuthCookieOptions } from '../utils/cookieOptions.js';

export const registerCompany = async (req, res) => {
  try {
    const { companyName, email, password, phone, gstin, businessType } = req.body || {};

    const normalizedCompanyName = typeof companyName === 'string' ? companyName.trim() : '';
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const normalizedPassword = typeof password === 'string' ? password : '';
    const normalizedPhone = typeof phone === 'string' || typeof phone === 'number' ? String(phone).trim() : '';
    const normalizedBusinessType = typeof businessType === 'string' ? businessType.trim() : '';
    const normalizedGstin = typeof gstin === 'string' ? gstin.trim().toUpperCase() : '';

    if (!normalizedCompanyName || !normalizedEmail || !normalizedPassword || !normalizedPhone || !normalizedBusinessType) {
      return res.status(400).json({ message: 'Please fill in all required company details.' });
    }

    const companyExists = await Company.findOne({ email: normalizedEmail });
    if (companyExists) {
      return res.status(400).json({ message: 'Company already exists with this email' });
    }

    if (normalizedGstin) {
      const gstinExists = await Company.findOne({ gstin: normalizedGstin });
      if (gstinExists) {
        return res.status(400).json({ message: 'A company with this GSTIN is already registered' });
      }
    }

    const payload = {
      companyName: normalizedCompanyName,
      email: normalizedEmail,
      password: normalizedPassword,
      phone: normalizedPhone,
      businessType: normalizedBusinessType,
    };
    if (normalizedGstin) {
      payload.gstin = normalizedGstin;
    }

    let company;
    try {
      company = await Company.create(payload);
    } catch (createErr) {
      // Recover automatically if a legacy non-sparse gstin_1 index blocks registration without GSTIN
      const isNullGstinIndexConflict =
        createErr?.code === 11000 &&
        !normalizedGstin &&
        (createErr?.keyPattern?.gstin || String(createErr?.message || '').includes('gstin_1'));

      if (isNullGstinIndexConflict) {
        await Company.collection.dropIndex('gstin_1').catch(() => {});
        await Company.syncIndexes().catch(() => {});
        company = await Company.create(payload);
      } else {
        throw createErr;
      }
    }

    const token = await company.generateToken("Company");
    if (!token) return res.status(400).json({ message: "Token not generated" });

    res.cookie("token", token, getAuthCookieOptions(req));

    res.status(201).json({
      _id: company._id,
      companyName: company.companyName,
      email: company.email,
      role: 'company',
      token: token,
    });
  } catch (error) {
    console.error("registerCompany error:", error);

    if (error?.code === 11000) {
      const dupField = Object.keys(error.keyPattern || {})[0];
      if (dupField === 'gstin' || String(error.message || '').includes('gstin')) {
        return res.status(400).json({ message: 'A company with this GSTIN is already registered' });
      }
      return res.status(400).json({ message: 'Company already exists with this email' });
    }

    if (error?.name === 'ValidationError') {
      const firstErr = Object.values(error.errors || {})[0]?.message;
      return res.status(400).json({ message: firstErr || 'Invalid registration details' });
    }

    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// @desc    Login Company
export const loginCompany = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    const company = await Company.findOne({ email: normalizedEmail });
    if (!company) return res.status(401).json({ message: 'Invalid email or password' });

    const isMatch = await company.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });
    const token = await company.generateToken("Company");
    if (!token) return res.status(400).json({ message: "Token not generated" });

    res.cookie("token", token, getAuthCookieOptions(req));

    res.json({
      _id: company._id,
      companyName: company.companyName,
      email: company.email,
      role: 'company',
      token: token,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};


//logout company
export const logoutCompany = async (req, res) => {
  try {
    const token = extractBearerOrCookieToken(req);
    if (token) {
      await BlacklistToken.create({ token }).catch(() => {});
    }

    res.clearCookie("token", getAuthCookieOptions(req, false));
    res.status(200).json({ message: "user logged out successfully" });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};






// 📋 1. सभी ड्राइवर्स के पेंडिंग प्रूफ्स की लिस्ट निकालना
export const getPendingProofs = async (req, res) => {
  try {
    const companyCampaigns = await Campaign.find({ companyId: req.company._id }).select('_id');
    const campaignIds = companyCampaigns.map((c) => c._id);

    const pendingAssignments = await Assignment.find({
      campaignId: { $in: campaignIds },
      'proofs.status': 'pending'
    })
    .populate('driverId', 'name email phone')
    .populate('campaignId', 'title');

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

    if (!['approved', 'rejected'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification action. Must be 'approved' or 'rejected'."
      });
    }

    if (action === 'rejected' && !String(rejectionReason || '').trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a reason when rejecting a proof."
      });
    }

    const assignment = await Assignment.findById(assignmentId).populate('campaignId', 'companyId title');

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: `Assignment not found! Please check if the Assignment ID (${assignmentId}) is correct.`
      });
    }

    if (
      req.company &&
      assignment.campaignId?.companyId &&
      assignment.campaignId.companyId.toString() !== req.company._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized. This campaign belongs to another company."
      });
    }

    const proof = assignment.proofs.id(proofId);

    if (!proof) {
      return res.status(404).json({
        success: false,
        message: `Proof log not found! This assignment doesn't contain a proof with ID: ${proofId}`
      });
    }

    const wasAlreadyApproved = proof.status === 'approved';
    const reviewedAt = new Date();
    const lockExpiresAt =
      action === 'approved'
        ? new Date(reviewedAt.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString()
        : null;

    proof.status = action;
    proof.reviewedAt = reviewedAt;
    proof.rejectionReason = action === 'rejected' ? String(rejectionReason).trim() : "";

    if (action === 'approved') {
      assignment.lastVerifiedAt = reviewedAt;
      if (assignment.status === 'approved') {
        assignment.status = 'running';
      }
      if (!wasAlreadyApproved) {
        assignment.totalMilestonesPaid = (assignment.totalMilestonesPaid || 0) + 1;
        let driverWallet = await Wallet.findOne({ ownerId: assignment.driverId });
        if (!driverWallet) {
          driverWallet = await Wallet.create({
            ownerId: assignment.driverId,
            balance: 2000,
            totalWithdrawn: 0,
            role: 'driver',
          });
        } else {
          const prevBal = Number(driverWallet.balance?.toString() || 0);
          driverWallet.balance = prevBal + 2000;
          await driverWallet.save();
        }
      }
    }

    await assignment.save();

    const io = req.app.get('io');
    if (io) {
      const driverRoomId = assignment.driverId.toString();

      io.to(driverRoomId).emit('proof_status_updated', {
        assignmentId: assignment._id,
        proofId: proof._id,
        status: action,
        verificationStatus: action,
        reviewedAt: proof.reviewedAt,
        lockExpiresAt,
        rejectionReason: action === 'rejected' ? proof.rejectionReason : null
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
      message: `Proof has been successfully ${action}!`,
      lockExpiresAt,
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
