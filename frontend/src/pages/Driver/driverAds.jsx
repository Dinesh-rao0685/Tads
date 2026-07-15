import React from 'react';
import { useContext } from 'react';
import { AppContext } from '../../context/appContext';

const MyAds = () => {
  const{ fetchDriverJobs,
        driverJobsLoading,
        driverJobs=[],} = useContext(AppContext)
 
  // const history = [
  //   { id: 1, brand: 'Zomato Mega Offers Wrap', status: 'Live', date: 'Started: 10 May 2026', earn: 'Earned: ₹4,120' },
  //   { id: 2, brand: 'Flipkart Big Billion', status: 'Pending Approval', date: 'Applied: 24 May 2026', earn: 'Verification Waiting' },
  //   { id: 3, brand: 'RedBull Energy Drive', status: 'Completed', date: 'Ended: 12 Jan 2026', earn: 'Total Earned: ₹9,800' },
  // ];

  return (
    <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden animate-fade-in">
      <div className="p-5 border-b border-gray-200 dark:border-gray-800">
        <h3 className="text-sm font-bold uppercase tracking-wider">Your Campaign History</h3>
        <p className="text-xs text-gray-400 mt-0.5">Track your sticker verification stages and historical revenues.</p>
      </div>

      <div className="divide-y divide-gray-200 dark:divide-gray-800">
        {driverJobs.map((item) => (
          <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50 dark:hover:bg-white/[0.01] transition-colors">
            <div className="space-y-1">
              <h4 className="text-sm font-bold">{item.campaignDetails.companyName}</h4>
              <div className="flex gap-4 text-[11px] text-gray-400">
                <p>🗓️ {item.date}</p>
                <p>📈 {item.campaignDetails.budget}</p>
              </div>
            </div>

            <div className="flex justify-between sm:justify-end items-center shrink-0">
              <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                item.status === 'Live' ? 'bg-emerald-500/10 text-emerald-500 animate-pulse' :
                item.status === 'pending approval' ? 'bg-amber-500/10 text-amber-500' :
                'bg-gray-500/10 text-gray-400'
              }`}>
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyAds;
