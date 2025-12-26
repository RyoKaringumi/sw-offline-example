self.addEventListener('install', (event) => {
  console.log('Service Worker installed')
})

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.open('v1').then((cache) =>
      cache.match(event.request).then((response) =>
        response || fetch(event.request)
      )
    )
  )
})
