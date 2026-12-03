-- Apply after schema.sql. Server-only atomic save, preserving prior snapshots.
create table if not exists public.career_save_history (
 id bigint generated always as identity primary key,
 owner_id text not null,
 state jsonb not null,
 saved_at timestamptz not null default now()
);
alter table public.career_save_history enable row level security;
revoke all on public.career_save_history from anon, authenticated;
create index if not exists career_save_history_owner_idx on public.career_save_history(owner_id, saved_at desc);
create or replace function public.save_career_atomic(career jsonb, hof jsonb)
returns void language plpgsql security invoker set search_path = public as $$
begin
 if career->>'owner_id' is null or career->>'owner_id' is distinct from hof->>'owner_id' then raise exception 'Owner mismatch'; end if;
 perform pg_advisory_xact_lock(hashtextextended(career->>'owner_id',0));
 insert into public.career_save_history(owner_id,state) select owner_id,state from public.manager_careers where owner_id=career->>'owner_id';
 insert into public.manager_careers select (jsonb_populate_record(null::public.manager_careers, career || jsonb_build_object('created_at',now()))).*
 on conflict(owner_id) do update set version=excluded.version, season=excluded.season,current_round=excluded.current_round,total_rounds=excluded.total_rounds,continent_id=excluded.continent_id,country_id=excluded.country_id,league_id=excluded.league_id,club_id=excluded.club_id,coach_name=excluded.coach_name,state=excluded.state,updated_at=excluded.updated_at;
 insert into public.hall_of_fame select (jsonb_populate_record(null::public.hall_of_fame,hof || jsonb_build_object('created_at',now()))).*
 on conflict(owner_id) do update set coach_name=excluded.coach_name,club_id=excluded.club_id,club_name=excluded.club_name,league_name=excluded.league_name,continent_id=excluded.continent_id,reputation=excluded.reputation,season=excluded.season,career_wins=excluded.career_wins,career_matches=excluded.career_matches,trophies_count=excluded.trophies_count,visibility=excluded.visibility,updated_at=excluded.updated_at;
end; $$;
revoke all on function public.save_career_atomic(jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.save_career_atomic(jsonb,jsonb) to service_role;
