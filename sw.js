// เปลี่ยนเลขเวอร์ชันทุกครั้งที่อัปโหลดไฟล์ใหม่ เพื่อให้เครื่องผู้เรียนอัปเดต
const VER='v356';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open('core-'+VER).then(c=>c.addAll(CORE)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!=='core-'+VER&&k!=='cdn').map(k=>caches.delete(k))))
  // v285: ลบข้อมูลออนไลน์ที่เคยถูกเก็บค้างไว้ผิดๆ (ฐานข้อมูล/ล็อกอิน ต้องอ่านสดเสมอ)
  .then(()=>caches.open('cdn')).then(c=>c.keys().then(rs=>Promise.all(rs.filter(q=>!CACHE_HOST.test(new URL(q.url).hostname)).map(q=>c.delete(q)))))
  .then(()=>self.clients.claim()));});
// เก็บไว้ใช้ออฟไลน์เฉพาะไฟล์ไลบรารีและฟอนต์ ข้อมูลออนไลน์ (Firebase, Google Sheets) ไม่เก็บ
const CACHE_HOST=/(^|\.)(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    // หน้าเว็บของเรา: ลองเน็ตก่อน (ได้เวอร์ชันใหม่) ถ้าไม่มีเน็ตใช้ของที่เก็บไว้
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open('core-'+VER).then(c=>c.put(r,cp));return res;}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));
  }else if(CACHE_HOST.test(u.hostname)){
    // Pyodide และฟอนต์: เก็บไว้ครั้งแรก ครั้งต่อไปใช้ออฟไลน์ได้
    e.respondWith(caches.open('cdn').then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res;}))));
  }
  // อื่นๆ (ฐานข้อมูลออนไลน์): ไม่ยุ่ง ให้เบราว์เซอร์ไปอ่านสดจากเน็ต
});
