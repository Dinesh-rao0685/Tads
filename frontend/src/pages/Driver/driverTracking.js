import { useEffect } from 'react';
import { io } from "socket.io-client";

const socket = io("https://transitads.onrender.com", {
  auth: { token: localStorage.getItem("token") }
});

export const useDriverTracking = (driverId) => {
  useEffect(() => {
    if (!driverId) return;

    // 1. जॉइन रूम (सर्वर साइड पर 'join_driver_room' हैंडल होना चाहिए)
    socket.emit("join_driver_room", String(driverId));

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        
        // 2. डेटा भेजें
        socket.emit("update_driver_location", {
          driverId: String(driverId), // सुनिश्चित करें यह स्ट्रिंग है
          lat: latitude,
          lng: longitude
        });
      },
      (err) => console.error("Tracking Error:", err),
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [driverId]);
};
