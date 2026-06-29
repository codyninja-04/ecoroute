'use client';

import { useState } from 'react';
import type { Place, SortKey, UserPreferences } from '@/lib/types';
import LocationSearch from '@/components/routes/LocationSearch';

const SORTS: { key: SortKey; label: string; hint: string }[] = [
  { key: 'eco', label: 'Greenest', hint: 'Lowest carbon first' },
  { key: 'fastest', label: 'Fastest', hint: 'Shortest time first' },
  { key: 'cheapest', label: 'Cheapest', hint: 'Lowest cost first' },
];

function toPlace(name: string | null, lat: number | null, lng: number | null): Place | null {
  if (!name || lat == null || lng == null) return null;
  return { name, lat, lng };
}

export default function PreferencesForm({ preferences }: { preferences: UserPreferences }) {
  const [home, setHome] = useState<Place | null>(
    toPlace(preferences.home_address, preferences.home_lat, preferences.home_lng)
  );
  const [work, setWork] = useState<Place | null>(
    toPlace(preferences.work_address, preferences.work_lat, preferences.work_lng)
  );
  const [sort, setSort] = useState<SortKey>(preferences.default_sort ?? 'eco');
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setNote(null);
    try {
      const res = await fetch('/api/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          home_address: home?.name ?? null,
          home_lat: home?.lat ?? null,
          home_lng: home?.lng ?? null,
          work_address: work?.name ?? null,
          work_lat: work?.lat ?? null,
          work_lng: work?.lng ?? null,
          default_sort: sort,
        }),
      });
      if (!res.ok) throw new Error('Could not save');
      setNote('Saved.');
    } catch {
      setNote('Something went wrong, try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-6 space-y-6">
      <div className="card space-y-4 p-5">
        <h2 className="text-sm font-semibold text-slate-700">Quick access</h2>
        <p className="-mt-2 text-xs text-slate-500">
          Save the places you travel between most so they are one tap away in the planner.
        </p>
        <LocationSearch
          label="Home"
          placeholder="Home address"
          value={home}
          onSelect={setHome}
        />
        <LocationSearch
          label="Work"
          placeholder="Work address"
          value={work}
          onSelect={setWork}
        />
      </div>

      <div className="card space-y-3 p-5">
        <h2 className="text-sm font-semibold text-slate-700">Default sort</h2>
        <div className="grid gap-2 sm:grid-cols-3">
          {SORTS.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setSort(s.key)}
              className={`rounded-xl border p-3 text-left transition ${
                sort === s.key
                  ? 'border-brand bg-eco'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-sm font-medium text-slate-900">{s.label}</p>
              <p className="text-xs text-slate-500">{s.hint}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={save} disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : 'Save preferences'}
        </button>
        {note && <span className="text-sm text-slate-500">{note}</span>}
      </div>
    </div>
  );
}
