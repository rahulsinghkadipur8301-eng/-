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
 p.evaluate('document.querySelector("#inv24")?.scrollTo(0,10000);scrollTo(0,document.body.scrollHeight)');p.wait_for_timeout(600)
 shot("actions");print('invite clearance',p.evaluate('document.querySelector(".s-dock").getBoundingClientRect().top-document.querySelector("#invJapLink").getBoundingClientRect().bottom'))
 goto('index')
 print('home',p.locator('.service-date').inner_text())
 def x():return p.evaluate('[...document.querySelectorAll(".m-belt,#mPortrait")].map(e=>Math.round(e.getBoundingClientRect().x))')
 a=x();p.wait_for_timeout(850);print('motion',a,x());shot('newhome')
 p.click('#m-menu');print('inert',p.locator('#mDock').evaluate('e=>e.inert'));shot('menu');p.keyboard.press('Escape')
 print('restored',p.locator('#mDock').evaluate('e=>!e.inert'))
 goto('gallery');p.evaluate('document.querySelector("#inv24")?.scrollTo(0,10000);scrollTo(0,document.body.scrollHeight)');p.wait_for_timeout(500)
 print('gallery gap',p.evaluate('document.querySelector(".s-dock").getBoundingClientRect().top-document.querySelector("#gRows button:last-child").getBoundingClientRect().bottom'))
 p.locator('#gRows button').last.click();p.wait_for_selector('#gLightbox:not([hidden])');p.click('#gClose');print('gallery open/close')
 goto('ramkatha');shot('event');p.click('#rkDirectInviteBtn');p.wait_for_url('**/invite.html');print('invite route')
 b.close()
