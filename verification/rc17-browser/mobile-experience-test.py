"""Mobile management acceptance: real touch browser and actual local cloud journal."""
import pathlib,runpy
from playwright.sync_api import sync_playwright,expect
h=runpy.run_path(str(pathlib.Path(__file__).with_name('app-browser-test.py')))
APP=h['APP'];button,ready,sign,create,session,context,compare=map(h.get,('button','ready','sign','create','session','context','compare'))
def fit(page,tag):
    result=page.evaluate("""()=>({width:innerWidth,root:document.documentElement.scrollWidth,main:document.querySelector('.pp-main')?.getBoundingClientRect().width??0})""")
    assert result['root']<=result['width']+1 and result['main']<=result['width']+1,(tag,result)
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
    page.get_by_test_id('manual-bench').locator('[data-player-id="'+pid+'"]').tap()
    s.tap()
    filled=compare(page,uid);assert filled['state']['board']['advancedTactics']['slots'][1]['playerId']==pid
    goto('الرئيسية');goto('الفريق والتكتيك')
    expect(s).to_have_attribute('data-player-id',pid)
    assert compare(page,uid)['state']==filled['state']
    assert not forbidden and not errors,(forbidden,errors)
    print('PASS real touch signup/wizard, 12 management sections at 320/390/844 widths, quick nav/drawer, manual tap and cloud persistence',flush=True)
    c.close();browser.close()
