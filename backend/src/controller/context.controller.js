import Company from "../model/company.model.js";
import Driver from "../model/user.model.js";

export const getMe = async (req, res) => {
  try {
    let userData = null;

    // 🎯 टोकन से मिले रोल के हिसाब से सही टेबल/कलेक्शन में ढूंढें
    if (req.user.role === 'company') {
      userData = await Company.findById(req.user.id).select('-password'); // पासवर्ड छोड़कर बाकी डेटा
    } else if (req.user.role === 'driver') {
      userData = await Driver.findById(req.user.id).select('-password');
    }

    if (!userData) {
      return res.status(404).json({ message: 'यूजर नहीं मिला!' });
    }

    // फ्रंटएंड को डेटा और रोल दोनों भेजें
    res.status(200).json({
      user: userData,
      role: req.user.role
    });
  } catch (error) {
    res.status(500).json({ message: 'सर्वर एरर', error: error.message });
  }
};
