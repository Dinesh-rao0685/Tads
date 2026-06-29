import React, { useState, useContext } from 'react'; // 👈 useContext इम्पोर्ट किया
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { AppContext } from '../../context/appContext'; // 👈 अपने मास्टर कॉन्टेक्स्ट को इम्पोर्ट करें

const Login = () => {
  const navigate = useNavigate();
  const { loginUser } = useContext(AppContext); // 👈 कॉन्टेक्स्ट से जादुई फंक्शन बाहर निकाला
  
  const [role, setRole] = useState('driver');
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = role === 'company' ? '/auth/company/login' : '/auth/driver/login';
      const response = await API.post(endpoint, formData);

      // 🎯 ड्राइवर या कंपनी का जो भी डेटा बैकएंड से आया है उसे एक वेरिएबल में निकालें
      const userData = response.data; //yha waps shi krna hai

      // 🔥 जादुई लाइन: अब यही सिंगल फंक्शन स्टेट और localStorage दोनों को एक साथ संभाल लेगा
      loginUser(userData, response.data.token, role);

      toast.success('Login Successful!');
      
      if (role === 'company') {
        navigate('/company-dashboard',{ replace: true });
      } else {
        navigate('/driver-dashboard',{ replace: true });
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Invalid credentials. Please try again.';
      toast.error(errMsg);
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center py-12 overflow-hidden px-4">

      <button 
        onClick={() => navigate('/')} 
        className="absolute top-2 right-3 z-20 flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-950 dark:hover:text-white transition-all group"
      >
        <span className="text-lg transform group-hover:-translate-x-1 transition-transform duration-200">&larr;</span> 
        Back to Home
      </button>
      
      {/* 🔮 एनिमेटेड एम्बिएंट कलर्स */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-[80px] opacity-10 dark:opacity-25 animate-pulse duration-4000"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-[90px] opacity-10 dark:opacity-20 animate-bounce duration-6000"></div>

      {/* 📦 लॉगिन कार्ड */}
      <div className="app-card max-w-md w-full p-8 relative z-10 hover:border-blue-500/30">
        
        <div className="text-center mb-8 mt-2">
          <div className="inline-block text-2xl font-black tracking-widest bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent mb-2">
            TRANSITADS
          </div>
          <p className="text-sm">“Log in to your account to continue.”</p>
        </div>

        {/* 🎹 एनिमेटेड स्लाइडर टोगल */}
        <div className="relative bg-gray-200/50 dark:bg-white/[0.06] p-1 rounded-xl mb-6 flex border border-gray-300/30 dark:border-white/5">
          <div 
            className={`absolute top-1 bottom-1 w-[48%] bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg shadow-md transition-all duration-300 ease-out ${
              role === 'company' ? 'left-[51%]' : 'left-1'
            }`}
          />
          
          <button
            type="button"
            onClick={() => setRole('driver')}
            className={`relative z-10 w-1/2 py-2.5 text-sm font-semibold rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 ${
              role === 'driver' ? 'text-white' : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            🚗 Driver
          </button>
          
          <button
            type="button"
            onClick={() => setRole('company')}
            className={`relative z-10 w-1/2 py-2.5 text-sm font-semibold rounded-lg transition-colors duration-300 flex items-center justify-center gap-2 ${
              role === 'company' ? 'text-white' : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            🏢 Company
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 dark:text-red-400 p-3 rounded-xl mb-4 text-xs text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 pl-1">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              required
              placeholder="name@example.com"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 text-black dark:text-white bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5 pl-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              required
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 text-black dark:text-white bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold py-3 rounded-xl shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center"
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              'Sign In Dashboard'
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200/50 dark:border-white/5 text-center space-y-2">
          <p className="text-xs">Don't have an account yet?</p>
          <div className="flex justify-center gap-4 text-xs font-bold text-blue-600 dark:text-blue-400">
            <button onClick={() => navigate('/register/driver')} className="hover:underline">Join as Driver</button>
            <span className="opacity-30">|</span>
            <button onClick={() => navigate('/register/company')} className="text-purple-600 dark:text-purple-400 hover:underline">Register Brand</button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;