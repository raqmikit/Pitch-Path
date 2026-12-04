"""Independent real 2D / 3D live match smoke acceptance on loopback.
Fresh synthetic career per invocation; no injected game state or external API.
Finish via the actual pause-menu simulation action after observing a live clock.
"""
import pathlib, runpy, sys, os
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
    # Manual edit before kickoff; use an actual eligible bench player.
    button(page,'الفريق والتكتيك').click()
    pitch=page.get_by_test_id('manual-pitch')
    expect(pitch).to_be_visible()
    initial=compare(page,uid)
    bench=page.get_by_test_id('manual-bench')
    available=next(p for p in initial['state']['squad'] if not p['isStarter'] and p['role']!='GK' and not p['injuredRounds'])
    slot=page.get_by_test_id('manual-slot-1')
    outgoing=slot.get_attribute('data-player-id')
    assert outgoing and outgoing!=available['id']
    slot.click()
    button(page.get_by_test_id('manual-slot-editor'),'إخلاء المركز إلى الدكة').click()
    incomplete=compare(page,uid)
    assert incomplete['state']['board']['advancedTactics']['slots'][1]['playerId'] is None
    button(page,'الرئيسية').click()
    expect(play).to_be_visible()
    play.click()
    expect(page.get_by_test_id('engine-3d-viewport')).to_have_count(0)
    assert compare(page,uid)['state']==incomplete['state']
    button(page,'الفريق والتكتيك').click()
    bench.locator('[data-player-id="'+available['id']+'"]').click()
    page.get_by_test_id('manual-slot-1').click()
    page.get_by_test_id('manual-slot-editor').get_by_label('شدة الضغط',exact=True).select_option('urgent')
    before=compare(page,uid)
    expected=before['state']['board']['advancedTactics']['slots']
    assert expected[1]['playerId']==available['id'] and expected[1]['instructions']['pressIntensity']=='urgent'
    button(page,'الرئيسية').click()
    expect(play).to_be_visible()
    play.click()
    viewport=page.get_by_test_id('engine-3d-viewport')
    expect(viewport).to_be_visible(timeout=60000)
    page.wait_for_function("""()=>JSON.parse(document.querySelector('[data-testid=engine-3d-viewport]')?.getAttribute('data-user-lineup')||'[]').length===11""",timeout=60000)
    import json
    observed=sorted(json.loads(viewport.get_attribute('data-user-lineup')),key=lambda x:x['slotIndex'])
    assert [x['playerId'] for x in observed]==[x['playerId'] for x in expected]
    assert observed[1]['assignment']['instructions']['pressIntensity']=='urgent'
    assert [x['assignment']['roleId'] for x in observed]==[x['roleId'] for x in expected]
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
    evidence=pathlib.Path(os.environ.get('PITCH_VISUAL_EVIDENCE','/tmp/pitch-visual-evidence'))
    evidence.mkdir(parents=True,exist_ok=True)
    page.screenshot(path=str(evidence/('live-match-'+mode+'.png')),animations='disabled')
    # Actual live rendering on a narrow portrait and short landscape viewport.
    for width,height in [(360,800),(844,390)]:
        page.set_viewport_size({'width':width,'height':height})
        expect(page.get_by_test_id('match-clock')).to_be_visible()
        dock=page.get_by_test_id('btn-toggle-dock')
        dock.click()
        panel=page.get_by_test_id('match-control-dock')
        expect(panel).to_be_visible()
        rect=panel.bounding_box()
        assert rect and rect['x']>=-1 and rect['x']+rect['width']<=width+1 and rect['y']>=-1 and rect['y']+rect['height']<=height+1, (mode,width,height,rect)
        panel.get_by_test_id('dock-tab-tactics').click()
        expect(panel.get_by_test_id('dock-tab-tactics')).to_be_visible()
        dock.click()
        expect(panel).to_have_count(0)
        if mode=='3d':
            radar=page.get_by_role('button',name='الخريطة',exact=True)
            expect(radar).to_be_visible()
            radar.click()
            expect(page.locator('.pp-radar-content')).to_be_visible()
            page.get_by_role('button',name='إغلاق الخريطة',exact=True).click()
            expect(page.locator('.pp-radar-content')).to_be_hidden()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    print('PASS mobile portrait and landscape live dock, radar and viewport',flush=True)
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
