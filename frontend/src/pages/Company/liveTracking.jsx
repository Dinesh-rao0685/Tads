import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import {
  MapPin,
  Car,
  Crosshair,
  Clock,
  Navigation,
  Play,
  Pause,
  RotateCcw,
  Users,
  CheckCircle2,
  AlertCircle,
  SlidersHorizontal,
} from "lucide-react";
import {
  CAMPAIGN_HUBS,
  DEFAULT_GEOFENCE_RADIUS_KM,
  calculateDistanceKm,
  createSimulatedDrivers,
  stepSimulatedDrivers,
} from "./liveTrackingData";

const GEOFENCE_FILTERS = [
  { id: "inside", label: "Inside Zone" },
  { id: "outside", label: "Outside Zone" },
  { id: "all", label: "All Drivers" },
];

const formatLastUpdated = (isoDate, nowMs) => {
  if (!isoDate) return "—";
  const timeMs = new Date(isoDate).getTime();
  const diffSec = Math.max(0, Math.floor((nowMs - timeMs) / 1000));
  const clockStr = new Date(isoDate).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const rel =
    diffSec < 5 ? "Just now" : diffSec < 60 ? `${diffSec}s ago` : `${Math.floor(diffSec / 60)}m ago`;
  return `${clockStr} (${rel})`;
};

const createCampaignCenterIcon = () =>
  L.divIcon({
    className: "transitads-center-marker",
    html: `
      <div style="position:relative;display:flex;align-items:center;justify-content:center;width:36px;height:36px;">
        <div style="width:32px;height:32px;border-radius:9999px;background:#0F172A;border:3px solid #FFFFFF;box-shadow:0 4px 12px rgba(15,23,42,0.35);display:flex;align-items:center;justify-content:center;">
          <div style="width:10px;height:10px;border-radius:9999px;border:2px solid #FFFFFF;background:#14B8A6;"></div>
        </div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
  });

const createDriverIcon = (isInside, trackingStatus, isSelected) => {
  const fillColor = !isInside
    ? "#D97706"
    : trackingStatus === "Idle"
      ? "#475569"
      : "#0F766E";
  const size = isSelected ? 26 : 20;
  const shadow = isSelected
    ? "0 0 0 4px rgba(15,118,110,0.28), 0 4px 10px rgba(15,23,42,0.3)"
    : "0 2px 8px rgba(15,23,42,0.25)";

  return L.divIcon({
    className: "transitads-driver-marker",
    html: `
      <div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;">
        <div style="width:${size}px;height:${size}px;border-radius:9999px;background:${fillColor};border:2.5px solid #FFFFFF;box-shadow:${shadow};display:flex;align-items:center;justify-content:center;transition:width 0.15s ease,height 0.15s ease;">
          <span style="width:6px;height:6px;border-radius:9999px;background:#FFFFFF;"></span>
        </div>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15],
  });
};

// Keeps map viewport synced to geofence bounds or explicit driver selection without hijacking panning
const MapController = ({ center, radiusKm, fitTrigger, focusTarget }) => {
  const map = useMap();

  useEffect(() => {
    const circleBounds = L.latLng(center.lat, center.lng).toBounds(
      Math.max(radiusKm * 2350, 2000),
    );
    if (circleBounds.isValid()) {
      map.fitBounds(circleBounds, { padding: [36, 36], maxZoom: 14 });
    }
  }, [center.lat, center.lng, radiusKm, fitTrigger, map]);

  useEffect(() => {
    if (!focusTarget) return;
    map.flyTo([focusTarget.lat, focusTarget.lng], Math.max(map.getZoom(), 14), {
      duration: 0.6,
    });
  }, [focusTarget, map]);

  return null;
};

// Allows clicking on the map to reposition the campaign centre when enabled
const CenterPlacementHandler = ({ enabled, onSelectPoint }) => {
  useMapEvents({
    click(e) {
      if (!enabled) return;
      onSelectPoint({
        lat: Number(e.latlng.lat.toFixed(5)),
        lng: Number(e.latlng.lng.toFixed(5)),
      });
    },
  });
  return null;
};

const LiveTracking = ({ searchQuery = "" }) => {
  const initialHub = CAMPAIGN_HUBS[0];

  const [selectedHubId, setSelectedHubId] = useState(initialHub.id);
  const [center, setCenter] = useState({
    name: initialHub.name,
    lat: initialHub.lat,
    lng: initialHub.lng,
  });
  const [radiusKm, setRadiusKm] = useState(DEFAULT_GEOFENCE_RADIUS_KM);
  const [drivers, setDrivers] = useState(() =>
    createSimulatedDrivers(initialHub.lat, initialHub.lng),
  );
  const [geofenceFilter, setGeofenceFilter] = useState("inside");
  const [selectedDriverId, setSelectedDriverId] = useState(null);
  const [focusTarget, setFocusTarget] = useState(null);
  const [fitTrigger, setFitTrigger] = useState(0);
  const [isSimulating, setIsSimulating] = useState(true);
  const [placeCenterMode, setPlaceCenterMode] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const centerMarkerIcon = useMemo(() => createCampaignCenterIcon(), []);

  // Periodic driver simulation loop with automatic cleanup on unmount
  useEffect(() => {
    if (!isSimulating) return undefined;

    const timerId = setInterval(() => {
      setDrivers((prev) =>
        stepSimulatedDrivers(prev, center.lat, center.lng, radiusKm, 0.65),
      );
      setNowMs(Date.now());
    }, 650);

    return () => clearInterval(timerId);
  }, [isSimulating, center.lat, center.lng, radiusKm]);

  // Enrich each driver with live distance & geofence eligibility against the active centre/radius
  const driversWithGeofence = useMemo(() => {
    return drivers.map((driver) => {
      const distanceKm = calculateDistanceKm(
        center.lat,
        center.lng,
        driver.lat,
        driver.lng,
      );
      const isInside = distanceKm <= radiusKm;
      return {
        ...driver,
        distanceKm,
        isInside,
        geofenceStatus: isInside ? "Inside" : "Outside",
      };
    });
  }, [drivers, center.lat, center.lng, radiusKm]);

  const counts = useMemo(() => {
    const inside = driversWithGeofence.filter((d) => d.isInside).length;
    const total = driversWithGeofence.length;
    return {
      total,
      inside,
      outside: total - inside,
    };
  }, [driversWithGeofence]);

  const filteredDrivers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return driversWithGeofence
      .filter((driver) => {
        if (geofenceFilter === "inside" && !driver.isInside) return false;
        if (geofenceFilter === "outside" && driver.isInside) return false;
        if (!q) return true;
        return (
          driver.name.toLowerCase().includes(q) ||
          driver.vehicleCategory.toLowerCase().includes(q) ||
          driver.registrationNumber.toLowerCase().includes(q) ||
          driver.trackingStatus.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [driversWithGeofence, geofenceFilter, searchQuery]);

  const selectedDriver = useMemo(
    () => driversWithGeofence.find((d) => d.id === selectedDriverId) || null,
    [driversWithGeofence, selectedDriverId],
  );

  const handleHubChange = useCallback((hubId) => {
    const hub = CAMPAIGN_HUBS.find((h) => h.id === hubId);
    if (!hub) return;
    setSelectedHubId(hub.id);
    setCenter({ name: hub.name, lat: hub.lat, lng: hub.lng });
    setDrivers(createSimulatedDrivers(hub.lat, hub.lng));
    setSelectedDriverId(null);
    setFocusTarget(null);
    setPlaceCenterMode(false);
    setNowMs(Date.now());
  }, []);

  const handleCustomCenterPoint = useCallback((coords) => {
    setSelectedHubId("custom");
    setCenter({
      name: "Custom Campaign Centre",
      lat: coords.lat,
      lng: coords.lng,
    });
    setPlaceCenterMode(false);
    setNowMs(Date.now());
  }, []);

  const handleResetSimulation = useCallback(() => {
    const hub = CAMPAIGN_HUBS.find((h) => h.id === selectedHubId) || CAMPAIGN_HUBS[0];
    setCenter({ name: hub.name, lat: hub.lat, lng: hub.lng });
    setRadiusKm(DEFAULT_GEOFENCE_RADIUS_KM);
    setDrivers(createSimulatedDrivers(hub.lat, hub.lng));
    setSelectedDriverId(null);
    setFocusTarget(null);
    setGeofenceFilter("inside");
    setPlaceCenterMode(false);
    setFitTrigger((n) => n + 1);
    setNowMs(Date.now());
  }, [selectedHubId]);

  const handleSelectDriver = useCallback((driver) => {
    setSelectedDriverId(driver.id);
    setFocusTarget({ lat: driver.lat, lng: driver.lng, key: Date.now() });
  }, []);

  return (
    <div className="w-full min-w-0 space-y-5 relative z-10">
      {/* Header & Simulation Summary Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Live Driver Tracking &amp; Geofencing
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Monitor simulated fleet movement and automatic campaign zone eligibility around {center.name}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsSimulating((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
              isSimulating
                ? "bg-teal-700 hover:bg-teal-800 text-white border-teal-700"
                : "bg-white hover:bg-slate-50 text-slate-800 border-slate-200"
            }`}
          >
            {isSimulating ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause Simulation</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Resume Simulation</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleResetSimulation}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs sm:text-sm font-semibold transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Live Geofence KPI Counts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Drivers
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{counts.total}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Inside Geofence ({radiusKm} km)
            </p>
            <p className="text-2xl font-bold text-teal-700 mt-1">{counts.inside}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Outside Geofence
            </p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{counts.outside}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Split View: Map + Controls (Left) | Driver Fleet & Filters (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* LEFT COLUMN: Geofence Controls, OpenStreetMap, Legend & Selected Driver Info */}
        <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 shadow-sm flex flex-col gap-3.5 min-w-0">
          {/* Geofence & Map Controls */}
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-teal-700 shrink-0" />
                <label
                  htmlFor="campaign-hub-select"
                  className="text-xs font-semibold text-slate-700"
                >
                  Centre:
                </label>
                <select
                  id="campaign-hub-select"
                  value={selectedHubId}
                  onChange={(e) => handleHubChange(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-800 outline-none focus:border-teal-600"
                >
                  {CAMPAIGN_HUBS.map((hub) => (
                    <option key={hub.id} value={hub.id}>
                      {hub.name}
                    </option>
                  ))}
                  {selectedHubId === "custom" && (
                    <option value="custom">Custom Map Point</option>
                  )}
                </select>
              </div>

              <div className="flex items-center gap-2.5">
                <label
                  htmlFor="geofence-radius-range"
                  className="text-xs font-semibold text-slate-700 whitespace-nowrap"
                >
                  Radius: <span className="text-teal-700">{radiusKm} km</span>
                </label>
                <input
                  id="geofence-radius-range"
                  type="range"
                  min={2}
                  max={10}
                  step={0.5}
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  className="w-24 sm:w-28 accent-teal-700 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaceCenterMode((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  placeCenterMode
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white hover:bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{placeCenterMode ? "Click Map Now..." : "Set Centre on Map"}</span>
              </button>

              <button
                type="button"
                onClick={() => setFitTrigger((n) => n + 1)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-800 border border-slate-200 text-xs font-semibold transition-colors"
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>Fit Geofence</span>
              </button>
            </div>
          </div>

          {/* Interactive OpenStreetMap Container */}
          <div
            className={`relative w-full h-[350px] sm:h-[430px] lg:h-[490px] rounded-xl overflow-hidden border border-slate-200 z-0 bg-slate-100 ${
              placeCenterMode ? "cursor-crosshair" : ""
            }`}
          >
            <MapContainer
              center={[center.lat, center.lng]}
              zoom={12}
              className="w-full h-full"
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />

              <MapController
                center={center}
                radiusKm={radiusKm}
                fitTrigger={fitTrigger}
                focusTarget={focusTarget}
              />

              <CenterPlacementHandler
                enabled={placeCenterMode}
                onSelectPoint={handleCustomCenterPoint}
              />

              {/* Circular Geofence Safe-Zone */}
              <Circle
                center={[center.lat, center.lng]}
                radius={radiusKm * 1000}
                pathOptions={{
                  color: "#0F766E",
                  fillColor: "#14B8A6",
                  fillOpacity: 0.12,
                  weight: 2,
                  dashArray: "6 6",
                }}
              />

              {/* Distinct Campaign Centre Marker */}
              <Marker position={[center.lat, center.lng]} icon={centerMarkerIcon}>
                <Popup>
                  <div className="min-w-[180px] space-y-1 text-slate-800">
                    <p className="text-xs font-bold uppercase tracking-wide text-teal-700">
                      Campaign Centre
                    </p>
                    <p className="text-sm font-bold text-slate-900">{center.name}</p>
                    <p className="text-xs text-slate-600">
                      Geofence Radius: {radiusKm} km
                    </p>
                    <p className="text-[11px] font-mono text-slate-500">
                      {center.lat.toFixed(4)}, {center.lng.toFixed(4)}
                    </p>
                  </div>
                </Popup>
              </Marker>

              {/* Filtered Simulated Driver Markers */}
              {filteredDrivers.map((driver) => {
                const isSelected = selectedDriverId === driver.id;
                return (
                  <Marker
                    key={driver.id}
                    position={[driver.lat, driver.lng]}
                    icon={createDriverIcon(
                      driver.isInside,
                      driver.trackingStatus,
                      isSelected,
                    )}
                    eventHandlers={{
                      click: () => handleSelectDriver(driver),
                    }}
                  >
                    <Popup>
                      <div className="min-w-[215px] space-y-1.5 text-slate-800">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-bold text-sm text-slate-900">
                            {driver.name}
                          </p>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                              driver.isInside
                                ? "bg-teal-50 text-teal-800"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {driver.geofenceStatus}
                          </span>
                        </div>

                        <div className="text-xs text-slate-600 space-y-0.5">
                          <p>
                            <span className="font-medium text-slate-700">Vehicle:</span>{" "}
                            {driver.vehicleCategory} &bull;{" "}
                            <span className="font-mono font-semibold">
                              {driver.registrationNumber}
                            </span>
                          </p>
                          <p>
                            <span className="font-medium text-slate-700">Distance:</span>{" "}
                            {driver.distanceKm.toFixed(2)} km from centre
                          </p>
                          <p>
                            <span className="font-medium text-slate-700">Status:</span>{" "}
                            {driver.trackingStatus}
                          </p>
                        </div>

                        <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                          Updated: {formatLastUpdated(driver.lastUpdated, nowMs)}
                        </p>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>

          {/* Clear Map Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="inline-flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-slate-900 border-2 border-teal-400 inline-block" />
                <span className="font-medium text-slate-700">Campaign Centre</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-teal-700 inline-block" />
                <span>Inside Zone (Eligible)</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-600 inline-block" />
                <span>Outside Zone</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-slate-600 inline-block" />
                <span>Idle Inside</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-dashed border-teal-700 bg-teal-500/15 inline-block" />
                <span>{radiusKm} km Geofence</span>
              </span>
            </div>

            <span className="text-[11px] text-slate-500">
              Coordinates: {center.lat.toFixed(4)}, {center.lng.toFixed(4)}
            </span>
          </div>

          {/* Selected Driver Details Panel */}
          {selectedDriver && (
            <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm sm:text-base font-bold text-slate-900">
                    {selectedDriver.name}
                  </p>
                  <span className="text-xs font-mono font-semibold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {selectedDriver.registrationNumber}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      selectedDriver.isInside
                        ? "bg-teal-50 text-teal-800 border border-teal-200"
                        : "bg-amber-50 text-amber-800 border border-amber-200"
                    }`}
                  >
                    {selectedDriver.isInside ? "Inside Geofence" : "Outside Geofence"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-600">
                  <span>
                    Category:{" "}
                    <strong className="font-semibold text-slate-800">
                      {selectedDriver.vehicleCategory}
                    </strong>
                  </span>
                  <span>
                    Distance:{" "}
                    <strong className="font-semibold text-slate-800">
                      {selectedDriver.distanceKm.toFixed(2)} km
                    </strong>
                  </span>
                  <span>
                    Tracking:{" "}
                    <strong className="font-semibold text-slate-800">
                      {selectedDriver.trackingStatus}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-500 flex items-center gap-1.5 shrink-0">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{formatLastUpdated(selectedDriver.lastUpdated, nowMs)}</span>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Geofence Filter Tabs & Live Driver List */}
        <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-4 min-w-0">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Simulated Fleet ({filteredDrivers.length})
              </h3>
              <span className="text-xs font-medium text-slate-500">
                Click to inspect
              </span>
            </div>

            <div className="grid grid-cols-3 bg-slate-100 p-1 rounded-xl gap-1">
              {GEOFENCE_FILTERS.map((tab) => {
                const badgeCount =
                  tab.id === "inside"
                    ? counts.inside
                    : tab.id === "outside"
                      ? counts.outside
                      : counts.total;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGeofenceFilter(tab.id)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors truncate ${
                      geofenceFilter === tab.id
                        ? "bg-white text-teal-800 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {tab.label} ({badgeCount})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar space-y-2.5 lg:max-h-[540px]">
            {filteredDrivers.length === 0 ? (
              <div className="py-12 px-4 text-center border border-dashed border-slate-200 rounded-xl space-y-2">
                <MapPin className="w-6 h-6 text-slate-400 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">
                  No drivers in this filter
                </p>
                <p className="text-xs text-slate-500">
                  Try switching the geofence filter or adjusting the radius.
                </p>
              </div>
            ) : (
              filteredDrivers.map((driver) => {
                const isSelected = selectedDriverId === driver.id;
                return (
                  <button
                    key={driver.id}
                    type="button"
                    onClick={() => handleSelectDriver(driver)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors space-y-2 ${
                      isSelected
                        ? "bg-teal-50/70 border-teal-600 ring-1 ring-teal-600/20"
                        : "bg-slate-50/60 hover:bg-white border-slate-200/80 hover:border-teal-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {driver.name}
                        </p>
                        <p className="text-xs font-mono text-slate-600 mt-0.5">
                          {driver.registrationNumber}
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                          driver.isInside
                            ? "bg-teal-50 text-teal-800 border border-teal-200/70"
                            : "bg-amber-50 text-amber-800 border border-amber-200/70"
                        }`}
                      >
                        {driver.geofenceStatus}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs text-slate-600 pt-1.5 border-t border-slate-200/60">
                      <span className="inline-flex items-center gap-1.5">
                        <Car className="w-3.5 h-3.5 text-slate-500" />
                        <span>{driver.vehicleCategory}</span>
                        <span className="text-slate-300">&bull;</span>
                        <span>{driver.trackingStatus}</span>
                      </span>

                      <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                        <Navigation className="w-3 h-3 text-teal-700" />
                        <span>{driver.distanceKm.toFixed(2)} km</span>
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveTracking;
