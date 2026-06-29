import { redirect } from 'next/navigation';
import { getSessionContext } from '@/lib/session';
import Nav from '@/components/layout/Nav';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionContext();
  if (!session) redirect('/login');

  return (
    <div className="min-h-screen">
      <Nav email={session.email} />
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
