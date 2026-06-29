// lib/routes/compare-routes.ts
// The heart of EcoRoute: take an origin and a destination, ask Mapbox for the
// driving, cycling and walking shapes, derive an MRT/bus estimate on top, and
// return every option scored on carbon, cost and time so the UI can rank them.

import { CARBON_FACTORS } from '@/lib/carbon/factors';
import { fetchMapboxRoute } from '@/lib/routes/mapbox';
import type { TransportMode } from '@/lib/types';

export interface RouteOption {
  mode: TransportMode;
  label: string;
  duration_minutes: number;
  distance_km: number;
  cost_sgd: number;
  carbon_kg: number;
  carbon_vs_car: number; // carbon vs Grab Car (negative = a saving)
  steps: string[]; // turn by turn or transfer hints
  mapbox_geometry?: string; // encoded polyline for the map
}

export function calculateCarbonForMode(mode: string, distanceKm: number): number {
  switch (mode) {
    case 'mrt_bus':
      return distanceKm * CARBON_FACTORS.mrt_per_km; // assume mostly MRT
    case 'grab_car':
    case 'grab_taxi':
      return distanceKm * CARBON_FACTORS.grab_car_per_km;
    case 'grab_hitch':
      return distanceKm * CARBON_FACTORS.grab_hitch_per_km;
    case 'cycling':
    case 'walking':
      return 0;
    default:
      return distanceKm * CARBON_FACTORS.grab_car_per_km;
  }
}

export function estimateGrabFare(distanceKm: number, durationMinutes: number): number {
  // Grab SG rough guide: base $3, +$0.55/km, +$0.22/min.
  return Math.max(3, 3 + distanceKm * 0.55 + durationMinutes * 0.22);
}

export function estimateMRTBusFare(distanceKm: number): number {
  // Singapore EZ-Link distance fares run roughly $0.99 up to about $2.37.
  // Linear approximation, clamped to that band.
  const fare = 0.92 + distanceKm * 0.063;
  return Math.min(2.37, Math.max(0.99, fare));
}

// Haversine great circle distance in kilometres.
export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function compareRoutes(
  originCoords: [number, number],
  destCoords: [number, number]
): Promise<RouteOption[]> {
  const [originLng, originLat] = originCoords;
  const [destLng, destLat] = destCoords;
  const straightLineKm = haversineDistance(originLat, originLng, destLat, destLng);

  // Fetch the three Mapbox profiles in parallel.
  const [drivingRoute, cyclingRoute, walkingRoute] = await Promise.all([
    fetchMapboxRoute(originCoords, destCoords, 'driving'),
    fetchMapboxRoute(originCoords, destCoords, 'cycling'),
    fetchMapboxRoute(originCoords, destCoords, 'walking'),
  ]);

  const routes: RouteOption[] = [];

  // Public transport. We do not have a live transit router, so approximate the
  // network distance off the driving route (or the straight line as a fallback)
  // and add a flat allowance for walking to stations and transfers.
  const drivingKm = drivingRoute ? drivingRoute.distance / 1000 : straightLineKm * 1.25;
  const transitDistKm = drivingKm * 1.15;
  const transitDuration = Math.round(transitDistKm * 4 + 8); // ~4 min/km + transfers
  routes.push({
    mode: 'mrt_bus',
    label: 'MRT & Bus',
    duration_minutes: transitDuration,
    distance_km: transitDistKm,
    cost_sgd: estimateMRTBusFare(transitDistKm),
    carbon_kg: calculateCarbonForMode('mrt_bus', transitDistKm),
    carbon_vs_car:
      calculateCarbonForMode('mrt_bus', transitDistKm) -
      calculateCarbonForMode('grab_car', transitDistKm),
    steps: ['Check MyTransport.SG or your maps app for the exact route'],
  });

  // Grab Car, the carbon baseline everything else is compared against.
  if (drivingRoute) {
    const distKm = drivingRoute.distance / 1000;
    const mins = Math.round(drivingRoute.duration / 60);
    routes.push({
      mode: 'grab_car',
      label: 'Grab Car',
      duration_minutes: mins,
      distance_km: distKm,
      cost_sgd: estimateGrabFare(distKm, mins),
      carbon_kg: calculateCarbonForMode('grab_car', distKm),
      carbon_vs_car: 0,
      steps: [],
      mapbox_geometry: drivingRoute.geometry,
    });
  }

  // Cycling.
  if (cyclingRoute) {
    const distKm = cyclingRoute.distance / 1000;
    routes.push({
      mode: 'cycling',
      label: 'Cycling',
      duration_minutes: Math.round(cyclingRoute.duration / 60),
      distance_km: distKm,
      cost_sgd: 0,
      carbon_kg: 0,
      carbon_vs_car: -calculateCarbonForMode('grab_car', distKm),
      steps: ['Use the Park Connector Network (PCN) where you can'],
      mapbox_geometry: cyclingRoute.geometry,
    });
  }

  // Walking, only worth showing under 30 minutes.
  if (walkingRoute && walkingRoute.duration / 60 <= 30) {
    const distKm = walkingRoute.distance / 1000;
    routes.push({
      mode: 'walking',
      label: 'Walk',
      duration_minutes: Math.round(walkingRoute.duration / 60),
      distance_km: distKm,
      cost_sgd: 0,
      carbon_kg: 0,
      carbon_vs_car: -calculateCarbonForMode('grab_car', distKm),
      steps: [],
      mapbox_geometry: walkingRoute.geometry,
    });
  }

  return routes.sort((a, b) => a.carbon_kg - b.carbon_kg); // default sort: eco
}

// Badge helpers, derived from the full set so a route can earn several.
export type Badge = 'GREENEST' | 'FASTEST' | 'CHEAPEST' | 'FREE';

export function badgesFor(route: RouteOption, all: RouteOption[]): Badge[] {
  const badges: Badge[] = [];
  const minCarbon = Math.min(...all.map((r) => r.carbon_kg));
  const minTime = Math.min(...all.map((r) => r.duration_minutes));
  const minCost = Math.min(...all.map((r) => r.cost_sgd));

  if (route.carbon_kg === minCarbon) badges.push('GREENEST');
  if (route.duration_minutes === minTime) badges.push('FASTEST');
  if (route.cost_sgd === minCost) badges.push('CHEAPEST');
  if (route.cost_sgd <= 0) badges.push('FREE');
  return badges;
}

export function sortRoutes(routes: RouteOption[], key: 'eco' | 'fastest' | 'cheapest'): RouteOption[] {
  const copy = [...routes];
  switch (key) {
    case 'fastest':
      return copy.sort((a, b) => a.duration_minutes - b.duration_minutes);
    case 'cheapest':
      return copy.sort((a, b) => a.cost_sgd - b.cost_sgd);
    case 'eco':
    default:
      return copy.sort((a, b) => a.carbon_kg - b.carbon_kg);
  }
}
