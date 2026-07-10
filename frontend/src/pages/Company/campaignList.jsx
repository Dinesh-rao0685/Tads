import React, { useEffect, useState } from 'react'; // हमारा बनाया हुआ Axios इंस्टेंस
import toast from 'react-hot-toast';
import API from '../../api/axios.js'; 
import { useContext } from 'react';
import { AppContext } from '../../context/appContext.jsx';

const CampaignList = () => {
  // const [campaigns, setCampaigns] = useState([]);

  const { campaigns,loading } = useContext(AppContext);
  console.log(campaigns)

  // 🔄 पेज लोड होते ही बैकएंड API से डेटा फ़ेच करना
  // useEffect(() => {
  //   const fetchCompanyCampaigns = async () => {
  //     try {
  //       setLoading(true);
  //       // बैकएंड के /api/campaigns/company एंडपॉइंट पर GET रिक्वेस्ट मार रहे हैं
  //       const response = await API.get('/auth/campaign/my-campaigns');
  //       console.log("response",response)
  //       if (response.data.success) {
  //         setCampaigns(response.data.campaigns);
  //       }
        

  //     } catch (error) {
  //       console.error("Fetch Campaigns Error:", error);
  //       toast.error(error.response?.data?.message || "Failed to load your live campaigns.");
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchCompanyCampaigns();
  // }, []);

  // ⏳ लोडिंग स्टेट स्क्रीन
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3 animate-pulse">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-semibold text-gray-400">Fetching your active ad campaigns from database...</p>
      </div>
    );
  }

  // 📭 खाली स्टेट (जब डेटाबेस में कोई कैंपेन न हो)
  if (campaigns.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl max-w-md mx-auto animate-fade-in">
        <p className="text-3xl mb-2">📭</p>
        <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200">No Campaigns Found</h4>
        <p className="text-xs text-gray-400 mt-1 px-4">
          You haven't launched any advertisements yet. Go to the 'Create Campaign' tab to broadcast your first ad!
        </p>
      </div>
    );
  }

  // 📜 लाइव डेटा लिस्ट रेंडरिंग
  return (
    <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden animate-fade-in">
      <div className="p-5 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider">Your Live Campaigns</h3>
          <p className="text-[11px] text-gray-400 mt-0.5">Real-time status of your broadcasted transit ads.</p>
        </div>
        <span className="bg-blue-500/10 text-blue-500 px-2.5 py-1 rounded-full text-[10px] font-black">
          Total: {campaigns.length}
        </span>
      </div>

      <div className="divide-y divide-gray-200 dark:divide-gray-800">
        {campaigns.map((ad) => (
          <div 
            key={ad._id} 
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50/50 dark:hover:bg-white/[0.005] transition-all"
          >
            {/* लेफ्ट साइड: इमेज थंबनेल और कैंपेन की डिटेल्स */}
            <div className="flex items-start gap-4">
              {/* 🖼️ लाइव पोस्टर यूआरएल जो डेटाबेस से आ रहा है */}
              <img 
                src={ad.posterUrl} 
                alt={ad.title} 
                className="w-16 h-16 rounded-xl object-cover border border-gray-200 dark:border-gray-800 shrink-0 shadow-sm bg-gray-100 dark:bg-gray-950"
                onError={(e) => {
                  // अगर इमेज लिंक टूट जाए तो फॉलबैक प्लेसहोलडर दिखेगा
                  e.target.src = 'https://placehold.co/150x150?text=No+Image';
                }}
              />

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">{ad.title}</h4>
                  <span className="px-2 py-0.5 bg-blue-500/10 text-blue-500 text-[9px] font-black rounded uppercase tracking-wider">
                    {ad.vehicleTypeRequired}
                  </span>
                </div>
                
                <p className="text-xs text-gray-400 max-w-xl line-clamp-1">{ad.description}</p>
                
                {/* हमारे नए 7 फील्ड्स का डेटा ग्रिड */}
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-gray-400 pt-1">
                  <p>📍 Target Area: <span className="font-semibold text-gray-700 dark:text-gray-300">{ad.targetArea}</span></p>
                  <p>💰 Budget: <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{ad.budget.toLocaleString()}</span></p>
                  <p>⏱️ Duration: <span className="font-semibold text-gray-700 dark:text-gray-300">{ad.duration} Months</span></p>
                </div>
              </div>
            </div>

            {/* राइट साइड: लाइव स्टेटस पल्स */}
            <div className="shrink-0 flex items-center sm:justify-end">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                ad.status === 'Live' ? 'bg-emerald-500/10 text-emerald-500 animate-pulse' : 'bg-gray-500/10 text-gray-400'
              }`}>
                ● {ad.status || 'Live'}
              </span>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
};

export default CampaignList;