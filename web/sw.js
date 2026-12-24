// Toujours la dernière version quand il y a du réseau, la dernière connue sinon.
const CACHE='tutto-VERSIONE',FILES=[/*FILES*/];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k!==CACHE&&k.startsWith('tutto-')&&k.endsWith(CACHE.split('-').pop())).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(CACHE),noto=await c.match(e.request,{ignoreSearch:true}),rete=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
  if(!noto)return rete;return Promise.race([rete.catch(()=>noto),new Promise(ok=>setTimeout(()=>ok(noto),4000))])})())});
