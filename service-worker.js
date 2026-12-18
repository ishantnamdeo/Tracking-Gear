const prefix='gear-'+self.registration.scope, cacheName=prefix+'v1';
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName)
 .then(c=>c.addAll(['./','index.html','app.js','style.css','manifest.json','Inter.woff2','icons/192.png','icons/512.png']))
 .then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
 .then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k))))
 .then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET') e.respondWith(caches.open(cacheName).then(async c=>
  await c.match(e.request,{ignoreSearch:true}) || fetch(e.request)));
});
