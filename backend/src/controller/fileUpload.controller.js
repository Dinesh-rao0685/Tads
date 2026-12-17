import Assignment from "../model/assignment.model.js";

export const uploadFile = async (req, res) => {
  try {
    // 1. req.body से ओडोमीटर और लोकेशन की वैल्यूज निकालें
    const { odometerValue, latitude, longitude } = req.body; 

    // 2. वैलिडेशन्स
    if (!odometerValue || !latitude || !longitude) {
      return res.status(400).json({ 
        success: false, 
        message: "Odometer reading and Live Location are required!" 
      });
    }
    if (!req.files || !req.files.vehicleImage || !req.files.odometerImage) {
      return res.status(400).json({ success: false, message: "Both images are required!" });
    }

    // 3. Cloudinary से पाथ्स निकालें
    const vehicleImageUrl = req.files.vehicleImage[0].path;
    const odometerImageUrl = req.files.odometerImage[0].path;

    // 4. 🎯 डेटाबेस अपडेट: proofs एरे में डेटा पुश करना
    // साथ ही .populate() का उपयोग कर रहे हैं ताकि ड्राइवर और कैंपेन का डेटा सॉकेट को भेजा जा सके
    const updatedAssignment = await Assignment.findOneAndUpdate(
      { driverId: req.auth.id, status: { $in: ['approved', 'running'] } }, 
      {
        $push: {
          proofs: {
            odometerValue: Number(odometerValue),
            vehicleImage: vehicleImageUrl,
            odometerImage: odometerImageUrl,
            latitude: Number(latitude),   
            longitude: Number(longitude), 
            status: 'pending',            
            submittedAt: new Date()
          }
        }
      },
      { new: true }
    ).populate('driverId').populate('campaignId'); // 👈 इन दोनों को पॉप्युलेट करें (अगर आपके स्कीमा में ये Refs हैं)

    if (!updatedAssignment) {
      return res.status(404).json({ 
        success: false, 
        message: "No active assignment found for this driver." 
      });
    }

    // 5. ✨ सॉकेट के लिए 'newProofData' ऑब्जेक्ट तैयार करना
    // { new: true } की वजह से आखिरी एलिमेंट वही होगा जो अभी पुश हुआ है
    const latestProof = updatedAssignment.proofs[updatedAssignment.proofs.length - 1];

    const newProofData = {
      assignmentId: updatedAssignment._id,
      proofId: latestProof._id,
      driverName:
        updatedAssignment.driverId?.name ||
        (updatedAssignment.driverId?.fullname
          ? `${updatedAssignment.driverId.fullname.firstname} ${updatedAssignment.driverId.fullname.lastname}`
          : "Driver Partner"),
      campaignTitle: updatedAssignment.campaignId?.title || "Active Campaign",
      submittedAt: latestProof.submittedAt,
      odometerValue: latestProof.odometerValue,
      latitude: latestProof.latitude,
      longitude: latestProof.longitude,
      vehicleImage: latestProof.vehicleImage,
      odometerImage: latestProof.odometerImage,
    };

    // 6. 📡 Real-time Socket.io Trigger
    const io = req.app.get('io');
    if (io) {
      const targetCompanyId = updatedAssignment.campaignId?.companyId
        ? String(updatedAssignment.campaignId.companyId)
        : null;
      if (targetCompanyId) {
        io.to(targetCompanyId).emit('new_proof_submitted', newProofData);
      } else {
        io.to('role:Company').emit('new_proof_submitted', newProofData);
      }
      io.to(String(req.auth.id)).emit('driver_jobs_updated', {
        assignmentId: updatedAssignment._id,
      });
      console.log(`📢 Real-time event emitted for Assignment: ${updatedAssignment._id}`);
    }

    return res.status(200).json({
      success: true,
      message: "Proof logs with geo-location submitted for review! 🚀",
      data: updatedAssignment
    });

  } catch (error) {
    console.error("Verification Submission Error:", error); 
    return res.status(500).json({ 
      success: false, 
      message: "Internal Server Error during verification", 
      error: error.message 
    });
  }
};



export const getCurrentStatus = async (req, res) => {
  try {
    const assignment = await Assignment.findOne({ driverId: req.auth.id, status: { $in: ['approved', 'running'] } });
    
    if (!assignment || !assignment.proofs || assignment.proofs.length === 0) {
      return res.status(200).json({ success: true, verificationStatus: 'not_submitted' });
    }

    const latestProof = assignment.proofs[assignment.proofs.length - 1];
    
    // ⏱️ टाइम लॉजिक: 7 दिन का लॉकआउट समय
    const lockoutTimeMs = 7 * 24 * 60 * 60 * 1000; 
    const timePassed = Date.now() - new Date(latestProof.reviewedAt).getTime();

    // 🎯 अगर प्रूफ अप्रूव्ड है लेकिन 7 दिन से ज्यादा हो गए हैं, तो स्टेटस को दोबारा 'not_submitted' भेजें
    if (latestProof.status === 'approved' && timePassed >= lockoutTimeMs) {
      return res.status(200).json({ 
        success: true, 
        verificationStatus: 'not_submitted' 
      });
    }

    // वरना जो करंट स्टेटस है वही भेजो (साथ में reviewedAt तारीख भी भेज रहे हैं)
    return res.status(200).json({
      success: true,
      verificationStatus: latestProof.status, 
      lastOdometerValue: latestProof.odometerValue,
      rejectionReason: latestProof.status === 'rejected' ? latestProof.rejectionReason : null,
      reviewedAt: latestProof.reviewedAt // 👈 FIX: फ्रंटएंड टाइमर के लिए इसे भेजना ज़रूरी है
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: "Error fetching status" });
  }
};
