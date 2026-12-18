import React, { createContext, useState, useEffect, useCallback, useRef } from "react";
import API from "../api/axios";
import { createAuthSocket } from "../api/socket";
import toast from "react-hot-toast";

import {
  clearStoredAuth,
  getStoredRole,
  getStoredToken,
  getStoredUser,
  saveStoredAuth,
} from "../utils/authStorage";
import {
  getStoredNotificationSoundEnabled,
  playNotificationSound,
  setStoredNotificationSoundEnabled,
} from "../utils/notificationSound";

// eslint-disable-next-line react-refresh/only-export-components
export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Campaign & Application States
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(false);

  const [applications, setApplications] = useState([]);
  const [appsLoading, setAppsLoading] = useState(false);

  const [AllCampaigns, setAllCampaigns] = useState([]);
  const [allCampsLoading, setAllCampsLoading] = useState(false);

  const [driverJobs, setdriverJobs] = useState([]);
  const [driverJobsLoading, setdriverJobsLoading] = useState(false);

  const [topCompanies, setTopCompanies] = useState([]);
  const [topCompaniesLoading, setTopCompaniesLoading] = useState(false);

  // Real-time Socket & Live Notifications
  const [socket, setSocket] = useState(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationSoundEnabled, setNotificationSoundEnabledState] = useState(
    () => getStoredNotificationSoundEnabled(),
  );
  const notificationSoundEnabledRef = useRef(notificationSoundEnabled);

  // Auth States
  const [user, setUser] = useState(() => getStoredUser());
  const [role, setRole] = useState(() => getStoredRole());
  const [token, setToken] = useState(() => getStoredToken());

  const setNotificationSoundEnabled = useCallback((nextValue) => {
    const resolved =
      typeof nextValue === "function"
        ? nextValue(notificationSoundEnabledRef.current)
        : Boolean(nextValue);

    notificationSoundEnabledRef.current = resolved;
    setStoredNotificationSoundEnabled(resolved);
    setNotificationSoundEnabledState(resolved);

    if (resolved) {
      playNotificationSound({ force: true, bypassCooldown: true });
    }
  }, []);

  const toggleNotificationSound = useCallback(() => {
    setNotificationSoundEnabled((prev) => !prev);
  }, [setNotificationSoundEnabled]);

  const pushNotification = useCallback((item) => {
    if (notificationSoundEnabledRef.current) {
      playNotificationSound();
    }
    setNotifications((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        read: false,
        createdAt: new Date().toISOString(),
        ...item,
      },
      ...prev,
    ].slice(0, 25));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const fetchCompanyCampaigns = useCallback(async (silent = false) => {
    if (!token || role !== "company") return;
    try {
      if (!silent) setLoading(true);
      const response = await API.get("/auth/campaign/my-campaigns");
      if (response.data.success) {
        setCampaigns(response.data.campaigns);
      }
    } catch (error) {
      console.error("Fetch Campaigns Error:", error);
      if (!silent && error.response?.status !== 401) {
        toast.error(
          error.response?.data?.message || "Failed to load your live campaigns.",
        );
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [token, role]);

  const fetchAllCampaigns = useCallback(async (silent = false) => {
    if (!token || role !== "driver") return;
    try {
      if (!silent) setAllCampsLoading(true);
      const response = await API.get("/auth/campaign/marketplace");
      if (response.data.success) {
        setAllCampaigns(response.data.campaigns);
      }
    } catch (error) {
      console.error("Fetch All Campaigns Error:", error);
      if (!silent && error.response?.status !== 401) {
        toast.error(
          error.response?.data?.message || "Failed to load all live campaigns.",
        );
      }
    } finally {
      if (!silent) setAllCampsLoading(false);
    }
  }, [token, role]);

  const fetchDriverJobs = useCallback(async (silent = false) => {
    if (!token || role !== "driver") return;
    try {
      if (!silent) setdriverJobsLoading(true);
      const response = await API.get("/auth/assignment/my-jobs");
      if (response.data.success) {
        setdriverJobs(response.data.formattedData);
      }
    } catch (error) {
      console.error("Fetch Driver Jobs Error:", error);
      if (!silent && error.response?.status !== 401) {
        toast.error(
          error.response?.data?.message || "Failed to load your live campaigns.",
        );
      }
    } finally {
      if (!silent) setdriverJobsLoading(false);
    }
  }, [token, role]);

  const fetchTopCompanies = useCallback(async (silent = false) => {
    if (!token || role !== "driver") return;
    try {
      if (!silent) setTopCompaniesLoading(true);
      const response = await API.get("/auth/campaign/top-spenders");
      if (response.data.success) {
        setTopCompanies(response.data.topCompanies || []);
      }
    } catch (error) {
      console.error("Fetch Top Companies Error:", error);
      if (!silent && error.response?.status !== 401) {
        toast.error(
          error.response?.data?.message || "Failed to load top spending companies.",
        );
      }
    } finally {
      if (!silent) setTopCompaniesLoading(false);
    }
  }, [token, role]);

  const fetchDriverApplications = useCallback(async (silent = false) => {
    if (!token || role !== "company") return;
    try {
      if (!silent) setAppsLoading(true);
      const response = await API.get("/auth/assignment/applications");
      if (response.data.success) {
        setApplications(response.data.applications);
      }
    } catch (error) {
      console.error("Fetch Apps Error:", error);
      if (!silent && error.response?.status !== 401) {
        toast.error(
          error.response?.data?.message || "Failed to fetch driver requests.",
        );
      }
    } finally {
      if (!silent) setAppsLoading(false);
    }
  }, [token, role]);

  // Keep latest fetchers accessible inside socket listeners without reconnecting
  const fetchersRef = useRef({});
  useEffect(() => {
    fetchersRef.current = {
      fetchCompanyCampaigns,
      fetchDriverApplications,
      fetchAllCampaigns,
      fetchDriverJobs,
      fetchTopCompanies,
    };
  }, [
    fetchCompanyCampaigns,
    fetchDriverApplications,
    fetchAllCampaigns,
    fetchDriverJobs,
    fetchTopCompanies,
  ]);

  // Initial Data Load on Login / Refresh
  useEffect(() => {
    if (token && role === "company") {
      fetchCompanyCampaigns();
      fetchDriverApplications();
    } else if (token && role === "driver") {
      fetchAllCampaigns();
      fetchDriverJobs();
      fetchTopCompanies();
    }
  }, [
    token,
    role,
    fetchCompanyCampaigns,
    fetchDriverApplications,
    fetchAllCampaigns,
    fetchDriverJobs,
    fetchTopCompanies,
  ]);

  // Centralized Authenticated Socket.io Connection & Real-Time Handlers
  useEffect(() => {
    if (!token || !role) {
      setSocket(null);
      setIsSocketConnected(false);
      return;
    }

    const activeSocket = createAuthSocket(token);
    setSocket(activeSocket);

    activeSocket.on("connect", () => {
      setIsSocketConnected(true);
      if (user?._id) {
        if (role === "driver") {
          activeSocket.emit("join_driver_room", String(user._id));
          fetchersRef.current.fetchAllCampaigns?.(true);
          fetchersRef.current.fetchDriverJobs?.(true);
          fetchersRef.current.fetchTopCompanies?.(true);
        } else if (role === "company") {
          activeSocket.emit("join_company_room", String(user._id));
          fetchersRef.current.fetchCompanyCampaigns?.(true);
          fetchersRef.current.fetchDriverApplications?.(true);
        }
      }
    });

    activeSocket.on("disconnect", () => {
      setIsSocketConnected(false);
    });

    activeSocket.on("connect_error", (err) => {
      setIsSocketConnected(false);
      console.error("WebSocket connection error:", err.message);
    });

    if (role === "driver") {
      activeSocket.on("new_campaign_created", ({ campaign }) => {
        if (!campaign) return;
        setAllCampaigns((prev) => {
          const exists = prev.some((c) => c._id === campaign._id);
          return exists ? prev : [campaign, ...prev];
        });
        fetchersRef.current.fetchAllCampaigns?.(true);
        fetchersRef.current.fetchTopCompanies?.(true);
        pushNotification({
          title: "New Campaign Available",
          message: `${campaign.title} (${campaign.vehicleTypeRequired?.toUpperCase() || "Vehicle"} • ₹${Number(campaign.budget || 0).toLocaleString("en-IN")})`,
          targetTab: "campaigns",
          type: "campaign",
        });
        toast.success(`New campaign live: ${campaign.title}`, { duration: 2600 });
      });

      activeSocket.on("application_status_updated", (data) => {
        fetchersRef.current.fetchDriverJobs?.(true);
        fetchersRef.current.fetchAllCampaigns?.(true);
        const isApproved = data?.status === "approved";
        pushNotification({
          title: isApproved ? "Application Approved" : "Application Updated",
          message: `Your application for ${data?.campaignTitle || "campaign"} was ${data?.status}.`,
          targetTab: isApproved ? "proofs" : "vehicle",
          type: "application",
        });
        if (isApproved) {
          toast.success(`Application approved for ${data?.campaignTitle || "campaign"}!`, { duration: 2600 });
        } else {
          toast(`Application ${data?.status} for ${data?.campaignTitle || "campaign"}`, { duration: 2600 });
        }
      });

      activeSocket.on("proof_status_updated", (data) => {
        fetchersRef.current.fetchDriverJobs?.(true);
        const status = data?.verificationStatus || data?.status;
        const isApproved = status === "approved";
        pushNotification({
          title: isApproved ? "Wrap Proof Approved" : "Wrap Proof Rejected",
          message: isApproved
            ? "Your inspection proof was verified."
            : data?.rejectionReason || "Please re-submit clearer wrap & odometer photos.",
          targetTab: "proofs",
          type: "proof",
        });
        if (isApproved) {
          toast.success("Congratulations! Your wrap proof has been approved.", { duration: 2600 });
        } else if (status === "rejected") {
          toast.error("Your proof was rejected. Check the Proofs tab for details.", { duration: 2600 });
        }
      });

      activeSocket.on("driver_jobs_updated", () => {
        fetchersRef.current.fetchDriverJobs?.(true);
      });

      activeSocket.on("wallet_updated", (data) => {
        fetchersRef.current.fetchDriverJobs?.(true);
        if (data?.referenceId) {
          pushNotification({
            title: "Wallet Updated",
            message: `Withdrawal ${data.referenceId} processed. Balance: ₹${Number(data.availableBalance || 0).toLocaleString("en-IN")}`,
            targetTab: "wallet",
            type: "wallet",
          });
        }
      });
    }

    if (role === "company") {
      activeSocket.on("company_campaign_created", ({ campaign }) => {
        if (!campaign) return;
        setCampaigns((prev) => {
          const exists = prev.some((c) => c._id === campaign._id);
          return exists ? prev : [campaign, ...prev];
        });
        fetchersRef.current.fetchCompanyCampaigns?.(true);
      });

      activeSocket.on("new_driver_application", ({ application }) => {
        if (application) {
          setApplications((prev) => {
            const exists = prev.some((a) => a._id === application._id);
            return exists ? prev : [application, ...prev];
          });
        }
        fetchersRef.current.fetchDriverApplications?.(true);
        const driverLabel = application?.driverId?.name || "A driver";
        const campLabel = application?.campaignId?.title || "your campaign";
        pushNotification({
          title: "New Driver Application",
          message: `${driverLabel} applied for ${campLabel}.`,
          targetTab: "requests",
          type: "application",
        });
        toast.success(`New driver request from ${driverLabel}`, { duration: 2600 });
      });

      activeSocket.on("new_proof_submitted", (newProof) => {
        pushNotification({
          title: "New Inspection Proof",
          message: `${newProof?.driverName || "Driver"} submitted proof for ${newProof?.campaignTitle || "campaign"}.`,
          targetTab: "verifying",
          type: "proof",
        });
        toast.success(
          `New proof submitted by ${newProof?.driverName || "Driver"}!`,
          { duration: 2600 },
        );
      });
    }

    return () => {
      activeSocket.disconnect();
    };
  }, [token, role, user?._id, pushNotification]);

  const loginUser = (userData, userToken, userRole) => {
    setUser(userData);
    setToken(userToken);
    setRole(userRole);
    saveStoredAuth(userData, userToken, userRole);
  };

  const logoutUser = async (onCleared) => {
    try {
      await API.post(`/auth/${role}/logout`);
    } catch (error) {
      console.error("Backend cookie clear failed:", error);
    } finally {
      if (socket) {
        socket.disconnect();
      }
      setSocket(null);
      setIsSocketConnected(false);
      setNotifications([]);
      setUser(null);
      setToken(null);
      setRole(null);
      setCampaigns([]);
      setApplications([]);
      setAllCampaigns([]);
      setdriverJobs([]);
      setTopCompanies([]);

      clearStoredAuth();
      if (typeof onCleared === "function") {
        onCleared();
      }
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        user,
        role,
        token,
        socket,
        isSocketConnected,
        notifications,
        unreadCount,
        notificationSoundEnabled,
        setNotificationSoundEnabled,
        toggleNotificationSound,
        playNotificationSound,
        markAllNotificationsRead,
        markNotificationRead,
        clearNotifications,
        campaigns,
        setCampaigns,
        loading,
        fetchCompanyCampaigns,
        applications,
        setApplications,
        appsLoading,
        fetchDriverApplications,
        fetchAllCampaigns,
        allCampsLoading,
        AllCampaigns,
        fetchDriverJobs,
        driverJobsLoading,
        driverJobs,
        fetchTopCompanies,
        topCompaniesLoading,
        topCompanies,
        loginUser,
        logoutUser,
        setUser,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
