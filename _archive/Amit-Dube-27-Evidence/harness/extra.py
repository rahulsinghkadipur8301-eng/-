import os,http.server as h, threading,sys
from playwright.sync_api import sync_playwright
class H(h.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
os.chdir("current/public")
s=h.ThreadingHTTPServer(("127.0.0.1",0),H);threading.Thread(target=s.serve_forever,daemon=True).start()
u="http://127.0.0.1:%s/"%s.server_port
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path="/tmp/chromium",args=['--disable-gpu','--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers="block")
 p=c.new_page();p.set_default_timeout(16000);p.on('pageerror',lambda e:print('error',e))
 def goto(name):
  p.goto(u+name+'.html',wait_until='domcontentloaded')
  p.evaluate('document.fonts.ready.then(()=>true)');p.wait_for_timeout(600)
 def shot(n):p.screenshot(path='../../proof27/'+n+'.png')
 c.grant_permissions(['clipboard-read','clipboard-write'],origin=u[:-1])
 p.emulate_media(reduced_motion='reduce')
 goto('index')
 p.click('#mDock [data-action=contact]')
 assert p.locator('dialog[open] a[href^="tel:"]').count()==2
 p.locator('.v17-phone-copy').first.click()
 assert p.evaluate('navigator.clipboard.readText()')==p.locator('.v17-phone-copy').first.get_attribute('data-copy')
 shot('contact');print('contact copy PASS')
 p.goto(u+'?poster');p.wait_for_selector('dialog[open]');shot('poster')
 print('poster PASS')
 goto('jap')
 assert p.evaluate('!sound')
 p.click('#tap');p.click('#practice')
 p.click('#sound');assert p.evaluate('sound')
 p.evaluate('window.plays=0;document.addEventListener("play",()=>window.plays++,true)')
 p.click('#tap');p.wait_for_timeout(550);print('single',p.evaluate('[document.body.dataset.count,sound]'))
 p.click('#sound');p.wait_for_timeout(220)
 p.locator('.sanctum').click(position={'x':16,'y':126})
 p.wait_for_timeout(320);print('courtyard',p.evaluate('[document.body.dataset.count,sound]'))
 p.evaluate("japPlatform.setLargeTextEnabled(true)")
 shot('large');print('large scroll width',p.evaluate('document.documentElement.scrollWidth'))
 b.close()
