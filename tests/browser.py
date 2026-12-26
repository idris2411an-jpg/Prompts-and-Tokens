"""Chromium UI integration test. Native URL navigation or memory bridge (same JS/CSS + actual HTTP API)."""
import os, subprocess, time, json, urllib.request, urllib.error, tempfile, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]; SHOTS=ROOT/'docs'/'screenshots'; SHOTS.mkdir(exist_ok=True,parents=True)
MODE=os.environ.get('PT_BROWSER_MODE','native'); PORT=int(os.environ.get('PT_TEST_PORT','3212')); BASE=f'http://127.0.0.1:{PORT}'
results=[];errors=[]
def request(path,body=None,method='GET'):
    req=urllib.request.Request(BASE+path,data=body.encode() if body is not None else None,method=method,headers={'Content-Type':'application/json','Origin':BASE})
    try:
        with urllib.request.urlopen(req,timeout=20) as r:return {'status':r.status,'body':r.read().decode()}
    except urllib.error.HTTPError as e:return {'status':e.code,'body':e.read().decode()}
def state():return json.loads(request('/api/state')['body'])
def bridge(source,payload):
    assert payload['url'].startswith('/api/')
    return request(payload['url'],payload.get('body'),payload.get('method','GET'))
with tempfile.TemporaryDirectory() as temp:
    env={**os.environ,'PORT':str(PORT),'PT_DB_PATH':str(Path(temp)/'test.db'),'PT_ALLOWED_ORIGINS':BASE,'PT_RATE_LIMIT':'10000','OPENAI_API_KEY':''}
    proc=subprocess.Popen(['node','standalone/server.mjs'],cwd=ROOT,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    try:
        for _ in range(50):
            try:
                if request('/api/health')['status']==200:break
            except OSError:time.sleep(.1)
        with sync_playwright() as p:
            b=p.chromium.launch(headless=True,**({'executable_path':shutil.which('chromium')} if shutil.which('chromium') else {}),args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':1000},accept_downloads=True);page.set_default_timeout(3500);page.on('pageerror',lambda e:errors.append(str(e)))
            if MODE=='memory':
                page.expose_binding('__ptRequest',bridge);page.set_content('<html lang="en"><head><style>'+ (ROOT/'public/app.css').read_text()+'</style></head><body><div id="root"></div></body></html>');page.add_script_tag(content="window.fetch=async(url,init={})=>{const r=await window.__ptRequest({url:String(url),method:init.method||'GET',body:init.body});return new Response(r.body,{status:r.status,headers:{'Content-Type':'application/json'}})};history.pushState=()=>{};");page.add_script_tag(content=(ROOT/'public/app.js').read_text())
            else:page.goto(BASE,wait_until='domcontentloaded',timeout=5000)
            def click(action):page.locator('[data-action="'+action+'"]').first.click()
            def nav(p):
                if page.viewport_size['width']<=760:page.get_by_role('button',name='Open navigation',exact=True).click()
                page.locator('nav [data-nav="'+p+'"]').click();expect(page.locator('.nav a.active')).to_have_attribute('data-nav',p)
            def shot(name):page.screenshot(path=str(SHOTS/name),full_page=True,animations='disabled',style='.toast{visibility:hidden!important}')
            def passed(name):results.append({'name':name,'status':'passed'});print('PASS',name,flush=True)
            expect(page.locator('h1')).to_have_text('Better inputs. Better outcomes.');assert state()['stats']['generated']==0;shot('01-dashboard-dark.png');passed('Dashboard starts with zero activity')
            page.locator('[name=quick]').fill('Build a restaurant website. Use only provided facts.');click('quick');expect(page.locator('[name=outputPrompt]')).not_to_have_value('');assert state()['stats']['generated']==1
            page.locator('[name=category]').select_option('Website development');page.locator('[name=alternatives]').check();click('generate');expect(page.locator('[data-action="version:2"]')).to_be_visible();assert state()['stats']['generated']==4;shot('02-generator.png');click('save');expect(page.locator('.toast')).to_contain_text('Saved');click('favorite');expect(page.locator('.toast')).to_contain_text('favorites');assert state()['stats']['saved']==1;passed('Generation, alternatives, save and favorite')
            click('compare-output');page.locator('[name=compareTask]').fill('restaurant website');click('add-prompt');page.locator('[name=comparePrompt]').nth(2).fill('Design a restaurant website.');click('remove-prompt:2');click('compare');expect(page.get_by_text('Structural preference:',exact=False)).to_be_visible();shot('03-comparison.png');click('tab:Rubric');expect(page.get_by_text('Every score is inspectable')).to_be_visible();click('tab:Differences');expect(page.locator('.diff')).to_be_visible();click('tab:Responses');expect(page.locator('[data-action=quote]')).to_be_disabled();passed('Comparison, rubric, diff, local-only trial guard')
            nav('tokens');page.locator('[name=tokenText]').fill('Hello தமிழ் 日本語 😀');page.wait_for_function("document.querySelectorAll('.chip').length>2");page.locator('.chip').first.click();expect(page.locator('#token-inspector')).to_contain_text('No token ID');shot('04-token-explorer.png');click('tab:Cost calculator');expect(page.locator('#cost-result')).to_contain_text('$0.0012');page.locator('[name=tokenModel]').select_option('claude-unspecified');expect(page.locator('#cost-result')).to_contain_text('Not verified');click('tab:Learn');click('step:1');click('tab:Optimize');click('optimize');expect(page.locator('[name=after]')).not_to_have_value('');passed('Token inspection, cost, education and optimization')
            nav('agents');page.locator('[name=task]').fill('Build a website and write code');page.locator('[name=category]').select_option('Website development');click('recommend');page.wait_for_function("document.querySelectorAll('[data-action^=\"select-tool:\"]').length>=2");shot('05-agent-finder.png');page.locator('[data-action^="select-tool:"]').nth(0).click();page.locator('[data-action^="select-tool:"]').nth(1).click();click('tab:Compare tools');expect(page.get_by_text('Compare selected tools')).to_be_visible();passed('Agent recommendation and side-by-side selection')
            nav('templates');expect(page.locator('.template')).to_have_count(24);page.locator('[name=librarySearch]').fill('restaurant');expect(page.locator('.template')).to_have_count(1);page.locator('[data-action^="preview:"]').click();expect(page.locator('dialog')).to_be_visible();click('close-dialog');page.locator('[data-action^="template-favorite:"]').click();expect(page.locator('.template')).to_contain_text('✓');nav('saved');expect(page.locator('.template')).to_have_count(1);nav('history');click('tab:Comparisons');expect(page.locator('[data-action^="open-report:"]')).to_be_visible();passed('Templates, favorites, saved library and history')
            nav('settings');page.locator('[name=name]').fill('Alex');page.locator('[name=theme]').select_option('light');click('settings-save');page.wait_for_function("document.documentElement.dataset.theme==='light'");nav('dashboard');expect(page.locator('h1')).to_contain_text('Alex');shot('06-dashboard-light.png');click('theme');page.wait_for_function("document.documentElement.dataset.theme==='dark'");passed('Theme and persisted preferences')
            nav('generate');page.locator('[name=idea]').fill('bulid a webiste');click('polish-input');expect(page.locator('[name=idea]')).to_have_value('Build a website.');expect(page.get_by_text('Review corrections:',exact=False)).to_be_visible();page.locator('[name=idea]').fill('create me a resume');click('generate');expect(page.locator('[name=outputPrompt]')).to_have_value(__import__('re').compile('professional résumé writer'));expect(page.locator('[name=outputPrompt]')).to_have_value(__import__('re').compile('Create a résumé for me.'));expect(page.locator('#output-metrics')).to_contain_text('₹0 actual API charges');shot('08-resume-corrected.png');passed('Wording check, resume task profile and zero local API charges')
            page.set_viewport_size({'width':390,'height':844});
            for name in ['dashboard','tokens','generate','compare','agents','templates','saved','history','settings']:
                nav(name);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name
            nav('dashboard');shot('07-mobile-dashboard.png');passed('All nine mobile pages fit 390px viewport')
            assert not errors,errors;passed('No uncaught browser errors');b.close()
    except Exception as e:
        results.append({'name':'Interrupted test sequence','status':'failed','error':str(e)});print('FAIL',e,flush=True)
    finally:proc.terminate();proc.wait(timeout=5)
report={'mode':MODE,'tests':results,'uncaughtBrowserErrors':errors,'note':'Memory mode bridges fetch to actual local HTTP/SQLite server; native navigation, CSP, clipboard are not tested by that mode. No paid calls.'};(ROOT/'docs/browser-test-results.json').write_text(json.dumps(report,indent=2));print(json.dumps({'passed':sum(r['status']=='passed' for r in results),'failed':sum(r['status']=='failed' for r in results)}));raise SystemExit(any(r['status']=='failed' for r in results))
