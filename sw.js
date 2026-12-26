/* Royaume, hors ligne. Le jeu s'ouvre toujours depuis la copie de l'appareil : aucune attente, même avec un mauvais réseau.
   À CHAQUE VERSION : changer C. C'est ce changement qui fait télécharger la nouvelle version, en arrière-plan. */
const C='royaume-v0.79.1';
const PAGE='./index.html',FILES=[PAGE,'./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('royaume-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.open(C).then(c=>c.match(r.mode==='navigate'?PAGE:r,{ignoreSearch:true})).then(m=>m||fetch(r)))});
