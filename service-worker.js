/* Lėkštė 8 · cache only the app shell. Offers and recipes stay network-driven. */
const CACHE = 'lekste-v8-shell';
const CORE = ['./','./index.html','./style.css','./app.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e => {
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==location.origin)return;
  if(url.pathname.endsWith('/offers.json') || url.pathname.endsWith('/catalog.json') || url.pathname.startsWith('/api/')){
    e.respondWith(fetch(req,{cache:'no-store'}));return;
  }
  e.respondWith(fetch(req).then(response => {
    if(response.ok && CORE.some(path=>{const name=path.replace(/^\.\//,'');return name ? url.pathname.endsWith('/'+name) : url.pathname.endsWith('/');})) {
      caches.open(CACHE).then(c=>c.put(req,response.clone())).catch(()=>{});
    }
    return response;
  }).catch(()=>caches.match(req).then(match=>match||caches.match('./index.html'))));
});
