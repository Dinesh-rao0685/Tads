import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const CompanyRegister = () => {
  const navigate = useNavigate();
const [formData, setFormData] = useState({
    companyName: '',
    email: '',
    password: '',
    phone: '',
    gstin: '',
    businessType: 'E-commerce' // डिफ़ॉल्ट वैल्यू सेट की है
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    console.log(formData)

    try {
      await API.post('/auth/company/register', formData);
      toast.success('Company Registration Successful! Please login.');
      navigate('/login');
    } catch (err) {
     const errMsg = err.response?.data?.message || 'Registration failed.';
    
    // ❌ एनिमेटेड एरर टॉस्ट
    toast.error(errMsg);
    setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden">

          <button 
        onClick={() => navigate('/')} 
        className="absolute top-2 right-3 z-20 flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-950 dark:hover:text-white transition-all group"
      >
        <span className="text-lg transform group-hover:-translate-x-1 transition-transform duration-200">&larr;</span> 
        Back to Home
      </button>

        
      <div className="app-card max-w-md w-full p-8 relative z-10">
        <h2 className="text-2xl font-bold text-center m-2">Register as Company</h2>
        <p className="text-sm text-center mb-6">“Track your brand live across the entire city.”</p>
        
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 dark:text-red-400 p-3 rounded-lg mb-4 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Company / Brand Name</label>
            <input type="text" name="companyName" required placeholder="Acme Corp" className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-purple-500" value={formData.companyName} onChange={handleChange} />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Business Email</label>
            <input type="email" name="email" required placeholder="ads@company.com" className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-purple-500" value={formData.email} onChange={handleChange} />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Contact Number</label>
            <input type="text" name="phone" required placeholder="98765XXXXX" className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-purple-500" value={formData.phone} onChange={handleChange} />
          </div>

          {/* ✨ नया ग्रिड लेआउट: GSTIN और Business Type */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">GSTIN (GST Number)</label>
            <input 
              type="text" 
              name="gstin" 
              required 
              maxLength="15"
              placeholder="07AAAAA1111A1Z5" 
              className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-purple-500 uppercase" 
              value={formData.gstin} 
              onChange={handleChange} 
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Business Type</label>
            <select 
              name="businessType" 
              className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-purple-500" 
              value={formData.businessType} 
              onChange={handleChange}
            >
              <option value="E-commerce">E-commerce</option>
              <option value="Logistics">Logistics & Supply</option>
              <option value="Retail">Retail / FMCG</option>
              <option value="Manufacturing">Manufacturing</option>
              <option value="Real Estate">Real Estate</option>
              <option value="Other">Other Business</option>
            </select>
          </div>
        </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">Password</label>
            <input type="password" name="password" required placeholder="••••••••" className="w-full px-3 py-2 rounded-lg outline-none focus:ring-2 focus:ring-purple-500" value={formData.password} onChange={handleChange} />
          </div>
        

          <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold py-3 rounded-lg shadow-md transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 mt-2">
            {loading ? 'Creating Account...' : 'Register Brand'}
          </button>
        </form>

        <p className="mt-6 text-sm text-center">
          Already have an account? <button onClick={() => navigate('/login')} className="text-purple-600 dark:text-purple-400 font-bold hover:underline">Log in</button>
        </p>
      </div>
    </div>
  );
};

export default CompanyRegister;