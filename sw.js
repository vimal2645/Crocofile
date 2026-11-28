// CrocoFile Service Worker — enables PWA install prompt
const CACHE = 'crocofile-v1';

// Core files to cache for offline use
const PRECACHE = [
  '/',
  '/style.css',
  '/script.js',
  '/icon.svg',
  '/crocofile-logo.png',
  '/vendor/pdf-lib.min.js',
  '/vendor/pdf.min.js',
  '/vendor/pdf.worker.min.js',
  '/vendor/fflate.umd.js',
  '/vendor/docx.bundle.js',
  '/vendor/reamkit.bundle.js',
  '/js/shared/ui.js',
  '/js/shared/file-handler.js',
  '/js/shared/download.js',
  '/js/shared/validator.js',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first strategy (fresh content, falls back to cache offline)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
