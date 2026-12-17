// เปลี่ยนเลขเวอร์ชันทุกครั้งที่อัปโหลดไฟล์ใหม่ เพื่อให้เครื่องผู้เรียนอัปเดต
const VER='v284';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open('core-'+VER).then(c=>c.addAll(CORE)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!=='core-'+VER&&k!=='cdn').map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    // หน้าเว็บของเรา: ลองเน็ตก่อน (ได้เวอร์ชันใหม่) ถ้าไม่มีเน็ตใช้ของที่เก็บไว้
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open('core-'+VER).then(c=>c.put(r,cp));return res;}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));
  }else{
    // Pyodide และฟอนต์: เก็บไว้ครั้งแรก ครั้งต่อไปใช้ออฟไลน์ได้
    e.respondWith(caches.open('cdn').then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res;}))));
  }
});
