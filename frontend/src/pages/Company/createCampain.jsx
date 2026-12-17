import React, { useState } from 'react';
import API from '../../api/axios.js'; 
import toast from 'react-hot-toast';
import { useContext } from 'react';
import { AppContext } from '../../context/appContext.jsx';

const CreateCampaign = ({ setActiveTab }) => {
  const [loading, setLoading] = useState(false);
  const { fetchCompanyCampaigns } = useContext(AppContext);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    posterUrl: '',
    duration: '1', // डिफ़ॉल्ट 1 महीना
    budget: '',
    vehicleTypeRequired: 'cab', // डिफ़ॉल्ट कैब
    targetArea: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
console.log(formData)
    try {
      // 🚀 बैकएंड API को पूरा लाइव डेटा ऑब्जेक्ट भेजना
      const response = await API.post('/auth/campaign/create', formData);
      
      if (response.data.success) {
        toast.success('Campaign Launched Successfully! 🎉');
        await fetchCompanyCampaigns(true);
        setActiveTab('campaigns'); // सफल होने पर 'Manage Ads' टैब पर भेजें
      }
    } catch (error) {
      console.error("Campaign Creation Error:", error);
      toast.error(error.response?.data?.message || 'Failed to broadcast campaign. Please check backend configuration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl p-5 md:p-8 shadow-sm animate-fade-in">
      
      {/* हेडर सेक्शन */}
      <div className="mb-6 border-b border-gray-100 dark:border-gray-800/60 pb-4">
        <h3 className="text-base md:text-lg font-black tracking-wide">Launch Brand Ad Campaign</h3>
        <p className="text-xs text-gray-400 mt-1">
          Provide accurate transit metrics and design links to broadcast your advertisement banner directly to available drivers.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        
        {/* 1. Campaign Title */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5 pl-1">
            Campaign Title
          </label>
          <input
            type="text"
            name="title"
            required
            placeholder="e.g., Pepsi Summer Splash Splash Ad Core"
            className="w-full px-4 py-2.5 text-sm rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 outline-none focus:ring-2 focus:ring-blue-500 text-black dark:text-white transition-all"
            value={formData.title}
            onChange={handleChange}
          />
        </div>

        {/* रो ग्रिड: Duration, Budget, Vehicle Type */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          {/* 2. Vehicle Type Required */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5 pl-1">
              Vehicle Type Required
            </label>
            <select
              name="vehicleTypeRequired"
              className="w-full px-4 py-2.5 text-sm rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 outline-none focus:ring-2 focus:ring-blue-500 text-black dark:text-white transition-all cursor-pointer"
              value={formData.vehicleTypeRequired}
              onChange={handleChange}
            >
              <option value="cab">🚗 Premium Cabs</option>
              <option value="auto">🛺 Auto Rickshaws</option>
              <option value="bus">🚌 City Buses</option>
              <option value="bike">🏍️ Delivery Bikes</option>
            </select>
          </div>

          {/* 3. Budget */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5 pl-1">
              Total Budget (₹)
            </label>
            <input
              type="number"
              name="budget"
              required
              placeholder="e.g., 75000"
              className="w-full px-4 py-2.5 text-sm rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 outline-none focus:ring-2 focus:ring-blue-500 text-black dark:text-white transition-all"
              value={formData.budget}
              onChange={handleChange}
            />
          </div>

          {/* 4. Duration */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5 pl-1">
              Duration
            </label>
            <select
              name="duration"
              className="w-full px-4 py-2.5 text-sm rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 outline-none focus:ring-2 focus:ring-blue-500 text-black dark:text-white transition-all cursor-pointer"
              value={formData.duration}
              onChange={handleChange}
            >
              <option value="1">1 Month</option>
              <option value="3">3 Months</option>
              <option value="6">6 Months</option>
              <option value="12">12 Months</option>
            </select>
          </div>
        </div>

        {/* 5. Target Area */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5 pl-1">
            Target Area / Routes
          </label>
          <input
            type="text"
            name="targetArea"
            required
            placeholder="e.g., Malviya Nagar, C-Scheme, Mansarovar (Jaipur)"
            className="w-full px-4 py-2.5 text-sm rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 outline-none focus:ring-2 focus:ring-blue-500 text-black dark:text-white transition-all"
            value={formData.targetArea}
            onChange={handleChange}
          />
        </div>

        {/* 6. Poster URL */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5 pl-1">
            Ad Banner Poster URL
          </label>
          <input
            type="url"
            name="posterUrl"
            required
            placeholder="https://example.com/banners/ad-design.png"
            className="w-full px-4 py-2.5 text-sm rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 outline-none focus:ring-2 focus:ring-blue-500 text-black dark:text-white transition-all font-mono text-xs"
            value={formData.posterUrl}
            onChange={handleChange}
          />
          
          {/* 🖼️ एनिमेटेड इमेज लाइव प्रिव्यू बॉक्स */}
          {formData.posterUrl && (
            <div className="mt-3 p-3 border border-gray-200 dark:border-gray-800 rounded-xl bg-gray-50 dark:bg-gray-950 flex flex-col items-center justify-center animate-fade-in">
              <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-2">Live Banner Preview</p>
              <img 
                src={formData.posterUrl} 
                alt="Ad Campaign Poster Preview" 
                className="max-h-40 rounded-lg object-contain shadow-sm border border-gray-200 dark:border-gray-800"
                onError={(e) => {
                  e.target.style.display = 'none'; // अगर इमेज लिंक खराब है तो हाइड हो जाएगी
                }}
              />
            </div>
          )}
        </div>

        {/* 7. Description */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5 pl-1">
            Campaign Description & Wrap Guidelines
          </label>
          <textarea
            name="description"
            required
            rows="4"
            placeholder="Provide core insights about the brand, wrapping layout expectations, or terms for partner drivers..."
            className="w-full px-4 py-2.5 text-sm rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 outline-none focus:ring-2 focus:ring-blue-500 text-black dark:text-white resize-none transition-all"
            value={formData.description}
            onChange={handleChange}
          ></textarea>
        </div>

        {/* सबमिट बटन */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black py-3 rounded-xl shadow-lg shadow-blue-500/10 transition-all text-sm tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Broadcasting Ad Space...
            </span>
          ) : (
            '🚀 Broadcast Live Campaign'
          )}
        </button>
      </form>
    </div>
  );
};

export default CreateCampaign;