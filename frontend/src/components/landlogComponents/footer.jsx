import React, { useEffect, useRef } from 'react';
import { Mail, ArrowRight } from 'lucide-react';
import { FaFacebook, FaTwitter, FaLinkedin, FaInstagram } from 'react-icons/fa';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

const Footer = () => {
  const footerRef = useRef(null);
  const carRef = useRef(null);
  const wheelRefs = useRef([]);

  // Helper to add wheel refs to the array
  const addToWheelRefs = (el) => {
    if (el && !wheelRefs.current.includes(el)) {
      wheelRefs.current.push(el);
    }
  };

  useEffect(() => {
    let ctx = gsap.context(() => {
      // 1. Move the car wrapper horizontally across the screen
      gsap.to(carRef.current, {
        x: () => window.innerWidth - carRef.current.offsetWidth,
        ease: "none",
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top bottom",
          end: "bottom bottom",
          scrub: 1,
        }
      });

      // 2. Rotate the wheels based on the same scroll progress
      gsap.to(wheelRefs.current, {
        rotation: 720,
        ease: "none",
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top bottom",
          end: "bottom bottom",
          scrub: 1,
        }
      });
    }, footerRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer ref={footerRef} className="bg-[#0B1120] relative pt-20 pb-8 border-t border-slate-800 overflow-hidden">

      {/* Animated Car Track Element */}
      <div className="absolute top-0 left-0 w-full h-16 border-b border-slate-800/50 bg-[#0B1120]">
        <div
          ref={carRef}
          className="absolute bottom-0 left-0 flex flex-col items-center justify-end w-32 h-full -ml-32"
        >
          {/* Car Body */}
          <div className="relative w-full h-10 bg-blue-600 rounded-t-xl flex items-center justify-center shadow-lg z-10">
            <span className="text-white text-xs font-bold whitespace-nowrap">Transit Ads</span>
          </div>

          {/* Tires Wrapper */}
          <div className="absolute -bottom-2 w-full flex justify-between px-3 z-20">
            {/* Rear Tire */}
            <div
              ref={addToWheelRefs}
              className="w-6 h-6 bg-slate-900 rounded-full border-2 border-dashed border-slate-400 shadow-md flex items-center justify-center"
            >
              <div className="w-2 h-2 bg-slate-200 rounded-full" />
            </div>
            {/* Front Tire */}
            <div
              ref={addToWheelRefs}
              className="w-6 h-6 bg-slate-900 rounded-full border-2 border-dashed border-slate-400 shadow-md flex items-center justify-center"
            >
              <div className="w-2 h-2 bg-slate-200 rounded-full" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">

        {/* Responsive Grid: 2 columns on mobile, 3 on desktop */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-10 mb-12">

          {/* Column 1: Company Links */}
          <div className="space-y-4">
            <h3 className="text-white font-bold text-sm tracking-wide">Company</h3>
            <ul className="space-y-3 text-sm text-[#94A3B8]">
              <li><a href="#" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Safety</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Press</a></li>
            </ul>
          </div>

          {/* Column 2: Legal Links */}
          <div className="space-y-4">
            <h3 className="text-white font-bold text-sm tracking-wide">Legal</h3>
            <ul className="space-y-3 text-sm text-[#94A3B8]">
              <li><a href="#" className="hover:text-white transition-colors">Advertiser Terms</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Driver Terms - Autos</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Corporate Affairs</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Driver Terms - Cabs</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
            </ul>
          </div>

          {/* Column 3: Social & Newsletter Subscription */}
          <div className="space-y-8 col-span-2 md:col-span-1">
            <div className="space-y-4">
              <h3 className="text-white font-bold text-sm tracking-wide">Follow Us</h3>
              <div className="flex gap-4 text-[#94A3B8]">
                <a href="#" className="hover:text-white transition-colors"><FaFacebook className="w-5 h-5" /></a>
                <a href="#" className="hover:text-white transition-colors"><FaTwitter className="w-5 h-5" /></a>
                <a href="#" className="hover:text-white transition-colors"><FaLinkedin className="w-5 h-5" /></a>
                <a href="#" className="hover:text-white transition-colors"><FaInstagram className="w-5 h-5" /></a>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-white font-bold text-sm tracking-wide">Subscribe to Updates</h3>
              <div className="flex flex-col space-y-3">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-700 rounded-lg bg-[#1E293B] text-slate-300 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                <button className="w-full flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors">
                  Subscribe <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800 text-left">
          <p className="text-[#94A3B8] text-sm text-center">
            © 2026 TransitAds Platform. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
