import React, { useState, useEffect, useRef, useContext, useMemo } from "react";
import { gsap } from "gsap";
import {
  Megaphone,
  MapPin,
  Wallet,
  Clock,
  Car,
  Plus,
  Expand,
  X,
} from "lucide-react";
import { AppContext } from "../../context/appContext.jsx";

const STATUS_FILTERS = ["all", "active", "paused", "completed"];

const CampaignList = ({ searchQuery = "", setActiveTab }) => {
  const { campaigns = [], loading } = useContext(AppContext);
  const [statusFilter, setStatusFilter] = useState("all");
  const [previewPoster, setPreviewPoster] = useState(null);
  const listRef = useRef(null);

  const statusCounts = useMemo(() => {
    const counts = { all: campaigns.length, active: 0, paused: 0, completed: 0 };
    campaigns.forEach((ad) => {
      const s = String(ad.status || "active").toLowerCase();
      if (s === "active" || s === "live") counts.active += 1;
      else if (s === "paused") counts.paused += 1;
      else if (s === "completed") counts.completed += 1;
    });
    return counts;
  }, [campaigns]);

  const filteredCampaigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return campaigns.filter((ad) => {
      const normalizedStatus = String(ad.status || "active").toLowerCase();
      if (statusFilter === "active") {
        if (normalizedStatus !== "active" && normalizedStatus !== "live") {
          return false;
        }
      } else if (statusFilter !== "all" && normalizedStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        ad.title?.toLowerCase().includes(q) ||
        ad.targetArea?.toLowerCase().includes(q) ||
        ad.vehicleTypeRequired?.toLowerCase().includes(q) ||
        ad.description?.toLowerCase().includes(q)
      );
    });
  }, [campaigns, statusFilter, searchQuery]);

  useEffect(() => {
    if (!listRef.current || loading) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".campaign-row-card",
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          stagger: 0.05,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
    }, listRef);
    return () => ctx.revert();
  }, [filteredCampaigns.length, statusFilter, loading]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3">
        <div className="w-9 h-9 border-4 border-teal-700 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm sm:text-base font-medium text-slate-500">
          Loading brand campaigns...
        </p>
      </div>
    );
  }

  return (
    <div ref={listRef} className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Campaigns
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Track live vehicle wraps, allocated budgets, and corridor coverage.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="grid grid-cols-4 sm:inline-flex bg-slate-100 p-1 rounded-xl gap-1">
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setStatusFilter(filter)}
                className={`px-2 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold capitalize transition-all text-center whitespace-nowrap ${
                  statusFilter === filter
                    ? "bg-white text-teal-800 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {filter} ({statusCounts[filter]})
              </button>
            ))}
          </div>

          {setActiveTab && (
            <button
              type="button"
              onClick={() => setActiveTab("create")}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold shadow-sm transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Launch Ad</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredCampaigns.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-8 sm:p-12 text-center space-y-3 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto">
            <Megaphone className="w-7 h-7" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            No Matching Campaigns
          </h3>
          <p className="text-sm sm:text-base text-slate-500 max-w-md mx-auto">
            {campaigns.length === 0
              ? "Launch your first vehicle wrap campaign to reach drivers across city corridors."
              : "Try clearing your search or changing the status filter."}
          </p>
          {setActiveTab && campaigns.length === 0 && (
            <button
              type="button"
              onClick={() => setActiveTab("create")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm sm:text-base font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Launch First Campaign</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-5">
          {filteredCampaigns.map((ad) => {
            const status = String(ad.status || "active").toLowerCase();
            const isActive = status === "active" || status === "live";

            return (
              <div
                key={ad._id}
                className="campaign-row-card bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-md hover:border-teal-200 transition-all flex flex-col justify-between gap-4 min-w-0"
              >
                <div className="flex flex-col sm:flex-row gap-4 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewPoster({ url: ad.posterUrl, title: ad.title })
                    }
                    className="relative group w-full sm:w-40 aspect-[16/9] sm:aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100 block"
                  >
                    <img
                      src={ad.posterUrl}
                      alt={ad.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.src =
                          "https://placehold.co/320x240?text=Wrap+Ad";
                      }}
                    />
                    <span className="absolute bottom-2 right-2 w-7 h-7 rounded-lg bg-slate-900/65 text-white flex items-center justify-center opacity-85 group-hover:opacity-100 transition-opacity">
                      <Expand className="w-3.5 h-3.5" />
                    </span>
                  </button>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                        {ad.title}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize shrink-0 ${
                          isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : status === "paused"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isActive
                              ? "bg-emerald-500 animate-pulse"
                              : status === "paused"
                                ? "bg-amber-500"
                                : "bg-slate-400"
                          }`}
                        />
                        {ad.status || "active"}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 line-clamp-2 break-words">
                      {ad.description}
                    </p>

                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-teal-50 text-teal-800 text-xs font-semibold rounded-lg uppercase">
                      <Car className="w-3.5 h-3.5" />
                      <span>{ad.vehicleTypeRequired}</span>
                    </div>
                  </div>
                </div>

                {/* Responsive Metadata Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-sm">
                  <div className="flex items-center gap-2 text-slate-700 min-w-0">
                    <MapPin className="w-4 h-4 text-teal-700 shrink-0" />
                    <span className="font-medium truncate">{ad.targetArea}</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-700 font-bold min-w-0">
                    <Wallet className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      ₹{Number(ad.budget || 0).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700 font-medium min-w-0">
                    <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="truncate">
                      {ad.duration}{" "}
                      {Number(ad.duration) === 1 ? "Month" : "Months"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Poster Lightbox Modal */}
      {previewPoster && (
        <div
          onClick={() => setPreviewPoster(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200"
          >
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
              <p className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {previewPoster.title}
              </p>
              <button
                type="button"
                onClick={() => setPreviewPoster(null)}
                aria-label="Close preview"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-slate-100 flex items-center justify-center">
              <img
                src={previewPoster.url}
                alt={previewPoster.title}
                className="max-h-[75vh] w-auto rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CampaignList;
