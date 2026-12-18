import React, { useState, useEffect, useContext, useCallback, useRef } from "react";
import toast from "react-hot-toast";
import { gsap } from "gsap";
import {
  Building2,
  Mail,
  Phone,
  FileText,
  Briefcase,
  ShieldCheck,
  Bell,
  RefreshCw,
  LogOut,
  ArrowRight,
  Radio,
  Volume2,
  VolumeX,
} from "lucide-react";
import API from "../../api/axios";
import { AppContext } from "../../context/appContext";

const CompanySettings = ({ onNavigateTab, onLogout }) => {
  const {
    user,
    setUser,
    campaigns = [],
    applications = [],
    isSocketConnected = false,
    notificationSoundEnabled = true,
    toggleNotificationSound,
  } = useContext(AppContext);

  const [profile, setProfile] = useState(user || {});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem("company_settings_prefs");
      return saved
        ? JSON.parse(saved)
        : { requestAlerts: true, proofAlerts: true, trackingAlerts: true };
    } catch {
      return { requestAlerts: true, proofAlerts: true, trackingAlerts: true };
    }
  });

  const containerRef = useRef(null);

  const fetchCompanyProfile = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await API.get("/auth/driver/me");
        if (res.data?.user) {
          setProfile(res.data.user);
          if (setUser) {
            setUser(res.data.user);
            localStorage.setItem("user", JSON.stringify(res.data.user));
          }
        }
      } catch (error) {
        console.error("Fetch company profile error:", error);
        if (user) setProfile(user);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [setUser, user],
  );

  useEffect(() => {
    fetchCompanyProfile(false);
    // Initial profile load on mount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (loading || !containerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".settings-panel",
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.38,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform",
        },
      );
    }, containerRef);
    return () => ctx.revert();
  }, [loading]);

  const togglePref = (key) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem("company_settings_prefs", JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      toast.success("Notification preference updated");
      return next;
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 space-y-3">
        <div className="w-9 h-9 border-4 border-teal-700 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm sm:text-base font-medium text-slate-500">
          Loading company settings...
        </p>
      </div>
    );
  }

  const companyName = profile?.companyName || user?.companyName || "Enterprise Brand";
  const initials =
    companyName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "CO";

  const activeCampaignCount = campaigns.filter(
    (c) => String(c.status || "").toLowerCase() === "active",
  ).length;
  const approvedVehiclesCount = applications.filter((a) =>
    ["approved", "running"].includes(String(a.status || "").toLowerCase()),
  ).length;

  return (
    <div ref={containerRef} className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Header Row */}
      <div className="settings-panel flex flex-col sm:flex-row sm:items-center justify-between gap-3 opacity-0">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Account &amp; Brand Settings
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Review verified company registration details, live alerts, and workspace controls.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchCompanyProfile(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-semibold shadow-sm transition-colors self-start sm:self-center disabled:opacity-60"
        >
          <RefreshCw
            className={`w-4 h-4 text-teal-700 ${refreshing ? "animate-spin" : ""}`}
          />
          <span>Refresh Profile</span>
        </button>
      </div>

      {/* Top Identity Banner Card */}
      <div className="settings-panel bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 opacity-0">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-teal-800 text-white text-lg sm:text-xl font-bold flex items-center justify-center shrink-0 shadow-sm">
            {initials}
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
                {companyName}
              </h3>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Brand
              </span>
            </div>
            <p className="text-sm text-slate-600 truncate">
              {profile?.email || "No email on file"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
            <p className="text-xs text-slate-500">Active Ads</p>
            <p className="text-base sm:text-lg font-bold text-teal-800">
              {activeCampaignCount}
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-center">
            <p className="text-xs text-slate-500">Wrapped Fleet</p>
            <p className="text-base sm:text-lg font-bold text-slate-900">
              {approvedVehiclesCount}
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Details + Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        {/* Left: Registered Company Information */}
        <div className="settings-panel lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm space-y-5 min-w-0 opacity-0">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 pb-3 border-b border-slate-100">
            Business Registration Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-teal-700" />
                Company Name
              </p>
              <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                {companyName}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-teal-700" />
                Business Type
              </p>
              <p className="text-sm sm:text-base font-semibold text-slate-900 capitalize truncate">
                {profile?.businessType || "Enterprise"}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-teal-700" />
                Business Email
              </p>
              <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                {profile?.email || "N/A"}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-teal-700" />
                Contact Phone
              </p>
              <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                {profile?.phone || "N/A"}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-teal-700" />
                GSTIN
              </p>
              <p className="text-sm sm:text-base font-mono font-bold text-slate-900 uppercase truncate">
                {profile?.gstin || "N/A"}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 space-y-1">
              <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
                Registration No.
              </p>
              <p className="text-sm sm:text-base font-mono font-semibold text-slate-900 truncate">
                {profile?.businessRegistrationNumber || "N/A"}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Alert Preferences & Account Actions */}
        <div className="settings-panel lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-5 min-w-0 opacity-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <Bell className="w-5 h-5 text-teal-700" />
                <span>Real-Time Alerts</span>
              </h3>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                  isSocketConnected
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                {isSocketConnected ? "Live" : "Offline"}
              </span>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                role="switch"
                aria-checked={notificationSoundEnabled}
                onClick={toggleNotificationSound}
                className="w-full flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50/80 hover:bg-slate-100/70 border border-slate-100 transition-colors text-left"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      notificationSoundEnabled
                        ? "bg-teal-50 text-teal-700"
                        : "bg-slate-200/70 text-slate-500"
                    }`}
                  >
                    {notificationSoundEnabled ? (
                      <Volume2 className="w-4 h-4" />
                    ) : (
                      <VolumeX className="w-4 h-4" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-semibold text-slate-900">
                      Notification Sound
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500">
                      {notificationSoundEnabled
                        ? "Soft chime enabled for alerts"
                        : "Muted for incoming alerts"}
                    </p>
                  </div>
                </div>
                <span
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                    notificationSoundEnabled
                      ? "bg-teal-700 justify-end"
                      : "bg-slate-300 justify-start"
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                </span>
              </button>

              {[
                {
                  key: "requestAlerts",
                  title: "Driver Wrap Requests",
                  desc: "Alert when drivers apply to your ads",
                },
                {
                  key: "proofAlerts",
                  title: "Inspection Proof Uploads",
                  desc: "Alert when weekly proofs arrive",
                },
                {
                  key: "trackingAlerts",
                  title: "Fleet GPS Telemetry",
                  desc: "Live movement updates on map",
                },
              ].map((item) => {
                const enabled = Boolean(prefs[item.key]);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => togglePref(item.key)}
                    className="w-full flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50/80 hover:bg-slate-100/70 border border-slate-100 transition-colors text-left"
                  >
                    <div className="min-w-0">
                      <p className="text-sm sm:text-base font-semibold text-slate-900">
                        {item.title}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-500">
                        {item.desc}
                      </p>
                    </div>
                    <span
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                        enabled ? "bg-teal-700 justify-end" : "bg-slate-300 justify-start"
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-100">
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab("verifying")}
                className="w-full inline-flex items-center justify-between px-4 py-3 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200/80 text-sm sm:text-base font-semibold transition-colors"
              >
                <span>Open Proof Verification Queue</span>
                <ArrowRight className="w-4 h-4 text-teal-700" />
              </button>
            )}

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-50 hover:bg-red-600 text-red-600 hover:text-white border border-red-200/80 text-sm sm:text-base font-semibold transition-all"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanySettings;
