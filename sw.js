const V = '3.4'; // raise this with every change, so phones fetch the new copy
// every file with its size and fingerprint: an update downloads only what changed
const F = {"./": [25160, "42ffc95194"], "app.js": [72701, "b126e050e2"], "art.js": [31747, "4fdc937f6a"], "content.js": [19098, "95e5108c45"], "fonts/baloo-arabic-500.woff2": [20044, "8ab7121f6b"], "fonts/baloo-arabic-700.woff2": [20088, "34e1daddd4"], "fonts/baloo-arabic-800.woff2": [18948, "c1d39ee351"], "fonts/baloo-latin-500.woff2": [21812, "f940627c01"], "fonts/baloo-latin-700.woff2": [21976, "b114dee46b"], "fonts/baloo-latin-800.woff2": [20972, "59fceb9e89"], "icon-180.png": [8294, "ea412bc5bf"], "icon-192.png": [8857, "bee06358fe"], "icon-512.png": [30394, "92f047b151"], "manifest.webmanifest": [513, "3180dda32d"], "names.js": [4735, "11633b1c51"], "pwa.js": [10412, "a27fa9672b"], "voice-f-ar-f.mp3": [974061, "6e44fd8e87"], "voice-f-ar-m.mp3": [945837, "fe11e6ebc3"], "voice-f-en.mp3": [992205, "9199da1121"], "voice-f-names.mp3": [977229, "eab2100423"], "voice-m-ar-f.mp3": [1005741, "71817a8a2e"], "voice-m-ar-m.mp3": [987021, "88175ea789"], "voice-m-en.mp3": [1033101, "33e6aa57e6"], "voice-m-names.mp3": [987021, "03fa3c0f5d"], "voice.js": [7004, "55a75ad61e"]};
const C = 'nafasi-' + V, IX = '__files';
const tell = async p => { for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage({ nafasi: p }); };
async function fill() {
  const c = await caches.open(C), have = {}; // files kept from an earlier version, by fingerprint
  for (const k of await caches.keys()) if (k.startsWith('nafasi-') && k !== C) { const o = await caches.open(k), ix = await o.match(IX); if (ix) for (const [u, [, h]] of Object.entries(await ix.json())) have[u + h] = o; }
  const need = []; for (const u in F) { const o = have[u + F[u][1]], r = o && await o.match(u); if (r) await c.put(u, r); else need.push(u); }
  const all = need.reduce((n, u) => n + F[u][0], 0) || 1; let got = 0, last = -1;
  const step = n => { got += n; const p = Math.min(99, Math.floor(got / all * 100)); if (p !== last) { last = p; tell(p); } };
  tell(0);
  for (const u of need) { const r = await fetch(new Request(u, { cache: 'reload' })); if (!r.ok) throw new Error(u);
    const rd = r.body.getReader(), parts = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; step(value.length); } step(F[u][0] - n);
    await c.put(u, new Response(new Blob(parts), { headers: { 'Content-Type': r.headers.get('Content-Type') || '' } })); }
  await c.put(IX, new Response(JSON.stringify(F))); await tell(100);
}
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(fill()); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('nafasi-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(C).then(c => c.match(r.mode === 'navigate' ? './' : r, { ignoreSearch: true })).then(h => h || fetch(r))); });
