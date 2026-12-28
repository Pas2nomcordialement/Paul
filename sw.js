// Service worker : hors ligne, notifications push, clic sur une notif → ouvre l'appli au bon endroit
const CACHE = 'bourse-v13';
const SHELL = ['./', './index.html', './objectifs.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './badge-96.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.hostname.endsWith('supabase.co')) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && (url.origin === location.origin || url.hostname === 'cdn.jsdelivr.net' || url.hostname.includes('fonts.g'))) {
      const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch { d = { title: 'Rappel', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Rappel', {
    body: d.body || '', tag: d.tag || undefined, renotify: true,
    icon: './icon-192.png', badge: './badge-96.png', data: { url: d.url || './' }, vibrate: [120, 60, 120],
    // une notif liée à une tâche propose « Modifier » : ouvre directement la fiche en mode édition
    actions: /[?&]open=/.test(d.url || '') ? [{ action: 'edit', title: 'Modifier' }, { action: 'view', title: 'Voir' }] : [],
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  let url = (e.notification.data && e.notification.data.url) || './';
  if (e.action === 'stop') url = './?timer=1';
  if (e.action === 'edit') url += (url.includes('?') ? '&' : '?') + 'edit=1';
  const target = new URL(url, self.registration.scope).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (c.url.startsWith(self.registration.scope)) { await c.focus(); c.postMessage({ type: 'open', url: target }); return; }
    }
    await self.clients.openWindow(target);
  })());
});
