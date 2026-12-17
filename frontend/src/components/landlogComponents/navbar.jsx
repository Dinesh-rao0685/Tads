import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import { Menu, X } from 'lucide-react';
import logo from "../../assets/logo.png";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  // Refs for GSAP animations
  const mobileMenuRef = useRef(null);
  const navLinksRef = useRef([]);

  // Store refs for staggered animation
  const addToRefs = (el) => {
    if (el && !navLinksRef.current.includes(el)) {
      navLinksRef.current.push(el);
    }
  };

  useEffect(() => {
    if (isOpen) {
      // 1. Reveal the menu container
      gsap.to(mobileMenuRef.current, {
        y: 0,
        opacity: 1,
        duration: 0.5,
        ease: "power3.out",
        display: "flex",
      });

      // 2. Stagger in the navigation links
      gsap.fromTo(
        navLinksRef.current,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.1,
          delay: 0.1,
          ease: "power2.out"
        }
      );
    } else {
      // Collapse the menu smoothly
      gsap.to(mobileMenuRef.current, {
        y: "-100%",
        opacity: 0,
        duration: 0.4,
        ease: "power3.in",
        onComplete: () => {
          gsap.set(mobileMenuRef.current, { display: "none" });
          // Reset link arrays for the next open cycle
          navLinksRef.current = [];
        },
      });
    }
  }, [isOpen]);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <>
      {/* Desktop & Mobile Header Element */}
      <nav className="fixed top-0 left-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 transition-all shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">

            {/* Logo Section */}
            <div
              onClick={() => navigate('/')}
              className="flex-shrink-0 flex items-center gap-2 cursor-pointer"
            >
              <img
                src={logo}
                alt="TransitAds Logo"
                className="lg:h-11 sm:h-10 h-10 w-auto object-contain"
              />
              <span className="text-2xl font-bold text-slate-900 tracking-tight">
                TransitAds
              </span>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center space-x-8">
              {[
                { name: "Home", href: "#home" },
                { name: "About", href: "#about" },
                { name: "Contact", href: "#contact" },
                { name: "Blog", href: "#blog" },
              ].map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="text-slate-600 hover:text-blue-700 font-medium text-lg transition-colors duration-200"
                >
                  {item.name}
                </a>
              ))}
            </div>

            {/* Right Side: Login Button (Desktop) & Hamburger (Mobile) */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/login')}
                className="hidden md:inline-flex items-center justify-center px-6 py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-medium text-sm rounded-lg shadow-sm hover:shadow transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600"
              >
                Get started
              </button>

              {/* Mobile Menu Toggle Button */}
              <button
                onClick={toggleMenu}
                className="md:hidden p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors focus:outline-none"
                aria-label="Toggle menu"
              >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* GSAP Animated Mobile Menu Overlay */}
      <div
        ref={mobileMenuRef}
        className="fixed inset-0 z-40 bg-white pt-24 px-6 pb-6 flex-col hidden h-screen w-full border-b border-slate-200"
        style={{ transform: 'translateY(-100%)', opacity: 0 }}
      >
        <div className="flex flex-col space-y-3">
          {['Home', 'About', 'Contact', 'Blog'].map((item) => (
            <a
              key={item}
              ref={addToRefs}
              href={`#${item.toLowerCase().replace(' ', '-')}`}
              className="text-xl text-slate-900 border-b border-slate-100 pb-2 hover:text-blue-700 transition-colors"
              onClick={() => setIsOpen(false)}
            >
              {item}
            </a>
          ))}

          <button
            ref={addToRefs}
            className="w-full mt-4 flex items-center justify-center px-4 py-1 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-lg rounded-xl shadow-md transition-all active:scale-95"
            onClick={() => {
              setIsOpen(false);
              navigate('/login');
            }}
          >
            Login to Dashboard
          </button>
        </div>
      </div>
    </>
  );
};

export default Navbar;
