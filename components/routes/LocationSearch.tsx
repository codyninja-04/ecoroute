'use client';

import { useEffect, useRef, useState } from 'react';
import type { Place } from '@/lib/types';

interface Props {
  label: string;
  placeholder: string;
  value: Place | null;
  onSelect: (place: Place | null) => void;
  quickPicks?: { label: string; place: Place }[];
}

// Debounced address search backed by /api/geocode. Keeps the chosen Place in
// the parent so the planner always has coordinates ready to compare.
export default function LocationSearch({
  label,
  placeholder,
  value,
  onSelect,
  quickPicks,
}: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!query || query.length < 2 || value?.name === query) {
      setResults([]);
      return;
    }
    setLoading(true);
    const handle = setTimeout(async () => {
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
        const data = (await res.json()) as { results?: Place[] };
        setResults(data.results ?? []);
        setOpen(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(handle);
  }, [query, value?.name]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  function choose(place: Place) {
    onSelect(place);
    setQuery(place.name);
    setOpen(false);
  }

  return (
    <div ref={boxRef} className="relative">
      <label className="field-label">{label}</label>
      <input
        className="field"
        placeholder={placeholder}
        value={value && value.name === query ? value.name : query}
        onChange={(e) => {
          setQuery(e.target.value);
          if (value) onSelect(null);
        }}
        onFocus={() => results.length > 0 && setOpen(true)}
      />

      {quickPicks && quickPicks.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {quickPicks.map((q) => (
            <button
              key={q.label}
              type="button"
              onClick={() => choose(q.place)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              {q.label}
            </button>
          ))}
        </div>
      )}

      {open && (results.length > 0 || loading) && (
        <ul className="absolute z-30 mt-1 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          {loading && results.length === 0 && (
            <li className="px-3 py-2 text-sm text-slate-400">Searching...</li>
          )}
          {results.map((place, i) => (
            <li key={`${place.lat}-${place.lng}-${i}`}>
              <button
                type="button"
                onClick={() => choose(place)}
                className="block w-full px-3 py-2 text-left text-sm hover:bg-eco"
              >
                {place.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
