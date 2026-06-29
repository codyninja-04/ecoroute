import { createClient } from '@/lib/supabase/server';
import type { UserPreferences } from '@/lib/types';

export interface SessionContext {
  userId: string;
  email: string;
  preferences: UserPreferences;
}

/**
 * Resolve the signed in user together with their preferences row.
 *
 * The preferences row is created lazily on first load with sensible defaults,
 * so sign up stays a single magic link step with nothing to fill in after.
 * Returns null when nobody is signed in, callers redirect to login in that case.
 */
export async function getSessionContext(): Promise<SessionContext | null> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const email = user.email ?? '';

  const { data: existing } = await supabase
    .from('user_preferences')
    .select('*')
    .eq('user_id', user.id)
    .maybeSingle();

  if (existing) {
    return { userId: user.id, email, preferences: existing as UserPreferences };
  }

  const { data: created } = await supabase
    .from('user_preferences')
    .insert({ user_id: user.id, default_sort: 'eco' })
    .select('*')
    .single();

  if (!created) return null;
  return { userId: user.id, email, preferences: created as UserPreferences };
}
