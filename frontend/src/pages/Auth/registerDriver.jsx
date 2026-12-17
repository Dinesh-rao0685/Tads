import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { User, Mail, Lock, Phone, Car, FileText, Upload, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../../api/axios';
import img from '../../assets/login.png';

const DriverRegister = () => {
  const navigate = useNavigate();

  const containerRef = useRef(null);
  const leftCardRef = useRef(null);
  const formHeaderRef = useRef(null);
  const formRef = useRef(null);
  const inputRefs = useRef([]);

  const addToInputRefs = (el) => {
    if (el && !inputRefs.current.includes(el)) {
      inputRefs.current.push(el);
    }
  };

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    vehicleType: '',
    vehicleNumber: '',
    drivingLicenseUrl: '',
    rcUrl: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.fromTo(
        containerRef.current,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }
      );

      gsap.fromTo(
        leftCardRef.current,
        { x: -30, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.6, ease: 'power3.out', delay: 0.2 }
      );

      gsap.fromTo(
        formHeaderRef.current,
        { y: 15, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, ease: 'power2.out', delay: 0.4 }
      );

      gsap.fromTo(
        inputRefs.current,
        { y: 15, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.05, ease: 'power2.out', delay: 0.5 }
      );
    });
    return () => ctx.revert();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const formattedValue = name === 'vehicleNumber' ? value.toUpperCase() : value;
    setFormData((prev) => ({ ...prev, [name]: formattedValue }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      await API.post('/auth/driver/register', formData);
      toast.success('Driver Registration Successful! Please login.');
      navigate('/driver-login');
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Registration failed.';
      toast.error(errMsg);
      setErrorMsg(errMsg);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F4F7FC] p-4 sm:p-6 lg:p-12 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-100/40 blur-[120px] pointer-events-none rounded-full" />

      {/* Main Outer Container */}
      <div
        ref={containerRef}
        className="w-full max-w-6xl bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 p-2 sm:p-4 flex flex-col lg:flex-row relative z-10 opacity-0 min-h-[650px]"
      >
        {/* Left Inner Card */}
        <div
          ref={leftCardRef}
          className="w-full lg:w-5/12 bg-slate-50 rounded-[1.5rem] p-6 sm:p-8 lg:p-10 flex flex-col border border-slate-100 relative overflow-hidden opacity-0"
        >
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight mb-6">
            Earn with <span className="text-blue-700">Transit Ads</span>
          </h2>

          <div className="w-full h-48 sm:h-56 rounded-xl overflow-hidden mb-6 shadow-sm border border-white">
            <img src={img} alt="Driver Success" className="w-full h-full object-cover" />
          </div>

          <div className="space-y-4">
            <p className="text-slate-600 text-sm leading-relaxed">
              Join our network of driver partners. Turn your daily route into a reliable source of passive income without any upfront costs.
            </p>

            <div className="pt-4 border-t border-slate-200/70 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-700" />
                </div>
                <div>
                  <h3 className="text-slate-900 font-semibold text-sm">Weekly Direct Payouts</h3>
                  <p className="text-slate-500 text-xs mt-0.5">
                    Automated transfers straight to your bank account.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-700" />
                </div>
                <div>
                  <h3 className="text-slate-900 font-semibold text-sm">Zero Investment Required</h3>
                  <p className="text-slate-500 text-xs mt-0.5">
                    Start earning on your regular daily commute.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="w-full lg:w-7/12 p-6 sm:p-8 lg:p-12 flex flex-col justify-center relative">
          <div className="w-full">
            <div ref={formHeaderRef} className="mb-8 opacity-0">
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Create Driver Account
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Fill in your details below to start the onboarding process.
              </p>
            </div>

            {errorMsg && (
              <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div ref={addToInputRefs} className="space-y-1.5 opacity-0">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      required
                      type="text"
                      name="name"
                      minLength={3}
                      maxLength={30}
                      value={formData.name}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white transition-all outline-none text-slate-900 text-sm hover:border-slate-300"
                      placeholder="John Doe"
                    />
                  </div>
                </div>

                <div ref={addToInputRefs} className="space-y-1.5 opacity-0">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      required
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white transition-all outline-none text-slate-900 text-sm hover:border-slate-300"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div ref={addToInputRefs} className="space-y-1.5 opacity-0">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      required
                      type="password"
                      name="password"
                      minLength={6}
                      value={formData.password}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white transition-all outline-none text-slate-900 text-sm hover:border-slate-300"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div ref={addToInputRefs} className="space-y-1.5 opacity-0">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Phone Number
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      required
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          phone: e.target.value.replace(/\D/g, ''),
                        }))
                      }
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white transition-all outline-none text-slate-900 text-sm hover:border-slate-300"
                      placeholder="10-digit number"
                    />
                  </div>
                </div>

                <div ref={addToInputRefs} className="space-y-1.5 opacity-0">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Vehicle Type
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Car className="h-4 w-4 text-slate-400" />
                    </div>
                    <select
                      required
                      name="vehicleType"
                      value={formData.vehicleType}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white transition-all outline-none text-slate-900 appearance-none text-sm hover:border-slate-300"
                    >
                      <option value="" disabled>
                        Select Type
                      </option>
                      <option value="auto">Auto Rickshaw</option>
                      <option value="cab">Cab / Taxi</option>
                      <option value="bus">Bus</option>
                    </select>
                  </div>
                </div>

                <div ref={addToInputRefs} className="space-y-1.5 opacity-0">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Vehicle Number
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FileText className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      required
                      type="text"
                      name="vehicleNumber"
                      value={formData.vehicleNumber}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white transition-all outline-none text-slate-900 uppercase text-sm hover:border-slate-300"
                      placeholder="e.g. MH 01 AB 1234"
                    />
                  </div>
                </div>

                <div ref={addToInputRefs} className="space-y-1.5 opacity-0">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    License URL
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Upload className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="url"
                      name="drivingLicenseUrl"
                      value={formData.drivingLicenseUrl}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white transition-all outline-none text-slate-900 text-sm hover:border-slate-300"
                      placeholder="https://... (Optional)"
                    />
                  </div>
                </div>

                <div ref={addToInputRefs} className="space-y-1.5 opacity-0">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    RC Document URL
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Upload className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="url"
                      name="rcUrl"
                      value={formData.rcUrl}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white transition-all outline-none text-slate-900 text-sm hover:border-slate-300"
                      placeholder="https://... (Optional)"
                    />
                  </div>
                </div>
              </div>

              <div ref={addToInputRefs} className="pt-4 mt-4 opacity-0">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white font-semibold rounded-xl shadow-md transition-all active:scale-95"
                >
                  {isSubmitting ? 'Processing...' : 'Complete Registration'}
                  {!isSubmitting && <ArrowRight className="w-5 h-5" />}
                </button>
                <p className="mt-5 text-center text-sm text-slate-600">
                  Already have an account?{' '}
                  <Link to="/driver-login" className="text-blue-700 font-bold hover:underline">
                    login here
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DriverRegister;
