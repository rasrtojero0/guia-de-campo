// VISTA: lo que comparten la guía y el panel
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/(\d)\.(\d{3})/g,'$1$2');
// Texto con los enlaces https:// y www. listos para tocar
const enlaza=s=>String(s??'').split(/((?:https?:\/\/|www\.)[^\s<>"]+)/i).map((p,i)=>{if(!(i%2))return esc(p);const f=p.match(/[.,;:!?)\]]+$/)?.[0]||'',u=p.slice(0,p.length-f.length);return`<a href="${esc(/^http/i.test(u)?u:'https://'+u)}" target="_blank" rel="noopener">${esc(u)}</a>${esc(f)}`}).join('');
const fotoN=n=>n.imagen?`<button class="foto" data-i="${esc(ruta(n.imagen))}" aria-label="Ampliar la imagen de ${esc(n.titulo)}"><img data-s="${esc(ruta(n.imagen))}" alt="Imagen de la novedad"></button>`:'';
const S={v:{}};let F={},C={};
let idx=null;const indexar=()=>{idx=null;F=Object.fromEntries(FICHAS.map(f=>[f.id,f]));C=Object.fromEntries(CODIGOS.map(c=>[c[0],c]))};indexar();
const fecha=s=>new Date(s).toLocaleString('es-AR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:false});
const lista=fs=>`<ul class="lista">${fs.map(f=>`<li><a href="#${f.id}"><b>${esc(f.t)}</b><span>${esc(f.r)}</span></a></li>`).join('')}</ul>`;
const cods=a=>a.map(c=>`<div class="cod"><b>${c[0]}</b><span>${esc(c[1])}</span></div>`).join('');
const calc=k=>{const c=CALC[k];return`<form class="calc" data-k="${k}"><h3>${c.t}</h3><div class="campos">${c.f.map(([i,l,o])=>{const id=`c-${k}-${i}`,v=S.v[id]??'';return`<label for="${id}">${l}${o?`<select id="${id}">${o.map(x=>`<option${x==v?' selected':''}>${x}</option>`).join('')}</select>`:`<input id="${id}" inputmode="decimal" autocomplete="off" value="${esc(v)}">`}</label>`}).join('')}</div><output aria-live="polite"></output></form>`};
// Acepta 24.000, 24000, 2,5 y 2.5. En potencia, el punto siempre es de miles.
const num=(s,p)=>{s=String(s).trim().replace(/\s/g,'');if(!s)return null;if(p)s=s.replace(/\./g,'');else if(s.includes(','))s=s.replace(/\./g,'');s=s.replace(',','.');return/^\d*\.?\d+$/.test(s)?+s:NaN};
function correr(fm){const k=fm.dataset.k,c=CALC[k],v={};let falta=0,mal=0;for(const[i,,o]of c.f){const e=$(`c-${k}-${i}`);if(o)v[i]=e.value;else{v[i]=num(e.value,i=='p');if(v[i]===null)falta=1;else if(!(v[i]>0))mal=1}}
 const out=fm.querySelector('output');if(k=='rejillas'&&v.tipo=='Tiro balanceado')falta=mal=0;
 if(mal)return out.innerHTML='<p class="mal">Revisá los números: tienen que ser mayores que cero.</p>';if(falta)return out.innerHTML='<p class="nota">Completá los datos para ver el resultado.</p>';
 const[r,n,al]=c.c(v);out.innerHTML=`<strong${al?' class="mal"':''}>${r}</strong>${n.map(x=>`<p>${x}</p>`).join('')}`}
function ficha(f){const cat=CATS.find(c=>c[0]==f.c),fu=[f.s?.length&&'manual de octubre de 2026',f.cr&&'criterio de supervisión (diciembre de 2026)',f.w&&'página soporte-tecnico (2023)'].filter(Boolean).join(' y ');
return`<a class="volver" href="#cat-${f.c}">← ${cat[1]}</a><h2>${esc(f.t)}</h2><p class="res">${esc(f.r)}</p><div class="ficha${f.img?.length?' f':''}"><div>${f.b.map(([t,l])=>`<div class="blk"><h3>${esc(t)}</h3><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}
${f.no?.length?`<div class="no"><h3>No se permite</h3><ul>${f.no.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}${f.ir?`<div class="fila"><a class="bt" href="#${f.ir[0]}">${f.ir[1]}</a></div>`:''}${/^https?:/.test(f.url?.[0])?`<div class="fila"><a class="bt" href="${esc(f.url[0])}" target="_blank" rel="noopener">${esc(f.url[1])}</a></div>`:''}${CALC[f.calc]?calc(f.calc):''}${f.d?`<div class="duda"><h3>A confirmar</h3><p>${esc(f.d)}</p></div>`:''}</div>
${f.img?.length?`<div>${f.img.map(([s,t])=>`<figure><button data-i="${esc(ruta(s))}" aria-label="Ampliar: ${esc(t)}"><img data-s="${esc(ruta(s))}" alt="${esc(t)}"></button><figcaption>${esc(t)}</figcaption></figure>`).join('')}</div>`:''}</div>
${f.cod?.length?`<section><h3>Códigos de rechazo sugeridos</h3><div style="margin-top:8px">${cods(f.cod.map(c=>C[c]||[c,'Código no cargado']))}</div></section>`:''}
<section><h3>Fuente</h3><p class="nota">${fu?fu[0].toUpperCase()+fu.slice(1):'Agregada por supervisión'}.</p>${f.s?.length?`<div class="fila">${f.s.map(n=>`<button class="bt b2" data-i="lam/${n}.jpg">Lámina ${n}</button>`).join('')}</div>`:''}</section>`}

const dlgImg=()=>{document.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;$('di').removeAttribute('src');$('di').alt=b.textContent.trim()||b.getAttribute('aria-label');imagen(b.dataset.i).then(u=>$('di').src=u,()=>$('di').alt='No se pudo cargar la imagen. Revisá la señal.');$('di').className='';$('dz').textContent='Ampliar';$('dlg').showModal()});
$('dc').onclick=()=>$('dlg').close();$('dz').onclick=()=>{$('dz').textContent=$('di').classList.toggle('g')?'Reducir':'Ampliar'};$('dlg').onclick=e=>{if(e.target==$('dlg'))$('dlg').close()}};
// Formulario de ingreso, igual en la guía y en el panel
const acceso=(modo='entrar')=>DB.demo?`<div class="caja"><h3>Entrar a la demostración</h3><p class="nota">Con Supabase configurado, acá se ingresa con correo y contraseña.</p><div class="fila"><button class="bt" data-demo="i">Entrar como inspector</button><button class="bt" data-demo="a">Entrar como supervisor</button></div></div>`
:`<form class="caja" id="fa" data-modo="${modo}"><h3>${{entrar:'Ingresar',crear:'Crear usuario',recuperar:'Recuperar contraseña',clave:'Elegir contraseña nueva'}[modo]}</h3>${modo=='crear'?'<label>Nombre y apellido<input id="fan" autocomplete="name" required minlength="2" maxlength="80"></label>':''}${modo!='clave'?'<label>Correo<input id="fae" type="email" autocomplete="email" required></label>':''}${modo!='recuperar'?`<label>Contraseña<input id="fap" type="password" autocomplete="${modo=='entrar'?'current':'new'}-password" required minlength="${modo=='entrar'?1:8}"></label>`:''}<p class="err" id="fam" role="alert"></p><div class="fila"><button class="bt">${{entrar:'Ingresar',crear:'Crear usuario',recuperar:'Enviar enlace',clave:'Guardar contraseña'}[modo]}</button></div><div class="fila">${modo!='entrar'?'<button type="button" class="enl" data-acc="entrar">Ya tengo usuario</button>':'<button type="button" class="enl" data-acc="crear">Crear usuario</button><button type="button" class="enl" data-acc="recuperar">Olvidé mi contraseña</button>'}</div></form>`;
// alListo se llama cuando cambió la sesión; repinta(modo) muestra otro formulario
const manejarAcceso=(alListo,repinta)=>{DB.alCambiar(repinta);
document.addEventListener('click',async e=>{const d=e.target.closest('[data-demo]'),a=e.target.closest('[data-acc]');if(d){await DB.entrarDemo(d.dataset.demo);alListo()}if(a)repinta(a.dataset.acc)});
document.addEventListener('submit',async e=>{if(e.target.id!='fa')return;e.preventDefault();const f=e.target,b=f.querySelector('.bt'),m=$('fam'),t=f.dataset.modo;m.className='err';m.textContent='';b.disabled=true;
try{if(t=='recuperar'){await DB.recuperar($('fae').value.trim());m.className='ok';m.textContent='Si el correo está registrado, te llega un enlace. Abrilo en este mismo navegador.'}
else{if(t=='entrar')await DB.entrar($('fae').value.trim(),$('fap').value);if(t=='clave')await DB.nuevaClave($('fap').value);
if(t=='crear'){const r=await DB.registrar($('fan').value.trim(),$('fae').value.trim(),$('fap').value);if(!r.session){m.className='ok';m.textContent='Usuario creado. Revisá tu correo para confirmarlo y después ingresá.';b.disabled=false;return}}
alListo();return}}catch(x){m.textContent=x.message}b.disabled=false})};

// BUSCADOR: lo usan la guía y las métricas
const SIN={estufa:'calefactor',termo:'termotanque',manguera:'flexible',nicho:'gabinete',caño:'cañeria',rejillas:'rejilla',tapon:'taponada',tiraje:'tiro',humo:'fumigeno',generador:'motor',pileton:'pileta',te:'t'};
const NADA=new Set('de la el los las un una en con para que a y o del al se por es cuanto cuanta donde como lleva va puede poner'.split(' '));
const raiz=w=>w.length>4?w.replace(/(es|s)$/,''):w;
const tok=s=>norm(s).split(/[^a-z0-9ñ,/]+/).filter(w=>w&&!NADA.has(w)).map(w=>[raiz(w),SIN[w]&&norm(SIN[w])].filter(Boolean));
function coincidencias(s){const T=tok(s);if(!T.length)return{fs:[],ks:[],cs:[],n:0};const tiene=(x,a)=>a.some(w=>x.includes(w));
 idx??=FICHAS.map(f=>({f,t:norm(f.t+' '+(f.k||'')),x:norm([f.r,...f.b.flat(3),...(f.no||[])].join(' '))}));
 const fs=idx.map(o=>{let p=0;for(const a of T){const h=tiene(o.t,a)?4:tiene(o.x,a)?1:0;if(!h)return null;p+=h;if(tiene(norm(o.f.t),a))p+=4}return{f:o.f,p}}).filter(Boolean).sort((a,b)=>b.p-a.p).map(x=>x.f);
 const ks=Object.keys(CALC).filter(k=>T.every(a=>tiene(norm(CALC[k].t+' '+CALC[k].k),a))),cs=CODIGOS.filter(c=>T.every(a=>tiene(norm(c.join(' ')),a)));return{fs,ks,cs,n:fs.length+ks.length+cs.length}}
