const V='planb-v14-kay-recovery';
const FILES=['./','index.html','manifest.webmanifest','css/style.css','js/data.js','js/sim.js','js/sprites.js','js/equipment.js','js/render.js','js/audio.js','js/main.js','fonts/pixel.woff2','fonts/vt323.woff2','assets/kay_atlas.png','assets/kay_hd_atlas.png','js/kay_hd_atlas.js','assets/vitrina2_atlas.png','assets/vitrinas_HD_atlas.png','assets/props_A1_atlas.png','assets/display_variants_atlas.png','js/display_variants_atlas.js','js/visual_config.js','js/vitrina_hd_atlas.js','js/props_atlas.js','js/kay_atlas.js','js/art.js','js/deco.js','js/scenes.js','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
  e.respondWith((async()=>{
    const cache=await caches.open(V);
    try {
      const r=await fetch(e.request);
      if(r.ok)try{await cache.put(e.request,r.clone())}catch(_){}
      return r;
    } catch(_) {
      const cached=await cache.match(e.request);
      if(cached)return cached;
      if(e.request.mode==='navigate')return (await cache.match('index.html'))||Response.error();
      return Response.error();
    }
  })());
});
