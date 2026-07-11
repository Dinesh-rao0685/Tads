import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import API from '../../api/axios'; 
import { io } from 'socket.io-client'; // 👈 सॉकेट क्लाइंट इम्पोर्ट करें

// 🔌 अपने बैकएंड का URL यहाँ डालें
const SOCKET_BACKEND_URL = "https://transitads.onrender.com"; 

const CompanyReviewPanel = () => {
  const [proofs, setProofs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null); 
  const [rejectingProofId, setRejectingProofId] = useState(null); 
  const [rejectionReason, setRejectionReason] = useState('');

  // 📋 1. शुरुआती डेटा लोड करना
  const fetchPendingProofs = async () => {
    try {
      setLoading(true);
      const response = await API.get('/auth/company/pending-proofs'); 
      if (response.data.success) {
        setProofs(response.data.data);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to load pending submissions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingProofs();

    // 📡 2. रियल-टाइम सॉकेट कनेक्शन और लिसनर सेटअप
    const socket = io(SOCKET_BACKEND_URL);

    // ड्राइवर द्वारा सबमिट किए गए नए प्रूफ को लाइव सुनना
    socket.on('new_proof_submitted', (newProof) => {
      // बिना पेज रिफ्रेश किए स्टेट में सबसे ऊपर (Prepend) नया प्रूफ जोड़ना 🚀
      setProofs((prevProofs) => {
        // डुप्लिकेट एंट्री रोकने के लिए चेक
        const exists = prevProofs.some(p => p.proofId === newProof.proofId);
        if (exists) return prevProofs;
        return [newProof, ...prevProofs];
      });

      // एडमिन को लाइव अलर्ट देना
      toast('🔔 New inspection proof received in real-time!', {
        icon: '🚀',
        style: { borderRadius: '10px', background: '#333', color: '#fff' }
      });
    });

    // कंपोनेंट अनमाउंट होने पर सॉकेट कनेक्शन बंद करना (Memory Leak रोकने के लिए)
    return () => {
      socket.disconnect();
    };
  }, []);

  // 🎯 3. Approve / Reject एक्शन हैंडलर
  const handleVerify = async (assignmentId, proofId, action) => {
    if (action === 'rejected' && !rejectionReason.trim()) {
      toast.error('Please enter a reason for rejection!');
      return;
    }
    setActionLoadingId(proofId);
    try {
      const response = await API.patch(`/auth/company/verify-proof/${assignmentId}/${proofId}`, {
        action,
        rejectionReason: action === 'rejected' ? rejectionReason : undefined
      });

      if (response.data.success) {
        toast.success(`Proof ${action === 'approved' ? 'Approved' : 'Rejected'}! 🎉`);
        setProofs(prevProofs => prevProofs.filter(p => p.proofId !== proofId));
        setRejectingProofId(null);
        setRejectionReason('');
      }
    } catch (error) {
      toast.error("Action failed.");
    } finally {
      setActionLoadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-3">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-medium text-gray-400">Fetching live inspection submissions...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-2 md:p-4">
      {/* हेडर सांख्यिकी */}
      <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-800 pb-4">
        <div>
          <h2 className="text-xl font-black tracking-tight">Inspection Approvals</h2>
          <p className="text-xs text-gray-400 mt-0.5">Verify driver wrap condition, odometer reading, and geolocations in real-time.</p>
        </div>
        <span className="px-3 py-1 bg-amber-500/10 text-amber-500 font-bold rounded-full text-xs animate-pulse">
          ⚡ Live: {proofs.length} Pending
        </span>
      </div>

      {/* खाली स्टेट */}
      {proofs.length === 0 ? (
        <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl p-12 text-center shadow-sm">
          <span className="text-4xl">🎉</span>
          <h3 className="text-base font-bold mt-3 text-gray-700 dark:text-gray-300">All caught up!</h3>
          <p className="text-xs text-gray-400 mt-1">Listening for incoming live proofs from drivers...</p>
        </div>
      ) : (
        /* मुख्य कार्ड्स ग्रिड - नए कार्ड्स सुंदर 'animate-slide-up' के साथ एंटर होंगे */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {proofs.map((proof) => (
            <div 
              key={proof.proofId} 
              className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300 transform default-animation animate-slide-up"
            >
              <div>
                {/* कार्ड हेडर: ड्राइवर और कैंपेन नाम */}
                <div className="flex justify-between items-start gap-4 mb-4">
                  <div className="truncate">
                    <h4 className="font-bold text-sm truncate text-gray-900 dark:text-white">{proof.driverName}</h4>
                    <p className="text-xs text-blue-500 font-semibold truncate mt-0.5">📢 {proof.campaignTitle}</p>
                  </div>
                  <span className="text-[10px] text-gray-400 shrink-0 font-medium">
                    ⏱️ {new Date(proof.submittedAt).toLocaleDateString('en-IN')}
                  </span>
                </div>

                {/* केएम और मैप लिंक्स रो */}
                <div className="grid grid-cols-2 gap-3 mb-4 bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800/40">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📟</span>
                    <div>
                      <p className="text-[10px] uppercase text-gray-400 font-bold">Odometer</p>
                      <p className="text-xs font-black text-gray-800 dark:text-gray-200">{proof.odometerValue} KM</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-end">
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${proof.latitude},${proof.longitude}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500 text-blue-500 hover:text-white rounded-xl text-xs font-bold transition-all border border-blue-500/20"
                    >
                      📍 Live Geo
                    </a>
                  </div>
                </div>

                {/* इमेज ग्रिड */}
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div className="relative group rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800 bg-gray-100 dark:bg-gray-900 aspect-video">
                    <img src={proof.vehicleImage} alt="Vehicle Side" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <span className="absolute top-1 right-1 bg-black/40 text-[9px] text-white px-1.5 py-0.5 rounded uppercase tracking-wider backdrop-blur-sm">Side Wrap</span>
                  </div>
                  <div className="relative group rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800 bg-gray-100 dark:bg-gray-900 aspect-video">
                    <img src={proof.odometerImage} alt="Odometer Meter" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <span className="absolute top-1 right-1 bg-black/40 text-[9px] text-white px-1.5 py-0.5 rounded uppercase tracking-wider backdrop-blur-sm">Meter</span>
                  </div>
                </div>
              </div>

              {/* बटन्स एक्शन फ़ुटर */}
              <div className="mt-2 space-y-3">
                {rejectingProofId !== proof.proofId ? (
                  <div className="flex gap-3">
                    <button
                      disabled={actionLoadingId !== null}
                      onClick={() => setRejectingProofId(proof.proofId)}
                      className="flex-1 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white font-bold py-2.5 rounded-xl text-xs transition-all border border-red-500/10"
                    >
                      ❌ Reject Proof
                    </button>
                    <button
                      disabled={actionLoadingId !== null}
                      onClick={() => handleVerify(proof.assignmentId, proof.proofId, 'approved')}
                      className="flex-1 bg-emerald-500/10 dark:bg-emerald-500/20 hover:bg-emerald-600 text-emerald-600 dark:text-emerald-400 hover:text-white font-bold py-2.5 rounded-xl text-xs transition-all border border-emerald-500/20 flex items-center justify-center gap-1.5"
                    >
                      {actionLoadingId === proof.proofId ? (
                        <span className="w-3.5 h-3.5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></span>
                      ) : (
                        '✅ Approve & Safe'
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="bg-red-500/5 border border-red-500/10 p-3 rounded-xl space-y-2.5">
                    <label className="block text-[10px] font-bold uppercase text-red-500">Reason for Rejection</label>
                    <textarea
                      rows="2"
                      required
                      placeholder="e.g., Odometer reading photo is blurry."
                      className="w-full text-xs p-2 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-black dark:text-white outline-none"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                    />
                    <div className="flex justify-end gap-2 text-[11px]">
                      <button onClick={() => { setRejectingProofId(null); setRejectionReason(''); }} className="px-3 py-1.5 text-gray-400">Cancel</button>
                      <button
                        disabled={actionLoadingId !== null}
                        onClick={() => handleVerify(proof.assignmentId, proof.proofId, 'rejected')}
                        className="px-4 py-1.5 bg-red-500 text-white font-bold rounded-lg flex items-center gap-1"
                      >
                        {actionLoadingId === proof.proofId && <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>}
                        Confirm Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CompanyReviewPanel;
