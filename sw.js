/* Madar — offline service worker (network-first, cache fallback) */
const CACHE = "madar-v4";
const ASSETS = [
  "./", "./index.html", "./app.webmanifest",
  "./assets/styles.css", "./assets/i18n.js", "./assets/content.js",
  "./assets/ai.js", "./assets/app.js", "./assets/views.js",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png"
];
self.addEventListener("install", function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){
      return Promise.all(ASSETS.map(function(u){ return c.add(u).catch(function(){}); }));
    }).then(function(){ return self.skipWaiting(); })
  );
});
self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ return k===CACHE?null:caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});
self.addEventListener("fetch", function(e){
  if(e.request.method!=="GET") return;
  const url=new URL(e.request.url);
  if(url.origin!==location.origin) return;
  e.respondWith(
    fetch(e.request).then(function(res){
      if(res && res.status===200 && res.type==="basic"){
        const copy=res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request,copy); });
      }
      return res;
    }).catch(function(){
      return caches.match(e.request).then(function(hit){
        return hit || caches.match("./index.html");
      });
    })
  );
});
