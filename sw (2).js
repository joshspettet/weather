const CACHE = 'weather-d07c0ea87a';
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './icon.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('weather-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
    const saved = () => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? c.match('./') : undefined)));
    const fresh = fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; });
    e.waitUntil(fresh.catch(() => {}));
    e.respondWith(new Promise((resolve, reject) => {
        let done = false;
        const use = r => { if (!done && r) { done = true; resolve(r); } };
        const timer = setTimeout(() => saved().then(use), 2000);
        fresh.then(r => { clearTimeout(timer); if (r.ok) use(r); else saved().then(x => use(x || r)); }, err => { clearTimeout(timer); saved().then(x => x ? use(x) : reject(err)); });
    }));
});
