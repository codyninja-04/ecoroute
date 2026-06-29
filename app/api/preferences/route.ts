import { NextResponse } from 'next/server';
import { getSessionContext } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import type { SortKey } from '@/lib/types';

interface PrefsPayload {
  home_address?: string | null;
  home_lat?: number | null;
  home_lng?: number | null;
  work_address?: string | null;
  work_lat?: number | null;
  work_lng?: number | null;
  default_sort?: SortKey;
}

const SORTS: SortKey[] = ['eco', 'fastest', 'cheapest'];

// Updates the signed in user's saved home / work addresses and default sort.
export async function PUT(request: Request) {
  const session = await getSessionContext();
  if (!session) {
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  }

  let body: PrefsPayload;
  try {
    body = (await request.json()) as PrefsPayload;
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  for (const key of [
    'home_address',
    'home_lat',
    'home_lng',
    'work_address',
    'work_lat',
    'work_lng',
  ] as const) {
    if (key in body) update[key] = body[key];
  }
  if (body.default_sort && SORTS.includes(body.default_sort)) {
    update.default_sort = body.default_sort;
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from('user_preferences')
    .update(update)
    .eq('user_id', session.userId)
    .select('*')
    .single();

  if (error || !data) {
    return NextResponse.json({ error: 'Could not save preferences' }, { status: 500 });
  }

  return NextResponse.json({ preferences: data });
}
