"""Actual squad page on isolated Supabase. Read-only overview interactions."""
import pathlib, runpy
from playwright.sync_api import sync_playwright, expect
h=runpy.run_path(str(pathlib.Path(__file__).with_name('app-browser-test.py')))
APP=h['APP'];button,ready,sign,create,session,context,compare=map(h.get,('button','ready','sign','create','session','context','compare'))
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--disable-dev-shm-usage'])
    c,offline,forbidden,errors=context(browser)
    page=c.new_page();page.goto(APP,wait_until='domcontentloaded');ready(page);sign(page,True);uid=session(page)['uid'];create(page,'Squad QA')
    before=compare(page,uid)
    players=before['state']['squad']
    button(page,'الفريق والتكتيك').click()
    page.get_by_role('tab',name='قائمة الفريق',exact=True).click()
    region=page.get_by_role('region',name='نظرة عامة على الفريق')
    expect(region).to_be_visible()
    cards=region.get_by_test_id('squad-overview-player')
    expect(cards).to_have_count(len(players))
    region.get_by_label('المركز',exact=True).select_option('GK')
    expect(cards).to_have_count(sum(x['role']=='GK' for x in players))
    region.get_by_label('المركز',exact=True).select_option('all')
    region.get_by_label('حالة اللاعب',exact=True).select_option('starter')
    expect(cards).to_have_count(sum(x['isStarter'] for x in players))
    button(region,'إعادة ضبط الفلاتر').click()
    region.get_by_label('البحث عن لاعب',exact=True).fill('___no_player___')
    expect(cards).to_have_count(0)
    button(region,'إعادة ضبط الفلاتر').click()
    expect(cards).to_have_count(len(players))
    for name in ['التشكيلة والملعب (18 خطة)','الأدوار والتعليمات (41 دوراً)','الكرات الثابتة','التدريب الأسبوعي والأكاديمية']:
        expect(page.get_by_role('tab',name=name,exact=True)).to_be_visible()
    page.set_viewport_size({'width':390,'height':844})
    expect(region).to_be_visible()
    expect(cards).to_have_count(len(players))
    assert compare(page,uid)['state']==before['state']
    assert not forbidden and not errors
    print('PASS Squad Hub real roster, filters, mobile rendering, preserved tactical tabs and unchanged cloud state',flush=True)
    c.close();browser.close()
