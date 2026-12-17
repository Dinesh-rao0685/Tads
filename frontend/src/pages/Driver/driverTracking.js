import { useEffect } from "react";

export const useDriverTracking = (driverId, socket) => {
  useEffect(() => {
    if (!driverId || !socket) return;

    const emitPosition = (position) => {
      if (!position?.coords || !socket.connected) return;
      const { latitude, longitude, accuracy, speed, heading } = position.coords;
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

      socket.emit("update_driver_location", {
        driverId: String(driverId),
        lat: latitude,
        lng: longitude,
        accuracy: Number.isFinite(accuracy) ? Math.round(accuracy) : null,
        speed: Number.isFinite(speed) ? Number(speed.toFixed(1)) : null,
        heading: Number.isFinite(heading) ? Math.round(heading) : null,
        updatedAt: new Date().toISOString(),
      });
    };

    const sendCurrentFix = () => {
      if (!navigator.geolocation) return;
      navigator.geolocation.getCurrentPosition(
        emitPosition,
        (err) => console.error("Initial tracking error:", err?.message),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 },
      );
    };

    const joinRoomAndSync = () => {
      socket.emit("join_driver_room", String(driverId));
      sendCurrentFix();
    };

    if (socket.connected) {
      joinRoomAndSync();
    }
    socket.on("connect", joinRoomAndSync);
    socket.on("ping_driver_location", sendCurrentFix);

    if (!navigator.geolocation) {
      return () => {
        socket.off("connect", joinRoomAndSync);
        socket.off("ping_driver_location", sendCurrentFix);
      };
    }

    const watchId = navigator.geolocation.watchPosition(
      emitPosition,
      (err) => console.error("Tracking watch error:", err?.message),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 },
    );

    return () => {
      socket.off("connect", joinRoomAndSync);
      socket.off("ping_driver_location", sendCurrentFix);
      navigator.geolocation.clearWatch(watchId);
    };
  }, [driverId, socket]);
};
