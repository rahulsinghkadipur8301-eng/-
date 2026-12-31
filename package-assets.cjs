const web=require('./web-config.cjs')()
const fs = require('fs');
const p = 'public/';
const w = fs.writeFileSync;
w(p+'firebase-applet-config.json',JSON.stringify(web))
// Only the same public, whitelisted web settings as the browser bootstrap.
w(p+'jap-auth.js',"export * from './auth.js'\nexport const offlineConfig="+JSON.stringify(web)+"\n")
const r = f => fs.readFileSync(p + f, 'utf8');
const manifest = JSON.parse(r('manifest.webmanifest'));
Object.assign(manifest, {
  id: './',
  lang: 'hi',
  name: 'अमित दुबे | जय ॐ सेवा संस्था',
  short_name: 'जय ॐ सेवा',
  description: 'श्री रामकथा 2027, 108 मनकों की माला, सामूहिक राम नाम जप और आपकी साधना।',
  start_url: './index.html',
  scope: './',
  display: 'standalone',
});
w(p + 'manifest.webmanifest', JSON.stringify(manifest, null, 2));
const art=['amit-home','amit-organiser','bead-1','bead-2','bead-4','diya','event-top','ghat','kalash','lamp','modal-backdrop','nav-mala','poster-art','ram-darbar','temple-contact','temple-lotus'].map(x=>'Kit/assets/'+x+'.png')
art.push('Kit/screens/05B-poster.png','Kit/screens/04-home.png','Kit/screens/01-jap.png')
// Serve only the selected art from the same root on Vercel and Node.
for (const file of art) {
  const target=p+'ui-'+file.split('/').pop()
  if (fs.existsSync('design/'+file)) fs.copyFileSync('design/'+file,target)
  else if (!fs.existsSync(target)) throw Error('Missing art '+file)
}
const assets = fs
  .readdirSync(p)
  .filter(s => s !== 'firebase-applet-config.json' && s !== 'sw.js' && fs.statSync(p + s).isFile())
  .sort();
const hash=require('node:crypto').createHash('sha256')
hash.update('offline-navigation-3')
for(const file of assets)hash.update(file).update(fs.readFileSync(p+file))
const rev=hash.digest('hex').slice(0,12)
w(
  p + 'sw.js',
  `const name = 'amit-dube-v20-${rev}';
const files = ${JSON.stringify(assets)};
const isHtmlFile = f => f.endsWith('.html');
self.addEventListener('install', e => e.waitUntil(caches.open(name).then(c => c.addAll(files)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('amit-dube-v') && k !== name).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.startsWith('/api/') || u.pathname === '/firebase-applet-config.json' || u.pathname.startsWith('/Kit/') || u.pathname.startsWith('/assets/') || u.pathname.startsWith('/__/auth/')) return;
  const file = u.pathname === '/' ? 'index.html' : u.pathname.slice(1);
  if (e.request.mode === 'navigate' || isHtmlFile(file)) {
    const htmlKey = files.includes(file) ? file : (files.includes(file + '.html') ? file + '.html' : '');
    if (htmlKey) {
      e.respondWith((async () => {
        const cache = await caches.open(name);
        const cached = await cache.match(htmlKey);
        const fresh = fetch(e.request).then(res => {
          if (res && res.ok && !u.search) cache.put(htmlKey, res.clone()).catch(() => {});
          return res;
        }).catch(() => cached);
        return cached || fresh;
      })());
    }
    return;
  }
  if (files.includes(file)) {
    e.respondWith(caches.match(file,{cacheName:name}).then(r => r || fetch(e.request)));
  }
});
`
);

