const CACHE_NAME = "taxbodh-v2";

// Only cache assets that actually exist at these paths in Next.js
const ASSETS_TO_CACHE = [
  "/",
  "/logo.png",
  "/favicon.png",
  "/manifest.json",
];

// Minimal offline HTML page served when user navigates offline
const OFFLINE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TaxBodh.ai — Offline</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box;}
    body{min-height:100vh;background:#000;color:#fff;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;text-align:center;padding:2rem;}
    .icon{font-size:4rem;margin-bottom:1.5rem;}
    h1{font-size:1.75rem;font-weight:900;letter-spacing:-0.03em;margin-bottom:0.75rem;}
    p{color:rgba(255,255,255,0.4);font-size:0.875rem;max-width:320px;line-height:1.6;}
    .badge{margin-top:2rem;display:inline-block;padding:0.5rem 1.25rem;background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.3);color:#10b981;border-radius:9999px;font-size:0.75rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;}
  </style>
</head>
<body>
  <div>
    <div class="icon">⚡</div>
    <h1>You're Offline</h1>
    <p>TaxBodh.ai requires a connection to deliver real-time tax intelligence. Please check your network and try again.</p>
    <div class="badge">taxbodh.ai</div>
  </div>
</body>
</html>`;

// Install: cache static assets
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }).catch((err) => {
      console.warn("[SW] Failed to cache some assets:", err);
    })
  );
  self.skipWaiting();
});

// Activate: clean up old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Fetch: network-first for navigation, cache-first for assets
self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Skip non-GET requests and browser-extension requests
  if (request.method !== "GET" || !request.url.startsWith("http")) return;

  // Skip API calls entirely (don't cache dynamic API responses)
  if (request.url.includes("/api/")) {
    event.respondWith(
      fetch(request).catch(() => {
        return new Response(
          JSON.stringify({ error: "offline", message: "No internet connection. Please try again when online." }),
          { status: 503, headers: { "Content-Type": "application/json" } }
        );
      })
    );
    return;
  }

  // Navigation requests: network-first, fallback to offline page
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          // Cache successful page navigations
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          // Return inline offline page
          return new Response(OFFLINE_HTML, {
            status: 200,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          });
        })
    );
    return;
  }

  // Static assets: cache-first
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((res) => {
        // Cache successful static asset fetches
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return res;
      }).catch(() => {
        // Nothing to fall back to for static assets
        return new Response("", { status: 408 });
      });
    })
  );
});
