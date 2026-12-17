import React, { useState, useEffect, useRef, useContext } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { gsap } from "gsap";
import logo from "../../assets/logo.png";
import {
  LayoutDashboard,
  Megaphone,
  Camera,
  Wallet,
  Car,
  Settings,
  LogOut,
  HelpCircle,
  Search,
  X,
  MoreHorizontal,
} from "lucide-react";
import { AppContext } from "../../context/appContext";
import { useDriverTracking } from "./driverTracking.js";
import NotificationBell from "../../components/notificationBell.jsx";
import DriverOverview from "./driverOverview.jsx";
import BrowseCampaigns from "./driverCampaign.jsx";
import MyAds from "./driverAds.jsx";
import AdVerification from "./adVerification.jsx";
import DriverWallet from "./driverWallet.jsx";
import DriverSettings from "./driverSettings.jsx";

const NAV_ITEMS = [
  {
    id: "overview",
    label: "Overview",
    mobileLabel: "Home",
    icon: LayoutDashboard,
  },
  { id: "campaigns", label: "Campaigns", mobileLabel: "Ads", icon: Megaphone },
  { id: "proofs", label: "Proofs", mobileLabel: "Proofs", icon: Camera },
  { id: "wallet", label: "Wallet", mobileLabel: "Wallet", icon: Wallet },
  { id: "vehicle", label: "My Wraps", mobileLabel: "Wraps", icon: Car },
];

// 4 primary tabs for mobile bottom bar; remaining tabs open via the "..." button
const MOBILE_PRIMARY_TABS = NAV_ITEMS.slice(0, 4);
const MOBILE_MORE_TABS = NAV_ITEMS.slice(4);

const DriverDashboard = () => {
  const navigate = useNavigate();
  const { user, logoutUser, socket } = useContext(AppContext);

  useDriverTracking(user?._id, socket);

  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const shellRef = useRef(null);
  const sidebarRef = useRef(null);
  const contentRef = useRef(null);
  const tabPanelRef = useRef(null);
  const bottomNavRef = useRef(null);
  const moreMenuRef = useRef(null);

  // Refs for the sliding active indicator
  const navRef = useRef(null);
  const navButtonRefs = useRef({});
  const indicatorRef = useRef(null);
  const hasMountedIndicator = useRef(false);

  // Initial entrance animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        shellRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.4, ease: "power2.out" },
      );
      if (sidebarRef.current) {
        gsap.fromTo(
          sidebarRef.current,
          { opacity: 0, x: -20 },
          { opacity: 1, x: 0, duration: 0.45, ease: "power3.out", delay: 0.05 },
        );
      }
      if (bottomNavRef.current) {
        gsap.fromTo(
          bottomNavRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.4, ease: "power3.out", delay: 0.08 },
        );
      }
    });
    return () => ctx.revert();
  }, []);

  // Smoothly slide the white active cutout on desktop sidebar
  useEffect(() => {
    const syncIndicator = (animate = true) => {
      const indicator = indicatorRef.current;
      const activeBtn = navButtonRefs.current[activeTab];
      if (!indicator) return;

      if (!activeBtn) {
        gsap.to(indicator, {
          opacity: 0,
          duration: 0.2,
          ease: "power2.out",
          overwrite: "auto",
        });
        return;
      }

      const targetY = Math.round(activeBtn.offsetTop);
      const targetHeight = Math.round(activeBtn.offsetHeight);

      // Skip if sidebar is currently hidden (e.g. mobile viewport)
      if (targetHeight === 0) return;

      const isCurrentlyHidden = Number(gsap.getProperty(indicator, "opacity")) === 0;

      if (!hasMountedIndicator.current || !animate || isCurrentlyHidden) {
        gsap.set(indicator, { y: targetY, height: targetHeight });
        gsap.to(indicator, {
          opacity: 1,
          duration: animate ? 0.22 : 0,
          ease: "power2.out",
          overwrite: "auto",
        });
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

  const handleTabSelect = (tabId) => {
    setActiveTab(tabId);
    setMoreMenuOpen(false);
  };

  const handleLogout = async () => {
    setMoreMenuOpen(false);
    try {
      if (logoutUser) {
        await logoutUser();
        toast.success("Logged out successfully!");
        navigate("/driver-login");
      } else {
        toast.error("Logout function not found in context.");
      }
    } catch (error) {
      console.error("Logout Error:", error);
      toast.error("Failed to log out. Please try again.");
    }
  };

  const currentTabLabel =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label ||
    (activeTab === "settings" ? "Settings" : "Dashboard");

  const isMoreTabActive = MOBILE_MORE_TABS.some(
    (item) => item.id === activeTab,
  );

  const driverName = user?.name || user?.fullName || "Driver Partner";
  const driverInitials = driverName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "DP";

  return (
    <div className="no-scrollbar-all h-screen w-full bg-[#F4F7FC] overflow-hidden flex justify-center">
      {/* Main Outer Frame locked to viewport height */}
      <div
        ref={shellRef}
        className="w-full max-w-[1600px] h-full bg-white shadow-xl shadow-slate-200/60 border-x border-slate-200/80 flex overflow-hidden opacity-0"
      >
        {/* ================= DESKTOP STICKY LEFT RAIL ================= */}
        <aside
          ref={sidebarRef}
          className="hidden lg:flex flex-col justify-between w-[88px] xl:w-[228px] h-[calc(100vh-1.5rem)] my-3 ml-3 bg-blue-700 text-white rounded-[1.75rem] py-6 pl-3 select-none shrink-0 transition-all duration-300"
        >
          {/* Brand Logo */}
          <div className="flex items-center gap-3 px-3 pr-5 mb-8">
            <div className="w-12 h-12 rounded-xl p-1 bg-white text-blue-700 font-extrabold text-lg flex items-center justify-center shrink-0 shadow-sm">
              <img
                src={logo}
                alt="TransitAds Logo"
                className="lg:h-11 sm:h-10 h-10 w-auto object-contain"
              />
            </div>
            <span className="hidden xl:block font-bold text-2xl tracking-tight text-white">
              TransitAds
            </span>
          </div>

          {/* Primary Navigation with Sliding White Cutout */}
          <nav ref={navRef} className="relative flex-1 flex flex-col gap-1.5">
            <div
              ref={indicatorRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-0 right-0 top-0 bg-white rounded-l-full z-0 opacity-0 will-change-transform"
            >
              {/* Seamless anti-aliased concave corners (no subpixel white seams) */}
              <span
                className="pointer-events-none absolute right-0 w-4 h-4"
                style={{
                  bottom: "calc(100% - 1px)",
                  background:
                    "radial-gradient(circle 16px at 0 0, transparent 15.75px, #ffffff 16.25px)",
                }}
              />
              <span
                className="pointer-events-none absolute right-0 w-4 h-4"
                style={{
                  top: "calc(100% - 1px)",
                  background:
                    "radial-gradient(circle 16px at 0 100%, transparent 15.75px, #ffffff 16.25px)",
                }}
              />
            </div>

            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  ref={(el) => (navButtonRefs.current[item.id] = el)}
                  onClick={() => handleTabSelect(item.id)}
                  title={item.label}
                  className={`relative z-10 flex items-center gap-3.5 px-4 py-3.5 rounded-l-full text-sm font-semibold transition-colors duration-200 ${
                    isActive
                      ? "text-blue-700"
                      : "text-blue-100/90 hover:text-white hover:bg-blue-600/50 mr-3 rounded-r-full"
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" strokeWidth={2} />
                  <span className="hidden xl:block truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Bottom Utility Controls */}
          <div className="pt-4 mt-4 border-t border-blue-600/70 mr-3 flex flex-col gap-1.5">
            <button
              onClick={() => handleTabSelect("settings")}
              title="Settings"
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === "settings"
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-blue-100/90 hover:text-white hover:bg-blue-600/60"
              }`}
            >
              <Settings className="w-5 h-5 shrink-0" strokeWidth={2} />
              <span className="hidden xl:block">Settings</span>
            </button>

            <button
              onClick={handleLogout}
              title="Logout"
              className="flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium text-blue-100/90 hover:text-white hover:bg-blue-800/70 transition-colors"
            >
              <LogOut className="w-5 h-5 shrink-0" strokeWidth={2} />
              <span className="hidden xl:block">Logout</span>
            </button>
          </div>
        </aside>

        {/* ================= RIGHT SIDE: STICKY NAVBAR + SCROLLABLE CONTENT ================= */}
        <div className="flex-1 flex flex-col min-w-0 h-full bg-white">
          {/* Sticky Upper Navbar */}
          <header className="sticky top-0 z-30 shrink-0 bg-white/95 backdrop-blur-md border-b border-slate-100">
            <div className="h-16 sm:h-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
              {/* Left: Mobile = Logo + Brand Name | Desktop = Active Tab Title */}
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="lg:hidden flex items-center gap-2 shrink-0">
                  <img
                    src={logo}
                    alt="TransitAds Logo"
                    className="h-8 sm:h-9 w-auto object-contain shrink-0"
                  />
                  <span className="text-xl font-bold text-slate-900 tracking-tight leading-none">
                    TransitAds
                  </span>
                </div>

                <h1 className="hidden lg:block text-xl font-bold text-slate-900 tracking-tight">
                  {currentTabLabel}
                </h1>
              </div>

              {/* Center: Desktop/Tablet Search Bar */}
              <div className="hidden md:flex flex-1 max-w-md mx-4">
                <div className="relative w-full">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search campaigns, routes, payouts..."
                    className="w-full pl-10 pr-9 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 bg-slate-50 border border-slate-200/80 rounded-xl outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Right: Mobile = Search, Notification, Settings | Desktop = Full Controls */}
              <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileSearchOpen((prev) => !prev)}
                  aria-label="Toggle search"
                  className={`md:hidden p-2 rounded-xl transition-colors ${
                    mobileSearchOpen
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:text-blue-700 hover:bg-blue-50"
                  }`}
                >
                  {mobileSearchOpen ? (
                    <X className="w-5 h-5" />
                  ) : (
                    <Search className="w-5 h-5" />
                  )}
                </button>

                <NotificationBell onSelectTab={handleTabSelect} />

                <button
                  type="button"
                  onClick={() => handleTabSelect("settings")}
                  aria-label="Settings"
                  className={`lg:hidden p-2 rounded-xl transition-colors ${
                    activeTab === "settings"
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:text-blue-700 hover:bg-blue-50"
                  }`}
                >
                  <Settings className="w-5 h-5" strokeWidth={1.8} />
                </button>

                <button
                  type="button"
                  onClick={() => handleTabSelect("overview")}
                  aria-label="Help"
                  className="hidden lg:flex p-2.5 rounded-xl text-slate-500 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                >
                  <HelpCircle className="w-5 h-5" strokeWidth={1.8} />
                </button>

                <div className="h-6 w-px bg-slate-200 mx-1 hidden lg:block" />

                <div className="hidden lg:flex items-center gap-2.5 pl-1">
                  <div className="w-9 h-9 rounded-full bg-blue-700 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {driverInitials}
                  </div>
                  <div className="text-left leading-tight">
                    <p className="text-sm font-semibold text-slate-900 truncate max-w-[140px]">
                      {driverName}
                    </p>
                    <p className="text-xs text-slate-500">Driver</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Expandable Mobile Search Bar */}
            {mobileSearchOpen && (
              <div className="md:hidden px-4 pb-3">
                <div className="relative w-full">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search campaigns, routes, payouts..."
                    className="w-full pl-10 pr-9 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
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
            className="no-scrollbar flex-1 bg-[#F4F7FC]/60 p-3.5 sm:p-6 lg:p-8 pb-24 lg:pb-8 overflow-y-auto scroll-smooth"
          >
            <div key={activeTab} ref={tabPanelRef}>
              {activeTab === "overview" && (
                <DriverOverview
                  searchQuery={searchQuery}
                  onNavigateTab={handleTabSelect}
                />
              )}

              {activeTab === "campaigns" && (
                <BrowseCampaigns searchQuery={searchQuery} />
              )}

              {activeTab === "wallet" && (
                <DriverWallet
                  searchQuery={searchQuery}
                  onNavigateTab={handleTabSelect}
                />
              )}

              {activeTab === "proofs" && <AdVerification />}

              {activeTab === "vehicle" && (
                <MyAds
                  searchQuery={searchQuery}
                  onNavigateTab={handleTabSelect}
                />
              )}

              {activeTab === "settings" && (
                <DriverSettings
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
            className="absolute bottom-[74px] right-3 w-52 bg-white rounded-2xl shadow-xl border border-slate-200/80 p-2 z-50"
          >
            <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              More Tabs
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
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={2} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="my-1.5 border-t border-slate-100" />

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" strokeWidth={2} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}

      {/* ================= MOBILE BOTTOM NAVIGATION BAR (4 Tabs + "...") ================= */}
      <nav
        ref={bottomNavRef}
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 pt-2 pb-2.5 shadow-[0_-6px_24px_-8px_rgba(15,23,42,0.1)]"
      >
        <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
          {MOBILE_PRIMARY_TABS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleTabSelect(item.id)}
                className="flex flex-col items-center justify-center gap-1 py-0.5 focus:outline-none group"
              >
                <span
                  className={`flex items-center justify-center w-12 h-8 rounded-full transition-all duration-200 ${
                    isActive
                      ? "bg-blue-100 text-blue-700"
                      : "text-slate-500 group-active:bg-slate-100"
                  }`}
                >
                  <Icon
                    className="w-5 h-5"
                    strokeWidth={isActive ? 2.2 : 1.8}
                  />
                </span>

                <span
                  className={`text-[11px] leading-none tracking-tight transition-colors duration-200 ${
                    isActive
                      ? "font-bold text-blue-700"
                      : "font-medium text-slate-600"
                  }`}
                >
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}

          {/* 5th Button: Three-Dot More Menu */}
          <button
            type="button"
            onClick={() => setMoreMenuOpen((prev) => !prev)}
            className="flex flex-col items-center justify-center gap-1 py-0.5 focus:outline-none group"
          >
            <span
              className={`flex items-center justify-center w-12 h-8 rounded-full transition-all duration-200 ${
                moreMenuOpen || isMoreTabActive
                  ? "bg-blue-100 text-blue-700"
                  : "text-slate-500 group-active:bg-slate-100"
              }`}
            >
              <MoreHorizontal className="w-5 h-5" strokeWidth={2.2} />
            </span>
            <span
              className={`text-[11px] leading-none tracking-tight transition-colors duration-200 ${
                moreMenuOpen || isMoreTabActive
                  ? "font-bold text-blue-700"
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

export default DriverDashboard;
