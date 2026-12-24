const C='mp-studio-1';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./style.css','./guide.js','./ui.js','./cover.jpg','./manifest.json','./icon.png','./icon512.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(C).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))})
