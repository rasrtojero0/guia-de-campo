// CONEXIÓN. Con config.js vacío funciona en modo demostración: guarda solo en este navegador.
const DB=(()=>{
const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},mem={};
const graba=(k,v)=>{mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const uuid=()=>crypto.randomUUID?.()??'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(+c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>+c/4).toString(16));
const limpia=f=>{const{id,...d}=f;return d};
const secreta=()=>{const k=CONFIG.clave;if(k.startsWith('sb_secret_'))return true;try{return JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role=='service_role'}catch{return false}};
const base={lee,graba,uuid};
if(!CONFIG.url||!CONFIG.clave){
 const t=(n,d)=>mem['guia-demo-'+n]??(mem['guia-demo-'+n]=lee('guia-demo-'+n,d)),w=(n,v)=>graba('guia-demo-'+n,v),ya=()=>new Date().toISOString();
 const U=()=>t('usuarios',[{id:'a',nombre:'Supervisor de prueba',email:'supervisor@demo',rol:'admin',activo:true,creado:ya()},{id:'i',nombre:'Inspector de prueba',email:'inspector@demo',rol:'inspector',activo:true,creado:ya()},{id:'n',nombre:'Inspector nuevo',email:'nuevo@demo',rol:'inspector',activo:false,creado:ya()}]);
 const Q=()=>t('consultas',[{id:1,clave:'x',usuario:'i',ficha_id:'colectivo',texto:'Consulta de ejemplo: ¿cómo identifico si es COVE o conductos individuales en un pleno?',estado:'pendiente',respuesta:null,creado:ya()}]);
 const N=()=>t('novedades',[{id:1,clave:'n1',titulo:'Novedad de ejemplo',texto:'Así ve el inspector un mensaje importante del supervisor. Al tocar “Marcar como leído” queda registrado.',ficha_id:'termotanque-vent',emergente:true,activa:true,autor:'a',creado:ya(),guia_lecturas:[]}]);
 const Fi=()=>t('fichas',null),Co=()=>t('codigos',null);
 return{...base,demo:true,
 async sesion(){return U().find(u=>u.id==t('sesion',null))||null},async entrarDemo(id){w('sesion',id)},async salir(){w('sesion',null)},alCambiar(){},
 async contenido(){return{fichas:Fi()?Fi().filter(f=>f.visible).map(f=>({id:f.id,...f.datos})):null,codigos:Co()}},
 async fichas(){return Fi()||[]},
 async cargaInicial(fs,cs){w('fichas',fs.map((f,i)=>({id:f.id,datos:limpia(f),orden:i,visible:true,actualizado:ya()})));w('codigos',cs)},
 async guardarFicha(f,orden,visible){const a=Fi()||[],i=a.findIndex(x=>x.id==f.id),n={id:f.id,datos:limpia(f),orden,visible,actualizado:ya()};if(i>=0){w('hist',[{ficha_id:f.id,datos:a[i].datos,fecha:ya()},...t('hist',[])].slice(0,60));a[i]=n}else a.push(n);w('fichas',a)},
 async borrarFicha(id){w('fichas',Fi().filter(f=>f.id!=id))},async historial(id){return t('hist',[]).filter(h=>h.ficha_id==id)},
 async guardarCodigo(ant,c){const a=(Co()||[]).filter(x=>x[0]!=ant&&x[0]!=c[0]);a.push(c);w('codigos',a.sort((x,y)=>x[0]-y[0]))},async borrarCodigo(c){w('codigos',Co().filter(x=>x[0]!=c))},
 async consultas(){const id=t('sesion',null),ad=U().find(u=>u.id==id)?.rol=='admin';return Q().filter(c=>ad||c.usuario==id).map(c=>({...c,nombre:U().find(u=>u.id==c.usuario)?.nombre})).reverse()},
 async misConsultas(){const id=t('sesion',null);return Q().filter(c=>c.usuario==id).reverse()},
 async enviar(c){w('consultas',[...Q(),{...c,id:Q().length+1,usuario:t('sesion',null),estado:'pendiente',respuesta:null,creado:ya()}])},
 async responder(id,respuesta){w('consultas',Q().map(c=>c.id==id?{...c,respuesta,estado:'respondida',respondida_el:ya()}:c))},
 async novedades(){U();const id=t('sesion',null),ad=U().find(u=>u.id==id)?.rol=='admin';return N().filter(n=>n.activa||ad).map(n=>({...n,guia_lecturas:n.guia_lecturas.filter(l=>ad||l.usuario==id)})).reverse()},
 async publicar(n){w('novedades',[...N(),{...n,id:N().length+1,activa:true,autor:t('sesion',null),creado:ya(),guia_lecturas:[]}])},async retirar(id,activa){w('novedades',N().map(n=>n.id==id?{...n,activa}:n))},
 async leer(id){const u=t('sesion',null);w('novedades',N().map(n=>n.id==id&&!n.guia_lecturas.some(l=>l.usuario==u)?{...n,guia_lecturas:[...n.guia_lecturas,{usuario:u,leido_el:ya()}]}:n))},
 async usuarios(){return U()},async usuario(id,d){w('usuarios',U().map(u=>u.id==id?{...u,...d}:u))},
 async subir(b){return new Promise((s,n)=>{const r=new FileReader;r.onload=()=>s(r.result);r.onerror=n;r.readAsDataURL(b)})}}}
if(secreta()){document.addEventListener('DOMContentLoaded',()=>document.body.textContent='Configuración insegura: en config.js está la clave secreta. Cambiala por la clave pública y generá una secreta nueva en Supabase.');throw Error('clave secreta en config.js')}
const sb=supabase.createClient(CONFIG.url,CONFIG.clave,{auth:{flowType:'pkce',storageKey:'guia-sesion'}});
const msj=e=>{const m=(e?.message||'')+' '+(e?.code||'');
 return/PGRST20[045]|42P01/.test(m)?'Falta ejecutar novedades.sql en Supabase.':/invalid login/i.test(m)?'Correo o contraseña incorrectos.':/already registered|user_already/i.test(m)?'Ese correo ya está registrado. Ingresá con tu contraseña.':/not confirmed/i.test(m)?'Falta confirmar el correo. Revisá tu casilla.':/weak|at least|password should/i.test(m)?'Elegí una contraseña más larga o más segura.':/rate|too many/i.test(m)?'Demasiados intentos. Esperá unos minutos.':/fetch|network|failed to/i.test(m)?'No hay conexión. Probá de nuevo cuando tengas señal.':/42501|row-level|permission/i.test(m)?'Tu usuario no tiene permiso para hacer esto.':'No se pudo completar: '+(e?.message||'error desconocido')};
const ok=async p=>{let r;try{r=await p}catch(e){r={error:e}}if(r.error)throw Object.assign(Error(msj(r.error)),{code:r.error.code,red:/fetch|network/i.test(r.error.message||'')});return r.data};
const uno=a=>{if(!a?.length)throw Error('No se guardó: tu usuario no tiene permiso o el dato ya no existe.');return a};
const T=n=>sb.from('guia_'+n);
return{...base,demo:false,
async sesion(){const{data:{session}}=await sb.auth.getSession();if(!session){return null}const u=session.user,k='guia-perfil';
 try{let[p]=await ok(T('perfiles').select('*').eq('id',u.id));if(!p)[p]=await ok(T('perfiles').insert({id:u.id,nombre:(u.user_metadata?.nombre||u.email).slice(0,80),email:u.email}).select());graba(k,p);return p}
 catch(e){const p=lee(k,null);if(e.red&&p?.id==u.id)return p;throw e}},
entrar:(email,password)=>ok(sb.auth.signInWithPassword({email,password})),
registrar:(nombre,email,password)=>ok(sb.auth.signUp({email,password,options:{data:{nombre},emailRedirectTo:location.href.split(/[?#]/)[0]}})),
recuperar:email=>ok(sb.auth.resetPasswordForEmail(email,{redirectTo:location.href.split(/[?#]/)[0]})),
nuevaClave:password=>ok(sb.auth.updateUser({password})),
async salir(){await sb.auth.signOut({scope:'local'});graba('guia-perfil',null)},
alCambiar(f){sb.auth.onAuthStateChange(e=>{if(e=='PASSWORD_RECOVERY')setTimeout(()=>f('clave'))})},
async contenido(){const[f,c]=await Promise.all([ok(T('fichas').select('id,datos').eq('visible',true).order('orden')),ok(T('codigos').select('*').order('codigo'))]);return{fichas:f.length?f.map(x=>({...x.datos,id:x.id})):null,codigos:c.length?c.map(x=>[x.codigo,x.descripcion,x.grupo]):null}},
fichas:()=>ok(T('fichas').select('*').order('orden')),
async cargaInicial(fs,cs){await ok(T('codigos').upsert(cs.map(c=>({codigo:c[0],descripcion:c[1],grupo:c[2]})),{onConflict:'codigo',ignoreDuplicates:true}));await ok(T('fichas').upsert(fs.map((f,i)=>({id:f.id,datos:limpia(f),orden:i})),{onConflict:'id',ignoreDuplicates:true}))},
guardarFicha:(f,orden,visible)=>ok(T('fichas').upsert({id:f.id,datos:limpia(f),orden,visible}).select('id')).then(uno),
borrarFicha:id=>ok(T('fichas').delete().eq('id',id).select('id')).then(uno),
historial:id=>ok(T('historial').select('*').eq('ficha_id',id).order('id',{ascending:false}).limit(15)),
guardarCodigo(ant,c){const d={codigo:c[0],descripcion:c[1],grupo:c[2]};return ok(ant?T('codigos').update(d).eq('codigo',ant).select():T('codigos').insert(d).select()).then(uno)},
borrarCodigo:c=>ok(T('codigos').delete().eq('codigo',c).select()).then(uno),
consultas:()=>ok(T('consultas').select('*,guia_perfiles(nombre)').order('id',{ascending:false}).limit(500)).then(a=>a.map(c=>({...c,nombre:c.guia_perfiles?.nombre}))),
async misConsultas(){const{data:{session}}=await sb.auth.getSession();return ok(T('consultas').select('*').eq('usuario',session.user.id).order('id',{ascending:false}).limit(100))},
async enviar(c){try{await ok(T('consultas').insert(c))}catch(e){if(e.code!='23505')throw e}},
responder:(id,respuesta)=>ok(T('consultas').update({respuesta,estado:'respondida',respondida_el:new Date().toISOString()}).eq('id',id).select('id')).then(uno),
novedades:()=>ok(T('novedades').select('*,guia_lecturas(usuario,leido_el)').order('id',{ascending:false}).limit(200)),
publicar:n=>ok(T('novedades').insert(n)),
retirar:(id,activa)=>ok(T('novedades').update({activa}).eq('id',id).select('id')).then(uno),
async leer(id){try{await ok(T('lecturas').insert({novedad_id:id}))}catch(e){if(e.code!='23505')throw e}},
usuarios:()=>ok(T('perfiles').select('*').order('creado')),
usuario:(id,d)=>ok(T('perfiles').update(d).eq('id',id).select('id')).then(uno),
async subir(b){const n=uuid()+'.jpg';await ok(sb.storage.from('guia').upload(n,b,{contentType:'image/jpeg',cacheControl:'31536000'}));return sb.storage.from('guia').getPublicUrl(n).data.publicUrl}}
})();
