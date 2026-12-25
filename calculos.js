// CALCULADORAS. Cada una: t título, f campos [id, etiqueta, opciones?], c(v) devuelve [resultado, notas[], esAlerta]
const nf=n=>n.toLocaleString('es-AR',{maximumFractionDigits:2}),sube=n=>Math.ceil(n-1e-9);
const DIM=[['l','Largo (m)'],['a','Ancho (m)'],['h','Alto (m)']];
const CIL=[['3”',45],['4”',82],['4,5”',102],['5”',127],['5,5”',154],['6”',181],['6,5”',214],['7”',254],['8”',323],['9”',408],['10”',506],['11”',615],['12”',730],['13”',820],['14”',989],['15”',1133],['16”',1320],['17”',1451],['18”',1661]];
const CALC={
rejillas:{t:'Rejillas de ventilación',k:'rvi rvs rejilla cm2 superior inferior',f:[['tipo','Artefacto',['Cocina','Calefactor de tiro natural','Termotanque','Calefón de tiro natural','Caldera de tiro natural','Conjunto de artefactos','Tiro balanceado']],['p','Potencia (kcal/h)']],
 c({tipo,p}){const x=Math.max(0,p-10000)/1000,fi=sube(50+3*x),fs=sube(100+3*x);
 if(tipo=='Tiro balanceado')return['No requiere rejillas',['Verificá que el conducto sea el original y las distancias del remate.']];
 if(tipo=='Cocina'){if(p<=10000)return['RVS 100 cm² · RVI optativa',['En monoambiente la RVI de 100 cm² es obligatoria.']];
  return['RVS 200 cm² · RVI 100 cm²',['Las dos son obligatorias.']]}
 if(tipo=='Calefactor de tiro natural')return['RVI 100 cm²',['En paso a dormitorio: 50 cm² en el living comedor, sumados a lo que exijan otros artefactos.']];
 const com=n=>n<100?['Colocá una de 100 cm²: no hay rejillas más chicas en el mercado.']:[];
 if(tipo=='Termotanque')return[`RVI mínima exigida: ${nf(fi)} cm²`,[...com(fi),...(p>10000?[`Cálculo: 50 + (${nf(x)} × 3) = ${nf(50+3*x)} cm².`,'Conducto de 4” como mínimo, a 4 vientos.']:['Conducto de 3” a 3 vientos.'])]];
 if(tipo=='Calefón de tiro natural')return[`RVI ${nf(p<=26000?100:sube(100+3*(p-26000)/1000))} cm²`,['Conducto de 4” como mínimo, a 4 vientos.']];
 if(tipo=='Caldera de tiro natural')return[`RVI mínima exigida: ${nf(fi)} cm²`,[...com(fi),'Verificá también que no supere 1.000 kcal/h por m³ de ambiente.'].concat(p>50000?['Más de 50.000 kcal/h: siempre en gabinete exterior, con rejillas en las puertas.']:[])];
 return[`RVS ${nf(fs)} cm² · RVI ${nf(fi)} cm²`,['Usá la suma de las potencias. Fórmula de la página de 2023, a confirmar.']]}},
mono:{t:'Monoambiente: qué se permite',k:'volumen m3 ambiente unico',f:DIM,c({l,a,h}){const v=l*a*h,n=`Volumen: ${nf(v)} m³.`;
 return v<=7?['Solo cámara estanca',[n]]:v<=30?['Anafe hasta 4.000 kcal/h y cámara estanca',[n]]:['Cocina hasta 9.000 kcal/h, cámara estanca, y calefón o termotanque hasta 9.000',[n,'Tiro natural a los 4 vientos. RVI de 100 cm² obligatoria con cocina.']]}},
infra:{t:'Infrarrojos: potencia y rejillas',k:'pantalla leños estufa volumen',f:[...DIM,['p','Potencia (kcal/h)']],c({l,a,h,p}){const v=l*a*h,mx=v*50;
 if(v<15)return['No se puede instalar',[`El ambiente tiene ${nf(v)} m³ y se necesitan 15 como mínimo.`],1];if(p>mx)return['Potencia excesiva para el ambiente',[`Con ${nf(v)} m³ el máximo es ${nf(mx)} kcal/h.`],1];
 const e=Math.max(0,p-10000)/1000,[i,s]=p<=3000?[50,75]:p<=6000?[75,100]:[sube(100+10*e),sube(150+15*e)];return[`Inferior ${nf(i)} cm² · Superior ${nf(s)} cm²`,[`Máximo para ${nf(v)} m³: ${nf(mx)} kcal/h.`,'Nunca en baños ni dormitorios.']]}},
paso:{t:'Calefactor en paso a dormitorio',k:'pasillo volumen potencia maxima',f:[['vp','Volumen del paso (m³)'],['vd','Volumen de todos los dormitorios (m³)']],c({vp,vd}){return[`Hasta ${nf((vp+vd)*50)} kcal/h`,[`${nf(vp+vd)} m³ × 50 kcal/h.`,'A los 4 vientos, con 50 cm² de RVI en el living comedor.']]}},
semi:{t:'Espacio semicubierto',k:'coeficiente galeria techo alero',f:[['sl','Superficie libre (m²)'],['st','Superficie del techo (m²)']],c({sl,st}){const c=sl/st,n=`Coeficiente: ${nf(c)}.`;
 return c>=1.5?['Sin restricciones',[n]]:c>1?['Hasta 30.000 kcal/h',[n]]:c>=.6?['Hasta 20.000 kcal/h',[n,'Solo si el conducto está a 1 m o menos del extremo libre.']]:['No se puede ventilar en ese espacio',[n,'Hay que ventilar por conducto.'],1]}},
caldera:{t:'Caldera de tiro natural: ¿se puede?',k:'1000 kcal m3',f:[...DIM,['p','Potencia (kcal/h)']],c({l,a,h,p}){const v=l*a*h;if(p>50000)return['Va en gabinete exterior',['Más de 50.000 kcal/h: con rejillas en las puertas y la llave afuera.'],1];
 return p<=v*1000?['Cumple la relación de volumen',[`Máximo para ${nf(v)} m³: ${nf(v*1000)} kcal/h.`,`RVI de ${nf(sube(50+3*Math.max(0,p-10000)/1000))} cm². Nunca en baño ni dormitorio.`]]:['No cumple: tiene que ser de tiro balanceado',[`Máximo para ${nf(v)} m³: ${nf(v*1000)} kcal/h.`],1]}},
conducto:{t:'Sección del conducto',k:'diametro pulgadas area libre',f:[['p','Potencia (kcal/h)']],c({p}){const a=p/250,d=CIL.find(x=>x[1]*250>=p);return[d?`Cilíndrico de ${d[0]} como mínimo`:'Supera la tabla de conductos',[`Área libre: ${nf(sube(a))} cm².`,'Calefón de tiro natural y termotanque de más de 10.000 kcal/h: nunca menos de 4”. Respetá el diámetro de salida del artefacto.'],!d]}},
motor:{t:'Motor en sala de máquinas',k:'generador ventilacion',f:[['p','Consumo (kcal/h)']],c({p}){return[`Inferior ${nf(sube(p/100))} cm² · Superior 500 cm²`,['Superior: 500 cm² como mínimo.']]}},
comunicar:{t:'Obras nuevas: qué comunicar',k:'ot tarea item pic',f:[['ot','Tarea OT',['26 / 29','27 / 30']],['re','Resultado',['Aprobada','Rechazada']]],c({ot,re}){const I=['Resultado de inspección','Pruebas de hermeticidad','Tipos de servicios','Colocación de medidores','Reparación de veredas','Tipo de edificación'],s=ot[1]=='6'?(re=='Aprobada'?[1,2,3,4,5,6]:[1,2]):[1,6];return[`${s.length} ítems obligatorios`,s.map(i=>`Ítem ${i}: ${I[i-1]}`)]}}
};
