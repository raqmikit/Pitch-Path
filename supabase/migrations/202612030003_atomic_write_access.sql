-- RC17 candidate: only after atomic RPC migration, isolated test project first.
-- Do not alter or delete historical rows. Older split clients must upgrade.
begin;
revoke insert, update, delete, truncate on public.match_logs from public, anon, authenticated;
revoke insert, update, delete, truncate on public.manager_careers, public.hall_of_fame, public.career_save_history from public, anon, authenticated;
-- Keep functions defined for the SECURITY DEFINER atomic RPC to call as owner.
-- Direct clients must not bypass its transaction or logical identity map.
revoke execute on function public.save_my_career_checked(jsonb,jsonb,timestamptz) from public, anon, authenticated;
revoke execute on function public.record_my_match_checked(jsonb,timestamptz) from public, anon, authenticated;
revoke execute on function public.save_my_career(jsonb,jsonb) from public, anon, authenticated;
revoke execute on function public.save_career_atomic(jsonb,jsonb) from public, anon, authenticated;
revoke all on function public.commit_my_career_matches(jsonb,jsonb,timestamptz,jsonb) from public, anon, authenticated;
grant execute on function public.commit_my_career_matches(jsonb,jsonb,timestamptz,jsonb) to authenticated;
commit;
