const web=require('./web-config.cjs')()
const fs = require('fs');
const p = 'public/';
const w = fs.writeFileSync;
w(p+'firebase-applet-config.json',JSON.stringify(web))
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
const voiceFiles = ['ram.wav','ram.mp3','ram.m4a']
const take = voiceFiles.find(f=>fs.existsSync(p+f))
const embed = (file,type) => 'data:audio/'+type+';base64,'+fs.readFileSync(p+file).toString('base64')
const voice = take ? embed(take,{'ram.wav':'wav','ram.mp3':'mpeg','ram.m4a':'mp4'}[take]) : null
const cues = 'window.sitarClip='+JSON.stringify(embed('sitar.wav','wav'))+';window.ramClip='+JSON.stringify(voice)+';'
w(p+'voice-config.js',cues)
const soundVersion = require('node:crypto').createHash('sha256').update(cues).digest('hex').slice(0,10)
const assets = fs
  .readdirSync(p)
  .filter(s => s !== 'sitar.wav' && !voiceFiles.includes(s) && s !== 'firebase-applet-config.json' && s !== 'sw.js' && fs.statSync(p + s).isFile())
  .sort();
w(
  p + 'sw.js',
  `const name = 'amit-dube-v26.1.1-${soundVersion}';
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
      e.respondWith(
        fetch(e.request)
          .then(res => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(name).then(c => c.put(htmlKey, copy)).catch(() => {});
            }
            return res;
          })
          .catch(() => caches.open(name).then(c => c.match(htmlKey)))
      );
    }
    return;
  }
  if (files.includes(file)) {
    e.respondWith(caches.open(name).then(c => c.match(file)).then(r => r || fetch(e.request)));
  }
});
`
);

