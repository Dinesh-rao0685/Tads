import React, { useState, useContext, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { gsap } from "gsap";
import {
  CheckCircle2,
  Clock,
  IndianRupee,
  Megaphone,
  MapPin,
  ArrowRight,
  RefreshCw,
  Car,
  Building2,
} from "lucide-react";
import { AppContext } from "../../context/appContext";
import API from "../../api/axios";

const VEHICLE_FILTERS = [
  { id: "all", label: "All Vehicles" },
  { id: "auto", label: "Autos" },
  { id: "cab", label: "Cabs" },
  { id: "bus", label: "Buses" },
  { id: "truck", label: "Trucks" },
];

const BrowseCampaigns = ({ searchQuery = "" }) => {
  const [filter, setFilter] = useState("all");
  const {
    AllCampaigns = [],
    user,
    fetchDriverJobs,
    allCampsLoading,
    fetchAllCampaigns,
  } = useContext(AppContext);

  const [applyingId, setApplyingId] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const gridRef = useRef(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredAds = AllCampaigns.filter((ad) => {
    const matchesVehicle =
      filter === "all" ||
      ad.vehicleTypeRequired?.toLowerCase() === filter.toLowerCase();

    const companyName =
      ad.companyId?.companyName || ad.companyName || "";

    const matchesSearch =
      !normalizedQuery ||
      ad.title?.toLowerCase().includes(normalizedQuery) ||
      companyName.toLowerCase().includes(normalizedQuery) ||
      ad.description?.toLowerCase().includes(normalizedQuery) ||
      ad.targetArea?.toLowerCase().includes(normalizedQuery) ||
      ad.vehicleTypeRequired?.toLowerCase().includes(normalizedQuery);

    return matchesVehicle && matchesSearch;
  });

  useEffect(() => {
    if (!gridRef.current || gridRef.current.children.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        gridRef.current.children,
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.06,
          ease: "power3.out",
        },
      );
    });
    return () => ctx.revert();
  }, [filter]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await fetchAllCampaigns(true);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleApply = async (campaignId, campaignTitle) => {
    try {
      setApplyingId(campaignId);
      const response = await API.post(`/auth/assignment/apply/${campaignId}`);

      if (response.data.success) {
        await Promise.all([
          fetchAllCampaigns(true),
          fetchDriverJobs ? fetchDriverJobs(true) : Promise.resolve(),
        ]);
        toast.success(`Successfully applied for ${campaignTitle}!`);
      }
    } catch (error) {
      console.error("Application Error:", error);
      toast.error(
        error.response?.data?.message || `Failed to apply for ${campaignTitle}`,
      );
    } finally {
      setApplyingId(null);
    }
  };

  if (allCampsLoading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col items-center justify-center py-24 space-y-3">
        <div className="w-8 h-8 border-4 border-blue-700 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs sm:text-sm font-medium text-slate-500">
          Fetching live marketing campaigns...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header & Vehicle Filter Strip */}
      <section className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-start sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Available Ad Campaigns
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
                {filteredAds.length} Live
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Pick a campaign matching your vehicle type and daily city route.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 border border-slate-200/80 transition-colors shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>

        {/* Vehicle Filter Pills */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {VEHICLE_FILTERS.map((type) => {
            const isActive = filter === type.id;
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => setFilter(type.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                  isActive
                    ? "bg-blue-700 text-white shadow-sm"
                    : "bg-slate-50 border border-slate-200/80 text-slate-600 hover:border-blue-200 hover:text-blue-700"
                }`}
              >
                {type.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Empty State */}
      {filteredAds.length === 0 ? (
        <div className="bg-white text-center py-14 px-5 border border-slate-200/80 rounded-2xl shadow-sm max-w-md mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto mb-3.5">
            <Megaphone className="w-5 h-5" />
          </div>
          <h4 className="text-base font-bold text-slate-900">
            No Campaigns Found
          </h4>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            No live wrap advertisements match{" "}
            {filter === "all" ? "your search" : `${filter} vehicles`} right now.
          </p>
        </div>
      ) : (
        /* Campaign Cards Grid */
        <section
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5"
        >
          {filteredAds.map((ad) => {
            const isAlreadyApplied = ad.applicants?.some(
              (id) => String(id) === String(user?._id),
            );
            const companyName =
              ad.companyId?.companyName || ad.companyName || "Verified Brand";
            const durationText =
              typeof ad.duration === "number"
                ? `${ad.duration} ${ad.duration === 1 ? "day" : "days"}`
                : ad.duration || "30 days";

            return (
              <div
                key={ad._id}
                className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md hover:border-blue-300/80 transition-all duration-200 flex flex-col justify-between group min-w-0"
              >
                <div className="space-y-3.5 min-w-0">
                  {/* Card Top Row */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-blue-50 text-blue-700 border border-blue-100/80 flex items-center justify-center shrink-0">
                        <Car className="w-5 h-5" strokeWidth={2} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-sm sm:text-base text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-1">
                          {ad.title}
                        </h4>
                        <p className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-700 mt-0.5 min-w-0">
                          <Building2 className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{companyName}</span>
                        </p>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 shrink-0 bg-blue-50 text-blue-700 border border-blue-100 text-[11px] font-bold rounded-full uppercase tracking-wide">
                      {ad.vehicleTypeRequired}
                    </span>
                  </div>

                  {/* Route / Area Tag */}
                  {ad.targetArea && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50/90 border border-slate-100 rounded-xl px-3 py-2 min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="truncate font-medium">
                        {ad.targetArea}
                      </span>
                    </div>
                  )}

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed line-clamp-2 min-h-[2.4rem]">
                    {ad.description ||
                      "No description provided for this wrap campaign."}
                  </p>

                  {/* Metrics Tiles */}
                  <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                    <div className="bg-slate-50/90 border border-slate-100 rounded-xl p-2.5 sm:p-3 min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                        Campaign Budget
                      </p>
                      <p className="flex items-center gap-1 text-sm sm:text-base font-bold text-slate-900 mt-0.5 truncate">
                        <IndianRupee className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">
                          {ad.budget
                            ? Number(ad.budget).toLocaleString("en-IN")
                            : ad.payout || "N/A"}
                        </span>
                      </p>
                    </div>

                    <div className="bg-slate-50/90 border border-slate-100 rounded-xl p-2.5 sm:p-3 min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                        Duration
                      </p>
                      <p className="flex items-center gap-1 text-sm sm:text-base font-bold text-slate-900 mt-0.5 truncate">
                        <Clock className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                        <span className="truncate">{durationText}</span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* CTA Button */}
                <button
                  type="button"
                  disabled={applyingId === ad._id || isAlreadyApplied}
                  onClick={() => handleApply(ad._id, ad.title)}
                  className={`mt-4 w-full font-semibold py-2.5 px-4 rounded-xl text-xs sm:text-sm transition-all flex items-center justify-center gap-2 ${
                    applyingId === ad._id
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                      : isAlreadyApplied
                        ? "bg-blue-50 text-blue-700 border border-blue-200/90 cursor-not-allowed"
                        : "bg-blue-700 hover:bg-blue-800 text-white shadow-sm active:scale-95"
                  }`}
                >
                  {applyingId === ad._id ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                      <span>Applying...</span>
                    </>
                  ) : isAlreadyApplied ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>Applied</span>
                    </>
                  ) : (
                    <>
                      <span>Apply for Wrap</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};

export default BrowseCampaigns;
