import { Router } from "express";
import express from "express"
import { getMe } from "../controller/context.controller.js";
import { getAssignedApprovedDrivers, loginUser,logoutUser,registerUser } from "../controller/user.controller.js";
import { isCompany, protect } from "../middlewares/auth.middleware.js";
const router = express.Router()
router.post("/register",registerUser)
router.post("/login",loginUser)
router.post("/logout",logoutUser)
router.get("/me",protect,getMe)
router.get("/approved-drivers",protect,isCompany,getAssignedApprovedDrivers)

export default router