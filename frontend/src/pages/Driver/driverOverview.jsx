import React, { useContext } from 'react';
import { AppContext } from '../../context/appContext';

const DriverOverview = ({ setActiveTab }) => {
  // AppContext से बैकएंड का फॉर्मेट किया हुआ डेटा (formattedData एरे) निकालें
  const { driverJobs } = useContext(AppContext);
  
  console.log("Driver Global Jobs Array:", driverJobs);

  // 1. 🗂️ सभी एक्टिव ('running' या 'approved') कैंपेंस को फ़िल्टर करें
  const activeJobs = Array.isArray(driverJobs)
    ? driverJobs.filter(job => job.status === 'running' || job.status === 'approved')
    : [];

  const hasActiveCampaigns = activeJobs.length > 0;

  // 2. 💰 सभी एक्टिव कैंपेंस की कुल कमाई आपस में जोड़ें (Total Milestones Paid * 2000)
  // (आप अपनी बिजनेस लॉजिक के अनुसार 2000 की जगह प्रति माइलस्टोन वैल्यू बदल सकते हैं)
  const totalEarningsAmount = activeJobs.reduce((sum, job) => sum + ((job.totalMilestonesPaid || 0) * 2000), 0);
  const totalEarnings = `₹${totalEarningsAmount.toLocaleString('en-IN')}`;

  // 3. 🛣️ सभी एक्टिव कैंपेंस के ओडोमीटर रीडिंग का डिफरेंस (Total KM Run) कैलकुलेट करें
  const totalKmCalculated = activeJobs.reduce((sum, job) => {
    if (job.proofs && job.proofs.length > 1) {
      const firstOdo = job.proofs[0].odometerValue;
      const lastOdo = job.proofs[job.proofs.length - 1].odometerValue;
      return sum + (lastOdo - firstOdo);
    }
    return sum;
  }, 0);
  const totalKm = `${totalKmCalculated.toLocaleString('en-IN')} km`;

  // 4. ⚡ स्टेट्स और काउंटर्स
  const activeCount = hasActiveCampaigns ? `${activeJobs.length} Live` : '0 Active';
  const currentStatus = hasActiveCampaigns ? 'Running' : 'Inactive';

  // 🚗 लाइव रनिंग एड बैनर का टाइटल (डायनामिक कंडीशन)
  const campaignBannerTitle = activeJobs.length === 1
    ? `${activeJobs[0].campaignDetails?.title || 'Brand Advertisement'} Wrap Live! 🛺`
    : activeJobs.length > 1
      ? `${activeJobs.length} Active Wraps Live! 🛺`
      : "No Active Wrap Found 🛑";

  // 📊 ग्रिड कार्ड्स के लिए डेटा स्ट्रक्चर
  const stats = [
    { id: 1, title: 'Total Earnings', value: totalEarnings, icon: '💰', color: 'from-emerald-500 to-teal-500' },
    { id: 2, title: 'Distance Covered', value: totalKm, icon: '🛣️', color: 'from-blue-500 to-indigo-500' },
    { id: 3, title: 'Active Ad Wraps', value: activeCount, icon: '🚀', color: 'from-purple-500 to-pink-500' },
    { id: 4, title: 'Current Status', value: currentStatus, icon: '⚡', color: 'from-amber-500 to-orange-500' },
  ];

  return (
    <div className="space-y-6 md:space-y-8 animate-fade-in">
      
      {/* 🚗 लाइव रनिंग एड बैनर */}
      <div className={`bg-gradient-to-r ${
        hasActiveCampaigns ? 'from-emerald-600 to-teal-600' : 'from-amber-500 to-orange-500'
      } p-5 md:p-6 rounded-2xl text-white shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all duration-300`}>
        <div>
          <span className="bg-white/20 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider">
            {hasActiveCampaigns ? 'Currently Earning' : 'Status Update'}
          </span>
          <h1 className="text-lg md:text-xl font-bold mt-1">{campaignBannerTitle}</h1>
          <p className="text-xs text-white/80 mt-0.5">
            {hasActiveCampaigns 
              ? "Keep your vehicle clean and app location ON to maximize revenue tracking."
              : "Browse new campaigns and apply to start earning daily rewards."}
          </p>
        </div>
        {hasActiveCampaigns && (
          <div className="bg-white text-emerald-700 px-4 py-2 rounded-xl text-center font-black text-sm shrink-0 w-full sm:w-auto shadow-sm">
            Tracking Active
          </div>
        )}
      </div>

      {/* 📊 स्टेट्स ग्रिड */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div 
            key={stat.id} 
            className="bg-white dark:bg-[#111827] p-4 md:p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors duration-200"
          >
            <div>
              <p className="text-[10px] md:text-xs text-gray-400 font-semibold uppercase tracking-wider">{stat.title}</p>
              <h3 className="text-lg md:text-2xl font-black mt-0.5 text-gray-900 dark:text-white">{stat.value}</h3>
            </div>
            <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br ${stat.color} text-white flex items-center justify-center text-lg md:text-xl shrink-0 shadow-md`}>
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      {/* 🎯 इंसेंटिव / क्विक एक्शन्स */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* प्रो टिप बॉक्स */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider mb-3 text-gray-900 dark:text-white">💡 Pro Tip for Extra Cash</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            Drive in high-traffic zones like Malviya Nagar, Vaishali, or Sindhi Camp between 5 PM to 9 PM to double your impression metrics and grab brand bonuses.
          </p>
        </div>

        {/* क्विक नेविगेशन बटन बॉक्स */}
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-sm flex flex-col justify-between items-start gap-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white">🚀 Want another Wrap?</h3>
            <p className="text-xs text-gray-400 mt-1">Check new advertisements posted by big brands in your area.</p>
          </div>
          <button 
            onClick={() => setActiveTab('browse')}
            className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition-all shadow-md active:scale-95"
          >
            Find New Ads ➔
          </button>
        </div>
      </div>

    </div>
  );
};

export default DriverOverview;
