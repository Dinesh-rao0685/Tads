import React, { useState, useEffect, useRef, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../../api/axios';
import { AppContext } from '../../context/appContext';

const ROLE_COPY = {
  driver: {
    badge: 'TransitAds',
    headingLine1: 'Every Mile',
    headingLine2: 'Works for You.',
    description:
      'Sign in to manage your active ad campaigns, track your daily routes, and stay on top of your weekly payouts.',
    formTitle: 'Driver Login',
    formSubtitle: 'Welcome back. Please enter your details.',
    emailLabel: 'Email Address',
    emailPlaceholder: 'driver@example.com',
    footerPrompt: "Don't have an account?",
    footerLinkText: 'Register',
    registerPath: '/register/driver',
  },
  company: {
    badge: 'TransitAds Enterprise',
    headingLine1: 'Put Your Brand',
    headingLine2: 'in Motion.',
    description:
      'Sign in to launch city-wide transit campaigns, monitor live fleet impressions, and track your advertising ROI in real time.',
    formTitle: 'Company Login',
    formSubtitle: 'Welcome back. Sign in to your brand dashboard.',
    emailLabel: 'Business Email',
    emailPlaceholder: 'marketing@company.com',
    footerPrompt: 'New to TransitAds?',
    footerLinkText: 'Register Company',
    registerPath: '/register/company',
  },
};

const Login = ({ defaultRole = 'driver' }) => {
  const navigate = useNavigate();
  const { loginUser } = useContext(AppContext);

  const containerRef = useRef(null);
  const textRefs = useRef([]);
  const formHeaderRef = useRef(null);
  const inputRefs = useRef([]);

  const addToTextRefs = (el) => {
    if (el && !textRefs.current.includes(el)) {
      textRefs.current.push(el);
    }
  };

  const addToInputRefs = (el) => {
    if (el && !inputRefs.current.includes(el)) {
      inputRefs.current.push(el);
    }
  };

  const [role, setRole] = useState(defaultRole);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setRole(defaultRole);
  }, [defaultRole]);

  useEffect(() => {
    let ctx = gsap.context(() => {
      gsap.fromTo(
        containerRef.current,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }
      );

      gsap.fromTo(
        textRefs.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: 'power3.out', delay: 0.2 }
      );

      gsap.fromTo(
        formHeaderRef.current,
        { y: 15, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out', delay: 0.25 }
      );

      gsap.fromTo(
        inputRefs.current,
        { y: 15, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.07, ease: 'power2.out', delay: 0.35 }
      );
    });

    return () => ctx.revert();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const endpoint = role === 'company' ? '/auth/company/login' : '/auth/driver/login';
      const response = await API.post(endpoint, formData);
      const userData = response.data;

      loginUser(userData, response.data.token, role);
      toast.success('Login Successful!');

      if (role === 'company') {
        navigate('/company-dashboard', { replace: true });
      } else {
        navigate('/driver-dashboard', { replace: true });
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Invalid email or password.';
      toast.error(msg);
      setErrorMsg(msg);
      setIsSubmitting(false);
    }
  };

  const copy = ROLE_COPY[role];

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F4F7FC] px-3.5 py-6 sm:p-6 lg:p-10 relative overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[700px] sm:h-[700px] bg-blue-100/50 blur-[100px] sm:blur-[120px] pointer-events-none rounded-full" />

      {/* Main Card: Mobile = Login Top / Text Bottom | Desktop = Text Left / Login Right */}
      <div
        ref={containerRef}
        className="w-full max-w-4xl bg-white rounded-2xl sm:rounded-[2rem] shadow-xl shadow-slate-200/60 border border-slate-100 p-2 sm:p-4 flex flex-col-reverse lg:flex-row relative z-10 opacity-0"
      >
        {/* Left Section (Desktop) / Bottom Section (Mobile) - Pure Typography */}
        <div className="w-full lg:w-5/12 bg-slate-50 rounded-xl sm:rounded-[1.5rem] p-6 sm:p-10 flex flex-col justify-center border border-slate-100 relative overflow-hidden">
          <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-blue-100/60 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 space-y-4 sm:space-y-5">
            <span
              ref={addToTextRefs}
              className="inline-block px-3.5 py-1 rounded-full bg-blue-100/80 text-blue-700 text-xs font-bold uppercase tracking-widest opacity-0"
            >
              {copy.badge}
            </span>

            <h2
              ref={addToTextRefs}
              className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-[1.15] opacity-0"
            >
              {copy.headingLine1} <br />
              <span className="text-blue-700">{copy.headingLine2}</span>
            </h2>

            <p
              ref={addToTextRefs}
              className="text-slate-600 text-sm sm:text-base leading-relaxed opacity-0"
            >
              {copy.description}
            </p>

            <div ref={addToTextRefs} className="pt-1 sm:pt-2 opacity-0">
              <div className="h-1 w-12 bg-blue-700 rounded-full" />
            </div>
          </div>
        </div>

        {/* Right Section (Desktop) / Top Section (Mobile) - Login Form */}
        <div className="w-full lg:w-7/12 p-5 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="w-full max-w-sm mx-auto">
            {/* Top Controls: Icon-Only Back to Home + Role Switcher */}
            <div className="flex items-center gap-2.5 sm:gap-3 mb-6">
              <Link
                to="/"
                aria-label="Back to home"
                title="Back to home"
                className="w-10 h-10 shrink-0 inline-flex items-center justify-center bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-700 border border-slate-200/80 hover:border-blue-200 rounded-xl transition-all active:scale-95 group"
              >
                <ArrowLeft className="w-4 h-4 sm:w-[18px] sm:h-[18px] transition-transform group-hover:-translate-x-0.5" />
              </Link>

              <div className="flex-1 grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setRole('driver');
                  setErrorMsg('');
                }}
                className={`py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                  role === 'driver'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Driver
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('company');
                  setErrorMsg('');
                }}
                className={`py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
                  role === 'company'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Company
              </button>
              </div>
            </div>

            <div ref={formHeaderRef} className="mb-8 opacity-0">
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                {copy.formTitle}
              </h3>
              <p className="mt-1.5 text-sm text-slate-500">{copy.formSubtitle}</p>
            </div>

            {/* Credential Error Banner */}
            {errorMsg && (
              <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2.5 text-sm text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email Field */}
              <div ref={addToInputRefs} className="space-y-1.5 opacity-0">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  {copy.emailLabel}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    required
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white transition-all outline-none text-slate-900 text-sm hover:border-slate-300"
                    placeholder={copy.emailPlaceholder}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div ref={addToInputRefs} className="space-y-1.5 opacity-0">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-11 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-blue-600 bg-white transition-all outline-none text-slate-900 text-sm hover:border-slate-300"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <div ref={addToInputRefs} className="pt-2 opacity-0">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white font-semibold rounded-xl shadow-md transition-all active:scale-95"
                >
                  {isSubmitting ? 'Signing in...' : 'Sign In'}
                  {!isSubmitting && <ArrowRight className="w-5 h-5" />}
                </button>
              </div>
            </form>

            <p ref={addToInputRefs} className="mt-6 text-center text-sm text-slate-600 opacity-0">
              {copy.footerPrompt}{' '}
              <Link to={copy.registerPath} className="text-blue-700 font-bold hover:underline">
                {copy.footerLinkText}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
