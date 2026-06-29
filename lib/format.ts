import type { TransportMode } from '@/lib/types';

// Friendly labels and emoji for each mode, used across cards and tables.
export const MODE_META: Record<
  TransportMode,
  { label: string; emoji: string }
> = {
  mrt_bus: { label: 'MRT & Bus', emoji: '🚇' },
  grab_car: { label: 'Grab Car', emoji: '🚗' },
  grab_taxi: { label: 'Taxi', emoji: '🚕' },
  grab_hitch: { label: 'GrabHitch', emoji: '🤝' },
  cycling: { label: 'Cycling', emoji: '🚲' },
  walking: { label: 'Walk', emoji: '🚶' },
};

export function formatDuration(minutes: number): string {
  const m = Math.round(minutes);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem === 0 ? `${h} hr` : `${h} hr ${rem} min`;
}

export function formatCost(sgd: number): string {
  if (sgd <= 0) return 'Free';
  return `$${sgd.toFixed(2)}`;
}

// Carbon reads better in grams under 1 kg, kilograms above.
export function formatCarbon(kg: number): string {
  if (kg <= 0) return '0 kg';
  if (kg < 1) return `${Math.round(kg * 1000)} g`;
  return `${kg.toFixed(2)} kg`;
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}
