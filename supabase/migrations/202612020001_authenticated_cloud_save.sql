-- Apply after the existing schema and atomic save migration. No data deletion.
begin;
alter table public.manager_careers enable row level security;
alter table public.match_logs enable row level security;
alter table public.career_save_history enable row level security;
alter table public.hall_of_fame enable row level security;
revoke all on public.manager_careers, public.match_logs, public.career_save_history, public.hall_of_fame from anon, authenticated;
grant select on public.manager_careers, public.match_logs to authenticated;
grant insert on public.match_logs to authenticated;
grant select on public.hall_of_fame to anon, authenticated;
drop policy if exists career_read_own on public.manager_careers;
create policy career_read_own on public.manager_careers for select to authenticated using (owner_id = (select auth.uid())::text);
drop policy if exists match_read_own on public.match_logs;
create policy match_read_own on public.match_logs for select to authenticated using (owner_id = (select auth.uid())::text);
drop policy if exists match_insert_own on public.match_logs;
create policy match_insert_own on public.match_logs for insert to authenticated with check (owner_id = (select auth.uid())::text);
create or replace function public.save_my_career(career jsonb, hof jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare uid text := auth.uid()::text;
begin
 if uid is null or career->>'owner_id' is distinct from uid or hof->>'owner_id' is distinct from uid then raise exception 'Owner mismatch' using errcode='42501'; end if;
 if jsonb_typeof(career->'state') is distinct from 'object' or career->'state'->>'version' is distinct from '2' or jsonb_typeof(career->'state'->'squad') is distinct from 'array' or jsonb_typeof(career->'state'->'coach') is distinct from 'object' then raise exception 'Invalid career'; end if;
 if octet_length(career::text)>5000000 or octet_length(hof::text)>16000 then raise exception 'Payload too large'; end if;
 perform public.save_career_atomic(career || jsonb_build_object('updated_at',now()), hof || jsonb_build_object('updated_at',now(),'visibility','public'));
end; $$;
revoke all on function public.save_my_career(jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.save_my_career(jsonb,jsonb) to authenticated;
commit;
