import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionContext } from '@/lib/session';

export default async function LandingPage() {
  const session = await getSessionContext();
  if (session) redirect('/plan');

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <header className="flex items-center justify-between">
        <span className="text-lg font-bold tracking-tight text-brand">EcoRoute</span>
        <Link href="/login" className="text-sm font-medium text-slate-700 hover:underline">
          Sign in
        </Link>
      </header>

      <section className="mt-20">
        <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
          Every way across Singapore,
          <br />
          ranked by what it costs the planet.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-slate-600">
          Google Maps shows you the fastest. EcoRoute shows you the full picture:
          MRT, bus, Grab, cycling and walking side by side, scored on carbon, cost
          and time. The greener choice, made obvious. The decision stays yours.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/signup" className="btn-primary">
            Start planning
          </Link>
          <Link href="/login" className="btn-secondary">
            I have an account
          </Link>
        </div>
      </section>

      <section className="mt-20 grid gap-4 sm:grid-cols-3">
        {[
          {
            title: 'See the trade-off',
            body: 'Taking the MRT saves 2.1 kg CO2 over Grab, costs $4 less, and adds only 8 minutes.',
          },
          {
            title: 'Bike friendly',
            body: 'Cycling routes lean on the Park Connector Network so the green option is also a pleasant one.',
          },
          {
            title: 'Watch it add up',
            body: 'Track the carbon you have saved over time and turn small choices into a real number.',
          },
        ].map((f) => (
          <div key={f.title} className="card p-5">
            <h3 className="font-semibold text-slate-900">{f.title}</h3>
            <p className="mt-2 text-sm text-slate-600">{f.body}</p>
          </div>
        ))}
      </section>

      <footer className="mt-20 border-t border-slate-200 pt-6 text-sm text-slate-500">
        Built for Singapore. Fares and carbon figures are estimates for comparison,
        not exact quotes.
      </footer>
    </main>
  );
}
