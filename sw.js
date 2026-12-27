// オフライン用: 版ごとにアプリのファイルを保存して返す。
// 更新するときは VERSION を上げる → 新しい版が裏で準備され、画面に「更新する」が出る
const VERSION = 'v2';
const CACHE = 'knowno-' + VERSION;
const FILES = ['./', './index.html', './manifest.json', './dict/ejdict.js', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', e => {
  // ブラウザのキャッシュを通さず最新を取得して保存
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});

// 画面の「更新する」ボタンから呼ばれたら、新しい版に切り替える
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true, cacheName: CACHE }).then(r => r || fetch(e.request)));
});
