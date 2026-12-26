// Pisadas y rastros. Quien anda por arena, nieve o barro deja huellas que se borran solas.
// Y de vez en cuando aparece un rastro: tres pistas que llevan hasta un animal difícil de ver.
const FH={};G.huellas=[];
// cada huella es un puñado de discos planos: [x, z, radio largo, radio ancho, giro], mirando hacia +x
const FORMA={
 gato:[[-.14,0,.22,.27],[.12,-.33,.12,.1],[.32,-.13,.13,.1],[.32,.13,.13,.1],[.12,.33,.12,.1]],
 perro:[[-.16,0,.2,.22],[.08,-.28,.14,.09],[.3,-.12,.15,.09],[.3,.12,.15,.09],[.08,.28,.14,.09],[.54,-.12,.05,.03],[.54,.12,.05,.03],[.28,-.3,.05,.03],[.28,.3,.05,.03]],
 oso:[[-.18,0,.26,.38],[.2,-.36,.1,.08],[.28,-.19,.11,.08],[.32,0,.11,.08],[.28,.19,.11,.08],[.2,.36,.1,.08],[.46,-.38,.08,.03],[.55,-.2,.09,.03],[.59,0,.09,.03],[.55,.2,.09,.03],[.46,.38,.08,.03]],
 pezuna:[[0,-.14,.36,.12,.12],[0,.14,.36,.12,-.12]],
 ave:[[.2,0,.34,.05],[.12,-.2,.3,.05,.65],[.12,.2,.3,.05,-.65],[-.26,0,.14,.04]],
 mano:[[-.16,0,.2,.2],[.1,-.3,.16,.05,.6],[.24,-.15,.18,.05,.25],[.28,.02,.18,.05],[.22,.18,.17,.05,-.3],[-.02,.33,.14,.05,-.9]],
 salto:[[0,-.2,.46,.1],[0,.2,.46,.1],[-.5,-.08,.08,.07],[-.5,.1,.08,.07]],
 ancha:[[-.05,0,.38,.4],[.42,-.24,.1,.09],[.48,0,.1,.1],[.42,.24,.1,.09]],
 punto:[[.2,-.3,.09,.06],[-.05,-.36,.09,.06],[-.3,-.3,.09,.06],[.2,.3,.09,.06],[-.05,.36,.09,.06],[-.3,.3,.09,.06]],
 surco:[[0,0,.62,.15]]};
const RANAS=/^rana|^sapo/,SERP=/boiga|vibora|vibcornuda|anaconda|gabon/;
const formaH=s=>{const k=s.id;return SERP.test(k)?'surco':/^oso|gloton|perezoso/.test(k)?'oso':CAT.has(k)?'gato':/demonio|caniche/.test(k)||DOG.has(k)?'perro':s.k=='av'?'ave':s.t=='i'||s.k=='in'||s.k=='aq'?'punto':ANTLER.has(k)&&k!='rinoceronte'||/vaca|cerdo|caballo|bisonte|berrendo|mustang|burro|facoquero|potamoquero|jirafa|okapi|bongo|duiker|pudu|cebra|dromedario|gacela/.test(k)?'pezuna':/elefante|rinoceronte|hipopotamo|tortugaleo|tortugagigante|tapir|capibara/.test(k)?'ancha':s.hop||/quokka|bilby|jerbo|canguro|conejo|liebre/.test(k)?'salto':'mano'};
const PISTA={gato:'Huellas redondas de cuatro dedos y sin uñas: las guarda al andar.',perro:'Cuatro dedos con las uñas bien marcadas.',oso:'Una huella ancha, de cinco dedos y uñas largas.',pezuna:'Una pezuña partida en dos.',ave:'Dedos finos y abiertos: son patas de ave.',mano:'Una huella de cinco dedos finos.',salto:'Dos patas traseras largas, una junto a otra: va a saltos.',ancha:'Huellas anchas y hondas, de dedos cortos.',punto:'Muchos pinchacitos en fila, uno por cada pata.',surco:'Un surco ondulado y ni una sola pata.',burbuja:'Un hilo de burbujas: alguien acaba de pasar buceando.'};
function monta1(k,cap,claro){let geo,mat;if(k=='burbuja'){geo=new THREE.SphereGeometry(.5,10,8);mat=new THREE.MeshBasicMaterial({color:'#f2fffd',transparent:true,opacity:.85,depthWrite:false})}else{const p=[];for(const[x,z,a,b,r=0]of FORMA[k]){const c=Math.cos(r),s=Math.sin(r),q=i=>{const t=-i/12*2*Math.PI,u=Math.cos(t)*a,v=Math.sin(t)*b;return[x+u*c-v*s,0,z+u*s+v*c]};for(let i=0;i<12;i++)p.push(x,0,z,...q(i),...q(i+1))}geo=new THREE.BufferGeometry;geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));mat=new THREE.MeshBasicMaterial({transparent:true,blending:THREE.MultiplyBlending,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8,toneMapped:false,fog:false})}
  const m=new THREE.InstancedMesh(geo,mat,cap);m.frustumCulled=false;m.count=0;m.visible=false;m.renderOrder=1;m.i=0;m.v=new Float32Array(cap);scene.add(m);G.huellas.push(m);return m}
const juegoH=(k,r)=>FH[k+(r?'!':'')]??=monta1(k,r?110:300);
const hx=new THREE.Vector3,hy=new THREE.Vector3,hz=new THREE.Vector3,hm=new THREE.Matrix4,hc=new THREE.Color;
// deja una huella en el suelo, siguiendo la cuesta. vida en segundos (rastro: hasta que se limpie)
function sella(k,x,z,a,t,r,y){const m=juegoH(k,r),cap=m.v.length,i=m.i;m.i=(i+1)%cap;m.count=Math.max(m.count,i+1);m.visible=true;
  if(k=='burbuja')hm.makeScale(t,t,t).setPosition(x,y,z);
  else{const e=.12,h=A.h(x,z);hy.set((A.h(x-e,z)-A.h(x+e,z))/(2*e),1,(A.h(x,z-e)-A.h(x,z+e))/(2*e)).normalize();hx.set(Math.cos(a),0,-Math.sin(a));hx.addScaledVector(hy,-hx.dot(hy)).normalize();hz.crossVectors(hx,hy);hm.makeBasis(hx,hy,hz).scale(hz.set(t,1,t)).setPosition(x,h+.025,z)}
  m.setMatrixAt(i,hm);m.instanceMatrix.needsUpdate=true;m.v[i]=r?1e9:46;if(k!='burbuja'){m.setColorAt(i,hc.set(r?'#8a6a70':/art|ant/.test(W.id)||nevado()?'#aebfd8':'#c9a28c'));m.instanceColor.needsUpdate=true}}
const nevado=()=>/tai|gra|jar|pra|jap/.test(W.id)&&U.es.value.x>.45||W.id=='mon'&&U.es.value.x>.6;
const blando=(x,z,h)=>W.id=='des'||W.id=='art'||W.id=='ant'||nevado()?h>.03:h>.03&&h<.44;
let relH=0,munH=null;const claroH=new THREE.Color(1,1,1);
function borraH(r){for(const k in FH)if(r==null||k.endsWith('!')==r){FH[k].count=FH[k].i=0;FH[k].visible=false;FH[k].v.fill(0)}}
function pisadas(sp){if(munH!==A){munH=A;borraH()}if(!sp||AGUA[W.id])return;
  for(const g of G.agents){const s=g.s;if(s.t=='p'||s.t=='i'||g.vel<.06||g.dead||g.up||g.fall||g.hide>.4||s.z<.6||s.zone=='air'||s.zone=='floor'||swims(s))continue;g.pasoH=(g.pasoH||0)+g.vel*sp;const z=s.z*(1-.5*(g.baby||0)),k=formaH(s),sal=k=='salto'||k=='surco';if(g.pasoH<(k=='surco'?.42:sal?.62:.3)*z)continue;g.pasoH=0;const h=A.h(g.x,g.z);if(!blando(g.x,g.z,h)||g.y>h+.5*z)continue;g.pieH=-(g.pieH||1);const l=sal?0:.13*z*g.pieH,a=g.a+(k=='surco'?.35*g.pieH:0);sella(k,g.x-Math.cos(g.a)*.1*z+Math.sin(g.a)*l,g.z+Math.sin(g.a)*.1*z+Math.cos(g.a)*l,a,(k=='surco'?.42:.2)*z)}
  // las huellas viejas se aclaran hasta desaparecer
  if((relH+=sp)<.5)return;for(const k in FH){if(k.endsWith('!'))continue;const m=FH[k];let vivas=0,toca=0;for(let i=0;i<m.count;i++){if(m.v[i]<=0)continue;m.v[i]-=relH;vivas++;if(m.v[i]<15){m.getColorAt(i,hc);hc.lerp(claroH,Math.min(1,relH/Math.max(relH,m.v[i])));m.setColorAt(i,hc);toca=1}}if(toca)m.instanceColor.needsUpdate=true;if(!vivas&&m.count){m.count=m.i=0;m.visible=false}}relH=0}

G.pisa=pisadas;
// ---------- Rastros ----------
(()=>{
const{$,low,img,sfx,say,save}=UI,A0=()=>UI.A,MAX=2,PIE='<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="currentColor"><ellipse cx="12" cy="16.500" rx="5" ry="4.300"/><ellipse cx="5" cy="11" rx="2" ry="2.700"/><ellipse cx="9.400" cy="6.700" rx="2" ry="2.900"/><ellipse cx="14.600" cy="6.700" rx="2" ry="2.900"/><ellipse cx="19" cy="11" rx="2" ry="2.700"/></g></svg>';
const B=document.createElement('button');B.id='pista';B.hidden=true;B.innerHTML=PIE;$('tags').after(B);
const P=document.createElement('section');P.id='ras';P.hidden=true;P.setAttribute('role','status');document.body.append(P);
let R=null,espera=45,mun=null;const v3=new THREE.Vector3;
const agua=s=>swims(s)||s.zone=='surf'||s.zone=='floor',hoy=S=>{const r=S.ras;return r&&r.d===S.day&&r.n>0?r.n:0};
const dificil=s=>s.t!='p'&&s.k!='in'&&s.z>.65&&s.zone!='air'&&(s.noct||s.rare||SOLO.has(s.id));
function busca(){const S=UI.S,w=UI.W,l=[];for(const s of w.sp){if(!S.seen.includes(s.id)){if(s.rare&&s.zone!='air'&&!S.vis&&Object.entries(s.cond).every(([k,v])=>S.p[k]>=v))l.push([s],[s]);continue}if(!dificil(s))continue;const g=G.agents.find(g=>g.s==s&&!g.dead&&!g.vis&&!g.mom&&!g.up&&!g.baby&&!g.fall);if(g)l.push([s,g])}
  const n=l.filter(e=>e[0].id!=busca.ult);return n.length||l.length?pickOf(n.length?n:l):null}
// un sitio válido cerca de donde se pide
function cerca1(s,x,z,r){const L=spots[agua(s)?s.zone=='floor'?'floor':'surf':s.zone=='bank'&&!/des|mon/.test(W.id)?'land':s.zone]||spots.land;let b=null,bd=99;for(let i=0;i<160;i++){const p=pickOf(L);if(!p||choca(p[0],p[2],.4))continue;const d=Math.abs(Math.hypot(p[0]-x,p[2]-z)-r);if(d<bd){bd=d;b=p}}return b&&[b[0],b[2]]}
const alt=(s,x,z)=>agua(s)?lerp(Math.max(A.h(x,z),-4)+.2,-.25,.6):A.h(x,z);
function nace(){const e=busca();if(!e)return false;const[s,g]=e,m=g?[g.x,g.z]:(()=>{const p=pickSpot(s.zone);return[p[0],p[2]]})(),i=cerca1(s,m[0],m[1],AGUA[W.id]?17:13);if(!i)return false;busca.ult=s.id;
  const t=k=>cerca1(s,lerp(i[0],m[0],k)+rnd(-1.6,1.6),lerp(i[1],m[1],k)+rnd(-1.6,1.6),0)||m;R={s,g,p:[i,t(.35),t(.68)],m,n:0,cam:0,fase:'pista',w:W.id};say(agua(s)?'Hay burbujas sospechosas. Toca la pisada para seguir el rastro':'¡Huellas frescas! Toca la pisada para seguir el rastro',7);
  const q=R.p[0],a=Math.atan2(-(R.p[1][1]-q[1]),R.p[1][0]-q[0]);for(let j=0;j<4;j++)uno(q[0]+Math.cos(a)*(j-2)*.3,q[1]-Math.sin(a)*(j-2)*.3,a,j);return true}
function uno(x,z,a,j){const s=R.s;if(agua(s)){const h=A.h(x,z);if(h<-.2)sella('burbuja',x+rnd(-.12,.12),z+rnd(-.12,.12),0,AGUA[W.id]?rnd(.2,.46):rnd(.14,.32),1,Math.max(h+.15,alt(s,x,z))+rnd(-.15,.3));return}const h=A.h(x,z);if(h<.04||choca(x,z,.1))return;const k=formaH(s),z0=clamp(s.z,.85,1.5),l=/salto|surco/.test(k)?0:.17*z0*(j%2?1:-1);sella(k,x+Math.sin(a)*l,z+Math.cos(a)*l,a+(k=='surco'?.4*(j%2?1:-1):0),(k=='surco'?.55:.36)*z0,1)}
const comeR=s=>{const l=Object.entries(s.eats||{}).sort((a,b)=>b[1]-a[1]).map(e=>e[0]).filter(k=>UI.S.seen.includes(k)).slice(0,2).map(k=>low(SPBY[k]));return l.length?l.join(' y '):s.food||''};
const tam=s=>{const l=UI.W.sp.filter(x=>x.t!='p').map(x=>x.z).sort((a,b)=>a-b),q=l.filter(z=>z<s.z).length/l.length;return q<.35?'pequeños':q<.75?'medianos':'grandes'};
const texto=(s,n)=>n==0?PISTA[agua(s)?'burbuja':formaH(s)]:n==1?`Es de los animales ${tam(s)} de este mundo. ${s.noct?'Pasó de noche, cuando nadie mira.':SOLO.has(s.id)?'Iba solo, sin nadie de los suyos.':s.rare?'No es de por aquí: está de paso.':'No hace mucho que pasó.'}`:comeR(s)?`Restos de comida. En su menú: ${comeR(s)}.`:'Ha descansado aquí un rato y ha seguido adelante.';
function camina(){if(!R||R.fase!='pista')return;sfx.tap();$('msg').hidden=true;if(UI.sel)UI.pick(null);const de=R.p[R.n],a=R.n<2?R.p[R.n+1]:R.g&&!R.g.dead?[R.g.x,R.g.z]:R.m;R.txt=texto(R.s,R.n);(R.notas??=[]).push(R.txt);R.fase='anda';const d=Math.hypot(a[0]-de[0],a[1]-de[1]),k=pickOf([-1,1])*Math.min(1.1,d*.16);R.via={de,a,d,k,u:0,j:0,pasos:Math.max(5,Math.min(34,Math.round(d/(agua(R.s)?.3:.4)))),dur:clamp(d*.42,1.6,3.8)};G.focus=null;mueve(de[0],de[1]);view.td=.4;pinta()}
function quiz(){const s=R.s,S=UI.S;R.fase='quiz';if(!S.seen.includes(s.id)){return revela(null)}
  const igual=x=>formaH(x)==formaH(s)&&comeR(x)==comeR(s),l=UI.W.sp.filter(x=>x!=s&&x.t!='p'&&x.k!='in'&&S.seen.includes(x.id)&&!igual(x)),pr=l.filter(x=>agua(x)==agua(s)&&x.zone!='air'),o=[];for(const L of[pr.filter(x=>x.k==s.k),pr,l])for(let i=0;i<12&&o.length<2;i++){const x=pickOf(L);if(x&&!o.includes(x)&&(o.length||L!=l||l.length<3))o.push(x)}
  if(!o.length)return revela(s);o.splice(Math.floor(Math.random()*(o.length+1)),0,s);R.op=o;pinta()}
function revela(x){const s=R.s,S=UI.S,a=A0(),bien=x===s,nueva=!S.seen.includes(s.id);let g=R.g;if(!nueva&&(!g||g.dead))g=G.agents.find(o=>o.s==s&&!o.dead&&!o.vis&&!o.mom);
  if(nueva){S.vis=s.id;S.visN=5;G.sync();g=G.agents.find(o=>o.vis);if(g){const p=okAt(s,R.m[0],R.m[1])?R.m:[g.x,g.z];g.x=p[0];g.z=p[1];g.y=hOf(s,g)}}
  if(!g){fin();return}g.sale=60;g.hide=g.sl=0;if(!g.up)to(g,'quieto',7);g.poof=1;puff(g.x,g.y+.3*s.z,g.z,'#ffe9a8',10);emo(nueva?'?':'h',g);
  const en=nueva?6:bien?10:4;S.en=Math.min(150,S.en+en);S.ras={d:S.day,n:hoy(S)+1};if(!a.ras||typeof a.ras!='object')a.ras={n:0,ok:0};a.ras.n=(+a.ras.n||0)+1;if(bien||nueva)a.ras.ok=(+a.ras.ok||0)+1;
  Object.assign(R,{fase:'fin',g,bien,nueva,en,t:40});nueva?sfx.rare():bien?sfx.win():sfx.neu();G.mira(g);view.td=clamp(.1+.08*s.z,.16,.34);view.tel=Math.max(view.tel,.6);UI.ui();save();pinta()}
function fin(){R=null;espera=110;P.hidden=true;B.hidden=true;borraH(true)}
function pinta(){if(!R)return;const n=(R.notas||[]).length,s=R.s;let h=`<p class="nk">Rastro, pista ${Math.min(3,n)} de 3</p>`;
  if(R.fase=='quiz')h=`<p class="nk">Fin del rastro</p><h3>¿Quién se esconde aquí?</h3><ul class="rnt">${R.notas.map(t=>`<li>${t}</li>`).join('')}</ul><div class="rop">${R.op.map((x,i)=>`<button data-o="${i}"><span class="fig ${x.k}" data-pic="${x.id}">${img(x.id)}</span><b>${x.n}</b></button>`).join('')}</div>`;
  else if(R.fase=='fin')h=R.nueva?`<p class="nk">Fin del rastro</p><h3>¡Una visita rara!</h3><p>Has dado con alguien que no conocías. Tócalo o hazle una foto antes de que se marche.</p>`:`<p class="nk">${R.bien?'¡Buen olfato!':'¡Casi!'}</p><h3>${s.n}</h3><p>${s.noct?'Se queda despierto un ratito':'Se queda un ratito cerca'}. Aprovecha para hacerle una foto o tócalo para ponerle nombre.</p>`;
  else h+=`<p class="rt">${R.txt||''}</p>`;
  h+=R.fase=='quiz'?'':`<div class="na">${R.fase=='fin'?'<button class="nb" data-a="foto">Hacerle una foto</button><small>+'+R.en+' de energía</small>':`<button class="nb" data-a="sigue"${R.fase=='anda'?' disabled':''}>${R.fase=='anda'?'Siguiendo…':'Seguir el rastro'}</button>`}</div>`;
  P.innerHTML=h+'<button class="nx" aria-label="Dejar el rastro"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>';
  P.querySelector('.nx').onclick=()=>{sfx.tap();fin()};P.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(R&&R.fase=='quiz')revela(R.op[b.dataset.o])});const k=P.querySelector('[data-a]');if(k)k.onclick=()=>{if(k.dataset.a=='sigue')camina();else{sfx.tap();const g=R.g;fin();UI.hacia=vivoR(g)?g:null;UI.camera()}};
  if(R.fase=='quiz')UI.pics(R.op.map(x=>x.id),1)}
const vivoR=g=>g&&!g.dead&&G.agents.includes(g);
B.onclick=()=>{if(R&&R.fase=='fin'){const g=R.g;sfx.tap();if(!vivoR(g))return;if(g.vis){fin();UI.found(g.s)}else UI.pick(g.s.id,g)}else camina()};
const tick=UI.tick;UI.tick=dt=>{tick&&tick(dt);if(mun!==A){mun=A;R=null;espera=35;P.hidden=B.hidden=true;return}
  const S=UI.S;if(!S||!UI.W)return;const cubre=!!G.photo||!!document.querySelector('dialog[open]');
  if(!R){if(!cubre&&UI.spd&&!UI.momento?.M&&A0().tut?.fin&&hoy(S)<MAX&&(espera-=dt)<0){espera=nace()?0:40}return}
  if(R.fase=='anda'&&!cubre){const v=R.via;v.u=Math.min(1,v.u+dt/v.dur);const at=u=>{const c=Math.sin(u*Math.PI)*v.k,q=Math.atan2(v.a[1]-v.de[1],v.a[0]-v.de[0]);return[lerp(v.de[0],v.a[0],u)-Math.sin(q)*c,lerp(v.de[1],v.a[1],u)+Math.cos(q)*c]};while(v.j<v.pasos&&v.j/v.pasos<=v.u){const u=v.j/v.pasos,p=at(u),n=at(u+.02);uno(p[0],p[1],Math.atan2(-(n[1]-p[1]),n[0]-p[0]),v.j);v.j++}const p=at(v.u);mueve(p[0],p[1]);if(v.u>=1){if(R.n<2){R.n++;R.fase='pista';pinta()}else quiz()}}
  if(!R)return;if(R.fase=='fin'){if((R.t-=dt)<0)return fin();if(R.t>26&&!R.g.up&&!R.g.dead&&R.g.st!='quieto')to(R.g,'quieto',4)}
  P.hidden=cubre||!!UI.sel||document.body.classList.contains('contut')&&!$('nov').hidden||!(R.txt||R.fase=='quiz'||R.fase=='fin');
  const ya=R.fase=='fin',ver=(R.fase=='pista'||ya&&vivoR(R.g)&&!UI.sel)&&!cubre;B.classList.toggle('ya',ya);B.hidden=!ver;if(ver){const p=R.p[R.n];if(ya)v3.set(R.g.x,R.g.y+1.15*R.s.z+.5,R.g.z);else v3.set(p[0],alt(R.s,p[0],p[1])+.35,p[1]);v3.project(cam);const w=innerWidth,h=innerHeight,m=w<=760,x=clamp((v3.x+1)/2*w,m?96:110,w-36),y=clamp((1-v3.y)/2*h,m?160:110,h-(P.hidden?110:P.offsetHeight+130));B.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;B.setAttribute('aria-label',ya?'Ver la ficha de '+R.s.n:R.txt?'Seguir el rastro':'Huellas frescas: seguir el rastro')}};
UI.rastro={nace:()=>{fin();return nace()},get R(){return R},camina,fin};
})();
