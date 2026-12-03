-- UNEXECUTED: apply schema and all six migrations in isolated authorized test DB.
-- Run rc17_atomic_commit.sql as well to confirm nested RPCs still work.
\if :{?isolated_test}
  \if :isolated_test
  \else
    \quit 1
  \endif
\else
  \quit 1
\endif
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','95b80103-148c-43f2-989d-59468790ab24',true);
select set_config('request.jwt.claims','{"sub":"95b80103-148c-43f2-989d-59468790ab24","role":"authenticated"}',true);
do $$
begin
  if has_table_privilege('authenticated','public.match_logs','INSERT') or has_table_privilege('anon','public.match_logs','INSERT') then raise exception 'Direct match insert still permitted'; end if;
  if has_function_privilege('authenticated','public.save_my_career_checked(jsonb,jsonb,timestamptz)','EXECUTE') then raise exception 'Split save still executable'; end if;
  if has_function_privilege('authenticated','public.record_my_match_checked(jsonb,timestamptz)','EXECUTE') then raise exception 'Split match still executable'; end if;
  if not has_function_privilege('authenticated','public.commit_my_career_matches(jsonb,jsonb,timestamptz,jsonb)','EXECUTE') then raise exception 'Atomic RPC not executable'; end if;
  if not has_table_privilege('authenticated','public.match_logs','SELECT') then raise exception 'Read access lost'; end if;
  if has_function_privilege('anon','public.commit_my_career_matches(jsonb,jsonb,timestamptz,jsonb)','EXECUTE') then raise exception 'Anonymous atomic RPC'; end if;
  begin
    perform public.record_my_match_checked('{}',null); raise exception 'Legacy split match unexpectedly callable';
  exception when insufficient_privilege then null; end;
  begin
    perform public.save_my_career_checked('{}','{}',null); raise exception 'Legacy split save unexpectedly callable';
  exception when insufficient_privilege then null; end;
  raise notice 'Legacy write permissions blocked; private reads retained';
end $$;
rollback;
