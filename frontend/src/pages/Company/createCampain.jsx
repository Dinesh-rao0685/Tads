import React, { useState, useEffect, useRef, useContext } from "react";
import API from "../../api/axios.js";
import toast from "react-hot-toast";
import { gsap } from "gsap";
import {
  Image as ImageIcon,
  ArrowRight,
  Loader2,
  Sparkles,
  AlertCircle,
  MapPin,
} from "lucide-react";
import { AppContext } from "../../context/appContext.jsx";

const VEHICLE_OPTIONS = [
  { value: "cab", label: "Cab" },
  { value: "auto", label: "Auto" },
  { value: "bus", label: "Bus" },
  { value: "truck", label: "Truck" },
];

const DURATION_OPTIONS = [
  { value: "1", label: "1 Month" },
  { value: "3", label: "3 Months" },
  { value: "6", label: "6 Months" },
  { value: "12", label: "12 Months" },
];

const BUDGET_PRESETS = ["25000", "50000", "100000"];

const CreateCampaign = ({ setActiveTab, initialPosterUrl = "" }) => {
  const [loading, setLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { fetchCompanyCampaigns } = useContext(AppContext);
  const containerRef = useRef(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    posterUrl: initialPosterUrl || "",
    duration: "1",
    budget: "",
    vehicleTypeRequired: "cab",
    targetArea: "",
  });

  useEffect(() => {
    if (initialPosterUrl) {
      setImageError(false);
      setFormData((prev) => ({ ...prev, posterUrl: initialPosterUrl }));
    }
  }, [initialPosterUrl]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".launch-panel",
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        },
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "posterUrl") setImageError(false);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await API.post("/auth/campaign/create", formData);
      if (response.data.success) {
        toast.success("Campaign Launched Successfully!");
        await fetchCompanyCampaigns(true);
        setActiveTab("campaigns");
      }
    } catch (error) {
      console.error("Campaign Creation Error:", error);
      toast.error(
        error.response?.data?.message ||
          "Failed to broadcast campaign. Please check backend configuration.",
      );
    } finally {
      setLoading(false);
    }
  };

  const parsedBudget = Number(formData.budget || 0);
  const hasValidPreview = Boolean(formData.posterUrl.trim()) && !imageError;

  return (
    <div ref={containerRef} className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Top Heading Row (No extra box or horizontal padding) */}
      <div className="launch-panel flex flex-col sm:flex-row sm:items-end justify-between gap-3 opacity-0">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Launch New Campaign
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Set your target corridors, vehicle type, budget, and ad banner for drivers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab("campaign")}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200/80 text-sm font-semibold transition-colors shrink-0 w-full sm:w-auto"
        >
          <Sparkles className="w-4 h-4 text-teal-700 shrink-0" />
          <span>Create Banner with AI</span>
        </button>
      </div>

      {/* Main Responsive Layout: Full Width Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="launch-panel lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm space-y-5 min-w-0 opacity-0"
        >
          <div>
            <label className="block text-sm sm:text-base font-semibold text-slate-800 mb-2">
              Campaign Title
            </label>
            <input
              type="text"
              name="title"
              required
              placeholder="e.g., Summer City Wrap Campaign"
              className="w-full px-4 py-3 text-base rounded-xl !bg-slate-50/70 border !border-slate-200 outline-none focus:!bg-white focus:!border-teal-700 focus:ring-2 focus:ring-teal-700/15 !text-slate-900 transition-all"
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm sm:text-base font-semibold text-slate-800 mb-2">
              Target Area / Routes
            </label>
            <input
              type="text"
              name="targetArea"
              required
              placeholder="e.g., Malviya Nagar, C-Scheme, Mansarovar (Jaipur)"
              className="w-full px-4 py-3 text-base rounded-xl !bg-slate-50/70 border !border-slate-200 outline-none focus:!bg-white focus:!border-teal-700 focus:ring-2 focus:ring-teal-700/15 !text-slate-900 transition-all"
              value={formData.targetArea}
              onChange={handleChange}
            />
          </div>

          {/* Vehicle Type */}
          <div>
            <label className="block text-sm sm:text-base font-semibold text-slate-800 mb-2">
              Vehicle Type
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {VEHICLE_OPTIONS.map((option) => {
                const isSelected = formData.vehicleTypeRequired === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        vehicleTypeRequired: option.value,
                      }))
                    }
                    className={`py-2.5 px-3 rounded-xl text-sm sm:text-base font-semibold border transition-all ${
                      isSelected
                        ? "bg-teal-700 text-white border-teal-700 shadow-sm"
                        : "bg-slate-50/70 text-slate-700 border-slate-200 hover:border-teal-300 hover:bg-white"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Budget & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label className="text-sm sm:text-base font-semibold text-slate-800">
                  Total Budget (₹)
                </label>
                <div className="flex items-center gap-1.5">
                  {BUDGET_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, budget: preset }))
                      }
                      className={`px-2 py-0.5 rounded-md text-xs font-semibold transition-colors ${
                        formData.budget === preset
                          ? "bg-teal-700 text-white"
                          : "bg-slate-100 hover:bg-teal-50 text-slate-600 hover:text-teal-800"
                      }`}
                    >
                      ₹{Number(preset) / 1000}K
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="number"
                name="budget"
                required
                min="1000"
                placeholder="e.g., 75000"
                className="w-full px-4 py-3 text-base rounded-xl !bg-slate-50/70 border !border-slate-200 outline-none focus:!bg-white focus:!border-teal-700 focus:ring-2 focus:ring-teal-700/15 !text-slate-900 transition-all"
                value={formData.budget}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm sm:text-base font-semibold text-slate-800 mb-2">
                Duration
              </label>
              <select
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                className="w-full px-4 py-3 text-base rounded-xl !bg-slate-50/70 border !border-slate-200 outline-none focus:!bg-white focus:!border-teal-700 focus:ring-2 focus:ring-teal-700/15 !text-slate-900 transition-all cursor-pointer"
              >
                {DURATION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Poster URL */}
          <div>
            <label className="block text-sm sm:text-base font-semibold text-slate-800 mb-2">
              Ad Banner Poster URL
            </label>
            <input
              type="url"
              name="posterUrl"
              required
              placeholder="https://example.com/banners/ad-design.png"
              className="w-full px-4 py-3 text-base sm:text-sm rounded-xl !bg-slate-50/70 border !border-slate-200 outline-none focus:!bg-white focus:!border-teal-700 focus:ring-2 focus:ring-teal-700/15 !text-slate-900 font-mono transition-all"
              value={formData.posterUrl}
              onChange={handleChange}
            />
            {imageError && formData.posterUrl.trim() && (
              <p className="mt-2 text-sm text-amber-700 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Could not load image from this URL. Check the direct image link.</span>
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm sm:text-base font-semibold text-slate-800 mb-2">
              Campaign Guidelines
            </label>
            <textarea
              name="description"
              required
              rows="4"
              placeholder="Share wrap placement details, preferred routes, or terms for drivers..."
              className="w-full px-4 py-3 text-base rounded-xl bg-slate-50/70 border border-slate-200 outline-none focus:bg-white focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 text-slate-900 resize-none transition-all"
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-700 hover:bg-teal-800 text-white font-semibold py-3.5 px-6 rounded-xl shadow-sm transition-all text-base flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99]"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Publishing Campaign...</span>
              </>
            ) : (
              <>
                <span>Publish Campaign</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        {/* Preview Card */}
        <aside className="launch-panel lg:col-span-5 lg:sticky lg:top-4 bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm space-y-4 min-w-0 opacity-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Driver Card Preview
            </h3>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs sm:text-sm font-semibold">
              Active
            </span>
          </div>

          <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center">
            {hasValidPreview ? (
              <img
                src={formData.posterUrl}
                alt="Campaign poster preview"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center px-4 space-y-1.5">
                <ImageIcon className="w-8 h-8 text-slate-400 mx-auto" />
                <p className="text-sm text-slate-500">
                  Banner preview appears here
                </p>
              </div>
            )}

            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/75 text-white text-xs font-semibold uppercase backdrop-blur-sm">
              {formData.vehicleTypeRequired}
            </span>
          </div>

          <div className="space-y-2">
            <h4 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
              {formData.title.trim() || "Campaign Title"}
            </h4>
            <p className="text-sm sm:text-base text-slate-600 line-clamp-3 break-words">
              {formData.description.trim() ||
                "Your wrap guidelines and route expectations will appear here for drivers."}
            </p>
            <p className="text-sm sm:text-base text-slate-700 flex items-center gap-1.5 pt-1 min-w-0">
              <MapPin className="w-4 h-4 text-teal-700 shrink-0" />
              <span className="truncate">
                {formData.targetArea.trim() || "Target area / corridors"}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
            <div>
              <p className="text-xs sm:text-sm text-slate-500">Total Budget</p>
              <p className="text-base sm:text-lg font-bold text-emerald-700 mt-0.5 truncate">
                ₹{parsedBudget > 0 ? parsedBudget.toLocaleString("en-IN") : "0"}
              </p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-slate-500">Duration</p>
              <p className="text-base sm:text-lg font-bold text-slate-900 mt-0.5 truncate">
                {formData.duration}{" "}
                {Number(formData.duration) === 1 ? "Month" : "Months"}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CreateCampaign;
