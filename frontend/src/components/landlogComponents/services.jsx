import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import cab from '../../assets/cab.png';
import board from '../../assets/board.png';
import bus from '../../assets/bus.png';
import auto from '../../assets/auto.png';

gsap.registerPlugin(ScrollTrigger);

const servicesData = [
  {
    id: 1,
    title: "Cab Branding",
    subtitle: "High mileage city coverage",
    imgSrc: cab,
    imgAlt: "White and yellow branded cab"
  },
  {
    id: 2,
    title: "Auto Rickshaw Ads",
    subtitle: "Hyper-local neighborhood reach",
    imgSrc: auto,
    imgAlt: "Green and yellow branded auto rickshaw"
  },
  {
    id: 3,
    title: "Bus Wrapping",
    subtitle: "Massive moving billboards",
    imgSrc: bus,
    imgAlt: "Blue branded city bus"
  },
  {
    id: 4,
    title: "Billboard Displays",
    subtitle: "High-impact static visibility",
    imgSrc: board,
    imgAlt: "Large outdoor billboard display"
  }
];

const ServicesSection = () => {
  const sectionRef = useRef(null);
  const cardsRef = useRef([]);

  const addToCardsRef = (el) => {
    if (el && !cardsRef.current.includes(el)) {
      cardsRef.current.push(el);
    }
  };

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.fromTo(
        cardsRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
          }
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="services" ref={sectionRef} className="scroll-mt-20 pt-5 pb-10 sm:py-10 bg-[#F8FAFC] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="text-start mb-5 sm:mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
            Our Transit Services
          </h2>
          <p className="mt-2.5 sm:mt-4 text-slate-600 max-w-2xl text-base sm:text-lg">
            Choose the perfect medium to broadcast your brand across the city.
          </p>
        </div>

        {/*
          Responsive Grid Setup:
          grid-cols-1 ensures 4 stacked grids on mobile.
          md:grid-cols-2 creates the 2x2 grid on desktop.
        */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {servicesData.map((service) => (
            <div
              key={service.id}
              ref={addToCardsRef}
              className="bg-slate-50 rounded-2xl  p-6 sm:p-8 flex items-center justify-between border border-slate-100 shadow-sm hover:shadow-md transition-shadow group overflow-hidden opacity-0"
            >
              {/* Left Side: Typography */}
              <div className="pr-4 z-10">
                <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A] mb-1">
                  {service.title}
                </h3>
                <p className="text-sm sm:text-base text-slate-500 font-medium">
                  {service.subtitle}
                </p>
              </div>

              {/* Right Side: Image Asset */}
              <div className="w-32 sm:w-48 flex-shrink-0 relative">
                <img
                  src={service.imgSrc}
                  alt={service.imgAlt}
                  className="w-full h-auto object-contain drop-shadow-lg group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default ServicesSection;
