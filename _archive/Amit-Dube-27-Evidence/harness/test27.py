import os,http.server as h, threading,sys
from playwright.sync_api import sync_playwright
class H(h.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
os.chdir("current/public")
s=h.ThreadingHTTPServer(("127.0.0.1",0),H);threading.Thread(target=s.serve_forever,daemon=True).start()
u="http://127.0.0.1:%s/"%s.server_port
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path="/tmp/chromium",args=['--disable-gpu','--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for arg in sys.argv[1:]:
  name,w,ht,*extra=arg.split('-')
  c=b.new_context(viewport=dict(width=int(w),height=int(ht)),is_mobile=int(w)<800,has_touch=True,service_workers="block")
  if extra:c.add_init_script("localStorage.language='"+extra[0]+"'")
  p=c.new_page();p.set_default_timeout(18000)
  p.on('pageerror',lambda e:print(str(e)[:90]))
  p.goto(u+name+".html");p.wait_for_timeout(720)
  if name=='jap':
   if 'safe' in extra:p.add_style_tag(content='body.devotion main{--top:47px!important;--bottom:34px!important}')
   print(arg,p.evaluate("""()=>[document.documentElement.scrollHeight,...Array.from(document.querySelectorAll('main,main>*,#ring'),e=>[e.id||e.className||e.tagName,...['width','height','y'].map(k=>Math.round(e.getBoundingClientRect()[k]))]).filter(a=>a[2])]"""))
  if name=='gallery' and extra:p.locator('.s-dock button').last.click();p.wait_for_timeout(400)
  p.screenshot(path='../../proof27/'+arg+'.png')
  c.close()
 b.close()
