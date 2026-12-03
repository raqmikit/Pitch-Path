"""RC17.4: instant-simulation-only UI season progression, no injected game state, loopback only.
Runs the accepted RC17.3 suite first, then continues that synthetic account.
All game mutations use real UI buttons. API requests are read-only assertions.
"""
import pathlib, runpy, re, sys
from datetime import date, timedelta
from playwright.sync_api import sync_playwright, expect

helpers=runpy.run_path(str(pathlib.Path(__file__).with_name('app-browser-test.py')), run_name='__main__')
APP,API,KEY=map(helpers.get,('APP','API','KEY'))
button,ready,sign,session,context,compare,journal=map(helpers.get,('button','ready','sign','session','context','compare','journal'))
def logs(page,uid):
    token=session(page)['token']
    response=page.context.request.get(API+'/rest/v1/match_logs',params={'owner_id':'eq.'+uid,'select':'match_id,season,round,home_club_id,away_club_id,home_goals,away_goals'},headers={'apikey':KEY,'Authorization':'Bearer '+token},timeout=30000)
    assert response.ok, 'Match log read HTTP '+str(response.status)
    rows=response.json()
    assert len({r['match_id'] for r in rows})==len(rows), 'Duplicate cloud match IDs'
    return rows
def ledger(state):
    entries=state['board'].get('competitionFinance',[])
    ids=[e['id'] for e in entries]
    assert len(ids)==len(set(ids)), 'Duplicate finance credits'
    return set(ids)
def match_detail(state,summary):
    matches=[d for d in state['board'].get('competitionMatchDetails',[]) if d['fixtureId']==summary['fixtureId']]
    assert len(matches)==1, 'Match statistics missing or duplicated'
    assert (matches[0]['homeGoals'],matches[0]['awayGoals'])==(summary['homeGoals'],summary['awayGoals'])
def assert_saved_match(page,uid,before,after):
    state=after['state']; summary=state['lastMatch']
    assert state['coach']['careerMatches']==before['state']['coach']['careerMatches']+1
    assert summary['fixtureId']
    match_detail(state,summary)
    rows=logs(page,uid)
    assert len(rows)==state['coach']['careerMatches'], 'One persisted match per completed career match required'
    assert any((r['season'],r['round'],r['home_club_id'],r['away_club_id'],r['home_goals'],r['away_goals'])==(state['season'],summary['round'],summary['homeClubId'],summary['awayClubId'],summary['homeGoals'],summary['awayGoals']) for r in rows), 'Real score missing from cloud'
    assert ledger(before['state']).issubset(ledger(state))
    return summary
def calendar_date(state):
    # Only calculate a fallback for legacy clocks missing a stored date.
    # Observe explicit timestamps independently of engine validation so a
    # bad horizon cannot hide a real backward clock movement.
    season=state['season']
    first=date(2026+max(0,season-1),8,15)
    first+=timedelta(days=(5-first.weekday())%7)
    def league_date(round_number):
        r=max(0,round_number-1)
        return first+timedelta(days=r*7-(r//5)*3)
    clock=state['board'].get('clock') or {}
    stored=clock.get('date')
    if stored is not None:
        assert re.fullmatch(r'\d{4}-\d{2}-\d{2}',stored), 'Malformed stored calendar date'
        return date.fromisoformat(stored)
    return league_date(state['currentRound'])-timedelta(days=max(0,5-clock.get('dayIndex',0)))

def visible(loc):
    return loc.count()>0 and loc.first.is_visible()
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--disable-dev-shm-usage'])
    c,offline,forbidden,errors=context(browser)
    page=c.new_page();page.goto(APP,wait_until='domcontentloaded');ready(page);sign(page)
    uid=session(page)['uid']; first=compare(page,uid)
    assert first['state']['season']==1 and first['state']['coach']['careerMatches']==0
    button(page,'متابعة المسيرة').click()
    dashboard=page.get_by_role('region',name='المباراة القادمة')
    expect(dashboard).to_be_visible(timeout=60000)
    print('PASS RC17.4 cloud-restored career entered through actual UI',flush=True)
    state=first; played=0; advanced=0; completed=False
    for step in range(240):
        if visible(page.locator('.pp-job-screen')):
            raise AssertionError('Career dismissed before season completion; inspect deterministic scenario')
        recap=page.get_by_role('dialog',name='حصيلة نهاية الموسم')
        if visible(recap):
            assert state['state']['pendingSeasonRecap'], 'Season modal without recap'
            assert all(f['played'] for f in state['state']['fixtures']), 'Season rollover before fixtures completed'
            assert played>=state['state']['totalRounds'], 'Incomplete managed match coverage'
            button(recap,'انطلاق الموسم 2').click()
            next_state=compare(page,uid)
            assert next_state['state']['season']==2 and next_state['state']['currentRound']==1
            assert next_state['state']['coach']['careerMatches']==state['state']['coach']['careerMatches']
            assert any(h['season']==1 for h in next_state['state']['board']['competitionHistory'])
            assert any(h['season']==1 for h in next_state['state']['board']['competitionStatisticsHistory'])
            assert len(logs(page,uid))==played
            ledger(next_state['state'])
            state=next_state; completed=True
            print('PASS UI season rollover, archived results/statistics, durable cloud state',flush=True)
            break
        report=page.get_by_role('dialog',name='تقرير نهاية المباراة')
        if visible(report):
            report.get_by_role('button',name=re.compile('^(متابعة المسيرة|عرض حصيلة الموسم)$')).click()
            continue
        expect(dashboard).to_be_visible(timeout=60000)
        season_button=button(dashboard,'عرض حصيلة الموسم')
        if visible(season_button):
            season_button.click();continue
        advance=button(dashboard,'التقدم إلى موعد المباراة')
        world=button(dashboard,'استكمال الموسم العالمي')
        simulate=button(dashboard,'محاكاة تكتيكية فورية')
        before=state
        if visible(advance) or visible(world):
            (advance if visible(advance) else world).click()
            state=compare(page,uid)
            assert state['base']!=before['base'], 'Calendar advance did not save'
            assert state['state']['coach']['careerMatches']==before['state']['coach']['careerMatches'], 'Calendar advance played managed match without consent'
            assert calendar_date(state['state'])>=calendar_date(before['state']), f"Calendar moved backwards: {calendar_date(before['state'])} -> {calendar_date(state['state'])}; round {before['state']['currentRound']} -> {state['state']['currentRound']}; played={played}; action={step}"
            advanced+=1
        elif visible(simulate):
            simulate.click()
            state=compare(page,uid)
            assert state['base']!=before['base'], 'Match action did not advance saved revision'
            if state['state']['coach']['careerMatches']!=before['state']['coach']['careerMatches']:
                summary=assert_saved_match(page,uid,before,state)
                played+=1
                if played==1:
                    print('PASS actual managed match, score/statistics/finance and one cloud log',flush=True)
                    report.get_by_role('button',name=re.compile('^(متابعة المسيرة|عرض حصيلة الموسم)$')).click()
                    page.reload(wait_until='domcontentloaded');ready(page)
                    assert compare(page,uid)['state']==state['state']
                    assert len(logs(page,uid))==1
                    button(page,'متابعة المسيرة').click()
                    print('PASS reload after match preserves result and does not duplicate rewards/log',flush=True)
                elif played%5==0:
                    print(f"RC17.4 managed matches persisted: {played}; date={calendar_date(state['state'])}; round={state['state']['currentRound']}",flush=True)
        else:
            raise AssertionError('No valid UI action for season progression')
    assert completed, 'Season not completed within 240 UI actions'
    assert played>0 and advanced>0
    c.close()
    d,off2,forbidden2,errors2=context(browser)
    q=d.new_page();q.goto(APP,wait_until='domcontentloaded');ready(q);sign(q)
    restored=compare(q,uid)
    assert restored['state']==state['state'] and restored['base']==state['base']
    assert len(logs(q,uid))==played
    assert not forbidden+forbidden2, 'Forbidden external API requests'
    assert not errors+errors2, 'Unhandled browser errors: '+str(errors+errors2)
    print(f'PASS RC17.4 fresh-device season 2 restore: {played} managed matches, {advanced} calendar advances',flush=True)
    if '--post-rollover' in sys.argv:
        # Continue the actual restored career; prove season 2 is playable, not merely displayed.
        baseline=restored
        old_rows={r['match_id']:r for r in logs(q,uid)}
        assert all(r['season']==1 for r in old_rows.values())
        history=baseline['state']['board']['competitionHistory']
        statistics=baseline['state']['board']['competitionStatisticsHistory']
        button(q,'متابعة المسيرة').click()
        dash=q.get_by_role('region',name='المباراة القادمة')
        expect(dash).to_be_visible(timeout=60000)
        for _ in range(30):
            before=restored
            adv=button(dash,'التقدم إلى موعد المباراة')
            sim=button(dash,'محاكاة تكتيكية فورية')
            if visible(adv):
                adv.click()
                restored=compare(q,uid)
                assert restored['base']!=before['base']
                assert calendar_date(restored['state'])>=calendar_date(before['state'])
                assert restored['state']['coach']['careerMatches']==before['state']['coach']['careerMatches']
            elif visible(sim):
                sim.click()
                restored=compare(q,uid)
                assert restored['base']!=before['base']
                if restored['state']['coach']['careerMatches']>before['state']['coach']['careerMatches']:
                    assert_saved_match(q,uid,before,restored)
                    break
            else:
                raise AssertionError('No season 2 progression action')
        else:
            raise AssertionError('First season 2 managed match not completed within 30 actions')
        assert restored['state']['season']==2
        assert restored['state']['coach']['careerMatches']==played+1
        assert restored['state']['board']['competitionHistory']==history
        assert restored['state']['board']['competitionStatisticsHistory']==statistics
        new_rows={r['match_id']:r for r in logs(q,uid)}
        assert all(new_rows.get(k)==v for k,v in old_rows.items())
        added=[v for k,v in new_rows.items() if k not in old_rows]
        assert len(added)==1 and added[0]['season']==2
        assert ledger(baseline['state']).issubset(ledger(restored['state']))
        report=q.get_by_role('dialog',name='تقرير نهاية المباراة')
        expect(report).to_be_visible(timeout=60000)
        button(report,'متابعة المسيرة').click()
        d.close()
        e,off3,forbidden3,errors3=context(browser)
        fresh=e.new_page();fresh.goto(APP,wait_until='domcontentloaded');ready(fresh);sign(fresh)
        saved=compare(fresh,uid)
        assert saved['state']==restored['state'] and saved['base']==restored['base']
        assert {r['match_id']:r for r in logs(fresh,uid)}==new_rows
        assert not forbidden+forbidden2+forbidden3
        assert not errors+errors2+errors3
        print(f'PASS RC18.1 first season 2 match after real rollover; {played+1} total matches, prior receipts/history/statistics intact, fresh-device restore',flush=True)
        e.close()
    else:
        d.close()
    browser.close()
