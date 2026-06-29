// Hand written row types for the tables in supabase/migrations. Cast Supabase
// query results to these at the call site rather than wiring generated types.

export type TransportMode =
  | 'mrt_bus'
  | 'grab_car'
  | 'grab_taxi'
  | 'cycling'
  | 'walking'
  | 'grab_hitch';

export type SortKey = 'eco' | 'fastest' | 'cheapest';

export interface Place {
  name: string;
  lat: number;
  lng: number;
}

export interface RouteHistory {
  id: string;
  user_id: string;
  created_at: string;
  origin_name: string;
  origin_lat: number;
  origin_lng: number;
  destination_name: string;
  destination_lat: number;
  destination_lng: number;
  chosen_mode: string | null;
  carbon_saved_kg: number | null;
  routes_compared: unknown;
}

export interface UserPreferences {
  user_id: string;
  updated_at: string;
  home_address: string | null;
  home_lat: number | null;
  home_lng: number | null;
  work_address: string | null;
  work_lat: number | null;
  work_lng: number | null;
  default_sort: SortKey;
}

export interface CarbonSaving {
  id: string;
  user_id: string;
  log_date: string;
  carbon_saved_kg: number;
  chosen_mode: string;
  avoided_mode: string;
  route_history_id: string | null;
}
