import jwt from "jsonwebtoken";
import config from "../config/config.js";
import { BlacklistToken } from "../model/blackListedToken.model.js";
import User from "../model/user.model.js";
import Company from "../model/company.model.js";

// =========================================================================
// 1. 🛡️ COMMON AUTHENTICATION (टोकन वैलिडिटी चेक करने के लिए सिर्फ एक मिडलवेयर)
// =========================================================================
export async function protect(req, res, next) {
    const JWT_SECRET = config.JWT_SECRET;
    const bearerToken = req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.split(' ')[1]
        : req.headers.authorization?.split(' ')[1];
    const token = bearerToken || req.cookies?.token;
    
    if (!token) {
        return res.status(401).json({ message: "Access denied. Token not found." });
    }

    try {
        // ब्लैकलिस्ट चेकिंग
        const isBlacklisted = await BlacklistToken.findOne({ token });
        if (isBlacklisted) {
            return res.status(401).json({ message: "Unauthorized. Please login again." });
        }

        // टोकन वेरिफिकेशन
        const decoded = jwt.verify(token, JWT_SECRET);
        console.log(decoded)
        // पूरे सर्वर के लिए req.auth को कॉमन बना दिया
        req.auth = {
            id: decoded._id || decoded.id,
            role: decoded.role
        };
        
        return next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token.", error: error.message });
    }
}

// =========================================================================
// 2. 🛺 DRIVER AUTHORIZATION (सिर्फ ड्राइवरों का डेटा लोड करने और रोकने के लिए)
// =========================================================================
export async function isDriver(req, res, next) {
    if (req.auth.role !== 'Driver') {
        return res.status(403).json({ message: "Access denied. Drivers only." });
    }
    
    try {
        const user = await User.findById(req.auth.id);
        if (!user) return res.status(404).json({ message: "Driver profile not found." });
        
        req.user = user; // कंट्रोलर के लिए यूजर डेटा अटैच किया
        return next();
    } catch (error) {
        return res.status(500).json({ message: "Server error inside driver auth." });
    }
}

// =========================================================================
// 3. 🏢 COMPANY AUTHORIZATION (सिर्फ कंपनियों का डेटा लोड करने और रोकने के लिए)
// =========================================================================
export async function isCompany(req, res, next) {
  
    if (req.auth.role !== 'Company') {
        return res.status(403).json({ message: "Access denied. Companies only." });
    }

    try {
        const company = await Company.findById(req.auth.id);
        
        if (!company) return res.status(404).json({ message: "Company profile not found." });
        
        req.company = company; // कंट्रोलर के लिए कंपनी डेटा अटैच किया
        return next();
    } catch (error) {
        return res.status(500).json({ message: "Server error inside company auth." });
    }
}