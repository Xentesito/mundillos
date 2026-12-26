// Avisos con dibujo: especies nuevas, visitas, variantes, vecinos que se ayudan y mundos que se abren
{
const{$,img,low,sfx,COL}=UI,D=document.createElement('section');D.id='nov';D.hidden=true;D.setAttribute('role','status');document.body.append(D);
const X='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',MI='<svg class="gem" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500c1 6 4.500 9.500 10.500 10.500C16.500 13 13 16.500 12 22.500 11 16.500 7.500 13 1.500 12 7.500 11 11 7.500 12 1.500z" fill="currentColor"/></svg>';
let cola=[],ya=null,t=0,fuera=0;
const tipo=s=>KINDS.find(k=>k[0]==s.k)[1],come=s=>{if(s.t=='p')return'';const l=Object.keys(s.eats||{}).filter(k=>UI.S.seen.includes(k)).map(k=>low(SPBY[k]));return l.length?`Come ${l.slice(0,3).join(', ').replace(/, ([^,]*)$/,' y $1')}. `:''};
const HAZ={
 new:k=>{const s=SPBY[k];return{k:[k],c:s.k,kk:'¡Especie nueva!',n:s.n,sci:s.sci,p:`${come(s)}${s.f}`,e:'+6 de energía',b:'Ver su ficha',f:()=>UI.pick(k)}},
 vis:k=>{const s=SPBY[k];return{k:[k],c:s.k,som:1,kk:'Visita rara',n:'¿Quién anda ahí?',p:`Algo brilla por ${UI.W.n}. Tiene esta silueta. Tócalo o hazle una foto antes de que se marche.`,b:'Llévame allí',f:()=>{const g=G.agents.find(a=>a.vis);if(g)G.mira(g)},d:26}},
 hal:k=>{const s=SPBY[k];return{k:[k],c:s.k,kk:'¡Visita rara encontrada!',n:s.n,sci:s.sci,p:s.f,e:'+15 de energía',b:'Ver su ficha',f:()=>UI.pick(k),oro:1}},
 var:k=>{const s=SPBY[k];return{k:[k],c:s.k,kk:'Una entre mil',n:`${s.n}, pero distinto`,p:'Ha nacido un ejemplar rarísimo. No se queda para siempre: búscalo y hazle una foto para descubrir quién es.',b:'Llévame allí',f:()=>{const g=G.agents.find(a=>a.v&&!a.dead);if(g)G.mira(g)},d:26,oro:1}},
 laz:i=>{const l=LAZOS[i];return{k:[l[1],l[2]],c:SPBY[l[1]].k,kk:'Buenos vecinos',n:`${SPBY[l[1]].n} y ${low(SPBY[l[2]])}`,p:l[3]+' Mientras vivan juntos, los dos crecen mejor.',e:'+4 de energía',b:'Entendido',f:()=>{}}},
 agu:v=>({k:v.k,c:SPBY[v.k[0]].k,kk:'Al atardecer',n:'Hora de beber',p:'Los animales bajan por turnos a la orilla, y los demás esperan detrás. Si hay cocodrilo, ojo con el susto.',b:'Llévame allí',f:()=>{if(!v.g.dead)G.mira(v.g)},d:16}),
 open:id=>{const w=WBY[id];return{w:id,kk:w.pas?'¡Viaje al pasado!':'¡Mundo nuevo!',n:w.n,p:(UI.LUG[id]||[])[3]||w.tag,b:w.pas?'Verlo en la línea del tiempo':'Verlo en el mapa',f:()=>UI.modal('map',UI.mapa),oro:1,d:30}}};
UI.HAZ=HAZ;
function cierra(sig=1){D.hidden=true;ya=null;if(sig)setTimeout(saca,250)}
function saca(){if(ya||!cola.length||!UI.W)return;if(G.photo||document.querySelector('dialog[open]')||UI.rastro?.R?.txt)return;const q=cola.shift();if(q.m!=UI.W.id||q.t=='vis'&&UI.S.vis!=q.v||q.t=='var'&&UI.S.vr?.id!=q.v||q.t=='mom'&&UI.momento.M?.k!=q.v.k)return saca();ya=q;const o=HAZ[q.t](q.v),mas=cola.filter(x=>x.m==UI.W.id).length;t=(o.d||13)*(mas>2?.6:1);
 D.className=(o.oro?'oro ':'')+(o.w?'mun':'');D.innerHTML=`<div class="nf">${o.w?`<img class="nm" src="img/mundo-${o.w}.webp" alt="">`:o.k.map(k=>`<span class="fig ${SPBY[k].k}${o.som?' no':''}">${img(k)}</span>`).join('')}</div><div class="nt"><p class="nk">${o.oro||o.som?MI:''}${o.kk}</p><h3>${o.n}</h3>${o.sci?`<i>${o.sci}</i>`:''}<p>${o.p}</p><div class="na"><button class="nb">${o.b}</button>${mas?`<button class="ns">Siguiente (${mas})</button>`:''}${o.e?`<small>${o.e}</small>`:''}</div></div><button class="nx" aria-label="Cerrar aviso">${X}</button>`;
 D.hidden=false;const p=s=>D.querySelector(s);p('.nx').onclick=()=>{sfx.tap();if(mas>1)cola=cola.filter(x=>x.m!=UI.W.id);cierra()};p('.nb').onclick=()=>{sfx.tap();cierra(0);o.f();setTimeout(saca,900)};if(mas)p('.ns').onclick=()=>{sfx.tap();cierra(0);saca()}}
UI.aviso=(tp,v)=>{if(cola.length<12)cola.push({t:tp,v,m:UI.W.id});$('msg').hidden=true;saca()};
D.onpointerenter=()=>fuera=1;D.onpointerleave=()=>fuera=0;
const a0=UI.tick;UI.tick=dt=>{a0&&a0(dt);if(ya&&(ya.m!=UI.W.id||G.photo))return cierra();if(ya&&!fuera&&!document.querySelector('dialog[open]')&&(t-=dt)<0)cierra();else if(!ya&&cola.length)saca()};
}
