const PREFIX = self.registration.scope.includes('/weather-dev/') ? 'wxdev-v' : 'wx-v';
const CACHE = PREFIX + '291';
const SHELL = ['./', 'index.html', 'suncalc.js', 'quotes.js', 'fortunes.js', 'fun.js', 'saju.js', 'mind.js', 'movies.js', 'rain3d.js', 'puzzle-words.js', 'manifest.webmanifest', 'icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, {cache:'reload'})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// cache the app itself, its libraries and fonts, and forecasts; map tiles and radar pictures go to the normal browser cache only
const isWx = u => new URL(u).hostname === 'api.open-meteo.com';
const KEEP = u => { const h = new URL(u).hostname; return h === location.hostname || h === 'cdn.jsdelivr.net' || h.endsWith('gstatic.com') || h === 'fonts.googleapis.com' || h === 'api.open-meteo.com'; };
// Network first, always revalidating the app's own files (GitHub Pages sends max-age=600,
// which would otherwise let the phone reuse a stale copy for 10 minutes). Cache is the offline fallback.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('.supabase.co')) return;   // never cache account data; let it go straight to the network
  const sameOrigin = new URL(e.request.url).origin === location.origin;
  const net = sameOrigin ? fetch(e.request.url, {cache:'no-cache', credentials:'same-origin'}) : fetch(e.request);
  e.respondWith(
    net.then(res => {
        if (res.ok && KEEP(e.request.url)) {
          // forecasts are stored with the time they arrived, so an offline copy can say how old it is
          if (isWx(e.request.url)) res.clone().blob().then(b => caches.open(CACHE).then(c => c.put(e.request, new Response(b, { headers: { 'content-type': 'application/json', 'x-wx-at': String(Date.now()) } })))).catch(() => {});
          else { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); }
        }
        return res;
      })
      .catch(() => caches.match(e.request, {ignoreSearch:!isWx(e.request.url)}).then(r => {
        if (!r || !isWx(e.request.url)) return r;
        const h = new Headers(r.headers); h.set('x-wx-from-cache', '1');   // tell the app this is a saved copy, not fresh weather
        return r.blob().then(b => new Response(b, { status: 200, headers: h }));
      }))
  );
});

// ---- reminders: show push notifications, open the app when tapped ----
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { title: 'Weather', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Weather reminder', {
    body: d.body || '', tag: d.tag || 'wx', icon: 'icon.svg', badge: 'icon.svg', data: { url: './' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow('./');
  }));
});
