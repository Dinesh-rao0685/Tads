import React, { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';

const CalculatorSection = () => {
  const [activeTab, setActiveTab] = useState('driver');
  const [vehicles, setVehicles] = useState(10);
  const [kilometers, setKilometers] = useState(45);
  const [earnings, setEarnings] = useState(6750);
  const [impressions, setImpressions] = useState(67500);

  const sectionRef = useRef(null);
  const cardRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          gsap.fromTo(
            cardRef.current,
            { y: 30, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }
          );
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }
    return () => observer.disconnect();
  }, []);

  const handleCalculate = () => {
    const baseRate = 15;
    const impressionsPerKm = 150; // Estimated impressions generated per km
    setEarnings(vehicles * kilometers * baseRate);
    setImpressions(vehicles * kilometers * impressionsPerKm);
  };

  // Calculate percentage for the dynamic slider background
  const sliderPercentage = ((kilometers - 10) / (200 - 10)) * 100;

  return (
    <section ref={sectionRef} className="bg-[#F8FAFC] relative w-full pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-start mb-8">
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            Know your income and expenses
          </h2>
        </div>

        <div
          ref={cardRef}
          className="max-w-full mx-auto bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden opacity-0"
        >
          <div className="grid grid-cols-2 bg-slate-50 border-b border-slate-100">
            <button
              onClick={() => setActiveTab('driver')}
              className={`py-3.5 text-center font-bold text-sm tracking-wide transition-colors ${
                activeTab === 'driver'
                  ? 'bg-white text-blue-700 border-b-2 border-blue-700'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              DRIVER HUB
            </button>
            <button
              onClick={() => setActiveTab('company')}
              className={`py-3.5 text-center font-bold text-sm tracking-wide transition-colors ${
                activeTab === 'company'
                  ? 'bg-white text-blue-700 border-b-2 border-blue-700'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              COMPANY HUB
            </button>
          </div>

          <div className="p-5 sm:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">

              <div className="space-y-5">
                <div>
                  <input
                    type="text"
                    placeholder="Vehicles (e.g., 10 autos)"
                    value={vehicles}
                    onChange={(e) => setVehicles(Number(e.target.value.replace(/\D/g, '')) || 0)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none text-slate-700 placeholder-slate-400 transition-shadow bg-slate-50 focus:bg-white"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-semibold text-slate-600">
                      Average Kilometers/Day
                    </label>
                    <span className="text-sm font-bold text-slate-900">{kilometers} km</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="200"
                    value={kilometers}
                    onChange={(e) => setKilometers(Number(e.target.value))}
                    className="w-full h-2 rounded-lg appearance-none cursor-pointer shadow-inner"
                    style={{
                      background: `linear-gradient(to right, #3b82f6 ${sliderPercentage}%, #e2e8f0 ${sliderPercentage}%)`
                    }}
                  />
                </div>

                <button
                  onClick={handleCalculate}
                  className="w-full sm:w-auto px-6 py-2.5 border-2 border-blue-700 text-blue-700 font-bold text-sm rounded-xl hover:bg-blue-50 transition-colors active:scale-95"
                >
                  Calculate Metrics
                </button>
              </div>

              <div className="space-y-5 flex flex-col justify-between">
                <div className="space-y-3">
                  <select className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 focus:ring-2 focus:ring-blue-600 outline-none bg-slate-50 focus:bg-white cursor-pointer">
                    <option>Campaign Budget</option>
                    <option>₹10,000 - ₹50,000</option>
                    <option>₹50,000+</option>
                  </select>

                  <select className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 focus:ring-2 focus:ring-blue-600 outline-none bg-slate-50 focus:bg-white cursor-pointer">
                    <option>City Targeted</option>
                    <option>Mumbai</option>
                    <option>Delhi</option>
                    <option>Bangalore</option>
                    <option>Jaipur</option>
                  </select>
                </div>

                <div className="bg-[#F8FAFC] rounded-xl p-5 flex flex-col sm:flex-row justify-between items-center sm:items-start gap-4 border border-slate-100">
                  {activeTab === 'driver' ? (
                    <>
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                          POTENTIAL EARNINGS:
                        </p>
                        <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
                          ₹{earnings.toLocaleString()}/Month
                        </p>
                      </div>
                      <div className="h-10 w-px bg-slate-200 hidden sm:block"></div>
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                          ACTIVE DRIVERS:
                        </p>
                        <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
                          1,450+
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                          EST. IMPRESSIONS:
                        </p>
                        <p className="text-xl sm:text-2xl font-extrabold text-blue-700">
                          {impressions.toLocaleString()}
                        </p>
                      </div>
                      <div className="h-10 w-px bg-slate-200 hidden sm:block"></div>
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                          EXPENSE PER KM:
                        </p>
                        <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
                          ₹15.00
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CalculatorSection;
