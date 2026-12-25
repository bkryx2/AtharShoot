/* AtharShoot — keeps the whole game on the device, so it opens without internet.
   Written by tools/release.py from tools/sw.template.js: edit the template, not this copy. */
'use strict';
const VERSION = '1.2.8', FILES = {
 "": "064788acc659",
 "css/game.css": "26586d184d17",
 "data/en.json": "c60152a1ed96",
 "data/gs.json": "e3d5b8cb4a1c",
 "data/gy.json": "adafabc2e965",
 "data/ms.json": "7aec195919ea",
 "data/ob.json": "f72117bfed23",
 "data/op.json": "95bf1c588a3c",
 "fonts/rubik-arabic.woff2": "f5052e4870bf",
 "fonts/rubik-latin.woff2": "691cd1d9b4c0",
 "js/art-cast.js": "1ff67544612d",
 "js/art.js": "b3fff47131d5",
 "js/audio.js": "0f58b33a988b",
 "js/bank.js": "925cdf6bd272",
 "js/ducks.js": "7bfa17b5771b",
 "js/fingerprint.js": "d383bfd90c47",
 "js/game.js": "6215702f71b7",
 "js/install.js": "65ea2bc6453b",
 "js/meta.js": "fbd4065131f8",
 "js/share.js": "de454e2ada9e",
 "js/ui.js": "1c9073a6f7ef",
 "js/world.js": "32a30b413362",
 "manifest.webmanifest": "014a17079125",
 "icons/splash.webp": "b3a94bd7b7ed",
 "icons/icon-192.png": "9143eda5bc39"
}, CACHE = 'atharshoot';        // file → fingerprint of its content
const at = n => self.registration.scope + n + '?v=' + FILES[n];               // './' is stored under the empty name
const tell = async m => { for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage(m); };

/* every file is stored as soon as it arrives: a broken connection resumes where it stopped,
   and an update downloads only what really changed */
async function save() {
  const box = await caches.open(CACHE), todo = []; for (const n in FILES) if (!await box.match(at(n))) todo.push(n);
  const all = Object.keys(FILES).length; let done = all - todo.length; const one = async () => {
    for (let n; (n = todo.shift()) != null;) {
      const r = await fetch(self.registration.scope + n, { cache: 'no-cache' }), type = r.headers.get('content-type') || '';
      if (!r.ok || (n && /text\/html/.test(type))) throw new Error('not saved: ' + (n || 'page') + ' ' + r.status);   // a login or block page must never be stored as a game file
      const body = await r.blob(); if (!n && !(await body.text()).includes('content="' + VERSION + '"')) throw new Error('page of another version');
      if (crypto && crypto.subtle) { const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', await body.arrayBuffer()))].map(b => b.toString(16).padStart(2, '0')).join(''); if (!h.startsWith(FILES[n])) throw new Error('hash mismatch: ' + (n || 'page')); }
      await box.put(at(n), new Response(body, { headers: { 'content-type': type } })); done++; tell({ saved: done, all });
    }
  };
  await Promise.all([one(), one(), one()]);
}
self.addEventListener('install', e => e.waitUntil(save()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const box = await caches.open(CACHE), keep = new Set(Object.keys(FILES).map(at)); for (const r of await box.keys()) if (!keep.has(r.url)) await box.delete(r);
  await self.clients.claim(); tell({ ready: VERSION });
})()));
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), scope = self.registration.scope; if (e.request.method !== 'GET' || !u.href.startsWith(scope)) return;
  let n; try { n = decodeURIComponent((u.origin + u.pathname).slice(scope.length)); } catch (e) { return; } if (n === 'index.html') n = ''; if (!(n in FILES)) return;
  e.respondWith(caches.open(CACHE).then(b => b.match(at(n))).then(r => r || fetch(e.request)));
});
