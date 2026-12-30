const name = 'amit-dube-v17';
const files = ["admin.html","admin.js","auth.js","challenge.js","client.js","common.css","dawn.webp","eczar-devanagari-700-normal.woff2","eczar-latin-700-normal.woff2","gallery.html","gallery.js","home.css","home.js","icon180.png","icon192.png","icon512.png","index.html","invitation.html","invite.css","invite.html","invite.js","jap-auth.js","jap.css","jap.html","language.js","live.html","live.js","lotus.svg","mala.js","manifest.webmanifest","noto-sans-devanagari-devanagari-500-normal.woff2","noto-sans-devanagari-latin-500-normal.woff2","parivar.webp","platform.js","pledge.js","portrait.webp","poster.webp","qr.js","ramkatha.html","ramkatha.js","rudraksha.webp","scene-10.webp","scene-11.webp","scene-12.webp","scene-13.webp","scene-14.webp","scene-15.webp","scene-16.webp","scene-17.webp","scene-18.webp","scene-19.webp","scene-2.webp","scene-20.webp","scene-3.webp","scene-4.webp","scene-5.webp","scene-6.webp","scene-7.webp","scene-8.webp","scene-9.webp","seva.html","site-nav.js","site.css","v17-ui.js","v17.css","verify.html","verify.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(name).then(c => c.addAll(files)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('amit-dube-v') && k !== name).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  const file = u.pathname === '/' ? 'index.html' : u.pathname.slice(1);
  if (files.includes(file)) {
    e.respondWith(caches.open(name).then(c => c.match(file)).then(r => r || fetch(e.request)));
  }
});
