'use client';

import type { RouteOption } from '@/lib/routes/compare-routes';
import { MODE_META, formatDuration, formatCost, formatCarbon } from '@/lib/format';

interface Props {
  routes: RouteOption[];
  greenestMode: string;
  selectedMode: string | null;
  onPick: (mode: string) => void;
}

// Compact summary shown above the cards when there are three or more options.
// Tapping a row scrolls to and selects the matching card.
export default function RouteComparisonTable({
  routes,
  greenestMode,
  selectedMode,
  onPick,
}: Props) {
  return (
    <div className="card overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
            <th className="px-4 py-2 font-medium">Option</th>
            <th className="px-4 py-2 text-right font-medium">Time</th>
            <th className="px-4 py-2 text-right font-medium">Cost</th>
            <th className="px-4 py-2 text-right font-medium">CO₂</th>
          </tr>
        </thead>
        <tbody>
          {routes.map((route) => {
            const meta = MODE_META[route.mode];
            const isGreenest = route.mode === greenestMode;
            const isSelected = route.mode === selectedMode;
            return (
              <tr
                key={route.mode}
                onClick={() => onPick(route.mode)}
                className={`cursor-pointer border-b border-slate-100 last:border-0 transition ${
                  isSelected ? 'bg-eco' : 'hover:bg-slate-50'
                }`}
              >
                <td className="px-4 py-2.5">
                  <span className="mr-1">{meta.emoji}</span>
                  {route.label}
                  {isGreenest && (
                    <span className="ml-1 text-xs text-brand">←</span>
                  )}
                </td>
                <td className="px-4 py-2.5 text-right tabular">
                  {formatDuration(route.duration_minutes)}
                </td>
                <td className="px-4 py-2.5 text-right tabular">
                  {formatCost(route.cost_sgd)}
                </td>
                <td
                  className={`px-4 py-2.5 text-right tabular ${
                    isGreenest ? 'font-semibold text-brand' : ''
                  }`}
                >
                  🍃 {formatCarbon(route.carbon_kg)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
