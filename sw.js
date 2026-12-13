const C='madar-v3';
const F=['./','index.html','style.css','js/core.js','js/ui.js','js/add.js','js/features.js','js/extra.js','js/boot.js','manifest.json','icon-192.png','icon-512.png','fonts/Vazirmatn-Regular.ttf','fonts/Vazirmatn-Bold.ttf'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==location.origin)return;
e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>{const f=fetch(e.request).then(n=>{if(n.ok)caches.open(C).then(c=>c.put(e.request,n.clone()));return n}).catch(()=>r);return r||f}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const d=e.notification.data||{};const act=e.action||'open';
e.waitUntil((async()=>{const cs=await clients.matchAll({type:'window',includeUncontrolled:true});const msg={act,id:d.id};
if(cs.length){cs[0].postMessage(msg);return cs[0].focus()}return clients.openWindow('./?act='+act+'&id='+(d.id||''))})())});
