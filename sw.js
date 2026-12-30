// オフライン用: 版ごとにアプリのファイルを保存して返す。
// 更新するときは VERSION を上げる → 新しい版が裏で準備され、すぐ切り替わり、画面に「更新する」が出る
const VERSION = 'v19';
const CACHE = 'knowno-' + VERSION;
const FILES = ['./', './index.html', './manifest.json', './dict/ejdict.js', './dict/jmdict.js', './dict/jmdict_es.js', './dict/es_en.js', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/logo.svg', './fonts/InstrumentSans.ttf'];

self.addEventListener('install', e => {
  // ブラウザのキャッシュを通さず最新を取得して保存
  // 待機させずにすぐ有効にする（iPhoneでは待機中の版への切り替えが不安定なため）
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

// 古い版の画面の「更新する」ボタン用（互換のため残す）
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true, cacheName: CACHE }).then(r => r || fetch(e.request)));
});
