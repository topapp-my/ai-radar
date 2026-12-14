const prefix='ai-radar-shell-',cacheName=prefix+'2',base=self.registration.scope
const shell=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(x=>new URL(x,base).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
// Network first. Each page (/, /models/, /zh/news/ ...) is cached under its own address; offline, an uncached page falls back to the home page, whose app reads the address and shows the right section.
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(base))return
 const nav=req.mode==='navigate',key=nav?req.url.split(/[?#]/)[0]:req.url
 if(!nav&&!shell.includes(key))return
 e.respondWith((async()=>{
 const c=await caches.open(cacheName),saved=async()=>(await c.match(key))||(nav&&await c.match(base))
 try{
 const r=await fetch(req)
 if(r.ok&&!r.redirected){await c.put(key,r.clone());return r}
 return (await saved())||r
 }catch{return (await saved())||Response.error()}
 })())
})
