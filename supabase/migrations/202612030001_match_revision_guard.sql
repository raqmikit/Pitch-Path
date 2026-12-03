-- RC17 candidate. Apply to an isolated test project first; no data rewrite.
begin;
create or replace function public.record_my_match_checked(match_row jsonb, expected_updated_at timestamptz)
returns void language plpgsql security definer set search_path = '' as $$
declare
  uid text := auth.uid()::text;
  actual timestamptz;
  incoming public.match_logs%rowtype;
  existing public.match_logs%rowtype;
begin
  if uid is null or match_row->>'owner_id' is distinct from uid then
    raise exception 'Owner mismatch' using errcode='42501';
  end if;
  if jsonb_typeof(match_row) is distinct from 'object' or octet_length(match_row::text)>4096 then
    raise exception 'Invalid match payload' using errcode='22023';
  end if;
  incoming := jsonb_populate_record(null::public.match_logs,match_row);
  if incoming.match_id is null or incoming.match_id !~ '^[a-zA-Z0-9_-]{1,200}$' or incoming.status is distinct from 'completed' then
    raise exception 'Invalid match identity or status' using errcode='22023';
  end if;
  -- Same per-owner lock as save_my_career_checked. An intervening save cannot
  -- occur between checking the revision and committing this log via this RPC.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid,0));
  select updated_at into actual from public.manager_careers where owner_id=uid;
  if actual is null or actual is distinct from expected_updated_at then
    raise exception 'Cloud conflict: match belongs to another career revision' using errcode='40001';
  end if;
  insert into public.match_logs(match_id,owner_id,season,round,home_club_id,away_club_id,home_goals,away_goals,manager_rating,outcome,status)
  values(incoming.match_id,uid,incoming.season,incoming.round,incoming.home_club_id,incoming.away_club_id,incoming.home_goals,incoming.away_goals,incoming.manager_rating,incoming.outcome,incoming.status)
  on conflict(match_id) do nothing;
  select * into existing from public.match_logs where match_id=incoming.match_id and owner_id=uid;
  if not found or row(existing.season,existing.round,existing.home_club_id,existing.away_club_id,existing.home_goals,existing.away_goals,existing.manager_rating,existing.outcome,existing.status)
      is distinct from row(incoming.season,incoming.round,incoming.home_club_id,incoming.away_club_id,incoming.home_goals,incoming.away_goals,incoming.manager_rating,incoming.outcome,incoming.status) then
    raise exception 'Cloud match log identity conflict' using errcode='23505';
  end if;
end; $$;
revoke all on function public.record_my_match_checked(jsonb,timestamptz) from public, anon, authenticated;
grant execute on function public.record_my_match_checked(jsonb,timestamptz) to authenticated;
-- Keep the preexisting INSERT permission for compatibility with older clients.
-- This guard applies to updated RC17 clients, not old direct INSERT callers.
commit;
