importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");

/* เก็บตัวหน้าเว็บไว้ในเครื่อง: เปิดจากแคชทันที แล้วดึงฉบับใหม่เบื้องหลังไว้ใช้ครั้งถัดไป
   ไม่เก็บข้อมูลจากเซิร์ฟเวอร์ (script.google.com) จึงไม่มีเงินเดือนหรือข้อมูลส่วนตัวในแคชนี้ */
const CACHE = 'csg-shell-v1';
const CDN = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com', 'https://cdnjs.cloudflare.com'];

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('csg-shell-') && k !== CACHE).map((k) => caches.delete(k)))));
});

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const local = url.origin === self.location.origin &&
    (req.mode === 'navigate' || /\.(html|webmanifest|png|jpe?g|svg|webp|ico|css)$/.test(url.pathname));
  if (!local && !CDN.includes(url.origin)) return;
  const key = local ? url.origin + url.pathname : req.url;   // ไม่แยกแคชตาม ?พารามิเตอร์

  const cached = caches.open(CACHE).then((c) => c.match(key));
  const fresh = fetch(req, local ? {cache: 'no-cache'} : undefined).then(async (res) => {
    if ((res.ok && !res.redirected) || res.type === 'opaque') {
      const copy = res.clone();
      await (await caches.open(CACHE)).put(key, copy);
    }
    return res;
  });
  e.respondWith(cached.then((hit) => hit || fresh));
  e.waitUntil(fresh.catch(() => {}));
});
