import { useEffect } from 'react';
import { io } from "socket.io-client";

// सॉकेट कनेक्शन सेटअप (यह एक ही बार बनेगा)
const socket = io("http://localhost:3000", {
  auth: { token: localStorage.getItem("token") } 
});

export const useDriverTracking = (driverId) => {
  useEffect(() => {
    if (!driverId) return alert("location not found");

    // ड्राइवर को उसके रूम में जोड़ें
    socket.emit("join_driver_room", driverId);

    // लोकेशन ट्रैक करना शुरू करें
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        
        // सर्वर को लोकेशन अपडेट भेजें
        socket.emit("update_driver_location", {
          driverId,
          lat: latitude,
          lng: longitude
        });
      },
      (err) => console.error("Tracking Error:", err),
      { 
        enableHighAccuracy: true, 
        timeout: 5000, 
        maximumAge: 0 
      }
    );

    // कंपोनेंट बंद होने पर ट्रैकिंग बंद करें
    return () => navigator.geolocation.clearWatch(watchId);
  }, [driverId]);
};