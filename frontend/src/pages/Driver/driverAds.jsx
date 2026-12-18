import React, { useContext, useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import {
  Calendar,
  IndianRupee,
  Car,
  Building2,
  Gauge,
  Camera,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Layers,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { AppContext } from "../../context/appContext";

const STATUS_FILTERS = [
  { id: "all", label: "All Wraps" },
  { id: "live", label: "Active / Live" },
  { id: "pending", label: "Pending" },
  { id: "other", label: "Completed / Past" },
];

const getWrapStatusMeta = (status = "") => {
  const s = status.toLowerCase();
  if (s === "live" || s === "running" || s === "approved") {
    return {
      group: "live",
      label: s === "approved" ? "Approved" : "Live",
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }
  if (s === "pending" || s === "applied" || s.includes("pending")) {
    return {
      group: "pending",
      label: s === "applied" ? "Applied" : "Pending Approval",
      badge:
        s === "applied"
          ? "bg-blue-50 text-blue-700 border-blue-200"
          : "bg-amber-50 text-amber-700 border-amber-200",
    };
  }
  if (s === "rejected") {
    return {
      group: "other",
      label: "Rejected",
      badge: "bg-red-50 text-red-700 border-red-200",
    };
  }
  return {
    group: "other",
    label: status || "Completed",
    badge: "bg-slate-100 text-slate-600 border-slate-200",
  };
};

const getProofBadge = (status = "") => {
  const s = status.toLowerCase();
  if (s === "approved") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (s === "rejected") return "bg-red-50 text-red-700 border-red-200";
  return "bg-blue-50 text-blue-700 border-blue-200";
};

const MyAds = ({ searchQuery = "", onNavigateTab }) => {
  const { driverJobsLoading, driverJobs = [], fetchDriverJobs, user } =
    useContext(AppContext);

  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const listRef = useRef(null);

  const jobs = Array.isArray(driverJobs) ? driverJobs : [];
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredJobs = jobs.filter((item) => {
    const meta = getWrapStatusMeta(item.status);
    const matchesStatus = statusFilter === "all" || meta.group === statusFilter;

    const title = item.campaignDetails?.title || "";
    const company = item.campaignDetails?.companyName || "";
    const desc = item.campaignDetails?.description || "";
    const status = item.status || "";

    const matchesSearch =
      !normalizedQuery ||
      title.toLowerCase().includes(normalizedQuery) ||
      company.toLowerCase().includes(normalizedQuery) ||
      desc.toLowerCase().includes(normalizedQuery) ||
      status.toLowerCase().includes(normalizedQuery);

    return matchesStatus && matchesSearch;
  });

  useEffect(() => {
    if (!listRef.current || listRef.current.children.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        listRef.current.children,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: "power3.out" },
      );
    });
    return () => ctx.revert();
  }, [statusFilter]);

  const handleRefresh = async () => {
    if (!fetchDriverJobs) return;
    setIsRefreshing(true);
    try {
      await fetchDriverJobs(true);
    } finally {
      setIsRefreshing(false);
    }
  };

  if (driverJobsLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col items-center justify-center py-24 space-y-3">
        <div className="w-8 h-8 border-4 border-blue-700 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs sm:text-sm font-medium text-slate-500">
          Loading your wraps and campaign history...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header & Filter Bar */}
      <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-start sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                My Ad Wraps
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
                {filteredJobs.length} Total
              </span>
              {user?.vehicleNumber && (
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold uppercase">
                  {user.vehicleType ? `${user.vehicleType} • ` : ""}
                  {user.vehicleNumber}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Track active vehicle wraps, odometer distance, verification logs, and milestone payouts.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            aria-label="Refresh wraps"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 border border-slate-200/80 transition-colors shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* Status Filter Pills */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {STATUS_FILTERS.map((tab) => {
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                  isActive
                    ? "bg-blue-700 text-white shadow-sm"
                    : "bg-slate-50 border border-slate-200/80 text-slate-600 hover:border-blue-200 hover:text-blue-700"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Empty State */}
      {filteredJobs.length === 0 ? (
        <div className="bg-white text-center py-14 px-5 border border-slate-200/80 rounded-2xl shadow-sm max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-base font-bold text-slate-900">
              No Wraps Found
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {jobs.length === 0
                ? "Apply to a campaign to start wrapping your vehicle and earning monthly payouts."
                : "No wraps match your current filter or search query."}
            </p>
          </div>
          {onNavigateTab && jobs.length === 0 && (
            <button
              type="button"
              onClick={() => onNavigateTab("campaigns")}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>Browse Campaigns</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        /* Wrap Cards List */
        <section ref={listRef} className="space-y-4">
          {filteredJobs.map((item, idx) => {
            const cardId = item._id || item.id || idx;
            const statusMeta = getWrapStatusMeta(item.status);
            const proofs = Array.isArray(item.proofs) ? item.proofs : [];
            const isExpanded = expandedId === cardId;

            const approvedProofsCount = proofs.filter(
              (p) => p.status === "approved",
            ).length;
            const latestProof =
              proofs.length > 0 ? proofs[proofs.length - 1] : null;
            const distanceCovered =
              proofs.length > 1
                ? Math.max(
                    0,
                    (latestProof?.odometerValue || 0) -
                      (proofs[0]?.odometerValue || 0),
                  )
                : 0;
            const totalPaid = (item.totalMilestonesPaid || 0) * 2000;

            return (
              <div
                key={cardId}
                className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm hover:border-blue-200 transition-all space-y-4"
              >
                {/* Top Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                      <Car className="w-5 h-5" strokeWidth={2} />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                        {item.campaignDetails?.title || "Transit Wrap Campaign"}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                          <span>
                            {item.campaignDetails?.companyName || "Brand Partner"}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{item.date || "Recently joined"}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border shrink-0 self-start ${statusMeta.badge}`}
                  >
                    {statusMeta.label}
                  </span>
                </div>

                {/* Campaign Description */}
                {item.campaignDetails?.description && (
                  <p
                    className={`text-xs sm:text-sm text-slate-600 leading-relaxed ${
                      isExpanded ? "" : "line-clamp-2"
                    }`}
                  >
                    {item.campaignDetails.description}
                  </p>
                )}

                {/* 4 Wrap Metrics Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Campaign Budget
                    </p>
                    <p className="flex items-center gap-1 text-sm sm:text-base font-bold text-slate-900 mt-1">
                      <IndianRupee className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                      <span>
                        {item.campaignDetails?.budget
                          ? Number(item.campaignDetails.budget).toLocaleString(
                              "en-IN",
                            )
                          : "—"}
                      </span>
                    </p>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Earned Payouts
                    </p>
                    <p className="text-sm sm:text-base font-bold text-emerald-600 mt-1">
                      ₹{totalPaid.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {item.totalMilestonesPaid || 0} milestone
                      {(item.totalMilestonesPaid || 0) === 1 ? "" : "s"} paid
                    </p>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Distance Logged
                    </p>
                    <p className="flex items-center gap-1.5 text-sm sm:text-base font-bold text-slate-900 mt-1">
                      <Gauge className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                      <span>{distanceCovered.toLocaleString("en-IN")} km</span>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {latestProof
                        ? `Last odo: ${Number(latestProof.odometerValue).toLocaleString("en-IN")} km`
                        : "No odometer log yet"}
                    </p>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Wrap Proofs
                    </p>
                    <p className="flex items-center gap-1.5 text-sm sm:text-base font-bold text-slate-900 mt-1">
                      <Camera className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                      <span>{proofs.length} Submitted</span>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {approvedProofsCount} approved
                    </p>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId(isExpanded ? null : cardId)
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700 transition-colors"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="w-4 h-4" />
                        <span>Hide Proof Timeline</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        <span>
                          View Proof Timeline ({proofs.length})
                        </span>
                      </>
                    )}
                  </button>

                  {onNavigateTab && statusMeta.group === "live" && (
                    <button
                      type="button"
                      onClick={() => onNavigateTab("proofs")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Submit Proof</span>
                    </button>
                  )}
                </div>

                {/* Expandable Proof History */}
                {isExpanded && (
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">
                        Verification Log History
                      </span>
                      {item.lastVerifiedAt && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          Last verified:{" "}
                          {new Date(item.lastVerifiedAt).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </span>
                      )}
                    </div>

                    {proofs.length === 0 ? (
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500">
                        No inspection proofs uploaded for this wrap yet.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {[...proofs].reverse().map((proof, pIdx) => (
                          <div
                            key={proof._id || pIdx}
                            className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-slate-900">
                                  Odometer:{" "}
                                  {Number(
                                    proof.odometerValue || 0,
                                  ).toLocaleString("en-IN")}{" "}
                                  km
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getProofBadge(proof.status)}`}
                                >
                                  {proof.status || "pending"}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500">
                                Submitted{" "}
                                {proof.submittedAt
                                  ? new Date(proof.submittedAt).toLocaleString(
                                      "en-IN",
                                      {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      },
                                    )
                                  : "N/A"}
                              </p>
                              {proof.status === "rejected" &&
                                proof.rejectionReason && (
                                  <p className="inline-flex items-start gap-1 text-[11px] text-red-700 font-medium">
                                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                    <span>{proof.rejectionReason}</span>
                                  </p>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {proof.vehicleImage && (
                                <a
                                  href={proof.vehicleImage}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-blue-700 hover:bg-blue-50 transition-colors"
                                >
                                  <span>Wrap Photo</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                              {proof.odometerImage && (
                                <a
                                  href={proof.odometerImage}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-blue-700 hover:bg-blue-50 transition-colors"
                                >
                                  <span>Meter Photo</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                              {proof.status === "approved" && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};

export default MyAds;
