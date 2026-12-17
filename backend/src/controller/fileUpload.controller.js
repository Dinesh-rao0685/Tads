import Assignment from "../model/assignment.model.js";

export const PROOF_LOCKOUT_MS = 7 * 24 * 60 * 60 * 1000;

const findActiveDriverAssignment = (driverId) =>
  Assignment.findOne({
    driverId,
    status: { $in: ["approved", "running"] },
  })
    .sort({ updatedAt: -1 })
    .populate("driverId", "name fullname email")
    .populate("campaignId", "title companyId");

const formatProofHistory = (proofs = []) =>
  [...proofs]
    .reverse()
    .slice(0, 6)
    .map((proof) => ({
      id: proof._id,
      odometerValue: proof.odometerValue,
      status: proof.status,
      submittedAt: proof.submittedAt,
      reviewedAt: proof.reviewedAt,
      rejectionReason: proof.rejectionReason || "",
      vehicleImage: proof.vehicleImage,
      odometerImage: proof.odometerImage,
    }));

const getLockInfo = (latestProof) => {
  if (!latestProof || latestProof.status !== "approved") {
    return { isLocked: false, lockExpiresAt: null };
  }
  const reviewedMs = new Date(
    latestProof.reviewedAt || latestProof.submittedAt || Date.now(),
  ).getTime();
  const expiryMs = reviewedMs + PROOF_LOCKOUT_MS;
  return {
    isLocked: Date.now() < expiryMs,
    lockExpiresAt: new Date(expiryMs).toISOString(),
    reviewedMs,
  };
};

export const uploadFile = async (req, res) => {
  try {
    const driverId = req.auth?.id || req.user?._id;
    const { odometerValue, latitude, longitude } = req.body;

    if (!odometerValue || latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        success: false,
        message: "Odometer reading and Live Location are required!",
      });
    }

    const numericOdometer = Number(odometerValue);
    const numericLat = Number(latitude);
    const numericLng = Number(longitude);
    if (
      !Number.isFinite(numericOdometer) ||
      numericOdometer < 0 ||
      !Number.isFinite(numericLat) ||
      !Number.isFinite(numericLng)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid odometer reading and GPS coordinates are required.",
      });
    }

    if (!req.files || !req.files.vehicleImage || !req.files.odometerImage) {
      return res.status(400).json({
        success: false,
        message: "Both vehicle and odometer images are required!",
      });
    }

    const assignment = await findActiveDriverAssignment(driverId);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "No active approved wrap assignment found for this driver.",
      });
    }

    const proofs = Array.isArray(assignment.proofs) ? assignment.proofs : [];
    const latestProof = proofs[proofs.length - 1];

    if (latestProof?.status === "pending") {
      return res.status(400).json({
        success: false,
        message: "Your previous proof is currently pending company review.",
      });
    }

    const { isLocked, lockExpiresAt } = getLockInfo(latestProof);
    if (isLocked) {
      return res.status(429).json({
        success: false,
        isLocked: true,
        lockExpiresAt,
        reviewedAt: latestProof.reviewedAt,
        message:
          "Proof section is locked for 7 days after company approval.",
      });
    }

    const vehicleImageUrl = req.files.vehicleImage[0].path;
    const odometerImageUrl = req.files.odometerImage[0].path;

    assignment.proofs.push({
      odometerValue: numericOdometer,
      vehicleImage: vehicleImageUrl,
      odometerImage: odometerImageUrl,
      latitude: numericLat,
      longitude: numericLng,
      status: "pending",
      submittedAt: new Date(),
      reviewedAt: null,
    });

    if (assignment.status === "approved") {
      assignment.status = "running";
    }

    await assignment.save();

    const latestSubmitted = assignment.proofs[assignment.proofs.length - 1];

    const newProofData = {
      assignmentId: assignment._id,
      proofId: latestSubmitted._id,
      driverName:
        assignment.driverId?.name ||
        (assignment.driverId?.fullname
          ? `${assignment.driverId.fullname.firstname} ${assignment.driverId.fullname.lastname}`
          : "Driver Partner"),
      campaignTitle: assignment.campaignId?.title || "Active Campaign",
      submittedAt: latestSubmitted.submittedAt,
      odometerValue: latestSubmitted.odometerValue,
      latitude: latestSubmitted.latitude,
      longitude: latestSubmitted.longitude,
      vehicleImage: latestSubmitted.vehicleImage,
      odometerImage: latestSubmitted.odometerImage,
    };

    const io = req.app.get("io");
    if (io) {
      const targetCompanyId = assignment.campaignId?.companyId
        ? String(assignment.campaignId.companyId)
        : null;
      if (targetCompanyId) {
        io.to(targetCompanyId).emit("new_proof_submitted", newProofData);
      } else {
        io.to("role:Company").emit("new_proof_submitted", newProofData);
      }
      io.to(String(driverId)).emit("driver_jobs_updated", {
        assignmentId: assignment._id,
      });
    }

    return res.status(200).json({
      success: true,
      verificationStatus: "pending",
      submittedAt: latestSubmitted.submittedAt,
      lastOdometerValue: latestSubmitted.odometerValue,
      proofHistory: formatProofHistory(assignment.proofs),
      message: "Proof logs with geo-location submitted for review!",
      data: assignment,
    });
  } catch (error) {
    console.error("Verification Submission Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error during verification",
      error: error.message,
    });
  }
};

export const getCurrentStatus = async (req, res) => {
  try {
    const driverId = req.auth?.id || req.user?._id;
    const assignment = await findActiveDriverAssignment(driverId);

    if (!assignment) {
      return res.status(200).json({
        success: true,
        hasActiveAssignment: false,
        isLocked: false,
        verificationStatus: "not_submitted",
        proofHistory: [],
      });
    }

    const proofs = Array.isArray(assignment.proofs) ? assignment.proofs : [];
    const campaignTitle = assignment.campaignId?.title || "Active Campaign";
    const proofHistory = formatProofHistory(proofs);

    if (proofs.length === 0) {
      return res.status(200).json({
        success: true,
        hasActiveAssignment: true,
        isLocked: false,
        campaignTitle,
        verificationStatus: "not_submitted",
        proofHistory,
      });
    }

    const latestProof = proofs[proofs.length - 1];
    const { isLocked, lockExpiresAt } = getLockInfo(latestProof);

    if (latestProof.status === "approved" && !isLocked) {
      return res.status(200).json({
        success: true,
        hasActiveAssignment: true,
        isLocked: false,
        campaignTitle,
        verificationStatus: "not_submitted",
        lastOdometerValue: latestProof.odometerValue,
        lastApprovedAt: latestProof.reviewedAt,
        proofHistory,
      });
    }

    return res.status(200).json({
      success: true,
      hasActiveAssignment: true,
      isLocked,
      lockExpiresAt: isLocked ? lockExpiresAt : null,
      campaignTitle,
      verificationStatus: latestProof.status,
      lastOdometerValue: latestProof.odometerValue,
      submittedAt: latestProof.submittedAt,
      rejectionReason:
        latestProof.status === "rejected" ? latestProof.rejectionReason : null,
      reviewedAt: latestProof.reviewedAt,
      proofHistory,
    });
  } catch (error) {
    console.error("Error fetching status:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching status",
    });
  }
};
