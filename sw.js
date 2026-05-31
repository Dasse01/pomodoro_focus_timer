/* 뽀모도로 포커스 타이머 — 서비스 워커
   캐시 우선(cache-first) 전략으로 오프라인 동작을 지원한다.
   앱 업데이트 시 아래 CACHE 버전 숫자만 올리면 캐시가 갱신된다. */
const CACHE = 'pomodoro-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png'
];

/* 설치: 핵심 파일 미리 캐시 */
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

/* 활성화: 이전 버전 캐시 정리 */
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

/* 요청 가로채기: 캐시에 있으면 캐시, 없으면 네트워크 후 캐시에 저장 */
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((hit) => {
      if (hit) return hit;
      return fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
