const C="prakshut-v1";
const SHELL=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const same=new URL(r.url).origin===location.origin;
  const put=res=>{if(res&&(res.ok||res.type==="opaque")){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res};
  if(same){
    // file milik app: ambil versi terbaru dulu, cadangan dari cache saat offline
    e.respondWith(fetch(r).then(put).catch(()=>caches.match(r).then(h=>h||(r.mode==="navigate"?caches.match("index.html"):Response.error()))));
  }else{
    // library luar (Excel): cache dulu
    e.respondWith(caches.match(r).then(h=>h||fetch(r).then(put)));
  }
});
