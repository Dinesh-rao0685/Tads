import React, { useEffect, useState } from 'react';
import API from '../../api/axios'; // withCredentials वाला आपका एक्सिओस इंस्टेंस
import toast from 'react-hot-toast';
import { AppContext } from '../../context/appContext';
import { useContext } from 'react';

const DriverApplications = () => {

  const [actionLoadingId, setActionLoadingId] = useState(null);
    const { applications,loading,fetchDriverApplications,setApplications } = useContext(AppContext);


  // 🛠️ एक्शन हैंडलर: Accept या Reject करना
  const handleStatusUpdate = async (id, newStatus) => {
    try {
      setActionLoadingId(id);
      const response = await API.put(`/auth/assignment/statusUpdate/${id}`, { status: newStatus });
      
      if (response.data.success) {
        toast.success(`Application ${newStatus}! 🎉`);
        // बिना पूरा पेज रीलोड किए लोकल स्टेट अपडेट करना
        await fetchDriverApplications()
        setApplications(prev =>
          prev.map(app => (app._id === id ? { ...app, status: newStatus } : app))
        );
      }
    } catch (error) {
      console.error("Status Update Error:", error);
      toast.error("Failed to update application status.");
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3 animate-pulse">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-semibold text-gray-400">Loading incoming driver requests...</p>
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl max-w-md mx-auto animate-fade-in">
        <p className="text-3xl mb-2">📭</p>
        <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200">No Applications Yet</h4>
        <p className="text-xs text-gray-400 mt-1 px-4">
          When drivers find your active campaigns and request to wrap their vehicles, they will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in">
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider">Driver Wrap Requests</h3>
        <p className="text-[11px] text-gray-400 mt-0.5">Review driver background, profile, and vehicle metrics before granting wrap access.</p>
      </div>

      {/* रिस्पॉन्सिव लिस्ट कंटेनर */}
      <div className="grid grid-cols-1 gap-4">
        {applications.map((app) => (
          <div 
            key={app._id} 
            className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5 transition-all hover:border-gray-300 dark:hover:border-gray-700"
          >
            {/* ड्राइवर और कैंपेन इन्फो */}
            <div className="space-y-3 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-500 text-[10px] font-black rounded uppercase tracking-wider">
                  Target: {app.campaignId?.title || "Deleted Campaign"}
                </span>
                <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/5 text-gray-400 text-[10px] font-bold rounded uppercase">
                  {app.campaignId?.vehicleTypeRequired}
                </span>
              </div>

              {/* ड्राइवर बायो डेटा */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1 gap-x-4 text-xs">
                <p className="text-gray-800 dark:text-gray-200 font-bold">
                  👤 {app.driverId?.fullname?.firstname} {app.driverId?.fullname?.lastname || 'Driver Partner'}
                </p>
                <p className="text-gray-400">📞 {app.driverId?.phone || 'N/A'}</p>
                <p className="text-gray-500 dark:text-gray-400">
                  🛺 Vehicle: <span className="font-semibold text-gray-700 dark:text-gray-300">{app.vehicleDetails?.model}</span>
                </p>
                <p className="text-gray-500 dark:text-gray-400">
                  🔢 Plate: <span className="font-mono font-bold text-gray-700 dark:text-gray-300 uppercase">{app.vehicleDetails?.vehicleNumber}</span>
                </p>
              </div>
            </div>

            {/* राइट साइड: एक्शन्स / स्टेटस बैज */}
            <div className="shrink-0 flex items-center justify-end border-t md:border-t-0 pt-3 md:pt-0 border-gray-100 dark:border-gray-800">
              {app.status === 'pending' ? (
                <div className="flex gap-2 w-full md:w-auto">
                  <button
                    disabled={actionLoadingId === app._id}
                    onClick={() => handleStatusUpdate(app._id, 'rejected')}
                    className="flex-1 md:flex-none px-3.5 py-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white font-bold text-xs rounded-xl transition-all"
                  >
                    Reject
                  </button>
                  <button
                    disabled={actionLoadingId === app._id}
                    onClick={() => handleStatusUpdate(app._id, 'approved')}
                    className="flex-1 md:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all"
                  >
                    {actionLoadingId === app._id ? 'Updating...' : 'Accept'}
                  </button>
                </div>
              ) : (
                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                  app.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                }`}>
                  ● {app.status}
                </span>
              )}
            </div>

          </div>
        ))}
      </div>
    </div>
  );
};

export default DriverApplications;