import React, { useState, useRef, useEffect } from 'react';
import { Mail, ArrowRight, Loader2, Check, Heart } from 'lucide-react';
import { FaFacebook, FaTwitter, FaLinkedin, FaInstagram } from 'react-icons/fa';
import toast from 'react-hot-toast';
import API from '../../api/axios';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Footer = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const resetTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      toast.error('Please enter your email address.');
      return;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      toast.error('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await API.post('/api/subscribe', { email: trimmed });
      const msg = res.data?.message || 'Subscribed to TransitAds updates!';
      if (res.data?.alreadySubscribed) {
        toast(msg);
      } else {
        toast.success(msg);
      }
      setEmail('');
      setSubscribed(true);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => setSubscribed(false), 3000);
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          'Unable to subscribe right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer id="contact" className="scroll-mt-20 bg-[#0B1120] relative pt-9 pb-6 sm:pt-12 sm:pb-8 border-t border-slate-800 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Responsive Grid: 2 columns on mobile, 3 on desktop */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-7 sm:gap-10 mb-8 sm:mb-12">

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
              <form onSubmit={handleSubscribe} noValidate className="flex flex-col space-y-3">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (subscribed) setSubscribed(false);
                    }}
                    disabled={submitting}
                    aria-label="Email address for updates"
                    placeholder="Enter your email"
                    className="block w-full pl-10 pr-3 py-2.5 border !border-slate-700 rounded-lg !bg-[#1E293B] !text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:!border-blue-500 sm:text-sm disabled:opacity-60"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                    subscribed
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-[#2563EB] hover:bg-blue-700 text-white'
                  }`}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Subscribing...</span>
                    </>
                  ) : subscribed ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Subscribed</span>
                    </>
                  ) : (
                    <>
                      <span>Subscribe</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-sm text-[#94A3B8] text-center sm:text-left">
          <span>© 2026 TransitAds Platform. All rights reserved.</span>
          <span className="inline-flex items-center gap-1.5">
            <span>Built with</span>
            <Heart
              className="w-4 h-4 fill-red-500 text-red-500 shrink-0"
              aria-label="love"
            />
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
