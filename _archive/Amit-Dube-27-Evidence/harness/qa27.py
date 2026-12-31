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
 goto('invite');shot('newinvite')
 p.fill('#invName','श्री राजेश शर्मा');p.click('#invGenBtn');p.wait_for_timeout(1000)
 p.click('#view26');shot('full');p.click('#zoom26 button')
 with p.expect_download() as dl:p.click('#invDlBtn')
 from PIL import Image
 print('download',Image.open(dl.value.path()).size)
 p.evaluate('scrollTo(0,document.body.scrollHeight)');p.wait_for_timeout(600)
 print('invite clearance',p.evaluate('document.querySelector(".s-dock").getBoundingClientRect().top-document.querySelector("#invJapLink").getBoundingClientRect().bottom'))
 goto('index')
 print('home',p.locator('.service-date').inner_text())
 def x():return p.evaluate('[...document.querySelectorAll(".m-belt,#mPortrait")].map(e=>Math.round(e.getBoundingClientRect().x))')
 a=x();p.wait_for_timeout(850);print('motion',a,x());shot('newhome')
 p.click('#m-menu');print('inert',p.locator('#mDock').evaluate('e=>e.inert'));shot('menu');p.keyboard.press('Escape')
 print('restored',p.locator('#mDock').evaluate('e=>!e.inert'))
 goto('gallery');p.evaluate('scrollTo(0,document.body.scrollHeight)');p.wait_for_timeout(500)
 print('gallery gap',p.evaluate('document.querySelector(".s-dock").getBoundingClientRect().top-document.querySelector("#gRows button:last-child").getBoundingClientRect().bottom'))
 goto('jap');p.click('#tap');p.click('#practice')
 for i in range(1,110):
  p.evaluate('document.querySelector("#ring").click()')
  p.wait_for_timeout(174)
  if i in (1,27,54,55,108,109):print(i,p.evaluate('[document.body.dataset.count,ring.dataset.litOuter,ring.dataset.litInner]'))
  if i==27:
   p.wait_for_timeout(1200);shot('practice')
   for sel in ['history','pledge','share']:
    p.click('#'+sel);p.wait_for_selector('dialog[open]');p.evaluate("document.querySelector('dialog').close()")
   print('after dialogs',p.evaluate('document.body.dataset.count'))
  if i==108:
   p.wait_for_selector('#v19NextMala');print('burst',p.locator('.cel-ram').count());p.click('#v19NextMala')
 b.close()
