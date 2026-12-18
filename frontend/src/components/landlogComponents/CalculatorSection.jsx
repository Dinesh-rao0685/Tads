import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import {
  Car,
  Building2,
  ArrowRight,
  MapPin,
  Minus,
  Plus,
  Gauge,
} from 'lucide-react';

const VEHICLE_OPTIONS = [
  { id: 'cab', label: 'Cab', ratePerKm: 4, viewsPerKm: 35 },
  { id: 'auto', label: 'Auto', ratePerKm: 3, viewsPerKm: 25 },
  { id: 'bus', label: 'Bus', ratePerKm: 9, viewsPerKm: 80 },
  { id: 'truck', label: 'Truck', ratePerKm: 7, viewsPerKm: 55 },
];

const CITY_OPTIONS = [
  { id: 'jaipur', label: 'Jaipur', multiplier: 1.0 },
  { id: 'delhi', label: 'Delhi NCR', multiplier: 1.12 },
  { id: 'mumbai', label: 'Mumbai', multiplier: 1.15 },
  { id: 'bangalore', label: 'Bangalore', multiplier: 1.08 },
];

const CalculatorSection = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('driver');
  const [vehicleType, setVehicleType] = useState('cab');
  const [cityId, setCityId] = useState('jaipur');
  const [vehicles, setVehicles] = useState(5);
  const [kilometers, setKilometers] = useState(45);
  const [activeDays, setActiveDays] = useState(26);

  const sectionRef = useRef(null);
  const cardRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && cardRef.current) {
          gsap.fromTo(
            cardRef.current,
            { y: 24, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out' }
          );
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }
    return () => observer.disconnect();
  }, []);

  const selectedVehicle =
    VEHICLE_OPTIONS.find((v) => v.id === vehicleType) || VEHICLE_OPTIONS[0];
  const selectedCity =
    CITY_OPTIONS.find((c) => c.id === cityId) || CITY_OPTIONS[0];

  const metrics = useMemo(() => {
    const effectiveRate = Number(
      (selectedVehicle.ratePerKm * selectedCity.multiplier).toFixed(2)
    );
    const effectiveViewsPerKm = Math.round(
      selectedVehicle.viewsPerKm * selectedCity.multiplier
    );

    // Driver: single vehicle net earnings (90% driver payout share)
    const driverMonthlyKm = kilometers * activeDays;
    const driverGrossMonthly = driverMonthlyKm * effectiveRate;
    const driverNetMonthly = Math.round(driverGrossMonthly * 0.9);
    const driverDailyPayout = Math.round(driverNetMonthly / Math.max(activeDays, 1));

    // Company: multi-vehicle fleet campaign reach & spend
    const safeVehicles = Math.max(1, vehicles);
    const companyMonthlyKm = safeVehicles * kilometers * 30;
    const companyImpressions = companyMonthlyKm * effectiveViewsPerKm;
    const companyMonthlyBudget = Math.round(companyMonthlyKm * effectiveRate);
    const cpm =
      companyImpressions > 0
        ? Math.round((companyMonthlyBudget / companyImpressions) * 1000)
        : 0;

    return {
      effectiveRate,
      driverMonthlyKm,
      driverNetMonthly,
      driverDailyPayout,
      companyImpressions,
      companyMonthlyBudget,
      cpm,
    };
  }, [selectedVehicle, selectedCity, kilometers, activeDays, vehicles]);

  const sliderPercentage = ((kilometers - 10) / (200 - 10)) * 100;

  return (
    <section id="calculator" ref={sectionRef} className="scroll-mt-20 bg-[#F8FAFC] relative w-full py-5 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-start mb-5 sm:mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">
            Know your income and expenses
          </h2>
          <p className="mt-2.5 text-slate-600 max-w-2xl text-base sm:text-lg">
            Estimate monthly driver payouts or campaign reach across your target city routes.
          </p>
        </div>

        <div
          ref={cardRef}
          className="w-full bg-white rounded-2xl sm:rounded-3xl shadow-sm shadow-slate-200/50 border border-slate-200/80 overflow-hidden opacity-0"
        >
          {/* Role Switcher Tabs */}
          <div className="grid grid-cols-2 bg-slate-50/90 border-b border-slate-200/80">
            <button
              type="button"
              onClick={() => setActiveTab('driver')}
              className={`py-3.5 sm:py-4 px-3 flex items-center justify-center gap-2 font-bold text-xs sm:text-sm tracking-wide transition-colors ${
                activeTab === 'driver'
                  ? 'bg-white text-blue-700 border-b-2 border-blue-700'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Car className="w-4 h-4 shrink-0" />
              <span>DRIVER HUB</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('company')}
              className={`py-3.5 sm:py-4 px-3 flex items-center justify-center gap-2 font-bold text-xs sm:text-sm tracking-wide transition-colors ${
                activeTab === 'company'
                  ? 'bg-white text-blue-700 border-b-2 border-blue-700'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Building2 className="w-4 h-4 shrink-0" />
              <span>COMPANY HUB</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT: Interactive Inputs */}
            <div className="lg:col-span-7 p-5 sm:p-8 space-y-6">
              {/* Vehicle Category Pills */}
              <div className="space-y-2.5">
                <label className="block text-sm font-semibold text-slate-800">
                  Vehicle Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {VEHICLE_OPTIONS.map((item) => {
                    const active = vehicleType === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setVehicleType(item.id)}
                        className={`py-2.5 px-3 rounded-xl border text-sm font-semibold transition-colors flex flex-col items-center justify-center gap-0.5 ${
                          active
                            ? 'bg-blue-700 text-white border-blue-700 shadow-sm'
                            : 'bg-slate-50/80 text-slate-700 border-slate-200 hover:border-blue-300 hover:bg-white'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span
                          className={`text-[11px] font-medium ${
                            active ? 'text-blue-100' : 'text-slate-500'
                          }`}
                        >
                          ₹{item.ratePerKm}/km base
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Target City & Count / Days Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label
                    htmlFor="calc-city-select"
                    className="block text-sm font-semibold text-slate-800"
                  >
                    City Targeted
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="calc-city-select"
                      value={cityId}
                      onChange={(e) => setCityId(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 bg-slate-50 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 outline-none cursor-pointer"
                    >
                      {CITY_OPTIONS.map((city) => (
                        <option key={city.id} value={city.id}>
                          {city.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {activeTab === 'driver' ? (
                  <div className="space-y-2">
                    <label
                      htmlFor="calc-active-days"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Active Days / Month
                    </label>
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1.5">
                      <button
                        type="button"
                        onClick={() => setActiveDays((d) => Math.max(10, d - 1))}
                        aria-label="Decrease active days"
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        id="calc-active-days"
                        type="number"
                        min={10}
                        max={31}
                        value={activeDays}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (!Number.isNaN(val)) {
                            setActiveDays(Math.min(31, Math.max(1, val)));
                          }
                        }}
                        className="w-16 text-center text-sm font-bold text-slate-900 !border-0 !bg-transparent outline-none"
                      />
                      <span className="text-xs font-medium text-slate-500 -ml-2 mr-1">
                        days
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveDays((d) => Math.min(31, d + 1))}
                        aria-label="Increase active days"
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label
                      htmlFor="calc-fleet-count"
                      className="block text-sm font-semibold text-slate-800"
                    >
                      Fleet Vehicles
                    </label>
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1.5">
                      <button
                        type="button"
                        onClick={() => setVehicles((v) => Math.max(1, v - 1))}
                        aria-label="Decrease fleet vehicles"
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        id="calc-fleet-count"
                        type="number"
                        min={1}
                        max={500}
                        value={vehicles}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (!Number.isNaN(val)) {
                            setVehicles(Math.min(500, Math.max(1, val)));
                          }
                        }}
                        className="w-16 text-center text-sm font-bold text-slate-900 !border-0 !bg-transparent outline-none"
                      />
                      <span className="text-xs font-medium text-slate-500 -ml-2 mr-1">
                        units
                      </span>
                      <button
                        type="button"
                        onClick={() => setVehicles((v) => Math.min(500, v + 1))}
                        aria-label="Increase fleet vehicles"
                        className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Daily Distance Range Slider */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="calc-distance-range"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800"
                  >
                    <Gauge className="w-4 h-4 text-blue-700" />
                    <span>Average Distance / Day</span>
                  </label>
                  <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs sm:text-sm font-bold">
                    {kilometers} km/day
                  </span>
                </div>

                <input
                  id="calc-distance-range"
                  type="range"
                  min={10}
                  max={200}
                  step={5}
                  value={kilometers}
                  onChange={(e) => setKilometers(Number(e.target.value))}
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-blue-700"
                  style={{
                    background: `linear-gradient(to right, #1d4ed8 ${sliderPercentage}%, #e2e8f0 ${sliderPercentage}%)`,
                  }}
                />

                <div className="flex justify-between text-xs font-medium text-slate-400">
                  <span>10 km</span>
                  <span>100 km</span>
                  <span>200 km</span>
                </div>
              </div>
            </div>

            {/* RIGHT: Live Estimate Output Card */}
            <div className="lg:col-span-5 bg-slate-50/90 border-t lg:border-t-0 lg:border-l border-slate-200/80 p-5 sm:p-8 flex flex-col justify-between gap-5">
              {activeTab === 'driver' ? (
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Estimated Monthly Payout
                      </p>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                        90% Share
                      </span>
                    </div>
                    <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                      ₹{metrics.driverNetMonthly.toLocaleString('en-IN')}
                      <span className="text-sm sm:text-base font-medium text-slate-500">
                        /mo
                      </span>
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600">
                      ~₹{metrics.driverDailyPayout.toLocaleString('en-IN')}/day across{' '}
                      {metrics.driverMonthlyKm.toLocaleString('en-IN')} km in{' '}
                      {selectedCity.label}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white rounded-xl p-4 border border-slate-200/80">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Route Rate
                      </p>
                      <p className="text-lg sm:text-xl font-bold text-slate-900 mt-1">
                        ₹{metrics.effectiveRate}/km
                      </p>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-slate-200/80">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Active Drivers
                      </p>
                      <p className="text-lg sm:text-xl font-bold text-blue-700 mt-1">
                        1,450+
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Est. Monthly Impressions
                      </p>
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold">
                        {vehicles} {vehicles === 1 ? 'Vehicle' : 'Vehicles'}
                      </span>
                    </div>
                    <p className="text-3xl sm:text-4xl font-extrabold text-blue-700 tracking-tight">
                      {metrics.companyImpressions.toLocaleString('en-IN')}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600">
                      Estimated ₹{metrics.cpm} CPM across {selectedCity.label} corridors
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white rounded-xl p-4 border border-slate-200/80">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Est. Monthly Budget
                      </p>
                      <p className="text-lg sm:text-xl font-bold text-slate-900 mt-1">
                        ₹{metrics.companyMonthlyBudget.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-slate-200/80">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Expense Per Km
                      </p>
                      <p className="text-lg sm:text-xl font-bold text-slate-900 mt-1">
                        ₹{metrics.effectiveRate.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  navigate(
                    activeTab === 'driver' ? '/register/driver' : '/register/company'
                  )
                }
                className="w-full py-3.5 px-5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm sm:text-base shadow-sm transition-all active:scale-[0.99] inline-flex items-center justify-center gap-2 group"
              >
                <span>
                  {activeTab === 'driver'
                    ? 'Start Earning as Driver'
                    : 'Launch Fleet Campaign'}
                </span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CalculatorSection;
