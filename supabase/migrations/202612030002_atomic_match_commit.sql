-- RC17 candidate: apply only after the previous four migrations in a test project.
begin;
create table if not exists public.career_match_identities (
  owner_id text not null references public.manager_careers(owner_id) on delete cascade,
  career_scope text not null,
  season integer not null,
  fixture_id text not null,
  home_club_id text not null,
  away_club_id text not null,
  match_id text not null unique references public.match_logs(match_id) on delete cascade,
  primary key(owner_id,career_scope,season,fixture_id,home_club_id,away_club_id)
);
alter table public.career_match_identities enable row level security;
revoke all on public.career_match_identities from public, anon, authenticated;
create or replace function public.commit_my_career_matches(career jsonb, hof jsonb, expected_updated_at timestamptz, match_entries jsonb)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare
  uid text := auth.uid()::text;
  actual timestamptz;
  current_state jsonb;
  prior_revision timestamptz;
  entry jsonb;
  match_row jsonb;
  scope text;
  fixture text;
  chosen_id text;
  incoming public.match_logs%rowtype;
begin
  if uid is null or career->>'owner_id' is distinct from uid or hof->>'owner_id' is distinct from uid then
    raise exception 'Owner mismatch' using errcode='42501';
  end if;
  if jsonb_typeof(match_entries) is distinct from 'array' or octet_length(match_entries::text)>5000000 then
    raise exception 'Invalid match batch' using errcode='22023';
  end if;
  if jsonb_typeof(career->'state') is distinct from 'object' or career->'state'->>'version' is distinct from '2' or jsonb_typeof(career->'state'->'squad') is distinct from 'array' or jsonb_typeof(career->'state'->'coach') is distinct from 'object' or octet_length(career::text)>5000000 or octet_length(hof::text)>16000 then
    raise exception 'Invalid career payload' using errcode='22023';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid,0));
  select updated_at,state into actual,current_state from public.manager_careers where owner_id=uid;
  if actual is distinct from expected_updated_at then
    raise exception 'Cloud conflict: reload latest career' using errcode='40001';
  end if;
  -- Same snapshot after a lost acknowledgement: do not create another history row.
  if actual is null or current_state is distinct from career->'state' then
    prior_revision := actual;
    actual := public.save_my_career_checked(career,hof,expected_updated_at);
    -- now() is the transaction start, not the commit time. Generate a strictly
    -- advancing revision under the owner lock (also for multiple calls in one tx).
    actual := greatest(pg_catalog.clock_timestamp(),coalesce(prior_revision + interval '1 microsecond',actual),actual);
    update public.manager_careers set updated_at=actual where owner_id=uid;
    update public.hall_of_fame set updated_at=actual where owner_id=uid;
  end if;
  for entry in select value from pg_catalog.jsonb_array_elements(match_entries) loop
    match_row := entry->'match_row'; scope := entry->>'career_scope'; fixture := entry->>'fixture_id';
    if match_row->>'owner_id' is distinct from uid then raise exception 'Owner mismatch' using errcode='42501'; end if;
    if jsonb_typeof(match_row) is distinct from 'object' or octet_length(match_row::text)>4096 or scope is null or (scope <> 'legacy' and scope !~ '^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$') or fixture is null or octet_length(fixture) not between 1 and 512 then
      raise exception 'Invalid match identity' using errcode='22023';
    end if;
    incoming := jsonb_populate_record(null::public.match_logs,match_row);
    if incoming.match_id is null or incoming.match_id !~ '^[a-zA-Z0-9_-]{1,200}$' or incoming.status is distinct from 'completed' then raise exception 'Invalid match event' using errcode='22023'; end if;
    select match_id into chosen_id from public.career_match_identities where owner_id=uid and career_scope=scope and season=incoming.season and fixture_id=fixture and home_club_id=incoming.home_club_id and away_club_id=incoming.away_club_id;
    chosen_id := coalesce(chosen_id,incoming.match_id);
    -- Existing checked function compares all persisted fields and rejects mismatches.
    perform public.record_my_match_checked(match_row || jsonb_build_object('match_id',chosen_id),actual);
    insert into public.career_match_identities(owner_id,career_scope,season,fixture_id,home_club_id,away_club_id,match_id)
    values(uid,scope,incoming.season,fixture,incoming.home_club_id,incoming.away_club_id,chosen_id)
    on conflict(owner_id,career_scope,season,fixture_id,home_club_id,away_club_id) do nothing;
  end loop;
  return actual;
end; $$;
revoke all on function public.commit_my_career_matches(jsonb,jsonb,timestamptz,jsonb) from public, anon, authenticated;
grant execute on function public.commit_my_career_matches(jsonb,jsonb,timestamptz,jsonb) to authenticated;
commit;
