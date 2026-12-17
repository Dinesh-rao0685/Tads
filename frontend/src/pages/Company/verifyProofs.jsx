import React, { useState, useEffect, useRef, useContext, useMemo } from "react";
import toast from "react-hot-toast";
import { gsap } from "gsap";
import {
  ShieldCheck,
  Gauge,
  MapPin,
  Calendar,
  Check,
  X,
  Loader2,
  Expand,
  RefreshCw,
} from "lucide-react";
import API from "../../api/axios";
import { AppContext } from "../../context/appContext";

const CompanyReviewPanel = ({ searchQuery = "" }) => {
  const { socket } = useContext(AppContext);
  const [proofs, setProofs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [rejectingProofId, setRejectingProofId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [previewImage, setPreviewImage] = useState(null);
  const gridRef = useRef(null);

  const fetchPendingProofs = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      else setRefreshing(true);
      const response = await API.get("/auth/company/pending-proofs");
      if (response.data.success) {
        setProofs(response.data.data || []);
      }
    } catch (error) {
      console.error(error);
      if (!silent) toast.error("Failed to load pending submissions.");
    } finally {
      if (!silent) setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPendingProofs();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleNewProof = (newProof) => {
      setProofs((prevProofs) => {
        const exists = prevProofs.some((p) => p.proofId === newProof.proofId);
        if (exists) return prevProofs;
        return [newProof, ...prevProofs];
      });
      fetchPendingProofs(true);
    };

    socket.on("new_proof_submitted", handleNewProof);
    return () => {
      socket.off("new_proof_submitted", handleNewProof);
    };
  }, [socket]);

  const filteredProofs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return proofs;
    return proofs.filter(
      (p) =>
        p.driverName?.toLowerCase().includes(q) ||
        p.campaignTitle?.toLowerCase().includes(q) ||
        String(p.odometerValue || "").includes(q),
    );
  }, [proofs, searchQuery]);

  useEffect(() => {
    if (!gridRef.current || loading) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".proof-review-card",
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.36,
          stagger: 0.06,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
    }, gridRef);
    return () => ctx.revert();
  }, [filteredProofs.length, loading]);

  const handleVerify = async (assignmentId, proofId, action) => {
    if (action === "rejected" && !rejectionReason.trim()) {
      toast.error("Please enter a reason for rejection!");
      return;
    }
    setActionLoadingId(proofId);
    try {
      const response = await API.patch(
        `/auth/company/verify-proof/${assignmentId}/${proofId}`,
        {
          action,
          rejectionReason: action === "rejected" ? rejectionReason : undefined,
        },
      );

      if (response.data.success) {
        toast.success(
          `Proof ${action === "approved" ? "Approved — 7-day driver lock active" : "Rejected"}!`,
        );
        setProofs((prev) => prev.filter((p) => p.proofId !== proofId));
        setRejectingProofId(null);
        setRejectionReason("");
      }
    } catch (error) {
      console.error("Verification action error:", error);
      toast.error(error.response?.data?.message || "Action failed.");
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 space-y-3">
        <div className="w-9 h-9 border-4 border-teal-700 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm sm:text-base font-medium text-slate-500">
          Loading inspection submissions...
        </p>
      </div>
    );
  }

  return (
    <div ref={gridRef} className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Verify Proofs
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Inspect side-wrap photos, odometer readings, and GPS location before payout.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center shrink-0">
          <span className="inline-flex items-center gap-2 px-3.5 py-2 bg-amber-50 border border-amber-200/80 text-amber-800 font-semibold rounded-xl text-xs sm:text-sm">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            <span>{filteredProofs.length} Pending</span>
          </span>

          <button
            type="button"
            onClick={() => fetchPendingProofs(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs sm:text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
          >
            <RefreshCw
              className={`w-4 h-4 text-teal-700 ${refreshing ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredProofs.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-8 sm:p-12 text-center shadow-sm space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            All Caught Up
          </h3>
          <p className="text-sm sm:text-base text-slate-500 max-w-md mx-auto">
            {proofs.length === 0
              ? "No pending proof submissions right now. New driver inspections appear automatically."
              : "No pending proofs match your search."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-5">
          {filteredProofs.map((proof) => {
            const initials = (proof.driverName || "DP")
              .split(" ")
              .filter(Boolean)
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2);

            return (
              <div
                key={proof.proofId}
                className="proof-review-card bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md hover:border-teal-200 transition-all min-w-0"
              >
                <div className="space-y-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-teal-50 text-teal-800 border border-teal-200/80 font-bold text-sm flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-base sm:text-lg truncate text-slate-900">
                          {proof.driverName}
                        </h3>
                        <p className="text-xs sm:text-sm text-teal-700 font-semibold truncate">
                          {proof.campaignTitle}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 shrink-0 font-medium">
                      <Calendar className="w-4 h-4 shrink-0" />
                      {new Date(proof.submittedAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>

                  {/* Telemetry Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-teal-700 shrink-0">
                        <Gauge className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500 font-medium">
                          Odometer Reading
                        </p>
                        <p className="text-sm sm:text-base font-bold text-slate-900">
                          {proof.odometerValue} km
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center sm:justify-end">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${proof.latitude},${proof.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-white hover:bg-teal-700 text-teal-800 hover:text-white rounded-xl text-xs sm:text-sm font-semibold transition-all border border-slate-200"
                      >
                        <MapPin className="w-4 h-4 shrink-0" />
                        <span>Open GPS Location</span>
                      </a>
                    </div>
                  </div>

                  {/* Evidence Photos */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewImage({
                          url: proof.vehicleImage,
                          label: `${proof.driverName} — Side Wrap`,
                        })
                      }
                      className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/10] text-left"
                    >
                      <img
                        src={proof.vehicleImage}
                        alt="Vehicle Side"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-2.5 left-2.5 bg-slate-900/75 text-xs font-semibold text-white px-2.5 py-1 rounded-md backdrop-blur-sm">
                        Side Wrap
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 w-7 h-7 rounded-lg bg-slate-900/65 text-white flex items-center justify-center opacity-90 group-hover:opacity-100 transition-opacity">
                        <Expand className="w-4 h-4" />
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setPreviewImage({
                          url: proof.odometerImage,
                          label: `${proof.driverName} — Odometer (${proof.odometerValue} km)`,
                        })
                      }
                      className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/10] text-left"
                    >
                      <img
                        src={proof.odometerImage}
                        alt="Odometer Meter"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-2.5 left-2.5 bg-slate-900/75 text-xs font-semibold text-white px-2.5 py-1 rounded-md backdrop-blur-sm">
                        Odometer
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 w-7 h-7 rounded-lg bg-slate-900/65 text-white flex items-center justify-center opacity-90 group-hover:opacity-100 transition-opacity">
                        <Expand className="w-4 h-4" />
                      </span>
                    </button>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="pt-2 border-t border-slate-100">
                  {rejectingProofId !== proof.proofId ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        disabled={actionLoadingId !== null}
                        onClick={() => setRejectingProofId(proof.proofId)}
                        className="inline-flex items-center justify-center gap-2 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white font-semibold py-3 px-4 rounded-xl text-sm sm:text-base transition-all border border-red-200/80 disabled:opacity-50"
                      >
                        <X className="w-4 h-4" />
                        <span>Reject Proof</span>
                      </button>
                      <button
                        type="button"
                        disabled={actionLoadingId !== null}
                        onClick={() =>
                          handleVerify(
                            proof.assignmentId,
                            proof.proofId,
                            "approved",
                          )
                        }
                        className="inline-flex items-center justify-center gap-2 bg-teal-700 hover:bg-teal-800 text-white font-semibold py-3 px-4 rounded-xl text-sm sm:text-base transition-all shadow-sm disabled:opacity-50"
                      >
                        {actionLoadingId === proof.proofId ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Approve &amp; Pay</span>
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="bg-red-50/70 border border-red-200 p-4 rounded-xl space-y-3">
                      <label className="block text-xs sm:text-sm font-semibold text-red-700">
                        Reason for Rejection
                      </label>
                      <textarea
                        rows="2"
                        required
                        placeholder="e.g., Odometer photo is blurry or unreadable."
                        className="w-full text-base sm:text-sm p-3 rounded-xl bg-white border border-red-200 text-slate-900 outline-none focus:border-red-500 resize-none"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                      />
                      <div className="flex flex-col sm:flex-row justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setRejectingProofId(null);
                            setRejectionReason("");
                          }}
                          className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 rounded-lg"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={actionLoadingId !== null}
                          onClick={() =>
                            handleVerify(
                              proof.assignmentId,
                              proof.proofId,
                              "rejected",
                            )
                          }
                          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-1.5"
                        >
                          {actionLoadingId === proof.proofId && (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          )}
                          <span>Confirm Reject</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200"
          >
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
              <p className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {previewImage.label}
              </p>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                aria-label="Close preview"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-slate-100 flex items-center justify-center">
              <img
                src={previewImage.url}
                alt={previewImage.label}
                className="max-h-[75vh] w-auto rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyReviewPanel;
