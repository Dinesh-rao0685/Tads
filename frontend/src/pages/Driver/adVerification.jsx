import React, { useState, useEffect, useContext } from 'react';
import toast from 'react-hot-toast';
import API from '../../api/axios'; 
import { io } from 'socket.io-client'; 
import { AppContext } from '../../context/appContext'; 

const SOCKET_BACKEND_URL = "https://transitads.onrender.com";

const AdVerification = () => {
  const [loading, setLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true); 
  const [odometerValue, setOdometerValue] = useState('');
  const [verificationStatus, setVerificationStatus] = useState('not_submitted'); 
  const [rejectionReason, setRejectionReason] = useState(''); 
  const [reviewedAt, setReviewedAt] = useState(null); // 📆 अप्रूवल/रिव्यू का समय स्टोर करने के लिए
  const [timeLeftStr, setTimeLeftStr] = useState(''); // ⏱️ लाइव टाइमर स्ट्रिंग

  const [vehicleImage, setVehicleImage] = useState(null);
  const [odometerImage, setOdometerImage] = useState(null);
  const { user } = useContext(AppContext);

  // 🔄 1. बैकएंड से लाइव स्टेटस लोड करना
  const fetchLiveStatus = async () => {
    if (!user?._id) return;
    try {
      setStatusLoading(true);
      const response = await API.get(`/auth/fileUpload/current-status`);
      if (response.data.success) {
        setVerificationStatus(response.data.verificationStatus || 'not_submitted');
        setRejectionReason(response.data.rejectionReason || '');
        setReviewedAt(response.data.reviewedAt || null); // बैकएंड से आई तारीख सेट करें
      }
    } catch (error) {
      console.error("Error fetching initial status:", error);
    } finally {
      setStatusLoading(false);
    }
  };

  useEffect(() => {
    if (user?._id) {
      fetchLiveStatus();
    }
  }, [user?._id]);

  // 📡 2. सॉकेट कनेक्शन लाइव अपडेट्स के लिए
  useEffect(() => {
    if (!user?._id) return; 

    const socket = io(SOCKET_BACKEND_URL, {
      withCredentials: true,
      transports: ["websocket", "polling"]
    });

    socket.on('connect', () => {
      console.log('📡 Connected for Verification updates!');
      socket.emit('join_driver_room', user._id);
    });

    socket.on('proof_status_updated', (data) => {
      const updatedStatus = data.verificationStatus || data.status;
      setVerificationStatus(updatedStatus);
      
      if (updatedStatus === 'rejected') {
        setRejectionReason(data.rejectionReason || 'The submitted images did not meet our guidelines.');
        setReviewedAt(null);
        toast.error('🚫 Your proof was rejected! Please check the reason.');
      } else if (updatedStatus === 'approved') {
        setRejectionReason('');
        setReviewedAt(data.reviewedAt || new Date().toISOString());
        toast.success('🎉 Congratulations! Your wrap proof has been approved.');
      }
    });

    socket.on('connect_error', (err) => {
      console.error("Verification Socket Error:", err.message);
    });

    return () => {
      socket.disconnect();
    };
  }, [user?._id]); 

  // ⏱️ 3. लाइव काउंटडाउन टाइमर इफेक्ट (7 दिन के लिए)
  useEffect(() => {
    if (verificationStatus !== 'approved' || !reviewedAt) {
      setTimeLeftStr('');
      return;
    }

    const calculateTimeLeft = () => {
      const totalLockoutTime = 7 * 24 * 60 * 60 * 1000; // 7 दिन मिलीसेकंड में
      const reviewTime = new Date(reviewedAt).getTime();
      const expiryTime = reviewTime + totalLockoutTime;
      const difference = expiryTime - Date.now();

      if (difference <= 0) {
        setTimeLeftStr("Unlocking now...");
        // 7 दिन पूरे होने पर फॉर्म खुद ही खुल जाए इसके लिए दोबारा स्टेटस सिंक करें
        fetchLiveStatus();
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeLeftStr(`⏳ Next Submission: ${days}d ${hours}h ${minutes}m ${seconds}s left`);
    };

    calculateTimeLeft(); // तुरंत रन करें
    const timer = setInterval(calculateTimeLeft, 1000); // हर 1 सेकंड में अपडेट करें

    return () => clearInterval(timer);
  }, [verificationStatus, reviewedAt]);

  // 🚀 4. इमेज और लोकेशन सबमिशन लॉजिक
  const handleUploadProof = async (e) => {
    e.preventDefault();

    if (!vehicleImage || !odometerImage) {
      toast.error('Please upload both required photos!');
      return;
    }
    if (!odometerValue) {
      toast.error('Please enter current odometer reading!');
      return;
    }

    setLoading(true);

    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;

        try {
          const formData = new FormData();
          formData.append('odometerValue', odometerValue);
          formData.append('vehicleImage', vehicleImage);
          formData.append('odometerImage', odometerImage);
          formData.append('latitude', latitude);
          formData.append('longitude', longitude);

          const response = await API.post('/auth/fileUpload/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });

          if (response.data.success) {
            toast.success('Inspection logs submitted successfully! 🎉');
            setVerificationStatus('pending'); 
            setVehicleImage(null); 
            setOdometerImage(null);
            setOdometerValue('');
          }
        } catch (error) {
          console.error("Upload Error:", error);
          toast.error(error.response?.data?.message || "Failed to submit proof.");
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        setLoading(false);
        console.error("Location Error:", error);
        toast.error("Please enable Location services to upload proof!");
      }
    );
  };

  const isFormDisabled = 
    statusLoading || 
    loading || 
    verificationStatus === 'pending' || 
    verificationStatus === 'approved';

  if (statusLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-2">
        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-gray-400">Loading verification details...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fade-in relative">
      
      {/* ⏱️ कोने में दिखने वाला लाइव टाइमर (केवल Approved होने पर दिखेगा) */}
      {verificationStatus === 'approved' && timeLeftStr && (
        <div className="absolute -top-6 right-2 text-[11px] font-mono font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2.5 py-0.5 rounded-full shadow-sm animate-pulse">
          {timeLeftStr}
        </div>
      )}

      {/* ℹ️ स्टेटस कार्ड */}
      <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider">Current Wrap Status</h3>
          <p className="text-xs text-gray-400 mt-0.5">Your monthly payout depends on regular verification updates.</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${
          verificationStatus === 'not_submitted' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
          verificationStatus === 'pending' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20 animate-pulse' :
          verificationStatus === 'rejected' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
          'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
        }`}>
          {verificationStatus === 'not_submitted' && '⚠️ Submission Due'}
          {verificationStatus === 'pending' && '⏳ Review Pending'}
          {verificationStatus === 'rejected' && '❌ Proof Rejected'}
          {verificationStatus === 'approved' && '✅ Verified & Safe'}
        </span>
      </div>

      {/* 🚨 एडमिन रिजेक्शन अलर्ट बॉक्स */}
      {verificationStatus === 'rejected' && (
        <div className="bg-red-500/5 border border-red-500/10 rounded-2xl p-4 text-xs text-red-600 dark:text-red-400 space-y-1.5 animate-fade-in">
          <p className="font-bold uppercase tracking-wider flex items-center gap-1.5">
            <span>🚫</span> Attention: Proof Rejected by Admin
          </p>
          <p className="pl-5 text-gray-700 dark:text-gray-300 font-medium italic">
            "{rejectionReason || 'The submitted images did not meet our guidelines. Please re-upload clear proofs.'}"
          </p>
        </div>
      )}

      {/* 📸 वेरिफिकेशन फॉर्म */}
      <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl p-5 md:p-6 shadow-sm">
        <div className="mb-6">
          <h4 className="text-base font-bold">Submit Inspection Proof</h4>
          <p className="text-xs text-gray-400 mt-0.5">Upload clear photos of your vehicle wrap and current dashboard meter.</p>
        </div>

        <form onSubmit={handleUploadProof} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* साइड रैप फोटो */}
            <div className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center bg-gray-50 dark:bg-gray-900/50 transition-all group relative ${
              isFormDisabled ? 'border-gray-200 dark:border-gray-800 opacity-60 cursor-not-allowed' : 'border-gray-200 dark:border-gray-800 hover:border-blue-500/50 cursor-pointer'
            }`}>
              <span className="text-2xl group-hover:scale-110 transition-transform">
                {vehicleImage ? '📄' : '📸'}
              </span>
              <p className="text-xs font-bold mt-2 text-gray-700 dark:text-gray-300 max-w-[180px] truncate">
                {vehicleImage ? vehicleImage.name : 'Vehicle Side Photo'}
              </p>
              <input 
                type="file" 
                accept="image/*" 
                disabled={isFormDisabled}
                onChange={(e) => setVehicleImage(e.target.files[0])}
                className={`absolute inset-0 opacity-0 ${isFormDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}`} 
              />
            </div>

            {/* ओडोमीटर फोटो */}
            <div className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center bg-gray-50 dark:bg-gray-900/50 transition-all group relative ${
              isFormDisabled ? 'border-gray-200 dark:border-gray-800 opacity-60 cursor-not-allowed' : 'border-gray-200 dark:border-gray-800 hover:border-blue-500/50 cursor-pointer'
            }`}>
              <span className="text-2xl group-hover:scale-110 transition-transform">
                {odometerImage ? '📄' : '📟'}
              </span>
              <p className="text-xs font-bold mt-2 text-gray-700 dark:text-gray-300 max-w-[180px] truncate">
                {odometerImage ? odometerImage.name : 'Odometer Meter Photo'}
              </p>
              <input 
                type="file" 
                accept="image/*" 
                disabled={isFormDisabled}
                onChange={(e) => setOdometerImage(e.target.files[0])}
                className={`absolute inset-0 opacity-0 ${isFormDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}`} 
              />
            </div>
          </div>

          {/* ओडोमीटर रीडिंग इनपुट */}
          <div>
            <label className="block text-xs font-semibold uppercase mb-1.5 pl-1">Current Odometer Reading (in KM)</label>
            <input
              type="number"
              required
              disabled={isFormDisabled}
              placeholder="e.g., 48250"
              className="w-full px-4 py-2.5 text-sm rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-black dark:text-white bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 disabled:opacity-60 disabled:cursor-not-allowed"
              value={odometerValue}
              onChange={(e) => setOdometerValue(e.target.value)}
            />
          </div>

          {/* डायनामिक सब्मिट बटन */}
          <button
            type="submit"
            disabled={isFormDisabled}
            className={`w-full font-bold py-3 rounded-xl shadow-md transition-all flex items-center justify-center text-sm ${
              isFormDisabled
                ? 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed shadow-none'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:opacity-95'
            }`}
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>
                Uploading Proof Assets...
              </>
            ) : verificationStatus === 'pending' ? (
              '⏳ Verification Under Review'
            ) : verificationStatus === 'approved' ? (
              '✅ Wrap Verified (Locked)'
            ) : verificationStatus === 'rejected' ? (
              '🔄 Re-submit Corrected Proofs'
            ) : (
              '🚀 Submit Inspection Logs'
            )}
          </button>
        </form>
      </div>

      {/* 📜 गाइडलाइन्स बॉक्स */}
      <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-4 text-xs text-amber-600/90 dark:text-amber-400/80 space-y-1.5">
        <p className="font-bold uppercase tracking-wider">⚠️ Important Guidelines:</p>
        <p>• Avoid uploading blurry or dark photos; verification failures can delay payouts.</p>
        <p>• Tampering with odometer readings will result in immediate profile suspension.</p>
      </div>

    </div>
  );
};

export default AdVerification;
export default AdVerification;
