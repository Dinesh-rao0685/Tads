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
} from "lucide-react";
import API from "../../api/axios";
import { AppContext } from "../../context/appContext";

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
    label: "Verified & Active",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    iconBox: "bg-emerald-50 text-emerald-600",
  },
};

const AdVerification = () => {
  const [loading, setLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);
  const [odometerValue, setOdometerValue] = useState("");
  const [verificationStatus, setVerificationStatus] = useState("not_submitted");
  const [rejectionReason, setRejectionReason] = useState("");
  const [reviewedAt, setReviewedAt] = useState(null);
  const [timeLeftStr, setTimeLeftStr] = useState("");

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
        else setStatusLoading(true);
        const response = await API.get("/auth/fileUpload/current-status");
        if (response.data.success) {
          setVerificationStatus(response.data.verificationStatus || "not_submitted");
          setRejectionReason(response.data.rejectionReason || "");
          setReviewedAt(response.data.reviewedAt || null);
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
        setReviewedAt(null);
      } else if (updatedStatus === "approved") {
        setRejectionReason("");
        setReviewedAt(data.reviewedAt || new Date().toISOString());
      }
    };

    socket.on("proof_status_updated", handleProofStatus);
    return () => {
      socket.off("proof_status_updated", handleProofStatus);
    };
  }, [socket, user?._id]);

  useEffect(() => {
    if (verificationStatus !== "approved" || !reviewedAt) {
      setTimeLeftStr("");
      return;
    }

    const calculateTimeLeft = () => {
      const totalLockoutTime = 7 * 24 * 60 * 60 * 1000;
      const reviewTime = new Date(reviewedAt).getTime();
      const expiryTime = reviewTime + totalLockoutTime;
      const difference = expiryTime - Date.now();

      if (difference <= 0) {
        setTimeLeftStr("Unlocking now...");
        fetchLiveStatus();
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeLeftStr(`${days}d ${hours}h ${minutes}m ${seconds}s`);
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [verificationStatus, reviewedAt, fetchLiveStatus]);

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
            toast.success("Inspection logs submitted successfully!");
            setVerificationStatus("pending");
            setVehicleImage(null);
            setOdometerImage(null);
            setOdometerValue("");
          }
        } catch (error) {
          console.error("Upload Error:", error);
          toast.error(error.response?.data?.message || "Failed to submit proof.");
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

  const isFormDisabled =
    statusLoading ||
    loading ||
    verificationStatus === "pending" ||
    verificationStatus === "approved";

  const statusMeta =
    STATUS_STYLES[verificationStatus] || STATUS_STYLES.not_submitted;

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
              <ShieldCheck className="w-5 h-5" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-bold text-slate-900 tracking-tight">
                Wrap Verification
              </h2>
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
          {verificationStatus === "approved" && timeLeftStr && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-full">
              <Clock className="w-3.5 h-3.5 text-blue-700 shrink-0" />
              <span>Next in {timeLeftStr}</span>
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
      {verificationStatus === "rejected" && (
        <section className="bg-red-50 border border-red-200 rounded-2xl p-4 sm:p-5 text-xs sm:text-sm text-red-700 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="space-y-1 min-w-0">
            <p className="font-bold text-red-800">
              Previous Proof Rejected
            </p>
            <p className="text-red-700 leading-relaxed">
              {rejectionReason ||
                "The submitted images did not meet verification guidelines. Please upload clearer photos below."}
            </p>
          </div>
        </section>
      )}

      {/* Main Responsive Grid: Form Left (8 cols) + Guidelines Right (4 cols), Equal Height */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Upload Inspection Form */}
        <section className="lg:col-span-8 h-full bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between">
          <div className="mb-5">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Submit Inspection Proof
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Upload clear photos of your vehicle wrap and dashboard odometer.
            </p>
          </div>

          <form onSubmit={handleUploadProof} className="flex-1 flex flex-col justify-between space-y-5">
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
                        onChange={(e) => slot.onSelect(e.target.files?.[0] || null)}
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
                    required
                    disabled={isFormDisabled}
                    placeholder="e.g., 48250"
                    className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl outline-none bg-slate-50 border border-slate-200 text-slate-900 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                    value={odometerValue}
                    onChange={(e) => setOdometerValue(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              {/* GPS Verification Bar */}
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs sm:text-sm text-slate-600">
                <MapPin className="w-4 h-4 text-blue-700 shrink-0" />
                <span>
                  Current GPS coordinates are attached automatically upon submission.
                </span>
              </div>

              {/* Submit Button */}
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
                ) : verificationStatus === "pending" ? (
                  <>
                    <Clock className="w-4 h-4" />
                    <span>Verification Under Review</span>
                  </>
                ) : verificationStatus === "approved" ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Wrap Verified (Locked)</span>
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
                <span>Enable browser location access before submitting your inspection.</span>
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
              <span>Submission Cadence</span>
              <span className="font-semibold text-slate-800">Every 7 Days</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default AdVerification;
