// RAYIS service worker — faqat MAVJUD fayllar keshlanadi; bittasi yoʻq boʻlsa oʻrnatish buzilmaydi.
// Yangi sahifa qoʻshilganda yoki koʻchirilganda VERSION ni oshiring.
const VERSION = "rayis-v2";
const SHELL = [
  "", "index.html", "katalog.html", "kategoriya.html", "mahsulot.html", "savat.html",
  "bozor.html", "ustalar.html", "transport.html", "universal.html",
  "qurilish.html",
  "assets/css/theme.css", "assets/js/firebase.js", "assets/js/i18n.js",
  "assets/js/format.js", "assets/js/ui.js", "assets/js/cart.js",
  "manifest.json", "assets/img/logo.svg", "assets/img/icon-192.png", "assets/img/icon-512.png"
].map(u => new URL(u === "/" ? "./" : u, self.registration.scope).href);

self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await Promise.allSettled(SHELL.map(u => c.add(u)));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.startsWith(new URL("panel/", self.registration.scope).pathname)) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res.ok) (await caches.open(VERSION)).put(req, res.clone());
      return res;
    } catch (_) {
      return (await caches.match(req)) || (await caches.match(new URL("index.html", self.registration.scope).href)) || Response.error();
    }
  })());
});
