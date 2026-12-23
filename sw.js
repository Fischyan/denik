// Deník postavy, režim bez internetu. Nejdřív síť, aby byly novinky hned. Když neodpoví včas, uložená kopie.
// Písmo a obrázky se berou rovnou z uložené kopie a obnoví se na pozadí.
const C="denik-v4";
const SHELL=["./","index.html","manifest.webmanifest","ikona.svg","ikona-180.png","ikona-512.png","fonty/rc.woff2","fonty/rc-ext.woff2","fonty/al-400.woff2","fonty/al-400-ext.woff2","fonty/al-700.woff2","fonty/al-700-ext.woff2"];
const EXTRA=["img/mirak.webp","img/saya.webp","img/zenis.webp"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL).then(()=>Promise.all(EXTRA.map(u=>c.add(u).catch(()=>{}))))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  // staré balíčky deníků převezmeme, teprve potom staré mezipaměti smažeme
  const c=await caches.open(C);
  for(const k of await caches.keys()){if(k===C||!k.startsWith("denik-"))continue;const o=await caches.open(k);
    for(const r of await o.keys())if(/\/d\/[^/]+\.json/.test(r.url)&&!(await c.match(r,{ignoreSearch:true})))await c.put(r,await o.match(r));
    await caches.delete(k)}
  await self.clients.claim()})()));
const ulozene=async r=>{const m=await caches.match(r,{ignoreSearch:true})||(r.mode==="navigate"?await caches.match("index.html"):null);if(!m)return null;const h=new Headers(m.headers);h.set("x-denik","ulozeno");return new Response(m.body,{status:m.status,headers:h})};
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
  const sit=fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r});
  const stale=/\/(fonty|img)\/|\/ikona/.test(u.pathname);
  e.respondWith((async()=>{
    if(stale){const m=await caches.match(e.request,{ignoreSearch:true});if(m){sit.catch(()=>{});return m}}
    try{const r=await Promise.race([sit,new Promise(o=>setTimeout(o,e.request.mode==="navigate"?1500:4000,null))]);if(r&&r.status<500)return r}catch{}
    return await ulozene(e.request)||sit.catch(()=>Response.error())})())});
