"""Real Chromium, one origin and two tabs; core TypeScript compiled without npm.
Not a full Vite/React UI or Supabase test. Browser contacts only the local harness."""
from pathlib import Path
import json, subprocess, tempfile, threading, http.server, functools
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
with tempfile.TemporaryDirectory(prefix='pitch-tabs-browser-') as td:
    dest=Path(td); compiled=dest/'compiled'; site=dest/'site'; site.mkdir()
    subprocess.run(['tsc','--project','checks/tsconfig.regression.json','--outDir',str(compiled)],cwd=root,check=True)
    modules=[]
    for path in sorted(compiled.rglob('*.js')):
        key='/'+str(path.relative_to(compiled)).replace('\\','/')
        modules.append(json.dumps(key)+':function(require,module,exports){\n'+path.read_text()+'\n}')
    # Only for testing: wrap compiled CommonJS modules in a browser loader.
    (site/'bundle.js').write_text('const modules={'+',\n'.join(modules)+'''}, cache={};
function load(id){if(cache[id])return cache[id].exports;if(!modules[id])throw Error('Missing '+id);let module={exports:{}};cache[id]=module;
modules[id](request=>{if(!request.startsWith('.'))throw Error('Unexpected dependency '+request);let p=new URL(request,'http://test'+id).pathname;return load(p.endsWith('.js')?p:p+'.js')},module,module.exports);return module.exports;}
const {CareerSync,careerStorageKey}=load('/lib/careerSync.js');const {CareerTabLease,GuestCareerWriter}=load('/lib/careerTabLease.js');const m=load('/game/managerEngine.js');
const fake={async load(){throw Error('offline')},async save(){throw Error('offline')},async log(){throw Error('offline')}};
window.test={async open(uid){try{const key=careerStorageKey(uid);const lease=await CareerTabLease.acquire(key);try{window.writer=uid?new CareerSync(uid,localStorage,fake,lease):new GuestCareerWriter(key,localStorage,lease);window.uid=uid;return 'ok'}catch(e){lease.release();throw e}}catch(e){return e.code||e.message}},
 stage(name){try{const state=m.createUnifiedManagerCareer({...m.HANSI_FLICK_PRESET,clubId:'es-barcelona'});state.coach.firstName=name;if(window.uid)writer.stage(state);else writer.save(state);return 'ok'}catch(e){return e.code||e.message}},
 read(uid){let v=JSON.parse(localStorage.getItem(careerStorageKey(uid)));return (v?.state??v)?.coach?.firstName},state(){return writer.state?.coach?.firstName},close(){writer.close()},async sync(){try{await writer.sync()}catch(e){return e.message}}};
''')
    (site/'index.html').write_text('<!doctype html><title>RC17 tab isolation test</title><script src="bundle.js"></script>')
    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*args): pass
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(QuietHandler,directory=str(site))) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url='https://pitch-path.test/'
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],headless=True)
            print('Chromium',browser.version,flush=True)
            context=browser.new_context()
            def serve(route):
                if route.request.url==url: route.fulfill(path=str(site/'index.html'),content_type='text/html')
                elif route.request.url==url+'bundle.js': route.fulfill(path=str(site/'bundle.js'),content_type='text/javascript')
                else: route.abort()
            context.route('**/*',serve)
            a=context.new_page();b=context.new_page();a.goto(url);b.goto(url)
            assert a.evaluate('isSecureContext && !!navigator.locks')
            assert a.evaluate("test.open('shared')")=='ok'
            assert b.evaluate("test.open('shared')")=='busy'
            assert a.evaluate("test.stage('Writer A')")=='ok'
            assert b.evaluate("test.read('shared')")=='Writer A'
            assert a.evaluate('test.sync()')=='offline'
            print('PASS actual same-origin tabs: second rejected; offline owner saves; second sees persisted progress',flush=True)
            assert b.evaluate("test.open('other')")=='ok'
            assert b.evaluate("test.stage('Other account')")=='ok'
            assert a.evaluate("test.read('shared')")=='Writer A'
            assert a.evaluate("test.read('other')")=='Other account'
            b.evaluate('test.close()');a.close()
            # Browser releases the native lock on tab destruction. Reopen/retry explicitly.
            b.reload();b.wait_for_function("async()=>!(await navigator.locks.query()).held.some(x=>x.name.endsWith(':shared'))")
            assert b.evaluate("test.open('shared')")=='ok'
            assert b.evaluate('test.state()')=='Writer A'
            assert b.evaluate("test.stage('Writer B')")=='ok'
            print('PASS different account independent; closing original tab releases native lock; successor reads last save',flush=True)
            a=context.new_page();a.goto(url)
            assert a.evaluate('test.open()')=='ok'
            assert a.evaluate("test.stage('Guest A')")=='ok'
            b.evaluate('test.close()');b.reload();assert b.evaluate('test.open()')=='busy'
            assert b.evaluate('test.read()')=='Guest A'
            a.close();b.reload();b.wait_for_function("async()=>!(await navigator.locks.query()).held.some(x=>x.name.endsWith(':fcl_manager_career_v2'))")
            assert b.evaluate('test.open()')=='ok'
            assert b.evaluate("test.stage('Guest B')")=='ok'
            assert b.evaluate('test.read()')=='Guest B'
            print('PASS actual guest tabs use separate exclusive lock and keep plain v2 save format',flush=True)
            browser.close()
        server.shutdown()
