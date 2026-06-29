-- EcoRoute initial schema
-- Run in the Supabase SQL editor, or via the Supabase CLI.

create extension if not exists "uuid-ossp";

create table route_history (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  origin_name text not null,
  origin_lat numeric not null,
  origin_lng numeric not null,
  destination_name text not null,
  destination_lat numeric not null,
  destination_lng numeric not null,
  chosen_mode text,                           -- the mode the user actually picked
  carbon_saved_kg numeric,                    -- vs the private car baseline
  routes_compared jsonb                       -- snapshot of every option shown
);

create table user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  updated_at timestamptz default now(),
  home_address text,
  home_lat numeric, home_lng numeric,
  work_address text,
  work_lat numeric, work_lng numeric,
  default_sort text default 'eco'             -- 'eco', 'fastest', 'cheapest'
);

create table carbon_savings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  log_date date not null default current_date,
  carbon_saved_kg numeric not null,
  chosen_mode text not null,
  avoided_mode text not null,                 -- what they would have taken instead
  route_history_id uuid references route_history(id)
);

-- Indexes
create index idx_history_user on route_history(user_id, created_at desc);
create index idx_savings_user on carbon_savings(user_id, log_date desc);

-- RLS
alter table route_history enable row level security;
alter table user_preferences enable row level security;
alter table carbon_savings enable row level security;

create policy "own_history" on route_history for all using (auth.uid() = user_id);
create policy "own_prefs" on user_preferences for all using (auth.uid() = user_id);
create policy "own_savings" on carbon_savings for all using (auth.uid() = user_id);
