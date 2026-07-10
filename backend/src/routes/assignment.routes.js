import express from 'express';
const router = express.Router();

import { applyToCampaign,getDriverJobs,submitProofOfWork,getCampaignApplications,updateApplicationStatus, submitPeriodicProof, approveMilestonePayout  } from '../controller/assignment.controller.js';
import { protect,isDriver,isCompany} from '../middlewares/auth.middleware.js';

// दोनों राउट्स के लिए यूजर का लॉग-इन होना और ड्राइवर होना ज़रूरी है
router.post('/apply/:campaignId', protect, isDriver, applyToCampaign);
router.get('/my-jobs', protect, isDriver, getDriverJobs);
router.post('/submit-proof/:assignmentId', protect, isDriver, submitProofOfWork);
router.post('/submit-week-proof/:assignmentId', protect, isDriver, submitPeriodicProof);
router.post('/week-payment/:assignmentId', protect, isDriver, approveMilestonePayout);

// ==================== COMPANY ROUTES ====================
// नए राउट्स: कंपनी द्वारा ड्राइवर्स को देखने और अप्रूव करने के लिए
router.get('/applications', protect, isCompany, getCampaignApplications);
router.put('/statusUpdate/:assignmentId', protect, isCompany, updateApplicationStatus);

export default router;