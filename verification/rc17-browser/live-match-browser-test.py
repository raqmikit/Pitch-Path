"""Independent real 2D / 3D live match smoke acceptance on loopback.
Fresh synthetic career per invocation; no injected game state or external API.
Finish via the actual pause-menu simulation action after observing a live clock.
"""
import pathlib, runpy, sys
from playwright.sync_api import sync_playwright, expect

assert len(sys.argv)==2 and sys.argv[1] in ('2d','3d')
mode=sys.argv[1]
h=runpy.run_path(str(pathlib.Path(__file__).with_name('app-browser-test.py')))
APP,API,KEY=map(h.get,('APP','API','KEY'))
button,ready,sign,create,session,context,compare=map(h.get,('button','ready','sign','create','session','context','compare'))

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--disable-dev-shm-usage','--enable-unsafe-swiftshader'])
    c,offline,forbidden,errors=context(browser)
    page=c.new_page();page.goto(APP,wait_until='domcontentloaded');ready(page)
    sign(page,True);uid=session(page)['uid'];create(page,'RC174-'+mode)
    initial=compare(page,uid)
    assert initial['state']['coach']['careerMatches']==0
    dashboard=page.get_by_role('region',name='المباراة القادمة')
    play=button(dashboard,'قيادة المباراة '+mode.upper())
    for _ in range(30):
        if play.count() and play.is_visible(): break
        button(dashboard,'التقدم إلى موعد المباراة').click()
        compare(page,uid)
    expect(play).to_be_visible(timeout=60000)
    before=compare(page,uid)
    play.click()
    viewport=page.get_by_test_id('engine-3d-viewport')
    expect(viewport).to_be_visible(timeout=60000)
    canvas=viewport.get_by_test_id('pitch-canvas')
    tactical=viewport.get_by_test_id('tactical-2d-canvas')
    if mode=='2d':
        expect(tactical).to_be_visible(timeout=60000)
        assert tactical.evaluate("(c)=>c.width>0 && c.height>0 && !!c.getContext('2d')")
    else:
        expect(canvas).to_be_visible(timeout=60000)
        expect(tactical).to_be_hidden(timeout=60000)
        assert canvas.evaluate("(c)=>{const gl=c.getContext('webgl2');return !!gl && !gl.isContextLost() && c.width>0 && c.height>0}"), 'Actual WebGL2 context required'
    page.wait_for_function("""()=>Array.from(document.querySelectorAll('[aria-label]')).some(e=>{const m=e.getAttribute('aria-label').match(/الدقيقة (\\d+)$/);return e.getAttribute('aria-label').startsWith('النتيجة ') && m && Number(m[1])>=1})""",timeout=90000)
    pause=page.get_by_role('button',name='إيقاف مؤقت (P)')
    pause.click()
    modal=page.get_by_role('dialog',name='المباراة متوقفة مؤقتاً')
    expect(modal).to_be_visible()
    button(modal,'استئناف المباراة').click()
    expect(modal).to_have_count(0)
    pause.click()
    expect(modal).to_be_visible()
    button(modal,'محاكاة باقي الدقائق فوراً').click()
    report=page.get_by_role('dialog',name='تقرير نهاية المباراة')
    expect(report).to_be_visible(timeout=120000)
    after=compare(page,uid);state=after['state'];summary=state['lastMatch']
    assert after['base']!=before['base']
    assert state['coach']['careerMatches']==before['state']['coach']['careerMatches']+1
    details=[d for d in state['board'].get('competitionMatchDetails',[]) if d['fixtureId']==summary['fixtureId']]
    assert len(details)==1 and (details[0]['homeGoals'],details[0]['awayGoals'])==(summary['homeGoals'],summary['awayGoals'])
    response=c.request.get(API+'/rest/v1/match_logs',params={'owner_id':'eq.'+uid,'select':'match_id,home_goals,away_goals'},headers={'apikey':KEY,'Authorization':'Bearer '+session(page)['token']},timeout=30000)
    assert response.ok
    rows=response.json()
    assert len(rows)==1 and (rows[0]['home_goals'],rows[0]['away_goals'])==(summary['homeGoals'],summary['awayGoals'])
    assert not forbidden, 'Forbidden external API requests'
    assert not errors, 'Unhandled page errors: '+str(errors)
    print('PASS independent '+mode.upper()+' live canvas, running match clock, pause/resume, finish and exact atomic cloud result',flush=True)
    c.close();browser.close()
