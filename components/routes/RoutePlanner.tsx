'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Place, SortKey, UserPreferences } from '@/lib/types';
import type { RouteOption } from '@/lib/routes/compare-routes';
import { badgesFor, sortRoutes } from '@/lib/routes/compare-routes';
import LocationSearch from '@/components/routes/LocationSearch';
import RouteCard from '@/components/routes/RouteCard';
import RouteComparisonTable from '@/components/routes/RouteComparisonTable';

// Mapbox GL needs the browser, so load the map only on the client.
const RouteMap = dynamic(() => import('@/components/routes/RouteMap'), {
  ssr: false,
  loading: () => (
    <div className="h-full min-h-[280px] animate-pulse rounded-2xl bg-white" />
  ),
});

const SORT_LABELS: { key: SortKey; label: string }[] = [
  { key: 'eco', label: 'Greenest' },
  { key: 'fastest', label: 'Fastest' },
  { key: 'cheapest', label: 'Cheapest' },
];

export default function RoutePlanner({ preferences }: { preferences: UserPreferences }) {
  const [origin, setOrigin] = useState<Place | null>(null);
  const [destination, setDestination] = useState<Place | null>(null);
  const [routes, setRoutes] = useState<RouteOption[] | null>(null);
  const [sort, setSort] = useState<SortKey>(preferences.default_sort ?? 'eco');
  const [selectedMode, setSelectedMode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNote, setSavedNote] = useState<string | null>(null);

  const quickPicks = useMemo(() => {
    const picks: { label: string; place: Place }[] = [];
    if (preferences.home_address && preferences.home_lat != null && preferences.home_lng != null) {
      picks.push({
        label: '🏠 Home',
        place: { name: preferences.home_address, lat: preferences.home_lat, lng: preferences.home_lng },
      });
    }
    if (preferences.work_address && preferences.work_lat != null && preferences.work_lng != null) {
      picks.push({
        label: '💼 Work',
        place: { name: preferences.work_address, lat: preferences.work_lat, lng: preferences.work_lng },
      });
    }
    return picks;
  }, [preferences]);

  const sortedRoutes = useMemo(
    () => (routes ? sortRoutes(routes, sort) : []),
    [routes, sort]
  );

  const greenestMode = useMemo(() => {
    if (!routes || routes.length === 0) return '';
    return routes.reduce((a, b) => (a.carbon_kg <= b.carbon_kg ? a : b)).mode;
  }, [routes]);

  const selectedGeometry = useMemo(() => {
    const chosen = routes?.find((r) => r.mode === selectedMode);
    return chosen?.mapbox_geometry;
  }, [routes, selectedMode]);

  async function handleCompare() {
    if (!origin || !destination) {
      setError('Pick both a starting point and a destination first');
      return;
    }
    setLoading(true);
    setError(null);
    setSavedNote(null);
    setRoutes(null);
    setSelectedMode(null);

    try {
      const res = await fetch('/api/routes/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ origin, destination }),
      });
      const data = (await res.json()) as { routes?: RouteOption[]; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Could not compare routes');
      setRoutes(data.routes ?? []);
      // Preselect whichever option leads under the active sort.
      const ordered = sortRoutes(data.routes ?? [], sort);
      setSelectedMode(ordered[0]?.mode ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  async function chooseRoute(mode: string) {
    setSelectedMode(mode);
    const route = routes?.find((r) => r.mode === mode);
    if (!route || !origin || !destination) return;

    try {
      const res = await fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin,
          destination,
          chosen_mode: mode,
          chosen_distance_km: route.distance_km,
          routes_compared: routes,
        }),
      });
      const data = (await res.json()) as { carbon_saved_kg?: number; error?: string };
      if (res.ok && typeof data.carbon_saved_kg === 'number') {
        setSavedNote(
          data.carbon_saved_kg > 0
            ? `Nice. This trip saved ${data.carbon_saved_kg.toFixed(2)} kg CO₂ versus driving, logged to your savings.`
            : 'Trip saved to your history.'
        );
      }
    } catch {
      // Saving history is best effort, do not block the user on it.
    }
  }

  const canCompare = Boolean(origin && destination) && !loading;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div className="space-y-4">
        <div className="card space-y-4 p-5">
          <LocationSearch
            label="From"
            placeholder="Starting point"
            value={origin}
            onSelect={setOrigin}
            quickPicks={quickPicks}
          />
          <LocationSearch
            label="To"
            placeholder="Where to?"
            value={destination}
            onSelect={setDestination}
            quickPicks={quickPicks}
          />
          <button onClick={handleCompare} disabled={!canCompare} className="btn-primary w-full">
            {loading ? 'Comparing...' : 'Compare routes'}
          </button>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        {routes && routes.length > 0 && (
          <>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">Sort by</span>
              <div className="flex rounded-full border border-slate-200 bg-white p-0.5">
                {SORT_LABELS.map((s) => (
                  <button
                    key={s.key}
                    onClick={() => setSort(s.key)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      sort === s.key ? 'bg-brand text-white' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {routes.length >= 3 && (
              <RouteComparisonTable
                routes={sortedRoutes}
                greenestMode={greenestMode}
                selectedMode={selectedMode}
                onPick={chooseRoute}
              />
            )}

            {savedNote && (
              <p className="rounded-xl bg-eco px-4 py-3 text-sm font-medium text-badge-eco-text">
                {savedNote}
              </p>
            )}

            <div className="space-y-3">
              {sortedRoutes.map((route) => (
                <RouteCard
                  key={route.mode}
                  route={route}
                  badges={badgesFor(route, routes)}
                  greenest={route.mode === greenestMode}
                  selected={route.mode === selectedMode}
                  onChoose={() => chooseRoute(route.mode)}
                />
              ))}
            </div>
          </>
        )}

        {routes && routes.length === 0 && (
          <p className="text-sm text-slate-500">
            No routes came back for that pair. Try points closer together or within Singapore.
          </p>
        )}
      </div>

      <div className="lg:sticky lg:top-20 lg:h-[calc(100vh-7rem)]">
        <RouteMap origin={origin} destination={destination} geometry={selectedGeometry} />
      </div>
    </div>
  );
}
