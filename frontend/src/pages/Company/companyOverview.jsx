import React, { useState, useEffect, useRef, useContext, useMemo, useCallback } from "react";
import { gsap } from "gsap";
import banner1 from "../../assets/companydash/1.jpg";
import banner2 from "../../assets/companydash/2.jpg";
import {
  Megaphone,
  Wallet,
  Eye,
  Car,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Users,
  BarChart3,
  Clock,
  Mail,
  CheckCircle2,
  Heart,
  MapPin,
  Building2,
} from "lucide-react";
import { AppContext } from "../../context/appContext";

const COMPANY_BANNERS = [
  {
    id: 1,
    image: banner1,
    tag: "Vehicle Wrap Network",
    title: "Put Your Brand on Every City Route",
    subtitle: "Launch high-visibility cab, bus & fleet wrap campaigns across target corridors.",
    ctaText: "Launch Campaign",
    targetTab: "create",
    bgClass: "bg-[#115E59]",
    fadeClass:
      "from-[#115E59]/95 via-[#115E59]/50 md:from-[#115E59] md:via-[#115E59]/40 md:via-30% to-transparent md:to-65%",
  },
  {
    id: 2,
    image: banner2,
    tag: "Live GPS & Proof Audits",
    title: "Real-Time Fleet Reach & Proof Audits",
    subtitle: "Monitor live GPS routes and approve weekly verified odometer proofs.",
    ctaText: "Track Live Fleet",
    targetTab: "tracking",
    bgClass: "bg-[#0F172A]",
    fadeClass:
      "from-[#0F172A]/95 via-[#0F172A]/50 md:from-[#0F172A] md:via-[#0F172A]/40 md:via-30% to-transparent md:to-65%",
  },
];

const BANNER_INTERVAL_MS = 4500;

const PERFORMANCE_SERIES = {
  "Last 7 days": [
    { label: "Mon", impressions: 18400, spend: 4200 },
    { label: "Tue", impressions: 22100, spend: 5100 },
    { label: "Wed", impressions: 19800, spend: 4600 },
    { label: "Thu", impressions: 26400, spend: 6300 },
    { label: "Fri", impressions: 29500, spend: 7100 },
    { label: "Sat", impressions: 31200, spend: 7400 },
    { label: "Sun", impressions: 27900, spend: 6800 },
  ],
  "Last 30 days": [
    { label: "Wk 1", impressions: 84000, spend: 19500 },
    { label: "Wk 2", impressions: 102000, spend: 24000 },
    { label: "Wk 3", impressions: 96000, spend: 22500 },
    { label: "Wk 4", impressions: 128000, spend: 31000 },
    { label: "Wk 5", impressions: 141000, spend: 34500 },
    { label: "Wk 6", impressions: 158000, spend: 38200 },
  ],
};

const buildSmoothPath = (points) => {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
};

const formatCompact = (num) => {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(num);
};

const CompanyOverview = ({ setActiveTab, searchQuery = "" }) => {
  const { campaigns = [], applications = [], user } = useContext(AppContext);

  const [seriesRange, setSeriesRange] = useState("Last 7 days");
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [chartWidth, setChartWidth] = useState(640);
  const [bannerIndex, setBannerIndex] = useState(0);
  const [isBannerPaused, setIsBannerPaused] = useState(false);

  const sectionRefs = useRef([]);
  const chartBoxRef = useRef(null);
  const lineRef = useRef(null);
  const areaRef = useRef(null);
  const touchStartXRef = useRef(null);

  const stepBanner = useCallback((dir) => {
    setBannerIndex(
      (prev) => (prev + dir + COMPANY_BANNERS.length) % COMPANY_BANNERS.length,
    );
  }, []);

  useEffect(() => {
    if (isBannerPaused) return;
    const id = setInterval(() => {
      setBannerIndex((prev) => (prev + 1) % COMPANY_BANNERS.length);
    }, BANNER_INTERVAL_MS);
    return () => clearInterval(id);
  }, [isBannerPaused]);

  const handleTouchStart = (e) => {
    setIsBannerPaused(true);
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    const endX = e.changedTouches?.[0]?.clientX ?? null;
    const startX = touchStartXRef.current;
    touchStartXRef.current = null;
    setIsBannerPaused(false);
    if (startX === null || endX === null) return;
    const diff = startX - endX;
    if (Math.abs(diff) > 40) stepBanner(diff > 0 ? 1 : -1);
  };

  const addSectionRef = (el) => {
    if (el && !sectionRefs.current.includes(el)) {
      sectionRefs.current.push(el);
    }
  };

  // Observe chart width for responsive SVG rendering
  useEffect(() => {
    if (!chartBoxRef.current) return;
    const observer = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width;
      if (w) setChartWidth(Math.max(Math.round(w), 260));
    });
    observer.observe(chartBoxRef.current);
    return () => observer.disconnect();
  }, []);

  // GSAP staggered section entrance
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRefs.current,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
        },
      );
    });
    return () => ctx.revert();
  }, []);

  // Smooth SVG spline draw-in when range or width changes
  useEffect(() => {
    const pathEl = lineRef.current;
    const areaEl = areaRef.current;
    if (!pathEl) return;
    const len = pathEl.getTotalLength();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        pathEl,
        { strokeDasharray: len, strokeDashoffset: len },
        { strokeDashoffset: 0, duration: 0.75, ease: "power2.out" },
      );
      if (areaEl) {
        gsap.fromTo(
          areaEl,
          { opacity: 0 },
          { opacity: 1, duration: 0.55, delay: 0.15, ease: "power2.out" },
        );
      }
    });
    return () => ctx.revert();
  }, [seriesRange, chartWidth]);

  // Live company metrics
  const activeCampaigns = useMemo(
    () =>
      campaigns.filter((c) => String(c.status || "").toLowerCase() === "active"),
    [campaigns],
  );

  const totalBudget = useMemo(
    () => campaigns.reduce((sum, c) => sum + (Number(c.budget) || 0), 0),
    [campaigns],
  );

  const totalImpressions = useMemo(
    () => campaigns.reduce((sum, c) => sum + (Number(c.impressions) || 0), 0),
    [campaigns],
  );

  const approvedVehicles = useMemo(
    () =>
      applications.filter((app) =>
        ["approved", "running"].includes(String(app.status || "").toLowerCase()),
      ).length,
    [applications],
  );

  const pendingApplications = useMemo(
    () =>
      applications.filter((app) => String(app.status || "").toLowerCase() === "pending"),
    [applications],
  );

  const formattedBudget = useMemo(
    () =>
      new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(totalBudget),
    [totalBudget],
  );

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return campaigns.filter(
      (c) =>
        c.title?.toLowerCase().includes(q) ||
        c.targetArea?.toLowerCase().includes(q) ||
        c.vehicleTypeRequired?.toLowerCase().includes(q),
    );
  }, [campaigns, searchQuery]);

  const stats = [
    {
      id: "active",
      label: "Active Campaigns",
      value: String(activeCampaigns.length),
      hint: `${campaigns.length} total campaigns`,
      icon: Megaphone,
      accent: "bg-teal-50 text-teal-700",
    },
    {
      id: "budget",
      label: "Total Ad Budget",
      value: formattedBudget,
      hint: "Across active fleet wraps",
      icon: Wallet,
      accent: "bg-emerald-50 text-emerald-700",
    },
    {
      id: "impressions",
      label: "Est. Impressions",
      value:
        totalImpressions > 0
          ? `${formatCompact(totalImpressions)}+`
          : `${formatCompact(Math.max(activeCampaigns.length * 42000, 0))}+`,
      hint: "Daily city route reach",
      icon: Eye,
      accent: "bg-amber-50 text-amber-700",
    },
    {
      id: "vehicles",
      label: "Wrapped Vehicles",
      value: String(approvedVehicles),
      hint: `${pendingApplications.length} requests pending`,
      icon: Car,
      accent: "bg-slate-100 text-slate-700",
    },
  ];

  // Chart data derived from campaigns when multiple exist, else structured series
  const chartData = useMemo(() => {
    if (campaigns.length >= 3) {
      return campaigns.slice(0, 7).map((c, idx) => ({
        label: (c.title || `Ad ${idx + 1}`).slice(0, 9),
        impressions: Number(c.impressions) || (Number(c.budget) || 25000) * 2,
        spend: Number(c.budget) || 25000,
      }));
    }
    return PERFORMANCE_SERIES[seriesRange];
  }, [campaigns, seriesRange]);

  const isCompact = chartWidth < 480;
  const svgH = isCompact ? 225 : 290;
  const pad = { l: isCompact ? 46 : 60, r: isCompact ? 16 : 24, t: 24, b: 34 };
  const plotW = chartWidth - pad.l - pad.r;
  const plotH = svgH - pad.t - pad.b;
  const maxY = Math.max(
    50000,
    Math.ceil(Math.max(...chartData.map((d) => d.impressions), 1) / 25000) * 25000,
  );
  const yTicks = [0, maxY * 0.25, maxY * 0.5, maxY * 0.75, maxY];

  const points = chartData.map((item, idx) => ({
    ...item,
    x: pad.l + (idx / Math.max(chartData.length - 1, 1)) * plotW,
    y: pad.t + plotH - (item.impressions / maxY) * plotH,
  }));

  const linePath = buildSmoothPath(points);
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${pad.t + plotH} L ${points[0].x} ${pad.t + plotH} Z`
      : "";

  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;
  const peakImpressions = Math.max(...chartData.map((d) => d.impressions), 0);
  const totalChartReach = chartData.reduce((sum, d) => sum + (Number(d.impressions) || 0), 0);
  const totalChartSpend = chartData.reduce((sum, d) => sum + (Number(d.spend) || 0), 0);

  const handleSvgMove = (clientX, rect) => {
    if (!rect || points.length === 0) return;
    const relX = ((clientX - rect.left) / rect.width) * chartWidth;
    let best = 0;
    let minD = Infinity;
    points.forEach((p, idx) => {
      const dist = Math.abs(p.x - relX);
      if (dist < minD) {
        minD = dist;
        best = idx;
      }
    });
    setHoveredIdx(best);
  };

  return (
    <div className="w-full min-w-0 space-y-6 sm:space-y-8">
      {/* Quick Search Matches */}
      {searchQuery.trim() && (
        <section className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Matching Campaigns ({searchMatches.length})
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab("campaigns")}
              className="text-sm font-semibold text-teal-700 hover:underline"
            >
              View All &rarr;
            </button>
          </div>
          {searchMatches.length === 0 ? (
            <p className="text-sm text-slate-600">
              No campaigns match &ldquo;{searchQuery}&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {searchMatches.map((ad) => (
                <button
                  key={ad._id}
                  type="button"
                  onClick={() => setActiveTab("campaigns")}
                  className="text-left p-3.5 rounded-xl bg-slate-50 hover:bg-teal-50/70 border border-slate-100 transition-colors flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {ad.title}
                    </p>
                    <p className="text-xs text-slate-500 uppercase">
                      {ad.vehicleTypeRequired} &bull; {ad.targetArea}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-teal-700 shrink-0">
                    ₹{Number(ad.budget || 0).toLocaleString("en-IN")}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ================= 0. EXECUTIVE BRAND HEADER ================= */}
      <section ref={addSectionRef} className="w-full min-w-0 opacity-0">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-snug">
            Welcome back,{' '}
            <span className="text-teal-700">
              {(user?.companyName || user?.name || 'Enterprise').trim().split(/\s+/)[0]}
            </span>
          </h2>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200/80 text-xs sm:text-sm font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-700" />
            {user?.businessType || "Verified"}
          </span>
        </div>
        <p className="mt-1 text-sm sm:text-[15px] text-slate-600">
          Monitor your{' '}
          <span className="font-medium text-teal-700">active fleet</span>, road reach, and campaign proofs.
        </p>
      </section>

      {/* ================= 1. DYNAMIC FULL-WIDTH BANNER CAROUSEL ================= */}
      <section
        ref={addSectionRef}
        onMouseEnter={() => setIsBannerPaused(true)}
        onMouseLeave={() => setIsBannerPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative group w-full min-w-0 opacity-0"
      >
        <div className="w-full overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm">
          <div
            className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(-${bannerIndex * 100}%)` }}
          >
            {COMPANY_BANNERS.map((slide) => (
              <div
                key={slide.id}
                className={`relative w-full shrink-0 overflow-hidden ${slide.bgClass} min-h-[155px] sm:min-h-[195px] lg:h-[250px] flex items-center`}
              >
                {/* Right-aligned vehicle photography with lighter gradient fade */}
                <div className="pointer-events-none absolute inset-y-0 right-0 w-full md:w-[62%] overflow-hidden">
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="absolute right-0 top-[57%] -translate-y-1/2 w-[182%] max-w-none h-auto opacity-65 sm:opacity-85 md:opacity-100 transition-transform duration-700 group-hover:scale-[1.02] select-none"
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-r ${slide.fadeClass}`}
                  />
                </div>

                {/* Crisp Responsive Typography & CTA */}
                <div className="relative z-10 w-[85%] sm:w-full md:w-[52%] px-4 py-4 sm:px-8 sm:py-6 lg:px-10 space-y-2 sm:space-y-3">
                  <span className="inline-block px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/15 text-teal-50 text-[11px] sm:text-xs font-semibold tracking-wide">
                    {slide.tag}
                  </span>
                  <h2 className="text-lg sm:text-2xl lg:text-3xl font-bold !text-white tracking-tight leading-tight">
                    {slide.title}
                  </h2>
                  <p className="text-xs sm:text-sm lg:text-base !text-teal-50/90 max-w-md leading-snug sm:leading-relaxed line-clamp-2">
                    {slide.subtitle}
                  </p>
                  <div className="pt-0.5 sm:pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab(slide.targetTab)}
                      className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-1.5 sm:px-5 sm:py-2.5 rounded-full bg-white hover:bg-teal-50 text-teal-900 text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95"
                    >
                      <span>{slide.ctaText}</span>
                      <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Manual Prev / Next Arrows */}
        <button
          type="button"
          onClick={() => stepBanner(-1)}
          aria-label="Previous banner"
          className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 hover:text-teal-800 shadow-md border border-slate-200/80 items-center justify-center opacity-0 group-hover:opacity-100 transition-all active:scale-95"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => stepBanner(1)}
          aria-label="Next banner"
          className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 hover:text-teal-800 shadow-md border border-slate-200/80 items-center justify-center opacity-0 group-hover:opacity-100 transition-all active:scale-95"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Banner Dots */}
        <div className="absolute bottom-3.5 right-4 sm:bottom-5 sm:right-6 z-20 flex items-center gap-1.5">
          {COMPANY_BANNERS.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setBannerIndex(idx)}
              aria-label={`Show banner ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                bannerIndex === idx
                  ? "w-6 bg-white shadow-sm"
                  : "w-2 bg-white/55 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      </section>

      {/* ================= 2. KPI CARDS (2x2 MOBILE, 4-COL DESKTOP) ================= */}
      <section
        ref={addSectionRef}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 opacity-0"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.id}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-teal-200 transition-all flex flex-col justify-between min-w-0"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-semibold text-slate-500 truncate">
                  {stat.label}
                </span>
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${stat.accent} flex items-center justify-center shrink-0`}
                >
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2} />
                </div>
              </div>

              <div className="mt-3 sm:mt-4">
                <p className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
                  {stat.value}
                </p>
                <p className="text-xs text-slate-500 mt-1 truncate">{stat.hint}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* ================= 3. SINGLE-GRID CAMPAIGN REACH GRAPH (HEADING OUTSIDE) ================= */}
      <section ref={addSectionRef} className="w-full min-w-0 space-y-4 opacity-0">
        {/* Heading & Range Selector Outside the Graph Card */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/70 flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
                Campaign Reach Overview
              </h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Estimated offline impressions and wrap spend across active periods
              </p>
            </div>
          </div>

          {campaigns.length < 3 && (
            <div className="inline-flex bg-slate-100 p-1 rounded-xl self-start sm:self-center shrink-0">
              {Object.keys(PERFORMANCE_SERIES).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSeriesRange(key);
                    setHoveredIdx(null);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                    seriesRange === key
                      ? "bg-white text-teal-800 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Full-Width Single Grid Chart Card */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 lg:p-7 border border-slate-200/80 shadow-sm space-y-6 w-full min-w-0">
          {/* Summary Strip Inside Card */}
          <div className="flex flex-wrap items-center gap-6 sm:gap-10 pb-5 border-b border-slate-100">
            <div>
              <p className="text-xs sm:text-sm font-medium text-slate-500">
                Period Reach
              </p>
              <p className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
                {formatCompact(totalChartReach)}+
              </p>
            </div>
            <div className="h-9 w-px bg-slate-200" />
            <div>
              <p className="text-xs sm:text-sm font-medium text-slate-500">
                Peak Reach
              </p>
              <p className="text-xl sm:text-2xl font-bold text-teal-700 tracking-tight mt-0.5">
                {formatCompact(peakImpressions)}
              </p>
            </div>
            <div className="h-9 w-px bg-slate-200 hidden sm:block" />
            <div className="hidden sm:block">
              <p className="text-xs sm:text-sm font-medium text-slate-500">
                Allocated Spend
              </p>
              <p className="text-xl sm:text-2xl font-bold text-emerald-700 tracking-tight mt-0.5">
                ₹{totalChartSpend.toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div
            ref={chartBoxRef}
            className="relative w-full overflow-hidden touch-pan-y cursor-crosshair"
            onMouseMove={(e) =>
              handleSvgMove(e.clientX, e.currentTarget.getBoundingClientRect())
            }
            onMouseLeave={() => setHoveredIdx(null)}
            onTouchMove={(e) => {
              const t = e.touches?.[0];
              if (t) handleSvgMove(t.clientX, e.currentTarget.getBoundingClientRect());
            }}
            onTouchEnd={() => setHoveredIdx(null)}
          >
            <svg
              width={chartWidth}
              height={svgH}
              viewBox={`0 0 ${chartWidth} ${svgH}`}
              className="w-full block select-none"
              role="img"
              aria-label="Campaign reach trend chart"
            >
              <defs>
                <linearGradient id="companyReachGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0F766E" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#0F766E" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {yTicks.map((tick) => {
                const y = pad.t + plotH - (tick / maxY) * plotH;
                return (
                  <g key={tick}>
                    <line
                      x1={pad.l}
                      y1={y}
                      x2={chartWidth - pad.r}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeWidth="1"
                      strokeDasharray={tick === 0 ? undefined : "4 4"}
                    />
                    <text
                      x={pad.l - 10}
                      y={y + 4}
                      textAnchor="end"
                      fontSize={isCompact ? 11.5 : 12.5}
                      className="fill-slate-500"
                    >
                      {formatCompact(Math.round(tick))}
                    </text>
                  </g>
                );
              })}

              <path ref={areaRef} d={areaPath} fill="url(#companyReachGrad)" />
              <path
                ref={lineRef}
                d={linePath}
                fill="none"
                stroke="#0F766E"
                strokeWidth="3.25"
                strokeLinecap="round"
              />

              {points.map((pt, idx) => (
                <g key={`${pt.label}-${idx}`}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredIdx === idx ? 6 : 4.25}
                    fill={hoveredIdx === idx ? "#0F766E" : "#FFFFFF"}
                    stroke="#0F766E"
                    strokeWidth={2.5}
                  />
                  <text
                    x={pt.x}
                    y={svgH - 10}
                    textAnchor="middle"
                    fontSize={isCompact ? 11.5 : 12.5}
                    className="fill-slate-500"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}

              {activePoint && (
                <g className="pointer-events-none">
                  <line
                    x1={activePoint.x}
                    y1={pad.t}
                    x2={activePoint.x}
                    y2={pad.t + plotH}
                    stroke="#0F766E"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    opacity="0.55"
                  />
                  <circle cx={activePoint.x} cy={activePoint.y} r={11} fill="#0F766E" opacity="0.16" />
                </g>
              )}
            </svg>

            {activePoint && (
              <div
                className="pointer-events-none absolute top-2 z-20 -translate-x-1/2 whitespace-nowrap rounded-xl bg-slate-900 px-3.5 py-2 text-white shadow-lg"
                style={{
                  left: `${Math.min(
                    Math.max(activePoint.x, 84),
                    Math.max(chartWidth - 84, 84),
                  )}px`,
                }}
              >
                <p className="text-[11px] font-medium text-slate-300">
                  {activePoint.label}
                </p>
                <p className="text-xs sm:text-sm font-bold text-white">
                  {formatCompact(activePoint.impressions)} reach &bull; ₹
                  {Number(activePoint.spend).toLocaleString("en-IN")}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= 4. LIVE OPERATIONS ================= */}
      <section ref={addSectionRef} className="w-full min-w-0 space-y-4 opacity-0">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Live Operations
          </h3>
          <button
            type="button"
            onClick={() => setActiveTab("campaigns")}
            className="text-sm font-semibold text-teal-700 hover:underline"
          >
            View All &rarr;
          </button>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/80 shadow-sm space-y-5 min-w-0">
          {activeCampaigns.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {activeCampaigns.slice(0, 3).map((camp) => (
                <button
                  key={camp._id}
                  type="button"
                  onClick={() => setActiveTab("campaigns")}
                  className="w-full text-left p-4 rounded-xl bg-slate-50 hover:bg-teal-50/60 border border-slate-100 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                      {camp.title}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                      <span className="truncate">{camp.targetArea}</span>
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Active
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-xl border border-dashed border-slate-200 text-center space-y-2">
              <p className="text-sm sm:text-base font-semibold text-slate-700">
                No active campaigns yet
              </p>
              <p className="text-xs sm:text-sm text-slate-500">
                Launch your first wrap campaign to start matching with drivers.
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setActiveTab("requests")}
              className="p-3.5 rounded-xl bg-teal-50/80 hover:bg-teal-100/80 border border-teal-200/70 flex items-center justify-between transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-teal-700" />
                <span className="text-sm font-semibold text-teal-900">
                  Driver Requests
                </span>
              </div>
              <span
                className={`inline-flex items-center justify-center min-w-[1.75rem] h-6 px-2 rounded-full text-xs font-bold ${
                  pendingApplications.length > 0
                    ? "bg-teal-700 text-white shadow-xs"
                    : "bg-white text-teal-800 border border-teal-200/80"
                }`}
              >
                {pendingApplications.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("tracking")}
              className="p-3.5 rounded-xl bg-teal-50/80 hover:bg-teal-100/80 border border-teal-200/70 flex items-center justify-between transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-teal-700" />
                <span className="text-sm font-semibold text-teal-900">
                  Live Fleet Map
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-teal-700" />
            </button>
          </div>
        </div>
      </section>

      {/* ================= 4. COMPANY OVERVIEW FOOTER ================= */}
      <footer
        ref={addSectionRef}
        className="mt-8 pt-8 pb-4 border-t border-slate-200/80 w-full min-w-0 overflow-hidden opacity-0"
      >
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8 lg:gap-12 pb-7">
          {/* Brand & Live Partner Identity */}
          <div className="space-y-3.5 w-full lg:max-w-md min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                TransitAds
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-sm sm:text-base font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                {user?.businessType || "Verified"}
              </span>
            </div>
            <p className="text-base sm:text-lg !text-slate-600 leading-relaxed break-words">
              Launch city-wide vehicle wraps, audit weekly driver proof, and track real-time fleet reach.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-base sm:text-lg text-slate-700 pt-0.5">
              <span className="inline-flex items-center gap-2 font-medium min-w-0">
                <Building2 className="w-5 h-5 text-teal-700 shrink-0" />
                <span className="truncate">
                  {user?.companyName || user?.name || "Enterprise"}
                  {user?.gstin ? ` (${user.gstin})` : ""}
                </span>
              </span>
              <span className="inline-flex items-center gap-2 text-emerald-600 font-semibold shrink-0">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                Fleet Tracking Active
              </span>
            </div>
          </div>

          {/* Campaign Terms & Quick Support */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-7 sm:gap-12 text-base sm:text-lg w-full lg:w-auto min-w-0">
            <div className="space-y-3 min-w-0">
              <p className="font-bold uppercase tracking-wider !text-slate-900 text-sm sm:text-base">
                Campaign Terms
              </p>
              <ul className="space-y-2.5 text-slate-600">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>GPS &amp; Photo Verified</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="w-5 h-5 text-teal-700 shrink-0" />
                  <span>7-Day Proof Cycle</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3 min-w-0">
              <p className="font-bold uppercase tracking-wider !text-slate-900 text-sm sm:text-base">
                Brand Support
              </p>
              <ul className="space-y-2.5 text-slate-600">
                <li className="flex items-center gap-2.5 min-w-0">
                  <Mail className="w-5 h-5 text-teal-700 shrink-0" />
                  <a
                    href="mailto:support@transitads.in"
                    className="break-words hover:text-teal-700 transition-colors"
                  >
                    support@transitads.in
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab("settings")}
                    className="inline-flex items-center gap-1.5 font-semibold text-teal-700 hover:text-teal-800 hover:underline py-0.5 text-left transition-colors"
                  >
                    <span>Profile &amp; Settings</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-5 sm:pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-sm sm:text-base text-slate-500 text-center sm:text-left">
          <span>&copy; 2026 TransitAds. All rights reserved.</span>
          <span className="inline-flex items-center gap-2">
            <span>Built for brands with</span>
            <Heart
              className="w-4 h-4 sm:w-5 sm:h-5 fill-red-500 text-red-500 shrink-0"
              aria-label="love"
            />
          </span>
        </div>
      </footer>
    </div>
  );
};

export default CompanyOverview;
