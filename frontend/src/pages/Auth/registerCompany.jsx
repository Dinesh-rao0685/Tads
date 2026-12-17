import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import {
  Building2,
  Mail,
  Lock,
  Phone,
  CreditCard,
  Briefcase,
  ArrowRight,
  Target,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../../api/axios';
import img from '../../assets/company-reg.png';

const CompanyRegister = () => {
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

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    companyName: '',
    email: '',
    password: '',
    phone: '',
    gstin: '',
    businessType: '',
    businessRegistrationNumber: '',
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
        {
          y: 0,
          opacity: 1,
          duration: 0.4,
          stagger: 0.05,
          ease: 'power2.out',
          delay: 0.5,
        }
      );
    });
    return () => ctx.revert();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const formattedValue = name === 'gstin' ? value.toUpperCase() : value;
    setFormData((prev) => ({ ...prev, [name]: formattedValue }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    const payload = {
      companyName: formData.companyName,
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      businessType: formData.businessType,
      ...(formData.gstin.trim() ? { gstin: formData.gstin.trim() } : {}),
    };

    try {
      await API.post('/auth/company/register', payload);
      toast.success('Company Registration Successful! Please login.');
      navigate('/company-login');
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
            Command the <span className="text-blue-700">city streets.</span>
          </h2>

          <div className="w-full h-48 sm:h-56 rounded-xl overflow-hidden mb-6 shadow-sm border border-white">
            <img
              src={img}
              alt="City Transit Advertising"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-4">
            <p className="text-slate-600 text-sm leading-relaxed">
              Turn every transit vehicle into a moving billboard. Maximize your
              brand&apos;s reach with high-impact, hyper-local advertising campaigns.
            </p>

            <div className="pt-4 border-t border-slate-200/70 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                  <Target className="w-4 h-4 text-blue-700" />
                </div>
                <div>
                  <h3 className="text-slate-900 font-semibold text-sm">
                    Hyper-Targeted Reach
                  </h3>
                  <p className="text-slate-500 text-xs mt-0.5">
                    Deploy campaigns on specific city routes.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                  <TrendingUp className="w-4 h-4 text-blue-700" />
                </div>
                <div>
                  <h3 className="text-slate-900 font-semibold text-sm">
                    Unbeatable ROI
                  </h3>
                  <p className="text-slate-500 text-xs mt-0.5">
                    Lower CPM with higher daily impression rates.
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
                Create Company Account
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Enter your corporate details to access the advertising dashboard.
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
                <div ref={addToInputRefs} className="space-y-1.5 sm:col-span-2 opacity-0">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Company Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Building2 className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      required
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white transition-all outline-none text-slate-900 text-sm hover:border-slate-300"
                      placeholder="e.g. Acme Corp"
                    />
                  </div>
                </div>

                <div ref={addToInputRefs} className="space-y-1.5 opacity-0">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Business Email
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
                      placeholder="marketing@company.com"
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
                      placeholder="Company contact"
                    />
                  </div>
                </div>

                <div ref={addToInputRefs} className="space-y-1.5 opacity-0">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    GSTIN Number
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <CreditCard className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      name="gstin"
                      maxLength={15}
                      value={formData.gstin}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white transition-all outline-none text-slate-900 uppercase text-sm hover:border-slate-300"
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <div ref={addToInputRefs} className="space-y-1.5 opacity-0">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    BUSINESS NUMBER
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <CreditCard className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      name="businessRegistrationNumber"
                      value={formData.businessRegistrationNumber}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white transition-all outline-none text-slate-900 uppercase text-sm hover:border-slate-300"
                      placeholder="Optional"
                    />
                  </div>
                </div>

                <div ref={addToInputRefs} className="space-y-1.5 sm:col-span-2 opacity-0">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Business Type
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Briefcase className="h-4 w-4 text-slate-400" />
                    </div>
                    <select
                      required
                      name="businessType"
                      value={formData.businessType}
                      onChange={handleChange}
                      className="block w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white transition-all outline-none text-slate-900 appearance-none text-sm hover:border-slate-300"
                    >
                      <option value="" disabled>
                        Select your business type
                      </option>
                      <option value="Direct Brand">Direct Brand / Advertiser</option>
                      <option value="Marketing Agency">Marketing Agency</option>
                      <option value="E-commerce">E-commerce</option>
                      <option value="Logistics">Logistics &amp; Supply</option>
                      <option value="Retail">Retail / FMCG</option>
                      <option value="Startup">Startup / SMB</option>
                      <option value="Enterprise">Enterprise</option>
                      <option value="Other">Other Business</option>
                    </select>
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
                  Already registered?{' '}
                  <Link to="/company-login" className="text-blue-700 font-bold hover:underline">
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

export default CompanyRegister;
