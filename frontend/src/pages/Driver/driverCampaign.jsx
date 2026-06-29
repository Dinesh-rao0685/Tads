import React, { useState, useContext } from 'react';
import toast from 'react-hot-toast';
import { AppContext } from '../../context/appContext';
import API from '../../api/axios'; // 👈 बैकएंड एपीआई कॉल करने के लिए इम्पोर्ट किया

const BrowseCampaigns = () => {
  const [filter, setFilter] = useState('all');
  const { AllCampaigns = [],setAllCampaigns,user,fetchDriverApplications, allCampsLoading,fetchAllCampaigns } = useContext(AppContext);
  // ⏳ किस कैंपेन पर अप्लाई हो रहा है, उसकी लोडिंग स्टेट ट्रैक करने के लिए
  // console.log(applications,AllCampaigns)
  const [applyingId, setApplyingId] = useState(null);

  // 🔍 रियल बैकएंड डेटा फ़ील्ड्स (vehicleTypeRequired) के हिसाब से फ़िल्टर लॉजिक
  const filteredAds = filter === 'all' 
    ? AllCampaigns 
    : AllCampaigns.filter(ad => ad.vehicleTypeRequired?.toLowerCase() === filter.toLowerCase());

  // 🚀 रियल अप्लाई फंक्शन (बैकएंड एपीआई के साथ)
  const handleApply = async (campaignId, campaignTitle) => {
    try {
      setApplyingId(campaignId);
     
      // आपके ड्राइवर एप्लीकेशन सबमिशन का बैकएंड राउट
      const response = await API.post(`/auth/assignment/apply/${ campaignId }`);
      
      if (response.data.success) {
        await fetchAllCampaigns()
       await fetchDriverApplications()
        toast.success(`Successfully applied for ${campaignTitle}! 🎉`);
      }
    } catch (error) {
      console.error("Application Error:", error);
      toast.error(error.response?.data?.message || `Failed to apply for ${campaignTitle}`);
    } finally {
      setApplyingId(null);
    }
  };

  // ⏳ 1. लोडिंग स्टेट यूआई (Skeleton/Spinner Animation)
  if (allCampsLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3 animate-pulse">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-semibold text-gray-400">Fetching live marketing campaigns...</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* 🎹 व्हीकल फ़िल्टर बटन्स */}
      <div className="flex gap-2 overflow-x-auto pb-2 shrink-0">
        {['all', 'auto', 'cab', 'bus'].map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize border transition-all shrink-0 ${
              filter === type 
                ? 'bg-blue-600 text-white border-blue-600 shadow-md' 
                : 'bg-white dark:bg-[#111827] border-gray-200 dark:border-gray-800 text-gray-500'
            }`}
          >
            {type === 'all' ? '🌐 All Vehicles' : type === 'auto' ? '🛺 Autos' : type === 'cab' ? '🚗 Cabs' : '🚌 Buses'}
          </button>
        ))}
      </div>

      {/* 📭 2. एम्प्टी स्टेट यूआई (अगर कोई विज्ञापन उपलब्ध न हो) */}
      {filteredAds.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl max-w-md mx-auto">
          <p className="text-3xl mb-2">📢</p>
          <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200">No Campaigns Found</h4>
          <p className="text-xs text-gray-400 mt-1 px-4">
            Currently, there are no live wrap advertisements available for {filter === 'all' ? 'any vehicle' : `a ${filter}`}. Check back soon!
          </p>
        </div>
      ) : (
        /* 📦 3. रियल एड्स लिस्ट ग्रिड */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          
        {filteredAds.map((ad) => {
           const isAlreadyApplied = ad.applicants?.includes(user?._id);
            console.log(isAlreadyApplied)
            return (
            <div 
              key={ad._id} // डमी .id की जगह मोंगोडीबी की ._id इस्तेमाल की
              className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between hover:border-blue-500/30 transition-all group"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-2">
                  {/* डमी .brand की जगह .title */}
                  <h4 className="font-black text-sm group-hover:text-blue-500 transition-colors line-clamp-1">
                    {ad.title}
                  </h4>
                  {/* डमी .type की जगह .vehicleTypeRequired */}
                  <span className="px-2 py-0.5 shrink-0 bg-gray-100 dark:bg-white/5 text-[10px] font-bold rounded uppercase text-gray-400">
                    {ad.vehicleTypeRequired}
                  </span>
                </div>
                
                {/* डमी .desc की जगह .description */}
                <p className="text-xs text-gray-400 leading-relaxed line-clamp-2">
                  {ad.description || 'No description provided for this wrap campaign.'}
                </p>
                
                <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-gray-100 dark:border-white/5 text-gray-500">
                  {/* डमी .reward की जगह .budget या .payout (आपके बैकएंड स्कीमा के अनुसार) */}
                  <p>💰 Payout: <span className="font-bold text-gray-900 dark:text-white">₹{ad.budget || ad.payout || 'N/A'}</span></p>
                  {/* डमी .duration की जगह रियल .duration */}
                  <p>🕒 Time: <span className="font-bold text-gray-900 dark:text-white">{ad.duration || '1 Month'}</span></p>
                </div>
              </div>

<button
    // 🛡️ बटन तब डिसेबल होगा जब या तो अप्लाई हो रहा हो, या पहले से अप्लाई हो चुका हो
    disabled={applyingId === ad._id || isAlreadyApplied} 
    onClick={() => handleApply(ad._id, ad.title)}
    className={`mt-5 w-full font-bold py-2.5 rounded-xl text-xs transition-all text-center flex items-center justify-center gap-2
      ${applyingId === ad._id
        ? 'bg-gray-500/10 text-gray-400 cursor-not-allowed' // 1. लोडिंग स्टाइल
        : isAlreadyApplied
          ? 'bg-teal-500/10 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 border border-teal-500/20 dark:border-teal-500/30 cursor-not-allowed'// 2. Applied स्टाइल (Elegant Green)
          : 'bg-gray-100 dark:bg-white/5 hover:bg-blue-600 hover:text-white text-gray-800 dark:text-gray-200' // 3. नॉर्मल स्टाइल
      }`}
  >
    {applyingId === ad._id ? (
      <>
        <span className="w-3.5 h-3.5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></span>
        Applying...
      </>
    ) : isAlreadyApplied ? (
      <>
        <span>✅ Applied</span>
      </>
    ) : (
      'Apply for Wrap ➔'
    )}
  </button>
            </div>)
})}
        </div>
      )}
    </div>
  );
};

export default BrowseCampaigns;