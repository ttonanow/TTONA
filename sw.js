// 또나 서비스 워커: 화면은 항상 최신을 먼저 받고, 오프라인일 때만 저장본을 써요. 서버 데이터는 항상 실시간.
const CACHE = 'ttona-v335';
const CITY = 'ttona-city-1'; // 앱 버전을 올려도 지우지 않는 도시 사진 저장소
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon.svg'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== CITY).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // 도시 사진(img/city/)은 잘 안 바뀌어서 한 번 받으면 저장본을 먼저 씀 (사진을 바꿀 땐 파일 이름을 바꾸기)
  if (u.pathname.includes('/img/city/')) { e.respondWith(caches.match(e.request).then((m) => m || fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CITY).then((c) => c.put(e.request, copy)); } return r; }))); return; }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then((m) => m || caches.match('./index.html'))));
});
