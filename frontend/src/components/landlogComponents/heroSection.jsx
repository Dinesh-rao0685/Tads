import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ArrowRight } from 'lucide-react';
import heroImg from '../../assets/heroImg.png';
import { useNavigate } from 'react-router-dom';

const HeroSection = () => {
  const sectionRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    // GSAP Context ensures animations are scoped to this component and cleaned up on unmount
    let ctx = gsap.context(() => {
      // Staggered slide-up for text elements
      gsap.fromTo(
        ".hero-element",
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: "power3.out",
          delay: 0.2
        }
      );

      // Smooth scale and fade for the right-side image container
      gsap.fromTo(
        ".hero-visual",
        { scale: 0.95, opacity: 0, y: 20 },
        {
          scale: 1,
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          delay: 0.4
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="home" ref={sectionRef} className="relative pt-20 pb-5 sm:pb-8 lg:pt-20 lg:pb-8 bg-[#F8FAFC] overflow-hidden">

      {/* Decorative background glow for depth */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-full bg-blue-50/50 blur-3xl pointer-events-none rounded-full" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 sm:gap-10 lg:gap-8 items-center">

          {/* Left Column: Typography & CTAs */}
          <div className="flex flex-col space-y-4 sm:space-y-6 lg:pr-8">
            <h1 className="hero-element text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.1]">
              India&apos;s #1 <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-blue-500">
                Advertisement Platform.
              </span>
            </h1>

            <p className="hero-element text-lg sm:text-xl text-slate-600 max-w-lg leading-relaxed">
              Transform everyday vehicles into high-impact moving billboards. Track your campaigns in real-time and let drivers earn steady passive income on their daily routes.
            </p>

            <div className="hero-element flex flex-col sm:flex-row gap-3 sm:gap-4 pt-2 sm:pt-4">
              <button
                onClick={() => navigate('/register/company')}
                className="flex items-center justify-center gap-2 px-8 py-2 bg-blue-700 hover:bg-blue-800 text-white font-semibold text-lg rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95 group"
              >
                Launch Campaign
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => navigate('/register/driver')}
                className="flex items-center justify-center px-8 py-2 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-lg rounded-xl shadow-sm transition-all active:scale-95"
              >
                Earn as a Driver
              </button>
            </div>
          </div>

          {/* Right Column: Visual/Image */}
          <div className="hero-visual relative w-full h-[400px] sm:h-[500px] lg:h-[550px] rounded-2xl overflow-hidden shadow-sm">
            <img
              src={heroImg}
              alt="TransitAds Dashboard Interface"
              className="w-full h-full object-cover"
            />
          </div>

        </div>
      </div>
    </section>
  );
};

export default HeroSection;
