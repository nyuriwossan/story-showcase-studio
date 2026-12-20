
 const prefix="studio-release-v9:"+self.registration.scope+":",key=prefix+"151019c2584c0dc656b60e421116edb73f4457bf0642206b9f8d9ea7df25652c"
 const urls=["./","index.html","studio.webmanifest","favicon.png","apple-touch-icon.png","icon-192.png","icon-512.png","maskable-192.png","maskable-512.png","studio.webmanifest?v=5f07e2722376","favicon.png?v=5f07e2722376","apple-touch-icon.png?v=5f07e2722376","icon-192.png?v=5f07e2722376","icon-512.png?v=5f07e2722376","maskable-192.png?v=5f07e2722376","maskable-512.png?v=5f07e2722376","assets/browser-module-CVMxXyPf.js","assets/index-Bbejxxm4.js","assets/index-D4UlEYwX.css"].map(path=>new URL(path,self.registration.scope).href)
 self.addEventListener("install",event=>event.waitUntil(caches.open(key).then(cache=>cache.addAll(urls.map(url=>new Request(url,{cache:"reload"}))))))
 self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==key).map(k=>caches.delete(k)))) ))
 self.addEventListener("fetch",event=>{
 const req=event.request
 if(req.method==="GET"&&urls.includes(req.url))event.respondWith(caches.open(key).then(async cache=>(await cache.match(req))||fetch(req)))
 })