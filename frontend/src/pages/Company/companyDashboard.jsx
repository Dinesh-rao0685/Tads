import React, { useState, useEffect, useLayoutEffect, useRef, useContext, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { gsap } from "gsap";
import {
  LayoutDashboard,
  Megaphone,
  PlusCircle,
  Users,
  ShieldCheck,
  MapPin,
  Sparkles,
  LogOut,
  Search,
  X,
  MoreHorizontal,
  Plus,
  Settings,
} from "lucide-react";
import { AppContext } from "../../context/appContext";
import NotificationBell from "../../components/notificationBell.jsx";
import CompanyOverview from "./companyOverview";
import CreateCampaign from "./createCampain";
import CampaignList from "./campaignList";
import DriverApplications from "./driverApplication";
import CompanyReviewPanel from "./verifyProofs";
import LiveTracking from "./liveTracking";
import CampaignPage from "./campaignPage";
import CompanySettings from "./companySettings";

const NAV_ITEMS = [
  {
    id: "overview",
    label: "Overview",
    mobileLabel: "Home",
    icon: LayoutDashboard,
  },
  {
    id: "campaigns",
    label: "Campaigns",
    mobileLabel: "Ads",
    icon: Megaphone,
  },
  {
    id: "requests",
    label: "Driver Requests",
    mobileLabel: "Requests",
    icon: Users,
  },
  {
    id: "verifying",
    label: "Verify Proofs",
    mobileLabel: "Proofs",
    icon: ShieldCheck,
  },
  {
    id: "create",
    label: "Launch Ad",
    mobileLabel: "Launch",
    icon: PlusCircle,
  },
  {
    id: "tracking",
    label: "Live Tracking",
    mobileLabel: "Tracking",
    icon: MapPin,
  },
  {
    id: "campaign",
    label: "AI Studio",
    mobileLabel: "Studio",
    icon: Sparkles,
  },
];

// 5-slot curved mobile dock: 2 left | elevated center CTA | 1 right | More menu
const MOBILE_LEFT_TABS = [NAV_ITEMS[0], NAV_ITEMS[1]];
const MOBILE_CENTER_TAB = NAV_ITEMS[4]; // Launch Ad
const MOBILE_RIGHT_TAB = NAV_ITEMS[2]; // Driver Requests
const MOBILE_MORE_TABS = [NAV_ITEMS[3], NAV_ITEMS[5], NAV_ITEMS[6]];

const CompanyDashboard = () => {
  const navigate = useNavigate();
  const { user, logoutUser, applications = [] } = useContext(AppContext);

  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [prefilledPosterUrl, setPrefilledPosterUrl] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [showBottomLabels, setShowBottomLabels] = useState(true);

  const contentRef = useRef(null);
  const tabPanelRef = useRef(null);
  const bottomNavRef = useRef(null);
  const moreMenuRef = useRef(null);
  const mobileSearchDrawerRef = useRef(null);
  const scrollIdleTimerRef = useRef(null);

  // Refs for the sliding active indicator
  const navRef = useRef(null);
  const navButtonRefs = useRef({});
  const indicatorRef = useRef(null);
  const hasMountedIndicator = useRef(false);

  const pendingRequestsCount = Array.isArray(applications)
    ? applications.filter((app) => app.status === "pending").length
    : 0;

  // Smoothly slide the active cutout on desktop sidebar (snap synchronously before first paint on refresh)
  useLayoutEffect(() => {
    const syncIndicator = (animate = true) => {
      const indicator = indicatorRef.current;
      const activeBtn = navButtonRefs.current[activeTab];
      if (!indicator) return;

      if (!activeBtn) {
        gsap.set(indicator, { opacity: 0 });
        return;
      }

      const targetY = Math.round(activeBtn.offsetTop);
      const targetHeight = Math.round(activeBtn.offsetHeight);
      if (targetHeight === 0) return;

      const isCurrentlyHidden = Number(gsap.getProperty(indicator, "opacity")) === 0;

      if (!hasMountedIndicator.current || !animate || isCurrentlyHidden) {
        gsap.set(indicator, { y: targetY, height: targetHeight, opacity: 1 });
        hasMountedIndicator.current = true;
      } else {
        gsap.to(indicator, {
          y: targetY,
          height: targetHeight,
          opacity: 1,
          duration: 0.42,
          ease: "expo.out",
          overwrite: "auto",
          force3D: true,
        });
      }
    };

    syncIndicator(true);

    const navEl = navRef.current;
    if (!navEl) return;
    const observer = new ResizeObserver(() => syncIndicator(false));
    observer.observe(navEl);

    return () => observer.disconnect();
  }, [activeTab]);

  // Animate mobile "..." popover on open
  useEffect(() => {
    if (moreMenuOpen && moreMenuRef.current) {
      gsap.fromTo(
        moreMenuRef.current,
        { opacity: 0, y: 12, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: "power3.out" },
      );
    }
  }, [moreMenuOpen]);

  // Animate expandable mobile search drawer
  useEffect(() => {
    if (mobileSearchOpen && mobileSearchDrawerRef.current) {
      gsap.fromTo(
        mobileSearchDrawerRef.current,
        { opacity: 0, y: -8 },
        { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" },
      );
    }
  }, [mobileSearchOpen]);

  // Smooth transition & scroll reset when switching tabs
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTo({ top: 0, behavior: "auto" });
    }
    if (!tabPanelRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        tabPanelRef.current,
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          ease: "power3.out",
          clearProps: "transform,opacity",
        },
      );
    });
    return () => ctx.revert();
  }, [activeTab]);

  const triggerScrollActivity = useCallback(() => {
    setShowBottomLabels(true);
    if (scrollIdleTimerRef.current) {
      clearTimeout(scrollIdleTimerRef.current);
    }
    scrollIdleTimerRef.current = setTimeout(() => {
      setShowBottomLabels(false);
    }, 2200);
  }, []);

  // Show bottom tab names while scrolling; hide smoothly after 2.2s idle
  useEffect(() => {
    scrollIdleTimerRef.current = setTimeout(() => {
      setShowBottomLabels(false);
    }, 2200);

    const scrollEl = contentRef.current;
    if (!scrollEl) {
      return () => {
        if (scrollIdleTimerRef.current) clearTimeout(scrollIdleTimerRef.current);
      };
    }

    const onActivity = () => triggerScrollActivity();
    scrollEl.addEventListener("scroll", onActivity, { passive: true });
    scrollEl.addEventListener("touchmove", onActivity, { passive: true });

    return () => {
      scrollEl.removeEventListener("scroll", onActivity);
      scrollEl.removeEventListener("touchmove", onActivity);
      if (scrollIdleTimerRef.current) clearTimeout(scrollIdleTimerRef.current);
    };
  }, [triggerScrollActivity]);

  // Animate bottom nav labels hiding/showing smoothly with GSAP
  useEffect(() => {
    if (!bottomNavRef.current) return;
    const labels = bottomNavRef.current.querySelectorAll(".bottom-nav-label");
    if (!labels.length) return;

    const ctx = gsap.context(() => {
      if (showBottomLabels || moreMenuOpen) {
        gsap.to(labels, {
          height: "auto",
          opacity: 1,
          y: 0,
          marginTop: 4,
          duration: 0.28,
          ease: "power2.out",
          overwrite: "auto",
        });
      } else {
        gsap.to(labels, {
          height: 0,
          opacity: 0,
          y: 5,
          marginTop: 0,
          duration: 0.34,
          ease: "power2.inOut",
          overwrite: "auto",
        });
      }
    }, bottomNavRef);

    return () => ctx.revert();
  }, [showBottomLabels, moreMenuOpen]);

  const handleTabSelect = (tabId) => {
    triggerScrollActivity();
    setActiveTab(tabId);
    setMoreMenuOpen(false);
  };

  const handleLogout = async () => {
    setMoreMenuOpen(false);
    try {
      setIsLoggingOut(true);
      await logoutUser();
      toast.success("Logged out successfully!");
      navigate("/company-login");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to log out. Please try again.");
      setIsLoggingOut(false);
    }
  };

  const currentTabLabel =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label ||
    (activeTab === "settings" ? "Settings" : "Dashboard");

  const isMoreTabActive =
    MOBILE_MORE_TABS.some((item) => item.id === activeTab) ||
    activeTab === "settings";

  const companyName = user?.companyName || user?.name || "Enterprise Brand";
  const companyInitials =
    companyName
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "CO";

  return (
    <div className="no-scrollbar-all h-[100dvh] lg:h-screen w-full bg-white lg:bg-[#e9ecef] overflow-hidden flex">
      {/* Main Outer Frame locked to viewport height (top 4rem #e9ecef behind sidebar curve) */}
      <div className="w-full h-full bg-[#F4F7F8] lg:bg-[linear-gradient(to_bottom,#e9ecef_4rem,#F4F7F8_4rem)] flex overflow-hidden">
        {/* ================= DESKTOP FLUSH LEFT SIDEBAR (DEEP TEAL) ================= */}
        <aside className="hidden lg:flex flex-col w-[84px] xl:w-[236px] sticky top-0 h-full bg-teal-800 text-white rounded-r-[1.75rem] pb-5 select-none shrink-0 transition-[width] duration-300">
          {/* Brand Header aligned to 4rem navbar height */}
          <div className="h-16 shrink-0 flex items-center justify-center xl:justify-start px-2 xl:px-6">
            {/* Compact TA monogram on lg rail (84px) */}
            <span
              aria-label="Transit Ads"
              className="xl:hidden relative inline-flex items-baseline pt-[5.5px] font-extrabold text-[1.35rem] tracking-tight text-white leading-none"
            >
              <span
                aria-hidden="true"
                className="absolute top-0 left-0 right-0 h-[3px] rounded-full bg-white"
              />
              <span
                aria-hidden="true"
                className="relative inline-block w-[4px] h-[0.73em] ml-[4px] mr-[2px] shrink-0"
              >
                <span className="absolute inset-x-0 bottom-0 -top-[5px] bg-white rounded-b-[1px]" />
              </span>
              <span>A</span>
            </span>

            {/* Full Transit Ads wordmark on xl+ sidebar */}
            <span className="hidden xl:inline-flex relative items-baseline pt-[5.5px] font-extrabold text-[1.5rem] tracking-tight text-white leading-none">
              <span
                aria-hidden="true"
                className="absolute top-0 left-0 right-0 h-[3.5px] rounded-full bg-white"
              />
              <span className="sr-only">T</span>
              <span
                aria-hidden="true"
                className="relative inline-block w-[4.5px] h-[0.73em] ml-[6px] mr-[2.5px] shrink-0"
              >
                <span className="absolute inset-x-0 bottom-0 -top-[5.5px] bg-white rounded-b-[1px]" />
              </span>
              <span>ransit Ads</span>
            </span>
          </div>

          {/* Primary Navigation with #e9ecef Sliding Cutout */}
          <nav
            ref={navRef}
            className="relative flex-1 flex flex-col justify-between min-h-0 pl-3 pt-4"
          >
            <div
              ref={indicatorRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 right-0 top-0 bg-[#e9ecef] rounded-l-2xl z-0 opacity-0 will-change-transform"
            >
              <span
                className="pointer-events-none absolute right-0 w-3.5 h-3.5"
                style={{
                  bottom: "calc(100% - 1px)",
                  background:
                    "radial-gradient(circle 14px at 0 0, transparent 13.75px, #e9ecef 14.25px)",
                }}
              />
              <span
                className="pointer-events-none absolute right-0 w-3.5 h-3.5"
                style={{
                  top: "calc(100% - 1px)",
                  background:
                    "radial-gradient(circle 14px at 0 100%, transparent 13.75px, #e9ecef 14.25px)",
                }}
              />
            </div>

            <div className="flex flex-col gap-1 overflow-y-auto no-scrollbar">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const showBadge = item.id === "requests" && pendingRequestsCount > 0;

                return (
                  <button
                    key={item.id}
                    ref={(el) => (navButtonRefs.current[item.id] = el)}
                    onClick={() => handleTabSelect(item.id)}
                    title={item.label}
                    className={`company-sidebar-item relative z-10 flex items-center justify-center xl:justify-between gap-3 px-3.5 xl:px-4 py-2.5 rounded-l-2xl text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? "text-slate-900"
                        : "text-teal-100/90 hover:text-white hover:bg-teal-700/60 mr-3 rounded-r-xl"
                    }`}
                  >
                    <span className="flex items-center gap-3.5 min-w-0">
                      <Icon
                        className={`w-[18px] h-[18px] shrink-0 transition-transform duration-200 ${
                          isActive ? "scale-105 text-teal-800" : ""
                        }`}
                        strokeWidth={2}
                      />
                      <span className="hidden xl:block truncate">{item.label}</span>
                    </span>

                    {showBadge && (
                      <span
                        className={`hidden xl:inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold ${
                          isActive
                            ? "bg-teal-800 text-white"
                            : "bg-amber-400 text-slate-900"
                        }`}
                      >
                        {pendingRequestsCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Bottom Utility Settings & Logout */}
            <div className="pt-4 mt-4 border-t border-teal-700/70 flex flex-col gap-1">
              <button
                ref={(el) => (navButtonRefs.current.settings = el)}
                onClick={() => handleTabSelect("settings")}
                title="Settings"
                className={`company-sidebar-item relative z-10 flex items-center justify-center xl:justify-start gap-3.5 px-3.5 xl:px-4 py-3 rounded-l-2xl text-sm font-semibold transition-all duration-200 ${
                  activeTab === "settings"
                    ? "text-slate-900"
                    : "text-teal-100/90 hover:text-white hover:bg-teal-700/60 mr-3 rounded-r-xl"
                }`}
              >
                <Settings
                  className={`w-[18px] h-[18px] shrink-0 ${
                    activeTab === "settings" ? "text-teal-800" : ""
                  }`}
                  strokeWidth={2}
                />
                <span className="hidden xl:block">Settings</span>
              </button>

              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                title="Logout"
                className="company-sidebar-item mr-3 flex items-center justify-center xl:justify-start gap-3.5 px-3.5 xl:px-4 py-3 rounded-xl text-sm font-medium text-teal-100/90 hover:text-white hover:bg-teal-900/60 disabled:opacity-60 transition-colors"
              >
                <LogOut className="w-[18px] h-[18px] shrink-0" strokeWidth={2} />
                <span className="hidden xl:block">
                  {isLoggingOut ? "Logging out..." : "Logout"}
                </span>
              </button>
            </div>
          </nav>
        </aside>

        {/* ================= RIGHT SIDE: STICKY NAVBAR + SCROLLABLE CONTENT ================= */}
        <div className="flex-1 flex flex-col min-w-0 h-full bg-white">
          {/* Sticky Upper Navbar: Deep Teal (#115E59) on Mobile (<lg), #e9ecef on Desktop (lg+) */}
          <header className="sticky top-0 z-30 shrink-0 bg-teal-800 lg:bg-[#e9ecef] backdrop-blur-md border-b border-teal-700/80 lg:border-slate-300/90 text-white lg:text-slate-900 transition-colors">
            <div className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2.5 sm:gap-3">
              {/* Left: Mobile = White Extended-T Transit Ads Wordmark | Desktop = Active Tab Title */}
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleTabSelect("overview")}
                  className="lg:hidden flex items-center shrink-0 focus:outline-none"
                >
                  <span className="relative inline-flex items-baseline pt-[5.5px] font-extrabold text-[1.35rem] sm:text-[1.5rem] tracking-tight text-white leading-none">
                    <span
                      aria-hidden="true"
                      className="absolute top-0 left-0 right-0 h-[3.5px] rounded-full bg-white"
                    />
                    <span className="sr-only">T</span>
                    <span
                      aria-hidden="true"
                      className="relative inline-block w-[4.5px] h-[0.73em] ml-[5.5px] mr-[2px] shrink-0"
                    >
                      <span className="absolute inset-x-0 bottom-0 -top-[5.5px] bg-white rounded-b-[1px]" />
                    </span>
                    <span>ransit Ads</span>
                  </span>
                </button>

                <h1 className="hidden lg:block text-2xl font-bold !text-slate-900 tracking-tight">
                  {currentTabLabel}
                </h1>
              </div>

              {/* Center: Tablet Search (White on Teal) & Desktop Search (White on #e9ecef) */}
              <div className="hidden md:flex flex-1 max-w-md mx-4">
                <div className="relative w-full group">
                  <Search className="w-4 h-4 text-slate-500 group-focus-within:text-teal-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search campaigns, drivers, proofs..."
                    className="w-full pl-10 pr-9 py-2 text-sm !text-slate-900 placeholder:text-slate-500 !bg-white/95 lg:!bg-white/90 border !border-white/20 lg:!border-slate-300/90 rounded-xl outline-none focus:!bg-white focus:!border-teal-700 focus:ring-2 focus:ring-teal-700/15 transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Right Controls: White Icons on Teal (<lg) | Dark Controls on #e9ecef (lg+) */}
              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileSearchOpen((prev) => !prev)}
                  aria-label="Toggle search"
                  className={`md:hidden p-2 rounded-xl transition-colors ${
                    mobileSearchOpen
                      ? "bg-white/20 text-white"
                      : "text-white/90 hover:text-white hover:bg-white/15"
                  }`}
                >
                  {mobileSearchOpen ? (
                    <X className="w-5 h-5" />
                  ) : (
                    <Search className="w-5 h-5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleTabSelect("create")}
                  className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold shadow-sm transition-all active:scale-95"
                >
                  <Plus className="w-4 h-4" strokeWidth={2.5} />
                  <span>New Ad</span>
                </button>

                <NotificationBell
                  onSelectTab={handleTabSelect}
                  brandVariant
                  companyMobileTeal
                />

                {/* Mobile Settings Button matching Driver */}
                <button
                  type="button"
                  onClick={() => handleTabSelect("settings")}
                  aria-label="Settings"
                  className={`lg:hidden p-2 rounded-xl transition-colors ${
                    activeTab === "settings"
                      ? "bg-white/20 text-white"
                      : "text-white/90 hover:text-white hover:bg-white/15"
                  }`}
                >
                  <Settings className="w-5 h-5" strokeWidth={1.8} />
                </button>

                <div className="h-6 w-px bg-slate-400/70 mx-1 hidden lg:block" />

                <button
                  type="button"
                  onClick={() => handleTabSelect("settings")}
                  className="hidden lg:flex items-center gap-2.5 pl-1 pr-2.5 py-1 rounded-full hover:bg-slate-900/10 transition-colors"
                >
                  <div className="w-9 h-9 rounded-full bg-teal-800 text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-sm">
                    {companyInitials}
                  </div>
                  <div className="text-left leading-tight">
                    <p className="text-sm font-semibold !text-slate-900 truncate max-w-[140px]">
                      {companyName}
                    </p>
                    <p className="text-xs !text-slate-700">Enterprise</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Expandable Mobile Search Bar on Teal */}
            {mobileSearchOpen && (
              <div ref={mobileSearchDrawerRef} className="md:hidden px-4 pb-3">
                <div className="relative w-full">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search campaigns, drivers, proofs..."
                    className="w-full pl-10 pr-9 py-2.5 text-base sm:text-sm !text-slate-900 placeholder:text-slate-500 !bg-white border !border-white/20 rounded-xl outline-none focus:!border-teal-500 focus:ring-2 focus:ring-white/25"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </header>

          {/* Independently Scrollable Right Content Section */}
          <main
            ref={contentRef}
            className="no-scrollbar flex-1 bg-[#F4F7F8]/70 p-3.5 sm:p-6 lg:p-8 pb-24 lg:pb-8 overflow-y-auto scroll-smooth"
          >
            <div key={activeTab} ref={tabPanelRef} className="w-full min-w-0">
              {activeTab === "overview" && (
                <CompanyOverview
                  searchQuery={searchQuery}
                  setActiveTab={handleTabSelect}
                />
              )}

              {activeTab === "create" && (
                <CreateCampaign
                  setActiveTab={handleTabSelect}
                  initialPosterUrl={prefilledPosterUrl}
                />
              )}

              {activeTab === "campaigns" && (
                <CampaignList
                  searchQuery={searchQuery}
                  setActiveTab={handleTabSelect}
                />
              )}

              {activeTab === "requests" && (
                <DriverApplications searchQuery={searchQuery} />
              )}

              {activeTab === "tracking" && (
                <LiveTracking searchQuery={searchQuery} />
              )}

              {activeTab === "verifying" && (
                <CompanyReviewPanel searchQuery={searchQuery} />
              )}

              {activeTab === "campaign" && (
                <CampaignPage
                  onUseInCampaign={(uri) => {
                    setPrefilledPosterUrl(uri);
                    handleTabSelect("create");
                  }}
                />
              )}

              {activeTab === "settings" && (
                <CompanySettings
                  onNavigateTab={handleTabSelect}
                  onLogout={handleLogout}
                />
              )}
            </div>
          </main>
        </div>
      </div>

      {/* ================= MOBILE "..." MORE POPOVER MENU ================= */}
      {moreMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div
            onClick={() => setMoreMenuOpen(false)}
            className="absolute inset-0 bg-slate-900/25 backdrop-blur-[1px]"
          />
          <div
            ref={moreMenuRef}
            className="absolute bottom-[74px] right-3 w-56 bg-white rounded-2xl shadow-xl border border-slate-200/80 p-2 z-50"
          >
            <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Company Tools
            </p>
            {MOBILE_MORE_TABS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabSelect(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-teal-50 text-teal-800 font-semibold"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={2} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              onClick={() => handleTabSelect("settings")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                activeTab === "settings"
                  ? "bg-teal-50 text-teal-800 font-semibold"
                  : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" strokeWidth={2} />
              <span>Settings</span>
            </button>

            <div className="my-1.5 border-t border-slate-100" />

            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" strokeWidth={2} />
              <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
            </button>
          </div>
        </div>
      )}

      {/* ================= MOBILE CURVED DOCK BOTTOM NAVIGATION ================= */}
      <nav
        ref={bottomNavRef}
        aria-label="Company Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-teal-700/20 px-2 pt-1.5 pb-2 shadow-[0_-8px_28px_-10px_rgba(15,23,42,0.14)]"
      >
        {/* Smooth center arch dome matching elevated center CTA */}
        <svg
          aria-hidden="true"
          viewBox="0 0 116 22"
          className="pointer-events-none absolute -top-[21px] left-1/2 -translate-x-1/2 w-[116px] h-[22px]"
        >
          <path
            d="M 0 22 C 24 22, 30 2, 58 2 C 86 2, 92 22, 116 22 Z"
            fill="rgba(255,255,255,0.96)"
          />
          <path
            d="M 0 21.3 C 24 21.3, 30 2, 58 2 C 86 2, 92 21.3, 116 21.3"
            fill="none"
            stroke="rgba(15, 118, 110, 0.24)"
            strokeWidth="1.25"
          />
        </svg>

        <div className="relative z-10 grid grid-cols-5 gap-1 max-w-md mx-auto items-end">
          {/* Slots 1 & 2: Left Tabs (Home, Ads) */}
          {MOBILE_LEFT_TABS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleTabSelect(item.id)}
                className="relative flex flex-col items-center justify-center py-0.5 focus:outline-none group"
              >
                <span
                  className={`relative flex items-center justify-center w-11 h-8 rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-teal-700 text-white shadow-sm"
                      : "text-slate-500 group-active:bg-slate-100"
                  }`}
                >
                  <Icon
                    className="w-[19px] h-[19px]"
                    strokeWidth={isActive ? 2.2 : 1.8}
                  />
                </span>

                <span
                  className={`bottom-nav-label overflow-hidden text-[11px] leading-none tracking-tight mt-1 transition-colors duration-200 ${
                    isActive
                      ? "font-bold text-teal-800"
                      : "font-medium text-slate-600"
                  }`}
                >
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}

          {/* Slot 3: Center Elevated Circular Action Button (Launch) */}
          {(() => {
            const CenterIcon = Plus;
            const isCenterActive = activeTab === MOBILE_CENTER_TAB.id;
            return (
              <button
                type="button"
                onClick={() => handleTabSelect(MOBILE_CENTER_TAB.id)}
                className="relative flex flex-col items-center justify-end py-0.5 focus:outline-none group"
              >
                <span
                  className={`-mt-6 flex items-center justify-center w-12 h-12 rounded-full transition-all duration-200 shadow-md ${
                    isCenterActive
                      ? "bg-teal-800 text-white ring-4 ring-teal-100 scale-105"
                      : "bg-slate-100 hover:bg-teal-50 text-teal-800 border border-slate-200/90 group-active:scale-95"
                  }`}
                >
                  <CenterIcon className="w-5 h-5" strokeWidth={2.4} />
                </span>

                <span
                  className={`bottom-nav-label overflow-hidden text-[11px] leading-none tracking-tight mt-1 transition-colors duration-200 ${
                    isCenterActive
                      ? "font-bold text-teal-800"
                      : "font-medium text-slate-600"
                  }`}
                >
                  {MOBILE_CENTER_TAB.mobileLabel}
                </span>
              </button>
            );
          })()}

          {/* Slot 4: Driver Requests Tab with Badge */}
          {(() => {
            const RightIcon = MOBILE_RIGHT_TAB.icon;
            const isRightActive = activeTab === MOBILE_RIGHT_TAB.id;
            const showBadge = pendingRequestsCount > 0;
            return (
              <button
                key={MOBILE_RIGHT_TAB.id}
                onClick={() => handleTabSelect(MOBILE_RIGHT_TAB.id)}
                className="relative flex flex-col items-center justify-center py-0.5 focus:outline-none group"
              >
                <span
                  className={`relative flex items-center justify-center w-11 h-8 rounded-xl transition-all duration-200 ${
                    isRightActive
                      ? "bg-teal-700 text-white shadow-sm"
                      : "text-slate-500 group-active:bg-slate-100"
                  }`}
                >
                  <RightIcon
                    className="w-[19px] h-[19px]"
                    strokeWidth={isRightActive ? 2.2 : 1.8}
                  />
                  {showBadge && (
                    <span className="absolute -top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                      {pendingRequestsCount}
                    </span>
                  )}
                </span>

                <span
                  className={`bottom-nav-label overflow-hidden text-[11px] leading-none tracking-tight mt-1 transition-colors duration-200 ${
                    isRightActive
                      ? "font-bold text-teal-800"
                      : "font-medium text-slate-600"
                  }`}
                >
                  {MOBILE_RIGHT_TAB.mobileLabel}
                </span>
              </button>
            );
          })()}

          {/* Slot 5: Three-Dot More Menu */}
          <button
            type="button"
            onClick={() => {
              triggerScrollActivity();
              setMoreMenuOpen((prev) => !prev);
            }}
            className="flex flex-col items-center justify-center py-0.5 focus:outline-none group"
          >
            <span
              className={`flex items-center justify-center w-11 h-8 rounded-xl transition-all duration-200 ${
                moreMenuOpen || isMoreTabActive
                  ? "bg-teal-700 text-white shadow-sm"
                  : "text-slate-500 group-active:bg-slate-100"
              }`}
            >
              <MoreHorizontal className="w-5 h-5" strokeWidth={2.2} />
            </span>
            <span
              className={`bottom-nav-label overflow-hidden text-[11px] leading-none tracking-tight mt-1 transition-colors duration-200 ${
                moreMenuOpen || isMoreTabActive
                  ? "font-bold text-teal-800"
                  : "font-medium text-slate-600"
              }`}
            >
              More
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default CompanyDashboard;
