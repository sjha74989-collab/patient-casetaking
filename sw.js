// Bump this number whenever you change any cached file.
const CACHE_NAME = 'patient-case-taking-v4';

// File names match the GitHub repo exactly (GitHub Pages is case-sensitive).
// A missing file is skipped, so a typo here will not break installation.
const SHELL = [
  './',
  './index.html',
  './doctor.html',
  './patient.html',
  './patientdashboard.html',
  './style.css',
  './login.js',
  './script.js',
  './dashboard.js',
  './backup.js',
  './labs.js',
  './labs.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(SHELL.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network first, so new deployments show up immediately; cache is the offline fallback.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  if (req.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;   // leave other sites alone
  if (url.pathname.includes('/api/')) return;        // never cache backend / patient data

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
