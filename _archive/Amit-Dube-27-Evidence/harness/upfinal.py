import os,http.server as h, threading,sys
from playwright.sync_api import sync_playwright
class H(h.SimpleHTTPRequestHandler):
 version=0
 def translate_path(self,url):
  f=super().translate_path(url)
  if not H.version:
   old=os.path.join('../../intake/--main/public',os.path.basename(f))
   if os.path.isfile(old):return old
  return f
 def log_message(self,*args):pass
os.chdir("current/public")
s=h.ThreadingHTTPServer(("127.0.0.1",0),H);threading.Thread(target=s.serve_forever,daemon=True).start()
u="http://127.0.0.1:%s/"%s.server_port
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path="/tmp/chromium",args=['--disable-gpu','--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 p=c.new_page();p.set_default_timeout(35000);p.goto(u+'jap.html');p.evaluate('navigator.serviceWorker.ready.then(r=>r.active.state)')
 print('before',p.evaluate('caches.keys()'))
 p.click('#tap');p.click('#practice');p.click('#ring');p.wait_for_timeout(450)
 H.version=1
 p.evaluate('''async()=>{const r=await navigator.serviceWorker.ready;const changed=new Promise(resolve=>navigator.serviceWorker.addEventListener("controllerchange",()=>resolve(true),{once:true}));await r.update();return changed}''')
 rev=open('sw.js').readline().split("'")[1]
 p.wait_for_timeout(1200);assert rev in p.evaluate('caches.keys()')
 p.reload();p.wait_for_selector('link[href="phone.css"]',state="attached")
 print('upgrade',p.evaluate('caches.keys()'))
 c.set_offline(True);p.close();p=c.new_page();p.goto(u+'jap.html',wait_until="domcontentloaded");p.click('#tap');p.click('#practice');assert p.evaluate('document.body.dataset.count')=='1'
 print('offline upgrade count 1 PASS')
 for f in ['index','invite','ramkatha','gallery']:
  print(f,p.goto(u+f+'.html',wait_until='domcontentloaded').status)
 b.close()
