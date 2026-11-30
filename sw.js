// Service worker: l'app si apre anche senza rete e mostra sempre i dati più nuovi quando c'è.
const VERSION = "v3";
const CORE = "core-" + VERSION;
const IMAGES = "img-" + VERSION;
const SHELL = ["./", "./index.html", "./data.js", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CORE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== CORE && k !== IMAGES).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

// Pagina e dati: prima la rete (così l'aggiornamento del lunedì si vede subito), se manca la rete la copia salvata.
async function networkFirst(req) {
  const cache = await caches.open(CORE);
  try {
    const res = await fetch(req, { cache: "no-cache" });
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch {
    return (await cache.match(req, { ignoreSearch: true })) || (await cache.match("./index.html")) || Response.error();
  }
}

// Locandine e font: prima la copia salvata, poi la rete.
async function cacheFirst(req) {
  const cache = await caches.open(IMAGES);
  const hit = await cache.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res.ok || res.type === "opaque") {
      cache.put(req, res.clone());
      trim(cache, 150);
    }
    return res;
  } catch {
    return Response.error();
  }
}

async function trim(cache, max) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) { e.respondWith(networkFirst(req)); return; }
  if (url.hostname === "image.tmdb.org" || url.hostname === "fonts.gstatic.com" || url.hostname === "fonts.googleapis.com") {
    e.respondWith(cacheFirst(req));
  }
});
