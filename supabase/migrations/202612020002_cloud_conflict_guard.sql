begin;
create or replace function public.save_my_career_checked(career jsonb, hof jsonb, expected_updated_at timestamptz)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare uid text := auth.uid()::text; actual timestamptz; result timestamptz;
begin
 if uid is null or career->>'owner_id' is distinct from uid or hof->>'owner_id' is distinct from uid then raise exception 'Owner mismatch' using errcode='42501'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid,0));
 select updated_at into actual from public.manager_careers where owner_id=uid;
 if actual is distinct from expected_updated_at then raise exception 'Cloud conflict: reload latest career' using errcode='40001'; end if;
 perform public.save_my_career(career,hof);
 select updated_at into result from public.manager_careers where owner_id=uid;
 return result;
end; $$;
revoke all on function public.save_my_career_checked(jsonb,jsonb,timestamptz) from public, anon, authenticated;
grant execute on function public.save_my_career_checked(jsonb,jsonb,timestamptz) to authenticated;
-- Old clients cannot bypass the conflict guard.
revoke execute on function public.save_my_career(jsonb,jsonb) from public, anon, authenticated;
commit;
