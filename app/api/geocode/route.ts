import { NextResponse } from 'next/server';
import { getSessionContext } from '@/lib/session';
import { geocodePlace } from '@/lib/routes/mapbox';

// Address lookup for the location search boxes. Auth gated so the Mapbox token
// is only spent on signed in users.
export async function GET(request: Request) {
  const session = await getSessionContext();
  if (!session) {
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  }

  const query = new URL(request.url).searchParams.get('q')?.trim();
  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results = await geocodePlace(query);
    return NextResponse.json({ results });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Geocoding failed';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
