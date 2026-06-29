import { redirect } from 'next/navigation';
import { getSessionContext } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import type { RouteHistory } from '@/lib/types';
import { MODE_META, formatCarbon } from '@/lib/format';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default async function HistoryPage() {
  const session = await getSessionContext();
  if (!session) redirect('/login');

  const supabase = createClient();
  const { data } = await supabase
    .from('route_history')
    .select('*')
    .eq('user_id', session.userId)
    .order('created_at', { ascending: false })
    .limit(50);

  const trips = (data ?? []) as RouteHistory[];

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Trip history</h1>
      <p className="mt-1 text-sm text-slate-600">The routes you have compared and chosen.</p>

      {trips.length === 0 ? (
        <div className="card mt-6 p-8 text-center text-sm text-slate-500">
          No trips yet. Head to the planner and compare your first route.
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {trips.map((trip) => {
            const meta = trip.chosen_mode
              ? MODE_META[trip.chosen_mode as keyof typeof MODE_META]
              : null;
            return (
              <li key={trip.id} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-900">
                      {trip.origin_name} → {trip.destination_name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">{formatDate(trip.created_at)}</p>
                  </div>
                  {meta && (
                    <span className="shrink-0 rounded-full bg-eco px-3 py-1 text-xs font-medium text-badge-eco-text">
                      {meta.emoji} {meta.label}
                    </span>
                  )}
                </div>
                {trip.carbon_saved_kg != null && trip.carbon_saved_kg > 0 && (
                  <p className="mt-2 text-sm font-medium text-brand">
                    Saved {formatCarbon(trip.carbon_saved_kg)} CO₂ vs driving
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
