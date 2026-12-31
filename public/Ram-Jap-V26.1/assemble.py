import os
os.chdir("public")
import re,base64,mimetypes,pathlib
P=pathlib.Path
h=P('jap.html').read_text()
if 'darbar.css' not in h:
 h=re.sub('<link rel="preload".*?\n','',h)
 h=re.sub('<link rel="stylesheet".*?\n','',h)
 h=h.replace('</head>','<link rel="stylesheet" href="darbar.css">\n</head>')
 P('jap.html').write_text(h)
s='\n'.join(P(f).read_text() for f in ('common.css','jap.css','v17.css'))
P('darbar.css').write_text('@scope (html) to (body.devotion main) {\n'+s+'\n}\n'+P('shrine.css').read_text())
def asset(m):
 f=P(m[1])
 if f.stem in 'art-source amit-new ram-darbar poster ghat portrait parivar rudraksha rajan amit-organiser'.split():return 'none'
 if f.is_file() and f.suffix in ['.png','.webp','.woff2','.svg']:
  return 'url(data:'+mimetypes.guess_type(str(f))[0]+';base64,'+base64.b64encode(f.read_bytes()).decode()+')'
 return m[0]
css=re.sub(r'url\([\'"]?([^\'")]+)[\'"]?\)',asset,P('darbar.css').read_text())
h=h.replace('<link rel="stylesheet" href="darbar.css">','<style>'+css+'</style>')
h=re.sub('<link rel="(?:manifest|icon|apple-touch-icon)".*?\n','',h)
h=re.sub('<script src="(.*?)".*?></script>',lambda m:'<script>'+P(m[1]).read_text().replace('</script','<\\/script')+'</script>',h)
h=h.replace('let local = location.protocol','let local = true || location.protocol').replace('href="index.html"','href="https://amit-dube.vercel.app/"').replace("signature.href='index.html'","signature.href='https://amit-dube.vercel.app/'").replace('href="ramkatha.html"','href="https://amit-dube.vercel.app/ramkatha.html"')
P('../Ram-Jap-V26.1.html').write_text(h.replace('href="live.html"','href="https://amit-dube.vercel.app/live.html"'))
stand=P('../Ram-Jap-V26.1.html').read_text()
demo="""<script>
const sampleDays={}
for(let i=0;i<31;i++)if(![3,12,19,27].includes(i))sampleDays[new Date(Date.parse(day())-i*86400000).toISOString().slice(0,10)]=i?108*(1+(i%4)):81
const sampleSum=Object.values(sampleDays).reduce((a,b)=>a+b,0)
window.sadhanaExample={name:'राहुल सिंह',phone:'•••• 4821',guest:false,days:sampleDays,totalJap:sampleSum,practiceJap:sampleSum,eventJap:0,prefs:{goal:1,sankalp:108}}
openSadhana()
</script>"""
P('../Sadhana-Preview.html').write_text(stand.replace('</body>',demo+'</body>'))
