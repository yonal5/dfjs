const CACHE_NAME = "scout-hike-v1";

const CORE_ASSETS = [
  "/",
  "/index.html"
];

// ========================================
// INSTALL SERVICE WORKER
// ========================================

self.addEventListener("install", event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      await cache.addAll(CORE_ASSETS);

      // Precache Vite's compiled JS and CSS.
      const response = await cache.match("/index.html");
      const html = await response.text();

      const assets = [
        ...html.matchAll(
          /(?:src|href)=["'](\/assets\/[^"']+)["']/g
        )
      ].map(match => match[1]);

      await cache.addAll([...new Set(assets)]);
    })()
  );
});

// ========================================
// ACTIVATE SERVICE WORKER
// ========================================

self.addEventListener("activate", event => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter(
            key =>
              key.startsWith("scout-hike-") &&
              key !== CACHE_NAME
          )
          .map(key => caches.delete(key))
      );

      await self.clients.claim();
    })()
  );
});

// ========================================
// OFFLINE WEBSITE LOADING
// ========================================

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  // Never cache POST, PUT, PATCH or DELETE.
  if (request.method !== "GET") return;

  // Never cache external backend requests.
  if (url.origin !== self.location.origin) return;

  // Never cache private API responses.
  if (
    url.pathname === "/api" ||
    url.pathname.startsWith("/api/") ||
    request.headers.has("Authorization")
  ) {
    return;
  }

  // HTML pages: network first.
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);

          if (
            response.ok &&
            response.headers
              .get("content-type")
              ?.includes("text/html")
          ) {
            const cache = await caches.open(CACHE_NAME);

            await cache.put(
              "/index.html",
              response.clone()
            );
          }

          return response;
        } catch {
          const cache = await caches.open(CACHE_NAME);

          return (
            await cache.match("/index.html")
          ) || new Response(
            "Scout Hike is offline. Connect to the internet and try again.",
            {
              status: 503,
              headers: {
                "Content-Type": "text/plain"
              }
            }
          );
        }
      })()
    );

    return;
  }

  // Cache only static website assets.
  const staticDestinations = [
    "script",
    "style",
    "image",
    "font"
  ];

  if (!staticDestinations.includes(request.destination)) {
    return;
  }

  // Static assets: cache first.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      const cached = await cache.match(request);

      if (cached) {
        return cached;
      }

      try {
        const response = await fetch(request);

        const contentType =
          response.headers.get("content-type") || "";

        // Prevent caching HTML as JavaScript or CSS.
        if (
          response.ok &&
          !contentType.includes("text/html")
        ) {
          await cache.put(
            request,
            response.clone()
          );
        }

        return response;
      } catch {
        return Response.error();
      }
    })()
  );
});

// ========================================
// PUSH NOTIFICATIONS
// ========================================

self.addEventListener("push", event => {
  let payload = {};

  try {
    payload = event.data
      ? event.data.json()
      : {};
  } catch {
    payload = {
      body: event.data
        ? event.data.text()
        : ""
    };
  }

  const title =
    payload.title || "Scout Hike Update";

  const options = {
    body:
      payload.body ||
      "You have a new notification.",

    tag:
      payload.tag ||
      "scout-hike-notification",

    data: {
      url: payload.url || "/"
    },

    renotify: true
  };

  event.waitUntil(
    self.registration.showNotification(
      title,
      options
    )
  );
});

// ========================================
// NOTIFICATION CLICK
// ========================================

self.addEventListener("notificationclick", event => {
  event.notification.close();

  let target;

  try {
    target = new URL(
      event.notification.data?.url || "/",
      self.location.origin
    );

    if (target.origin !== self.location.origin) {
      target = new URL("/", self.location.origin);
    }
  } catch {
    target = new URL("/", self.location.origin);
  }

  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true
      });

      for (const client of windows) {
        if (
          new URL(client.url).origin ===
            self.location.origin &&
          "focus" in client
        ) {
          if ("navigate" in client) {
            await client.navigate(target.href);
          }

          await client.focus();

          return;
        }
      }

      await self.clients.openWindow(target.href);
    })()
  );
});