import Assignment from '../model/assignment.model.js';
import { BlacklistToken } from '../model/blackListedToken.model.js';
import User from '../model/user.model.js';
import jwt from 'jsonwebtoken';
import Wallet from '../model/wallet.model.js';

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

res.cookie("token",token)
    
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
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });
             const token = await user.generateToken("Driver")
      console.log(token)
     if(!token) return res.status(400).json({message:"Token not generated"})

      

res.cookie("token", token, {
  httpOnly: true,
  secure: true,      // Must be true on Render (HTTPS)
  sameSite: "none",  // Must be "none" for cross-origin tracking
  maxAge: 24 * 60 * 60 * 1000 
});

    
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: 'driver',
      token:token,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

//logout user
export const logoutUser = async(req,res)=>{
const token = req.cookies.token || req.haders.authorization?.split(' ')[1]
await BlacklistToken.create({ token })

res.clearCookie(token)
res.status(200).json({message:"user logged out successfully"})
}




export const getAssignedApprovedDrivers = async (req, res) => {
    try {
        console.log("Logged in user:", req.company); // 👈 यह चेक करने के लिए कि यूजर मिल रहा है या नहीं
        const companyId = req.company._id; 

        const assignedDrivers = await Assignment.find({ 
            status: 'approved' 
        }).populate('driverId', 'name email ')
        console.log(getAssignedApprovedDrivers)
        res.status(200).json(assignedDrivers);
    } catch (error) {
        console.error("Assignment Fetch Error:", error); // 👈 यह लाइन आपको टर्मिनल में असली वजह दिखाएगी
        res.status(500).json({ success: false, message: error.message });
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
