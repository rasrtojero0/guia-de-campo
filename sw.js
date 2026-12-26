// Guarda la guía para usarla sin señal. Al cambiar archivos, subí el número de versión.
const V='guia-v4',P='guia-imagenes-v2';
const BASE=['./','index.html','estilos.css','config.js','supabase.js','datos.js','codigos.js','fichas.js','imagenes.js','calculos.js','vista.js','app.js','manifest.json','icono.svg','icono-192.png','iconos.js',...['mono','cocina','calef','agua','caldera','vent','gab','can','esp','doc'].map(c=>`imagenes-${c}.json`)];
const esImg=u=>/\/(imagenes|laminas)-[^/]+\.json$/.test(u.pathname)||u.pathname.includes('/storage/v1/object/public/guia/');
self.addEventListener('install',e=>e.waitUntil((async()=>{const a=await caches.open(V),b=await caches.open(P);await a.addAll(BASE.filter(x=>!/^imagenes-/.test(x)).map(x=>new Request(x,{cache:'reload'})));await Promise.allSettled(BASE.filter(x=>/^imagenes-/.test(x)).map(async x=>await b.match(x)||b.add(x)));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('guia-')&&k!=V&&k!=P)await caches.delete(k);await clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET')return;
 if(esImg(u)){e.respondWith((async()=>{const c=await caches.open(P),h=await c.match(e.request.url);if(h)return h;const r=await fetch(e.request.url,{mode:'cors'}).catch(()=>fetch(e.request));if(r.ok)c.put(e.request.url,r.clone());return r})());return}
 if(u.origin!=location.origin||u.pathname.endsWith('/admin.html')||/\/(admin|metricas|jspdf|autotable|xlsx)\.js$/.test(u.pathname))return;
 e.respondWith((async()=>{const c=await caches.open(V),k=e.request.mode=='navigate'?'index.html':e.request;const red=fetch(e.request).then(r=>{if(r.ok&&!u.search)c.put(k,r.clone());return r});red.catch(()=>{});
  const h=await c.match(k,{ignoreSearch:true});if(!h)return red;return Promise.race([red,new Promise(r=>setTimeout(r,2500,h))]).catch(()=>h)})())});
