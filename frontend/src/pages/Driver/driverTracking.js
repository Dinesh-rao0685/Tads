import { useEffect } from "react";

export const useDriverTracking = (driverId, socket) => {
  useEffect(() => {
    if (!driverId || !socket) return;

    const joinRoom = () => {
      socket.emit("join_driver_room", String(driverId));
    };

    if (socket.connected) {
      joinRoom();
    }
    socket.on("connect", joinRoom);

    if (!navigator.geolocation) {
      return () => {
        socket.off("connect", joinRoom);
      };
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        if (socket.connected) {
          socket.emit("update_driver_location", {
            driverId: String(driverId),
            lat: latitude,
            lng: longitude,
          });
        }
      },
      (err) => console.error("Tracking Error:", err),
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 },
    );

    return () => {
      socket.off("connect", joinRoom);
      navigator.geolocation.clearWatch(watchId);
    };
  }, [driverId, socket]);
};
