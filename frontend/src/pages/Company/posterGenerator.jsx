import React, { useState, useEffect, useRef } from "react";
import API from "../../api/axios";
import { toast } from "react-hot-toast";
import { gsap } from "gsap";
import {
  Download,
  Wand2,
  Image as ImageIcon,
  Loader2,
  Copy,
  Check,
  Expand,
  X,
  RotateCcw,
  ArrowRight,
  Eraser,
  Scan,
} from "lucide-react";

const VEHICLE_FORMATS = [
  {
    id: "cab",
    label: "Cab",
    aspectClass: "aspect-[4/3]",
    sizeLabel: "4:3 • 1200×900",
    textScaleLabel: "Medium-Large Text",
  },
  {
    id: "auto",
    label: "Auto",
    aspectClass: "aspect-square",
    sizeLabel: "1:1 • 1024×1024",
    textScaleLabel: "Compact Bold Text",
  },
  {
    id: "bus",
    label: "Bus",
    aspectClass: "aspect-[16/9]",
    sizeLabel: "16:9 • 1600×900",
    textScaleLabel: "Wide Large Headline",
  },
  {
    id: "truck",
    label: "Truck",
    aspectClass: "aspect-[2/1]",
    sizeLabel: "2:1 • 1800×900",
    textScaleLabel: "Extra-Large Billboard Text",
  },
];

const STYLE_PRESETS = [
  {
    id: "minimal",
    label: "Minimal",
    styleSummary: "Clean whitespace • Crisp medium type",
  },
  {
    id: "bold",
    label: "Bold",
    styleSummary: "High-contrast colors • Heavy display type",
  },
  {
    id: "dark",
    label: "Luxury",
    styleSummary: "Dark editorial tones • Refined accents",
  },
  {
    id: "eco",
    label: "Fresh",
    styleSummary: "Bright airy palette • Modern clean type",
  },
];

const QUICK_IDEAS = [
  "Cold coffee brand launch with refreshing splash graphics and bold logo area",
  "Fintech UPI app promotion with crisp teal waves and readable headline space",
  "Organic grocery delivery campaign with fresh produce visuals and clean layout",
];

const PosterGenerator = ({ onUseInCampaign }) => {
  const [prompt, setPrompt] = useState("");
  const [vehicleFormat, setVehicleFormat] = useState("cab");
  const [stylePreset, setStylePreset] = useState("minimal");
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState("");
  const [history, setHistory] = useState([]);
  const [copied, setCopied] = useState(false);
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [previewExpanded, setPreviewExpanded] = useState(false);

  const containerRef = useRef(null);
  const resultRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".studio-panel",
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

  useEffect(() => {
    if (!generatedImage || !resultRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        resultRef.current,
        { opacity: 0, scale: 0.97, y: 8 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.4,
          ease: "power3.out",
          clearProps: "transform",
        },
      );
    });
    return () => ctx.revert();
  }, [generatedImage]);

  const activeFormat =
    VEHICLE_FORMATS.find((v) => v.id === vehicleFormat) || VEHICLE_FORMATS[0];
  const activeStyle =
    STYLE_PRESETS.find((s) => s.id === stylePreset) || STYLE_PRESETS[0];

  const handleGenerate = async () => {
    const trimmed = prompt.trim();
    if (!trimmed) {
      toast.error("Please enter a prompt first.");
      return;
    }

    setLoading(true);
    setCopied(false);
    try {
      // Send clean brand prompt; vehicleFormat & stylePreset determine poster size and typography scale
      const response = await API.post("/auth/company/generate-poster", {
        prompt: trimmed,
        vehicleFormat,
        stylePreset,
      });

      if (response.data.success && response.data.imageUrl) {
        const uri = response.data.imageUrl;
        setGeneratedImage(uri);
        setHistory((prev) => [
          { id: Date.now(), url: uri, label: trimmed },
          ...prev.filter((item) => item.url !== uri),
        ].slice(0, 4));
        toast.success("Poster generated!");
      } else {
        toast.error("Could not generate poster. Please try again.");
      }
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message ||
          "AI Server busy or session expired. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyUri = async () => {
    if (!generatedImage) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(generatedImage);
      } else {
        const el = document.createElement("textarea");
        el.value = generatedImage;
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      setCopied(true);
      toast.success("Poster URI copied!");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Could not copy automatically. Select and copy manually.");
    }
  };

  const handleDownload = async () => {
    if (!generatedImage) return;
    setDownloading(true);
    const ext = generatedImage.includes("svg")
      ? "svg"
      : generatedImage.includes(".png") || generatedImage.startsWith("data:image/png")
        ? "png"
        : "jpg";
    try {
      if (generatedImage.startsWith("data:")) {
        const link = document.createElement("a");
        link.href = generatedImage;
        link.download = `transitads-poster-${Date.now()}.${ext}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const res = await fetch(generatedImage);
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = `transitads-poster-${Date.now()}.${ext}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
      }
      toast.success("Poster downloaded!");
    } catch {
      window.open(generatedImage, "_blank", "noopener,noreferrer");
      toast.success("Opened poster in a new tab.");
    } finally {
      setDownloading(false);
    }
  };

  const handleReset = () => {
    setGeneratedImage("");
    setCopied(false);
  };

  return (
    <div ref={containerRef} className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Top Heading Row matching Launch Section */}
      <div className="studio-panel flex flex-col sm:flex-row sm:items-end justify-between gap-3 opacity-0">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            AI Poster Studio
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Generate wrap banners, download posters, and copy the URI for your campaign.
          </p>
        </div>
      </div>

      {/* Equal-Height Responsive Grid matching Launch Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        {/* LEFT COLUMN: PROMPT & STYLE BUILDER */}
        <div className="studio-panel lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-5 min-w-0 opacity-0">
          <div className="space-y-5">
            {/* Vehicle Format */}
            <div>
              <label className="block text-sm sm:text-base font-semibold text-slate-800 mb-2">
                Vehicle Format
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {VEHICLE_FORMATS.map((item) => {
                  const active = vehicleFormat === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setVehicleFormat(item.id)}
                      className={`py-2.5 px-3 rounded-xl text-sm sm:text-base font-semibold border transition-all ${
                        active
                          ? "bg-teal-700 text-white border-teal-700 shadow-sm"
                          : "bg-slate-50/70 text-slate-700 border-slate-200 hover:border-teal-300 hover:bg-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Visual Style */}
            <div>
              <label className="block text-sm sm:text-base font-semibold text-slate-800 mb-2">
                Visual Style
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {STYLE_PRESETS.map((item) => {
                  const active = stylePreset === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStylePreset(item.id)}
                      className={`py-2.5 px-3 rounded-xl text-sm sm:text-base font-semibold border transition-all ${
                        active
                          ? "bg-teal-700 text-white border-teal-700 shadow-sm"
                          : "bg-slate-50/70 text-slate-700 border-slate-200 hover:border-teal-300 hover:bg-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Prompt Box */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label className="text-sm sm:text-base font-semibold text-slate-800">
                  Poster Prompt
                </label>
                <div className="flex items-center gap-3">
                  {prompt && (
                    <button
                      type="button"
                      onClick={() => setPrompt("")}
                      className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-slate-500 hover:text-slate-800"
                    >
                      <Eraser className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                  <span className="text-xs sm:text-sm text-slate-500 font-medium">
                    {prompt.length}/420
                  </span>
                </div>
              </div>
              <textarea
                maxLength={420}
                rows="4"
                placeholder="Describe your product, colors, and banner text..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full px-4 py-3 text-base rounded-xl bg-slate-50/70 border border-slate-200 outline-none focus:bg-white focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 text-slate-900 resize-none transition-all"
              />
            </div>

            {/* Quick Starter Ideas */}
            <div>
              <p className="text-sm sm:text-base font-semibold text-slate-800 mb-2">
                Quick Ideas
              </p>
              <div className="grid grid-cols-1 gap-2">
                {QUICK_IDEAS.map((idea, idx) => {
                  const isPicked = prompt.trim() === idea;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPrompt(idea)}
                      className={`w-full text-left text-sm sm:text-base px-3.5 py-2.5 rounded-xl border transition-all whitespace-normal break-words leading-snug ${
                        isPicked
                          ? "bg-teal-50 border-teal-600 text-teal-900 font-medium"
                          : "bg-slate-50/70 hover:bg-teal-50/70 text-slate-700 hover:text-teal-900 border-slate-200/80 hover:border-teal-300"
                      }`}
                    >
                      {idea}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-teal-700 hover:bg-teal-800 text-white font-semibold py-3.5 px-6 rounded-xl shadow-sm active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all text-base flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Generating Poster...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-5 h-5" />
                <span>Generate Poster</span>
              </>
            )}
          </button>
        </div>

        {/* RIGHT COLUMN: PREVIEW, DOWNLOAD & URI */}
        <div className="studio-panel lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-4 min-w-0 opacity-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Poster Output
              </h3>
              <div className="flex items-center gap-2">
                {generatedImage && !loading && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reset</span>
                  </button>
                )}
                <span
                  className={`px-2.5 py-1 rounded-full text-xs sm:text-sm font-semibold ${
                    loading
                      ? "bg-amber-50 text-amber-700"
                      : generatedImage
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {loading ? "Generating" : generatedImage ? "Ready" : "Standby"}
                </span>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="animate-pulse">
                <div
                  className={`w-full ${activeFormat.aspectClass} max-h-[340px] bg-slate-200/80 rounded-xl transition-all`}
                />
              </div>
            )}

            {/* Generated State */}
            {generatedImage && !loading && (
              <div ref={resultRef}>
                <button
                  type="button"
                  onClick={() => setPreviewExpanded(true)}
                  className={`relative group w-full ${activeFormat.aspectClass} max-h-[340px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 block transition-all`}
                >
                  <img
                    src={generatedImage}
                    alt="AI Generated Poster"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  {showSafeZone && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-3 sm:inset-4 border-2 border-dashed border-white/90 rounded-lg shadow-[0_0_0_999px_rgba(15,23,42,0.28)] flex items-end justify-start p-2"
                    >
                      <span className="px-2 py-0.5 rounded bg-slate-900/75 text-white text-[11px] font-semibold">
                        Wrap Safe Zone ({activeFormat.sizeLabel})
                      </span>
                    </div>
                  )}
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/75 text-white text-xs sm:text-sm font-semibold backdrop-blur-sm">
                    <Expand className="w-4 h-4" />
                    <span>Full View</span>
                  </span>
                </button>
              </div>
            )}

            {/* Empty State */}
            {!generatedImage && !loading && (
              <div
                className={`relative w-full ${activeFormat.aspectClass} max-h-[340px] border border-dashed border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center text-center bg-slate-50/60 space-y-1.5 overflow-hidden transition-all`}
              >
                {showSafeZone && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3 sm:inset-4 border-2 border-dashed border-teal-600/60 rounded-lg"
                  />
                )}
                <ImageIcon className="w-9 h-9 text-slate-400" />
                <p className="text-base font-semibold text-slate-700">
                  Poster preview appears here
                </p>
                <p className="text-xs sm:text-sm text-slate-500">
                  {activeFormat.sizeLabel} &bull; {activeFormat.textScaleLabel}
                </p>
              </div>
            )}

            {/* Copy URL Bar always positioned cleanly below Poster Preview */}
            <div className="space-y-2 pt-1">
              <label className="block text-sm sm:text-base font-semibold text-slate-800">
                Poster URL
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  readOnly
                  value={generatedImage}
                  placeholder="Generated poster URL will appear here..."
                  onClick={(e) => {
                    if (generatedImage) e.target.select();
                  }}
                  aria-label="Generated poster URL"
                  className="flex-1 min-w-0 px-3.5 py-2.5 text-sm font-mono rounded-xl !bg-slate-50 border !border-slate-200 !text-slate-800 placeholder:text-slate-400 outline-none focus:!border-teal-700 truncate"
                />
                <button
                  type="button"
                  onClick={handleCopyUri}
                  disabled={!generatedImage || loading}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm sm:text-base font-semibold transition-all shrink-0 disabled:opacity-45 disabled:cursor-not-allowed ${
                    copied
                      ? "bg-emerald-600 text-white"
                      : "bg-teal-700 hover:bg-teal-800 text-white"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy URL</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Wrap Safe-Zone Feature + Recent History + Bottom Actions */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80">
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-semibold text-slate-800">
                  Poster Spec ({activeFormat.sizeLabel})
                </p>
                <p className="text-xs sm:text-sm text-slate-500">
                  {activeFormat.textScaleLabel} &bull; {activeStyle.styleSummary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSafeZone((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold border transition-all shrink-0 ${
                  showSafeZone
                    ? "bg-teal-700 text-white border-teal-700 shadow-sm"
                    : "bg-white text-slate-700 border-slate-200 hover:border-teal-300"
                }`}
              >
                <Scan className="w-4 h-4" />
                <span>{showSafeZone ? "Guide On" : "Show Guide"}</span>
              </button>
            </div>

            {history.length > 1 && (
              <div className="space-y-2 pt-3 border-t border-slate-100">
                <p className="text-sm font-semibold text-slate-700">
                  Recent ({history.length})
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setGeneratedImage(item.url);
                        setCopied(false);
                      }}
                      title={item.label}
                      className={`aspect-[16/10] rounded-lg overflow-hidden border-2 transition-all ${
                        generatedImage === item.url
                          ? "border-teal-700 ring-2 ring-teal-700/20"
                          : "border-slate-200 hover:border-slate-400"
                      }`}
                    >
                      <img
                        src={item.url}
                        alt={item.label}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={handleDownload}
                disabled={!generatedImage || loading || downloading}
                className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-base font-semibold py-3.5 px-4 rounded-xl transition-all shadow-sm active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {downloading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>Download</span>
              </button>

              {onUseInCampaign && (
                <button
                  type="button"
                  onClick={() => onUseInCampaign(generatedImage)}
                  disabled={!generatedImage || loading}
                  className="inline-flex items-center justify-center gap-2 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-base font-semibold py-3.5 px-4 rounded-xl transition-all active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <span>Use in Launch Ad</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full-Screen Modal */}
      {previewExpanded && generatedImage && (
        <div
          onClick={() => setPreviewExpanded(false)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200"
          >
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
              <p className="text-base font-bold text-slate-900">Poster Preview</p>
              <button
                type="button"
                onClick={() => setPreviewExpanded(false)}
                aria-label="Close preview"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-slate-100 flex items-center justify-center">
              <img
                src={generatedImage}
                alt="AI Generated Poster Full View"
                className="max-h-[75vh] w-auto rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PosterGenerator;
