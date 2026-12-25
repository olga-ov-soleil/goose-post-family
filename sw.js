const box='post-family-2c8a72ebac82';
const files=['./','./icon.png','./app.webmanifest'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const store=await caches.open(box);
 await store.addAll(files.map(u=>new Request(u,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('post-family-')&&key!==box)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{
 if(e.data==='ready?')e.waitUntil((async()=>{
  const store=await caches.open(box);
  const items=await Promise.all(files.map(u=>store.match(u)));
  e.ports[0].postMessage(items.every(r=>r&&r.ok&&!r.redirected));
 })());
});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url),base=new URL(self.registration.scope);
 if(u.origin!==base.origin)return;
 const key=u.pathname===base.pathname||u.pathname===base.pathname+'index.html'?'./':files.find(f=>new URL(f,base).pathname===u.pathname);
 if(key)e.respondWith((async()=>{
  const store=await caches.open(box);
  const hit=await store.match(key);
  if(hit)return hit;
  const live=await fetch(e.request);
  if(live.ok)await store.put(key,live.clone());
  return live;
 })());
});
