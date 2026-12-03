"""Mobile management acceptance: real touch browser and actual local cloud journal."""
import pathlib,runpy,os,base64,json
from playwright.sync_api import sync_playwright,expect
h=runpy.run_path(str(pathlib.Path(__file__).with_name('app-browser-test.py')))
APP=h['APP'];button,ready,sign,create,session,context,compare=map(h.get,('button','ready','sign','create','session','context','compare'))
def fit(page,tag):
    result=page.evaluate("""()=>({width:innerWidth,root:document.documentElement.scrollWidth,main:document.querySelector('.pp-main')?.getBoundingClientRect().width??0})""")
    assert result['root']<=result['width']+1 and result['main']<=result['width']+1,(tag,result)
# Record screenshots of the actual rendered application, never generated mockups.
evidence=pathlib.Path(os.environ.get('PITCH_VISUAL_EVIDENCE','/tmp/pitch-visual-evidence'))
evidence.mkdir(parents=True,exist_ok=True)
def capture(page,tag,selector=None):
    page.evaluate("document.fonts.ready")
    if selector:
        target=page.locator(selector).first
        expect(target).to_be_visible()
        target.scroll_into_view_if_needed()
        data=target.screenshot(path=str(evidence/(tag+'.jpg')),type='jpeg',quality=78,animations='disabled')
    else:
        page.evaluate("window.scrollTo(0,0)")
        data=page.screenshot(path=str(evidence/(tag+'.jpg')),type='jpeg',quality=78,animations='disabled')
    # JPEG evidence for review through the private Actions logs as well as the ZIP.
    encoded=base64.b64encode(data).decode('ascii')
    for i in range(0,len(encoded),4096):
        print('PP_VISUAL '+tag+' '+str(i//4096)+' '+encoded[i:i+4096],flush=True)
    print('PP_VISUAL_END '+tag+' '+str(len(encoded)),flush=True)

def check_pitch_geometry(page,tag):
    result=page.evaluate("""()=>{
      const pitch=document.querySelector('[data-testid=manual-pitch]');
      const p=pitch.getBoundingClientRect();
      const slots=[...pitch.querySelectorAll('[data-testid^=manual-slot-]')].map(e=>{
        const card=e.querySelector('[data-testid=game-player-card]')||e;const r=card.getBoundingClientRect();
        return {id:e.getAttribute('data-testid'),x:r.x-p.x,y:r.y-p.y,w:r.width,h:r.height};
      });
      const clipped=slots.filter(r=>r.x< -1||r.y< -1||r.x+r.w>p.width+1||r.y+r.h>p.height+1).map(r=>r.id);
      const overlaps=[];for(let i=0;i<slots.length;i++)for(let j=i+1;j<slots.length;j++){
        const a=slots[i],b=slots[j],w=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),h=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
        if(w>2&&h>2)overlaps.push([a.id,b.id,Math.round(w),Math.round(h)]);
      }
      return {width:p.width,height:p.height,slots,clipped,overlaps};
    }""")
    (evidence/(tag+'-geometry.json')).write_text(json.dumps(result,indent=2))
    print('PP_GEOMETRY '+tag+' '+json.dumps({k:v for k,v in result.items() if k!='slots'}),flush=True)
    return result

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--disable-dev-shm-usage','--enable-unsafe-swiftshader'])
    c,offline,forbidden,errors=context(browser,viewport={'width':360,'height':800},has_touch=True,is_mobile=True,device_scale_factor=1)
    page=c.new_page();page.goto(APP,wait_until='domcontentloaded');ready(page);fit(page,'title')
    sign(page,True);uid=session(page)['uid'];create(page,'Mobile QA')
    initial=compare(page,uid)
    expect(page.get_by_test_id('game-launcher').get_by_role('button')).to_have_count(6)
    button(page,'فتح الفريق والتكتيك').tap()
    expect(page.get_by_test_id('manual-pitch').get_by_test_id('game-player-card')).to_have_count(11)
    assert compare(page,uid)['state']==initial['state']
    nav=page.get_by_role('navigation',name='التنقل السريع')
    drawer=page.get_by_role('dialog',name='قائمة التنقل')
    expect(nav).to_be_visible()
    def goto(label):
        item=button(nav,label)
        if item.count():item.tap()
        else:
            button(nav,'المزيد').tap()
            expect(drawer).to_be_visible()
            button(drawer,label).tap()
            expect(drawer).to_have_count(0)
        expect(page.get_by_role('heading',name=label,exact=True).first).to_be_visible()
        fit(page,label)
    for width,height in [(320,700),(390,844),(844,390)]:
        page.set_viewport_size({'width':width,'height':height})
        for label in ['الرئيسية','البريد والرسائل','الأجندة واليوم','الفريق والتكتيك','تطوير اللاعبين','مركز التحليل','سوق الانتقالات','المسابقات','الإدارة والمالية','حياة المدرب','موسوعة العالم','الإعدادات والواقعية']:
            goto(label)
        expect(nav).to_be_visible()
    layout_errors=[]
    for width,height,orientation in [(390,844,'portrait'),(844,390,'landscape')]:
        page.set_viewport_size({'width':width,'height':height})
        goto('الرئيسية')
        capture(page,orientation+'-home')
        goto('الفريق والتكتيك')
        capture(page,orientation+'-pitch','.pp-lineup-arena')
        geometry=check_pitch_geometry(page,orientation+'-pitch')
        if geometry['clipped'] or geometry['overlaps']:layout_errors.append((orientation,geometry['clipped'],geometry['overlaps']))
        goto('المسابقات')
        button(page,'المباريات والنتائج').tap()
        capture(page,orientation+'-results','.pp-result-columns')
        goto('سوق الانتقالات')
        capture(page,orientation+'-market','.pp-market-card')
        goto('الإدارة والمالية')
        capture(page,orientation+'-campus','.pp-club-campus')
    goto('مركز التحليل')
    expect(page.get_by_test_id('opponent-intelligence')).to_be_visible()
    expect(page.get_by_test_id('opponent-intelligence').get_by_test_id('recorded-form')).to_have_count(3)
    assert compare(page,uid)['state']==initial['state']
    print('PASS RC20.0 opponent report and read-only navigation',flush=True)
    for width,height,orientation in [(390,844,'portrait'),(844,390,'landscape')]:
        page.set_viewport_size({'width':width,'height':height})
        panel=page.get_by_test_id('tactical-intelligence')
        expect(panel).to_be_visible()
        expect(panel.get_by_test_id('tactical-advice-coverage')).to_be_visible()
        fit(page,'tactical-intelligence-'+orientation)
        capture(page,orientation+'-tactical-intelligence','[data-testid=tactical-intelligence]')
        assert compare(page,uid)['state']==initial['state']
    print('PASS RC20.1 tactical advice rendered on both phone orientations; save unchanged',flush=True)
    for width,height,orientation in [(390,844,'portrait'),(844,390,'landscape')]:
        page.set_viewport_size({'width':width,'height':height})
        goto('الرئيسية')
        page.get_by_test_id('open-match-preparation').tap()
        prep=page.get_by_test_id('match-preparation')
        expect(prep).to_be_visible()
        expect(prep.get_by_test_id('preparation-lineup-count')).to_have_text('11/11')
        expect(prep.get_by_test_id('discipline-panel')).to_be_visible()
        expect(prep.get_by_test_id('discipline-suspended-count')).to_contain_text('0')
        capture(page,orientation+'-discipline','[data-testid=discipline-panel]')
        capture(page,orientation+'-match-preparation','[data-testid=match-preparation]')
        prep.get_by_test_id('preparation-go-development').tap()
        expect(page.get_by_role('heading',name='تطوير اللاعبين',exact=True).first).to_be_visible()
        goto('مركز التحليل')
        page.get_by_test_id('preparation-go-squad').tap()
        expect(page.get_by_test_id('manual-pitch')).to_be_visible()
        assert compare(page,uid)['state']==initial['state']
    print('PASS RC20.2 preparation navigation and unchanged save on both phone orientations',flush=True)
    assert not layout_errors,('Visual player card clipping/overlap',layout_errors)
    print('PASS RC19.2 screenshot evidence and standard formation card geometry in both orientations',flush=True)
    goto('الإدارة والمالية')
    expect(page.get_by_test_id('club-campus')).to_be_visible()
    goto('سوق الانتقالات')
    expect(page.locator('.pp-market-card').first.get_by_test_id('game-player-card')).to_be_visible()
    goto('المسابقات')
    button(page,'المباريات والنتائج').tap()
    expect(page.get_by_test_id('competition-result-columns')).to_be_visible()
    assert compare(page,uid)['state']==initial['state']
    page.set_viewport_size({'width':360,'height':800})
    goto('الفريق والتكتيك')
    pitch=page.get_by_test_id('manual-pitch');expect(pitch).to_be_visible()
    s=page.get_by_test_id('manual-slot-1')
    pid=s.get_attribute('data-player-id')
    s.tap()
    button(page.get_by_test_id('manual-slot-editor'),'إخلاء المركز إلى الدكة').tap()
    vacant=compare(page,uid);assert vacant['state']['board']['advancedTactics']['slots'][1]['playerId'] is None
    goto('مركز التحليل')
    expect(page.get_by_test_id('preparation-lineup-count')).to_have_text('10/11')
    expect(page.get_by_test_id('preparation-lineup-status')).to_contain_text('تحتاج')
    assert compare(page,uid)['state']==vacant['state']
    goto('الفريق والتكتيك')
    page.get_by_test_id('manual-bench').locator('[data-player-id="'+pid+'"]').tap()
    s.tap()
    filled=compare(page,uid);assert filled['state']['board']['advancedTactics']['slots'][1]['playerId']==pid
    goto('الرئيسية');goto('الفريق والتكتيك')
    expect(s).to_have_attribute('data-player-id',pid)
    assert compare(page,uid)['state']==filled['state']
    assert not forbidden and not errors,(forbidden,errors)
    print('PASS real touch signup/wizard, 12 management sections at 320/390/844 widths, quick nav/drawer, manual tap and cloud persistence',flush=True)
    c.close();browser.close()
