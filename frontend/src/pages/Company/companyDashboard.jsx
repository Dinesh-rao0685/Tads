import React, { useState, useContext } from 'react';

import { AppContext } from '../../context/appContext';
import CreateCampaign from './createCampain';
import CampaignList from './campaignList';
import CompanyOverview from './companyOverview';
import DriverApplications from './driverApplication';
import CompanyReviewPanel from './verifyProofs';
import LiveTracking from './liveTracking';
import { useNavigate } from 'react-router-dom';
import PosterGenerator from './posterGenerator';
import CampaignPage from './campaignPage';
import NotificationBell from '../../components/notificationBell.jsx';



const CompanyDashboard = () => {
  const { user, logoutUser } = useContext(AppContext);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false); // 👈 मोबाइल मेनू की स्टेट
   const navigate = useNavigate()
  // टैब चेंज होने पर मोबाइल ड्रॉवर को बंद करने के लिए हेल्पर
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setIsMobileOpen(false);
  };


const handleLogoutClick = async () => {
    try {
      setIsLoggingOut(true); // 1. क्लिक करते ही लोडिंग शुरू (बटन पर 'Logging out...' दिखेगा)
      
      // 2. कॉन्टेक्स्ट वाले फंक्शन को कॉल करें (यह बैकएंड API कॉल पूरी होने का इंतज़ार करेगा)
      await logoutUser();
      navigate('/login') 
      
    } catch (error) {
      console.error("Logout error:", error);
      setIsLoggingOut(false); // अगर किसी वजह से एरर आए, तो लोडिंग बंद करें
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0B0F19] text-gray-800 dark:text-gray-200 flex relative overflow-x-hidden">
      
      {/* 🌫️ मोबाइल बैकड्रॉप ओवरले (जब साइडबार खुलेगा तो पीछे का हिस्सा धुंधला होगा) */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 md:hidden transition-opacity duration-300"
          onClick={() => setIsMobileOpen(false)}
        />
      )}
      
      {/* 🧭 साइडबार (रिस्पॉन्सिव: मोबाइल पर fixed रहेगा और डेस्कटॉप पर static) */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-[#111827] border-r border-gray-200 dark:border-gray-800 
        flex flex-col justify-between p-6 transition-transform duration-300 ease-in-out
        md:static md:translate-x-0 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="space-y-8">
          {/* लोगो और मोबाइल क्लोज बटन */}
          <div className="flex items-center justify-between">
            <div className="text-xl font-black tracking-widest bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
              TRANSITADS
            </div>
            {/* सिर्फ मोबाइल में दिखने वाला क्रॉस बटन */}
            <button 
              onClick={() => setIsMobileOpen(false)}
              className="md:hidden text-gray-500 hover:text-gray-800 dark:hover:text-white text-xl p-1"
            >
              ✕
            </button>
          </div>

          {/* मेनू लिंक्स */}
          <nav className="space-y-2">
            <button
              onClick={() => handleTabChange('overview')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'overview'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                  : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400'
              }`}
            >
              📊 Overview
            </button>
            <button
              onClick={() => handleTabChange('create')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'create'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                  : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400'
              }`}
            >
              ➕ Create Campaign
            </button>
            <button
              onClick={() => handleTabChange('campaigns')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'campaigns'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                  : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-gray-400'
              }`}
            >
              🗂️ Manage Ads
            </button>
              
              {/* इन बटन्स को साइडबार के अंदर "Manage Ads" बटन के नीचे रख दो */}
<button
  onClick={() => handleTabChange('requests')}
  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
    activeTab === 'requests' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500'
  }`}
>
  🛺 Driver Requests
</button>

<button
  onClick={() => handleTabChange('tracking')}
  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
    activeTab === 'tracking' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500'
  }`}
>
  📍 Live Tracking
</button>

{/* <button
  onClick={() => handleTabChange('poster')}
  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
    activeTab === 'poster' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500'
  }`}
>
  🖼️ Poster Generate
</button> */}

<button
  onClick={() => handleTabChange('campaign')}
  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
    activeTab === 'campaign' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500'
  }`}
>
  🖼️ Ai Generate
</button>


<button
  onClick={() => handleTabChange('verifying')}
  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
    activeTab === 'verifying' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500'
  }`}
>
  🖥️ Verify Proofs
</button>


          </nav>
        </div>

        {/* लॉगआउट सेक्शन */}
        <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3 mb-4 pl-2">
            <div className="w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold uppercase shrink-0">
              {user?.companyName?.charAt(0) || 'C'}
            </div>
            <div className="truncate">
              <p className="text-xs font-bold truncate">{user?.companyName || 'Company'}</p>
              <p className="text-[10px] text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
        onClick={handleLogoutClick}
        disabled={isLoggingOut} // 🛡️ लोडिंग के दौरान डबल क्लिक रोकने के लिए बटन डिसेबल करें
        className={`w-full font-semibold py-2.5 rounded-xl text-xs transition-all duration-200 flex items-center justify-center gap-2
          ${isLoggingOut 
            ? 'bg-gray-500/10 text-gray-400 cursor-not-allowed' // लोडिंग के समय का स्टाइल
            : 'bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white' // नॉर्मल स्टाइल
          }`}
      >
        {isLoggingOut ? (
          <>
            <span className="w-3.5 h-3.5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></span>
            Logging out...
          </>
        ) : (
          '🚪 Log Out'
        )}
      </button>
        </div>
      </aside>

      {/* 🖥️ मुख्य कंटेंट एरिया */}
      <main className="flex-1 flex flex-col min-w-0 w-full">
        {/* टॉपबार (इसमें मोबाइल के लिए हैमबर्गर बटन डाला है) */}
        <header className="h-16 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 md:px-8 z-10 shrink-0">
          <div className="flex items-center gap-3">
            {/* 🍔 मोबाइल हैमबर्गर बटन */}
            <button
              onClick={() => setIsMobileOpen(true)}
              className="p-2 rounded-xl bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-300 md:hidden hover:bg-gray-200 dark:hover:bg-white/10 transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h2 className="text-sm md:text-lg font-bold capitalize">{activeTab} Dashboard</h2>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell onSelectTab={handleTabChange} darkVariant />
            <span className="px-2.5 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-500 text-[10px] md:text-xs font-bold rounded-full uppercase tracking-wider">
              🏢 Brand
            </span>
          </div>
        </header>

        {/* डायनामिक कंटेंट रेंडरिंग (मोबाइल पडिंग एडजस्टेड) */}
        <div className="p-4 md:p-6 flex-1 overflow-y-auto max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && <CompanyOverview setActiveTab={handleTabChange} />}
          {activeTab === 'create' && <CreateCampaign setActiveTab={handleTabChange} />}
          {activeTab === 'campaigns' && <CampaignList />}
          {activeTab === 'requests' && <DriverApplications />} {/* 👈 नया */}
          {activeTab === 'tracking' && <LiveTracking />}
          {activeTab === 'verifying' && <CompanyReviewPanel/>}
          {/* {activeTab === 'poster' && <PosterGenerator/>} */}
          {activeTab === 'campaign' && <CampaignPage/>}
        </div>
      </main>

    </div>
  );
};

export default CompanyDashboard;