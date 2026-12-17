import { Router } from "express";
import express from "express"
import { getMe } from "../controller/context.controller.js";
import { getAssignedApprovedDrivers, getDriverProfile, loginUser,logoutUser,registerUser, updateDriverProfile } from "../controller/user.controller.js";
import { getDriverWallet, requestDriverWithdrawal } from "../controller/wallet.controller.js";
import { isCompany, isDriver, protect } from "../middlewares/auth.middleware.js";
const router = express.Router()
router.post("/register",registerUser)
router.post("/login",loginUser)
router.post("/logout",logoutUser)
router.get("/me",protect,getMe)
router.get("/approved-drivers",protect,isCompany,getAssignedApprovedDrivers)
router.get("/profile", protect, isDriver, getDriverProfile)
router.patch("/profile", protect, isDriver, updateDriverProfile)
router.get("/wallet", protect, isDriver, getDriverWallet)
router.post("/wallet/withdraw", protect, isDriver, requestDriverWithdrawal)

export default router