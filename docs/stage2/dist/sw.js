const paths=['/','/app.webmanifest','/icon-192.png','/icon-512.png']
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open('arabic-static-1')
 for(const path of paths){
 const res=await fetch(path,{cache:'reload'})
 if(!res.ok||res.redirected||(path==='/'&&!(await res.clone().text()).includes('arabic-v1')))throw Error(path)
 await cache.put(path,res)
 }
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method==='GET'&&url.origin===location.origin&&paths.includes(url.pathname))
 e.respondWith(fetch(e.request).catch(()=>caches.match(url.pathname)))
})
