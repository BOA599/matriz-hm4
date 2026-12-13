/* app: tenta a internet (para receber atualizações) e cai para a cópia guardada; mapa: cópia primeiro */
const APP='hm4-app-2',MAPA='hm4-mapa-1';
const ARQ=['./','config.js','modelo.json','aerodromos.json','dados.bin','extras.js','abast.bin'];
const TILES=["mapa/0-0-2.webp","mapa/0-0-3.webp","mapa/0-1-0.webp","mapa/0-1-1.webp","mapa/0-1-2.webp","mapa/0-1-3.webp","mapa/0-1-4.webp","mapa/0-2-0.webp","mapa/0-2-1.webp","mapa/0-2-2.webp","mapa/0-2-3.webp","mapa/0-2-4.webp","mapa/0-2-5.webp","mapa/0-2-6.webp","mapa/0-3-0.webp","mapa/0-3-1.webp","mapa/0-3-2.webp","mapa/0-3-3.webp","mapa/0-3-4.webp","mapa/0-3-5.webp","mapa/0-3-6.webp","mapa/0-3-7.webp","mapa/0-3-8.webp","mapa/0-4-0.webp","mapa/0-4-1.webp","mapa/0-4-2.webp","mapa/0-4-3.webp","mapa/0-4-4.webp","mapa/0-4-5.webp","mapa/0-4-6.webp","mapa/0-4-7.webp","mapa/0-4-8.webp","mapa/0-5-0.webp","mapa/0-5-1.webp","mapa/0-5-2.webp","mapa/0-5-3.webp","mapa/0-5-4.webp","mapa/0-5-5.webp","mapa/0-5-6.webp","mapa/0-5-7.webp","mapa/0-6-1.webp","mapa/0-6-2.webp","mapa/0-6-3.webp","mapa/0-6-4.webp","mapa/0-6-5.webp","mapa/0-6-6.webp","mapa/0-7-1.webp","mapa/0-7-2.webp","mapa/0-7-3.webp","mapa/0-7-4.webp","mapa/0-7-5.webp","mapa/0-7-6.webp","mapa/0-8-1.webp","mapa/0-8-2.webp","mapa/0-8-3.webp","mapa/1-0-0.webp","mapa/1-0-1.webp","mapa/1-0-2.webp","mapa/1-1-0.webp","mapa/1-1-1.webp","mapa/1-1-2.webp","mapa/1-1-3.webp","mapa/1-1-4.webp","mapa/1-2-0.webp","mapa/1-2-1.webp","mapa/1-2-2.webp","mapa/1-2-3.webp","mapa/1-2-4.webp","mapa/1-3-0.webp","mapa/1-3-1.webp","mapa/1-3-2.webp","mapa/1-3-3.webp","mapa/1-4-0.webp","mapa/1-4-1.webp","mapa/base.webp"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(APP).then(c=>c.addAll(ARQ.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('hm4-')&&n!==APP&&n!==MAPA).map(n=>caches.delete(n)))).then(()=>clients.claim()))});
self.addEventListener('message',e=>{if(e.data!=='mapa')return;e.waitUntil((async()=>{let r='pronto';
  try{const c=await caches.open(MAPA);for(const t of TILES)if(!await c.match(t))await c.add(t)}catch(_){r='falta'}
  e.source.postMessage(r)})())});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL('./',location).pathname))return;
  if(u.pathname.includes('/mapa/'))return e.respondWith(caches.open(MAPA).then(async c=>{const m=await c.match(e.request);if(m)return m;const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}));
  e.respondWith((async()=>{const c=await caches.open(APP),chave=e.request.mode==='navigate'?'./':u.pathname;
    const rede=fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(chave,r.clone());return r});
    e.waitUntil(rede.catch(()=>{}));
    const guardado=await c.match(chave,{ignoreSearch:true});if(!guardado)return rede;
    /* sinal fraco: não espera mais que 3 s */
    return Promise.race([rede.then(r=>r.ok?r:guardado),new Promise(f=>setTimeout(()=>f(guardado),3000))]).catch(()=>guardado)})())});
