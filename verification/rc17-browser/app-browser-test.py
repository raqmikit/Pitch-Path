"""Full React UI acceptance against disposable loopback Supabase only."""
import os, json, re, secrets, uuid, urllib.parse
from playwright.sync_api import sync_playwright, expect

APP='http://127.0.0.1:4173'
API='http://127.0.0.1:54321'
KEY=os.environ['PITCH_TEST_ANON_KEY']
assert KEY.startswith('sb_publishable_') or len(KEY.split('.'))==3
if not KEY.startswith('sb_publishable_'):
    import base64
    part=KEY.split('.')[1]
    assert json.loads(base64.urlsafe_b64decode(part+'='*(-len(part)%4)))['role']=='anon'
BASE='fcl_manager_career_v2'
EMAIL='pitch-browser-'+uuid.uuid4().hex+'@example.test'
PASSWORD=secrets.token_urlsafe(24)
NAME='RC173-'+uuid.uuid4().hex[:8]
def button(page,name):
    return page.get_by_role('button',name=name,exact=True)
def ready(page):
    expect(page.get_by_text('جاري استرجاع المسيرة السحابية، يرجى الانتظار...',exact=True)).to_have_count(0,timeout=120000)
def sign(page,signup=False):
    button(page,'تسجيل الدخول').click()
    dialog=page.get_by_role('dialog',name='الحساب')
    if signup: button(dialog,'حساب جديد').click()
    dialog.get_by_label('البريد الإلكتروني').fill(EMAIL)
    dialog.get_by_label('كلمة المرور').fill(PASSWORD)
    button(dialog,'إنشاء حساب' if signup else 'دخول').click()
    expect(dialog).to_have_count(0,timeout=60000)
    expect(button(page,'تسجيل الخروج')).to_be_visible(timeout=60000)
    ready(page)
def create(page,name):
    button(page,'بدء مسيرة مدرب جديدة').click()
    page.locator('#coach-first').fill(name)
    for label in ['التالي: اختيار القارة','التالي: اختيار البلد','التالي: الدوري والدرجة','التالي: اختيار الفريق','توقيع العقد وبدء المسيرة']:
        button(page,label).click()
    expect(page.locator('.pp-workspace')).to_be_visible(timeout=120000)
def session(page):
    return page.evaluate("""() => {
      const k=Object.keys(localStorage).find(k=>k.startsWith('sb-') && k.endsWith('-auth-token'));
      if(!k) return null;
      const s=JSON.parse(localStorage.getItem(k)); return {uid:s.user.id,token:s.access_token};
    }""")
def journal(page,uid):
    return page.evaluate("(k)=>JSON.parse(localStorage.getItem(k))",BASE+':'+uid)
def wait_clean(page,uid):
    page.wait_for_function("""k=>{const v=JSON.parse(localStorage.getItem(k));return v?.state && v.dirty===false && v.logs.length===0 && typeof v.base==='string'}""",arg=BASE+':'+uid,timeout=120000)
def cloud(page,uid):
    s=session(page)
    assert s and s['uid']==uid
    response=page.context.request.get(API+'/rest/v1/manager_careers',params={'owner_id':'eq.'+uid,'select':'state,updated_at'},headers={'apikey':KEY,'Authorization':'Bearer '+s['token']},timeout=30000)
    assert response.ok, 'Cloud read failed: HTTP '+str(response.status)
    rows=response.json()
    assert len(rows)==1
    return rows[0]
def compare(page,uid):
    wait_clean(page,uid)
    local=journal(page,uid)
    remote=cloud(page,uid)
    assert local['base']==remote['updated_at'], 'Revision mismatch'
    assert local['state']==remote['state'], 'Cloud and local snapshots differ'
    return local
def theme(page):
    b=page.get_by_role('button',name=re.compile('التبديل للوضع (الفاتح|الداكن)'))
    expect(b).to_be_visible()
    b.click()
def context(browser, **overrides):
    c=browser.new_context(**({'viewport':{'width':1440,'height':960},'service_workers':'block'}|overrides))
    offline={'rest':False}
    forbidden=[]
    errors=[]
    def route(r):
        u=urllib.parse.urlsplit(r.request.url)
        if u.scheme=='http' and u.hostname=='127.0.0.1' and u.port in (4173,54321):
            if offline['rest'] and u.port==54321 and u.path.startswith('/rest/v1/'):
                r.abort('internetdisconnected')
            else: r.continue_()
        else:
            # Assets from external CDNs are intentionally denied; any external API request is a failure.
            if r.request.resource_type in ('xhr','fetch','websocket') or 'supabase.co' in (u.hostname or ''):
                forbidden.append((u.hostname,r.request.resource_type))
            r.abort('blockedbyclient')
    c.route('**/*',route)
    def onpage(p):
        p.on('pageerror',lambda e:errors.append(str(e).splitlines()[0][:300]))
    c.on('page',onpage)
    return c,offline,forbidden,errors
if __name__ == '__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=['--disable-dev-shm-usage'])
        print('Chromium',browser.version,flush=True)
        c,offline,forbidden,errors=context(browser)
        a=c.new_page()
        a.goto(APP,wait_until='domcontentloaded')
        ready(a)
        assert a.evaluate('isSecureContext && !!navigator.locks')
        sign(a,True)
        s=session(a); assert s
        uid=s['uid']
        create(a,NAME)
        first=compare(a,uid)
        assert first['state']['coach']['firstName']==NAME
        print('PASS React signup, five-step wizard, genuine atomic cloud save and local journal',flush=True)
        b=c.new_page(); b.goto(APP,wait_until='domcontentloaded')
        expect(b.get_by_role('alert').filter(has_text='الحفظ مقفل')).to_be_visible(timeout=60000)
        before=journal(a,uid)
        button(b,'متابعة المسيرة').click()
        expect(b.locator('.pp-workspace')).to_have_count(0)
        assert journal(a,uid)==before
        print('PASS actual second tab blocked; journal unchanged',flush=True)
        b.close()
        offline['rest']=True
        theme(a)
        a.wait_for_function("""k=>JSON.parse(localStorage.getItem(k))?.dirty===true""",arg=BASE+':'+uid,timeout=30000)
        dirty=journal(a,uid)
        assert dirty['state']!=first['state']
        a.close()
        a=c.new_page();a.goto(APP,wait_until='domcontentloaded')
        ready(a)
        expect(button(a,'متابعة المسيرة')).to_be_visible(timeout=60000)
        assert journal(a,uid)['state']==dirty['state'] and journal(a,uid)['dirty']
        print('PASS offline save survives closing writer and reopening real UI',flush=True)
        offline['rest']=False
        a.evaluate("window.dispatchEvent(new Event('online'))")
        final=compare(a,uid)
        assert final['state']==dirty['state']
        assert final['base']!=first['base']
        print('PASS online retry flushes journal to real Supabase',flush=True)
        button(a,'تسجيل الخروج').click()
        expect(button(a,'تسجيل الدخول')).to_be_visible(timeout=60000)
        ready(a)
        c.close()
        d,off2,forbidden2,errors2=context(browser)
        q=d.new_page();q.goto(APP,wait_until='domcontentloaded');ready(q)
        assert q.evaluate("(k)=>localStorage.getItem(k)===null",BASE+':'+uid)
        sign(q)
        restored=compare(q,uid)
        assert restored['state']==final['state'] and restored['base']==final['base']
        button(q,'متابعة المسيرة').click()
        expect(q.locator('.pp-workspace')).to_be_visible(timeout=60000)
        print('PASS fresh browser context login restores cloud career and opens manager hub',flush=True)
        assert not forbidden+forbidden2, 'Forbidden external API requests: '+str(forbidden+forbidden2)
        assert not errors+errors2, 'Unhandled page errors: '+str(errors+errors2)
        d.close();browser.close()
        print('PASS React browser acceptance; no external API traffic or unhandled page errors',flush=True)
