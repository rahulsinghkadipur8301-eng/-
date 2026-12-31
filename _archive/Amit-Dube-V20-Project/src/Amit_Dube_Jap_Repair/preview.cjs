const fs=require('fs'),read=f=>fs.readFileSync('public/'+f,'utf8')
let html=read('jap.html').replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>/g,'').replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>'<style>'+read(f)+'</style>').replace(/<script src="([^"]+)"[^>]*><\/script>/g,(_,f)=>'<script>'+read(f).replaceAll('</script','<\\/script').replace('let local = location.protocol','let local = true || location.protocol').replace("if ('serviceWorker' in navigator","if (false && 'serviceWorker' in navigator")+'</script>')
for(const f of fs.readdirSync('public').filter(f=>f.endsWith('.woff2')||f==='parivar.webp')){
html=html.replaceAll('url('+f+')','url(data:'+(f.endsWith('webp')?'image/webp':'font/woff2')+';base64,'+fs.readFileSync('public/'+f).toString('base64')+')')}
html=html.replace('href="index.html"','href="https://amit-dube.vercel.app/"').replace('href="ramkatha.html"','href="https://amit-dube.vercel.app/ramkatha.html"')
fs.writeFileSync('/mnt/data/Ram_Jap_Demo.html',html)
