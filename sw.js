// Deník postavy – offline režim. Stránka se bere z mezipaměti, deník se zkusí stáhnout čerstvý.
const C="denik-v2";
const SHELL=["./","index.html","manifest.webmanifest","ikona.svg","ikona-180.png","ikona-512.png"];
const EXTRA=["img/mirak.webp","img/saya.webp","img/zenis.webp"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL).then(()=>Promise.all(EXTRA.map(u=>c.add(u).catch(()=>{}))))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin) return;
  // vždy nejdřív síť (ať jsou novinky hned), bez sítě mezipaměť
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))));
});
