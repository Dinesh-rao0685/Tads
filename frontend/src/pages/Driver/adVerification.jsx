import React, { useState, useEffect, useContext, useCallback, useRef } from "react";
import toast from "react-hot-toast";
import { gsap } from "gsap";
import {
  Camera,
  Gauge,
  AlertCircle,
  CheckCircle2,
  Clock,
  Upload,
  MapPin,
  ShieldCheck,
  Info,
  X,
  RefreshCw,
  Lock,
  Calendar,
  ArrowRight,
  Megaphone,
} from "lucide-react";
import API from "../../api/axios";
import { AppContext } from "../../context/appContext";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const STATUS_STYLES = {
  not_submitted: {
    label: "Submission Due",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    iconBox: "bg-blue-50 text-blue-700",
  },
  pending: {
    label: "Review Pending",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    iconBox: "bg-blue-50 text-blue-700",
  },
  rejected: {
    label: "Proof Rejected",
    badge: "bg-red-50 text-red-700 border-red-200",
    iconBox: "bg-red-50 text-red-600",
  },
  approved: {
    label: "Verified • 7-Day Lock",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    iconBox: "bg-emerald-50 text-emerald-600",
  },
};

const formatDateTime = (val) => {
  if (!val) return "—";
  return new Date(val).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const AdVerification = ({ onNavigateTab }) => {
  const [loading, setLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);
  const [hasActiveAssignment, setHasActiveAssignment] = useState(true);
  const [campaignTitle, setCampaignTitle] = useState("");
  const [odometerValue, setOdometerValue] = useState("");
  const [lastOdometerValue, setLastOdometerValue] = useState(null);
  const [verificationStatus, setVerificationStatus] = useState("not_submitted");
  const [rejectionReason, setRejectionReason] = useState("");
  const [submittedAt, setSubmittedAt] = useState(null);
  const [reviewedAt, setReviewedAt] = useState(null);
  const [lockExpiresAt, setLockExpiresAt] = useState(null);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [timeLeftStr, setTimeLeftStr] = useState("");
  const [proofHistory, setProofHistory] = useState([]);

  const [vehicleImage, setVehicleImage] = useState(null);
  const [odometerImage, setOdometerImage] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const { user, socket } = useContext(AppContext);

  const containerRef = useRef(null);

  const vehiclePreviewUrl = React.useMemo(
    () => (vehicleImage ? URL.createObjectURL(vehicleImage) : null),
    [vehicleImage],
  );
  const odometerPreviewUrl = React.useMemo(
    () => (odometerImage ? URL.createObjectURL(odometerImage) : null),
    [odometerImage],
  );

  useEffect(() => {
    return () => {
      if (vehiclePreviewUrl) URL.revokeObjectURL(vehiclePreviewUrl);
    };
  }, [vehiclePreviewUrl]);

  useEffect(() => {
    return () => {
      if (odometerPreviewUrl) URL.revokeObjectURL(odometerPreviewUrl);
    };
  }, [odometerPreviewUrl]);

  const fetchLiveStatus = useCallback(
    async (isManual = false) => {
      if (!user?._id) return;
      try {
        if (isManual) setRefreshing(true);
        const response = await API.get("/auth/fileUpload/current-status");
        if (response.data.success) {
          setHasActiveAssignment(response.data.hasActiveAssignment !== false);
          setCampaignTitle(response.data.campaignTitle || "");
          setVerificationStatus(response.data.verificationStatus || "not_submitted");
          setRejectionReason(response.data.rejectionReason || "");
          setSubmittedAt(response.data.submittedAt || null);
          setReviewedAt(response.data.reviewedAt || null);
          setLockExpiresAt(response.data.lockExpiresAt || null);
          setLastOdometerValue(
            response.data.lastOdometerValue !== undefined
              ? response.data.lastOdometerValue
              : null,
          );
          setProofHistory(
            Array.isArray(response.data.proofHistory)
              ? response.data.proofHistory
              : [],
          );
        }
      } catch (error) {
        console.error("Error fetching initial status:", error);
      } finally {
        setStatusLoading(false);
        setRefreshing(false);
      }
    },
    [user?._id],
  );

  useEffect(() => {
    if (user?._id) {
      fetchLiveStatus();
    } else {
      setStatusLoading(false);
    }
  }, [user?._id, fetchLiveStatus]);

  useEffect(() => {
    if (statusLoading || !containerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        containerRef.current.children,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.07, ease: "power3.out" },
      );
    });
    return () => ctx.revert();
  }, [statusLoading]);

  useEffect(() => {
    if (!socket || !user?._id) return;

    const handleProofStatus = (data) => {
      const updatedStatus = data.verificationStatus || data.status;
      setVerificationStatus(updatedStatus);

      if (updatedStatus === "rejected") {
        setRejectionReason(
          data.rejectionReason ||
            "The submitted images did not meet our guidelines.",
        );
        setReviewedAt(data.reviewedAt || null);
        setLockExpiresAt(null);
      } else if (updatedStatus === "approved") {
        const revIso = data.reviewedAt || new Date().toISOString();
        setRejectionReason("");
        setReviewedAt(revIso);
        setLockExpiresAt(
          data.lockExpiresAt ||
            new Date(new Date(revIso).getTime() + SEVEN_DAYS_MS).toISOString(),
        );
      }

      fetchLiveStatus(true);
    };

    const handleJobsUpdated = () => {
      fetchLiveStatus(true);
    };

    socket.on("proof_status_updated", handleProofStatus);
    socket.on("driver_jobs_updated", handleJobsUpdated);
    return () => {
      socket.off("proof_status_updated", handleProofStatus);
      socket.off("driver_jobs_updated", handleJobsUpdated);
    };
  }, [socket, user?._id, fetchLiveStatus]);

  const effectiveUnlockMs = React.useMemo(() => {
    if (lockExpiresAt) return new Date(lockExpiresAt).getTime();
    if (reviewedAt) return new Date(reviewedAt).getTime() + SEVEN_DAYS_MS;
    return null;
  }, [lockExpiresAt, reviewedAt]);

  useEffect(() => {
    if (verificationStatus !== "approved" || !effectiveUnlockMs) {
      setTimeLeftStr("");
      return;
    }

    const calculateTimeLeft = () => {
      const difference = effectiveUnlockMs - Date.now();

      if (difference <= 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        setTimeLeftStr("Unlocking...");
        fetchLiveStatus();
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setCountdown({ days, hours, minutes, seconds });
      setTimeLeftStr(`${days}d ${hours}h ${minutes}m ${seconds}s`);
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [verificationStatus, effectiveUnlockMs, fetchLiveStatus]);

  const handleUploadProof = async (e) => {
    e.preventDefault();

    if (!vehicleImage || !odometerImage) {
      toast.error("Please upload both required photos!");
      return;
    }
    if (!odometerValue) {
      toast.error("Please enter current odometer reading!");
      return;
    }

    setLoading(true);

    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const formData = new FormData();
          formData.append("odometerValue", odometerValue);
          formData.append("vehicleImage", vehicleImage);
          formData.append("odometerImage", odometerImage);
          formData.append("latitude", latitude);
          formData.append("longitude", longitude);

          const response = await API.post("/auth/fileUpload/upload", formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });

          if (response.data.success) {
            toast.success("Inspection proof submitted for review!");
            setVerificationStatus("pending");
            setRejectionReason("");
            setSubmittedAt(response.data.submittedAt || new Date().toISOString());
            setLastOdometerValue(
              response.data.lastOdometerValue ?? Number(odometerValue),
            );
            if (Array.isArray(response.data.proofHistory)) {
              setProofHistory(response.data.proofHistory);
            }
            setVehicleImage(null);
            setOdometerImage(null);
            setOdometerValue("");
          }
        } catch (error) {
          console.error("Upload Error:", error);
          const respData = error.response?.data;
          if (respData?.isLocked) {
            setVerificationStatus("approved");
            setLockExpiresAt(respData.lockExpiresAt || null);
            setReviewedAt(respData.reviewedAt || null);
          }
          toast.error(respData?.message || "Failed to submit proof.");
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        setLoading(false);
        console.error("Location Error:", error);
        toast.error("Please enable Location services to upload proof!");
      },
    );
  };

  const isLockedSevenDays = verificationStatus === "approved";
  const isPendingReview = verificationStatus === "pending";
  const isFormDisabled =
    !hasActiveAssignment || statusLoading || loading || isPendingReview || isLockedSevenDays;

  const statusMeta =
    !hasActiveAssignment
      ? {
          label: "No Active Wrap",
          badge: "bg-slate-100 text-slate-600 border-slate-200",
          iconBox: "bg-slate-100 text-slate-600",
        }
      : STATUS_STYLES[verificationStatus] || STATUS_STYLES.not_submitted;

  if (statusLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col items-center justify-center py-24 space-y-3">
        <div className="w-8 h-8 border-4 border-blue-700 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs sm:text-sm font-medium text-slate-500">
          Loading verification details...
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="space-y-4 sm:space-y-6">
      {/* Status Summary Card */}
      <section className="bg-white border border-slate-200/80 p-4 sm:p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start justify-between gap-3 min-w-0 flex-1">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${statusMeta.iconBox}`}
            >
              {isLockedSevenDays ? (
                <Lock className="w-5 h-5" strokeWidth={2} />
              ) : (
                <ShieldCheck className="w-5 h-5" strokeWidth={2} />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-xl font-bold text-slate-900 tracking-tight">
                  Wrap Verification
                </h2>
                {campaignTitle && (
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold truncate max-w-[200px]">
                    {campaignTitle}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Weekly photo and odometer logs keep your campaign payouts active.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchLiveStatus(true)}
            disabled={refreshing}
            aria-label="Refresh verification status"
            className="sm:hidden p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-700 border border-slate-200 transition-colors shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isLockedSevenDays && timeLeftStr && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-full">
              <Clock className="w-3.5 h-3.5 text-blue-700 shrink-0" />
              <span>Unlocks in {timeLeftStr}</span>
            </span>
          )}
          <span
            className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border ${statusMeta.badge}`}
          >
            {statusMeta.label}
          </span>
          <button
            type="button"
            onClick={() => fetchLiveStatus(true)}
            disabled={refreshing}
            aria-label="Refresh verification status"
            className="hidden sm:inline-flex p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-700 border border-slate-200 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      </section>

      {/* Rejection Alert */}
      {hasActiveAssignment && verificationStatus === "rejected" && (
        <section className="bg-red-50 border border-red-200 rounded-2xl p-4 sm:p-5 text-xs sm:text-sm text-red-700 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="space-y-1 min-w-0">
            <p className="font-bold text-red-800">Previous Proof Rejected</p>
            <p className="text-red-700 leading-relaxed">
              {rejectionReason ||
                "The submitted images did not meet verification guidelines. Please upload clearer photos below."}
            </p>
          </div>
        </section>
      )}

      {/* Main Responsive Grid: Proof Section (8 cols) + Guidelines (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <section className="lg:col-span-8 h-full bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between">
          {!hasActiveAssignment ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center">
                <Megaphone className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <h3 className="text-lg font-bold text-slate-900">
                  No Approved Campaign Wrap Yet
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Apply for a campaign in the marketplace and get approved by the company before uploading your weekly proof logs.
                </p>
              </div>
              {onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab("campaigns")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm transition-all active:scale-95"
                >
                  <span>Browse Campaigns</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : isLockedSevenDays ? (
            <div className="flex-1 flex flex-col justify-between space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approved by Company
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                      Proof Section Locked for 7 Days
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      Your latest wrap and odometer proof has been verified. Upload controls are locked until your next weekly verification window opens.
                    </p>
                  </div>
                </div>
              </div>

              {/* Live 7-Day Countdown Grid */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-blue-700" />
                    Next Submission Window Unlocks In
                  </span>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                    7-Day Lock Active
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
                  {[
                    { label: "Days", value: countdown.days },
                    { label: "Hours", value: countdown.hours },
                    { label: "Minutes", value: countdown.minutes },
                    { label: "Seconds", value: countdown.seconds },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="bg-white border border-slate-200/80 rounded-xl py-3 px-2 text-center shadow-sm"
                    >
                      <p className="text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
                        {String(unit.value).padStart(2, "0")}
                      </p>
                      <p className="text-[11px] sm:text-xs font-medium text-slate-500 mt-0.5">
                        {unit.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verified Details Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-700" />
                    Approved On
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 mt-1">
                    {formatDateTime(reviewedAt)}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-600" />
                    Unlocks On
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 mt-1">
                    {formatDateTime(effectiveUnlockMs)}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                    <Gauge className="w-3.5 h-3.5 text-blue-700" />
                    Verified Odometer
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 mt-1">
                    {lastOdometerValue !== null
                      ? `${Number(lastOdometerValue).toLocaleString("en-IN")} km`
                      : "Recorded"}
                  </p>
                </div>
              </div>
            </div>
          ) : isPendingReview ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 space-y-5">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  Inspection Submitted &amp; Under Review
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  The company is reviewing your vehicle wrap and odometer photos. Once approved, this section locks automatically for 7 days.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md text-left">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-medium text-slate-500">Submitted At</p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 mt-0.5">
                    {formatDateTime(submittedAt)}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-medium text-slate-500">Odometer Logged</p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 mt-0.5">
                    {lastOdometerValue !== null
                      ? `${Number(lastOdometerValue).toLocaleString("en-IN")} km`
                      : "Submitted"}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-5">
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Submit Inspection Proof
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Upload clear photos of your vehicle wrap and dashboard odometer.
                </p>
              </div>

              <form
                onSubmit={handleUploadProof}
                className="flex-1 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    {[
                      {
                        id: "vehicle",
                        file: vehicleImage,
                        preview: vehiclePreviewUrl,
                        onSelect: setVehicleImage,
                        onClear: () => setVehicleImage(null),
                        emptyTitle: "Vehicle Side Photo",
                        emptyHint: "Tap to upload wrap image",
                        Icon: Camera,
                      },
                      {
                        id: "odometer",
                        file: odometerImage,
                        preview: odometerPreviewUrl,
                        onSelect: setOdometerImage,
                        onClear: () => setOdometerImage(null),
                        emptyTitle: "Odometer Meter Photo",
                        emptyHint: "Tap to upload meter reading",
                        Icon: Gauge,
                      },
                    ].map((slot) => {
                      const SlotIcon = slot.Icon;
                      return (
                        <div
                          key={slot.id}
                          className={`relative min-h-[164px] border-2 border-dashed rounded-2xl p-4 flex flex-col items-center justify-center text-center bg-slate-50 transition-all overflow-hidden ${
                            isFormDisabled
                              ? "border-slate-200 opacity-60 cursor-not-allowed"
                              : slot.file
                                ? "border-emerald-300 bg-emerald-50/40"
                                : "border-slate-200 hover:border-blue-500 hover:bg-blue-50/30 cursor-pointer"
                          }`}
                        >
                          {slot.file && !isFormDisabled && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                slot.onClear();
                              }}
                              aria-label={`Remove ${slot.emptyTitle}`}
                              className="absolute top-2.5 right-2.5 z-20 p-1.5 rounded-lg bg-white/95 border border-slate-200 text-slate-500 hover:text-slate-800 shadow-sm"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {slot.preview ? (
                            <img
                              src={slot.preview}
                              alt={slot.emptyTitle}
                              className="w-20 h-14 object-cover rounded-xl border border-emerald-200 shadow-sm"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-blue-50 text-blue-700">
                              <SlotIcon className="w-5 h-5" strokeWidth={2} />
                            </div>
                          )}

                          <p className="text-xs sm:text-sm font-bold mt-3 text-slate-900 max-w-full px-2 truncate">
                            {slot.file ? slot.file.name : slot.emptyTitle}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {slot.file
                              ? `${(slot.file.size / 1024).toFixed(0)} KB selected`
                              : slot.emptyHint}
                          </p>

                          <input
                            type="file"
                            accept="image/*"
                            disabled={isFormDisabled}
                            onChange={(e) =>
                              slot.onSelect(e.target.files?.[0] || null)
                            }
                            className={`absolute inset-0 z-10 opacity-0 ${
                              isFormDisabled ? "cursor-not-allowed" : "cursor-pointer"
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Odometer Numeric Reading */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                      Current Odometer Reading (KM)
                    </label>
                    <div className="relative">
                      <Gauge className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="number"
                        min="0"
                        required
                        disabled={isFormDisabled}
                        placeholder={
                          lastOdometerValue !== null
                            ? `Last verified: ${lastOdometerValue} km`
                            : "e.g., 48250"
                        }
                        className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl outline-none bg-slate-50 border border-slate-200 text-slate-900 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                        value={odometerValue}
                        onChange={(e) => setOdometerValue(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs sm:text-sm text-slate-600">
                    <MapPin className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>
                      Current GPS coordinates are attached automatically upon submission.
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isFormDisabled}
                    className={`w-full font-semibold py-3 px-5 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 text-sm ${
                      isFormDisabled
                        ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                        : "bg-blue-700 hover:bg-blue-800 text-white active:scale-95"
                    }`}
                  >
                    {loading ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Uploading Proof Assets...</span>
                      </>
                    ) : verificationStatus === "rejected" ? (
                      <>
                        <Upload className="w-4 h-4" />
                        <span>Re-submit Corrected Proofs</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        <span>Submit Inspection Logs</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </section>

        {/* Guidelines Sidebar Card */}
        <aside className="lg:col-span-4 h-full bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                <Info className="w-5 h-5" strokeWidth={2} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Verification Checklist
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  Rules for quick approval
                </p>
              </div>
            </div>

            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600">
              <li className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <span>Take photos in clear daylight showing the full wrap and vehicle plate.</span>
              </li>
              <li className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <span>Ensure odometer digits in the photo match your entered reading.</span>
              </li>
              <li className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <span>After company approval, the proof section stays locked for 7 days.</span>
              </li>
            </ul>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
            <p className="font-bold uppercase tracking-wider text-slate-800">
              Verification Cycle
            </p>
            <div className="flex items-center justify-between py-1">
              <span>Review Window</span>
              <span className="font-semibold text-slate-800">24 Hours</span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span>Lock Duration</span>
              <span className="font-semibold text-slate-800">7 Days Post-Approval</span>
            </div>
          </div>
        </aside>
      </div>

      {/* Submission History */}
      {proofHistory.length > 0 && (
        <section className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Proof Submission History
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Recent wrap verification logs for your active campaign
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
              {proofHistory.length} Total
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {proofHistory.map((item, idx) => {
              const badgeCls =
                item.status === "approved"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : item.status === "rejected"
                    ? "bg-red-50 text-red-700 border-red-200"
                    : "bg-blue-50 text-blue-700 border-blue-200";
              return (
                <div
                  key={item.id || idx}
                  className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      Odometer: {Number(item.odometerValue || 0).toLocaleString("en-IN")} km
                    </p>
                    <p className="text-xs text-slate-500">
                      Submitted {formatDateTime(item.submittedAt)}
                      {item.reviewedAt && item.status !== "pending"
                        ? ` • Reviewed ${formatDateTime(item.reviewedAt)}`
                        : ""}
                    </p>
                    {item.status === "rejected" && item.rejectionReason && (
                      <p className="text-xs text-red-600 font-medium pt-0.5">
                        Reason: {item.rejectionReason}
                      </p>
                    )}
                  </div>

                  <span
                    className={`self-start sm:self-center px-3 py-1 rounded-full text-xs font-semibold capitalize border shrink-0 ${badgeCls}`}
                  >
                    {item.status}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

export default AdVerification;
