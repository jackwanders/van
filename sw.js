// Bumps the cache whenever you change index.html or sw.js itself.
const CACHE = "pacifica-movies-v1";
const SHELL = ["./", "./index.html", "./movies.json"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);

  // movies.json: network-first so it refreshes whenever there's signal,
  // but fall back to the cached copy when offline (the whole point in the OBX).
  if (url.pathname.endsWith("movies.json")) {
    e.respondWith(
      fetch(e.request)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
          return res;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }

  // Everything else (the page shell): cache-first.
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
