"""Actual Squad Hub filters and mutations, including lazy tactics initialization and cloud restore."""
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
    # Actual game mutations through existing App commitCareer and real local Supabase.
    def card(pid): return region.locator('[data-player-id="'+pid+'"]')
    def slots(snapshot): return snapshot['state']['board']['advancedTactics']['slots']
    def invariant(snapshot):
        ids=[s['playerId'] for s in slots(snapshot)]
        assert len(ids)==11 and all(ids) and len(set(ids))==11
        assert set(ids)=={p['id'] for p in snapshot['state']['squad'] if p['isStarter']}
    # The career wizard deliberately persists no advancedTactics until the first
    # tactical edit. Do not require a read-only visit to create a cloud revision.
    assert compare(page,uid)['state']==before['state']
    initial_starters=[p['id'] for p in players if p['isStarter']]
    assert len(initial_starters)==len(set(initial_starters))==11
    if before['state']['board'].get('advancedTactics') is not None:
        invariant(before)
    starter=next(p for p in players if p['isStarter'] and p['role']!='GK')
    button(card(starter['id']),'إدارة المركز والتشكيلة').click()
    replacement=card(starter['id']).get_by_label('البديل من الدكة',exact=True)
    pid=replacement.locator('option').nth(1).get_attribute('value')
    assert pid
    replacement.select_option(pid)
    button(card(starter['id']),'إلى الدكة مع البديل').click()
    replaced=compare(page,uid);invariant(replaced)
    assert replaced['base']!=before['base']
    assert slots(replaced), 'First actual Squad Hub action must persist advanced tactics'
    assert starter['id'] not in {s['playerId'] for s in slots(replaced)}
    assert not next(p for p in replaced['state']['squad'] if p['id']==starter['id'])['isStarter']
    assert next(p for p in replaced['state']['squad'] if p['id']==pid)['isStarter']
    # Explicitly bring the outgoing player back in, then swap two occupied field slots.
    editor=card(starter['id'])
    dest=editor.get_by_label('المركز المستهدف',exact=True)
    index=next(s['slotIndex'] for s in slots(replaced) if s['playerId']==pid)
    dest.select_option(str(index))
    button(editor,'تأكيد الإشراك').click()
    selected=compare(page,uid);invariant(selected)
    assert selected['base']!=replaced['base']
    assert slots(selected)[index]['playerId']==starter['id']
    other=next(s['slotIndex'] for s in slots(selected) if s['slotIndex']!=index and s['slotIndex']!=0)
    editor.get_by_label('المركز المستهدف',exact=True).select_option(str(other))
    button(editor,'تأكيد تغيير المركز').click()
    moved=compare(page,uid);invariant(moved)
    assert moved['base']!=selected['base']
    assert slots(moved)[other]['playerId']==starter['id']
    assert slots(moved)[index]['playerId']==slots(selected)[other]['playerId']
    instructions={'shootFrequency':('التسديد','more'),'dribbleFrequency':('المراوغة','less'),'passRisk':('مخاطرة التمرير','risky'),'positioning':('التمركز','roam'),'widthBehavior':('العرض','stay_wider'),'pressIntensity':('شدة الضغط','urgent')}
    latest=moved
    for key,(label,value) in instructions.items():
        control=editor.get_by_label(label,exact=True)
        control.select_option(value)
        latest=compare(page,uid);invariant(latest)
        assert slots(latest)[other]['instructions'][key]==value
    editor.get_by_label('رقابة لصيقة',exact=True).check()
    latest=compare(page,uid);invariant(latest)
    assert slots(latest)[other]['instructions']['markTighter']
    for key,(_,value) in instructions.items(): assert slots(latest)[other]['instructions'][key]==value
    # Reload actual saved state on a fresh browser context.
    c.close()
    c,off2,forbidden2,errors2=context(browser)
    page=c.new_page();page.goto(APP,wait_until='domcontentloaded');ready(page);sign(page)
    assert compare(page,uid)['state']==latest['state']
    button(page,'متابعة المسيرة').click()
    button(page,'الفريق والتكتيك').click()
    page.get_by_role('tab',name='قائمة الفريق',exact=True).click()
    region=page.get_by_role('region',name='نظرة عامة على الفريق')
    cards=region.get_by_test_id('squad-overview-player')
    page.set_viewport_size({'width':390,'height':844})
    expect(region).to_be_visible()
    expect(cards).to_have_count(len(players))
    assert compare(page,uid)['state']==latest['state']
    assert not forbidden+forbidden2 and not errors+errors2
    print('PASS Squad Hub real roster, filters, bench replacement, position swap, seven instructions, mobile rendering and fresh-device cloud restore',flush=True)
    c.close();browser.close()
