// Service Worker for 地震発生時ダッシュボード PWA (v3.0.0)
const CACHE_NAME = 'eq-dash-v3';
const urlsToCache = [
  './',
  './index.html',
  './icchecker.html',
  './iphone_checker.html',
  './android_checker.html',
  './manual.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
];

// インストール時（1件失敗しても全体は止めない。GitHub Pagesのサブパスでも相対URLで動作）
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.allSettled(urlsToCache.map(url => cache.add(url)))
    ).then(() => self.skipWaiting())
  );
});

// アクティベーション時：古いキャッシュ削除
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames =>
      Promise.all(cacheNames.map(cacheName =>
        cacheName !== CACHE_NAME ? caches.delete(cacheName) : undefined
      ))
    ).then(() => self.clients.claim())
  );
});

// フェッチ時：同一オリジンGETはキャッシュ優先（オフライン閲覧）＋裏で更新
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // 外部リンク・速度計測等はSW対象外

  event.respondWith(
    caches.match(request).then(cached => {
      const network = fetch(request).then(response => {
        if (response && response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
        }
        return response;
      }).catch(() =>
        cached || (request.mode === 'navigate' ? caches.match('./index.html') : undefined)
      );
      return cached || network;
    })
  );
});
