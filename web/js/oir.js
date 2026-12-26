// Cuándo se oye a los animales: al tocar a uno que tenga voz, y en algunos momentos especiales. Nunca por su cuenta
{
const B={},DE=VOZ.DE,GES={leon:'ruge',oso:'ruge',tiranosaurio:'ruge',lobo:'aulla',coyote:'aulla',ciervo:'berrea',gorila:'pecho'},azar=(a,b)=>a+Math.random()*(b-a),vive=g=>g&&!g.dead;
// fuerza v, velocidad r (más alta, más aguda) y lado del que viene
function suelta(k,{v=1,r=1,lado=0,ya=0}={}){const a=UI.audio();if(!a)return null;try{const{ac,mu}=a;if(!B[k]){const d=VOZ.haz(k),b=ac.createBuffer(1,d.length,VOZ.SR);b.getChannelData(0).set(d);B[k]=b}const s=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime+ya;s.buffer=B[k];s.playbackRate.value=r;g.gain.value=v*.85;s.connect(g);if(lado&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=lado;g.connect(p);p.connect(mu.efx)}else g.connect(mu.efx);s.start(t);const o={g,s,ac,fin:t+B[k].duration/r};UI.agacha(o.fin-ac.currentTime,v);return o}catch(e){return null}}
// cada ejemplar tiene su propio tono, y las crías hablan más fino
const tono=g=>1+.05*Math.sin((g.w??=azar(0,99))*7.3+g.k*31),fino=g=>1+.42*Math.min(1,(g.baby||0)*1.3);
const lado=g=>Math.max(-.7,Math.min(.7,(g.sd>0?g.sx:0)*.6||0));
let ult=null;
UI.oir=g=>{const q=g&&DE[g.s.id];if(!q)return false;if(ult){const t=ult.ac.currentTime;if(t<ult.fin){ult.g.gain.cancelScheduledValues(t);ult.g.gain.setTargetAtTime(0,t,.04);try{ult.s.stop(t+.25)}catch(e){}}}
  ult=suelta(q[0],{v:g.sl>.6?.45:1,r:(q[1]||1)*tono(g)*fino(g),lado:lado(g)});if(!ult)return false;
  if(!g.mom&&!g.vis&&!(g.sl>.3)){if(!g.up&&g.s.zone=='land'&&!g.wet&&free(g))to(g,GES[q[0]]||'canta',(DUR[GES[q[0]]||'canta']||3));else emo('n',g)}else if(g.sl<=.3)emo('n',g);return true};
// ---------- En los momentos especiales ----------
// m: lo que recuerda cada momento. dice(ejemplar, fuerza, tono) hace sonar su voz y le pone una nota encima
const dice=(g,v=.6,r=1,ya=0,k)=>{const q=k?[k]:DE[g?.s.id];if(!q||!vive(g))return false;const d=Math.hypot(g.x-view.px,g.z-view.pz);suelta(q[0],{v:v*Math.max(.3,1-d/34),r:(q[1]||1)*r*tono(g),lado:lado(g),ya});if(!ya)emo('n',g);return true};
const de=(M,id)=>M.g.filter(g=>vive(g)&&g.s.id==id),una=l=>l[Math.random()*l.length|0],cada=(m,T,k,a,b,f)=>{if(T<(m[k]??0))return;if(f())m[k]=T+azar(a,b)};
const MOMENTO={
 // los mamuts: las crías chillan al bajar y la mayor contesta con la trompa en alto
 tob(M,m,T){for(const g of M.cr||[])if(vive(g)){const k='b'+g.mom.i,b=g.mom.f=='baja';if(b&&!m[k])dice(g,.34,2.05);m[k]=b}const a=M.ma2;if(T>12&&T<56&&(T-12)%8.5>.5&&(T-12)%8.5<1.4&&T-(m.a??-9)>6){m.a=T;dice(a,.55)}if(T>54&&!m.f){m.f=1;dice(M.ma1,.6);M.cr?.forEach((g,i)=>dice(g,.26,2,.5+i*.22))}},
 // los elefantes barritan cuando se duchan
 bar(M,m,T){for(const g of M.g)if(vive(g)&&!g.baby&&g.mom.z<-1.5&&g.mom.z>-2.2)cada(m,T,'t',7,11,()=>dice(g,.6));const c=M.g.filter(g=>vive(g)&&g.baby&&g.mom.d<1);if(T>16&&T<54)cada(m,T,'c',8,13,()=>dice(una(c),.32,1.5))},
 // el oso, cada vez que falla el zarpazo
 sal(M,m,T){for(const g of M.g)if(g.s.id=='osopardo'&&vive(g)&&g.mom.g)cada(m,T,g.mom.cr?'c':'o',9,13,()=>dice(g,g.mom.cr?.32:.6,g.mom.cr?1.55:1))},
 gru(M,m,T){if(T<6||T>58)return;for(const g of M.g)if(vive(g)&&!g.mom.v&&(T+g.mom.n*1.3)%10>9)cada(m,T,'g',4,6,()=>dice(g,.5));if(T>52&&!m.f){m.f=1;de(M,'grullacuello').slice(0,3).forEach((g,i)=>dice(g,.45,1,i*.4))}},
 bal(M,m,T){for(const[i,t]of[[0,5],[1,28],[2,48]])if(T>t&&!m[i]){m[i]=1;dice(de(M,'jorobada')[i]||de(M,'jorobada')[0],.75,.94+i*.05)}},
 // menudo alboroto
 col(M,m,T){const l=M.g.filter(g=>vive(g)&&g.mom.f==1);if(T<M.sus&&T>5&&l.length)cada(m,T,'g',2.2,4.6,()=>dice(una(l),.4,azar(.93,1.16)));if(M.ya&&!m.f){m.f=1;M.g.filter(vive).slice(0,6).forEach((g,i)=>dice(g,.42,azar(.92,1.2),i*.23))}},
 pol(M,m,T){if(M.g.length>(m.n||0)){m.n=M.g.length;const g=M.g[m.n-1];if(m.n<4||m.n%2)dice(g,.36,azar(.95,1.12),.25,'pollito')}if(M.g.length)cada(m,T,'g',7,10,()=>dice(M.mad,.45));if(M.anda)cada(m,T,'p',2.6,4.4,()=>dice(una(M.g.filter(vive)),.3,azar(.95,1.15),0,'pollito'))},
 cue(M,m,T){const g=M.rx;if(vive(g)){if(g.mom.ru&&!m.r)dice(g,.95);m.r=g.mom.ru}if(T>35&&!m.c&&vive(M.rc)){m.c=1;dice(M.rc,.4,1.75)}},
 // con la aurora, los lobos aúllan. En la Antártida contestan los pingüinos
 aur(M,m,T){for(const[i,t]of[[0,9],[1,13.5],[2,34]])if(T>t&&!m[i]){m[i]=1;const l=G.agents.filter(g=>vive(g)&&!g.vis&&!g.up&&(g.s.id=='loboart'||g.s.id=='emperador'||g.s.id=='adelia'));if(l.length)dice(l[(i*7)%l.length],.55,1+.04*i)}}
};
let mem=null,de0=null;const t0=UI.tick;UI.tick=dt=>{t0&&t0(dt);const M=UI.momento.M;if(!M){de0=mem=null;return}if(M!=de0){de0=M;mem={}}const f=MOMENTO[M.k];if(f&&M.t!=mem.u){mem.u=M.t;try{f(M,mem,M.t)}catch(e){console.error(e)}}};
}
