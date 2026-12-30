const CACHE_NAME = 'deep-video-ai-v2'
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './app-icon.svg']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))).then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  const isAsset = /\.(?:js|css|png|svg|webmanifest)$/.test(url.pathname)
  if (!isAsset && url.pathname !== new URL('./', self.location).pathname && url.pathname !== `${new URL('./', self.location).pathname}index.html`) return
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached
      return fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
        }
        return response
      }).catch(() => caches.match('./index.html'))
    }),
  )
})
