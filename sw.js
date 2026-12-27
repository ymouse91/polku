const version='polku-v10-net2'
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll([
  './','./index.html','./style.css','./board.js','./game.js','./online.js','./app.webmanifest','./icon192.png','./icon512.png'
]))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(
  keys.filter(k=>k.startsWith('polku-')&&k!==version).map(k=>caches.delete(k))
))))
self.addEventListener('fetch',e=>e.request.method==='GET' && e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request))))
