const name = 'amit-dube-v20-ee4fec73bec4';
const files = ["Amit-Dube-V20-Preview.jpg","Jap-Width.css","aarti24.css","admin.css","admin.html","admin.js","auth.js","bead-0.png","bead-1.png","bead-2.png","card22-v3.webp","card22.webp","challenge.js","client.js","common.css","darshan.css","dawn.webp","eczar-devanagari-700-normal.woff2","eczar-latin-700-normal.woff2","gallery.html","gallery.js","home.css","home.js","icon180.png","icon192.png","icon512.png","index.html","invitation-clean-v3.webp","invitation.html","invite-v3.js","invite.css","invite.html","invite.js","jap-aura.js","jap-auth.js","jap.css","jap.html","katha-art.webp","language.js","live.html","live.js","lotus.svg","mala.js","manifest.webmanifest","noto-sans-devanagari-devanagari-500-normal.woff2","noto-sans-devanagari-latin-500-normal.woff2","parivar.webp","platform.js","pledge.js","portrait.webp","poster.webp","qr.js","rajan-original-5bb44421.png","ram-e7851087b04f.wav","ramkatha-banner.webp","ramkatha.html","ramkatha.js","rudraksha.webp","sadhana.css","sadhana.js","scene-10.webp","scene-11.webp","scene-12.webp","scene-13.webp","scene-14.webp","scene-15.webp","scene-16.webp","scene-17.webp","scene-18.webp","scene-19.webp","scene-2.webp","scene-20.webp","scene-3.webp","scene-4.webp","scene-5.webp","scene-6.webp","scene-7.webp","scene-8.webp","scene-9.webp","seva.html","site-nav.js","site.css","ui-01-jap.png","ui-04-home.png","ui-05B-poster.png","ui-amit-home.png","ui-amit-organiser.png","ui-bead-1.png","ui-bead-2.png","ui-bead-4.png","ui-diya.png","ui-event-top.png","ui-ghat.png","ui-kalash.png","ui-lamp.png","ui-modal-backdrop.png","ui-nav-mala.png","ui-poster-art.png","ui-ram-darbar.png","ui-temple-contact.png","ui-temple-lotus.png","v17-ui.js","v17.css","v30-maroon.css","verify.html","verify.js"];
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
        caches.open(name).then(c =>
          c.match(htmlKey).then(cached => {
            const net = fetch(e.request)
              .then(res => {
                if (res && res.ok) {
                  c.put(htmlKey, res.clone()).catch(() => {});
                }
                return res;
              })
              .catch(() => cached);
            return cached || net;
          })
        )
      );
    }
    return;
  }
  if (files.includes(file)) {
    e.respondWith(caches.open(name).then(c => c.match(file)).then(r => r || fetch(e.request)));
  }
});
