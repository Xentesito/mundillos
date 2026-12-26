// Animales con nombre. Se guardan en cada mundo, en S.nom: [{id, k: especie, n: nombre, d: día en que nació,
// m: su madre (0 nadie, 1 sin nombre, o el id de la que lo tiene), c: crías sin nombre, f: mejor amigo (igual que m)}]
// Un animal con nombre nunca se pierde: si su especie mengua se va de viaje y vuelve cuando hay sitio.
{
const{$,low,sfx,say,save}=UI,TOPE=40,IDEAS='Lola Tango Miga Canela Bruno Nube Pipa Simba Coco Luna Trufa Otto Kiwi Mora Bimba Gala Zumo Nilo Olivia Pancho Runa Tito Vera Yuca Copito Frida Goliat India Jengibre Lima Mango Nuez Orión Perla Romeo Salsa Turrón Uma Violeta Churro'.split(' ');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pulcro=t=>[...String(t??'').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} '.\-]/gu,'').replace(/\s+/g,' ').trim()].slice(0,14).join('').trim();
const vivo=g=>g&&!g.dead&&G.agents.includes(g),de=e=>G.agents.find(g=>g.nm===e&&!g.dead),por=id=>UI.S.nom.find(e=>e.id===id);
function limpia(S,w){const ids=new Set,ent=v=>Number.isInteger(v)&&v>=0?v:0;S.nom=(Array.isArray(S.nom)?S.nom:[]).filter(e=>e&&typeof e=='object'&&Number.isInteger(e.id)&&e.id>1&&!ids.has(e.id)&&typeof e.k=='string'&&Object.hasOwn(SPBY,e.k)&&SPBY[e.k].w==w&&SPBY[e.k].t!='p'&&pulcro(e.n)&&ids.add(e.id)).slice(0,TOPE).map(e=>({id:e.id,k:e.k,n:pulcro(e.n),d:Number.isInteger(e.d)?e.d:1,m:ent(e.m),c:Math.min(9,ent(e.c)),f:ent(e.f)}))}
// Cada nombre busca su animal; después se rehacen los parentescos
function ata(S,w){if(S.lim!==1||!Array.isArray(S.nom)){limpia(S,w);Object.defineProperty(S,'lim',{value:1,enumerable:false,configurable:true})}
  const nuevos=[];for(const e of S.nom){if(de(e))continue;const l=G.agents.filter(g=>g.s.id==e.k&&!g.dead&&!g.vis&&!g.mom&&!g.nm&&!g.v);if(!l.length)continue;const cria=S.day-e.d<2,g=l.find(g=>!!g.baby==cria)||l[0];g.nm=e;g.nac=e.d;g.baby=cria&&g.s.t!='i'?Math.max(.15,1-(S.day-e.d)*.85):0;if(!g.baby)g.par=null;g.ma=g.bf=null;nuevos.push(g)}
  for(const g of nuevos){const e=g.nm,l=G.agents.filter(o=>o.s==g.s&&o!=g&&!o.dead&&!o.vis&&!o.mom);
    if(e.m>1){const q=por(e.m);g.ma=q&&de(q)||null}else if(e.m==1)g.ma=l.find(o=>!o.nm&&!o.baby&&o.ma!=g)||null;if(g.baby&&g.ma)g.par=g.ma;
    let n=e.c;for(const o of l)if(n>0&&!o.nm&&o!=g.ma&&(!o.ma||o.ma==g)){if(o.ma!=g){o.ma=g;if(o.baby)o.par=g}n--}
    if(e.f>1){const q=por(e.f);g.bf=q&&de(q)||null}else if(e.f==1)g.bf=l.find(o=>!o.nm&&o!=g.ma&&o.ma!=g)||null;if(g.bf&&!g.bf.bf)g.bf.bf=g}}
// Apunta cómo está la familia de cada uno
function apuntaNom(){const S=UI.S;if(!S||!Array.isArray(S.nom))return;const ref=(o,v)=>o&&!o.dead?o.nm?o.nm.id:1:v>1&&por(v)&&!de(por(v))?v:0;for(const e of S.nom){const g=de(e);if(!g)continue;e.m=ref(g.ma,e.m);e.f=ref(g.bf,e.f);e.c=G.agents.filter(o=>o.ma==g&&!o.dead&&!o.nm).length}}
const sync0=G.sync;G.sync=quick=>{const antes=quick?null:new Set(G.agents);sync0(quick);const S=UI.S,w=UI.W;if(!S||!w)return;ata(S,w.id);
  if(antes){const g=G.agents.find(g=>!antes.has(g)&&g.baby&&vivo(g.par)&&g.par.nm);if(g)setTimeout(()=>say(`${g.par.nm.n} tiene una cría nueva`,6),600)}apuntaNom()};
// El mejor amigo: el más cercano de los suyos que no sea su madre ni su cría
function amigo(g){if(vivo(g.bf))return g.bf;const l=G.agents.filter(o=>o.s==g.s&&o!=g&&!o.dead&&!o.vis&&!o.mom&&o!=g.ma&&o.ma!=g).sort((a,b)=>!!a.bf-!!b.bf||Math.hypot(a.x-g.x,a.z-g.z)-Math.hypot(b.x-g.x,b.z-g.z));g.bf=l[0]||null;if(g.bf&&!vivo(g.bf.bf))g.bf.bf=g;return g.bf}
// ---------- En la ficha ----------
let edita=0,texto='',idea='',visto=null,ult='';
const otra=()=>{const u=new Set((UI.S.nom||[]).map(e=>e.n)),l=IDEAS.filter(n=>!u.has(n)&&n!=idea);return idea=pickOf(l.length?l:IDEAS)};
const ahora=g=>g.hide>.5?'descansando a escondidas':(G.labelOf(g).replace(/^cría$/,''))||(g.st=='sigue'?'siguiendo a su madre':g.vel>.05?'de paseo':'mirando el paisaje');
const edad=g=>{const d=Math.max(0,UI.S.day-(g.nac??UI.S.day));return(g.baby>.02?'Cría, ':'')+(d?d+(d==1?' día':' días'):g.baby>.02?'nació hoy':'Nació hoy')};
UI.yo=()=>{const B=$('yo');if(!B)return;const s=SPBY[UI.sel],S=UI.S,g=vivo(G.uno)&&G.uno.s==s?G.uno:null;if(g!==visto){visto=g;edita=0;texto=''}
  if(s.t=='p'){B.hidden=true;return}
  if(!g){const l=(S.nom||[]).filter(e=>e.k==s.id);B.className='yo pla';B.hidden=!l.length&&!(S.p[s.id]>0);B.innerHTML=(l.length?`<div class="chs">${l.map(e=>`<button class="ch${de(e)?'':' via'}" data-e="${e.id}">${esc(e.n)}</button>`).join('')}</div>`:'')+(S.p[s.id]>0&&!l.length?'<p>Toca uno en el mundo para conocerlo y ponerle nombre.</p>':'');B.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>UI.conoce(+b.dataset.e));return}
  B.hidden=false;B.className='yo';const rel=[],ch=(o,t)=>{rel.push(o);return`<button class="ch${o.nm?'':' sin'}" data-r="${rel.length-1}">${o.nm?esc(o.nm.n):t}</button>`};
  const ma=vivo(g.ma)?g.ma:null,cr=G.agents.filter(o=>o.ma==g&&!o.dead),he=ma?G.agents.filter(o=>o!=g&&o.ma==ma&&!o.dead):[],af=amigo(g),fam=[ma&&ch(ma,'su madre')+(ma.nm?'<small>su madre</small>':''),...cr.slice(0,4).map(o=>ch(o,'su cría')+(o.nm?'<small>su cría</small>':'')),...he.slice(0,2).map(o=>ch(o,'de la misma madre')+(o.nm?'<small>de la misma madre</small>':''))].filter(Boolean);
  B.innerHTML=(edita?`<form><label for="ynom">¿Qué nombre le pones?</label><input id="ynom" maxlength="14" autocomplete="off" enterkeyhint="done" placeholder="${esc(idea||otra())}" value="${esc(texto)}"><div class="yb"><button type="button" class="yaz">Al azar</button><button class="yok">Guardar</button></div></form>`
   :`<div class="yh"><h3>${g.nm?esc(g.nm.n):'¿Cómo se llama?'}</h3><button class="yed">${g.nm?'Cambiar':'Ponerle nombre'}</button></div>`)
   +`<dl><dt>Ahora</dt><dd id="yah">${ult=ahora(g)}</dd><dt>Edad</dt><dd>${edad(g)}</dd><dt>Familia</dt><dd class="rs">${fam.length?fam.join(''):'sin parientes aquí'}</dd><dt>Mejor amigo</dt><dd class="rs">${af?ch(af,'uno sin nombre'):'aún no tiene'}</dd></dl>`;
  B.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const o=rel[b.dataset.r];if(vivo(o)){sfx.tap();UI.pick(o.s.id,o);G.mira(o)}});
  if(edita){const f=B.querySelector('form'),i=$('ynom');i.oninput=()=>texto=i.value;i.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape'){edita=0;UI.yo()}};B.querySelector('.yaz').onclick=()=>{sfx.tap();i.value=texto=otra()};f.onsubmit=e=>{e.preventDefault();bautiza(g,i.value||i.placeholder)};i.focus({preventScroll:true})}
  else B.querySelector('.yed').onclick=()=>{sfx.tap();edita=1;texto=g.nm?g.nm.n:'';otra();UI.yo()}};
function bautiza(g,t){const S=UI.S,n=pulcro(t);if(!vivo(g)){UI.yo();return}if(!n){say('Ese nombre necesita alguna letra');return}
  if(g.nm)g.nm.n=n;else{if(S.nom.length>=TOPE){say(`En este mundo caben ${TOPE} nombres`);return}const e={id:S.nom.reduce((a,e)=>Math.max(a,e.id),9)+1,k:g.s.id,n,d:g.nac??S.day,m:0,c:0,f:0};S.nom.push(e);g.nm=e;emo('h',g);emo('h',g)}
  amigo(g);apuntaNom();edita=0;texto='';idea='';sfx.neu();save();UI.yo();say(`Te presento a ${n}`,4)}
UI.conoce=id=>{const e=por(id);if(!e)return;sfx.tap();const g=de(e);if(!g){say(`${e.n} está de viaje. Volverá cuando haya más de su especie`,6);return}UI.pick(e.k,g);G.mira(g)};
UI.nombrados=w=>{const S=UI.A.w[w];if(!S||!Array.isArray(S.nom))return'';if(S!==UI.S)limpia(S,w);if(!S.nom.length)return'';const aq=w==UI.W.id;return`<section class="cnom"><h3>Con nombre<small>${S.nom.length}</small></h3><div class="chs">${S.nom.map(e=>`<${aq?'button':'span'} class="ch gr"${aq?` data-nom="${e.id}"`:''}><b>${esc(e.n)}</b><small>${low(SPBY[e.k])}</small></${aq?'button':'span'}>`).join('')}</div></section>`};
// ---------- Etiquetas sobre los animales con nombre ----------
const T=document.createElement('div');T.id='tags';T.setAttribute('aria-hidden','true');$('c').after(T);const et=Array.from({length:8},()=>{const e=document.createElement('span');e.hidden=true;T.append(e);return e}),pv=new THREE.Vector3;
let reloj=0;const tick0=UI.tick;UI.tick=dt=>{tick0&&tick0(dt);let n=0;
  if(!G.photo&&UI.S&&UI.S.nom&&UI.S.nom.length)for(const g of G.agents){if(n>7)break;if(!g.nm||g.dead||g.hide>.5||G.uno!=g&&view.d>.6)continue;pv.set(g.x,g.y+headY(g)+.12,g.z).project(cam);if(Math.abs(pv.x)>1||Math.abs(pv.y)>1)continue;const e=et[n++];if(e.textContent!=g.nm.n)e.textContent=g.nm.n;e.hidden=false;e.style.transform=`translate(${((pv.x+1)/2*innerWidth).toFixed(1)}px,${((1-pv.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-100%)`}
  for(;n<8;n++)if(!et[n].hidden)et[n].hidden=true;
  if((reloj-=dt)>0)return;reloj=.5;if(G.uno&&!vivo(G.uno)){G.uno=null;UI.yo()}const y=$('yah');if(y&&G.uno){const a=ahora(G.uno);if(a!=ult)y.textContent=ult=a}};
G.onagua=(l,g)=>{const S=UI.S;if(S.agu||UI.A.tut&&!UI.A.tut.fin&&UI.W.id=='med')return;S.agu=1;UI.aviso('agu',{k:l.slice(0,2),g})};
}
