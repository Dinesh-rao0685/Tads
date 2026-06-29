import React, { useState, useContext } from 'react';
import { AppContext } from '../../context/appContext';
import toast from 'react-hot-toast'; // 👈 लॉगआउट फीडबैक के लिए
import MyAds from './driverAds';
import { useDriverTracking } from './driverTracking.js';
import BrowseCampaigns from './driverCampaign';
import DriverOverview from './driverOverview';
import { useNavigate } from 'react-router-dom';
import AdVerification from './adVerification';

const DriverDashboard = () => {
  const { user, logoutUser } = useContext(AppContext);
  const [activeTab, setActiveTab] = useState('overview');
  const [isMobileOpen, setIsMobileOpen] = useState(false);
   const navigate = useNavigate()
   useDriverTracking(user._id);

  // 📋 टॉप हेडर बार में सुंदर नाम दिखाने के लिए मैपिंग ऑब्जेक्ट
  const tabTitles = {
    overview: 'Overview & Earnings',
    browse: 'Browse New Ads',
    myads: 'My Campaigns',
    verification: 'Wrap Verification'
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setIsMobileOpen(false);
  };

  // 🚪 सुरक्षित लॉगआउट सिस्टम हैंडलर
  const handleLogout = async () => {
    try {
      if (logoutUser) {
        await logoutUser();
        navigate("/login")

        toast.success('Logged out successfully! See you soon 👋');
      } else {
        toast.error('Logout function not found in context.');
      }
    } catch (error) {
      console.error("Logout Error:", error);
      toast.error('Failed to log out. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0B0F19] text-gray-800 dark:text-gray-200 flex relative overflow-x-hidden">
      
      {/* 🌫️ मोबाइल बैकड्रॉप ओवरले */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 md:hidden transition-opacity duration-300"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
      
      {/* 🧭 साइडबार */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-[#111827] border-r border-gray-200 dark:border-gray-800 
        flex flex-col justify-between p-6 transition-transform duration-300 ease-in-out
        md:static md:translate-x-0 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div className="text-xl font-black tracking-widest bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              TRANSITADS
            </div>
            <button onClick={() => setIsMobileOpen(false)} className="md:hidden text-gray-500 text-xl">✕</button>
          </div>

          {/* मेनू लिंक्स */}
          <nav className="space-y-2">
            <button
              onClick={() => handleTabChange('overview')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'overview'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400'
              }`}
            >
              📊 Overview & Earnings
            </button>
            <button
              onClick={() => handleTabChange('browse')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'browse'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400'
              }`}
            >
              🚀 Browse New Ads
            </button>
            <button
              onClick={() => handleTabChange('myads')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'myads'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400'
              }`}
            >
              🗂️ My Campaigns
            </button>
            <button
              onClick={() => handleTabChange('verification')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'verification' 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400'
              }`}
            >
              📸 Wrap Verification
            </button>
          </nav>
        </div>

        {/* प्रोफाइल और लॉगआउट */}
        <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3 mb-4 pl-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold uppercase shrink-0">
              {user?.fullname?.firstname?.charAt(0) || 'D'}
            </div>
            <div className="truncate">
              <p className="text-xs font-bold truncate">{user?.fullname?.firstname || 'Driver Partner'}</p>
              <p className="text-[10px] text-gray-400 truncate">🛺 {user?.vehicleType || 'Commercial Vehicle'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout} // 👈 नए सेफ़ लॉगआउट हैंडलर से रिप्लेस किया
            className="w-full bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white font-semibold py-2.5 rounded-xl text-xs transition-all"
          >
            🚪 Log Out
          </button>
        </div>
      </aside>

      {/* 🖥️ मुख्य कंटेंट एरिया */}
      <main className="flex-1 flex flex-col min-w-0 w-full">
        {/* टॉपबार */}
        <header className="h-16 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 md:px-8 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileOpen(true)}
              className="p-2 rounded-xl bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-300 md:hidden"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            {/* 🎯 यहाँ अब सिलेक्टेड टैब का सही नाम साफ़-सुथरा दिखेगा */}
            <h2 className="text-sm md:text-lg font-bold capitalize">
              {tabTitles[activeTab] || activeTab}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] md:text-xs font-bold rounded-full uppercase">
              🟢 Active Driver
            </span>
          </div>
        </header>

        {/* डायनामिक कंपोनेंट रेंडर */}
        <div className="p-4 md:p-8 flex-1 overflow-y-auto max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && <DriverOverview setActiveTab={handleTabChange} />}
          {activeTab === 'browse' && <BrowseCampaigns />}
          {activeTab === 'myads' && <MyAds />}
          {activeTab === 'verification' && <AdVerification />}
        </div>
      </main>

    </div>
  );
};

export default DriverDashboard;