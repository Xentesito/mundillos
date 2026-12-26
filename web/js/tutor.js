// Whity, el zorro ártico que enseña a jugar. A.tut: {i: lección, fin: ya terminó, v: avisos que ya ha explicado}
{
const{$,img,sfx,say,save}=UI,D=document.createElement('section'),RG=document.createElement('div');D.id='tut';D.hidden=true;D.setAttribute('aria-live','polite');D.setAttribute('aria-label','Whity, tu guía');RG.id='guia';RG.hidden=true;document.body.append(RG,D);
const A=()=>UI.A,S=()=>UI.S,T=()=>UI.A.tut,low=UI.low,dedo=matchMedia('(pointer:coarse)').matches,plural=(n,s)=>`${n} de ${low(s)}`;
const fotos=()=>Object.keys(S().pho).filter(k=>SPBY[k]&&SPBY[k].t!='p').length,alive=k=>S().p[k]>0,seen=k=>S().seen.includes(k),win=()=>document.querySelector('dialog[open]');
let base={},note=null,tip=null,tipT=0,shown='',opened={},mini=false;
// si: cuándo tiene sentido la lección. ok: cuándo está aprendida. at: qué señala. b: texto del botón para pasar.
const LEC=[
{id:'mira',go(){UI.speed(0);base.z=G.vista()},t:()=>`Este mundo es tuyo. <b>Arrástralo para girarlo</b> y ${dedo?'junta o separa dos dedos':'usa la rueda del ratón'} para acercarte.`,ok:()=>{const a=G.vista(),b=base.z;return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])>.3||Math.abs(a[2]-b[2])>.15},b:'Siguiente',espera:7},
{id:'energia',at:'.en',t:()=>'Este rayo es tu <b>energía</b>. Soltar seres vivos la gasta y luego se recupera sola. Cuantas más especies vivan aquí, más ganas.',b:'Entendido'},
{id:'planta',at:'#s-hierba',t:()=>'Todo empieza por las plantas. <b>Toca el lastón</b>, la hierba que da de comer a medio monte.',ok:()=>UI.sel=='hierba'},
{id:'soltar',at:'#add',go(){base.h=S().p.hierba;gas('hierba')},t:()=>`Esta es su ficha: quién se la come y cuánto sitio le queda. <b>Suelta ${SPBY.hierba.g} más</b>.`,ok:()=>S().p.hierba>base.h+2,vuelve:()=>UI.sel!='hierba'&&'planta'},
{id:'gris',si:()=>!seen('conejo'),at:'#s-conejo',t:()=>'¡Mira cómo brota! Ahora busca las siluetas: son especies que aún no conoces. <b>Toca esta</b>.',ok:()=>UI.sel=='conejo'},
{id:'tiempo',si:()=>!seen('conejo'),at:'#v1',t:()=>`Cada especie espera algo. Esta vendrá cuando llegues a <b>${SPBY.conejo.req.hierba} de lastón</b>, y la hierba crece sola con los días. <b>Pon el tiempo en marcha</b>.`,ok:()=>UI.spd>0},
{id:'llega',si:()=>!seen('conejo'),at:()=>S().en>=4&&S().p.hierba<SPBY.conejo.req.hierba?UI.sel=='hierba'?'#add':'#s-hierba':'',t:()=>`Tienes <b>${Math.round(S().p.hierba)} de ${SPBY.conejo.req.hierba}</b> de lastón. ${S().en>=coste(SPBY.hierba,S().p.hierba)?'Puedes soltar más, o esperar':'Espera'} a que crezca mientras miras cómo vive el mundo.`,ok:()=>seen('conejo')},
{id:'conejo',at:()=>UI.sel=='conejo'?'#add':'#s-conejo',go(){gas('conejo')},t:()=>UI.sel=='conejo'?'Come hierba, y la barra de su ficha dice si hay de sobra. <b>Suelta los conejos</b>.':'¡Alguien ha olido la hierba! <b>Toca el conejo</b>, que ya puede venir a vivir aquí.',ok:()=>S().p.conejo>=2},
{id:'cadena',t:()=>'Acabas de empezar una <b>cadena</b>: la hierba alimenta al conejo y, más adelante, el conejo alimentará al zorro. Si hay demasiados conejos se acaba la hierba y pasan hambre. Entonces su ficha se marca en rojo.',b:'Entendido'},
{id:'camara',at:'#bcam',go(){base.f=fotos();A().hint=1},t:()=>'Ahora, lo que más me gusta. <b>Entra con la cámara</b>: el día se para y puedes pasear entre ellos.',ok:()=>!!G.photo},
{id:'foto',at:'#shut',cam:1,go(){base.f=fotos();base.n=S().pho&&Object.values(S().pho).reduce((a,p)=>a+p.k,0)},t:()=>`${dedo?'Muévete con la palanca y arrastra para mirar.':'Muévete con W, A, S y D, y arrastra para mirar.'} Cuando tengas <b>un animal</b> en el centro, <b>haz la foto</b>.`,ok:()=>fotos()>base.f||fotos()>=6&&Object.values(S().pho).reduce((a,p)=>a+p.k,0)>base.n,vuelve:()=>!G.photo&&'camara'},
{id:'sal',at:'#cexit',cam:1,t:()=>'¡Qué bien ha quedado! Cada especie nueva que fotografías te da energía. Haz todas las que quieras y luego <b>sal</b>.',ok:()=>!G.photo},
{id:'coleccion',at:'#bcol',go(){opened={}},t:()=>'Las especies que descubres se guardan en la <b>Colección</b>, y tus mejores fotos en el <b>Álbum</b>. Échale un vistazo.',ok:()=>opened.col||opened.alb,b:'Luego la miro'},
{id:'noche',t:()=>'Un secreto: los animales con una <b>luna</b> en su ficha solo salen de noche. A mí me encanta trasnochar con ellos, pero vengo del Ártico y con tanto pelo prefiero mirarlos desde la sombra.',b:'Los buscaré'},
{id:'retos',at:'#goal',go(){opened={}},t:()=>`Hay muchos mundos más repartidos por el <b>mapa</b>. Para llegar al siguiente tienes que cumplir <b>cuatro retos</b>. Los primeros llegan pronto; luego cada mundo da para más días. Míralos aquí.`,ok:()=>opened.map},
{id:'suelta',go(){if(UI.spd==0)UI.speed(1)},t:()=>'Eso es todo lo que hay que saber. Me quedo por aquí para darte consejos hasta que lo consigas.',b:'¡Vamos!'},
{id:'libre'}];
const IX=Object.fromEntries(LEC.map((l,i)=>[l.id,i]));
// que nadie se quede atascado por falta de energía en plena lección
function gas(k){const s=SPBY[k],c=coste(s,S().p[k]);if(S().en<c){S().en=c+4;UI.ui()}}

// ---------- Consejos ----------
const comida=s=>{const l=Object.entries(s.eats||{}).filter(([k])=>seen(k)).sort((a,b)=>b[1]-a[1]||S().p[a[0]]-S().p[b[0]]);return l.length?SPBY[l[0][0]]:null},basta=s=>s.t=='p'||foodOf(s,S().p)>s.need*s.g*1.15;
function camino(k,fin,n=0){const s=SPBY[k];if(n>6||seen(k))return null;const q=Object.entries(s.req||s.cond||{});for(const[r,v]of q){if((S().mx[r]||0)>=v)continue;if(!seen(r))return camino(r,fin,n+1);const have=Math.round(S().p[r]);return{t:n?`Antes de descubrir <b>${low(fin)}</b> falta otra especie, que vendrá cuando haya <b>${v} de ${low(SPBY[r])}</b>. Ahora hay ${have}.`:`<b>${fin.n}</b> vendrá cuando haya <b>${v} de ${low(SPBY[r])}</b>. Ahora hay ${have}.`,go:r}}return s.noct?{t:`Todo listo para que venga <b>${low(s)}</b>. Aparecerá cuando caiga la noche.`}:{t:`<b>${s.n}</b> está a punto de llegar.`}}
function consejo(){const W=UI.W,s=S(),g=W.goals,nx=WORLDS[WORLDS.indexOf(W)+1],vivos=aliveOf(W,s);
 if(passed(W,s))return nx&&!A().w[nx.id]?{t:`¡Lo has conseguido! Has cumplido todos los retos y se ha abierto un mundo nuevo: <b>${nx.n}</b>. Toca aquí para viajar.`,at:'#goal',k:'fin'}:{t:`${nx?'':'Has terminado el Viaje al pasado, y puedes volver a cualquier época cuando quieras. '}Este mundo ya está en marcha. Si consigues que convivan sus ${W.sp.length} especies tres días, lo habrás completado del todo.`};
 for(const x of W.sp)if(x.t!='p'&&alive(x.id)&&s.q[x.id]<.75){const f=comida(x);if(f)return{t:`<b>${x.n}</b> pasa hambre. ${f.t=='p'||basta(f)?`Suelta más ${low(f)}`:`Haz sitio para más ${low(f)}`}, o retira algún ejemplar.`,go:f.id}}
 const ft=fotos();if(ft<Math.min(g.fot,s.day*2)&&W.sp.some(x=>x.t!='p'&&alive(x.id)&&!s.pho[x.id]))return{t:`Llevas <b>${ft} de ${g.fot}</b> animales fotografiados. Entra con la cámara, que cada uno nuevo te da energía.`,at:'#bcam'};
 const listo=W.sp.filter(x=>seen(x.id)&&!alive(x.id)&&basta(x)).sort((a,b)=>(g.pred.includes(b.id)-g.pred.includes(a.id))||a.cost-b.cost)[0];
 if(listo)return s.en>=listo.cost?{t:`<b>${listo.n}</b> ya puede vivir aquí${listo.t=='p'?'':', y tiene comida de sobra'}. ¿Le abres la puerta?`,go:listo.id}:{t:`Espera un poco: <b>${low(listo)}</b> cuesta ${listo.cost} de energía y tienes ${Math.floor(s.en)}.`};
 for(const k of g.pred)if(seen(k)&&!alive(k)){const f=comida(SPBY[k]);if(f)return{t:`<b>${SPBY[k].n}</b> ya quiere venir, pero no tendría bastante que comer. Consigue más ${low(f)}.`,go:f.id}}
 for(const k of g.pred)if(!seen(k)){const c=camino(k,SPBY[k]);if(c)return c}
 if(s.seen.length<g.seen){const l=W.sp.filter(x=>!seen(x.id)&&!x.rare).map(x=>[Object.entries(x.req||{}).reduce((a,[k,v])=>Math.min(a,(s.mx[k]||0)/v),1),x]).sort((a,b)=>b[0]-a[0])[0];const c=l&&camino(l[1].id,l[1]);if(c)return{...c,t:c.t.replace(l[1].n,'Otra especie').replace(low(l[1]),'más especies')}}
 if(ft<g.fot)return{t:`Te faltan <b>${g.fot-ft}</b> animales por fotografiar.`,at:'#bcam'};
 if(vivos<g.alive){const c=W.sp.find(x=>seen(x.id)&&!alive(x.id)),f=c&&comida(c);return f?{t:`Viven aquí <b>${vivos} de ${g.alive}</b> especies. Con más ${low(f)} podría volver ${low(c)}.`,go:f.id}:{t:`Viven aquí <b>${vivos} de ${g.alive}</b> especies.`}}
 if((s.bue||0)<g.dias)return{t:`Vas muy bien. Que no falte nadie mientras pasan los días: llevas <b>${Math.min(s.bue||0,g.dias)} de ${g.dias}</b>.`};
 if((s.mom||0)<g.mom)return{t:'Falta vivir un <b>momento especial</b>. Cuando pase algo, verás un aviso: llegan sin avisar, así que no te despistes.'};
 return{t:`¡Casi! Queda superar una <b>temporada difícil</b> sin que desaparezca nadie: <b>${Math.min(s.sup||0,g.sup)} de ${g.sup}</b>.`}}

// ---------- La primera vez que ocurre algo ----------
const AVISO={ev:()=>['Eso es el <b>tiempo loco</b>: durante un par de días algunas plantas crecerán peor o mejor. No hace falta hacer nada, solo tenerlo en cuenta.'],vis:()=>['¡Una <b>visita rara</b>! No se queda mucho rato. Busca el brillo y tócalo, o hazle una foto, y será tuya para siempre.'],ext:e=>[`Vaya, no queda nadie de <b>${low(SPBY[e[1]])}</b>. No pasa nada: sigue descubierta y puedes volver a soltarla cuando haya comida.`],gone:()=>['La visita se ha ido, pero volverá otro día si le sigue gustando esto.'],est:()=>['Cambia la <b>estación</b>. Trae otro tiempo y otros colores, y las plantas crecen un poco más o un poco menos. No tienes que hacer nada.'],laz:()=>['Algunas especies son <b>buenas vecinas</b>: cuando viven juntas, las dos crecen mejor. Lo verás en su ficha.'],var:()=>['¡Ha nacido un ejemplar <b>rarísimo</b>! Pasa una vez de cada mil. Corre a fotografiarlo antes de que se marche.']};
const activo=()=>{const t=T();return t&&!t.fin&&t.i>=0&&UI.W&&(UI.W.id=='med'||t.i>=IX.libre)},libre=()=>T()&&(T().fin?A().cons:T().i>=IX.libre);
UI.on=out=>{if(!activo())return;const v=T().v??={};for(const e of out){if(AVISO[e[0]]&&!v[e[0]]){v[e[0]]=1;note={t:AVISO[e[0]](e)[0],b:'Entendido',w:UI.W.id};mini=false}if(e[0]=='open')mini=false}};
const abreT=UI.opened;UI.opened=id=>{abreT&&abreT(id);opened[id]=1};

// ---------- En pantalla ----------
function pinta(t,{b,go,paso,x='Saltar',onb,onx}={}){const key=t+b+go+paso;if(key==shown)return;const sin=k=>k.replace(/\d+/g,'').slice(0,28),nuevo=sin(shown)!=sin(key);shown=key;
 D.innerHTML=`<span class="pua">${img('whityc')}</span><div class="dice"><p>${t}</p><div class="ta">${paso!=null?`<span class="pasos" role="img" aria-label="Lección ${paso+1} de ${IX.libre}"><i style="width:${(paso+1)/IX.libre*100}%"></i></span>`:''}${go?`<button class="ver">Ver ${low(SPBY[go])}</button>`:''}${b?`<button class="ok">${b}</button>`:''}${x?`<button class="sal">${x}</button>`:''}</div></div>`;
 if(nuevo){D.classList.remove('nuevo');void D.offsetWidth;D.classList.add('nuevo')}
 const q=c=>D.querySelector(c);if(b)q('.ok').onclick=()=>{sfx.tap();onb()};if(go)q('.ver').onclick=()=>{sfx.tap();UI.pick(go)};if(x)q('.sal').onclick=()=>{sfx.tap();onx()}}
const pasa=i=>{const t=T();while(LEC[i].si&&!LEC[i].si())i++;t.i=i;LEC[i].go&&LEC[i].go();shown='';edad=0;save()};
let edad=0,ini=-1,ring=0;
function señala(sel){const e=sel&&!win()&&document.querySelector(sel);if(!e||!e.offsetWidth){RG.hidden=true;return}let r=e.getBoundingClientRect();
 if(sel.startsWith('#s-')){const H=$('shelf').getBoundingClientRect();if(!ring&&(r.left<H.left+8||r.right>H.right-8)){e.scrollIntoView({block:'nearest',inline:'center'});ring=30}if(ring)ring--}
 RG.hidden=false;Object.assign(RG.style,{left:r.left-7+'px',top:r.top-7+'px',width:r.width+14+'px',height:r.height+14+'px'});RG.classList.toggle('red',r.width>90&&e.id=='shut')}
function terminar(){const t=T();t.fin=1;note=null;D.hidden=RG.hidden=true;document.body.classList.remove('contut');save()}
function tick(dt){const t=T(),vis=(note||activo()||libre())&&!win()&&UI.W&&!document.querySelector('#pola:not([hidden])')&&$('load').className=='off';
 document.body.classList.toggle('contut',!!vis&&!mini);if(!vis){D.hidden=true;RG.hidden=true;return}
 D.hidden=false;D.classList.toggle('mini',mini&&!note);
 if(note&&note.w&&note.w!=UI.W.id){note=null;shown=''}
 if(note){pinta(note.t,{b:note.b,x:'',onb:()=>{note?.f&&note.f();note=null;shown=''},onx:()=>{note=null;shown=''}});señala(note.at);return}
 if(!t.fin&&t.i<IX.libre){const l=LEC[t.i];if(ini!=t.i){ini=t.i;edad=0;if(l.si&&!l.si()){pasa(t.i+1);return}l.go&&l.go()}edad+=dt;
  if(l.ok&&l.ok()){sfx.neu();pasa(t.i+1);ini=t.i;return}const v=l.vuelve&&l.vuelve();if(v){pasa(IX[v]);ini=t.i;return}
  if(!!G.photo!=!!l.cam&&l.id!='camara'){if(G.photo){D.hidden=true;RG.hidden=true;return}}
  let en=typeof l.at=='function'?l.at():l.at,tx=l.t();if(en&&en.startsWith('#s-')&&!UI.cajon){en='#bcaj';if(l.id!='llega')tx='Todos los seres vivos de este mundo están guardados aquí abajo. <b>Abre el cajón de especies</b>.'}
  pinta(tx,{b:l.b&&(!l.espera||edad>l.espera)?l.b:'',paso:t.i,x:'Saltar tutorial',onb:()=>{pasa(t.i+1);ini=t.i},onx:()=>{t.fin=1;save();note={t:'De acuerdo. Si alguna vez me necesitas, estoy en <b>Ajustes</b>.',b:'Gracias',f:terminar};shown=''}});
  señala(en);return}
 // fase libre: consejos
 if(G.photo){D.hidden=true;RG.hidden=true;return}
 if(!t.fin&&UI.W.id!='med'&&!t.viaje){t.viaje=1;const w=UI.W;S().en=Math.min(150,S().en+30);UI.ui();note={t:`¡Has llegado a <b>${w.n}</b>! Otro clima y otros animales, pero las reglas son las mismas. Te dejo 30 de energía de regalo. Desde aquí ya sabes volar en solitario.`,b:'Gracias, Whity',f:terminar};return}
 if((tipT-=dt)<=0){tipT=1.2;tip=consejo()}if(!tip)return;
 pinta(tip.t,{go:UI.sel==tip.go?'':tip.go,x:'Esconder',onx:()=>{mini=true;shown=''}});señala(mini?'':tip.at||(tip.go&&UI.sel==tip.go&&S().en>=coste(SPBY[tip.go],S().p[tip.go])?'#add':''))}
D.addEventListener('click',()=>{if(mini){mini=false;shown=''}},true);
const antes=UI.tick;UI.tick=dt=>{antes&&antes(dt);tick(dt)};
// Presentación, la primera vez que se abre el juego
UI.intro=sigue=>{let elige=null;$('ho').innerHTML=`<img class="logo" src="img/logo.webp" alt="Mundillos" width="1000" height="344"><div class="hpua"><span>${img('whity1')}</span><p><b id="hoh">¡Hola! Soy Whity.</b> Soy un zorro ártico y llevo un diario de todo lo que veo. Vas a cuidar un mundo de plastilina: plantas, bichos y animales que comen, juegan y crían a su aire. ¿Te enseño cómo va?</p></div><button class="go" id="hsi">Enséñame a jugar</button><button class="go flojo" id="hno">Prefiero descubrirlo por mi cuenta</button>`;
 const fin=v=>{elige=v;$('hola').close()};$('hsi').onclick=()=>fin(1);$('hno').onclick=()=>fin(0);
 $('hola').addEventListener('close',()=>{const t=T();if(elige===0)t.fin=1;else t.i=0;ini=-1;save();setTimeout(sigue,60)},{once:true});$('msg').hidden=true;UI.modal('hola')};
UI.nota=o=>{note={...o,w:UI.W.id};mini=false;shown=''};
UI.tutor=()=>{A().tut={i:0};ini=-1;note=null;shown='';mini=false;save();if(UI.W.id!='med')JUEGO.go('med')};
if(window.JUEGO)Object.assign(JUEGO,{LEC,consejo});
}
