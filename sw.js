const C='mp-studio-4';
const resources=['./','./index.html','./style.css','./addons.css','./guide.js','./ui.js','./foods.js','./nutrition.js','./recognize.js','./rest.js','./fresh.js','./insights.js','./diary.js','./alerts.js','./bell.mp3','./studio.css','./cover.jpg','./manifest.json','./icon.png','./icon512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(resources.map(p=>new Request(p,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(C).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
})
