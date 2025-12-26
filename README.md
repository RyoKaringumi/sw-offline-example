# sw-offline-example

サービスワーカーを利用することで、nextjsの特定のページをキャッシュし、ネットワーク接続が出来ない環境下でも特定のページを表示出来るようにするサンプルです。

## 試し方

```
npm install
npm run dev
```

http://localhost:3000

にアクセスし、Devtoolsからofflineにしてください

```
You are offline
This is the offline page served by the service worker.
```

と表示されれば、オフライン時に専用の情報を表示しています。

## 解説

`public/src/sw.js` にサービスワーカーのコードがあります。

`app\ServiceWorkerRegister.tsx` でサービスワーカーを登録しています。

`app\offline\page.tsx` にオフライン時に表示するページを定義しています。


