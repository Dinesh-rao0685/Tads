import { Router } from "express";
import express from "express"
import { loginCompany,registerCompany,logoutCompany,verifyDriverProof,getPendingProofs } from "../controller/company.controller.js";
import { protect,isDriver,isCompany} from '../middlewares/auth.middleware.js';
import { generateCampaignPoster,posterLimiter } from "../controller/poster.controller.js";
const router = express.Router()
router.post("/register",registerCompany)
router.post("/login",loginCompany)
router.post("/logout",logoutCompany)
router.post("/generate-poster", protect,isCompany,posterLimiter, generateCampaignPoster);
router.get('/pending-proofs',protect,isCompany, getPendingProofs);
router.patch('/verify-proof/:assignmentId/:proofId',protect,isCompany, verifyDriverProof)
export default router