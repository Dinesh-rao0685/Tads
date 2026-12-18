import React, { useState, useContext, useEffect, useMemo, useRef } from "react";
import toast from "react-hot-toast";
import { gsap } from "gsap";
import {
  Award,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  Megaphone,
  RefreshCw,
  ArrowRight,
  Car,
  ShieldCheck,
} from "lucide-react";
import { AppContext } from "../../context/appContext";
import API from "../../api/axios";

const DriverTopBrands = ({ searchQuery = "", onNavigateTab }) => {
  const {
    topCompanies = [],
    topCompaniesLoading,
    fetchTopCompanies,
    fetchAllCampaigns,
    fetchDriverJobs,
    user,
  } = useContext(AppContext);

  const [expandedCompanyId, setExpandedCompanyId] = useState(null);
  const [applyingId, setApplyingId] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const listRef = useRef(null);

  useEffect(() => {
    fetchTopCompanies?.(true);
  }, [fetchTopCompanies]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Preserve backend top-spender rank order while applying search query
  const rankedCompanies = useMemo(() => {
    if (!normalizedQuery) return topCompanies;
    return topCompanies.filter((company) => {
      const areaMatch = (company.targetAreas || []).some((area) =>
        String(area || "").toLowerCase().includes(normalizedQuery),
      );
      const campaignMatch = (company.campaigns || []).some((camp) =>
        String(camp.title || "").toLowerCase().includes(normalizedQuery),
      );

      return (
        String(company.companyName || "").toLowerCase().includes(normalizedQuery) ||
        String(company.businessType || "").toLowerCase().includes(normalizedQuery) ||
        areaMatch ||
        campaignMatch
      );
    });
  }, [topCompanies, normalizedQuery]);

  const activeHiringCount = useMemo(
    () => topCompanies.filter((c) => Number(c.activeCampaignCount || 0) > 0).length,
    [topCompanies],
  );

  const topBrand = rankedCompanies[0] || topCompanies[0] || null;

  useEffect(() => {
    if (!listRef.current || topCompaniesLoading) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".brand-rank-card",
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.055,
          ease: "power3.out",
          clearProps: "transform",
        },
      );
    }, listRef);
    return () => ctx.revert();
  }, [rankedCompanies.length, topCompaniesLoading]);

  const handleRefresh = async () => {
    if (!fetchTopCompanies) return;
    setIsRefreshing(true);
    try {
      await fetchTopCompanies(true);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleApply = async (campaignId, campaignTitle) => {
    try {
      setApplyingId(campaignId);
      const response = await API.post(`/auth/assignment/apply/${campaignId}`);
      if (response.data?.success) {
        await Promise.all([
          fetchTopCompanies?.(true),
          fetchAllCampaigns?.(true),
          fetchDriverJobs?.(true),
        ]);
        toast.success(`Applied for ${campaignTitle}`);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || `Failed to apply for ${campaignTitle}`,
      );
    } finally {
      setApplyingId(null);
    }
  };

  if (topCompaniesLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col items-center justify-center py-24 space-y-3">
        <div className="w-8 h-8 border-4 border-blue-700 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs sm:text-sm font-medium text-slate-500">
          Loading top brands...
        </p>
      </div>
    );
  }

  return (
    <div ref={listRef} className="space-y-4 sm:space-y-6">
      {/* Header & Controls */}
      <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Top Advertising Brands
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
              {rankedCompanies.length} Ranked
            </span>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            aria-label="Refresh top brands"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 border border-slate-200/80 transition-colors shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 sm:p-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Top Brands
              </p>
              <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                {topCompanies.length}
              </p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 sm:p-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Active Hiring
              </p>
              <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                {activeHiringCount}
              </p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <Megaphone className="w-4 h-4" />
            </div>
          </div>

          <div className="bg-blue-50/70 border border-blue-200/70 rounded-xl p-2.5 sm:p-3 flex items-center justify-between gap-2 min-w-0">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                #1 Leading Brand
              </p>
              <p className="text-sm sm:text-base font-bold text-blue-900 mt-0.5 truncate">
                {topBrand?.companyName || "—"}
              </p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-blue-700 text-white flex items-center justify-center shrink-0">
              <Award className="w-4 h-4" />
            </div>
          </div>
        </div>
      </section>

      {/* Empty State */}
      {rankedCompanies.length === 0 ? (
        <div className="bg-white text-center py-14 px-5 border border-slate-200/80 rounded-2xl shadow-sm max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto">
            <Building2 className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            No Brands Found
          </h3>
          {onNavigateTab && (
            <button
              type="button"
              onClick={() => onNavigateTab("campaigns")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>Browse Campaigns</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <section className="space-y-3.5">
          {rankedCompanies.map((company, idx) => {
            const rank = idx + 1;
            const companyId = String(company.companyId || idx);
            const isExpanded = expandedCompanyId === companyId;
            const activeCampaigns = Array.isArray(company.campaigns)
              ? company.campaigns
              : [];
            const areas = Array.isArray(company.targetAreas)
              ? company.targetAreas.filter(Boolean)
              : [];
            const vehicles = Array.isArray(company.vehicleTypes)
              ? company.vehicleTypes.filter(Boolean)
              : [];

            return (
              <div
                key={companyId}
                className="brand-rank-card bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm hover:border-blue-200 transition-all space-y-3.5"
              >
                {/* Top Row: Rank, Company Name, Verification & Industry */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <span
                      className={`w-10 h-10 rounded-xl font-bold text-sm flex items-center justify-center shrink-0 ${
                        rank === 1
                          ? "bg-blue-700 text-white shadow-sm"
                          : rank <= 3
                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                            : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      #{rank}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                          {company.companyName}
                        </h3>
                        {company.isKycVerified && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold">
                            <ShieldCheck className="w-3 h-3" />
                            Verified
                          </span>
                        )}
                        {company.businessType && (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                            {company.businessType}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 flex-wrap mt-1.5 text-xs sm:text-sm text-slate-500">
                        <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                          <Megaphone className="w-3.5 h-3.5 text-blue-700" />
                          {company.activeCampaignCount} Active / {company.campaignCount} Campaigns
                        </span>
                        {vehicles.length > 0 && (
                          <span className="inline-flex items-center gap-1 uppercase text-xs font-bold text-blue-700">
                            <Car className="w-3.5 h-3.5" />
                            {vehicles.join(", ")}
                          </span>
                        )}
                        {areas.length > 0 && (
                          <span className="inline-flex items-center gap-1 truncate max-w-full sm:max-w-[260px]">
                            <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                            <span className="truncate">
                              {areas.slice(0, 2).join(" • ")}
                              {areas.length > 2 ? ` +${areas.length - 2}` : ""}
                            </span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expand Active Campaigns Button */}
                  <div className="flex items-center justify-end shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCompanyId(isExpanded ? null : companyId)
                      }
                      className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                        isExpanded
                          ? "bg-blue-700 text-white border-blue-700"
                          : "bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border-slate-200"
                      }`}
                    >
                      <span>
                        {isExpanded
                          ? "Hide Campaigns"
                          : `View Campaigns (${activeCampaigns.length})`}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Active Campaigns with Direct Apply */}
                {isExpanded && (
                  <div className="pt-3 border-t border-slate-100 space-y-2.5 animate-[transit-toast-enter_0.22s_ease-out]">
                    {activeCampaigns.length === 0 ? (
                      <p className="text-xs sm:text-sm text-slate-500">
                        No active campaigns right now.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {activeCampaigns.map((camp) => {
                          const isApplied = Array.isArray(camp.applicants)
                            ? camp.applicants.some(
                                (id) => String(id) === String(user?._id),
                              )
                            : false;

                          return (
                            <div
                              key={camp._id}
                              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col justify-between gap-3"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-sm sm:text-base font-bold text-slate-900 truncate">
                                    {camp.title}
                                  </p>
                                  <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-500 mt-1 flex-wrap">
                                    <span className="inline-flex items-center gap-1">
                                      <MapPin className="w-3.5 h-3.5 text-blue-700" />
                                      {camp.targetArea}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5 text-blue-700" />
                                      {camp.duration} days
                                    </span>
                                  </div>
                                </div>
                                <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold uppercase shrink-0">
                                  {camp.vehicleTypeRequired}
                                </span>
                              </div>

                              <div className="flex items-center justify-end pt-2 border-t border-slate-200/70">
                                <button
                                  type="button"
                                  disabled={applyingId === camp._id || isApplied}
                                  onClick={() => handleApply(camp._id, camp.title)}
                                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-1.5 ${
                                    applyingId === camp._id
                                      ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                                      : isApplied
                                        ? "bg-blue-50 text-blue-700 border border-blue-200/90 cursor-not-allowed"
                                        : "bg-blue-700 hover:bg-blue-800 text-white shadow-sm active:scale-95"
                                  }`}
                                >
                                  {applyingId === camp._id ? (
                                    <span>Applying...</span>
                                  ) : isApplied ? (
                                    <>
                                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                                      <span>Applied</span>
                                    </>
                                  ) : (
                                    <>
                                      <span>Apply for Wrap</span>
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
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

export default DriverTopBrands;
