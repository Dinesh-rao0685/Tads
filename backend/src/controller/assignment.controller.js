import Campaign from "../model/campaign.model.js";
import Assignment from "../model/assignment.model.js";

// @desc    Driver applies/accepts a campaign from marketplace
// @route   POST /api/assignments/apply/:campaignId
export const applyToCampaign = async (req, res) => {
  try {
    const { campaignId } = req.params;
    const driverId = req.user._id; // 'isDriver' मिडलवेयर से आ रहा है

    // 🔥 चेक 1: क्या ड्राइवर का KYC वेरीफाइड है?
    if (!req.user.isKycVerified) {
      return res.status(403).json({ 
        message: "Access denied. Please complete your profile KYC approval before accepting jobs." 
      });
    }

    // कैंपेन की डिटेल्स निकालें
    const campaign = await Campaign.findById(campaignId);
    if (!campaign || campaign.status !== 'active') {
      return res.status(404).json({ message: "Campaign not found or is no longer active." });
    }

    // 🔥 चेक 2: क्या ड्राइवर की गाड़ी का टाइप कैंपेन की रिक्वायरमेंट से मैच करता है?
    if (req.user.vehicleType !== campaign.vehicleTypeRequired) {
      return res.status(400).json({ 
        message: `Vehicle mismatch! This ad is for ${campaign.vehicleTypeRequired}s, but you drive a ${req.user.vehicleType}.` 
      });
    }

    // 🔥 चेक 3: क्या पहले से अप्लाइड है?
    const alreadyApplied = await Assignment.findOne({ campaignId, driverId });
    if (alreadyApplied) {
      return res.status(400).json({ message: "You have already applied/accepted this campaign." });
    }
     

    // Backend Apply Route
await Campaign.findByIdAndUpdate(campaignId, {
  $addToSet: { applicants: req.user.id } // $addToSet डुप्लिकेट्स को रोकता है
});

    // सारे चेक पास होने पर असाइनमेंट क्रिएट करें
    const assignment = await Assignment.create({
      campaignId,
      driverId
    });

    const populatedAssignment = await Assignment.findById(assignment._id)
      .populate('driverId', 'name email phone vehicleType vehicleNumber')
      .populate('campaignId', 'title budget companyId vehicleTypeRequired');

    const io = req.app.get('io');
    if (io) {
      io.to(String(campaign.companyId)).emit('new_driver_application', {
        application: populatedAssignment || assignment,
      });
      io.to(String(driverId)).emit('driver_jobs_updated', {
        assignmentId: assignment._id,
        campaignId,
        status: assignment.status,
      });
    }

    return res.status(201).json({ 
      message: "Successfully applied for the campaign! Wait for admin/company approval.", 
      assignment,
      success:true 
    });

  } catch (error) {
    return res.status(500).json({ message: "Server error during assignment.", error: error.message });
  }
};



// @desc    Get all jobs accepted by the logged-in driver
// @route   GET /api/assignments/my-jobs
export const getDriverJobs = async (req, res) => {
  try {
    // req.user._id या req.auth.id जो भी आपका ऑथेंटिकेशन मिडलवेयर सेट करता हो
    const driverId = req.user?._id || req.auth?.id; 

    const jobs = await Assignment.find({ driverId })
      .populate({
        path: 'campaignId', 
        select: 'title description posterUrl budget targetArea companyId', 
        populate: {
          path: 'companyId', 
          select: 'companyName' 
        }
      });

    // 🎯 फ्रंटएंड ओवरव्यू के लिए डेटा को सही और विस्तृत तरीके से मैप करें
    const formattedData = jobs.map((job) => ({
      _id: job._id,
      status: job.status,                                           // 'applied', 'approved', 'running', etc.
      totalMilestonesPaid: job.totalMilestonesPaid || 0,            // पेआउट ट्रैक करने के लिए
      lastVerifiedAt: job.lastVerifiedAt,
      proofs: job.proofs || [],                                     // 👈 बेहद ज़रूरी: ओडोमीटर और किलोमीटर कैलकुलेशन के लिए
      date: new Date(job.createdAt).toLocaleString("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
}),
      
      // कैंपेन और कंपनी की डिटेल्स को सुरक्षित रूप से भेजें
      campaignDetails: {
        id: job.campaignId?._id || null,
        title: job.campaignId?.title || 'Unknown Campaign',          // 👈 बैनर पर नाम दिखाने के लिए
        description: job.campaignId?.description || '',
        budget: job.campaignId?.budget || 0,
        companyName: job.campaignId?.companyId?.companyName || 'N/A'
      }
    }));
      
    return res.status(200).json({
      success: true,
      formattedData // फ्रंटएंड इसी एरे को 'driverJobs' स्टेट में स्टोर करेगा
    });

  } catch (error) {
    console.error("Error in getDriverJobs:", error);
    return res.status(500).json({ 
      success: false, 
      message: "Server error fetching driver jobs.", 
      error: error.message 
    });
  }
};


// =========================================================================
// 🏢 1. GET CAMPAIGN APPLICATIONS (कंपनी देख सके कि किस-किस ड्राइवर ने अप्लाई किया है)
// =========================================================================
export const getCampaignApplications = async (req, res) => {
  try {
    // पहले वो सारे कैंपेन्स निकालो जो इस कंपनी के हैं
    const companyCampaigns = await Campaign.find({ companyId: req.company._id }).select('_id');
    const campaignIds = companyCampaigns.map(c => c._id);

    // अब उन कैंपेन्स पर आए हुए सभी असाइनमेंट्स/एप्लिकेशन्स ढूंढो
    const applications = await Assignment.find({ campaignId: { $in: campaignIds } })
      .populate('driverId', 'name email phone vehicleType vehicleNumber')
      .populate('campaignId', 'title budget')
      .sort({ createdAt: -1 });

    return res.status(200).json({applications,success:true});
  } catch (error) {
    return res.status(500).json({ message: "Server error fetching applications.", error: error.message });
  }
};

// =========================================================================
// 🏢 2. UPDATE APPLICATION STATUS (कंपनी ड्राइवर को Approve या Reject करे)
// =========================================================================
export const updateApplicationStatus = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { status } = req.body; // 'approved' या 'rejected' फ्रंटएंड से आएगा

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: "Invalid status. Choose 'approved' or 'rejected'." });
    }

    // असाइनमेंट ढूंढो और साथ में कैंपेन की डिटेल भी लोड करो
    const assignment = await Assignment.findById(assignmentId).populate('campaignId');
    if (!assignment) {
      return res.status(404).json({ message: "Assignment application not found." });
    }

    // 🔒 सिक्योरिटी चेक: क्या यह कैंपेन इसी कंपनी का है जो लॉग-इन है?
    if (assignment.campaignId.companyId.toString() !== req.company._id.toString()) {
      return res.status(403).json({ message: "Unauthorized. This campaign belongs to another company." });
    }

    // स्टेटस अपडेट करें
    assignment.status = status;
    await assignment.save();

    const io = req.app.get('io');
    if (io) {
      io.to(String(assignment.driverId)).emit('application_status_updated', {
        assignmentId: assignment._id,
        status,
        campaignTitle: assignment.campaignId?.title || 'Campaign',
      });
      io.to(String(assignment.driverId)).emit('driver_jobs_updated', {
        assignmentId: assignment._id,
        status,
      });
    }

    return res.status(200).json({ 
      message: `Driver application successfully ${status}!`, 
      assignment,
      success:true
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error updating status.", error: error.message });
  }
};

// =========================================================================
// 🛺 3. SUBMIT PROOF OF WORK (ड्राइवर गाड़ी पर बैनर की लाइव फोटो और लोकेशन भेजेगा)
// =========================================================================
export const submitProofOfWork = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { photoUrl, lat, lng } = req.body;

    if (!photoUrl || !lat || !lng) {
      return res.status(400).json({ message: "Photo URL and GPS coordinates (lat, lng) are required." });
    }

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: "Assignment not found." });
    }

    // 🔒 सिक्योरिटी चेक: क्या यह वही ड्राइवर है जिसे जॉब मिली थी?
    if (assignment.driverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized. This is not your assigned job." });
    }

    // 🔒 स्टेट चेक: क्या कंपनी ने इसे अप्रूव किया हुआ है?
    if (assignment.status !== 'approved' && assignment.status !== 'running') {
      return res.status(400).json({ message: "You cannot submit proof unless the application is approved." });
    }

    // proofs एरे में नया डेटा पुश करें
    assignment.proofs.push({
      photoUrl,
      coordinates: { lat: Number(lat), lng: Number(lng) }
    });

    // पहली बार प्रूफ अपलोड होते ही स्टेटस 'running' (विज्ञापन चालू है) हो जाएगा
    assignment.status = 'running';
    await assignment.save();

    return res.status(200).json({ 
      message: "Proof of Work submitted successfully! Campaign is now live & running.", 
      assignment 
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error submitting proof.", error: error.message });
  }
};



// 🛺 ड्राइवर हर हफ्ते नई फोटो भेजेगा
export const submitPeriodicProof = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { photoUrl, lat, lng } = req.body;

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment || assignment.driverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized or invalid assignment." });
    }

    // नई फोटो को एरे में पुश करें
    assignment.proofs.push({
      photoUrl,
      coordinates: { lat: Number(lat), lng: Number(lng) },
      isApproved: false // अभी कंपनी को अप्रूव करना बाकी है
    });

    // स्टेटस को वेरिफिकेशन मोड पर डालें
    assignment.status = 'running'; 
    await assignment.save();

    return res.status(200).json({ 
      message: "New weekly proof submitted successfully. Waiting for company verification.", 
      assignment 
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};



//fix amout transfer controller
export const approveMilestonePayout = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const { installmentAmount } = req.body; // कंपनी इस हफ्ते का ₹750 भेज रही है

    const assignment = await Assignment.findById(assignmentId).populate('campaignId');
    
    if (!assignment || assignment.campaignId.companyId.toString() !== req.company._id.toString()) {
      return res.status(403).json({ message: "Unauthorized. You don't own this campaign." });
    }

    // 🔒 एंटी-फ्रॉड चेक: आखिरी अपलोड की गई फोटो को ढूंढें
    const latestProof = assignment.proofs[assignment.proofs.length - 1];
    if (!latestProof || latestProof.isApproved === true) {
      return res.status(400).json({ message: "No new proof of work found to approve." });
    }

    // गणित (Split 20% Platform Fee & 80% Driver)
    const total = Number(installmentAmount);
    const platformFee = total * 0.20;
    const driverAmount = total - platformFee;

    // 1. ड्राइवर के वॉलेट में इस हफ्ते का हिस्सा डालें
    await User.findByIdAndUpdate(assignment.driverId, {
      $inc: { walletBalance: driverAmount }
    });

    // 2. कंपनी के टोटल बजट में से इस हफ्ते का पैसा काटें
    await Campaign.findByIdAndUpdate(assignment.campaignId._id, {
      $inc: { budget: -total }
    });

    // 3. इस विशिष्ट प्रूफ को 'Approved' मार्क करें और टाइमस्टैम्प अपडेट करें
    latestProof.isApproved = true;
    assignment.lastVerifiedAt = Date.now();
    assignment.totalMilestonesPaid += 1;
    await assignment.save();

    // 4. ट्रांजैक्शन हिस्ट्री बनाएं
    await Transaction.create({
      driverId: assignment.driverId,
      campaignId: assignment.campaignId._id,
      assignmentId: assignment._id,
      amount: total,
      driverAmount: driverAmount,
      platformFee: platformFee,
      description: `Milestone #${assignment.totalMilestonesPaid} approved. Poster verified.`
    });

    return res.status(200).json({
      success: true,
      message: `Milestone #${assignment.totalMilestonesPaid} payment released successfully!`,
      data: { driverReceived: driverAmount, platformProfit: platformFee }
    });

  } catch (error) {
    return res.status(500).json({ message: "Payout failed", error: error.message });
  }
};
