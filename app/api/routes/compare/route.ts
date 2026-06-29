import { NextResponse } from 'next/server';
import { getSessionContext } from '@/lib/session';
import { compareRoutes } from '@/lib/routes/compare-routes';

interface ComparePayload {
  origin?: { name?: string; lat?: number; lng?: number };
  destination?: { name?: string; lat?: number; lng?: number };
}

// Runs the comparison engine for an origin / destination pair and returns the
// scored options. The work all happens server side so the routing token never
// reaches the browser.
export async function POST(request: Request) {
  const session = await getSessionContext();
  if (!session) {
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  }

  let body: ComparePayload;
  try {
    body = (await request.json()) as ComparePayload;
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { origin, destination } = body;
  if (
    !origin ||
    !destination ||
    typeof origin.lat !== 'number' ||
    typeof origin.lng !== 'number' ||
    typeof destination.lat !== 'number' ||
    typeof destination.lng !== 'number'
  ) {
    return NextResponse.json(
      { error: 'Pick both an origin and a destination first' },
      { status: 400 }
    );
  }

  try {
    const routes = await compareRoutes(
      [origin.lng, origin.lat],
      [destination.lng, destination.lat]
    );
    return NextResponse.json({ routes });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Could not compare routes';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
