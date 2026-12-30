// Écrit par outils/version.mjs à chaque mise en ligne : ne pas modifier public/sw.js à la main.
// Toute l'app est gardée dans le téléphone : elle s'ouvre sans réseau, et une version n'est jamais mélangée avec une autre.
const V = 'abraj-__VERSION__', FICHIERS = __FICHIERS__;
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(V); await Promise.all(FICHIERS.map(async u => { const r = await fetch(new Request(u, { cache: 'reload' })); if (!r.ok) throw new Error(`${u} ${r.status}`); await c.put(u, r); })); })()));
self.addEventListener('message', e => { if (e.data === 'remplacer') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('abraj-') && k !== V) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => { const c = await caches.open(V); return (await c.match(u.pathname)) || fetch(e.request); })());
});
