{
const m=$('m'),q=$('q');let yo=null,cargando=true,mias=[],errC='',idx,grupos,ctx=null,modo='entrar',hecho='';
const SIN={estufa:'calefactor',termo:'termotanque',manguera:'flexible',nicho:'gabinete',caño:'cañeria',rejillas:'rejilla',tapon:'taponada',tiraje:'tiro',humo:'fumigeno',generador:'motor',pileton:'pileta',te:'t'};
const NADA=new Set('de la el los las un una en con para que a y o del al se por es cuanto cuanta donde como lleva va puede poner'.split(' '));
const raiz=w=>w.length>4?w.replace(/(es|s)$/,''):w;
const reindex=()=>{indexar();idx=FICHAS.map(f=>({f,t:norm(f.t+' '+(f.k||'')),x:norm([f.r,...f.b.flat(3),...(f.no||[])].join(' '))}));grupos=[...new Set(CODIGOS.map(c=>c[2]))]};
const tok=s=>norm(s).split(/[^a-z0-9ñ,/]+/).filter(w=>w&&!NADA.has(w)).map(w=>[raiz(w),SIN[w]&&norm(SIN[w])].filter(Boolean));
const volver='<a class="volver" href="#inicio">← Inicio</a>';
// Novedades: las que faltan leer y las lecturas que esperan señal
let nov=[],errN='';const despues=new Set,colaL=()=>DB.lee('guia-leidas',[]).filter(x=>x.de==yo?.id);
const leida=n=>n.guia_lecturas.some(l=>l.usuario==yo?.id)||colaL().some(x=>x.id==n.id);
const falta=n=>yo&&n.activa&&new Date(n.creado)>=new Date(yo.creado)&&!leida(n);
const enlF=n=>F[n.ficha_id]?`<p style="margin-top:8px"><a href="#${esc(n.ficha_id)}">Ver ficha: ${esc(F[n.ficha_id].t)}</a></p>`:'';
const priv=()=>['#consultas','#novedades'].includes(location.hash);
async function traeN(){if(!yo?.activo){nov=[];errN='';return}const k='guia-novedades',de=yo.id;
 if(!DB.demo)for(const x of colaL())try{await DB.leer(x.id);DB.graba('guia-leidas',DB.lee('guia-leidas',[]).filter(y=>y.id!=x.id||y.de!=de))}catch(e){if(e.red)break;DB.graba('guia-leidas',DB.lee('guia-leidas',[]).filter(y=>y.id!=x.id||y.de!=de))}
 try{const l=(await DB.novedades()).filter(n=>n.activa);if(yo?.id!=de)return;nov=l;errN='';DB.graba(k,{de,l})}catch(e){const c=DB.lee(k,null);if(e.red&&c?.de==de)nov=c.l;else errN=e.message}}
async function leer(id){const n=nov.find(n=>n.id==id);if(!n)return;try{await DB.leer(n.id);n.guia_lecturas.push({usuario:yo.id,leido_el:new Date().toISOString()});DB.graba('guia-novedades',{de:yo.id,l:nov})}catch(e){if(!e.red||!DB.graba('guia-leidas',[...DB.lee('guia-leidas',[]),{id:n.id,de:yo.id}]))throw e}aviso()}
function emerge(){const d=$('nv');if(d.open||document.querySelector('dialog[open]')||document.hidden||document.activeElement?.matches('input,textarea,select'))return;
 const p=nov.filter(n=>n.emergente&&falta(n)&&!despues.has(n.id)&&location.hash!='#novedades').reverse(),n=p[0];if(!n)return;
 d.dataset.id=n.id;$('nvt').textContent=n.titulo;$('nvf').textContent=`Mensaje del supervisor · ${fecha(n.creado)}${p.length>1?` · 1 de ${p.length}`:''}`;$('nvx').innerHTML=enlaza(n.texto);$('nvi').innerHTML=fotoN(n);cargar($('nvi'));$('nve').innerHTML=enlF(n);$('nvm').textContent='';d.showModal();$('nvs').focus()}
const puerta=(t,por,dentro)=>`<h2>${t}</h2>${cargando?'<p class="nota">Cargando…</p>':!yo||modo=='clave'?`<p class="nota">La guía es de uso libre. ${por}</p>${errC?`<p class="err">${esc(errC)}</p>`:''}${acceso(modo)}`
:`<p class="nota">Ingresaste como ${esc(yo.nombre)}. <button class="enl" id="salir">Salir</button></p>${!yo.activo?'<div class="duda"><h3>Usuario pendiente de habilitar</h3><p>Avisale a tu supervisor. Cuando te habilite, vas a poder enviar consultas y ver las novedades.</p><div class="fila"><button class="bt" id="rev">Ya me habilitaron</button></div></div>':dentro()}`}`;
const V={
inicio:()=>`<section><h2>¿Qué tenés adelante?</h2><div class="cats">${CATS.map(([i,t])=>`<a href="#cat-${i}"><span><img src="${ICONOS[i]}" alt=""></span>${t}</a>`).join('')}</div></section>
<section><h2>Lo primero en la puerta</h2>${lista(['defectos','rvi','cocina-conexion','semicubierto','co'].map(i=>i=='defectos'?{...F[i],id:'defectos'}:F[i]).filter(f=>f?.t))}</section>${DB.demo?'':`<section><h3>Usar sin señal</h3><p class="nota">La guía queda guardada al abrirla. Las láminas completas se descargan aparte, con wifi (unos 10 MB).</p><div class="fila"><button class="bt b2" id="baja">Descargar láminas</button></div></section>`}`,
calculadoras:()=>`<h2>Calculadoras</h2><p class="nota">Las potencias van en kcal/h.</p>${Object.keys(CALC).map(calc).join('')}`,
defectos:()=>`<h2>¿Clausuro o doy plazo?</h2><p class="nota">Clasificación según NAG 226. Tocá un defecto para ver la ficha.</p><div class="dos">${[['p','Principal: clausurar el artefacto','Con faja de clausura (en caso de clausura total, cepo).'],['s','Secundario: 90 días corridos','Formulario 1022, con plazo de 90 días.']].map(([k,t,d])=>`<div class="${k=='s'?'sec':''}"><h3>${t}</h3><p class="nota">${d}</p><ul class="lista">${DEFECTOS[k].map(([x,i])=>`<li><a href="#${i}">${x}</a></li>`).join('')}</ul></div>`).join('')}</div>`,
codigos:()=>`<h2>Códigos de rechazo</h2><p class="nota">Buscá arriba por número o palabra, o elegí un grupo.</p><div class="fila">${grupos.map((g,i)=>`<a class="bt b2" href="#codigos-${i}">${g}</a>`).join('')}</div>${grupos.map((g,i)=>`<section id="g${i}"><h3>${g}</h3><div style="margin-top:8px">${cods(CODIGOS.filter(c=>c[2]==g))}</div></section>`).join('')}`,
consultas:()=>puerta('Consultas al supervisor','Para enviar una consulta y ver la respuesta, ingresá con tu usuario.',()=>`<form class="caja" id="fc" data-u="${esc(yo.id)}"><h3>Nueva consulta</h3>${ctx?`<p class="nota" id="cx">Sobre: <b>${esc(ctx.t)}</b> <button type="button" class="enl" id="sinctx">Quitar</button></p>`:''}<label for="ct">Contá qué viste y qué dudás. No pongas datos del cliente.</label><textarea id="ct" rows="4" required minlength="3" maxlength="2000">${esc(S.v.ct||'')}</textarea><p id="cm" class="ok" role="status">${esc(hecho)}</p><div class="fila"><button class="bt">Enviar consulta</button></div></form><div id="mc">${listaC()}</div>`),
novedades:()=>puerta('Novedades','Para ver los mensajes del supervisor, ingresá con tu usuario.',()=>`${errN?`<p class="err">${esc(errN)}</p>`:''}<div style="margin-top:12px">${nov.map(n=>`<div class="con"><h3>${esc(n.titulo)}</h3><p class="nota" style="margin:2px 0 6px"><span class="est${falta(n)?' pen':''}">${falta(n)?'Sin leer':leida(n)?'Leída':''}</span> ${fecha(n.creado)}</p><p>${enlaza(n.texto)}</p>${fotoN(n)}${enlF(n)}${falta(n)?`<div class="fila"><button class="bt" data-leer="${n.id}">Marcar como leído</button></div>`:''}</div>`).join('')||'<p class="nota">Todavía no hay novedades.</p>'}</div>`)
};
const listaC=()=>`${cola().length?`<p class="err">${cola().length==1?'Hay 1 consulta guardada':`Hay ${cola().length} consultas guardadas`} en este celular. Se envía al volver la señal.</p>`:''}<section><h3>Mis consultas</h3>${errC?`<p class="err">${esc(errC)}</p>`:''}${mias.map(c=>`<div class="con"><span class="est${c.estado=='pendiente'?' pen':''}">${c.estado=='pendiente'?'Pendiente':'Respondida'}</span> <span class="nota">${fecha(c.creado)}${F[c.ficha_id]?` · <a href="#${esc(c.ficha_id)}">${esc(F[c.ficha_id].t)}</a>`:''}</span><p>${esc(c.texto)}</p>${c.respuesta?`<div class="rta"><b>Respuesta</b><p>${enlaza(c.respuesta)}</p></div>`:''}</div>`).join('')||'<p class="nota">Todavía no enviaste consultas.</p>'}</section>`;
const cola=()=>DB.lee('guia-cola',[]).filter(c=>c.de==yo?.id);
async function vaciar(){for(const c of cola()){hecho='Se envió la consulta guardada.';const{de,...d}=c;try{await DB.enviar(d)}catch(e){hecho='';if(e.red){hecho='Sin señal. Quedó guardada para enviar después.';return}errC='No se pudo enviar una consulta guardada: '+e.message;return}DB.graba('guia-cola',DB.lee('guia-cola',[]).filter(x=>x.clave!=c.clave))}}
let vuelta=0;async function cuenta(){const n=++vuelta;errC='';try{const s=await DB.sesion();yo=s;await traeN();if(yo?.activo){if(!DB.demo)await vaciar();mias=await DB.misConsultas()}else mias=[]}catch(e){errC=e.message}if(n!=vuelta)return;cargando=false;aviso();emerge();if(!priv()||q.value)return;if($('fc')&&yo?.activo&&$('fc').dataset.u==yo.id){$('mc').innerHTML=listaC();$('cm').className='ok';$('cm').textContent=hecho;if(!S.v.ct){$('ct').value='';if(!ctx)$('cx')?.remove()}$('fc').querySelector('.bt').disabled=false}else pinta(0)}
function aviso(){const k=nov.filter(falta).length;$('nn').textContent=k?`Novedades (${k})`:'Novedades';const v=DB.lee('guia-vistas',[]),n=mias.filter(c=>c.estado=='respondida'&&!v.includes(c.id)).length;$('nc').textContent=n&&location.hash!='#consultas'?`Consultas (${n})`:'Consultas';if(location.hash=='#consultas'&&n)DB.graba('guia-vistas',mias.filter(c=>c.estado=='respondida').map(c=>c.id))}
function buscar(s){const T=tok(s);if(!T.length)return V.inicio();const tiene=(x,a)=>a.some(w=>x.includes(w));
 const fs=idx.map(o=>{let p=0;for(const a of T){const h=tiene(o.t,a)?4:tiene(o.x,a)?1:0;if(!h)return null;p+=h;if(tiene(norm(o.f.t),a))p+=4}return{f:o.f,p}}).filter(Boolean).sort((a,b)=>b.p-a.p).map(x=>x.f);
 const ks=Object.keys(CALC).filter(k=>T.every(a=>tiene(norm(CALC[k].t+' '+CALC[k].k),a))),cs=CODIGOS.filter(c=>T.every(a=>tiene(norm(c.join(' ')),a)));
 const n=fs.length+ks.length+cs.length,solo=/^\d{2,4}$/.test(s.trim()),bc=cs.length?`<section><h2>Códigos</h2><div style="margin-top:10px">${cods(cs)}</div></section>`:'';
 return`<p class="nota" style="margin:0 0 16px" role="status">${n?`${n} ${n==1?'resultado':'resultados'}`:`No hay resultados para “${esc(s)}”. Probá con una sola palabra.`}</p>${solo?bc:''}${fs.length?`<section><h2>Fichas</h2>${lista(fs)}</section>`:''}${ks.length?`<section><h2>Calculadoras</h2><div class="fila">${ks.map(k=>`<a class="bt" href="#calc-${k}">${CALC[k].t}</a>`).join('')}</div></section>`:''}${solo?'':bc}
<section><h3>¿No está lo que buscás?</h3><div class="fila"><button class="bt b2" data-cons="">Consultar al supervisor</button></div></section>`}
function pinta(sube=1){const h=location.hash.slice(1)||'inicio',s=q.value.trim();$('qx').hidden=!s;let nav=h,ir='';aviso();
 if(s){m.innerHTML=buscar(s);nav=''}else if(h.startsWith('cat-')&&CATS.some(c=>c[0]==h.slice(4))){const c=CATS.find(c=>c[0]==h.slice(4));m.innerHTML=volver+`<h2>${c[1]}</h2>`+lista(FICHAS.filter(f=>f.c==c[0]));nav='inicio'}
 else if(h.startsWith('calc-')&&CALC[h.slice(5)]){m.innerHTML='<a class="volver" href="#calculadoras">← Calculadoras</a>'+calc(h.slice(5));nav='calculadoras'}
 else if(h.startsWith('codigos-')){m.innerHTML=V.codigos();nav='codigos';ir='g'+h.slice(8)}
 else if(V[h])m.innerHTML=V[h]();else if(F[h]){m.innerHTML=ficha(F[h])+`<section><h3>¿Te quedó una duda?</h3><div class="fila"><button class="bt b2" data-cons="${esc(h)}">Consultar al supervisor</button></div></section>`;nav='inicio'}else{m.innerHTML=V.inicio();nav='inicio'}
 $('cab').hidden=!!s||h!='inicio';document.querySelectorAll('nav a').forEach(a=>a.hash=='#'+nav?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 cargar(m);m.querySelectorAll('form.calc').forEach(correr);if(ir&&$(ir))$(ir).scrollIntoView();else if(sube)scrollTo(0,0)}
q.addEventListener('input',()=>pinta());$('qx').onclick=()=>{q.value='';pinta();q.focus()};
addEventListener('hashchange',()=>{q.value='';pinta();if(priv())cuenta();else emerge()});
document.addEventListener('click',async e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash==location.hash&&q.value){q.value='';pinta()}
 const c=e.target.closest('[data-cons]'),id=e.target.id;
 if(c){ctx=F[c.dataset.cons]||null;if(!ctx&&q.value.trim())S.v.ct=`Busqué “${q.value.trim()}” y no encontré la respuesta. `;if(location.hash=='#consultas'){q.value='';pinta()}else location.hash='consultas'}
 if(id=='sinctx'){ctx=null;pinta(0)}
 if(id=='salir'){await DB.salir();yo=null;mias=[];nov=[];modo='entrar';pinta(0)}
 const l=e.target.closest('[data-leer]');if(l){l.disabled=true;try{await leer(l.dataset.leer);pinta(0)}catch(x){l.disabled=false;errN=x.message;pinta(0)}}
 if(id=='rev'){e.target.disabled=true;cuenta()}
 if(id=='baja'){const b=e.target,ps=[...new Set(Object.values(PAQUETE))];b.disabled=true;let n=0,mal=0;for(const p of ps){b.textContent=`Descargando ${++n} de ${ps.length}`;await fetch(`${p}.json`).then(r=>r.ok?r.blob():Promise.reject()).catch(()=>mal++)}b.disabled=!mal;b.textContent=mal?'Quedó incompleta. Reintentar':'Láminas guardadas'}});
m.addEventListener('input',e=>{if(e.target.id=='ct'){S.v.ct=e.target.value;hecho='';$('cm').textContent=''}const f=e.target.closest('form.calc');if(f){S.v[e.target.id]=e.target.value;correr(f)}});
m.addEventListener('submit',async e=>{e.preventDefault();if(e.target.id!='fc')return;const b=e.target.querySelector('.bt'),c={clave:DB.uuid(),texto:$('ct').value.trim(),ficha_id:ctx?.id||null},s=$('cm');if(c.texto.length<3)return;b.disabled=true;
 try{await DB.enviar(c);S.v.ct='';ctx=null;hecho='Consulta enviada.';await cuenta()}
 catch(x){if(x.red&&DB.graba('guia-cola',[...DB.lee('guia-cola',[]),{...c,de:yo.id}])){S.v.ct='';ctx=null;hecho='Sin señal. Quedó guardada para enviar después.';pinta(0)}else{s.className='err';s.textContent=x.message;b.disabled=false}}});
manejarAcceso(()=>{modo='entrar';cargando=true;pinta(0);cuenta()},x=>{modo=x;q.value='';if(!priv())location.hash='consultas';else pinta(0)});
dlgImg();$('demo').hidden=!DB.demo;$('aviso').textContent=CONFIG.aviso;
// Contenido: primero lo guardado en el celular, después lo último publicado
const usa=d=>{if(d?.fichas)FICHAS=d.fichas;if(d?.codigos)CODIGOS=d.codigos;reindex()};
const K='guia-contenido'+(DB.demo?'-demo':'');usa(DB.lee(K,null));
const trae=()=>DB.contenido().then(d=>{if(!d.fichas&&!d.codigos)return;const j=JSON.stringify(d);if(j==JSON.stringify(DB.lee(K,null)))return;DB.graba(K,d);usa(d);if(!document.activeElement?.matches('input:not(#q),textarea,select')&&!priv())pinta(0)}).catch(()=>{});
self.claude?.hot?.snapshot?.(()=>({v:S.v,q:q.value}));
const ini=d=>{Object.assign(S.v,d?.v||{});q.value=d?.q||'';pinta(0);trae();cuenta()};self.claude?.hot?.ready?self.claude.hot.ready(ini):ini();
addEventListener('online',()=>{trae();cuenta()});document.addEventListener('visibilitychange',()=>{if(!document.hidden){trae();if(!yo||!S.v.ct)cuenta()}});
$('nvs').onclick=async()=>{const b=$('nvs');b.disabled=true;try{await leer($('nv').dataset.id);$('nv').close()}catch(x){$('nvm').textContent=x.message}b.disabled=false};
$('nvd').onclick=()=>$('nv').close();$('nve').onclick=e=>{if(e.target.closest('a'))$('nv').close()};
$('nv').addEventListener('close',()=>{despues.add(+$('nv').dataset.id);if(location.hash=='#novedades')pinta(0);setTimeout(emerge,250)});
setInterval(async()=>{if(document.hidden||!yo?.activo)return;await traeN();aviso();emerge();if(location.hash=='#novedades'&&!q.value&&!document.querySelector('dialog[open]'))pinta(0)},60000);
if(!DB.demo&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
