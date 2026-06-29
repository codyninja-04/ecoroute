import { redirect } from 'next/navigation';
import { getSessionContext } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import type { CarbonSaving } from '@/lib/types';
import { MODE_META, formatCarbon } from '@/lib/format';

export default async function SavingsPage() {
  const session = await getSessionContext();
  if (!session) redirect('/login');

  const supabase = createClient();
  const { data } = await supabase
    .from('carbon_savings')
    .select('*')
    .eq('user_id', session.userId)
    .order('log_date', { ascending: false })
    .limit(500);

  const savings = (data ?? []) as CarbonSaving[];

  const total = savings.reduce((sum, s) => sum + Number(s.carbon_saved_kg), 0);
  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const thisMonth = savings
    .filter((s) => s.log_date.startsWith(monthKey))
    .reduce((sum, s) => sum + Number(s.carbon_saved_kg), 0);

  // Break the total down by the mode the user chose.
  const byMode = new Map<string, number>();
  for (const s of savings) {
    byMode.set(s.chosen_mode, (byMode.get(s.chosen_mode) ?? 0) + Number(s.carbon_saved_kg));
  }
  const modeRows = [...byMode.entries()].sort((a, b) => b[1] - a[1]);
  const maxMode = modeRows.length ? Math.max(...modeRows.map(([, v]) => v)) : 0;

  // A relatable comparison: a mature tree absorbs roughly 21 kg CO2 a year.
  const treeDays = total > 0 ? (total / 21) * 365 : 0;

  return (
    <div>
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold tracking-tight">Carbon savings</h1>
        <span className="rounded-full bg-badge-cheap-bg px-2 py-0.5 text-xs font-bold text-badge-cheap-text">
          PRO
        </span>
      </div>
      <p className="mt-1 text-sm text-slate-600">
        Every trip where you beat a private car adds up here.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-xs uppercase tracking-wide text-slate-400">Total saved</p>
          <p className="mt-1 text-3xl font-bold text-brand tabular">{formatCarbon(total)}</p>
          <p className="mt-1 text-xs text-slate-500">CO₂ versus driving</p>
        </div>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-wide text-slate-400">This month</p>
          <p className="mt-1 text-3xl font-bold text-slate-900 tabular">{formatCarbon(thisMonth)}</p>
          <p className="mt-1 text-xs text-slate-500">CO₂ saved so far</p>
        </div>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-wide text-slate-400">Same as</p>
          <p className="mt-1 text-3xl font-bold text-slate-900 tabular">
            {Math.round(treeDays)}
          </p>
          <p className="mt-1 text-xs text-slate-500">tree-days of absorption</p>
        </div>
      </div>

      <h2 className="mt-8 text-sm font-semibold text-slate-700">Where the savings came from</h2>
      {modeRows.length === 0 ? (
        <div className="card mt-3 p-8 text-center text-sm text-slate-500">
          No savings logged yet. Choose a greener option in the planner and it shows up here.
        </div>
      ) : (
        <div className="card mt-3 divide-y divide-slate-100">
          {modeRows.map(([mode, value]) => {
            const meta = MODE_META[mode as keyof typeof MODE_META];
            const pct = maxMode > 0 ? (value / maxMode) * 100 : 0;
            return (
              <div key={mode} className="flex items-center gap-4 px-4 py-3">
                <span className="w-28 shrink-0 text-sm text-slate-700">
                  {meta ? `${meta.emoji} ${meta.label}` : mode}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-20 shrink-0 text-right text-sm font-medium tabular text-slate-700">
                  {formatCarbon(value)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
