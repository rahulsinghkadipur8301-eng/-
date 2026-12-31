from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(headless=True)
 a=b.new_page(viewport={'width':390,'height':780},reduced_motion='reduce')
 a.on('pageerror',lambda e:print('ERROR',str(e)[:160]))
 a.add_init_script("""window.starts=[];window.vibes=[];navigator.vibrate=v=>{vibes.push(v);return true}
 const original=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){starts.push([this.buffer.duration,...args]);return original.apply(this,args)}
 localStorage.setItem('device-practice-v1',JSON.stringify({[new Date(Date.now()+19800000).toISOString().slice(0,10)]:106}))""")
 a.goto(Path('Ram-Jap-V26.1.html').resolve().as_uri())
 a.set_default_timeout(20000)
 a.locator('#sound').click()
 a.wait_for_function("ctx && ctx.state==='running'")
 a.evaluate('loadCues().then(c=>c.map(x=>x?.duration))')
 a.locator('#tap').click()
 a.locator('#ring').click()
 a.wait_for_selector('#v19NextMala')
 print(a.evaluate('[starts,vibes,document.body.dataset.count]'))
 assert a.evaluate('starts.length===2 && vibes.length===2 && vibes[1].join()==="95,65,95,65,185"')
 a.evaluate('document.querySelector("#v19NextMala").click();document.querySelector("#sound").click();document.querySelector("#tap").click()')
 assert a.evaluate('starts.length===2 && document.body.dataset.count==="109"')
 print('MUTE PASS')
