'use client';

import type { RouteOption, Badge } from '@/lib/routes/compare-routes';
import { MODE_META, formatDuration, formatCost, formatCarbon, formatDistance } from '@/lib/format';

const BADGE_STYLE: Record<Badge, string> = {
  GREENEST: 'bg-badge-eco-bg text-badge-eco-text',
  FASTEST: 'bg-badge-fast-bg text-badge-fast-text',
  CHEAPEST: 'bg-badge-cheap-bg text-badge-cheap-text',
  FREE: 'bg-slate-100 text-slate-600',
};

interface Props {
  route: RouteOption;
  badges: Badge[];
  greenest: boolean;
  selected: boolean;
  onChoose: () => void;
}

export default function RouteCard({ route, badges, greenest, selected, onChoose }: Props) {
  const meta = MODE_META[route.mode];
  const saving = -route.carbon_vs_car; // positive when greener than a car

  return (
    <button
      type="button"
      onClick={onChoose}
      className={`w-full rounded-2xl border bg-white p-4 text-left transition ${
        greenest ? 'border-l-4 border-l-brand' : ''
      } ${selected ? 'border-brand ring-2 ring-brand/30' : 'border-slate-200 hover:border-slate-300'}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{meta.emoji}</span>
          <span className="font-semibold text-slate-900">{route.label}</span>
        </div>
        <div className="flex flex-wrap justify-end gap-1">
          {badges.map((b) => (
            <span
              key={b}
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide ${BADGE_STYLE[b]}`}
            >
              {b}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-slate-700">
        <span className="tabular">⏱ {formatDuration(route.duration_minutes)}</span>
        <span className="tabular">💰 {formatCost(route.cost_sgd)}</span>
        <span className="tabular">🍃 {formatCarbon(route.carbon_kg)} CO₂</span>
        <span className="text-slate-400">{formatDistance(route.distance_km)}</span>
      </div>

      {saving > 0.001 && (
        <p className="mt-2 text-sm font-medium text-brand">
          Saves {formatCarbon(saving)} CO₂ vs Grab ↓
        </p>
      )}

      {route.steps.length > 0 && (
        <ul className="mt-2 space-y-0.5 text-xs text-slate-500">
          {route.steps.map((step, i) => (
            <li key={i}>• {step}</li>
          ))}
        </ul>
      )}
    </button>
  );
}
