// Garde les fichiers de l'app pour qu'elle s'ouvre sans réseau. Internet d'abord. Les données ne passent jamais par ici.
const C = 'pdm-5', F = ['./', 'style.css', 'data.js', 'corps.js', 'programme.js', 'machines.js', 'son.js', 'voix.js', 'config.js', 'base.js', 'app.js', 'vendor/supabase.js', 'perso3d.js', 'corps3d.js', 'vendor/three.js', 'vendor/anton.woff2', 'vendor/inter-tight.woff2', 'icone/icone-192.png', 'manifest.webmanifest'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(F))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith('pdm-') && k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  const net = () => fetch(r, { cache: 'no-cache' }).then((x) => { if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(C).then((c) => c.put(r, y))); } return x; });
  const garde = () => caches.open(C).then((c) => c.match(r, { ignoreSearch: true }));
  // les photos de plats ne changent presque jamais : la copie d'abord
  e.respondWith(/\/img\//.test(u.pathname) ? garde().then((x) => x || net()) : net().catch(async () => await garde() || (r.mode === 'navigate' ? caches.match('./') : Response.error())));
});
self.addEventListener('push', (e) => {
  let m = {}; try { m = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(m.titre || 'Prise de masse', { body: m.texte || '', icon: 'icone/icone-192.png', tag: m.id || 'rappel', data: { lien: m.lien || './' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const l = e.notification.data?.lien || './', u = new URL(l, self.registration.scope); if (u.origin !== location.origin) return;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (c) => { c = c.filter((x) => x.url.startsWith(self.registration.scope)); if (!c.length) return self.clients.openWindow(u.href); await c[0].focus().catch(() => {}); c[0].postMessage({ lien: l }); }));
});
