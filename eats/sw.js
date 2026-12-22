/* ร้านที่เราไป: โหลดจากเน็ตก่อนเสมอ ใช้ของที่เก็บไว้เฉพาะตอนเน็ตหลุด */
const C = "eats-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const nav = e.request.mode === "navigate", key = nav ? new URL("./", self.registration.scope).href : u.origin + u.pathname;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(C).then(k => k.put(key, c))); }
    return r;
  }).catch(async err => { const m = await (await caches.open(C)).match(key); if (m) return m; throw err; }));
});
