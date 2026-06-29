import { redirect } from 'next/navigation';
import { getSessionContext } from '@/lib/session';
import PreferencesForm from '@/components/settings/PreferencesForm';

export default async function SettingsPage() {
  const session = await getSessionContext();
  if (!session) redirect('/login');

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
      <p className="mt-1 text-sm text-slate-600">Signed in as {session.email}.</p>
      <PreferencesForm preferences={session.preferences} />
    </div>
  );
}
