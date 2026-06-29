import { NextResponse } from 'next/server';
import { getSessionContext } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { CARBON_FACTORS } from '@/lib/carbon/factors';

interface SavePayload {
  origin?: { name?: string; lat?: number; lng?: number };
  destination?: { name?: string; lat?: number; lng?: number };
  chosen_mode?: string;
  chosen_distance_km?: number;
  routes_compared?: unknown;
}

// Records a chosen trip and, when the choice beats a private car, logs the
// carbon saved so the savings tracker has something to total up.
export async function POST(request: Request) {
  const session = await getSessionContext();
  if (!session) {
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  }

  let body: SavePayload;
  try {
    body = (await request.json()) as SavePayload;
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { origin, destination, chosen_mode, chosen_distance_km, routes_compared } = body;
  if (
    !origin?.name ||
    !destination?.name ||
    typeof origin.lat !== 'number' ||
    typeof origin.lng !== 'number' ||
    typeof destination.lat !== 'number' ||
    typeof destination.lng !== 'number' ||
    !chosen_mode ||
    typeof chosen_distance_km !== 'number'
  ) {
    return NextResponse.json({ error: 'Missing trip details' }, { status: 400 });
  }

  // Carbon the chosen mode avoids versus taking a private car the same distance.
  const carbonByMode: Record<string, number> = {
    mrt_bus: CARBON_FACTORS.mrt_per_km,
    grab_hitch: CARBON_FACTORS.grab_hitch_per_km,
    cycling: 0,
    walking: 0,
    grab_car: CARBON_FACTORS.grab_car_per_km,
    grab_taxi: CARBON_FACTORS.grab_taxi_per_km,
  };
  const chosenFactor = carbonByMode[chosen_mode] ?? CARBON_FACTORS.grab_car_per_km;
  const savedKg = Math.max(
    0,
    (CARBON_FACTORS.grab_car_per_km - chosenFactor) * chosen_distance_km
  );

  const supabase = createClient();

  const { data: history, error: historyError } = await supabase
    .from('route_history')
    .insert({
      user_id: session.userId,
      origin_name: origin.name,
      origin_lat: origin.lat,
      origin_lng: origin.lng,
      destination_name: destination.name,
      destination_lat: destination.lat,
      destination_lng: destination.lng,
      chosen_mode,
      carbon_saved_kg: savedKg,
      routes_compared: routes_compared ?? null,
    })
    .select('id')
    .single();

  if (historyError || !history) {
    return NextResponse.json({ error: 'Could not save the trip' }, { status: 500 });
  }

  // Only log a saving when the choice actually beat the car baseline.
  if (savedKg > 0) {
    await supabase.from('carbon_savings').insert({
      user_id: session.userId,
      carbon_saved_kg: savedKg,
      chosen_mode,
      avoided_mode: 'grab_car',
      route_history_id: history.id,
    });
  }

  return NextResponse.json({ id: history.id, carbon_saved_kg: savedKg });
}
