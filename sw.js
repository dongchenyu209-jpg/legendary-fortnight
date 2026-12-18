const CACHE='only-you-pwa-v33';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return res}).catch(()=>caches.match(e.request).then(hit=>hit||caches.match('./index.html'))))});

self.addEventListener('notificationclick',event=>{
  const kind=event.notification.data?.kind;
  event.notification.close();
  event.waitUntil((async()=>{
    const wins=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const client of wins){if('focus' in client){await client.focus();client.postMessage({type:kind==='chat-message'?'OPEN_CHAT_MESSAGE':'OPEN_INCOMING_CALL'});return;}}
    const url=kind==='chat-message'?'./?chat=1':'./?incoming=1';
    const client=await self.clients.openWindow(url);
    if(client)client.postMessage({type:kind==='chat-message'?'OPEN_CHAT_MESSAGE':'OPEN_INCOMING_CALL'});
  })());
});
