import React, { useState, useEffect, useContext } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import API from '../../api/axios';
import { AppContext } from '../../context/appContext';

// Leaflet Icon Fix
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconSize: [25, 41], iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

const LiveTracking = () => {
  const { socket } = useContext(AppContext);
  const [vehicles, setVehicles] = useState([]);

  useEffect(() => {
    const loadDrivers = async () => {
      try {
        const res = await API.get('/auth/driver/approved-drivers');
        const formattedData = res.data.map((item) => ({
          id: item.driverId?._id || item.driverId,
          driver: item.driverId?.name || 'Driver',
          lat: 0,
          lng: 0,
          status: 'Idle',
        }));
        setVehicles(formattedData);
      } catch (err) {
        console.error('Failed to load drivers', err);
      }
    };

    loadDrivers();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleLocationUpdate = (data) => {
      setVehicles((prev) =>
        prev.map((v) => {
          const vId = String(v.id).trim();
          const dId = String(data.driverId).trim();
          if (vId === dId) {
            return {
              ...v,
              lat: data.lat,
              lng: data.lng,
              status: 'Moving',
            };
          }
          return v;
        })
      );
    };

    socket.on('driver_location_updated', handleLocationUpdate);
    return () => socket.off('driver_location_updated', handleLocationUpdate);
  }, [socket]);

  return (
    // Changed main wrapper to relative z-10 so it does not spill beneath responsive side draw bars
    <div className="space-y-6 animate-fade-in relative z-10 w-full overflow-hidden p-1">
      
      {/* 🗺️ Real Interactive Map Container Wrapper */}
      {/* Fixed: Added relative z-0 positioning to the leaflet context window explicitly */}
      <div className="w-full h-80 sm:h-96 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-lg relative z-0">
        <MapContainer center={[26.9124, 75.7873]} zoom={13} className="w-full h-full">
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          
          {vehicles.map((v) => (
            (v.lat !== 0 && v.lng !== 0) && (
              <Marker key={v.id} position={[v.lat, v.lng]}>
                <Popup>{v.driver} is here!</Popup>
              </Marker>
            )
          ))}
        </MapContainer>
      </div>

      {/* 📊 Fleet List */}
      <div className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl p-4 sm:p-6 shadow-sm">
        <h4 className="text-sm font-bold uppercase tracking-wider mb-4">Live Active Fleet</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {vehicles.map(vehicle => (
            <div key={vehicle.id} className="p-4 rounded-xl border border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-white/[0.01]">
              <div className="flex justify-between items-center mb-3">
                <h5 className="text-sm font-bold">{vehicle.driver}</h5>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                  vehicle.status === 'Moving' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                }`}>● {vehicle.status}</span>
              </div>
              <div className="text-xs text-gray-500 space-y-1">
                <p>📍 Status: {vehicle.lat !== 0 ? "Active Location" : "Waiting for GPS..."}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LiveTracking;
