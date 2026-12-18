import Campaign from "../model/campaign.model.js";

// =========================================================================
//  1. CREATE CAMPAIGN (सारे सुरक्षा चेक्स के साथ)
// =========================================================================
export const createCampaign = async (req, res) => {
  try {
    const { title, description, posterUrl,duration, budget, vehicleTypeRequired, targetArea } = req.body;

    //  चेक 1: कोई भी फील्ड खाली नहीं होनी चाहिए (Missing Fields Check)
    if (!title || !description || !posterUrl || !duration || !budget || !vehicleTypeRequired || !targetArea) {
      return res.status(400).json({ message: "All fields are required to create a campaign." });
    }

    //  चेक 2: बजट सही होना चाहिए (Budget Integrity Check)
    const numericBudget = Number(budget);
    if (isNaN(numericBudget) || numericBudget <= 0) {
      return res.status(400).json({ message: "Budget must be a valid positive number." });
    }

    //  चेक 3: गाड़ी का टाइप हमारे एलाउड लिस्ट में से ही होना चाहिए (Enum Validation)
    const allowedVehicles = ['auto', 'cab', 'bus', 'truck'];
    const formattedVehicleType = vehicleTypeRequired.toLowerCase().trim();
    
    if (!allowedVehicles.includes(formattedVehicleType)) {
      return res.status(400).json({ 
        message: `Invalid vehicle type. Allowed types are: ${allowedVehicles.join(', ')}` 
      });
    }

    // 🔥 चेक 4: बिज़नेस लॉजिक चेक (Company KYC Verification Check)
    // यह डेटा सीधे हमारे 'isCompany' मिडलवेयर से आ रहा है
    if (!req.company.isKycVerified) {
      return res.status(403).json({ 
        message: "Your company KYC is pending. You cannot launch campaigns until verified by the admin." 
      });
    }

    // अगर सारे चेक पास हो जाते हैं, तब डेटाबेस में एंट्री होगी
    const campaign = await Campaign.create({
      companyId: req.company._id, // मिडलवेयर से मिली कंपनी ID
      title: title.trim(),
      description: description.trim(),
      posterUrl,
      budget: numericBudget,
      duration:duration,
      vehicleTypeRequired: formattedVehicleType,
      targetArea: targetArea.trim()
    });

    const populatedCampaign = await Campaign.findById(campaign._id)
      .populate('companyId', 'companyName email phone');

    const io = req.app.get('io');
    if (io) {
      io.to('role:Driver').emit('new_campaign_created', {
        campaign: populatedCampaign || campaign,
      });
      io.to(String(req.company._id)).emit('company_campaign_created', {
        campaign: populatedCampaign || campaign,
      });
    }

    return res.status(201).json({ 
      message: "Campaign created successfully!", 
      campaign: populatedCampaign || campaign,
      success:true
    });

  } catch (error) {
    console.log(error)
    return res.status(500).json({ 
      
      message: "Server error while creating campaign.", 
      error: error.message 
    });
  }
};

// =========================================================================
//  2. GET COMPANY'S OWN CAMPAIGNS (कंपनी अपने बनाए कैंपेन्स देख सके)
// =========================================================================
export const getCompanyCampaigns = async (req, res) => {
  try {
    // सिर्फ उसी कंपनी के कैंपेन्स ढूँढो जो लॉगिन है
    const campaigns = await Campaign.find({ companyId: req.company._id });
  
    return res.status(200).json({campaigns,success:true});
  } catch (error) {
    return res.status(500).json({ message: "Server error fetching campaigns.", error: error.message });
  }
};

// =========================================================================
// 3. GET ALL ACTIVE CAMPAIGNS (मार्केटप्लेस - ड्राइवरों को दिखने के लिए)
// =========================================================================
export const getAllActiveCampaigns = async (req, res) => {
  try {
    // सिर्फ वो कैंपेन्स जो 'active' हैं और साथ में कंपनी का नाम भी लोड करो (populate)
    const campaigns = await Campaign.find({ status: 'active' })
      .populate('companyId', 'companyName email phone')
      .sort({ createdAt: -1 }); // न्यूएस्ट पहले

    return res.status(200).json({campaigns,success:true});
  } catch (error) {
    return res.status(500).json({ message: "Server error fetching marketplace campaigns.", error: error.message });
  }
};

// =========================================================================
// 4. GET TOP SPENDING COMPANIES (Ranked descending by total ad spend)
// =========================================================================
export const getTopSpendingCompanies = async (req, res) => {
  try {
    const topCompanies = await Campaign.aggregate([
      {
        $group: {
          _id: "$companyId",
          totalSpent: { $sum: "$budget" },
          activeSpend: {
            $sum: { $cond: [{ $eq: ["$status", "active"] }, "$budget", 0] },
          },
          campaignCount: { $sum: 1 },
          activeCampaignCount: {
            $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] },
          },
          vehicleTypes: { $addToSet: "$vehicleTypeRequired" },
          targetAreas: { $addToSet: "$targetArea" },
          latestCampaignAt: { $max: "$createdAt" },
          campaigns: {
            $push: {
              _id: "$_id",
              title: "$title",
              duration: "$duration",
              vehicleTypeRequired: "$vehicleTypeRequired",
              targetArea: "$targetArea",
              status: "$status",
              applicants: "$applicants",
              createdAt: "$createdAt",
            },
          },
        },
      },
      {
        $lookup: {
          from: "companies",
          localField: "_id",
          foreignField: "_id",
          as: "company",
        },
      },
      { $unwind: "$company" },
      {
        $sort: {
          totalSpent: -1,
          activeCampaignCount: -1,
          latestCampaignAt: -1,
        },
      },
      {
        $project: {
          _id: 0,
          companyId: "$_id",
          companyName: "$company.companyName",
          businessType: "$company.businessType",
          isKycVerified: "$company.isKycVerified",
          campaignCount: 1,
          activeCampaignCount: 1,
          vehicleTypes: 1,
          targetAreas: 1,
          latestCampaignAt: 1,
          campaigns: {
            $filter: {
              input: "$campaigns",
              as: "camp",
              cond: { $eq: ["$$camp.status", "active"] },
            },
          },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      topCompanies,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error fetching top spending companies.",
      error: error.message,
    });
  }
};