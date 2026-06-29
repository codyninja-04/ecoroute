'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const LINKS = [
  { href: '/plan', label: 'Plan' },
  { href: '/history', label: 'History' },
  { href: '/savings', label: 'Savings' },
  { href: '/settings', label: 'Settings' },
];

export default function Nav({ email }: { email: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace('/login');
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/plan" className="text-lg font-bold tracking-tight text-brand">
          EcoRoute
        </Link>

        <nav className="flex items-center gap-1">
          {LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  active ? 'bg-eco text-brand' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <span className="max-w-[12rem] truncate text-sm text-slate-500">{email}</span>
          <button onClick={signOut} className="text-sm font-medium text-slate-600 hover:underline">
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
