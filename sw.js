/* Train: offline cache. Bump VERSION when you upload a new index.html to refresh faster. */
var VERSION='train-v33';
var CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(VERSION).then(function(c){return c.addAll(CORE.map(function(u){return new Request(u,{cache:'no-cache'})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==VERSION&&k!=='train-media'}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url);
  if(u.origin===location.origin){
    // App itself: try the network first so updates arrive, fall back to the cache offline.
    // no-cache makes the browser check with the server every time, so a new upload shows on the next open (not after GitHub's 10 min cache).
    e.respondWith(fetch(new Request(r.url,{cache:'no-cache',credentials:'same-origin'})).then(function(res){var cp=res.clone();caches.open(VERSION).then(function(c){c.put(r,cp)});return res}).catch(function(){return caches.match(r).then(function(m){return m||caches.match('./index.html')})}));
    return;
  }
  if(/fonts\.(googleapis|gstatic)\.com|raw\.githubusercontent\.com/.test(u.hostname)){
    // Fonts and exercise pictures: cache first, they rarely change.
    e.respondWith(caches.open('train-media').then(function(c){return c.match(r).then(function(m){return m||fetch(r).then(function(res){c.put(r,res.clone());return res})})}));
  }
});
