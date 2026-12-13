const prefix='ai-radar-shell-',cacheName=prefix+'1',base=self.registration.scope
const shell=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(x=>new URL(x,base).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(base))return
 const nav=req.mode==='navigate',key=nav?base:req.url
 if(!shell.includes(key))return
 e.respondWith((async()=>{
 const c=await caches.open(cacheName)
 try{
 const r=await fetch(req)
 if(r.ok&&!r.redirected){await c.put(key,r.clone());return r}
 return (await c.match(key))||r
 }catch{return (await c.match(key))||Response.error()}
 })())
})
