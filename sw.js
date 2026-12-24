'use strict';
// Increment this on every release. Scope-specific cache prefix avoids touching other Pages apps.
const VERSION = '1.1';
const PREFIX = 'shot-roulette:' + self.registration.scope + ':';
const CACHE = PREFIX + VERSION;
const index = new URL('./index.html', self.registration.scope).href;
const paths = ['./index.html','./style.css','./script.js','./intro.js','./storage.js','./motion.js','./sound.js','./pwa.js','./manifest.webmanifest','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./audio/roulette-bounce-1.wav','./audio/roulette-bounce-2.wav','./audio/roulette-deflector-1.wav','./audio/roulette-deflector-2.wav','./audio/roulette-roll.wav','./audio/result-pling.wav'];
const urls = new Set(paths.map(path => new URL(path,self.registration.scope).href));
self.addEventListener('install', event => {
  // Do not replace a running version until all files are downloaded.
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'})));
    // A mismatched page may mean the previous deployment is still being served.
    // Do not activate this release until its app shell is actually available.
    const shell=await cache.match(index);
    if(!shell || !(await shell.text()).includes('<meta name="shot-roulette-version" content="'+VERSION+'">')) {
      await caches.delete(CACHE);
      throw new Error('App shell version does not match service worker');
    }
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('message',event=>{
  if(event.data?.type==='ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch', event => {
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url), scope=new URL(self.registration.scope);
  if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  if(req.mode==='navigate'){
    // Only serve the app shell for its root or index.html.
    if(url.pathname!==scope.pathname&&url.pathname!==new URL(index).pathname)return;
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(index)) || fetch(req)));
  }else if(urls.has(url.href)){
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(req)) || fetch(req)));
  }
});
