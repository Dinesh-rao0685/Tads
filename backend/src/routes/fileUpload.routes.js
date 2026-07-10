import express from 'express';
import { upload } from '../config/cloudinary.config.js';
import { isCompany,protect } from '../middlewares/auth.middleware.js';
import { getCurrentStatus, uploadFile } from '../controller/fileUpload.controller.js';
const router = express.Router();

// @desc    Upload any image to Cloudinary
// @route   POST /api/media/upload
// @access  Protected (सिर्फ लॉग-इन यूजर ही मीडिया अपलोड कर सकते हैं)
router.post('/upload', protect, upload.fields([
    { name: 'vehicleImage', maxCount: 1 },
    { name: 'odometerImage', maxCount: 1 }
  ]),uploadFile );
  // अपने राउट्स फ़ाइल में GET रिक्वेस्ट जोड़ें
router.get('/current-status',protect, getCurrentStatus);

export default router;