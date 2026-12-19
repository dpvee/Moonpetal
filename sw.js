const prefix='moonpetal@'+self.registration.scope+'-',cacheName=prefix+'1.3.0'
const files=['./','index.html','manifest.json','app.js','style.css','garden.webp','seedling.webp','sprouting.webp','developing.webp','budding.webp','flowering.webp','blooming.webp','flourishing.webp','growth.webp','apple.png','icon.png','small.png']
const urls=files.map(f=>new URL(f,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName)
 await c.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const u=new URL(e.request.url);u.search=''
 if(urls.includes(u.href))e.respondWith(caches.open(cacheName).then(async c=>(await c.match(u.href))||fetch(e.request)))
})
