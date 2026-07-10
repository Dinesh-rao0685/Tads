import React, { useState } from "react";
import PosterGenerator from "./posterGenerator";
import axios from "axios";

const CampaignPage = () => {
  const [selectedPosterUrl, setSelectedPosterUrl] = useState("");

  // 🟢 यह फ़ंक्शन तब चलेगा जब यूजर 'Apply as Active Campaign Banner' पर क्लिक करेगा
  const handlePosterSelect = async (imageUrl) => {
    setSelectedPosterUrl(imageUrl);
    
    // try {
    //   // (ऑप्शनल) डेटाबेस में एक्टिव बैनर अपडेट करने के लिए API कॉल
    //   await axios.put("http://localhost:3000/auth/company/update-banner", 
    //     { bannerUrl: imageUrl },
    //     { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
    //   );
    // } catch (error) {
    //   console.error("Error updating banner in DB:", error);
    // }
  };

  return (
    <div className="min-h-screen  ">
      {/* पोस्टर जनरेटर को रेंडर किया */}
      <PosterGenerator onPosterSelect={handlePosterSelect} />
      
      {/* एक्टिव पोस्टर का प्रिव्यू
      {selectedPosterUrl && (
        <div className="mt-6 max-w-2xl mx-auto p-4 bg-white dark:bg-zinc-950 border rounded-xl">
          <p className="text-sm font-bold text-gray-700 dark:text-zinc-300 mb-2">Live Campaign Banner:</p>
          <img src={selectedPosterUrl} alt="Live" className="w-full rounded-lg h-64 object-cover" />
        </div>
      )} */}
    </div>
  );
};

export default CampaignPage;