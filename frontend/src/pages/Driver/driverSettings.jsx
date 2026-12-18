import React, { useState, useEffect, useContext, useCallback, useRef } from "react";
import toast from "react-hot-toast";
import { gsap } from "gsap";
import {
  User,
  Mail,
  Phone,
  Car,
  FileText,
  ShieldCheck,
  Edit3,
  Save,
  X,
  LogOut,
  ExternalLink,
  MapPin,
  Bell,
  RefreshCw,
  Calendar,
  CheckCircle2,
  Clock,
  Volume2,
  VolumeX,
} from "lucide-react";
import API from "../../api/axios";
import { AppContext } from "../../context/appContext";

const DriverSettings = ({ onNavigateTab, onLogout }) => {
  const {
    user,
    setUser,
    driverJobs = [],
    notificationSoundEnabled = true,
    toggleNotificationSound,
  } = useContext(AppContext);

  const [profile, setProfile] = useState(user || {});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    vehicleType: user?.vehicleType || "auto",
    vehicleNumber: user?.vehicleNumber || "",
    drivingLicenseUrl: user?.drivingLicenseUrl || "",
    rcUrl: user?.rcUrl || "",
  });

  const [gpsPermission, setGpsPermission] = useState("checking");
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem("driver_settings_prefs");
      return saved
        ? JSON.parse(saved)
        : { proofAlerts: true, payoutAlerts: true };
    } catch {
      return { proofAlerts: true, payoutAlerts: true };
    }
  });

  const containerRef = useRef(null);

  const syncFormFromProfile = useCallback((doc) => {
    setFormData({
      name: doc?.name || "",
      phone: doc?.phone || "",
      vehicleType: doc?.vehicleType || "auto",
      vehicleNumber: doc?.vehicleNumber || "",
      drivingLicenseUrl: doc?.drivingLicenseUrl || "",
      rcUrl: doc?.rcUrl || "",
    });
  }, []);

  const fetchProfile = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      else setLoading(true);

      try {
        const res = await API.get("/auth/driver/profile");
        if (res.data?.success && res.data.driver) {
          setProfile(res.data.driver);
          syncFormFromProfile(res.data.driver);
          if (setUser) {
            setUser(res.data.driver);
            localStorage.setItem("user", JSON.stringify(res.data.driver));
          }
        }
      } catch (error) {
        console.error("Fetch driver profile error:", error);
        if (user) {
          setProfile(user);
          syncFormFromProfile(user);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [setUser, syncFormFromProfile, user],
  );

  useEffect(() => {
    fetchProfile(false);
    // Only run initial fetch on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "geolocation" })
        .then((status) => setGpsPermission(status.state))
        .catch(() => setGpsPermission("prompt"));
    } else {
      setGpsPermission("available");
    }
  }, []);

  useEffect(() => {
    if (loading || !containerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        containerRef.current.children,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: "power3.out" },
      );
    });
    return () => ctx.revert();
  }, [loading]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const formatted =
      name === "vehicleNumber" ? value.toUpperCase() : value;
    setFormData((prev) => ({ ...prev, [name]: formatted }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim() || !formData.vehicleNumber.trim()) {
      toast.error("Name, phone, and vehicle number are required.");
      return;
    }

    setSaving(true);
    try {
      const res = await API.patch("/auth/driver/profile", formData);
      if (res.data?.success && res.data.driver) {
        setProfile(res.data.driver);
        syncFormFromProfile(res.data.driver);
        if (setUser) {
          setUser(res.data.driver);
          localStorage.setItem("user", JSON.stringify(res.data.driver));
        }
        setIsEditing(false);
        toast.success("Profile updated successfully!");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  const togglePref = (key) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem("driver_settings_prefs", JSON.stringify(next));
      return next;
    });
  };

  const driverName = profile?.name || user?.name || "Driver Partner";
  const driverInitials =
    driverName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "DP";

  const activeJobsCount = Array.isArray(driverJobs)
    ? driverJobs.filter((j) => j.status === "running" || j.status === "approved")
        .length
    : 0;

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col items-center justify-center py-24 space-y-3">
        <div className="w-8 h-8 border-4 border-blue-700 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs sm:text-sm font-medium text-slate-500">
          Loading driver profile and settings...
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="space-y-4 sm:space-y-6">
      {/* Row 1: Profile Header Card */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start justify-between gap-3 min-w-0 flex-1">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-blue-700 text-white font-bold text-base sm:text-lg flex items-center justify-center shrink-0">
              {driverInitials}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-xl font-bold text-slate-900 truncate">
                  {driverName}
                </h2>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    profile?.isKycVerified !== false
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-amber-700 border-amber-200"
                  }`}
                >
                  <ShieldCheck className="w-3 h-3 shrink-0" />
                  <span>
                    {profile?.isKycVerified !== false
                      ? "KYC Verified"
                      : "KYC Pending"}
                  </span>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs text-slate-500">
                <span className="truncate">{profile?.email || "driver@transitads.in"}</span>
                {profile?.createdAt && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    Joined{" "}
                    {new Date(profile.createdAt).toLocaleDateString("en-IN", {
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchProfile(true)}
            disabled={refreshing}
            aria-label="Refresh profile"
            className="md:hidden p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-700 border border-slate-200 transition-colors shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2.5 w-full md:w-auto shrink-0">
          {!isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all active:scale-95"
            >
              <Edit3 className="w-4 h-4 shrink-0" />
              <span>Edit Profile</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                syncFormFromProfile(profile);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold transition-colors"
            >
              <X className="w-4 h-4 shrink-0" />
              <span>Cancel</span>
            </button>
          )}

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200/70 text-xs sm:text-sm font-semibold transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>

          <button
            type="button"
            onClick={() => fetchProfile(true)}
            disabled={refreshing}
            aria-label="Refresh profile"
            className="hidden md:inline-flex items-center justify-center p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-700 border border-slate-200 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      </section>

      {/* Row 2: Responsive 12-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        {/* Left: Personal & Vehicle Details */}
        <section className="lg:col-span-7 h-full bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Personal &amp; Vehicle Information
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Used for campaign eligibility, wrap sizing, and payout verification.
                </p>
              </div>
              {isEditing && (
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold">
                  Editing
                </span>
              )}
            </div>

            <form id="driver-settings-form" onSubmit={handleSaveProfile} className="pt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-700" />
                    <span>Full Name</span>
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 text-slate-900 outline-none focus:bg-white focus:border-blue-600"
                    />
                  ) : (
                    <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-900">
                      {profile?.name || "Not provided"}
                    </div>
                  )}
                </div>

                {/* Email (read-only) */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-blue-700" />
                    <span>Email Address</span>
                  </label>
                  <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-600 truncate">
                    {profile?.email || "Not available"}
                  </div>
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-blue-700" />
                    <span>Phone Number</span>
                  </label>
                  {isEditing ? (
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          phone: e.target.value.replace(/\D/g, ""),
                        }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 text-slate-900 outline-none focus:bg-white focus:border-blue-600"
                    />
                  ) : (
                    <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-900">
                      {profile?.phone || "Not provided"}
                    </div>
                  )}
                </div>

                {/* Vehicle Type */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-blue-700" />
                    <span>Vehicle Type</span>
                  </label>
                  {isEditing ? (
                    <select
                      name="vehicleType"
                      value={formData.vehicleType}
                      onChange={handleInputChange}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 text-slate-900 outline-none focus:bg-white focus:border-blue-600 capitalize"
                    >
                      <option value="auto">Auto Rickshaw</option>
                      <option value="cab">Cab / Taxi</option>
                      <option value="bus">City Bus</option>
                      <option value="truck">Commercial Truck</option>
                    </select>
                  ) : (
                    <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-900 capitalize">
                      {profile?.vehicleType || "Not specified"}
                    </div>
                  )}
                </div>

                {/* Vehicle Plate Number */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-blue-700" />
                    <span>Vehicle Plate Number</span>
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="vehicleNumber"
                      required
                      value={formData.vehicleNumber}
                      onChange={handleInputChange}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 text-slate-900 uppercase outline-none focus:bg-white focus:border-blue-600"
                    />
                  ) : (
                    <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-sm font-semibold text-slate-900 uppercase">
                      {profile?.vehicleNumber || "Not specified"}
                    </div>
                  )}
                </div>

                {/* Driving License & RC Document URLs */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Driving License URL
                  </label>
                  {isEditing ? (
                    <input
                      type="url"
                      name="drivingLicenseUrl"
                      value={formData.drivingLicenseUrl}
                      onChange={handleInputChange}
                      placeholder="https://..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 text-slate-900 outline-none focus:bg-white focus:border-blue-600"
                    />
                  ) : profile?.drivingLicenseUrl ? (
                    <a
                      href={profile.drivingLicenseUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-100 text-sm font-semibold text-blue-700 transition-colors"
                    >
                      <span className="truncate">View License Document</span>
                      <ExternalLink className="w-4 h-4 shrink-0" />
                    </a>
                  ) : (
                    <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-400">
                      Not uploaded
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    RC Document URL
                  </label>
                  {isEditing ? (
                    <input
                      type="url"
                      name="rcUrl"
                      value={formData.rcUrl}
                      onChange={handleInputChange}
                      placeholder="https://..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 text-slate-900 outline-none focus:bg-white focus:border-blue-600"
                    />
                  ) : profile?.rcUrl ? (
                    <a
                      href={profile.rcUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-100 text-sm font-semibold text-blue-700 transition-colors"
                    >
                      <span className="truncate">View RC Document</span>
                      <ExternalLink className="w-4 h-4 shrink-0" />
                    </a>
                  ) : (
                    <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-400">
                      Not uploaded
                    </div>
                  )}
                </div>
              </div>

              {isEditing && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white text-sm font-semibold shadow-sm transition-colors"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? "Saving..." : "Save Changes"}</span>
                  </button>
                </div>
              )}
            </form>
          </div>
        </section>

        {/* Right: Tracking, Preferences & Account Status */}
        <section className="lg:col-span-5 h-full flex flex-col gap-4 sm:gap-5">
          {/* Telemetry & Account Status Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-sm space-y-3.5">
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              Account &amp; GPS Telemetry
            </h3>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-slate-900">
                    Location Permission
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Required for live campaign verification
                  </p>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase shrink-0 ${
                  gpsPermission === "granted" || gpsPermission === "available"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                {gpsPermission}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Active Wraps
                </p>
                <p className="text-lg font-bold text-slate-900 mt-1 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{activeJobsCount}</span>
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Proof Cycle
                </p>
                <p className="text-lg font-bold text-slate-900 mt-1 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-blue-700" />
                  <span>7 Days</span>
                </p>
              </div>
            </div>
          </div>

          {/* Notification Preferences Card */}
          <div className="flex-1 bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-4">
            <div className="space-y-3.5">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-blue-700" />
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Notification Preferences
                </h3>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={notificationSoundEnabled}
                  onClick={toggleNotificationSound}
                  className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-100 flex items-center justify-between gap-3 text-left transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        notificationSoundEnabled
                          ? "bg-blue-50 text-blue-700"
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
                      <p className="text-xs sm:text-sm font-semibold text-slate-900">
                        Notification Sound
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {notificationSoundEnabled
                          ? "Soft chime enabled for alerts & popups"
                          : "Muted for incoming alerts"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                      notificationSoundEnabled ? "bg-blue-700" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                        notificationSoundEnabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </span>
                </button>

                <label className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3 cursor-pointer">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-slate-900">
                      Proof Review Updates
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Real-time status alerts when proofs are checked
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={prefs.proofAlerts}
                    onClick={() => togglePref("proofAlerts")}
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                      prefs.proofAlerts ? "bg-blue-700" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                        prefs.proofAlerts ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </label>

                <label className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3 cursor-pointer">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-slate-900">
                      Milestone &amp; Payout Alerts
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Notify when weekly earnings are credited
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={prefs.payoutAlerts}
                    onClick={() => togglePref("payoutAlerts")}
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                      prefs.payoutAlerts ? "bg-blue-700" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                        prefs.payoutAlerts ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </label>
              </div>
            </div>

            {onNavigateTab && (
              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onNavigateTab("wallet")}
                  className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 text-xs font-semibold transition-colors"
                >
                  Open Wallet
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab("proofs")}
                  className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 text-xs font-semibold transition-colors"
                >
                  Open Proofs
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default DriverSettings;
