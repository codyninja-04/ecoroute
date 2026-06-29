import { redirect } from 'next/navigation';
import { getSessionContext } from '@/lib/session';
import RoutePlanner from '@/components/routes/RoutePlanner';

export default async function PlanPage() {
  const session = await getSessionContext();
  if (!session) redirect('/login');

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-2xl font-bold tracking-tight">Plan a trip</h1>
        <p className="mt-1 text-sm text-slate-600">
          Pick a start and a destination, then weigh up every way to get there.
        </p>
      </div>
      <RoutePlanner preferences={session.preferences} />
    </div>
  );
}
