-- Football Coach Life — Supabase PostgreSQL Schema & Row-Level Security (RLS)
-- Run this once inside your Supabase Dashboard -> SQL Editor.

create table if not exists public.manager_careers (
  owner_id text primary key,
  version integer not null default 2,
  season integer not null default 1,
  current_round integer not null default 1,
  total_rounds integer not null default 14,
  continent_id text not null,
  country_id text not null,
  league_id text not null,
  club_id text not null,
  coach_name text not null,
  state jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.match_logs (
  match_id text primary key,
  owner_id text not null references public.manager_careers(owner_id) on delete cascade,
  season integer not null,
  round integer not null,
  home_club_id text not null,
  away_club_id text not null,
  home_goals integer not null,
  away_goals integer not null,
  manager_rating numeric(3,1) not null,
  outcome text not null check (outcome in ('V', 'N', 'D')),
  status text not null default 'completed' check (status = 'completed'),
  created_at timestamptz not null default now()
);

create index if not exists idx_match_logs_owner_created
  on public.match_logs (owner_id, season desc, round desc);

create table if not exists public.hall_of_fame (
  owner_id text primary key,
  coach_name text not null,
  club_id text not null,
  club_name text not null,
  league_name text not null,
  continent_id text not null,
  reputation integer not null check (reputation between 1 and 100),
  season integer not null check (season between 1 and 50),
  career_wins integer not null default 0,
  career_matches integer not null default 0,
  trophies_count integer not null default 0,
  visibility text not null default 'public' check (visibility = 'public'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_hall_of_fame_ranking
  on public.hall_of_fame (trophies_count desc, reputation desc, career_wins desc);

-- Enable Row-Level Security (RLS) on all tables
alter table public.manager_careers enable row level security;
alter table public.match_logs enable row level security;
alter table public.hall_of_fame enable row level security;

-- Public read-only policy for non-PII Hall of Fame entries;
-- all private career & match_log access is mediated by the authenticated Express server.
drop policy if exists "Public can read public hall of fame" on public.hall_of_fame;
create policy "Public can read public hall of fame"
  on public.hall_of_fame
  for select
  using (visibility = 'public');
