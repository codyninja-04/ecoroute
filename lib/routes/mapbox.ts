// Thin wrappers over the Mapbox Geocoding and Directions APIs. These run server
// side only so the token is never sent to the browser as part of a request URL
// the user can scrape from network logs (the public map token is separate).

const DIRECTIONS_BASE = 'https://api.mapbox.com/directions/v5/mapbox';
const GEOCODE_BASE = 'https://api.mapbox.com/geocoding/v5/mapbox.places';

// Bias geocoding and routing to Singapore.
const SG_BBOX = '103.6,1.15,104.1,1.48';
const SG_PROXIMITY = '103.8198,1.3521';

export interface MapboxRoute {
  distance: number; // metres
  duration: number; // seconds
  geometry: string; // encoded polyline6
}

export type MapboxProfile = 'driving' | 'cycling' | 'walking';

export interface GeocodeResult {
  name: string;
  lat: number;
  lng: number;
}

function token(): string {
  const t = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  if (!t) throw new Error('NEXT_PUBLIC_MAPBOX_TOKEN is not set');
  return t;
}

export async function geocodePlace(query: string, limit = 5): Promise<GeocodeResult[]> {
  const url =
    `${GEOCODE_BASE}/${encodeURIComponent(query)}.json` +
    `?access_token=${token()}` +
    `&country=sg&limit=${limit}&proximity=${SG_PROXIMITY}&bbox=${SG_BBOX}`;

  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Geocoding failed (${res.status})`);

  const data = (await res.json()) as {
    features?: { place_name: string; center: [number, number] }[];
  };

  return (data.features ?? []).map((f) => ({
    name: f.place_name.replace(/, Singapore$/, ''),
    lng: f.center[0],
    lat: f.center[1],
  }));
}

export async function fetchMapboxRoute(
  originCoords: [number, number],
  destCoords: [number, number],
  profile: MapboxProfile
): Promise<MapboxRoute | null> {
  const coords = `${originCoords[0]},${originCoords[1]};${destCoords[0]},${destCoords[1]}`;
  const url =
    `${DIRECTIONS_BASE}/${profile}/${coords}` +
    `?access_token=${token()}&geometries=polyline6&overview=full`;

  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) return null;

  const data = (await res.json()) as {
    routes?: { distance: number; duration: number; geometry: string }[];
  };

  const route = data.routes?.[0];
  if (!route) return null;

  return {
    distance: route.distance,
    duration: route.duration,
    geometry: route.geometry,
  };
}
