// 킨볼 점수판 서비스워커
// 방식: 인터넷 우선 — 인터넷이 되면 항상 깃허브의 최신 파일을 가져오고,
//        인터넷이 끊겼을 때만 마지막으로 저장해 둔 파일을 보여 줍니다.
// 큰 수정 후 예전 저장본을 싹 지우고 싶으면 아래 번호만 올리세요. (v1 → v2)
const CACHE = 'kinball-v1';

const CORE = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// 설치: 기본 파일을 미리 저장
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)));
  self.skipWaiting();
});

// 활성화: 이 앱의 예전 버전 저장본만 삭제 (같은 주소의 다른 앱 저장본은 건드리지 않음)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('kinball-') && k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// 요청 처리: 인터넷 우선, 실패하면 저장본
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => {
          if (hit) return hit;
          if (req.mode === 'navigate') return caches.match('./index.html');
          return Response.error();
        })
      )
  );
});
