import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import { Menu, X, ArrowRight, ChevronRight } from 'lucide-react';
import logo from '../../assets/logo.png';

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'calculator', label: 'Calculator' },
  { id: 'services', label: 'Services' },
  { id: 'contact', label: 'Contact' },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const navigate = useNavigate();

  const headerRef = useRef(null);
  const navTrackRef = useRef(null);
  const pillRef = useRef(null);
  const linkRefs = useRef({});
  const pillInitializedRef = useRef(false);

  const backdropRef = useRef(null);
  const drawerRef = useRef(null);
  const drawerItemsRef = useRef([]);

  const addDrawerItemRef = useCallback((el) => {
    if (el && !drawerItemsRef.current.includes(el)) {
      drawerItemsRef.current.push(el);
    }
  }, []);

  // Subtle initial entrance animation for the navbar shell
  useEffect(() => {
    if (!headerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { y: -14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.45,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      );
    });
    return () => ctx.revert();
  }, []);

  // Scroll spy & floating bar state
  useEffect(() => {
    let rafId = null;

    const updateOnScroll = () => {
      const y = window.scrollY || 0;
      setIsScrolled(y > 18);

      const nearBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 48;
      if (nearBottom) {
        setActiveSection('contact');
        return;
      }

      const probeY = y + 140;
      let current = 'home';
      for (const item of NAV_LINKS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= probeY) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        updateOnScroll();
      });
    };

    updateOnScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Slide active pill smoothly on desktop
  useEffect(() => {
    const syncPill = (animate = true) => {
      const pill = pillRef.current;
      const activeBtn = linkRefs.current[activeSection];
      if (!pill || !activeBtn) return;

      const width = Math.round(activeBtn.offsetWidth);
      const x = Math.round(activeBtn.offsetLeft);
      if (width === 0) return;

      if (!pillInitializedRef.current || !animate) {
        gsap.set(pill, { x, width, opacity: 1 });
        pillInitializedRef.current = true;
      } else {
        gsap.to(pill, {
          x,
          width,
          opacity: 1,
          duration: 0.38,
          ease: 'expo.out',
          overwrite: 'auto',
          force3D: true,
        });
      }
    };

    syncPill(true);

    const trackEl = navTrackRef.current;
    if (!trackEl) return;
    const observer = new ResizeObserver(() => syncPill(false));
    observer.observe(trackEl);
    return () => observer.disconnect();
  }, [activeSection]);

  // Mobile drawer open/close animations & Escape/scroll lock handling
  useEffect(() => {
    if (!menuMounted) return;

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      const ctx = gsap.context(() => {
        if (backdropRef.current) {
          gsap.fromTo(
            backdropRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.24, ease: 'power2.out' },
          );
        }
        if (drawerRef.current) {
          gsap.fromTo(
            drawerRef.current,
            { y: -12, scale: 0.98, opacity: 0 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.32,
              ease: 'power3.out',
              clearProps: 'transform',
            },
          );
        }
        if (drawerItemsRef.current.length > 0) {
          gsap.fromTo(
            drawerItemsRef.current,
            { y: 10, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.28,
              stagger: 0.045,
              delay: 0.05,
              ease: 'power2.out',
              clearProps: 'transform',
            },
          );
        }
      });

      return () => {
        ctx.revert();
        document.body.style.overflow = '';
      };
    } else {
      document.body.style.overflow = '';
      const ctx = gsap.context(() => {
        if (backdropRef.current) {
          gsap.to(backdropRef.current, {
            opacity: 0,
            duration: 0.2,
            ease: 'power2.in',
          });
        }
        if (drawerRef.current) {
          gsap.to(drawerRef.current, {
            y: -10,
            scale: 0.98,
            opacity: 0,
            duration: 0.22,
            ease: 'power2.in',
            onComplete: () => {
              drawerItemsRef.current = [];
              setMenuMounted(false);
            },
          });
        } else {
          setMenuMounted(false);
        }
      });
      return () => ctx.revert();
    }
  }, [isOpen, menuMounted]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const toggleMenu = () => {
    if (isOpen) {
      setIsOpen(false);
    } else {
      drawerItemsRef.current = [];
      setMenuMounted(true);
      setIsOpen(true);
    }
  };

  const closeMenu = () => setIsOpen(false);

  const handleSectionClick = (sectionId) => {
    setActiveSection(sectionId);
    closeMenu();

    const targetEl = document.getElementById(sectionId);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Fixed Full-Width Sticky Header */}
      <header
        ref={headerRef}
        className="fixed top-0 inset-x-0 z-50"
      >
        <nav
          aria-label="Main navigation"
          className={`w-full transition-all duration-300 ease-out border-b ${
            isScrolled
              ? 'bg-white/95 backdrop-blur-xl border-slate-200/85 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.12)]'
              : 'bg-[#F8FAFC]/85 backdrop-blur-md border-slate-200/60'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between gap-3 h-16 lg:h-[68px]">
              {/* Brand Logo (Preserved) */}
              <button
                type="button"
                onClick={() => handleSectionClick('home')}
                className="flex items-center gap-2 shrink-0 cursor-pointer group focus:outline-none"
              >
                <img
                  src={logo}
                  alt="TransitAds Logo"
                  className="h-9 sm:h-10 lg:h-11 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  TransitAds
                </span>
              </button>

              {/* Desktop Navigation Pill Track */}
              <div
                ref={navTrackRef}
                className="relative hidden md:flex items-center gap-1 bg-slate-100/85 border border-slate-200/70 rounded-full p-1"
              >
                <span
                  ref={pillRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-1 bottom-1 rounded-full bg-white shadow-sm border border-slate-200/60 opacity-0 will-change-transform"
                />
                {NAV_LINKS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      ref={(el) => {
                        linkRefs.current[item.id] = el;
                      }}
                      onClick={() => handleSectionClick(item.id)}
                      className={`relative z-10 px-4 py-1.5 rounded-full text-sm lg:text-[15px] font-semibold transition-colors duration-200 ${
                        isActive
                          ? 'text-blue-700'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Right Actions (Desktop CTA + Mobile Quick Sign-In & Drawer Toggle) */}
              <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="hidden md:inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm rounded-full shadow-sm hover:shadow-md transition-all duration-200 active:scale-95 group focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>

                {/* Mobile Quick Sign In Pill */}
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    navigate('/login');
                  }}
                  className="md:hidden inline-flex items-center justify-center px-3.5 py-1.5 rounded-full text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200/80 transition-colors active:scale-95"
                >
                  Sign In
                </button>

                {/* Mobile Drawer Toggle */}
                <button
                  type="button"
                  onClick={toggleMenu}
                  aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
                  aria-expanded={isOpen}
                  className={`md:hidden w-10 h-10 rounded-xl flex items-center justify-center transition-colors focus:outline-none ${
                    isOpen
                      ? 'bg-blue-700 text-white shadow-sm'
                      : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
                  }`}
                >
                  {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Slide-Down Floating Drawer */}
      {menuMounted && (
        <div className="md:hidden fixed inset-0 top-16 z-40">
          {/* Backdrop Scrim */}
          <div
            ref={backdropRef}
            onClick={closeMenu}
            aria-hidden="true"
            className="absolute inset-0 bg-slate-900/25 backdrop-blur-[2px] opacity-0"
          />

          {/* Floating Drawer Panel */}
          <div
            ref={drawerRef}
            className="relative mx-3 mt-2.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xl p-4 space-y-4 opacity-0"
          >
            <div className="flex flex-col space-y-1">
              {NAV_LINKS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    ref={addDrawerItemRef}
                    onClick={() => handleSectionClick(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-base font-semibold transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronRight
                      className={`w-4 h-4 ${
                        isActive ? 'text-blue-700' : 'text-slate-400'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <div ref={addDrawerItemRef} className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    navigate('/register/company');
                  }}
                  className="py-2.5 px-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm transition-all active:scale-95 text-center"
                >
                  Launch Ad
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    navigate('/register/driver');
                  }}
                  className="py-2.5 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-sm font-semibold transition-all active:scale-95 text-center"
                >
                  Earn Driving
                </button>
              </div>

              <button
                type="button"
                ref={addDrawerItemRef}
                onClick={() => {
                  closeMenu();
                  navigate('/login');
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#0B1120] hover:bg-slate-800 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95"
              >
                <span>Login to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
