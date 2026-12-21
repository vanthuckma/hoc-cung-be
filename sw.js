// Phiên bản 20261221-v340 (phải trùng self.VERSION trong precache.js – npm test sẽ kiểm tra)
/* Học cùng bé – service worker: học offline toàn bộ (âm thanh, hình ảnh, video) */
importScripts('./precache.js?v=20261221-v340'); // self.PRECACHE = [...], self.VERSION = '...'
const CORE = 'benam-core-' + self.VERSION;
const VIDEO = 'benam-video-v1';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CORE);
    // tải từng nhóm nhỏ để không quá tải điện thoại
    const list = self.PRECACHE.slice();
    while (list.length) {
      await Promise.all(list.splice(0, 12).map(async u => {
        const req = new Request(u, { cache: 'reload' });
        const res = await fetch(req);
        if (!res.ok) throw new Error(`Không tải được ${u}: ${res.status}`);
        await c.put(req, res);
      }));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const videosInCore = self.PRECACHE.some(u => u.endsWith('.mp4'));
    for (const k of await caches.keys()) {
      if (k.startsWith('benam-core-') && k !== CORE) await caches.delete(k);
      // video đã nằm trong gói offline chính: bỏ bản sao cũ để đỡ tốn bộ nhớ
      if (k === VIDEO && videosInCore) await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

async function rangeResponse(req, res) {
  const range = req.headers.get('range');
  if (!range) return res;
  const buf = await res.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const size = buf.byteLength;
  let start = m[1] ? parseInt(m[1], 10) : 0;
  let end = m[2] ? parseInt(m[2], 10) : size - 1;
  if (!m[1] && m[2]) { start = size - parseInt(m[2], 10); end = size - 1; }
  end = Math.min(end, size - 1);
  start = Math.max(0,start);
  if (!m[0] || start >= size || end < start) return new Response(null,{status:416,headers:{"Content-Range":`bytes */${size}`}});
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: { 'Content-Type': res.headers.get('Content-Type') || 'video/mp4', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' }
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('.mp4')) {
    e.respondWith((async () => {
      const key = url.href;
      const hit = await caches.match(key, { cacheName: VIDEO, ignoreSearch: true });
      if (hit) return rangeResponse(req, hit);
      const coreHit = await caches.match(req.url, {cacheName: CORE});
      if (coreHit) return rangeResponse(req, coreHit);
      return fetch(req);
    })());
    return;
  }
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html', { cacheName: CORE }).then(r => r || fetch(req)).catch(() => fetch(req)));
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return req.headers.has("range") ? rangeResponse(req, hit) : hit;
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') { const c = await caches.open(CORE); c.put(req, res.clone()); }
      return res;
    } catch (err) {
      return new Response('', { status: 504 });
    }
  })());
});
