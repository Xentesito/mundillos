// El abrevadero: al caer la tarde los animales de tierra bajan a beber por turnos.
// Los demás esperan detrás y, si hay cocodrilo, ronda por la orilla. Sus presas siempre escapan.
const BEBEN=set('sab tai con ama aus gra pra mad jap car tri jur cre hie'),AB={on:0,cd:0,g:[],i:-1,t:0,pt:null,mun:null,rep:0};
const sediento=g=>g.s.t!='p'&&g.s.t!='i'&&g.s.zone=='land'&&g.s.z>.7&&!g.s.still&&!g.s.noct&&!g.vis&&!TRUNK.has(g.s.id)&&g.s.id!='arpia';
const puedeIr=g=>!g.dead&&!g.fall&&!g.up&&g.sl<.4&&g.hide<.4&&!/caza|huye|sube|baja|bebe|ducha|alerta/.test(g.st);
const cazador=s=>Object.keys(s.eats||{}).some(k=>SPBY[k].t!='p'&&SPBY[k].z>.7);
// hacia dónde queda el agua desde un punto, y cuánto cubre
function haciaAgua(x,z,r){let b=0,m=9;for(let i=0;i<12;i++){const q=i*.5236,h=A.h(x+Math.cos(q)*r,z-Math.sin(q)*r);if(h<m){m=h;b=q}}return[b,m]}
function abreva(sp){if(!BEBEN.has(W.id))return;const hora=S.t>.4&&S.t<.61;
  if(AB.mun!==A){Object.assign(AB,{on:0,cd:0,g:[],mun:A})}
  if(!AB.on){AB.cd-=sp;if(hora&&AB.cd<=0)convoca();return}
  if(!hora){termina();return}
  AB.t+=sp;AB.rep-=sp;if(AB.rep>0)return;AB.rep=.5;
  const G0=AB.g[AB.i];
  if(G0){for(const g of G0)if(!g.bebido&&puedeIr(g)&&g.st!='ve')aOrilla(g);
    if(AB.t>3)ronda(G0);
    const quedan=G0.some(g=>!g.dead&&(!g.bebido||/bebe|ducha/.test(g.st)));if(AB.t>11||AB.t>6.5&&G0.filter(g=>g.bebido).length>=G0.length*.6&&!G0.some(g=>g.st=='bebe'&&g.tm>1.5)||AB.t>2&&!quedan){for(const g of G0)if(puedeIr(g)||/bebe|ducha/.test(g.st))seVa(g);AB.i++;AB.t=0}}
  else if(AB.i<0){AB.i=0;AB.t=0}else return termina();
  AB.g.forEach((l,i)=>{if(i>AB.i)for(const g of l)if(puedeIr(g)&&!/ve|espera/.test(g.st))espera(g,i-AB.i)})}
function convoca(){AB.cd=6;const B=spots.bank;if(B.length<20)return;const gente=G.agents.filter(g=>sediento(g)&&puedeIr(g));if(gente.length<3)return;
  let best=-1;for(let i=0;i<40;i++){const p=pickSpot('bank'),[q,h]=haciaAgua(p[0],p[2],1.7);if(h>-.35||choca(p[0],p[2],1.2))continue;let n=0;for(const g of gente)if(Math.hypot(g.x-p[0],g.z-p[2])<12)n++;let b=0;for(let k=0;k<B.length;k+=5)if(Math.hypot(B[k][0]-p[0],B[k][2]-p[2])<4.5)b++;const v=Math.min(n,14)+Math.min(b,20)*.3-cuesta(p[0],p[2])*4;if(v>best){best=v;AB.pt=[p[0],p[2],q]}}
  if(best<0)return;const[x,z]=AB.pt,by=new Map,d=g=>Math.hypot(g.x-x,g.z-z);for(const g of gente)if(d(g)<(SLOW.has(g.s.id)?5:18))(by.get(g.s)||by.set(g.s,[]).get(g.s)).push(g);
  const l=[...by].map(([s,v])=>[s,v.sort((a,b)=>d(a)-d(b)).slice(0,s.z>2.4?3:5)]);if(!l.length)return;
  l.sort((a,b)=>cazador(a[0])-cazador(b[0])||d(a[1][0])-d(b[1][0])+(a[1].length<2?6:0)-(b[1].length<2?6:0));AB.g=l.slice(0,6).map(e=>e[1]);for(const g of AB.g.flat())g.bebido=0;
  Object.assign(AB,{on:1,i:-1,t:0,rep:0,susto:0,duda:-1});AB.orilla=B.filter(p=>Math.hypot(p[0]-x,p[2]-z)<5.5);acechan();G.onagua&&G.onagua(AB.g.map(v=>v[0].s.id),AB.g[0][0])}
function termina(){AB.on=0;AB.cd=30;for(const g of AB.g.flat())if(!g.dead&&/espera/.test(g.st))g.tm=0;AB.g=[];if(AB.croc&&AB.croc.st=='espia')AB.croc.tm=0;AB.croc=null}
// un hueco libre en la orilla, mirando al agua
function aOrilla(g){const z=g.s.z*(1-.5*(g.baby||0)),L=AB.orilla,oc=AB.g[AB.i].filter(o=>o!=g&&o.sitio&&!o.bebido);let b=null,bd=99;for(let i=0;i<46;i++){const p=pickOf(L);if(!p||oc.some(o=>Math.hypot(o.sitio[0]-p[0],o.sitio[1]-p[2])<.5*(o.s.z+z)+.15)||choca(p[0],p[2],.3*z))continue;const[q,h]=haciaAgua(p[0],p[2],.45*z+.35);if(h>-.02)continue;const d=Math.hypot(p[0]-g.x,p[2]-g.z)*.6+Math.hypot(p[0]-AB.pt[0],p[2]-AB.pt[1]);if(d<bd){bd=d;b=[p[0],p[2],q]}}
  if(!b){g.bebido=1;return}g.sitio=b;g.wet=1;if(!goTo(g,b[0],b[1],()=>{g.bebido=1;to(g,/^elefante/.test(g.s.id)&&g.ph>5?'ducha':'bebe',rnd(5,7),{face:b[2]});g.wet=A.h(g.x,g.z)<-.02?1:0},(g.baby?2:1.7)*(1+dist(g,{x:b[0],z:b[1]})*.03)))g.bebido=1;g.wet=1}
function atras(d,l){const[x,z,q]=AB.pt,a=q+Math.PI;return[x+Math.cos(a)*d+Math.sin(a)*l,z-Math.sin(a)*d+Math.cos(a)*l]}
function espera(g,k){for(let i=0;i<6;i++){const p=atras(2.6+k*1.1+rnd(-.5,.8),rnd(-3.6,3.6));if(goTo(g,p[0],p[1],()=>to(g,'espera',30,{med:AB.pt}),1.45))return}to(g,'espera',8,{med:AB.pt})}
function seVa(g){g.wet=1;for(let i=0;i<8;i++){const p=atras(rnd(6,10),rnd(-7,7));if(A.h(p[0],p[1])>.4&&goTo(g,p[0],p[1],null,1.05))return}wander(g)}
// ---------- El cocodrilo ----------
function acechan(){AB.croc=null;const[x,z]=AB.pt,c=G.agents.filter(g=>/^(cocodrilo|caiman|cocodulce)$/.test(g.s.id)&&!g.dead&&!g.baby&&g.sl<.4).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];if(!c||Math.hypot(c.x-x,c.z-z)>16)return;
  let b=null,bd=99;for(const p of spots.surf){const d=Math.hypot(p[0]-x,p[2]-z);if(d>1.7&&d<bd&&okAt(c.s,p[0],p[2])){bd=d;b=p}}if(!b||bd>5)return;if(goTo(c,b[0],b[2],()=>to(c,'espia',95,{med:AB.pt}),3.2)){c.tm=22;AB.croc=c}}
function ronda(l){const c=AB.croc;if(c&&!AB.susto&&!/ve|espia|embiste/.test(c.st)&&puedeIr(c)){acechan();return}if(AB.susto||!c||c.dead||c.st!='espia')return;const v=l.filter(g=>g.st=='bebe'&&!ESCUDO.has(g.s.id)&&g.s.z<2.6);if(v.length<2||AB.t<4.5)return;if(AB.duda===AB.i)return;AB.duda=AB.i;if(Math.random()<.5)return;AB.susto=1;
  const p=v.sort((a,b)=>dist(a,c)-dist(b,c))[0];to(c,'embiste',1.9,{tgt:p});let n=0;for(const o of l){if(o.dead||!/bebe|ducha|ve/.test(o.st))continue;o.bebido=1;if(ESCUDO.has(o.s.id)){to(o,'alerta',3,{tgt:c});continue}to(o,'huye',rnd(2.2,3),{tgt:c,fast:.75});o.wet=1;if(n++<3)emo('!',o)}AB.t=-3}
