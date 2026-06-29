'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });

    if (error) {
      setError(error.message);
      setSubmitting(false);
      return;
    }
    setSent(true);
    setSubmitting(false);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
      <Link href="/" className="mb-8 text-lg font-bold tracking-tight text-brand">
        EcoRoute
      </Link>

      {sent ? (
        <div className="card p-6">
          <h1 className="text-xl font-semibold">Check your email</h1>
          <p className="mt-2 text-sm text-slate-600">
            We sent a magic link to <strong>{email}</strong>. Tap it on this device
            to sign in, you can close this tab.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card p-6">
          <h1 className="text-xl font-semibold">Sign in</h1>
          <p className="mt-1 text-sm text-slate-500">
            We will email you a magic link, no password to remember.
          </p>

          <label htmlFor="email" className="field-label mt-5">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="field"
          />

          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

          <button type="submit" disabled={submitting} className="btn-primary mt-5 w-full">
            {submitting ? 'Sending...' : 'Send magic link'}
          </button>

          <p className="mt-4 text-center text-sm text-slate-500">
            New here?{' '}
            <Link href="/signup" className="font-medium text-slate-900 hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      )}
    </main>
  );
}
