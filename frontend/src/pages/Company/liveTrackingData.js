export const CAMPAIGN_HUBS = [
  {
    id: "mi-road",
    name: "MI Road Central Hub",
    city: "Jaipur",
    lat: 26.9124,
    lng: 75.7873,
  },
  {
    id: "malviya-nagar",
    name: "Malviya Nagar Corridor",
    city: "Jaipur",
    lat: 26.8549,
    lng: 75.8243,
  },
  {
    id: "vaishali-nagar",
    name: "Vaishali Transit Zone",
    city: "Jaipur",
    lat: 26.9116,
    lng: 75.7418,
  },
];

export const DEFAULT_GEOFENCE_RADIUS_KM = 5;

const EARTH_RADIUS_KM = 6371;

const toRadians = (deg) => (deg * Math.PI) / 180;

/**
 * Computes great-circle distance in kilometers between two coordinates.
 */
export function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Generates an offset lat/lng from a center point using distance (km) and bearing (radians).
 */
function offsetCoordinates(centerLat, centerLng, distanceKm, bearingRad) {
  const latDelta = (distanceKm * Math.cos(bearingRad)) / 111.32;
  const lngDelta =
    (distanceKm * Math.sin(bearingRad)) /
    (111.32 * Math.cos(toRadians(centerLat)));
  return {
    lat: Number((centerLat + latDelta).toFixed(6)),
    lng: Number((centerLng + lngDelta).toFixed(6)),
  };
}

const DRIVER_SEEDS = [
  {
    id: "drv-101",
    name: "Rajesh Sharma",
    vehicleCategory: "Cab",
    registrationNumber: "RJ14 TA 4821",
    trackingStatus: "Moving",
    distanceKm: 1.4,
    angleDeg: 25,
    bearingDeg: 70,
    speedKmh: 36,
  },
  {
    id: "drv-102",
    name: "Vikram Rathore",
    vehicleCategory: "Auto",
    registrationNumber: "RJ14 PA 9104",
    trackingStatus: "Moving",
    distanceKm: 2.3,
    angleDeg: 95,
    bearingDeg: 140,
    speedKmh: 28,
  },
  {
    id: "drv-103",
    name: "Suresh Verma",
    vehicleCategory: "Bus",
    registrationNumber: "RJ14 PB 2219",
    trackingStatus: "Active",
    distanceKm: 3.1,
    angleDeg: 165,
    bearingDeg: 210,
    speedKmh: 32,
  },
  {
    id: "drv-104",
    name: "Mahesh Yadav",
    vehicleCategory: "Cab",
    registrationNumber: "RJ14 TC 7730",
    trackingStatus: "Moving",
    distanceKm: 4.5,
    angleDeg: 45,
    bearingDeg: 40, // Moves outward across the 5 km boundary
    speedKmh: 42,
  },
  {
    id: "drv-105",
    name: "Anil Kumawat",
    vehicleCategory: "Truck",
    registrationNumber: "RJ14 GA 5542",
    trackingStatus: "Active",
    distanceKm: 2.8,
    angleDeg: 230,
    bearingDeg: 280,
    speedKmh: 26,
  },
  {
    id: "drv-106",
    name: "Deepak Meena",
    vehicleCategory: "Cab",
    registrationNumber: "RJ14 TD 1189",
    trackingStatus: "Moving",
    distanceKm: 4.65,
    angleDeg: 310,
    bearingDeg: 315, // Crosses the 5 km boundary outward
    speedKmh: 44,
  },
  {
    id: "drv-107",
    name: "Pankaj Jangid",
    vehicleCategory: "Auto",
    registrationNumber: "RJ14 PC 6340",
    trackingStatus: "Idle",
    distanceKm: 1.9,
    angleDeg: 275,
    bearingDeg: 0,
    speedKmh: 0,
  },
  {
    id: "drv-108",
    name: "Karan Singh",
    vehicleCategory: "Cab",
    registrationNumber: "RJ14 TB 3905",
    trackingStatus: "Moving",
    distanceKm: 3.7,
    angleDeg: 130,
    bearingDeg: 95,
    speedKmh: 38,
  },
  {
    id: "drv-109",
    name: "Nitin Agarwal",
    vehicleCategory: "Bus",
    registrationNumber: "RJ14 PE 8021",
    trackingStatus: "Active",
    distanceKm: 0.9,
    angleDeg: 350,
    bearingDeg: 15,
    speedKmh: 24,
  },
  {
    id: "drv-110",
    name: "Harish Choudhary",
    vehicleCategory: "Auto",
    registrationNumber: "RJ14 PD 4412",
    trackingStatus: "Moving",
    distanceKm: 4.1,
    angleDeg: 205,
    bearingDeg: 195,
    speedKmh: 34,
  },
  {
    id: "drv-111",
    name: "Manoj Saini",
    vehicleCategory: "Cab",
    registrationNumber: "RJ14 TF 9087",
    trackingStatus: "Moving",
    distanceKm: 5.35,
    angleDeg: 75,
    bearingDeg: 255, // Starts outside and moves inward across the 5 km boundary
    speedKmh: 45,
  },
  {
    id: "drv-112",
    name: "Rameshwar Gurjar",
    vehicleCategory: "Truck",
    registrationNumber: "RJ14 GB 1743",
    trackingStatus: "Active",
    distanceKm: 6.4,
    angleDeg: 155,
    bearingDeg: 335, // Moves inward toward the zone
    speedKmh: 40,
  },
  {
    id: "drv-113",
    name: "Sunil Prajapat",
    vehicleCategory: "Cab",
    registrationNumber: "RJ14 TE 2658",
    trackingStatus: "Moving",
    distanceKm: 5.6,
    angleDeg: 250,
    bearingDeg: 70, // Moves inward across boundary
    speedKmh: 42,
  },
  {
    id: "drv-114",
    name: "Dharmendra Solanki",
    vehicleCategory: "Auto",
    registrationNumber: "RJ14 PF 5190",
    trackingStatus: "Idle",
    distanceKm: 6.9,
    angleDeg: 330,
    bearingDeg: 0,
    speedKmh: 0,
  },
];

/**
 * Creates 14 simulated drivers distributed around the given campaign centre.
 */
export function createSimulatedDrivers(centerLat, centerLng) {
  const baseMs = Date.now();
  return DRIVER_SEEDS.map((seed, index) => {
    const coords = offsetCoordinates(
      centerLat,
      centerLng,
      seed.distanceKm,
      toRadians(seed.angleDeg),
    );
    return {
      id: seed.id,
      name: seed.name,
      vehicleCategory: seed.vehicleCategory,
      registrationNumber: seed.registrationNumber,
      trackingStatus: seed.trackingStatus,
      lat: coords.lat,
      lng: coords.lng,
      bearingRad: toRadians(seed.bearingDeg),
      speedKmh: seed.speedKmh,
      lastUpdated: new Date(baseMs - index * 2000).toISOString(),
    };
  });
}

/**
 * Advances active/moving drivers smoothly by one simulation step without abrupt jumps.
 */
export function stepSimulatedDrivers(drivers, centerLat, centerLng, radiusKm, stepSeconds = 1) {
  const maxRoamKm = Math.max(radiusKm + 3.2, 7.8);
  const nowIso = new Date().toISOString();

  return drivers.map((driver, idx) => {
    if (driver.trackingStatus === "Idle" || driver.speedKmh <= 0) {
      return driver;
    }

    // Visual demo velocity scaled gently so geofence crossings happen smoothly on screen
    const stepDistanceKm = (driver.speedKmh / 3600) * stepSeconds * 8.5;
    const curveJitter = Math.sin(Date.now() / 4000 + idx) * 0.04;
    let nextBearing = driver.bearingRad + curveJitter;

    const candidate = offsetCoordinates(
      driver.lat,
      driver.lng,
      stepDistanceKm,
      nextBearing,
    );

    const distFromCenter = calculateDistanceKm(
      centerLat,
      centerLng,
      candidate.lat,
      candidate.lng,
    );

    // Turn smoothly back toward campaign hub when reaching the outer roam perimeter
    if (distFromCenter > maxRoamKm) {
      const bearingToHub = Math.atan2(
        centerLng - driver.lng,
        centerLat - driver.lat,
      );
      nextBearing = bearingToHub + ((idx % 2 === 0 ? 1 : -1) * 0.25);
      const redirected = offsetCoordinates(
        driver.lat,
        driver.lng,
        stepDistanceKm,
        nextBearing,
      );
      return {
        ...driver,
        lat: redirected.lat,
        lng: redirected.lng,
        bearingRad: nextBearing,
        lastUpdated: nowIso,
      };
    }

    return {
      ...driver,
      lat: candidate.lat,
      lng: candidate.lng,
      bearingRad: nextBearing,
      lastUpdated: nowIso,
    };
  });
}
