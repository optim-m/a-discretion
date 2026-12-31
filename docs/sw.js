const base='adiscretion-'+self.registration.scope+'-',cache=base+'baafe51bd2ebf406'
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(["./","index.html","app.js","style.css","rules.js","engine.js","view.js","art.js","progress.js","story.js","save.js"]))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(base)&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(cache).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))
})