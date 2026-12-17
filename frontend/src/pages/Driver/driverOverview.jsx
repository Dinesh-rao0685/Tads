import React, { useState, useEffect, useRef, useContext, useMemo, useCallback } from 'react';
import { gsap } from 'gsap';
import img1 from '../../assets/driverdash/1.png';
import img2 from '../../assets/driverdash/2.png';
import img3 from '../../assets/driverdash/3.png';
import img4 from '../../assets/driverdash/4.png';
import {
  Wallet,
  MapPin,
  Layers,
  Activity,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Car,
  Clock,
  Mail,
  CheckCircle2,
  Heart,
  TrendingUp,
  BarChart3,
  Route,
} from 'lucide-react';
import { AppContext } from '../../context/appContext';

// 1. BANNER SLIDES (content preserved)
const BANNER_SLIDES = [
  {
    id: 1,
    image: img1,
    title: 'Submit Weekly Wrap Proofs',
    ctaText: 'Upload Proofs',
    targetTab: 'proofs',
    ctaAlign: 'left',
    ctaTheme: 'blue',
  },
  {
    id: 2,
    image: img2,
    title: 'Turn Your Vehicle Into Ad Space',
    ctaText: 'Start Earning',
    targetTab: 'campaigns',
    ctaAlign: 'left',
    ctaTheme: 'blue',
  },
  {
    id: 3,
    image: img3,
    title: 'Verified Drivers Get More Opportunities',
    ctaText: 'Verify Profile',
    targetTab: 'settings',
    ctaAlign: 'right',
    ctaTheme: 'white',
  },
  {
    id: 4,
    image: img4,
    title: 'More Drives, More Earnings',
    ctaText: 'View Campaigns',
    targetTab: 'campaigns',
    ctaAlign: 'left',
    ctaTheme: 'white',
  },
];

const DESKTOP_PAIRS = [
  [BANNER_SLIDES[0], BANNER_SLIDES[1]],
  [BANNER_SLIDES[2], BANNER_SLIDES[3]],
];

const FALLBACK_EARNINGS_DATA = {
  'Last 7 days': [
    { date: 'Day 1', earnings: 510, distance: 68, profit: 459 },
    { date: 'Day 2', earnings: 340, distance: 52, profit: 306 },
    { date: 'Day 3', earnings: 280, distance: 45, profit: 252 },
    { date: 'Day 4', earnings: 240, distance: 39, profit: 216 },
    { date: 'Day 5', earnings: 310, distance: 50, profit: 279 },
    { date: 'Day 6', earnings: 290, distance: 47, profit: 261 },
    { date: 'Day 7', earnings: 360, distance: 58, profit: 324 },
  ],
  'Last 30 days': [
    { date: 'Wk 1', earnings: 150, distance: 28, profit: 135 },
    { date: 'Wk 2', earnings: 190, distance: 34, profit: 171 },
    { date: 'Wk 3', earnings: 120, distance: 22, profit: 108 },
    { date: 'Wk 4', earnings: 170, distance: 30, profit: 153 },
    { date: 'Wk 5', earnings: 215, distance: 38, profit: 194 },
    { date: 'Wk 6', earnings: 245, distance: 42, profit: 221 },
    { date: 'Wk 7', earnings: 220, distance: 39, profit: 198 },
    { date: 'Wk 8', earnings: 275, distance: 48, profit: 248 },
    { date: 'Wk 9', earnings: 520, distance: 72, profit: 468 },
    { date: 'Wk 10', earnings: 310, distance: 53, profit: 279 },
  ],
  'Last 90 days': [
    { date: 'P1', earnings: 420, distance: 65, profit: 378 },
    { date: 'P2', earnings: 580, distance: 84, profit: 522 },
    { date: 'P3', earnings: 490, distance: 72, profit: 441 },
    { date: 'P4', earnings: 720, distance: 98, profit: 648 },
    { date: 'P5', earnings: 640, distance: 88, profit: 576 },
    { date: 'P6', earnings: 860, distance: 112, profit: 774 },
    { date: 'P7', earnings: 790, distance: 104, profit: 711 },
  ],
};

const TIMEFRAME_DAYS = {
  'Last 7 days': 7,
  'Last 30 days': 30,
  'Last 90 days': 90,
};

const SLIDE_DURATION_MS = 3800;

const buildSmoothPath = (points) => {
  if (points.length === 0) return '';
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

const useObservedWidth = (ref, fallback = 480) => {
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width;
      if (w) setWidth(Math.max(Math.round(w), 240));
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return width;
};

const getNearestPointIndex = (containerEl, points, clientX) => {
  if (!containerEl || points.length === 0) return null;
  const rect = containerEl.getBoundingClientRect();
  const relX = clientX - rect.left;
  let closestIdx = 0;
  let minDiff = Infinity;
  points.forEach((pt, idx) => {
    const diff = Math.abs(pt.x - relX);
    if (diff < minDiff) {
      minDiff = diff;
      closestIdx = idx;
    }
  });
  return closestIdx;
};

const makeChartHandlers = (points, setIdx) => ({
  onPointerMove: (e) => setIdx(getNearestPointIndex(e.currentTarget, points, e.clientX)),
  onPointerLeave: () => setIdx(null),
  onTouchStart: (e) => {
    if (e.touches?.[0]) {
      setIdx(getNearestPointIndex(e.currentTarget, points, e.touches[0].clientX));
    }
  },
  onTouchMove: (e) => {
    if (e.touches?.[0]) {
      setIdx(getNearestPointIndex(e.currentTarget, points, e.touches[0].clientX));
    }
  },
});

const GraphHoverTooltip = ({ point, containerWidth, label, valueText, dotColor }) => {
  if (!point) return null;
  return (
    <div
      className="pointer-events-none absolute top-2 z-20 bg-[#0F172A] text-white rounded-xl px-3.5 py-2 shadow-lg border border-slate-700/70 text-xs sm:text-sm min-w-[136px]"
      style={{
        left: `clamp(8px, calc(${(point.x / Math.max(containerWidth, 1)) * 100}% - 68px), calc(100% - 148px))`,
      }}
    >
      <div className="flex items-center gap-1.5 text-slate-300 font-medium">
        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: dotColor }} />
        <span>{point.date}</span>
      </div>
      <p className="text-sm sm:text-base font-bold text-white mt-0.5">
        {valueText} <span className="text-xs font-normal text-slate-300">{label}</span>
      </p>
    </div>
  );
};

const DriverOverview = ({ onNavigateTab, setActiveTab, searchQuery = '' }) => {
  const { driverJobs = [], AllCampaigns = [], user } = useContext(AppContext);
  const navigateTab = onNavigateTab || setActiveTab;

  // Banner carousel states (manual + automatic)
  const [mobileIndex, setMobileIndex] = useState(0);
  const [desktopIndex, setDesktopIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [navSignal, setNavSignal] = useState(0);
  const touchStartXRef = useRef(null);

  // Graph states
  const [timeframe, setTimeframe] = useState('Last 30 days');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [hoveredEarningsIdx, setHoveredEarningsIdx] = useState(null);
  const [hoveredProfitIdx, setHoveredProfitIdx] = useState(null);
  const [hoveredDistIdx, setHoveredDistIdx] = useState(null);
  const [referenceNow] = useState(() => Date.now());

  const earningsContainerRef = useRef(null);
  const profitContainerRef = useRef(null);
  const distContainerRef = useRef(null);
  const dropdownRef = useRef(null);

  const earningsWidth = useObservedWidth(earningsContainerRef, 640);
  const profitWidth = useObservedWidth(profitContainerRef, 640);
  const distWidth = useObservedWidth(distContainerRef, 640);

  const sectionRefs = useRef([]);
  const earningsLineRef = useRef(null);
  const earningsAreaRef = useRef(null);
  const earningsDotsRef = useRef(null);
  const profitBarsRef = useRef(null);
  const distLineRef = useRef(null);
  const distBarsRef = useRef(null);

  const addSectionRef = (el) => {
    if (el && !sectionRefs.current.includes(el)) {
      sectionRefs.current.push(el);
    }
  };

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Compute live driver KPI metrics from AppContext driverJobs
  const activeJobs = useMemo(
    () =>
      Array.isArray(driverJobs)
        ? driverJobs.filter((job) => job.status === 'running' || job.status === 'approved')
        : [],
    [driverJobs]
  );

  const hasActiveCampaigns = activeJobs.length > 0;

  const totalEarningsAmount = useMemo(
    () =>
      activeJobs.reduce((sum, job) => sum + (job.totalMilestonesPaid || 0) * 2000, 0),
    [activeJobs]
  );

  const totalKmCalculated = useMemo(
    () =>
      activeJobs.reduce((sum, job) => {
        if (job.proofs && job.proofs.length > 1) {
          const firstOdo = job.proofs[0].odometerValue || 0;
          const lastOdo = job.proofs[job.proofs.length - 1].odometerValue || 0;
          return sum + Math.max(0, lastOdo - firstOdo);
        }
        return sum;
      }, 0),
    [activeJobs]
  );

  const driverStats = useMemo(
    () => [
      {
        id: 'earnings',
        label: 'Total Earnings',
        value: `₹${totalEarningsAmount.toLocaleString('en-IN')}`,
        trendType: 'metric',
        icon: Wallet,
      },
      {
        id: 'distance',
        label: 'Distance Covered',
        value: `${totalKmCalculated.toLocaleString('en-IN')} km`,
        trendType: 'metric',
        icon: MapPin,
      },
      {
        id: 'wraps',
        label: 'Active Ad Wraps',
        value: String(activeJobs.length),
        trendType: 'metric',
        icon: Layers,
      },
      {
        id: 'status',
        label: 'Current Status',
        value: hasActiveCampaigns ? 'Active' : user?.isKycVerified ? 'Ready' : 'Pending',
        trendType: 'status',
        isActiveState: hasActiveCampaigns || Boolean(user?.isKycVerified),
        icon: Activity,
      },
    ],
    [totalEarningsAmount, totalKmCalculated, activeJobs.length, hasActiveCampaigns, user?.isKycVerified]
  );

  const chartData = useMemo(() => {
    const daysLimit = TIMEFRAME_DAYS[timeframe] || 30;
    const cutoff = referenceNow - daysLimit * 24 * 60 * 60 * 1000;
    const realEntries = [];

    activeJobs.forEach((job) => {
      const proofs = Array.isArray(job.proofs) ? job.proofs : [];
      proofs.forEach((proof, idx) => {
        const ts = new Date(proof.submittedAt || proof.createdAt || referenceNow).getTime();
        if (ts >= cutoff) {
          const prevOdo = idx > 0 ? proofs[idx - 1].odometerValue || 0 : proof.odometerValue || 0;
          const dist = Math.max(0, (proof.odometerValue || 0) - prevOdo);
          const earned = proof.status === 'approved' ? 2000 : 0;
          realEntries.push({
            ts,
            date: new Date(ts).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
            earnings: earned,
            distance: dist,
            profit: Math.round(earned * 0.9),
          });
        }
      });
    });

    const uniqueEarnings = new Set(realEntries.map((entry) => entry.earnings));
    if (realEntries.length >= 3 && uniqueEarnings.size > 1) {
      return realEntries.sort((a, b) => a.ts - b.ts);
    }

    return FALLBACK_EARNINGS_DATA[timeframe];
  }, [activeJobs, timeframe, referenceNow]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return AllCampaigns.filter(
      (ad) =>
        ad.title?.toLowerCase().includes(q) ||
        ad.description?.toLowerCase().includes(q) ||
        ad.vehicleTypeRequired?.toLowerCase().includes(q)
    ).slice(0, 4);
  }, [AllCampaigns, searchQuery]);

  // GSAP section entrance
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRefs.current,
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: 'power3.out' }
      );
    });
    return () => ctx.revert();
  }, []);

  // GSAP animations for all 3 graphs
  useEffect(() => {
    const ctx = gsap.context(() => {
      const eLine = earningsLineRef.current;
      if (eLine) {
        const len = eLine.getTotalLength();
        gsap.fromTo(
          eLine,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.85, ease: 'power3.out' }
        );
      }
      if (earningsAreaRef.current) {
        gsap.fromTo(
          earningsAreaRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.7, delay: 0.12, ease: 'power2.out' }
        );
      }
      if (earningsDotsRef.current?.children?.length) {
        gsap.fromTo(
          earningsDotsRef.current.children,
          { scale: 0, opacity: 0, transformOrigin: 'center center' },
          { scale: 1, opacity: 1, duration: 0.35, stagger: 0.035, delay: 0.2, ease: 'back.out(1.6)' }
        );
      }
      if (profitBarsRef.current?.children?.length) {
        gsap.fromTo(
          profitBarsRef.current.children,
          { scaleY: 0, opacity: 0.2, transformOrigin: 'bottom center' },
          { scaleY: 1, opacity: 1, duration: 0.55, stagger: 0.04, ease: 'power3.out' }
        );
      }
      if (distBarsRef.current?.children?.length) {
        gsap.fromTo(
          distBarsRef.current.children,
          { scaleY: 0, opacity: 0.3, transformOrigin: 'bottom center' },
          { scaleY: 1, opacity: 1, duration: 0.5, stagger: 0.035, ease: 'power2.out' }
        );
      }
      const dLine = distLineRef.current;
      if (dLine) {
        const len = dLine.getTotalLength();
        gsap.fromTo(
          dLine,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.8, delay: 0.15, ease: 'power3.out' }
        );
      }
    });
    return () => ctx.revert();
  }, [timeframe, earningsWidth, profitWidth, distWidth, chartData]);

  // Auto-advance banner (resets when user navigates manually)
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setMobileIndex((prev) => (prev + 1) % BANNER_SLIDES.length);
      setDesktopIndex((prev) => (prev + 1) % DESKTOP_PAIRS.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [isPaused, navSignal]);

  const stepMobileBanner = useCallback((delta) => {
    setMobileIndex((prev) => (prev + delta + BANNER_SLIDES.length) % BANNER_SLIDES.length);
    setNavSignal((n) => n + 1);
  }, []);

  const stepDesktopBanner = useCallback((delta) => {
    setDesktopIndex((prev) => (prev + delta + DESKTOP_PAIRS.length) % DESKTOP_PAIRS.length);
    setNavSignal((n) => n + 1);
  }, []);

  const handleBannerTouchStart = (e) => {
    setIsPaused(true);
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleBannerTouchEnd = (e, mode) => {
    const endX = e.changedTouches?.[0]?.clientX ?? null;
    const startX = touchStartXRef.current;
    touchStartXRef.current = null;
    setIsPaused(false);
    if (startX === null || endX === null) return;
    const diff = startX - endX;
    if (Math.abs(diff) > 40) {
      if (mode === 'desktop') stepDesktopBanner(diff > 0 ? 1 : -1);
      else stepMobileBanner(diff > 0 ? 1 : -1);
    }
  };

  const handleBannerAction = (targetTab) => {
    if (navigateTab && targetTab) {
      navigateTab(targetTab);
    }
  };

  const getVisibleXLabel = (idx, total, compact) => {
    if (!compact) {
      return total <= 8 || idx % 2 === 0 || idx === total - 1;
    }
    const step = Math.max(1, Math.floor((total - 1) / 3));
    return idx === 0 || idx === total - 1 || (idx % step === 0 && total - 1 - idx >= step / 2);
  };

  // ================= GRAPH 1: EARNINGS AREA + SPLINE GEOMETRY =================
  const eCompact = earningsWidth < 520;
  const eH = eCompact ? 225 : 275;
  const ePad = { l: eCompact ? 48 : 64, r: eCompact ? 16 : 24, t: 24, b: 34 };
  const ePlotW = earningsWidth - ePad.l - ePad.r;
  const ePlotH = eH - ePad.t - ePad.b;
  const eVals = chartData.map((d) => d.earnings);
  const eMax = Math.ceil(Math.max(1000, ...eVals) / 250) * 250;
  const eTicks = [0, eMax * 0.25, eMax * 0.5, eMax * 0.75, eMax];
  const ePoints = chartData.map((item, idx) => ({
    ...item,
    x: ePad.l + (idx / Math.max(chartData.length - 1, 1)) * ePlotW,
    y: ePad.t + ePlotH - (item.earnings / eMax) * ePlotH,
  }));
  const eLinePath = buildSmoothPath(ePoints);
  const eAreaPath =
    ePoints.length > 0
      ? `${eLinePath} L ${ePoints[ePoints.length - 1].x} ${ePad.t + ePlotH} L ${ePoints[0].x} ${ePad.t + ePlotH} Z`
      : '';
  const eActive = hoveredEarningsIdx !== null ? ePoints[hoveredEarningsIdx] : null;
  const eTotal = eVals.reduce((s, v) => s + v, 0);
  const ePeak = eVals.length ? Math.max(...eVals) : 0;

  // ================= GRAPH 2: NET PROFIT BAR CHART GEOMETRY =================
  const pCompact = profitWidth < 520;
  const pH = pCompact ? 225 : 270;
  const pPad = { l: pCompact ? 48 : 64, r: pCompact ? 16 : 24, t: 24, b: 34 };
  const pPlotW = profitWidth - pPad.l - pPad.r;
  const pPlotH = pH - pPad.t - pPad.b;
  const pVals = chartData.map((d) => d.profit);
  const pMax = Math.ceil(Math.max(800, ...pVals) / 200) * 200;
  const pTicks = [0, pMax * 0.25, pMax * 0.5, pMax * 0.75, pMax];
  const pSlotW = pPlotW / Math.max(chartData.length, 1);
  const pBarW = Math.min(42, Math.max(14, pSlotW * 0.54));
  const pBars = chartData.map((item, idx) => {
    const h = Math.max(6, (item.profit / pMax) * pPlotH);
    const x = pPad.l + idx * pSlotW + pSlotW / 2;
    const y = pPad.t + pPlotH - h;
    return {
      ...item,
      x,
      y,
      barX: x - pBarW / 2,
      barY: y,
      barH: h,
    };
  });
  const pActive = hoveredProfitIdx !== null ? pBars[hoveredProfitIdx] : null;
  const pTotal = pVals.reduce((s, v) => s + v, 0);
  const pAvg = pVals.length ? Math.round(pTotal / pVals.length) : 0;

  // ================= GRAPH 3: DISTANCE COLUMN + TREND CURVE GEOMETRY =================
  const dCompact = distWidth < 520;
  const dH = dCompact ? 225 : 270;
  const dPad = { l: dCompact ? 50 : 66, r: dCompact ? 16 : 24, t: 24, b: 34 };
  const dPlotW = distWidth - dPad.l - dPad.r;
  const dPlotH = dH - dPad.t - dPad.b;
  const dVals = chartData.map((d) => d.distance);
  const dMax = Math.ceil(Math.max(100, ...dVals) / 25) * 25;
  const dTicks = [0, dMax * 0.25, dMax * 0.5, dMax * 0.75, dMax];
  const dSlotW = dPlotW / Math.max(chartData.length, 1);
  const dBarW = Math.min(34, Math.max(10, dSlotW * 0.42));
  const dPoints = chartData.map((item, idx) => {
    const x = dPad.l + idx * dSlotW + dSlotW / 2;
    const h = Math.max(6, (item.distance / dMax) * dPlotH);
    const y = dPad.t + dPlotH - h;
    return { ...item, x, y, barX: x - dBarW / 2, barH: h };
  });
  const dLinePath = buildSmoothPath(dPoints);
  const dActive = hoveredDistIdx !== null ? dPoints[hoveredDistIdx] : null;
  const dTotal = dVals.reduce((s, v) => s + v, 0);
  const dPeak = dVals.length ? Math.max(...dVals) : 0;

  return (
    <div className="w-full min-w-0 space-y-6 sm:space-y-9">
      {/* Quick Search Matches (when searching from navbar) */}
      {searchQuery.trim() && (
        <section className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Matching Campaigns ({searchMatches.length})
            </h3>
            <button
              type="button"
              onClick={() => handleBannerAction('campaigns')}
              className="text-sm font-semibold text-blue-700 hover:underline"
            >
              View All &rarr;
            </button>
          </div>
          {searchMatches.length === 0 ? (
            <p className="text-sm text-slate-600">
              No active campaigns match &ldquo;{searchQuery}&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {searchMatches.map((ad) => (
                <button
                  key={ad._id}
                  type="button"
                  onClick={() => handleBannerAction('campaigns')}
                  className="text-left p-3.5 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-100 transition-colors flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{ad.title}</p>
                    <p className="text-xs text-slate-500 uppercase">{ad.vehicleTypeRequired}</p>
                  </div>
                  <span className="text-sm font-bold text-blue-700 shrink-0">
                    ₹{ad.budget || ad.payout || 'N/A'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ================= 0. DRIVER WELCOME HEADER ================= */}
      <section ref={addSectionRef} className="w-full min-w-0 opacity-0">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-snug">
            Welcome back,{' '}
            <span className="text-blue-700">
              {(user?.name || user?.fullName || 'Driver').trim().split(/\s+/)[0]}
            </span>
          </h2>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 text-xs sm:text-sm font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-700" />
            {user?.isKycVerified !== false ? 'Verified' : 'Pending KYC'}
          </span>
        </div>
        <p className="mt-1 text-sm sm:text-[15px] text-slate-600">
          Here is a quick look at your{' '}
          <span className="font-medium text-blue-700">active wraps</span>, daily routes, and payouts.
        </p>
      </section>

      {/* ================= 1. MANUAL + AUTO LARGER BANNER CAROUSEL ================= */}
      <section
        ref={addSectionRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="opacity-0"
      >
        {/* ---- DESKTOP: 2-UP CAROUSEL WITH MANUAL ARROWS + DOTS + SWIPE ---- */}
        <div
          className="hidden lg:block relative group"
          onTouchStart={handleBannerTouchStart}
          onTouchEnd={(e) => handleBannerTouchEnd(e, 'desktop')}
        >
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm">
            <div
              className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateX(-${desktopIndex * 100}%)` }}
            >
              {DESKTOP_PAIRS.map((pair, pairIdx) => (
                <div key={pairIdx} className="w-full shrink-0 grid grid-cols-2 gap-4 bg-white p-1">
                  {pair.map((slide) => (
                    <div
                      key={slide.id}
                      className="group/card relative w-full h-[225px] xl:h-[260px] rounded-xl overflow-hidden bg-blue-950 border border-slate-200/80"
                    >
                      <img
                        src={slide.image}
                        alt={slide.title}
                        className="w-full h-full object-fill transition-transform duration-500 group-hover/card:scale-[1.02]"
                      />

                      <button
                        type="button"
                        onClick={() => handleBannerAction(slide.targetTab)}
                        className={`absolute bottom-4 z-10 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold shadow-md transition-all duration-200 active:scale-95 ${
                          slide.ctaAlign === 'right' ? 'right-5' : 'left-5'
                        } ${
                          slide.ctaTheme === 'white'
                            ? 'bg-white text-blue-700 hover:bg-blue-50'
                            : 'bg-blue-700 text-white hover:bg-blue-800'
                        }`}
                      >
                        <span>{slide.ctaText}</span>
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-200 group-hover/card:translate-x-0.5"
                          strokeWidth={2.5}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Desktop Manual Scroll Arrows */}
          <button
            type="button"
            onClick={() => stepDesktopBanner(-1)}
            aria-label="Previous banners"
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 hover:text-blue-700 shadow-md border border-slate-200/80 flex items-center justify-center opacity-85 group-hover:opacity-100 transition-all active:scale-95"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => stepDesktopBanner(1)}
            aria-label="Next banners"
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 hover:text-blue-700 shadow-md border border-slate-200/80 flex items-center justify-center opacity-85 group-hover:opacity-100 transition-all active:scale-95"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* ---- MOBILE / TABLET: SINGLE CAROUSEL WITH MANUAL ARROWS + SWIPE ---- */}
        <div
          className="lg:hidden relative"
          onTouchStart={handleBannerTouchStart}
          onTouchEnd={(e) => handleBannerTouchEnd(e, 'mobile')}
        >
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 shadow-sm bg-blue-950">
            <div
              className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateX(-${mobileIndex * 100}%)` }}
            >
              {BANNER_SLIDES.map((slide) => (
                <div
                  key={slide.id}
                  className="relative w-full shrink-0 h-[150px] sm:h-[220px]"
                >
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="w-full h-full object-fill"
                  />

                  <button
                    type="button"
                    onClick={() => handleBannerAction(slide.targetTab)}
                    className={`absolute bottom-2.5 sm:bottom-4 z-10 inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold shadow-md active:scale-95 transition-transform ${
                      slide.ctaAlign === 'right' ? 'right-3 sm:right-4' : 'left-3 sm:left-4'
                    } ${
                      slide.ctaTheme === 'white'
                        ? 'bg-white text-blue-700'
                        : 'bg-blue-700 text-white'
                    }`}
                  >
                    <span>{slide.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile Manual Arrows */}
          <button
            type="button"
            onClick={() => stepMobileBanner(-1)}
            aria-label="Previous slide"
            className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md flex items-center justify-center active:scale-95"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => stepMobileBanner(1)}
            aria-label="Next slide"
            className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md flex items-center justify-center active:scale-95"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* ================= 2. KPI CARDS (2x2 ON MOBILE, 4-COL ON DESKTOP) ================= */}
      <section
        ref={addSectionRef}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6 opacity-0"
      >
        {driverStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.id}
              className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between min-w-0"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-semibold text-slate-500 truncate">
                  {stat.label}
                </span>
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={2} />
                </div>
              </div>

              <div className="mt-3 sm:mt-4">
                {stat.trendType === 'status' ? (
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        stat.isActiveState ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                    />
                    <span
                      className={`text-lg sm:text-2xl font-bold tracking-tight truncate ${
                        stat.isActiveState ? 'text-emerald-600' : 'text-amber-600'
                      }`}
                    >
                      {stat.value}
                    </span>
                  </div>
                ) : (
                  <p className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
                    {stat.value}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* ================= 3. GRAPH SECTION 1: EARNINGS OVERVIEW ================= */}
      <section ref={addSectionRef} className="space-y-4 opacity-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
              Earnings Overview
            </h2>
          </div>

          <div ref={dropdownRef} className="relative self-start sm:self-center shrink-0">
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:border-blue-300 shadow-sm transition-colors"
            >
              <span>{timeframe}</span>
              <ChevronDown
                className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-1.5 w-40 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-30">
                {Object.keys(FALLBACK_EARNINGS_DATA).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setTimeframe(option);
                      setHoveredEarningsIdx(null);
                      setHoveredProfitIdx(null);
                      setHoveredDistIdx(null);
                      setDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-sm transition-colors ${
                      timeframe === option
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 sm:p-7 border border-slate-100 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-6 pb-5 border-b border-slate-100">
            <div className="flex items-center gap-6 sm:gap-10">
              <div>
                <p className="text-sm font-medium text-slate-500">Period Total</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
                  ₹{eTotal.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="h-10 w-px bg-slate-200" />
              <div>
                <p className="text-sm font-medium text-slate-500">Highest</p>
                <p className="text-xl sm:text-2xl font-bold text-blue-700 tracking-tight mt-0.5">
                  ₹{ePeak.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          </div>

          <div
            ref={earningsContainerRef}
            className="relative w-full overflow-hidden touch-pan-y cursor-crosshair"
            {...makeChartHandlers(ePoints, setHoveredEarningsIdx)}
          >
            <svg
              width={earningsWidth}
              height={eH}
              viewBox={`0 0 ${earningsWidth} ${eH}`}
              className="w-full block select-none"
              role="img"
              aria-label="Driver earnings spline chart"
            >
              <defs>
                <linearGradient id="earningsGradFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {eTicks.map((tick) => {
                const y = ePad.t + ePlotH - (tick / eMax) * ePlotH;
                return (
                  <g key={tick}>
                    <line
                      x1={ePad.l}
                      y1={y}
                      x2={earningsWidth - ePad.r}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                    <text
                      x={ePad.l - 10}
                      y={y + 4}
                      textAnchor="end"
                      fontSize={eCompact ? 11.5 : 12.5}
                      className="fill-slate-500"
                    >
                      {eCompact && tick >= 1000
                        ? `₹${(tick / 1000).toFixed(tick % 1000 === 0 ? 0 : 1)}k`
                        : `₹${Math.round(tick)}`}
                    </text>
                  </g>
                );
              })}

              {ePoints.map((pt, idx) => (
                <g key={`e-${pt.date}-${idx}`}>
                  <line
                    x1={pt.x}
                    y1={ePad.t}
                    x2={pt.x}
                    y2={ePad.t + ePlotH}
                    stroke="#F1F5F9"
                    strokeWidth="1"
                  />
                  {getVisibleXLabel(idx, ePoints.length, eCompact) && (
                    <text
                      x={pt.x}
                      y={eH - 10}
                      textAnchor={
                        idx === 0 ? 'start' : idx === ePoints.length - 1 ? 'end' : 'middle'
                      }
                      fontSize={eCompact ? 11.5 : 12.5}
                      className="fill-slate-500"
                    >
                      {pt.date}
                    </text>
                  )}
                </g>
              ))}

              <path ref={earningsAreaRef} d={eAreaPath} fill="url(#earningsGradFill)" />
              <path
                ref={earningsLineRef}
                d={eLinePath}
                fill="none"
                stroke="#1D4ED8"
                strokeWidth={eCompact ? 2.75 : 3.25}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              <g ref={earningsDotsRef}>
                {ePoints.map((pt, idx) => (
                  <circle
                    key={`edot-${pt.date}-${idx}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredEarningsIdx === idx ? 6.5 : 4}
                    fill={hoveredEarningsIdx === idx ? '#1D4ED8' : '#FFFFFF'}
                    stroke="#1D4ED8"
                    strokeWidth={2.5}
                    className="transition-all duration-150"
                  />
                ))}
              </g>

              {eActive && (
                <g className="pointer-events-none">
                  <line
                    x1={eActive.x}
                    y1={ePad.t}
                    x2={eActive.x}
                    y2={ePad.t + ePlotH}
                    stroke="#1D4ED8"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    opacity="0.55"
                  />
                  <circle cx={eActive.x} cy={eActive.y} r={12} fill="#1D4ED8" opacity="0.16" />
                </g>
              )}
            </svg>

            <GraphHoverTooltip
              point={eActive}
              containerWidth={earningsWidth}
              label="earned"
              valueText={eActive ? `₹${eActive.earnings.toLocaleString('en-IN')}` : ''}
              dotColor="#3B82F6"
            />
          </div>
        </div>
      </section>

      {/* ================= 4. GRAPH SECTION 2: NET PROFIT ================= */}
      <section ref={addSectionRef} className="space-y-4 opacity-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            Net Profit
          </h2>
        </div>

        <div className="bg-white rounded-2xl p-5 sm:p-7 border border-slate-100 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center gap-6 sm:gap-10 pb-5 border-b border-slate-100">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Net Share</p>
              <p className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
                ₹{pTotal.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="h-10 w-px bg-slate-200" />
            <div>
              <p className="text-sm font-medium text-slate-500">Average / Entry</p>
              <p className="text-xl sm:text-2xl font-bold text-emerald-600 tracking-tight mt-0.5">
                ₹{pAvg.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div
            ref={profitContainerRef}
            className="relative w-full overflow-hidden touch-pan-y cursor-crosshair"
            {...makeChartHandlers(pBars, setHoveredProfitIdx)}
          >
            <svg
              width={profitWidth}
              height={pH}
              viewBox={`0 0 ${profitWidth} ${pH}`}
              className="w-full block select-none"
              role="img"
              aria-label="Driver net profit bar chart"
            >
              <defs>
                <linearGradient id="profitBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>

              {pTicks.map((tick) => {
                const y = pPad.t + pPlotH - (tick / pMax) * pPlotH;
                return (
                  <g key={tick}>
                    <line
                      x1={pPad.l}
                      y1={y}
                      x2={profitWidth - pPad.r}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                    <text
                      x={pPad.l - 10}
                      y={y + 4}
                      textAnchor="end"
                      fontSize={pCompact ? 11.5 : 12.5}
                      className="fill-slate-500"
                    >
                      {pCompact && tick >= 1000
                        ? `₹${(tick / 1000).toFixed(tick % 1000 === 0 ? 0 : 1)}k`
                        : `₹${Math.round(tick)}`}
                    </text>
                  </g>
                );
              })}

              <g ref={profitBarsRef}>
                {pBars.map((bar, idx) => {
                  const isActive = hoveredProfitIdx === idx;
                  return (
                    <rect
                      key={`pbar-${bar.date}-${idx}`}
                      x={bar.barX}
                      y={bar.barY}
                      width={pBarW}
                      height={bar.barH}
                      rx={8}
                      fill={isActive ? '#047857' : 'url(#profitBarGrad)'}
                      opacity={hoveredProfitIdx !== null && !isActive ? 0.55 : 1}
                      className="transition-opacity duration-150"
                    />
                  );
                })}
              </g>

              {pActive && (
                <line
                  x1={pActive.x}
                  y1={pPad.t}
                  x2={pActive.x}
                  y2={pPad.t + pPlotH}
                  stroke="#059669"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  opacity="0.55"
                  className="pointer-events-none"
                />
              )}

              {pBars.map((bar, idx) =>
                getVisibleXLabel(idx, pBars.length, pCompact) ? (
                  <text
                    key={`plbl-${bar.date}-${idx}`}
                    x={bar.x}
                    y={pH - 10}
                    textAnchor="middle"
                    fontSize={pCompact ? 11.5 : 12.5}
                    className="fill-slate-500"
                  >
                    {bar.date}
                  </text>
                ) : null
              )}
            </svg>

            <GraphHoverTooltip
              point={pActive}
              containerWidth={profitWidth}
              label="net"
              valueText={pActive ? `₹${pActive.profit.toLocaleString('en-IN')}` : ''}
              dotColor="#10B981"
            />
          </div>
        </div>
      </section>

      {/* ================= 5. GRAPH SECTION 3: DISTANCE COVERED ================= */}
      <section ref={addSectionRef} className="space-y-4 opacity-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Route className="w-5 h-5" />
          </div>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            Distance Covered
          </h2>
        </div>

        <div className="bg-white rounded-2xl p-5 sm:p-7 border border-slate-100 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center gap-6 sm:gap-10 pb-5 border-b border-slate-100">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Distance</p>
              <p className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
                {dTotal.toLocaleString('en-IN')} km
              </p>
            </div>
            <div className="h-10 w-px bg-slate-200" />
            <div>
              <p className="text-sm font-medium text-slate-500">Peak</p>
              <p className="text-xl sm:text-2xl font-bold text-indigo-600 tracking-tight mt-0.5">
                {dPeak.toLocaleString('en-IN')} km
              </p>
            </div>
          </div>

          <div
            ref={distContainerRef}
            className="relative w-full overflow-hidden touch-pan-y cursor-crosshair"
            {...makeChartHandlers(dPoints, setHoveredDistIdx)}
          >
            <svg
              width={distWidth}
              height={dH}
              viewBox={`0 0 ${distWidth} ${dH}`}
              className="w-full block select-none"
              role="img"
              aria-label="Driver distance covered column and trend chart"
            >
              {dTicks.map((tick) => {
                const y = dPad.t + dPlotH - (tick / dMax) * dPlotH;
                return (
                  <g key={tick}>
                    <line
                      x1={dPad.l}
                      y1={y}
                      x2={distWidth - dPad.r}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                    <text
                      x={dPad.l - 10}
                      y={y + 4}
                      textAnchor="end"
                      fontSize={dCompact ? 11.5 : 12.5}
                      className="fill-slate-500"
                    >
                      {`${Math.round(tick)} km`}
                    </text>
                  </g>
                );
              })}

              <g ref={distBarsRef}>
                {dPoints.map((pt, idx) => (
                  <rect
                    key={`dbar-${pt.date}-${idx}`}
                    x={pt.barX}
                    y={pt.y}
                    width={dBarW}
                    height={pt.barH}
                    rx={7}
                    fill={hoveredDistIdx === idx ? '#C7D2FE' : '#E0E7FF'}
                  />
                ))}
              </g>

              <path
                ref={distLineRef}
                d={dLinePath}
                fill="none"
                stroke="#4F46E5"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {dPoints.map((pt, idx) => (
                <g key={`ddot-${pt.date}-${idx}`}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredDistIdx === idx ? 6 : 4}
                    fill={hoveredDistIdx === idx ? '#4F46E5' : '#FFFFFF'}
                    stroke="#4F46E5"
                    strokeWidth={2.5}
                  />
                  {getVisibleXLabel(idx, dPoints.length, dCompact) && (
                    <text
                      x={pt.x}
                      y={dH - 10}
                      textAnchor="middle"
                      fontSize={dCompact ? 11.5 : 12.5}
                      className="fill-slate-500"
                    >
                      {pt.date}
                    </text>
                  )}
                </g>
              ))}

              {dActive && (
                <g className="pointer-events-none">
                  <line
                    x1={dActive.x}
                    y1={dPad.t}
                    x2={dActive.x}
                    y2={dPad.t + dPlotH}
                    stroke="#4F46E5"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    opacity="0.55"
                  />
                  <circle cx={dActive.x} cy={dActive.y} r={11} fill="#4F46E5" opacity="0.16" />
                </g>
              )}
            </svg>

            <GraphHoverTooltip
              point={dActive}
              containerWidth={distWidth}
              label="driven"
              valueText={dActive ? `${dActive.distance} km` : ''}
              dotColor="#6366F1"
            />
          </div>
        </div>
      </section>

      {/* ================= 6. DRIVER OVERVIEW FOOTER ================= */}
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
                {user?.isKycVerified !== false ? 'Verified' : 'Pending KYC'}
              </span>
            </div>
            <p className="text-base sm:text-lg !text-slate-600 leading-relaxed break-words">
              Drive your daily routes, upload weekly proof, and receive 90% direct UPI payouts.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-base sm:text-lg text-slate-700 pt-0.5">
              <span className="inline-flex items-center gap-2 capitalize font-medium min-w-0">
                <Car className="w-5 h-5 text-blue-700 shrink-0" />
                <span className="truncate">
                  {user?.vehicleType || 'Commercial'}
                  {user?.vehicleNumber ? ` (${user.vehicleNumber})` : ''}
                </span>
              </span>
              <span className="inline-flex items-center gap-2 text-emerald-600 font-semibold shrink-0">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                GPS Active
              </span>
            </div>
          </div>

          {/* Payout Terms & Quick Support */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-7 sm:gap-12 text-base sm:text-lg w-full lg:w-auto min-w-0">
            <div className="space-y-3 min-w-0">
              <p className="font-bold uppercase tracking-wider !text-slate-900 text-sm sm:text-base">
                Payout Terms
              </p>
              <ul className="space-y-2.5 text-slate-600">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>90% Share &bull; Direct UPI</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="w-5 h-5 text-blue-700 shrink-0" />
                  <span>7-Day Proof Cycle</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3 min-w-0">
              <p className="font-bold uppercase tracking-wider !text-slate-900 text-sm sm:text-base">
                Driver Support
              </p>
              <ul className="space-y-2.5 text-slate-600">
                <li className="flex items-center gap-2.5 min-w-0">
                  <Mail className="w-5 h-5 text-blue-700 shrink-0" />
                  <a
                    href="mailto:support@transitads.in"
                    className="break-words hover:text-blue-700 transition-colors"
                  >
                    support@transitads.in
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleBannerAction('settings')}
                    className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:text-blue-800 hover:underline py-0.5 text-left transition-colors"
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
            <span>Built for drivers with</span>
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

export default DriverOverview;
