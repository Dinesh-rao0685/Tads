import Assignment from '../model/assignment.model.js';
import { BlacklistToken } from '../model/blackListedToken.model.js';
import Campaign from '../model/campaign.model.js';
import User from '../model/user.model.js';
import jwt from 'jsonwebtoken';
import Wallet from '../model/wallet.model.js';
import { extractBearerOrCookieToken, getAuthCookieOptions } from '../utils/cookieOptions.js';

// Helper function to generate JWT
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'secretkey123', {
    expiresIn: '30d',
  });
};

// ==================== USER / DRIVER AUTH ====================

// @desc    Register a new Driver
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, vehicleType, vehicleNumber } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists with this email' });

    const numExists = await User.findOne({ vehicleNumber });
    if (numExists) return res.status(400).json({ message: 'Vehicle number already registered' });

    const user = await User.create({ name, email, password, phone, vehicleType, vehicleNumber });
        const token = await user.generateToken("Driver")
        await createDriverWallet(user._id);
      console.log(token)
     if(!token) return res.status(400).json({message:"Token not generated"})

// On your backend (Login / Registration route)

res.cookie("token", token, getAuthCookieOptions(req))
    
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: 'driver',
      token:token,
    });
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Login Driver
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });
    const token = await user.generateToken("Driver");
    if (!token) return res.status(400).json({ message: "Token not generated" });

    res.cookie("token", token, getAuthCookieOptions(req));

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: 'driver',
      token: token,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

//logout user
export const logoutUser = async (req, res) => {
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




export const getAssignedApprovedDrivers = async (req, res) => {
    try {
        const companyId = req.company._id;
        const companyCampaigns = await Campaign.find({ companyId }).select('_id');
        const campaignIds = companyCampaigns.map((c) => c._id);

        const assignedDrivers = await Assignment.find({
            campaignId: { $in: campaignIds },
            status: { $in: ['approved', 'running'] }
        })
            .populate('driverId', 'name email phone vehicleType vehicleNumber lastLocation')
            .populate('campaignId', 'title targetArea vehicleTypeRequired')
            .sort({ updatedAt: -1 });

        const enriched = assignedDrivers.map((doc) => {
            const obj = doc.toObject();
            const driverLoc = obj.driverId?.lastLocation;
            const latestProof = Array.isArray(obj.proofs) && obj.proofs.length > 0
                ? obj.proofs[obj.proofs.length - 1]
                : null;
            const proofLoc = latestProof?.location;

            const hasDriverCoords =
                Number.isFinite(driverLoc?.lat) &&
                Number.isFinite(driverLoc?.lng) &&
                (driverLoc.lat !== 0 || driverLoc.lng !== 0);
            const hasProofCoords =
                Number.isFinite(proofLoc?.latitude) &&
                Number.isFinite(proofLoc?.longitude) &&
                (proofLoc.latitude !== 0 || proofLoc.longitude !== 0);

            obj.resolvedLocation = hasDriverCoords
                ? {
                    lat: driverLoc.lat,
                    lng: driverLoc.lng,
                    accuracy: driverLoc.accuracy ?? null,
                    speed: driverLoc.speed ?? null,
                    heading: driverLoc.heading ?? null,
                    updatedAt: driverLoc.updatedAt || null,
                    source: 'live',
                }
                : hasProofCoords
                    ? {
                        lat: proofLoc.latitude,
                        lng: proofLoc.longitude,
                        accuracy: null,
                        speed: null,
                        heading: null,
                        updatedAt: latestProof.submittedAt || null,
                        source: 'proof',
                    }
                    : null;

            return obj;
        });

        res.status(200).json(enriched);
    } catch (error) {
        console.error("Assignment Fetch Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};





// @desc    Get full profile of logged-in Driver
// @route   GET /auth/driver/profile
export const getDriverProfile = async (req, res) => {
  try {
    const driver = await User.findById(req.user._id).select('-password');
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver profile not found.' });
    }
    return res.status(200).json({ success: true, driver });
  } catch (error) {
    console.error('Get Driver Profile Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to load profile.', error: error.message });
  }
};

// @desc    Update profile details of logged-in Driver
// @route   PATCH /auth/driver/profile
export const updateDriverProfile = async (req, res) => {
  try {
    const driverId = req.user._id;
    const { name, phone, vehicleType, vehicleNumber, drivingLicenseUrl, rcUrl } = req.body;

    const updates = {};
    if (typeof name === 'string' && name.trim()) updates.name = name.trim();
    if (typeof phone === 'string' && phone.trim()) updates.phone = phone.trim();
    if (typeof vehicleType === 'string' && ['auto', 'cab', 'bus', 'truck'].includes(vehicleType.toLowerCase())) {
      updates.vehicleType = vehicleType.toLowerCase();
    }
    if (typeof vehicleNumber === 'string' && vehicleNumber.trim()) {
      const normalizedPlate = vehicleNumber.trim().toUpperCase();
      const plateOwner = await User.findOne({ vehicleNumber: normalizedPlate, _id: { $ne: driverId } });
      if (plateOwner) {
        return res.status(400).json({ success: false, message: 'Vehicle number is already registered with another account.' });
      }
      updates.vehicleNumber = normalizedPlate;
    }
    if (typeof drivingLicenseUrl === 'string') updates.drivingLicenseUrl = drivingLicenseUrl.trim();
    if (typeof rcUrl === 'string') updates.rcUrl = rcUrl.trim();

    const updatedDriver = await User.findByIdAndUpdate(
      driverId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      driver: updatedDriver,
    });
  } catch (error) {
    console.error('Update Driver Profile Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update profile.', error: error.message });
  }
};

// यह फंक्शन आपके ड्राइवर रजिस्ट्रेशन के अंत में कॉल होना चाहिए
export const createDriverWallet = async (driverId) => {
    try {
        const newWallet = new Wallet({
            ownerId: driverId,
            balance: 0.00,
            role: 'driver' // यहाँ 'driver' रोल सेट कर रहे हैं
        });
        
        await newWallet.save();
        console.log(`Wallet created for driver: ${driverId}`);
    } catch (error) {
        console.error("Error creating wallet:", error);
    }
};
