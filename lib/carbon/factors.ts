// lib/carbon/factors.ts
// Transport carbon factors for Singapore, kept in sync with CarbonTab.
// Last updated: January 2025. Sources noted per value, review annually.

export const CARBON_FACTORS = {
  // ─── TRANSPORT ───
  // Source: LTA & MOT Singapore transport emissions data.
  // Units: kg CO2e per passenger-km.
  grab_car_per_km: 0.142, // private car, typical SG fleet mix
  grab_taxi_per_km: 0.142, // similar to a private car
  grab_hitch_per_km: 0.071, // carpooling, split emissions
  mrt_per_km: 0.022, // SG MRT, mostly electric
  bus_per_km: 0.089, // SG public bus fleet
  grab_electric_per_km: 0.058, // EV, using the SG grid factor
} as const;

// Baseline we compare savings against: a private car trip (Grab Car).
export const CAR_BASELINE_PER_KM = CARBON_FACTORS.grab_car_per_km;
