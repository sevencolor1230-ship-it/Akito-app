const CACHE='kz-v12';
const ASSETS=['./','./index.html','./manifest.json','./icon.png','./icon512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(ASSETS.map(p=>new Request(p,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('kz-')&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin||u.searchParams.has('_version_check'))return;
 if(r.mode==='navigate'){
  e.respondWith((async()=>{
   try{
    const response=await fetch(r,{cache:'no-store'});
    if(response.ok){try{const c=await caches.open(CACHE);await c.put('./index.html',response.clone())}catch{}}
    return response;
   }catch{return (await caches.match('./index.html'))||Response.error()}
  })());return;
 }
 e.respondWith(fetch(r).catch(async()=>await caches.match(r)||Response.error()));
});
