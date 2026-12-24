// Liefert Dateien aus, die auf den Einstellseiten gespeichert wurden (siehe twitch/direkt.js).
// Alles andere kommt ganz normal aus dem Netz.
// Copyright (C) 2026 areadox – GPL-3.0-or-later
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function ausliefern(anfrage) {
  const lager = await caches.open('hilfen-dateien');
  const da = await lager.match(anfrage.url.split(/[?#]/)[0]);
  if (!da) return fetch(anfrage);
  const bereich = /^bytes=(\d+)-(\d*)$/.exec(anfrage.headers.get('range') || '');
  if (!bereich) return da;
  // Audio und Video fragen in Stücken
  const blob = await da.blob(), von = Number(bereich[1]);
  if (von >= blob.size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${blob.size}` } });
  const bis = Math.min(bereich[2] ? Number(bereich[2]) : blob.size - 1, blob.size - 1);
  return new Response(blob.slice(von, bis + 1), { status: 206, headers: { 'Content-Type': blob.type, 'Content-Length': String(bis - von + 1),
    'Content-Range': `bytes ${von}-${bis}/${blob.size}`, 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method === 'GET' && url.origin === location.origin && url.pathname.includes('-overlay/')) e.respondWith(ausliefern(e.request));
});
