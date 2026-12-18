import express from 'express';
const router = express.Router();
import { 
  createCampaign, 
  getCompanyCampaigns, 
  getAllActiveCampaigns,
  getTopSpendingCompanies,
} from '../controller/campaign.controller.js';
import { protect,isCompany } from '../middlewares/auth.middleware.js';
// कंपनी स्पेसिफिक राउट्स (पहले लॉगिन चेक होगा, फिर रोल चेक होगा)
router.post('/create', protect, isCompany, createCampaign);
router.get('/my-campaigns', protect, isCompany, getCompanyCampaigns);
// ओपन राउट (मार्केटप्लेस - जहां ड्राइवर्स विज्ञापन ढूंढेंगे)
router.get('/marketplace',protect,getAllActiveCampaigns);
router.get('/top-spenders', protect, getTopSpendingCompanies);

export default router;