// キャッシュのバージョン情報です
// 明示的にキャッシュを更新しなければならないとき、ここの番号を更新することでアップデートすることが出来ます。
const VERSION = 'v2';

// キャッシュ名の定義
const STATIC_CACHE = `static-${VERSION}`;
const PAGE_CACHE = `pages-${VERSION}`;

// ここに記述されているページは、サービスワーカーを登録した時に*必ず*キャッシュされます。
// インストールした段階で、直ぐにサーバーへリクエストを送信し、その結果にをキャッシュしています。
const PRECACHE_URLS = [
  '/offline',    // オフラインである事を表示するページ
];

// これは、サービスワーカーをインストールした時に一度だけ実行されます。
// ---------- install ----------
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(PAGE_CACHE).then((cache) => {
	  // すべてのキャッシュしておくページにリクエストを飛ばして、全てをキャッシュします。
	  // オフラインの時に表示されるページもここでキャッシュします。
      return cache.addAll(PRECACHE_URLS);
    })
  );
  self.skipWaiting();
});

// サービスワーカーが有効になったタイミングで一度だけ実行されます。
// ---------- activate ----------
self.addEventListener('activate', (event) => {
  event.waitUntil(
	// 古いキャッシュを削除します
	// バージョン番号が新しくなった時に、古いキャッシュを削除するための処理です
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => ![STATIC_CACHE, PAGE_CACHE].includes(key))
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// このドメインで、HTTPリクエストが発生した時、必ずこの関数が呼び出されます。
// ---------- fetch ----------
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  
  // _next/static/というパスから始まる場合、それは今後一生変わる事がない(immutable)ファイルであり、永続的にキャッシュして問題ないです。
  // もし、ソースコードを変更した場合でも、ファイルの名前が変化するので、問題ありません。
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(cacheFirst(req, STATIC_CACHE));
    return;
  }

  // ブラウザの移動によるリクエストです。
  if (req.mode === 'navigate') {
    event.respondWith(networkFirst(req, PAGE_CACHE));
    return;
  }

  // 🔹 その他はそのまま
});

// ---------- strategies ----------

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(req);
  if (cached) return cached;

  const res = await fetch(req);
  cache.put(req, res.clone());
  return res;
}

async function networkFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetch(req);
    cache.put(req, res.clone());
    return res;
  } catch {
	// こちらの行を利用することで、オフライン時、キャッシュがあるならそのキャッシュでページを表示する
    // return (await cache.match(req)) || cache.match('/offline');

	// オフライン時は常にオフライン用ページを表示する
	return (cache.match('/offline'));
  }
}