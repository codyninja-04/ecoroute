import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// Magic link landing point. Exchanges the auth code for a session, then sends
// the user to the planner. getSessionContext creates the preferences row on
// first load, so there is nothing to set up here.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next');

  if (code) {
    const supabase = createClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(`${origin}${next || '/plan'}`);
}
