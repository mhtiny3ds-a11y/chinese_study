/* ZhùLǐ service worker: lưu sẵn vỏ ứng dụng để mở được khi mất mạng. */
const CACHE = 'zhuli-app-v4';
const SHELL = ['./', 'index.html', 'css/app.css?v=4', 'js/firebase-config.js?v=4', 'js/data.js?v=4', 'js/zh.js?v=4', 'js/app.js?v=4', 'js/cloud.js?v=4', 'vendor/firebase.js', 'vendor/pinyin-pro.js',
  'manifest.webmanifest', 'icon.svg', 'favicon.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'fonts/baloo2-normal-600-800-vietnamese.woff2', 'fonts/baloo2-normal-600-800-latin.woff2', 'fonts/baloo2-normal-600-800-latin-ext.woff2',
  'fonts/nunito-normal-500-800-vietnamese.woff2', 'fonts/nunito-normal-500-800-latin.woff2', 'fonts/nunito-normal-500-800-latin-ext.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.startsWith('zhuli')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // mạng trước, lỗi mạng thì dùng bản đã lưu
  e.respondWith(fetch(r).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); return res; }).catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
});
