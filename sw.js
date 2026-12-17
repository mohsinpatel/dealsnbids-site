const CACHE="dnb-v48";
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(["/manifest.webmanifest","/icons/icon.svg"])).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin)return;
  // network-first for navigation/HTML: never serve a stale page (live bug:
  // cache-first HTML kept an old broken concierge on returning phones)
  if(e.request.mode==="navigate"||u.pathname==="/"||u.pathname.endsWith(".html")||u.pathname.endsWith("/")){
    e.respondWith(fetch(e.request).then(r=>{
      if(r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));}
      return r;
    }).catch(()=>caches.match(e.request)));
    return;
  }
  // stale-while-revalidate for data shards/assets
  e.respondWith(caches.open(CACHE).then(async c=>{
    const cached=await c.match(e.request);
    const fresh=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>cached);
    return cached||fresh;
  }));
});
