import React, { createContext, useState, useEffect } from "react";
import API from "../api/axios";
import toast from "react-hot-toast";

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // 📊 कैंपेन स्टेट्स
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(false); // कैंपेन के लिए लोडिंग

  // 🛺 NEW: ड्राइवर एप्लीकेशन्स स्टेट्स
  const [applications, setApplications] = useState([]);
  const [appsLoading, setAppsLoading] = useState(false); // एप्लीकेशन्स के लिए अलग लोडिंग
//get all active campaigns
const [AllCampaigns, setAllCampaigns] = useState([])
  const [allCampsLoading, setAllCampsLoading,] = useState(false);
  console.log(AllCampaigns)

  //get driver jobs
const [driverJobs, setdriverJobs] = useState([])
const [driverJobsLoading, setdriverJobsLoading] = useState(false);


  // 🔄 Lazy Initialization (localStorage से ऑथ डेटा)
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser && savedUser !== "undefined" ? JSON.parse(savedUser) : null;
  });
  const [role, setRole] = useState(() => localStorage.getItem("role") || null);
  const [token, setToken] = useState(() => localStorage.getItem("token") || null);
// console.log(user,token,role)
  // 📥 कैंपेन फ़ेच करने का फंक्शन
  const fetchCompanyCampaigns = async () => {
    if (!token || role !== 'company') return;
    try {
      setLoading(true);
      const response = await API.get('/auth/campaign/my-campaigns');
      if (response.data.success) {
        setCampaigns(response.data.campaigns);
      }
    } catch (error) {
      console.error("Fetch Campaigns Error:", error);
      if (error.response?.status !== 401) {
        toast.error(error.response?.data?.message || "Failed to load your live campaigns.");
      }
    } finally {
      setLoading(false);
    }
  };



  //to fetch all active campaigns
  const fetchAllCampaigns = async () => {
    if (!token || role !== 'driver') return;
    try {
      setAllCampsLoading(true);
      const response = await API.get('/auth/campaign/marketplace');
      // console.log(response)
      if (response.data.success) {
        setAllCampaigns(response.data.campaigns);
      }
    } catch (error) {
      console.error("Fetch All Campaigns Error:", error);
      if (error.response?.status !== 401) {
        toast.error(error.response?.data?.message || "Failed to load your all live campaigns.");
      }
    } finally {
      setAllCampsLoading(false);
    }
  };


//function to get driverjobs
  const fetchDriverJobs = async () => {
    if (!token || role !== 'driver') return;
    try {
      setdriverJobsLoading(true);
      const response = await API.get('/auth/assignment/my-jobs');
      if (response.data.success) {
        setdriverJobs(response.data.formattedData);
      }
    } catch (error) {
      console.error("Fetch Campaigns Error:", error);
      if (error.response?.status !== 401) {
        toast.error(error.response?.data?.message || "Failed to load your live campaigns.");
      }
    } finally {
      setdriverJobsLoading(false);
    }
  };


  // 🔄 NEW: ग्लोबल ड्राइवर एप्लीकेशन्स फ़ेच करने का फंक्शन
  const fetchDriverApplications = async () => {
    if (!token || role !== 'company') return;
    try {
      setAppsLoading(true);
      const response = await API.get('/auth/assignment/applications');
      if (response.data.success) {
        setApplications(response.data.applications);
      }
    } catch (error) {
      console.error("Fetch Apps Error:", error);
      if (error.response?.status !== 401) {
        toast.error(error.response?.data?.message || "Failed to fetch driver requests.");
      }
    } finally {
      setAppsLoading(false);
    }
  };

  // 🔄 जब भी टोकन या रोल बदलेगा (जैसे लॉगइन या पेज रिफ्रेश), दोनों डेटा एक साथ फेच हो जाएंगे
  useEffect(() => {
    if (token && role === 'company') {
      fetchCompanyCampaigns();
      fetchDriverApplications();// 👈 एप्लीकेशन भी ग्लोबली ऑटो-फेच होंगी
    }
  }, [token, role]);
  useEffect(() => {
    if (token && role === 'driver') {
      fetchAllCampaigns()
      fetchDriverJobs() // 👈 एप्लीकेशन भी ग्लोबली ऑटो-फेच होंगी
    }
  }, [token, role]);

  // 🔐 सेंट्रलाइज्ड लॉगिन फंक्शन
  const loginUser = (userData, userToken, userRole) => {
    setUser(userData);
    setToken(userToken);
    setRole(userRole);
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", userToken);
    localStorage.setItem("role", userRole);
  };

// 🚪 अपडेटेड लॉगआउट फंक्शन (AppProvider.jsx के अंदर)
const logoutUser = async () => {
  try {
    // 1. बैकएंड से कुकी साफ करवाएं
    await API.post(`/auth/${role}/logout`); 
  } catch (error) {
    console.error("Backend cookie clear failed:", error);
  } finally {
    // 2. फ्रंटएंड की सारी स्टेट्स को ZERO करें
    setUser(null);
    setToken(null);
    setRole(null);
    setCampaigns([]);
    setApplications([]);

    // 3. लोकल स्टोरेज साफ करें
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("role");

    // 4. 🚀 असली जादू: जब सब कुछ साफ हो जाए, तब लॉगिन पेज पर भेजें
    // if (navigate) {
    //   navigate('/login', { replace: true });
    // }
  }
};

  return (
    <AppContext.Provider 
      value={{ 
        user,
        role, 
        token, 
        campaigns,
        setCampaigns, 
        loading, 
        fetchCompanyCampaigns,
        applications,             // 👈 अब यह पूरे ऐप में उपलब्ध है
        setApplications,          // 👈 लिस्ट को मॉडिफाई करने के लिए
        appsLoading,              // 👈 एप्लीकेशन्स का लोडिंग स्पिनर
        fetchDriverApplications,
        fetchAllCampaigns,
        allCampsLoading,
        AllCampaigns,  // 👈 किसी भी पेज से रीफ्रेश करने के लिए
        fetchDriverJobs,
        driverJobsLoading,
        driverJobs,
        loginUser, 
        logoutUser,
        setUser 
      }}
    >
      {children}
    </AppContext.Provider>
  );
};