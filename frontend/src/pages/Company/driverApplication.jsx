import React, { useState, useEffect, useRef, useContext, useMemo } from "react";
import API from "../../api/axios";
import toast from "react-hot-toast";
import { gsap } from "gsap";
import {
  Users,
  Phone,
  Car,
  Hash,
  Check,
  X,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { AppContext } from "../../context/appContext";

const FILTER_TABS = ["all", "pending", "approved", "rejected"];

const DriverApplications = ({ searchQuery = "" }) => {
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const {
    applications = [],
    appsLoading,
    fetchDriverApplications,
    setApplications,
  } = useContext(AppContext);
  const listRef = useRef(null);

  const statusCounts = useMemo(() => {
    const counts = { all: applications.length, pending: 0, approved: 0, rejected: 0 };
    applications.forEach((app) => {
      const s = String(app.status || "pending").toLowerCase();
      if (s === "pending") counts.pending += 1;
      else if (s === "approved" || s === "running") counts.approved += 1;
      else if (s === "rejected") counts.rejected += 1;
    });
    return counts;
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      const normalized = String(app.status || "pending").toLowerCase();
      if (statusFilter === "approved") {
        if (normalized !== "approved" && normalized !== "running") return false;
      } else if (statusFilter !== "all" && normalized !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const driverName = `${app.driverId?.fullname?.firstname || ""} ${
        app.driverId?.name || ""
      }`.toLowerCase();
      return (
        driverName.includes(q) ||
        app.campaignId?.title?.toLowerCase().includes(q) ||
        app.driverId?.vehicleNumber?.toLowerCase().includes(q) ||
        app.driverId?.vehicleType?.toLowerCase().includes(q)
      );
    });
  }, [applications, statusFilter, searchQuery]);

  useEffect(() => {
    if (!listRef.current || appsLoading) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".request-card",
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.34,
          stagger: 0.05,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
    }, listRef);
    return () => ctx.revert();
  }, [filteredApplications.length, statusFilter, appsLoading]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDriverApplications(true);
    setRefreshing(false);
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      setActionLoadingId(id);
      const response = await API.put(`/auth/assignment/statusUpdate/${id}`, {
        status: newStatus,
      });

      if (response.data.success) {
        toast.success(`Application ${newStatus}!`);
        await fetchDriverApplications(true);
        setApplications((prev) =>
          prev.map((app) =>
            app._id === id ? { ...app, status: newStatus } : app,
          ),
        );
      }
    } catch (error) {
      console.error("Status Update Error:", error);
      toast.error(
        error.response?.data?.message || "Failed to update application status.",
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  if (appsLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3">
        <div className="w-9 h-9 border-4 border-teal-700 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm sm:text-base font-medium text-slate-500">
          Loading driver requests...
        </p>
      </div>
    );
  }

  return (
    <div ref={listRef} className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Header & Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Driver Requests
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Review driver profiles and vehicle plates before assigning campaign wraps.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="grid grid-cols-4 sm:inline-flex bg-slate-100 p-1 rounded-xl gap-1">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-2.5 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold capitalize transition-all text-center whitespace-nowrap ${
                  statusFilter === tab
                    ? "bg-white text-teal-800 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab} ({statusCounts[tab]})
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs sm:text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
          >
            <RefreshCw
              className={`w-4 h-4 text-teal-700 ${refreshing ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredApplications.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-8 sm:p-12 text-center space-y-3 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto">
            <Users className="w-7 h-7" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            No Applications Found
          </h3>
          <p className="text-sm sm:text-base text-slate-500 max-w-md mx-auto">
            {applications.length === 0
              ? "When drivers apply to join your active wrap campaigns, their requests appear here."
              : "No applications match your current filter or search."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-5">
          {filteredApplications.map((app) => {
            const fullDriverName =
              `${app.driverId?.fullname?.firstname || ""} ${
                app.driverId?.name || "Driver Partner"
              }`.trim() || "Driver Partner";
            const initials = fullDriverName
              .split(" ")
              .filter(Boolean)
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2);
            const normalizedStatus = String(app.status || "pending").toLowerCase();
            const isApproved =
              normalizedStatus === "approved" || normalizedStatus === "running";

            return (
              <div
                key={app._id}
                className="request-card bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-4 hover:border-teal-200 hover:shadow-md transition-all min-w-0"
              >
                <div className="space-y-4">
                  {/* Top Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-teal-50 text-teal-800 border border-teal-200/80 font-bold text-sm flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                          {fullDriverName}
                        </h3>
                        <p className="text-xs sm:text-sm font-semibold text-teal-700 truncate">
                          {app.campaignId?.title || "Campaign"}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs sm:text-sm font-semibold capitalize shrink-0 ${
                        normalizedStatus === "pending"
                          ? "bg-amber-50 text-amber-800"
                          : isApproved
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          normalizedStatus === "pending"
                            ? "bg-amber-500"
                            : isApproved
                              ? "bg-emerald-500"
                              : "bg-red-500"
                        }`}
                      />
                      {app.status}
                    </span>
                  </div>

                  {/* Driver & Vehicle Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-sm">
                    <a
                      href={app.driverId?.phone ? `tel:${app.driverId.phone}` : undefined}
                      className="flex items-center gap-2 text-slate-700 hover:text-teal-700 font-medium min-w-0"
                    >
                      <Phone className="w-4 h-4 text-teal-700 shrink-0" />
                      <span className="truncate">{app.driverId?.phone || "N/A"}</span>
                    </a>
                    <div className="flex items-center gap-2 text-slate-700 capitalize font-medium min-w-0">
                      <Car className="w-4 h-4 text-slate-500 shrink-0" />
                      <span className="truncate">
                        {app.driverId?.vehicleType ||
                          app.campaignId?.vehicleTypeRequired ||
                          "Vehicle"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-900 font-mono font-semibold uppercase min-w-0">
                      <Hash className="w-4 h-4 text-slate-500 shrink-0" />
                      <span className="truncate">
                        {app.driverId?.vehicleNumber || "N/A"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons when Pending */}
                {normalizedStatus === "pending" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      disabled={actionLoadingId === app._id}
                      onClick={() => handleStatusUpdate(app._id, "rejected")}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white font-semibold text-sm sm:text-base rounded-xl border border-red-200/80 transition-all disabled:opacity-50"
                    >
                      <X className="w-4 h-4" />
                      <span>Reject</span>
                    </button>
                    <button
                      type="button"
                      disabled={actionLoadingId === app._id}
                      onClick={() => handleStatusUpdate(app._id, "approved")}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm sm:text-base rounded-xl shadow-sm transition-all disabled:opacity-50"
                    >
                      {actionLoadingId === app._id ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Updating...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Approve</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DriverApplications;
