import React from 'react';

const DriverOverview = ({ setActiveTab }) => {
  const stats = [
    { id: 1, title: 'Total Earnings', value: '₹14,580', icon: '💰', color: 'from-emerald-500 to-teal-500' },
    { id: 2, title: 'Distance Covered', value: '1,840 km', icon: '🛣️', color: 'from-blue-500 to-indigo-500' },
    { id: 3, title: 'Active Ad Wraps', value: '1 Live', icon: '🚀', color: 'from-purple-500 to-pink-500' },
    { id: 4, title: 'Current Rate', value: '₹8.5 / km', icon: '⚡', color: 'from-amber-500 to-orange-500' },
  ];

  return (
    <div className="space-y-6 md:space-y-8 animate-fade-in">
      
      {/* 🚗 लाइव रनिंग एड बैनर */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-5 md:p-6 rounded-2xl text-white shadow-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="bg-white/20 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider">Currently Earning</span>
          <h1 className="text-lg md:text-xl font-bold mt-1">Zomato Mega Offers Wrap Live! 🛺</h1>
          <p className="text-xs text-emerald-100">Keep your vehicle clean and app location ON to maximize revenue tracking.</p>
        </div>
        <div className="bg-white text-emerald-700 px-4 py-2 rounded-xl text-center font-black text-sm shrink-0 w-full sm:w-auto">
          + ₹240 Today
        </div>
      </div>

      {/* 📊 स्टेट्स ग्रिड */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.id} className="bg-white dark:bg-[#111827] p-4 md:p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[10px] md:text-xs text-gray-400 font-semibold uppercase tracking-wider">{stat.title}</p>
              <h3 className="text-lg md:text-2xl font-black mt-0.5">{stat.value}</h3>
            </div>
            <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br ${stat.color} text-white flex items-center justify-center text-lg md:text-xl shrink-0`}>
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      {/* 🎯 इंसेंटिव / क्विक एक्शन */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider mb-3">💡 Pro Tip for Extra Cash</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            Drive in high-traffic zones like Malviya Nagar or Sindhi Camp between 5 PM to 9 PM to double your impression metrics and grab brand bonuses.
          </p>
        </div>

        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 p-5 shadow-sm flex flex-col justify-between items-start gap-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider">🚀 Want another Wrap?</h3>
            <p className="text-xs text-gray-400 mt-1">Check new advertisements posted by big brands in Jaipur.</p>
          </div>
          <button 
            onClick={() => setActiveTab('browse')}
            className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition-all"
          >
            Find Ads ➔
          </button>
        </div>
      </div>

    </div>
  );
};

export default DriverOverview;