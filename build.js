import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { createHash } from "node:crypto";
const files = [
  "index.html",
  "app.js",
  "style.css",
  "rules.js",
  "engine.js",
  "view.js",
  "art.js",
  "progress.js",
  "story.js",
  "save.js",
];
mkdirSync("docs", { recursive: true });
const hash = createHash("sha256");
for (const name of files) {
  hash.update(readFileSync("src/" + name));
  copyFileSync("src/" + name, "docs/" + name);
}
writeFileSync("docs/.nojekyll", "");
writeFileSync(
  "docs/sw.js",
  `const base='adiscretion-'+self.registration.scope+'-',cache=base+'${hash.digest("hex").slice(0, 16)}'
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(${JSON.stringify(["./", ...files])}))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(base)&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(cache).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))
})`,
);
