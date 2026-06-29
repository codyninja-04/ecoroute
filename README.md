# EcoRoute

Sustainable travel planning for Singapore. Put in where you are and where you
are going, and EcoRoute lays out every realistic way to get there, MRT and bus,
Grab, cycling and walking, scored on carbon, cost and time at the same time.
Google Maps defaults to the fastest. EcoRoute gives you the full picture so the
greener choice is the obvious one, and leaves the decision to you.

> Taking the MRT saves 2.1 kg CO2 over Grab, costs $4 less, and only takes
> 8 minutes longer. Your call.

## Features

- Side by side route comparison ranked by carbon, cost or time
- Per option cards with GREENEST / FASTEST / CHEAPEST / FREE badges
- A summary table when three or more options are available
- Live map of the selected route, with cycling leaning on park connectors
- Saved home and work places for one tap planning
- Trip history and a running total of the carbon you have saved versus driving

## Tech stack

- Next.js 14 (App Router) and TypeScript in strict mode
- Supabase for auth (magic link) and Postgres with row level security
- Mapbox GL JS plus the Geocoding and Directions APIs
- Tailwind CSS
- Deployed on Vercel

## Getting started

```bash
npm install
cp .env.local.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000.

### Environment variables

See `.env.local.example`. You will need a Supabase project and a Mapbox token.

### Database

Run `supabase/migrations/0001_init.sql` in the Supabase SQL editor, or apply it
with the Supabase CLI. It creates the `route_history`, `user_preferences` and
`carbon_savings` tables with row level security so every user only ever sees
their own rows.

## How the comparison works

`lib/routes/compare-routes.ts` asks Mapbox for the driving, cycling and walking
shapes, derives an MRT and bus estimate from the driving distance, then scores
each option. Carbon factors live in `lib/carbon/factors.ts` and are kept in sync
with CarbonTab. Fares and carbon figures are estimates meant for comparison, not
exact quotes.

## Scripts

- `npm run dev` start the dev server
- `npm run build` production build
- `npm run typecheck` TypeScript with no emit
- `npm run lint` Next lint
