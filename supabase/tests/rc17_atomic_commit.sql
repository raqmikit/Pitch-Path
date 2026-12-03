-- UNEXECUTED candidate integration test. Use a separate authorized Supabase test
-- database ONLY, after schema.sql + all five migrations. psql -v ON_ERROR_STOP=1
-- -v isolated_test=1 -f supabase/tests/rc17_atomic_commit.sql
\if :{?isolated_test}
  \if :isolated_test
  \else
    \echo 'Refusing: isolated_test must be true.'
    \quit 1
  \endif
\else
  \echo 'Refusing: pass -v isolated_test=1 only for an isolated test database.'
  \quit 1
\endif
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub','95b80103-148c-43f2-989d-59468790ab24',true);
select set_config('request.jwt.claims','{"sub":"95b80103-148c-43f2-989d-59468790ab24","role":"authenticated"}',true);
do $$
declare
  uid text := auth.uid()::text;
  state1 jsonb := '{"version":2,"coach":{},"squad":[],"syncCareerId":"ad6717bf-2b64-4daf-9c52-eac8ff446b83"}';
  state2 jsonb;
  career jsonb;
  hof jsonb;
  e jsonb;
  e2 jsonb;
  rev1 timestamptz;
  rev2 timestamptz;
  rev3 timestamptz;
  n int;
begin
  if uid is distinct from '95b80103-148c-43f2-989d-59468790ab24' then raise exception 'Synthetic auth failed'; end if;
  if exists(select 1 from public.manager_careers where owner_id=uid) then raise exception 'Synthetic owner already exists; aborting'; end if;
  career := jsonb_build_object('owner_id',uid,'version',2,'season',1,'current_round',1,'total_rounds',14,'continent_id','europe','country_id','spain','league_id','es-laliga','club_id','es-barcelona','coach_name','RC17 Test','state',state1);
  hof := jsonb_build_object('owner_id',uid,'coach_name','RC17 Test','club_id','es-barcelona','club_name','Barcelona','league_name','La Liga','continent_id','europe','reputation',50,'season',1,'career_wins',0,'career_matches',0,'trophies_count',0,'visibility','public');
  e := jsonb_build_object('career_scope',state1->>'syncCareerId','fixture_id','test:cup:1','match_row',jsonb_build_object('match_id',uid||'-1','owner_id',uid,'season',1,'round',1,'home_club_id','es-barcelona','away_club_id','es-realmadrid','home_goals',2,'away_goals',1,'manager_rating',8,'outcome','V','status','completed'));
  rev1 := public.commit_my_career_matches(career,hof,null,'[]');
  state2 := state1 || '{"currentRound":2}'; career := career || jsonb_build_object('state',state2,'current_round',2);
  -- Invalid second log must roll back both the first log and changed snapshot.
  begin
    perform public.commit_my_career_matches(career,hof,rev1,jsonb_build_array(e,e||'{"fixture_id":""}'));
    raise exception 'Expected invalid identity';
  exception when sqlstate '22023' then null;
  end;
  if (select state from public.manager_careers where owner_id=uid) is distinct from state1 then raise exception 'Partial state committed'; end if;
  if exists(select 1 from public.match_logs where owner_id=uid) then raise exception 'Partial match committed'; end if;
  rev2 := public.commit_my_career_matches(career,hof,rev1,jsonb_build_array(e));
  if rev2<=rev1 then raise exception 'Revision did not advance'; end if;
  e2 := jsonb_set(e,'{match_row,match_id}',to_jsonb(uid||'-2'));
  rev3 := public.commit_my_career_matches(career,hof,rev2,jsonb_build_array(e2));
  if rev3 is distinct from rev2 then raise exception 'Replay advanced revision'; end if;
  select count(*) into n from public.match_logs where owner_id=uid;
  if n<>1 then raise exception 'Duplicate logical fixture: %',n; end if;
  begin
    perform public.commit_my_career_matches(career,hof,rev1,'[]'); raise exception 'Expected stale revision rejection';
  exception when serialization_failure then null; end;
  begin
    perform public.commit_my_career_matches(career || jsonb_build_object('state',state2||'{"currentRound":3}'),hof,rev2,jsonb_build_array(jsonb_set(e2,'{match_row,home_goals}','5')));
    raise exception 'Expected conflicting score rejection';
  exception when unique_violation then null; end;
  if (select state from public.manager_careers where owner_id=uid) is distinct from state2 then raise exception 'Conflicting result changed snapshot'; end if;
  begin
    perform public.commit_my_career_matches(career||'{"owner_id":"wrong-owner"}',hof,rev2,'[]'); raise exception 'Expected owner rejection';
  exception when insufficient_privilege then null; end;
  if has_table_privilege('authenticated','public.career_match_identities','SELECT') then raise exception 'Identity table exposed'; end if;
  if has_function_privilege('anon','public.commit_my_career_matches(jsonb,jsonb,timestamptz,jsonb)','EXECUTE') then raise exception 'Anonymous execution permitted'; end if;
  raise notice 'RC17 atomic integration checks passed (transaction will be rolled back)';
end $$;
rollback;
