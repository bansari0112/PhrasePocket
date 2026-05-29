
const CACHE_NAME = "phrasepocket-v5";
const ASSETS = ["/","/index.html","/languages.html","/categories.html","/favorites.html","/quiz.html","/tips.html","/pronounce.html","/mistakes.html","/login.html","/register.html","/css/styles.css","/js/data.js","/js/app.js","/assets/logo.svg"];
self.addEventListener("install",(e)=>e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",(e)=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.map(k=>k!==CACHE_NAME?caches.delete(k):null))).then(()=>self.clients.claim())));
self.addEventListener("fetch",(e)=>e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request).then(resp=>{const clone=resp.clone();caches.open(CACHE_NAME).then(c=>c.put(e.request,clone));return resp;}).catch(()=>cached))));
