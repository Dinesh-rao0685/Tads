import React, { useContext } from 'react';
import { AppContext } from '../../context/appContext';

const CompanyOverview = ({ setActiveTab }) => {
  // 📥 कॉन्टेक्स्ट से लाइव कैंपेन्स डेटा निकालना
  const { campaigns,applications, } = useContext(AppContext);

  // 🧮 --- प्रॉपर कैलकुलेशन लॉजिक ---

  // 1. एक्टिव कैंपेन्स की संख्या (जिनका स्टेटस 'active' है)
  const activeCampaignsCount = campaigns.filter(
    (camp) => camp.status?.toLowerCase() === 'active'
  ).length;

  // 2. टोटल बजट (सभी कैंपेन्स के बजट का सम/जोड़)
  const totalBudgetSpent = campaigns.reduce(
    (sum, camp) => sum + (Number(camp.budget) || 0), 
    0
  );

  // 3. एस्टिमेटेड इम्प्रेशन्स का सम
  const totalImpressions = campaigns.reduce(
    (sum, camp) => sum + (Number(camp.impressions) || 0), 
    0
  );

  // 4. लाइव गाड़ियां (सभी कैंपेन्स में चल रही कुल गाड़ियों का जोड़)
  // सिर्फ उन गाड़ियों को निकालना जिनका कैंपेन एक्टिव है और ड्राइवर अप्रूव्ड है
const totalLiveVehicles = applications.filter(app => 
  app.status?.toLowerCase() === 'approved' || 
  app.campaignId?.status?.toLowerCase() === 'active'
).length;

  // 💰 भारतीय करेंसी फ़ॉर्मेटिंग (e.g., 45200 -> ₹45,200)
  const formattedBudget = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(totalBudgetSpent);

  // 👁️ इम्प्रेशन्स को सुंदर दिखाने के लिए (e.g., 128000 -> 128K)
  const formatImpressions = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(0) + 'K';
    return num;
  };

  // 📊 डायनेमिक स्टेट्स डेटा ग्रिड के लिए
  const stats = [
    { id: 1, title: 'Active Campaigns', value: activeCampaignsCount, icon: '🚀', color: 'from-blue-500 to-indigo-500' },
    { id: 2, title: 'Total Budget Spent', value: formattedBudget, icon: '💰', color: 'from-emerald-500 to-teal-500' },
    { id: 3, title: 'Estimated Impressions', value: `${formatImpressions(totalImpressions)}+`, icon: '👁️', color: 'from-purple-500 to-pink-500' },
    { id: 4, title: 'Live Ad Vehicles', value: `${totalLiveVehicles} Vehicles`, icon: '🚗', color: 'from-amber-500 to-orange-500' },
  ];

  // 🕒 पल्स सेक्शन के लिए सिर्फ एक्टिव कैंपेन्स निकालना (अधिकतम 2)
  const activeCampaignsList = campaigns.filter(c => c.status?.toLowerCase() === 'active').slice(0, 2);

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* 👋 वेलकम बैनर */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 rounded-2xl text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold mb-1">Scale up your Offline Advertising! 📈</h1>
          <p className="text-xs text-blue-100">Launch targeted transit ad campaigns and track them in real-time.</p>
        </div>
        <button 
          onClick={() => setActiveTab('create')}
          className="px-4 py-2.5 bg-white text-blue-700 font-bold text-xs rounded-xl shadow-md hover:bg-blue-50 transition-all transform hover:-translate-y-0.5 shrink-0 w-full sm:w-auto text-center"
        >
          🚀 Launch New Ad
        </button>
      </div>

      {/* 📊 लाइव स्टेट्स ग्रिड */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat) => (
          <div key={stat.id} className="bg-white dark:bg-[#111827] p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">{stat.title}</p>
              <h3 className="text-2xl font-black text-gray-900 dark:text-white">{stat.value}</h3>
            </div>
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} text-white flex items-center justify-center text-xl shadow-md`}>
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      {/* 🕒 रीसेंट एक्टिविटी (Analytics Pulse) */}
      <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
        <h3 className="text-sm font-bold uppercase tracking-wider mb-4">Recent Analytics Pulse</h3>
        <div className="space-y-4">
          {activeCampaignsList.length > 0 ? (
            activeCampaignsList.map((camp, index) => (
              <div key={camp._id || index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-white/[0.02] rounded-xl border border-gray-100 dark:border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
                  <div>
                    <p className="text-xs font-bold text-gray-800 dark:text-gray-200">
                      Campaign '{camp.title}' is performing well 🔥
                    </p>
                    <p className="text-[10px] text-gray-400">
                      Currently running on {camp.liveVehiclesCount || camp.assignedVehicles || 0} active wraps in target zones.
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-medium text-gray-400">Live Now</span>
              </div>
            ))
          ) : (
            // अगर कोई भी कैंपेन एक्टिव न हो तो यह फॉलबैक दिखेगा
            <div className="text-center py-4 text-xs text-gray-400 italic">
              No active campaigns to track right now. Launch one above! 🚀
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default CompanyOverview;