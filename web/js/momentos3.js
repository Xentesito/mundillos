// Momentos especiales de los mundos del pasado
(()=>{
let M0=null,M1=null,M2=null,M3=null,M4=null;const T2=Math.PI*2,vivo=g=>g&&!g.dead,PI=Math.PI;
// ---------- Carbonífero: el tren del bosque ----------
// Una fila de milpiés gigantes cruza el mundo de lado a lado, el más grande delante y el más pequeño a cuestas
MOM2.tre={hora:[.05,.4],txt:['El tren del bosque','Los milpiés gigantes se mudan de comedor. Van en fila, pegaditos, y al más pequeño lo llevan a cuestas.','El último vagón desaparece entre los helechos. El suelo ha quedado lleno de huellitas.'],
 que:g=>g.s.id=='meganeura'?'escoltando al tren':g.mom.sube?'viajando a cuestas':g.mom.i?'en fila, sin soltarse':'abriendo camino',
 arma(){const id='arthropleura';if(!UI.S.seen.includes(id)||!(UI.S.p[id]>0))return null;const r=UI.momento.camino(7);if(!r||r.length<8)return null;
  const cv=new THREE.CatmullRomCurve3(r.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');cv.arcLengthDivisions=400;const lar=cv.getLength(),me=cv.getPointAt(.5),n=7,ta=[1.08,1,.92,.8,.62,.5,.42],hu=[0];for(let i=1;i<n;i++)hu.push(hu[i-1]+1.62*(ta[i-1]+ta[i]));
  const V=1.05,b={x:me.x,z:me.z,y:A.h(me.x,me.z)},cola=ta.map((k,i)=>({k:id,t:.6+hu[i]/V,i,e:k}));cola.push({k:id,t:.62,i:0,e:.34,sube:1});if(UI.S.seen.includes('meganeura'))for(let i=0;i<3;i++)cola.push({k:'meganeura',t:2+i*1.4,i,vue:1});
  return{b,cv,lar,V,hu,cola,fig:UI.S.seen.includes('meganeura')?[id,'meganeura']:[id],dura:Math.min(110,(lar+hu[n-1])/V*1.2+4),ca:camA2()}},
 llega(q,M){if(q.vue){const l=M.g.find(vivo),x=(l?.x??M.b.x)+rnd(-3,3),z=(l?.z??M.b.z)+rnd(-3,3),g=spawn(SPBY[q.k],false,null,1);Object.assign(g,{x,z,y:A.h(x,z)+3.5,hide:0,sl:0,v:0,st:'almar',baby:0,k:.9});g.mom={k:M.k,t:0,f:0,vue:1,i:q.i};M.g.push(g);return}
  const p=M.cv.getPointAt(0),d=M.cv.getTangentAt(0),g=spawn(SPBY[q.k],false,null,1);Object.assign(g,{x:p.x,z:p.z,y:A.h(p.x,p.z),a:Math.atan2(-d.z,d.x),hide:0,sl:0,v:0,st:'almar',baby:0,k:q.e});g.mom={k:M.k,t:0,f:0,i:q.i,s:0,sube:q.sube};M.g.push(g);if(!q.sube){puff(p.x,g.y+.4,p.z,'#8fcf5a',9);if(!q.i)M.jefe=g}},
 cada(sp,M){const j=M.jefe;if(!vivo(j))return;
  // los vecinos se apartan y miran pasar
  if((M.ap=(M.ap??1)-sp)<0){M.ap=.6;for(const l of G.agents){if(l.s.t=='p'||l.mom||l.vis||l.up||l.dead||l.wet||l.s.zone=='air'||swims(l.s)||l.sl>.3||l.apT>M.t)continue;const u=(j.mom.s+1.6)/M.lar;if(u>=1)continue;const p=M.cv.getPointAt(u),d=Math.hypot(l.x-p.x,l.z-p.z);if(d<1.5+.4*l.s.z){l.apT=M.t+5;const e=Math.atan2(l.z-p.z,l.x-p.x);for(const o of[0,.6,-.6,1.2,-1.2])if(goTo(l,p.x+Math.cos(e+o)*(2.3+.4*l.s.z),p.z+Math.sin(e+o)*(2.3+.4*l.s.z),()=>{l.a=angTo(l,p.x,p.z);to(l,'quieto',rnd(3,6))},1.6))break}}}
  if((M.em=(M.em??6)-sp)<0){M.em=rnd(3,6);const l=M.g.filter(g=>vivo(g)&&!g.mom.vue);if(l.length)emo(Math.random()<.6?'n':'h',pickOf(l))}},
 paso(g,sp,dt,M){const m=g.mom;m.t+=sp;g.sl=g.hide=g.shut=0;g.fall=0;
  if(m.vue){const j=vivo(M.jefe)?M.jefe:M.g.find(q=>vivo(q)&&!q.mom.vue);if(!j||m.t>45){m.v=(m.v||0)+sp;MOM2.tre.vu(g,g.x+Math.cos(g.a)*3,g.y+1.6,g.z-Math.sin(g.a)*3,3.4,sp,dt);if(m.v>4)g.dead=1;return}const a=M.t*.75+m.i*T2/3,R=2.5+.5*Math.sin(M.t*.4+m.i*2);MOM2.tre.vu(g,j.x+Math.cos(a)*R,j.y+2.7+.45*Math.sin(M.t*1.1+m.i*2.2),j.z+Math.sin(a)*R,3,sp,dt);return}
  if(m.sube){const j=M.jefe;if(!vivo(j)){g.dead=1;return}const z=j.s.z*j.k;g.x=j.x-Math.cos(j.a)*.12*z;g.z=j.z+Math.sin(j.a)*.12*z;g.y=j.y+.265*z;g.a=j.a+.12*Math.sin(M.t*1.3);g.pit=j.pit;g.mv+=(0-g.mv)*Math.min(1,dt*6);g.yaw=.5*Math.sin(M.t*.9);g.lift=0;return}
  // cada poco se paran todos a la vez, como si hubiera un semáforo
  const c=M.t%17,q=c>14.6&&M.t<M.dura-14?0:1;M.ve=(M.ve??1);if(!m.i)M.ve+=(q-M.ve)*Math.min(1,sp*3);const j=M.jefe;
  if(m.i&&j&&!M.sal)m.s=Math.max(0,j.mom.s-M.hu[m.i]);else m.s+=M.V*M.ve*sp;if(!m.i&&m.s>=M.lar)M.sal=1;
  if(m.s>=M.lar){g.dead=1;puff(g.x,g.y+.3,g.z,'#8fcf5a',7);return}
  const u=m.s/M.lar,p=M.cv.getPointAt(u),z=g.s.z*g.k,f=Math.min(.999,(m.s+.5*z)/M.lar),b=Math.max(0,(m.s-.5*z)/M.lar),P=M.cv.getPointAt(f),Q=M.cv.getPointAt(b),H=q=>Math.max(-.16*z,A.h(q.x,q.z)),y=(H(P)+H(Q)+H(p))/3,k=Math.min(1,dt*9);
  g.x+=(p.x-g.x)*k;g.z+=(p.z-g.z)*k;g.y+=(Math.max(y,H(p)-.06*z)-g.y)*k;g.a+=wrap(Math.atan2(-(P.z-Q.z),P.x-Q.x)-g.a)*Math.min(1,dt*6);g.pit+=(Math.atan2(H(P)-H(Q),Math.hypot(P.x-Q.x,P.z-Q.z)||1)-g.pit)*Math.min(1,dt*6);
  g.wk+=sp*M.ve*10/Math.max(.6,g.k);g.mv+=((M.ve>.2?1:0)-g.mv)*Math.min(1,dt*8);g.flap=null;g.vel=M.ve*.5;g.yaw=M.ve<.4?.35*Math.sin(M.t*2+m.i):.06*Math.sin(M.t*3-m.i);g.rol=0;g.lift=0;if(A.h(p.x,p.z)<-.05&&Math.random()<sp*3)puff(g.x,.03,g.z,'#e4fff0',2)},
 mira(M){const g=vivo(M.jefe)?M.jefe:null;if(g)G.focus=g;view.td=.36;view.tel=.55},
 cam(p,M){const j=M.jefe;let u=.5;if(j&&vivo(j))u=Math.min(.94,Math.max(.08,(j.mom.s+2.4)/M.lar));const c=M.cv.getPointAt(u),d=M.cv.getTangentAt(u),b={x:c.x,z:c.z,y:Math.max(0,A.h(c.x,c.z))};let q=null,qv=99;for(const e of[1,-1])for(const o of[0,.35,-.35,.7,-.7])for(const D of[4,4.8,5.6]){const a=Math.atan2(d.z,d.x)+e*(PI/2)+o,x=b.x+Math.cos(a)*D,z=b.z+Math.sin(a)*D,h=A.h(x,z);if(choca(x,z,.35)||enSol(x,z,.35)||h<-.1||Math.hypot(x,z)>rim(Math.atan2(z,x))*.95)continue;let v=Math.abs(o)*.5+Math.abs(D-4.8)*.4+Math.abs(h-b.y)*.7;for(const g of G.agents){if(g.dead||g.mom||g.s.zone=='air')continue;const X=g.x-x,Z=g.z-z,f=(X*(b.x-x)+Z*(b.z-z))/D,l=Math.abs(X*(b.z-z)-Z*(b.x-x))/D;if(f>-.3&&f<D-.9&&l<.4*g.s.z+.35*f)v+=g.s.z*(f<1.6?2.2:1)}if(v<qv){qv=v;q=[x,z,D]}}
  if(q){const[x,z,D]=q,h=Math.max(0,A.h(x,z)),y=h+1.25;Object.assign(p,{x,z,off:1.25,y,yaw:Math.atan2(x-b.x,z-b.z),pitch:Math.atan2(b.y+.45-y,D)})}},
 vu(g,x,y,z,v,sp,dt){const dx=x-g.x,dy=y-g.y,dz=z-g.z,h=Math.hypot(dx,dz),d=Math.hypot(h,dy)||.001,k=Math.min(d,v*sp)/d,da=wrap(Math.atan2(-dz,dx)-g.a);g.x+=dx*k;g.y+=dy*k;g.z+=dz*k;if(h>.15)g.a+=clamp(da,-4*sp,4*sp);g.mv=0;g.flap=1;g.wk+=sp*9;g.rol+=(clamp(-da,-.5,.5)-g.rol)*Math.min(1,dt*5);g.pit+=(clamp(dy/(h+.6),-.5,.6)*.6-g.pit)*Math.min(1,dt*5);g.nod=g.yaw=g.lift=0}};
const camA2=()=>PI/2-view.az;

// ---------- Triásico: la fiesta de la lluvia ----------
// Después de meses de sequía cae el primer chaparrón: los dinosaurios saltan en los charcos hasta que sale el arcoíris
const {agua2,dentro,hay,libre,haciaQ,gira,limpia,anda,suelo,nace,claroF,entrada,frente,despeja,pon,publico,ojo}=MOMH,seno=Math.sin,coseno=Math.cos;
const charco=i=>{const B=new Clay;B.sculpt([P([0,0,0],[.6,.03,.46],'#8fd6e0'),P([.36,0,.2],[.32,.028,.26],'#8fd6e0'),P([-.34,0,-.18+.1*i],[.3,.028,.26],'#8fd6e0')],{res:44,k:.12,rough:.04,glow:.06,paint(k,x,y,z,a,n){mixc(k,'#c98a68',sstep(.5,.0,n));mixc(k,'#e8fbff',sstep(.72,1,seno(x*7+z*5+i)))}});return B.build()};
MOM2.llu={al:.6,hora:[.05,.36],txt:['La fiesta de la lluvia','Llevaba meses sin caer una gota. Con el primer chaparrón, los dinosaurios se vuelven locos: ¡a los charcos!','Ha parado de llover y ha salido el arcoíris. En el Triásico llegó a llover, a temporadas, durante más de un millón de años.'],
 que:g=>g.s.id=='plateosaurus'?'bebiendo lluvia con la boca abierta':g.s.id=='triadobatrachus'?'estrenando charco':M0?.t>40?'mirando el arcoíris':'saltando en un charco',
 arma(){const id='coelophysis';if(!hay(id))return null;const b=claroF(2.5,{desn:.55,limpio:2.1});if(!b)return null;b.a=frente(b,2.2);const M=M0={b,ca:b.a,cola:[],fig:[id],dura:62,f0:TI.forz,ch:[],sol:38};
  const f=[coseno(b.a),seno(b.a)],l=[-f[1],f[0]],pl=(u,v)=>[b.x+l[0]*u+f[0]*v,b.z+l[1]*u+f[1]*v];[[-1.35,.35,.95],[0,.75,1.1],[1.4,.3,1],[-.75,-.85,.85],[.85,-.8,.9]].forEach(([u,v,e],i)=>{const[x,z]=pl(u,v);if(!libre(x,z,.35)||A.h(x,z)<.2)return;const o=pon(M,charco(i%3),x,A.h(x,z)-.01,z,.001,i*1.3),q=.3,n=new THREE.Vector3(A.h(x-q,z)-A.h(x+q,z),2*q,A.h(x,z-q)-A.h(x,z+q)).normalize();o.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),n));o.castShadow=false;M.ch.push({x,z,y:A.h(x,z),e,o,v:0})});
  if(M.ch.length<3){for(const o of M.pz||[])o.parent?.remove(o);return null}
  M.ch.forEach((c,i)=>M.cola.push({k:id,t:4+i*1.1,i,c}));M.cola.push({k:id,t:10.5,i:5,c:M.ch[1],cr:1},{k:id,t:11.5,i:6,c:M.ch[0],cr:1});if(hay('plateosaurus')){M.fig.push('plateosaurus');for(const u of[-2.5,2.5]){let p=null;for(const v of[-1.4,-1.9,-.8])for(const w of[1,.86,1.15]){const q=pl(u*w,v);if(!p&&libre(q[0],q[1],.5)&&A.h(q[0],q[1])>.25)p=q}if(p)M.cola.push({k:'plateosaurus',t:6+(u>0?3:0),p})}}
  if(hay('triadobatrachus'))M.ch.slice(0,4).forEach((c,i)=>M.cola.push({k:'triadobatrachus',t:17+i*2.2,i,c}));TI.forz='tormenta';return M},
 fin(M){TI.forz=M.f0},
 llega(q,M){const b=M.b,o=q.p||[q.c.x,q.c.z];if(q.k=='triadobatrachus'){const g=nace(M,q.k,o[0],o[1],{a:rnd(0,6),k:.95},{c:q.c,i:q.i,w:rnd(0,6)});puff(g.x,g.y+.1,g.z,'#eafcff',10);emo('!',g);return}
  const a=Math.atan2(o[1]-b.z,o[0]-b.x)+rnd(-.2,.2);let B=a,D=0;for(const e of[0,.4,-.4,.8,-.8,1.2,-1.2]){const d=entrada({x:o[0],z:o[1]},a+e,.4,4.5);if(d>D+.4){D=d;B=a+e}}const x=o[0]+coseno(B)*D,z=o[1]+seno(B)*D;const g=nace(M,q.k,x,z,{a:haciaQ(x,z,o[0],o[1]),k:q.cr?.9:1,baby:q.cr?.85:0},{c:q.c,p:o,i:q.i,w:rnd(0,3),B,D});puff(x,g.y+.4,z,'#e8a070',7)},
 cada(sp,M){const T=M.t;if(T>M.sol&&!M.s){M.s=1;TI.forz='sol';const c=coseno(M.b.a),s=seno(M.b.a);M.ai=['#ff7f7a','#ffb35e','#ffe06a','#8fdc8a','#7ab8ff','#b59af5'].map((q,i)=>{const o=pon(M,new THREE.TorusGeometry(4.6-i*.2,.105,6,56,PI),M.b.x-c*3.4,M.b.y-.5,M.b.z-s*3.4,1,PI/2-M.b.a,new THREE.MeshBasicMaterial({color:q,transparent:true,opacity:0,depthWrite:false,fog:false}));o.castShadow=o.receiveShadow=false;return o})}if(M.ai){TI.arc=0;const o=.72*sstep(M.sol+2,M.sol+6,T)*(1-sstep(56,61,T));for(const x of M.ai)x.material.opacity=o}publico(M,sp,4,{hasta:34,lado:M.b.a,max:1.6});{const c=coseno(M.b.a),s=seno(M.b.a),q=M.lj=!M.lj;despeja(M,sp,M.b.x+c*(q?1.2:3.4),M.b.z+s*(q?1.2:3.4),q?2.8:2)}
  for(const c of M.ch){const e=c.e*sstep(1.5,12,T)*(1-.96*sstep(52,61,T));c.v=Math.max(0,c.v-sp*2.5);c.o.scale.set(Math.max(.001,e*(1+.05*c.v)),1,Math.max(.001,e*(1+.05*c.v)));if(T<M.sol+3&&T>3&&Math.random()<sp*4)puff(c.x+rnd(-.4,.4)*e,c.y+.04,c.z+rnd(-.35,.35)*e,'#d8f6ff',1)}
  if((M.em=(M.em??9)-sp)<0){M.em=rnd(1.2,2.6);const l=M.g.filter(g=>vivo(g)&&g.mom.f==1);if(l.length)emo(T>M.sol+4?'h':Math.random()<.6?'n':'h',pickOf(l))}},
 paso(g,sp,dt,M){const m=g.mom,T=M.t,k=Math.min(1,dt*8);m.t+=sp;limpia(g);g.flap=null;const cam=haciaQ(g.x,g.z,M.b.x+coseno(M.b.a)*6,M.b.z+seno(M.b.a)*6);
  if(g.s.id=='triadobatrachus'){if(T>57+m.i*.5){puff(g.x,g.y+.1,g.z,'#eafcff',7);g.dead=1;return}m.f=1;const c=(m.t+m.w)%2.6,h=c<.5?seno(c/.5*PI):0;if(c<sp*1.5&&T<M.sol+6){m.an=m.t*.9+m.w;m.c.v=1}const r=.3+.12*seno(m.w),a=(m.an??m.w);g.x+=(m.c.x+coseno(a)*r-g.x)*Math.min(1,dt*4);g.z+=(m.c.z+seno(a)*r-g.z)*Math.min(1,dt*4);suelo(g,dt);g.lift=h*.32;g.pit=h*.25;g.mv=0;g.nod=c>1.2?-.15:0;if(h<.05&&c<.6&&!m.pl){m.pl=1;puff(g.x,g.y+.05,g.z,'#eafcff',5)}if(c>1)m.pl=0;gira(g,a+1.2,5,dt);return}
  const ir=(x,z,v,r=9)=>{const dx=x-g.x,dz=z-g.z,d=Math.hypot(dx,dz);if(d>.06){const w=Math.min(d,v*sp);gira(g,Math.atan2(-dz,dx),7,dt);g.x+=dx/d*w;g.z+=dz/d*w;anda(g,sp,dt,v,r)}else anda(g,sp,dt,0);suelo(g,dt);g.pit+=(0-g.pit)*k;g.nod+=(0-g.nod)*k;g.yaw=0;g.lift=0;return d};
  if(T>54+(m.i||0)*.45){m.f=2;const x=m.p[0]+coseno(m.B)*m.D,z=m.p[1]+seno(m.B)*m.D;if(ir(x,z,g.s.z>2?1.1:2)<.15){puff(g.x,g.y+.4,g.z,'#e8a070',6);g.dead=1}return}
  if(g.s.id=='plateosaurus'){if(!m.f){if(ir(m.p[0],m.p[1],1,6)<.12){m.f=1;m.t=0}return}anda(g,sp,dt,0);suelo(g,dt);gira(g,cam+.5*seno(m.w+1),2.5,dt);const bebe=T<M.sol+2;g.nod+=((bebe?-.55-.06*seno(m.t*3):-.12)-g.nod)*Math.min(1,dt*3);g.yaw+=((bebe?.28*seno(m.t*1.1+m.w):0)-g.yaw)*Math.min(1,dt*3);g.lad=.12*seno(m.t*1.3+m.w);g.lift=0;return}
  // los pequeños: carrerita hasta el charco y a saltar
  if(!m.f){if(ir(m.c.x,m.c.z,2.6)<.35){m.f=1;m.t=0;m.a=Math.atan2(g.z-m.c.z,g.x-m.c.x);m.c.v=1;puff(g.x,g.y+.08,g.z,'#eafcff',14);UI.sfx.drop()}return}
  if(T>M.sol+3){anda(g,sp,dt,0);suelo(g,dt);gira(g,cam+PI,2.6,dt);g.nod+=(-.3-g.nod)*Math.min(1,dt*3);g.yaw+=(.15*seno(m.t+m.w)-g.yaw)*k;g.lift*=1-k;g.pit*=1-k;g.rol*=1-k;g.lad=.14*seno(m.t*1.6+m.i);return}
  const per=m.i>4?.78:.98,u=(m.t+m.w)/per,n=Math.floor(u),c=u-n,h=c<.72?seno(c/.72*PI):0;if(n!=m.n){m.n=n;m.a+=n%5==4?2.2:.75;m.gi=n%5==4?1:0}if(c>.72&&m.sp!=n){m.sp=n;m.c.v=1;puff(g.x,g.y+.06,g.z,'#eafcff',9);puff(g.x,g.y+.06,g.z,'#ffffff',3)}
  const r=m.i>4?.34:.5,x=m.c.x+coseno(m.a)*r,z=m.c.z+seno(m.a)*r;g.x+=(x-g.x)*Math.min(1,dt*(h>0?4.5:1));g.z+=(z-g.z)*Math.min(1,dt*(h>0?4.5:1));suelo(g,dt);g.lift=h*(m.i>4?.34:.46);if(m.gi&&c<.72)g.a+=sp*8.7;else gira(g,cam+.9*seno(n*1.7+m.i),6,dt);g.wk+=sp*(h>0?16:2);g.mv+=((h>0?.8:0)-g.mv)*k;g.vel=0;g.pit+=((h>0?-.18:.1)-g.pit)*k;g.nod+=((h>0?-.25:.18)-g.nod)*k;g.rol+=(.13*seno(n*2.3)*(h>0?1:0)-g.rol)*k;g.yaw=0},
 mira(M){view.td=.27;view.tel=.2},cam(p,M){ojo(p,M,[5.2,6,7],{r:1.2,alto:1.35,mira:.95,pref:M.b.a,peso:.2})}};

// ---------- Jurásico: el paso de los gigantes ----------
// Una familia de diplodocus cruza el mundo en fila; los pequeños corren entre las patas y un Archaeopteryx viaja arriba
MOM2.gig={hora:[.05,.4],txt:['El paso de los gigantes','Tiembla el suelo: la gran familia de diplodocus cambia de bosque. Los pequeños van en medio, y a sus pies corre un montón de gente.','Los gigantes ya están al otro lado. Todavía se oye, muy bajito, pum, pum, pum.'],
 que:g=>g.s.id=='compsognathus'?'corriendo entre las patas':g.s.id=='archaeopteryx'?'viajando en primera clase':g.mom.i==M1?.n-1?'el último, a la carrera':g.mom.i?'siguiendo a la familia':'abriendo camino',
 arma(){const id='diplodocus';if(!hay(id))return null;const r=UI.momento.camino(7);if(!r||r.length<8)return null;
  const cv=new THREE.CatmullRomCurve3(r.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');cv.arcLengthDivisions=400;const lar=cv.getLength(),me=cv.getPointAt(.5),ta=[.86,.4,.32,.68,.26],n=ta.length,z=SPBY[id].z,hu=[0];for(let i=1;i<n;i++)hu.push(hu[i-1]+z*(1.0*ta[i-1]+.95*ta[i])+.1);
  const V=1.15,b={x:me.x,z:me.z,y:A.h(me.x,me.z)},cola=ta.map((k,i)=>({k:id,t:.6+hu[i]/V,i,e:k})),M={b,cv,lar,V,hu,n,cola,fig:[id],dura:Math.min(110,(lar+hu[n-1])/V*1.35+8),ca:camA2(),ve:1};
  if(hay('archaeopteryx')){M.fig.push('archaeopteryx');for(let i=0;i<2;i++)cola.push({k:'archaeopteryx',t:.7,i,sube:1})}if(hay('compsognathus'))for(let i=0;i<6;i++)cola.push({k:'compsognathus',t:2.2+i*.7,i,corre:1});return M1=M},
 llega(q,M){const p=M.cv.getPointAt(0),d=M.cv.getTangentAt(0),a=Math.atan2(-d.z,d.x),j=M.jefe;
  if(q.sube){if(!vivo(j))return;nace(M,q.k,j.x,j.z,{a,y:j.y+1.5,k:.8},{i:q.i,sube:1,w:q.i*2.1});return}
  if(q.corre){const g=nace(M,q.k,p.x+rnd(-.5,.5),p.z+rnd(-.5,.5),{a,k:.9},{i:q.i,corre:1,w:q.i*1.9,s:0});puff(g.x,g.y+.2,g.z,'#a6d868',5);return}
  const g=nace(M,q.k,p.x,p.z,{a,k:q.e},{i:q.i,s:0,p:0});puff(p.x,g.y+.6,p.z,'#a6d868',12);if(!q.i)M.jefe=g},
 cada(sp,M){const j=M.jefe;if(!vivo(j))return;MOM2.tre.cada(sp,M);
  // el que manda se para a ratos a esperar al pequeño
  const c=M.t%19,q=c>15.6&&!M.sal?0:1;M.ve+=(q-M.ve)*Math.min(1,sp*2)},
 paso(g,sp,dt,M){const m=g.mom,j=M.jefe,k=Math.min(1,dt*8);m.t+=sp;limpia(g);
  if(m.sube){if(!vivo(j)||M.sal){m.v=(m.v||0)+sp;MOM2.tre.vu(g,g.x+coseno(g.a)*3,g.y+1.5,g.z-seno(g.a)*3,3.2,sp,dt);if(m.v>4)g.dead=1;return}
   // de vez en cuando se da un paseo por el aire y vuelve a su sitio
   const z=j.s.z*j.k,X=j.x+coseno(j.a)*(m.i?-.2:.16)*z,Z=j.z-seno(j.a)*(m.i?-.2:.16)*z,Y=j.y+.665*z+.235*g.s.z*g.k,u=(m.t+m.w*4)%17;if(u>11.5&&u<15){const a=m.t*1.9+m.w;MOM2.tre.vu(g,j.x+coseno(a)*1.8,Y+1+.3*seno(m.t*2),j.z+seno(a)*1.8,3.2,sp,dt);m.po=0;return}
   if(!m.po){const d=MOM2.tre.vu(g,X,Y,Z,3.4,sp,dt);if(Math.hypot(X-g.x,Y-g.y,Z-g.z)<.12)m.po=1;return}g.x=X;g.z=Z;g.y=Y+.012*seno(M.t*5);gira(g,j.a+(m.i?.5:-.3)*seno(M.t*.5),4,dt);g.flap=.04;g.mv=0;g.pit+=(j.pit-g.pit)*k;g.rol*=1-k;g.yaw=.5*seno(M.t*1.1+m.w);g.nod=.15*seno(M.t*1.7+m.w);g.lift=0;return}
  if(m.corre){if(!vivo(j)||M.sal){m.v=(m.v||0)+sp;if(m.v>.6+m.i*.35){g.dead=1;puff(g.x,g.y+.2,g.z,'#a6d868',5);return}}
   const js=vivo(j)?j.mom.s:M.lar,s=clamp(js+(m.i%2?-2.6:.2)+1.9*seno(M.t*.55+m.w*2),.05,M.lar-.05),p=M.cv.getPointAt(s/M.lar),d=M.cv.getTangentAt(s/M.lar),e=.62*seno(M.t*.9+m.w*3),x=p.x-d.z*e,z=p.z+d.x*e,dx=x-g.x,dz=z-g.z,D=Math.hypot(dx,dz),w=Math.min(D*2,3.1);if(D>.1){gira(g,Math.atan2(-dz,dx),8,dt);const X=g.x+dx/D*w*sp,Z=g.z+dz/D*w*sp;g.x=X;g.z=Z}anda(g,sp,dt,w,7.5);suelo(g,dt);g.yaw=w<.3?.4*seno(M.t*3+m.w):0;g.pit=g.rol=g.nod=0;g.lift=w>1.2?Math.abs(seno(g.wk*.5))*.07:0;return}
  // el más pequeño se despista y luego echa a correr
  let v=M.ve;if(!m.i){if(!M.sal)m.s+=M.V*M.ve*sp;else m.s+=M.V*sp;if(m.s>=M.lar)M.sal=1}else{const l=m.i==M.n-1?.9*Math.max(0,seno(M.t*.42)):0,o=(vivo(j)&&!M.sal?j.mom.s:(M.fs=Math.max(M.fs||M.lar,M.fs||0)+(m.i==1?M.V*sp:0)))-M.hu[m.i]-l,s0=m.s;m.s=Math.max(m.s,Math.min(m.s+M.V*1.7*sp,Math.max(0,o)));v=(m.s-s0)/Math.max(sp,1e-4)/M.V}
  if(m.s>=M.lar){g.dead=1;puff(g.x,g.y+.6,g.z,'#a6d868',10);return}
  const u=m.s/M.lar,p=M.cv.getPointAt(u),z=g.s.z*g.k,f=Math.min(.999,(m.s+.32*z)/M.lar),b=Math.max(0,(m.s-.32*z)/M.lar),P=M.cv.getPointAt(f),Q=M.cv.getPointAt(b),h=q=>Math.max(-.2*z,A.h(q.x,q.z)),y=(h(P)+h(Q))/2;
  g.x+=(p.x-g.x)*k;g.z+=(p.z-g.z)*k;g.y+=(Math.max(y,h(p)-.03*z)-g.y)*k;gira(g,Math.atan2(-(P.z-Q.z),P.x-Q.x),3.2,dt);g.pit+=(clamp(Math.atan2(h(P)-h(Q),Math.hypot(P.x-Q.x,P.z-Q.z)||1),-.3,.3)-g.pit)*Math.min(1,dt*3);
  const w=v*M.V;g.wk+=sp*w*3.4/z*1.5;g.mv+=((v>.15?1:0)-g.mv)*k;g.flap=null;g.vel=Math.min(1,w*.5);g.rol=.02*seno(g.wk)*g.mv;g.lift=0;g.yaw+=((v<.3?.45*seno(M.t*.9+m.i*2):.12*seno(M.t*.8-m.i))-g.yaw)*Math.min(1,dt*3);g.nod+=((v<.3&&m.i%2==0?.3:.05*seno(g.wk))-g.nod)*Math.min(1,dt*3);
  // pum, pum, pum
  const n=Math.floor(g.wk/PI);if(n!=m.pa&&v>.3){m.pa=n;const e=(n%2?1:-1)*.13*z;puff(g.x-seno(g.a)*e+coseno(g.a)*.2*z,g.y+.06,g.z-coseno(g.a)*e-seno(g.a)*.2*z,'#efdfb4',m.i==0||m.i==3?4:2)}},
 mira(M){const g=vivo(M.jefe)?M.jefe:null;if(g)G.focus=g;view.td=.42;view.tel=.36},
 cam(p,M){MOM2.tre.cam(p,M)}};

// ---------- Cretácico: el muro de cuernos ----------
// Aparece un tiranosaurio y los triceratops hacen un muro delante de sus crías. Pero el tiranosaurio no viene solo…
MOM2.cue={al:.3,hora:[.04,.42],txt:['El muro de cuernos','¡Que viene el tiranosaurio! Los triceratops se ponen hombro con hombro, con las crías detrás y los cuernos por delante.','Las dos familias se van por donde vinieron. Nadie sabe si los triceratops se defendían así de verdad, pero a estos les ha funcionado.'],
 que:g=>{const T=M2?.t||0,m=g.mom;return g.s.id=='tyrannosaurus'?(m.cr?(T<43?'saludando a un amigo nuevo':'volviendo con mamá'):T<30?'rugiendo con todas sus fuerzas':'esperando a su cría'):m.cr?(T>35&&T<47?'haciendo un amigo inesperado':T>15?'escondido detrás de los mayores':'comiendo flores'):T>14&&T<48?'defendiendo a la familia':'comiendo tranquilamente'},
 arma(){const id='triceratops',rx='tyrannosaurus';if(!hay(id)||!hay(rx))return null;const b=claroF(3,{desn:.6,limpio:2.4});if(!b)return null;const E=Math.max(.74,b.r/3);let q=frente(b,2.4),L=null;
  const f=[coseno(q),seno(q)],l0=[-f[1],f[0]];
  // por qué lado llega cada familia: el que tenga más sitio, para el grande
  const da=entrada(b,Math.atan2(l0[1],l0[0]),1.4*E,4.5),db=entrada(b,Math.atan2(-l0[1],-l0[0]),1.4*E,4.5),s=db>=da?1:-1,l=[l0[0]*s,l0[1]*s],pl=(u,v)=>[b.x+(l[0]*u+f[0]*v)*E,b.z+(l[1]*u+f[1]*v)*E],M=M2={b,ca:q,E,f,l,pl,cola:[],fig:[id,rx],dura:66,ent:s>0?da:db,sal:s>0?db:da};
  [[1.35,-1.25,.6],[1.1,.02,.68],[1.35,1.28,.6]].forEach(([u,v,k],i)=>M.cola.push({k:id,t:.6+i*1.1,i,p:[u,v],e:k*E}));[[2.7,-.5,.27],[2.75,.6,.24]].forEach(([u,v,k],i)=>M.cola.push({k:id,t:4+i*.9,i,p:[u,v],e:k*E,cr:1}));
  M.cola.push({k:rx,t:12,i:0,p:[-1.75,0],e:.72*E});M.cola.push({k:rx,t:30,i:1,p:[-2.0,.95],e:.25*E,cr:1});return M},
 llega(q,M){const R=q.k=='tyrannosaurus',s=R?-1:1,D=R?Math.max(1.9*M.E,Math.min(M.sal,5.2)):Math.max(2.2*M.E,Math.min(M.ent,5.2)),x=M.b.x+M.l[0]*s*D+M.f[0]*(q.p[1]*.5)*M.E,z=M.b.z+M.l[1]*s*D+M.f[1]*(q.p[1]*.5)*M.E,p=M.pl(...q.p),g=nace(M,q.k,x,z,{a:haciaQ(x,z,p[0],p[1]),k:q.e,baby:0},{i:q.i,p,cr:q.cr?1:0,w:q.i*1.9+(q.cr?.7:0),en:[x,z],u:q.p[0],v:q.p[1]});puff(x,g.y+.5,z,'#a6d868',q.cr?5:10);if(R){if(q.cr)M.rc=g;else{M.rx=g;for(const o of M.g)if(o.s.id=='triceratops')emo('!',o);UI.sfx.bad?.()}}else if(q.cr&&!q.i)M.tc=g},
 cada(sp,M){const T=M.t,b=M.b;publico(M,sp,4.2*M.E,{hasta:40,lado:b.a??M.ca,max:1.7});{const q=M.lj=!M.lj,u=q?1:-1;despeja(M,sp,b.x+M.l[0]*u*1.3*M.E,b.z+M.l[1]*u*1.3*M.E,1.9*M.E)}
  if(T>40.5&&!M.co){M.co=1;for(const g of[M.tc,M.rc])if(vivo(g))emo('h',g);UI.sfx.rare?.()}if(T>42.5&&!M.c2){M.c2=1;for(const g of M.g)if(vivo(g)&&!g.mom.cr)emo('h',g)}},
 paso(g,sp,dt,M){const m=g.mom,T=M.t,E=M.E,k=Math.min(1,dt*8),z=g.s.z*g.k,R=g.s.id=='tyrannosaurus',izq=haciaQ(0,0,-M.l[0],-M.l[1]),der=haciaQ(0,0,M.l[0],M.l[1]);m.t+=sp;limpia(g);
  const ir=(x,Z,v,r=5)=>{const dx=x-g.x,dz=Z-g.z,d=Math.hypot(dx,dz);if(d>.05){const w=Math.min(d,v*sp);gira(g,Math.atan2(-dz,dx),5,dt);g.x+=dx/d*w;g.z+=dz/d*w;anda(g,sp,dt,v,r/Math.max(.35,z))}else anda(g,sp,dt,0);suelo(g,dt);g.pit+=(0-g.pit)*k;g.nod+=(0-g.nod)*k;g.yaw+=(0-g.yaw)*k;g.rol+=(0-g.rol)*k;g.lift=0;return d},
   quieto=(a,nod=0,yaw=0,pit=0)=>{anda(g,sp,dt,0);suelo(g,dt);gira(g,a,3.5,dt);g.nod+=(nod-g.nod)*Math.min(1,dt*5);g.yaw+=(yaw-g.yaw)*Math.min(1,dt*4);g.pit+=(pit-g.pit)*Math.min(1,dt*5);g.rol+=(0-g.rol)*k;g.lift=0},
   adios=t=>{if(T<t)return false;if(ir(m.en[0],m.en[1],m.cr?1.9:1.45)<.12){g.dead=1;puff(g.x,g.y+.4,g.z,'#a6d868',m.cr?5:9)}return true};
  if(R&&m.cr){// la cría del tiranosaurio llega corriendo, se para en seco y se hace amiga
   if(T>47){adios(47);return}const n=M.pl(-.34,.95);if(T<34){if(ir(...m.p,2.1)<.08)quieto(der,-.1+.1*seno(T*3),.4*seno(T*2));return}if(T<36.5){quieto(der,.1,.3*seno(T*3),0);g.lift=Math.abs(seno(T*6))*.05;return}if(ir(n[0],n[1],.62)<.05){const h=T>40.5?Math.abs(seno((T-40.5)*5))*.13:0;quieto(der,T>40.5?-.1:.15,.2*seno(T*2.4),0);g.lift=h}return}
  if(R){if(T>48){adios(48);return}if(!m.f){if(ir(...m.p,1.5)<.06){m.f=1;m.t=0}const n=Math.floor(g.wk/PI);if(n!=m.pa){m.pa=n;puff(g.x,g.y+.05,g.z,'#efdcc0',2)}return}
   // dos rugidos, y luego se queda mirando a su cría
   const ru=t=>T>t&&T<t+3.4?sstep(t,t+.7,T)*(1-sstep(t+2.7,t+3.4,T)):0,r=Math.max(ru(17.5),ru(24.5));if(r>.75&&!m.ru){m.ru=1;puff(g.x+coseno(g.a)*z*.7,g.y+z*.75,g.z-seno(g.a)*z*.7,'#fff3d0',9)}if(r<.1)m.ru=0;
   if(T<30){const at=sstep(28,29.5,T);quieto(der,r?-.42*r+.02*seno(T*32)*r:.12+.05*seno(T*1.6),r?0:.22*seno(T*.9),.1*r);const x=m.p[0]-M.l[0]*.25*at*E,Z=m.p[1]-M.l[1]*.25*at*E;g.x+=(x-g.x)*k*.4;g.z+=(Z-g.z)*k*.4}
   else quieto(der-.25*(M.ca!=null?Math.sign(seno(wrap(-M.ca-der)))*-1:0),.34,.25*seno(T*.7),.04);return}
  if(m.cr){// crías: comen, corren a esconderse y una se asoma
   if(T>50){adios(50+m.i*.6);return}const esc=M.pl(2.45,m.i?.55:-.35);if(T<13.5){if(ir(...(m.f?[g.x,g.z]:m.p),1.5)<.06){m.f=1;quieto(izq+m.w,.45+.12*seno(T*4+m.w),.15*seno(T+m.w))}return}
   if(!m.i&&T>34){const n=M.pl(.3,.95),q=M.pl(1.95,.66),A=M.pl(1.35,.66);if(!m.as){if(ir(...q,.95)<.08)m.as=1;return}if(m.as==1){if(ir(...A,.8)<.08)m.as=2;return}if(ir(...n,.7)<.05){const h=T>40.5?Math.abs(seno((T-40.5)*5+1.4))*.11:0;quieto(izq,T>40.5?-.05:.2,.2*seno(T*2),0);g.lift=h}return}
   if(ir(...esc,2.2)<.07){quieto(izq,-.05,.45*seno(T*1.7+m.w),0);g.lift=T<30?.012*seno(T*38):0}return}
  // los mayores: pastan, forman el muro, resoplan y al final bajan la guardia
  if(T>51){adios(51+m.i*.8);return}if(T<13.6){if(!m.f){if(ir(...m.p,1.3)<.07)m.f=1}else quieto(izq+(m.i-1)*.8+.5,.42+.1*seno(T*3+m.w),.12*seno(T*.8+m.w));return}
  if(m.f<2){if(ir(...m.p,1.5)<.06||T>17){m.f=2;puff(g.x,g.y+.1,g.z,'#efdcc0',5)}return}
  const cu=(T+m.i*1.35)%4.2,em=T<31&&cu<1.1?seno(cu/1.1*PI):0,cal=sstep(38,41,T);if(em>.6&&!m.pi){m.pi=1;puff(g.x-M.l[0]*z*.35,g.y+.05,g.z-M.l[1]*z*.35,'#efdcc0',6)}if(em<.1)m.pi=0;
  g.x+=(m.p[0]-M.l[0]*em*.26*E-g.x)*Math.min(1,dt*6);g.z+=(m.p[1]-M.l[1]*em*.26*E-g.z)*Math.min(1,dt*6);quieto(izq-(m.i-1)*.12*(izq>0?1:1),lerp(.34-.5*em,.1,cal),lerp(.1*seno(T*5+m.w),(m.i-1)*-.3+.1*seno(T),cal),.05*em);if(em>.05){g.wk+=sp*5;g.mv+=(.6-g.mv)*k}},
 mira(M){view.td=.26;view.tel=.27},cam(p,M){ojo(p,M,[5.4,6.2,7.2],{r:1.9,alto:1.3,mira:.75,pref:M.ca,peso:.24})}};

// ---------- Mar prehistórico: la cita de los gigantes ----------
// Una ballenita y su madre nadan entre arenques. Llegan los tres gigantes, uno a uno, y se ponen a dar vueltas a su alrededor
const movil=()=>innerWidth<700,GIG=['mosasaurus','livyatan','megalodon'],SALE=[42,46.2,50.4],DS=3;
MOM2.cit={al:.6,hora:[.05,.42],txt:['La cita de los gigantes','Mosasaurio, leviatán y megalodón: los tres reyes del mar, dando vueltas juntos. En la vida real nunca se vieron, porque cada uno vivió en su época.','Cada gigante vuelve a su tiempo. La ballenita ya tiene una historia que contar.'],
 que:g=>{const T=M3?.t||0,m=g.mom;return m.r!=null&&m.gi?T>SALE[m.i]-1&&T<SALE[m.i]+DS+.5?'¡saltando fuera del agua!':T>56?'volviendo a su época':'dando vueltas con los otros gigantes':g.s.id=='piscobalaena'?m.cr?(T>28&&T<39?'conociendo al megalodón':'pegada a su madre'):'vigilando a su cría':'nadando en remolino'},
 arma(){if(!GIG.every(hay))return null;const R=5.1;let b=null,bv=-99;for(let i=0;i<600;i++){const p=pickSpot('sea'),x=p[0],z=p[2];if(!dentro(x,z,.6))continue;let h=0,mal=0;for(let k=0;k<14;k++){const a=k*T2/14,X=x+coseno(a)*R,Z=z+seno(a)*R;if(!dentro(X,Z,.88)){mal=1;break}h=Math.max(h,A.h(X,Z)+10)}if(mal)continue;const v=-h+z*.05-Math.abs(x)*.02+Math.random()*.4;if(v>bv){bv=v;b={x,z,y:0,f:A.h(x,z)}}}if(!b)return null;
  const M=M3={b,R,w:.36,cola:[],fig:['megalodon','mosasaurus','livyatan'],dura:66,G:[]};const pe=hay('xyne')?movil()?14:22:0;for(let i=0;i<pe;i++)M.cola.push({k:'xyne',t:.4+i*.1,i});if(hay('piscobalaena')){M.cola.push({k:'piscobalaena',t:1.2,i:0});M.cola.push({k:'piscobalaena',t:1.7,i:1,cr:1})}GIG.forEach((k,i)=>M.cola.push({k,t:7+i*4.2,i,gi:1}));return M},
 llega(q,M){const b=M.b;if(q.gi){// entra desde fuera, justo delante de su hueco en el corro
   const u=M.w*q.t+q.i*T2/3-.95;let r=M.R;for(let e=M.R;e<M.R+6;e+=.4){const x=b.x+coseno(u)*e,z=b.z+seno(u)*e;if(!dentro(x,z,.9)||A.h(x,z)>-2.4)break;r=e}const x=b.x+coseno(u)*r,z=b.z+seno(u)*r,g=nace(M,q.k,x,z,{a:haciaQ(x,z,b.x+coseno(u+.9)*M.R,b.z+seno(u+.9)*M.R),k:.02,baby:0},{i:q.i,gi:1,r,r0:r,e:[.96,.86,.88][q.i]});g.y=-2.3;M.G[q.i]=g;for(const o of M.g)if(o.s.id=='piscobalaena')emo('!',o);UI.sfx.rare?.();puff(x,-1.6,z,'#d9f8ff',14);return}
  const a=q.i*2.4,g=nace(M,q.k,b.x+coseno(a)*(q.k=='xyne'?2:.8),b.z+seno(a)*(q.k=='xyne'?2:.8),{y:-2,a:0,baby:0,k:q.k=='xyne'?1:q.cr?.4:.82},q.k=='xyne'?{i:q.i,r:rnd(1.7,2.7),h:rnd(-.7,.7),w:rnd(.75,1)}:{i:q.i,cr:q.cr?1:0,u:q.cr?-.5:0});if(q.k!='xyne')M[q.cr?'cria':'ma']=g},
 cada(sp,M){const T=M.t;
  // los demás grandotes dejan sitio
  if((M.dp=(M.dp??.3)-sp)<0){M.dp=.5;for(const l of G.agents){if(l.s.t=='p'||l.mom||l.vis||l.dead||l.s.zone!='sea'||l.s.z<1.3||l.despT>T)continue;const dx=l.x-M.b.x,dz=l.z-M.b.z,d=Math.hypot(dx,dz);if(d>M.R+2.4)continue;l.despT=T+5;l.sl=0;const e=Math.atan2(dz,dx);for(const o of[0,.5,-.5,1,-1,1.6,-1.6]){const q=M.R+4.5;if(goTo(l,M.b.x+coseno(e+o)*q,M.b.z+seno(e+o)*q,()=>to(l,'quieto',rnd(3,7)),1.4))break}}}
  if(T>33.4&&!M.co){M.co=1;for(const g of[M.cria,M.G[2]])if(vivo(g))emo('h',g);UI.sfx.rare?.()}if(T>35.2&&!M.c2){M.c2=1;for(const g of[M.ma,...M.G])if(vivo(g))emo('h',g)}if(T>54&&!M.c3){M.c3=1;for(const g of M.g)if(vivo(g)&&g.s.id!='xyne')emo('h',g)}},
 paso(g,sp,dt,M){const m=g.mom,b=M.b,T=M.t,z=g.s.z*g.k,fondo=(x,Z)=>A.h(x,Z)+.42*z;m.t+=sp;limpia(g);g.mv=g.flap=1;g.nod=g.yaw=g.lift=0;
  // nada hacia un punto en las tres dimensiones, sin pararse en seco
  const nada=(x,y,Z,v,q=3)=>{const dx=x-g.x,dy=y-g.y,dz=Z-g.z,h=Math.hypot(dx,dz),d=Math.hypot(h,dy)||.001,k=Math.min(d,v*sp)/d;g.x+=dx*k;g.y+=dy*k;g.z+=dz*k;if(h>.12)gira(g,Math.atan2(-dz,dx),q,dt);g.pit+=(clamp(Math.atan2(dy,h+.8),-.6,.6)-g.pit)*Math.min(1,dt*3);g.rol+=(0-g.rol)*Math.min(1,dt*3);return d};
  if(g.s.id=='xyne'){m.a=(m.a??m.i*2.4)-sp*m.w*.8;const fin=T>57?(T-57)*1.3:0,r=m.r+.25*seno(m.t*.8+m.i)+fin,x=b.x+coseno(m.a)*r,Z=b.z+seno(m.a)*r,k=Math.min(1,dt*4);g.x+=(x-g.x)*k;g.z+=(Z-g.z)*k;g.y+=(Math.max(fondo(x,Z),-2+m.h+.2*seno(m.t+m.i))-g.y)*k;gira(g,-m.a+PI/2,8,dt);g.wk+=sp*14;g.pit=0;g.rol=-.2;if(T>61||fin&&!dentro(g.x,g.z,.9))g.dead=1;return}
  g.wk+=sp*(m.gi?3.2:m.cr?7:4.4);
  if(m.gi){const S=SALE[m.i],e=(T-S)/DS;g.k=m.e*sstep(0,1.3,m.t)*(m.adi?1-sstep(4.2,5.6,m.adi):1);if(g.k<.02)g.k=.02;
   if(T>56+m.i*.7){m.adi=(m.adi||0)+sp;const u=m.uf??=Math.atan2(g.z-b.z,g.x-b.x)+.7;nada(b.x+coseno(u)*(M.R+m.adi*2.2),Math.max(fondo(g.x,g.z),-2.8),b.z+seno(u)*(M.R+m.adi*2.2),2.3,2);if(m.adi>5.6||!dentro(g.x,g.z,.9)){puff(g.x,g.y,g.z,'#d9f8ff',14);g.dead=1}return}
   const u=M.w*T+m.i*T2/3;m.r+=(M.R-m.r)*Math.min(1,sp*.55);const x=b.x+coseno(u)*m.r,Z=b.z+seno(u)*m.r,ll=sstep(0,4,m.t),k=Math.min(1,dt*(1+5*ll));g.x+=(x-g.x)*k;g.z+=(Z-g.z)*k;gira(g,-u-PI/2,2+3*ll,dt);let y=Math.max(fondo(x,Z),-2.5-.35*m.i*(m.i==1?1:.3)+.28*seno(T*.7+m.i*2)),p=.1*seno(T*.7+m.i*2+1),ro=-.22;
   // el gran salto: sale entero, gira un poco en el aire y cae con un chapuzón
   if(e>-.35&&e<1.2){const y1=y;if(e<0){p=-.35*seno((e+.35)/.35*PI);y=Math.max(fondo(x,Z),y1-.4*seno((e+.35)/.35*PI))}else if(e<=1){y=y1+(.62*z+.35-y1)*seno(e*PI);p=.98*coseno(e*PI);ro=-.22+(m.i%2?-.5:.5)*seno(e*PI)}g.y+=(y-g.y)*Math.min(1,dt*14);const f=g.y>-.1*z;if(f!=!!m.f){m.f=f?1:0;splash(g,26);puff(g.x+.6*coseno(g.a),.05,g.z-.6*seno(g.a),'#ffffff',18);if(!f)UI.sfx.drop?.()}}else g.y+=(y-g.y)*Math.min(1,dt*2);
   g.pit+=(p-g.pit)*Math.min(1,dt*7);g.rol+=(ro-g.rol)*Math.min(1,dt*3);return}
  // la madre da vueltas en el centro; la cría va pegada a ella hasta que le puede la curiosidad
  if(T>58){m.v=(m.v||0)+sp;const u=m.uf??=Math.atan2(-b.z,-b.x)+(m.cr?.12:0);nada(b.x+coseno(u)*(1+m.v*2),Math.max(fondo(g.x,g.z),-1.6),b.z+seno(u)*(1+m.v*2),m.cr?2.3:2.05);if(m.v>5||!dentro(g.x,g.z,.9)){puff(g.x,g.y,g.z,'#d9f8ff',8);g.dead=1}return}
  if(!m.cr){m.u+=sp*.55;const r=1.15;nada(b.x+coseno(m.u+.4)*r,-1.75+.2*seno(T*.6),b.z+seno(m.u+.4)*r,1.3,4);return}
  const am=M.G[2],ma=M.ma;if(T>28&&T<38.5&&vivo(am)){// se planta delante del hocico del megalodón y nadan juntos un rato
   const zz=am.s.z*am.k,c=coseno(am.a),s=-seno(am.a),L=.78*zz+.55*z,lado=-.5;const x=am.x+c*L*.9-s*lado,Z=am.z+s*L*.9+c*lado,d=Math.hypot(x-g.x,Z-g.z);nada(x,am.y+.1+.16*seno(T*2.2),Z,d>2?3.6:2.6,6);if(d<.7){gira(g,am.a+(T<35.5?1.9:0),6,dt);g.nod=T<35.5?.18*seno(T*7):0}return}
  if(vivo(ma)){const zz=ma.s.z*ma.k,c=coseno(ma.a),s=-seno(ma.a),lado=.36*zz+.1;nada(ma.x+c*.1-s*lado,ma.y-.12+.12*seno(T*1.7),ma.z+s*.1+c*lado,m.t>30?3:1.9,6)}},
 mira(M){view.td=movil()?.5:.36;view.tel=.3},cam(p,M){agua2(p,M,[9,10.2,11.6],.95,-.35)}};

// ---------- Era de Hielo: el tobogán de los mamuts ----------
// Las crías suben por detrás de una loma de nieve y se tiran de una en una. A la tercera le da miedo, y al final se apunta alguien más
const TOB={H:1.15,ini:9,paso:3.4,vuelta:17,sus:6.5,
 // altura de la loma a lo largo del tobogán, en unidades del momento
 y:u=>TOB.H*(u<-1.45?sstep(-3.45,-2.05,u):1-sstep(-1.75,1.25,u)*.985)+.02,
 geo(M){const{E,l,f,b}=M,B=new Clay,N=innerWidth<700?46:70,K=22,g=new THREE.BufferGeometry,p=[],c=[],ix=[],k=new THREE.Color;for(let i=0;i<=N;i++)for(let j=0;j<=K;j++){const u=-3.6+5.5*i/N,v=-1.02+2.04*j/K,an=.44+.1*Math.sin(u*3),w=Math.abs(v),x=b.x+(l[0]*u+f[0]*v)*E,z=b.z+(l[1]*u+f[1]*v)*E,bj=M.base(u),q=(1-sstep(an,1.0,w))*sstep(-3.6,-3.35,u)*(1-sstep(1.45,1.88,u)),ca=u>-1.5?sstep(-1.5,-1.1,u)*(1-sstep(.9,1.4,u)):0,bo=ca*(.1*sstep(.2,.42,w)*(1-sstep(.44,.62,w))-.05*(1-sstep(.0,.3,w))),y=lerp(A.h(x,z)-.09,bj+(TOB.y(u)+bo+.012*Math.sin(u*9+v*7)*(1-ca))*E,q);p.push(x-b.x,y-b.y,z-b.z);
   k.set('#f6fcff');mixc(k,'#a8dcf6',ca*(1-sstep(.16,.36,w))*.85);mixc(k,'#c4e4f4',sstep(.55,.95,w)*.7);if(u<-2)mixc(k,'#bcdff2',.6*sstep(.3,.9,Math.sin(u*17))*(1-sstep(.2,.4,w)));c.push(k.r,k.g,k.b)}
  for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*(K+1)+j;ix.push(a,a+1,a+K+1,a+1,a+K+2,a+K+1)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(((N>>1)*(K+1)+(K>>1)))<0){for(let q=0;q<ix.length;q+=3){const t=ix[q];ix[q]=ix[q+1];ix[q+1]=t}g.setIndex(ix);g.computeVertexNormals()}B.geo(g,'#ffffff',{rough:.7,glow:.06});for(let q=0;q<c.length;q++)B.c[q]=c[q];return B.build()},
 pila(){const B=new Clay;B.sculpt([P([0,.12,0],[.62,.3,.56],'#fafdff'),P([.3,.1,.18],[.3,.24,.3],'#fafdff'),P([-.24,.12,-.2],[.32,.26,.3],'#fafdff'),P([.08,.3,-.04],[.3,.2,.28],'#fafdff')],{res:44,k:.1,rough:.8,glow:.06,paint(k,x,y,z,a,n){mixc(k,'#bfe2f4',sstep(.25,-.1,n)*.8)}});for(let i=0;i<7;i++){const a=i*2.4;B.ball([Math.cos(a)*.68,.06,Math.sin(a)*.62],[.09+.02*(i%3),.08,.09],'#eef8ff',{seg:9})}return B.build()}};
MOM2.tob={al:.2,hora:[.05,.4],txt:['El tobogán de los mamuts','Las crías de mamut han descubierto que la loma nevada resbala. Suben por detrás y se tiran de una en una.','La nieve se deshace y cada cría vuelve con los suyos. La que más miedo tenía ya está preguntando cuándo se repite.'],
 que:g=>{const T=M4?.t||0,m=g.mom;return m.gato?(T>50?'haciendo amigos nuevos':'mirando a ver si le dejan jugar'):m.ma?m.ma>1?'esperando abajo con la trompa llena de nieve':'vigilando desde arriba':m.i==2&&M4?.sus?'pensándoselo mucho':m.f=='baja'?'¡bajando a toda velocidad!':m.f=='sube'?'subiendo otra vez':'sacudiéndose la nieve'},
 arma(){const id='mammuthus',rx='smilodon';if(!hay(id))return null;const b=claroF(3.4,{desn:.65,limpio:2.4});if(!b)return null;const E=Math.max(.7,b.r/3.5),q=frente(b,2.4),f=[coseno(q),seno(q)],l0=[-f[1],f[0]],da=entrada(b,Math.atan2(l0[1],l0[0]),1.6*E,4.5),db=entrada(b,Math.atan2(-l0[1],-l0[0]),1.6*E,4.5),s=db>=da?1:-1,l=[l0[0]*s,l0[1]*s],pl=(u,v)=>[b.x+(l[0]*u+f[0]*v)*E,b.z+(l[1]*u+f[1]*v)*E],ab=[];
  // la línea del suelo bajo la loma, suavizada
  for(let j=0;j<=44;j++){let h=0;for(let d=-2;d<3;d++){const p=pl(-3.8+j*.18+d*.2,0);h+=A.h(p[0],p[1])/5}ab.push(h)}
  const M=M4={b,ca:q,E,f,l,pl,cola:[],fig:hay(rx)?[id,rx]:[id],dura:74,ent:Math.min(s>0?db:da,5.4),sal:Math.min(s>0?da:db,5.4),base:u=>{const x=Math.max(0,Math.min(43.99,(u+3.8)/.18)),j=x|0;return lerp(ab[j],ab[j+1],x-j)}};b.y??=A.h(b.x,b.z);
  M.loma=pon(M,TOB.geo(M),b.x,b.y,b.z);const o=pl(1.95,0);M.pi=pon(M,TOB.pila(),o[0],M.base(1.95)-.03,o[1],E,Math.atan2(-l[1],l[0]));M.loma.scale.set(1,.001,1);M.pi.scale.setScalar(.001);
  M.cola.push({k:id,t:1,i:0,p:[-1.75,-1.95],e:.6*E,ma:1,de:-1},{k:id,t:1.8,i:1,p:[1.75,-2.0],e:.54*E,ma:2,de:1});for(let j=0;j<4;j++)M.cola.push({k:id,t:3+j*1.1,i:j,p:[-3.75,.1],e:(.245-.012*(j%2)-(j==2?.022:0))*E,cr:1,de:-1});if(hay(rx))M.cola.push({k:rx,t:30,i:4,p:[-3.55,1.15],e:.25*E,cr:1,gato:1,de:-1});return M},
 llega(q,M){const D=q.de<0?Math.max(3.9*M.E,Math.min(M.ent,4.6)):Math.max(3*M.E,Math.min(M.sal,4.6)),v=q.cr?q.gato?1.3:.5:-1.6,x=M.b.x+M.l[0]*q.de*D+M.f[0]*v*M.E,z=M.b.z+M.l[1]*q.de*D+M.f[1]*v*M.E,p=M.pl(...q.p),g=nace(M,q.k,x,z,{a:haciaQ(x,z,p[0],p[1]),k:q.e,baby:0},{i:q.i,p,cr:q.cr?1:0,ma:q.ma||0,gato:q.gato||0,w:q.i*1.7,en:[x,z],f:'llega'});if(q.cr&&!q.gato)g.traje='mamutin';puff(x,g.y+.4,z,'#ffffff',q.cr?5:10);if(q.gato)M.ga=g;else if(q.cr)(M.cr??=[])[q.i]=g;else M['ma'+q.ma]=g},
 cada(sp,M){const T=M.t,E=M.E;{const e=sstep(0,2.6,T)*(1-sstep(68,72,T));M.loma.scale.y=Math.max(.001,e);const j=M.pt?T-M.pt:9,w=j<1.4?.24*Math.exp(-j*3.4)*coseno(j*15):0;M.pi.scale.set(Math.max(.001,e*E*(1+w)),Math.max(.001,e*E*(1-w*1.3)),Math.max(.001,e*E*(1+w)))}
  if(T<2.6&&Math.random()<sp*9){const p=M.pl(rnd(-3,1.5),rnd(-.5,.5));puff(p[0],M.base(0)+.4,p[1],'#ffffff',3)}
  publico(M,sp,4.6*E,{hasta:44,lado:M.ca,max:1.7});{const q=M.lj=((M.lj||0)+1)%7,p=M.pl([-2.9,-1.2,.7,2.2,-1.6,1.3,0][q],q>5?4.6:q>3?2.9:q%2?-.6:.4);despeja(M,sp,p[0],p[1],(q>3?1.9:1.6)*E)}
  // el reloj de los turnos se para mientras la tercera cría se lo piensa
  const v0=TOB.ini+2*TOB.paso+3.3;M.sus=T>v0&&T<v0+TOB.sus?T-v0:0;M.v=T-Math.max(0,Math.min(TOB.sus,T-v0))-TOB.ini;
  if(M.sus>4.6&&!M.em1){M.em1=1;emo('h',M.ma1);UI.sfx.rare?.()}if(M.sus>.5&&!M.em0){M.em0=1;emo('!',M.cr?.[2])}
  if(T>53&&!M.fi){M.fi=1;UI.sfx.rare?.();for(const g of M.g)if(vivo(g))emo(g.mom.ma?'n':'h',g)}},
 paso(g,sp,dt,M){const m=g.mom,T=M.t,E=M.E,k=Math.min(1,dt*8),z=g.s.z*g.k,del=haciaQ(0,0,M.l[0],M.l[1]),cam=haciaQ(0,0,M.f[0],M.f[1]),atr=del+PI;m.t+=sp;limpia(g);
  const cero=()=>{g.pit+=(0-g.pit)*k;g.rol+=(0-g.rol)*k},
   ir=(p,v,r=5)=>{const dx=p[0]-g.x,dz=p[1]-g.z,d=Math.hypot(dx,dz);if(d>.05){const w=Math.min(d,v*sp);gira(g,Math.atan2(-dz,dx),6,dt);g.x+=dx/d*w;g.z+=dz/d*w;anda(g,sp,dt,v,r/Math.max(.35,z))}else anda(g,sp,dt,0);suelo(g,dt);cero();g.nod+=(0-g.nod)*k;g.yaw+=(0-g.yaw)*k;g.lift=0;return d},
   quieto=(a,nod=0,yaw=0,pit=0)=>{anda(g,sp,dt,0);suelo(g,dt);gira(g,a,4,dt);g.nod+=(nod-g.nod)*Math.min(1,dt*5);g.yaw+=(yaw-g.yaw)*Math.min(1,dt*4);g.pit+=(pit-g.pit)*Math.min(1,dt*5);g.rol+=(0-g.rol)*k;g.lift=0},
   adios=t=>{if(T<t)return false;m.f='vuelve';if(ir(m.en,m.cr?1.8:1.4)<.12){g.dead=1;puff(g.x,g.y+.4,g.z,'#ffffff',m.cr?5:9)}return true},
   // encima de la loma: u es el sitio a lo largo del tobogán
   sobre=(u,v=0,lean=0)=>{const p=M.pl(u,v),q=.12,s=(TOB.y(u+q)-TOB.y(u-q)+(M.base(u+q)-M.base(u-q))/E)/(2*q);g.x=p[0];g.z=p[1];g.y+=(M.base(u)+(TOB.y(u)-.03)*E-g.y)*Math.min(1,dt*16);g.pit+=(Math.atan(s)*.85+lean-g.pit)*Math.min(1,dt*10)};
  if(m.ma){// las mayores: una arriba, empujando a la miedosa; otra abajo, echando nieve con la trompa
   if(adios(61+m.ma*.8))return;if(!m.ok){if(ir(m.p,1.35)<.07)m.ok=1;return}if(m.ma==1){const e=M.sus?sstep(3.4,4.6,M.sus)*(1-sstep(6,6.5,M.sus)):0,p=[m.p[0]+M.f[0]*e*.42*E,m.p[1]+M.f[1]*e*.42*E];g.x+=(p[0]-g.x)*Math.min(1,dt*4);g.z+=(p[1]-g.z)*Math.min(1,dt*4);quieto(cam,M.sus?.12+.3*e+.06*seno(T*3):.1+.06*seno(T*1.4),M.sus?0:.35*seno(T*.7)*(del>cam?1:-1),.05*e);return}
   const c=(T-12)%8.5,r=T>12&&(c<2.4||T>53&&T<59)?sstep(0,.5,T>53?1:c)*(1-sstep(1.9,2.4,T>53?0:c)):0;if(r>.6&&(m.r=(m.r||0)-sp)<0){m.r=.09;puff(g.x+coseno(g.a)*z*.72+rnd(-.1,.1),g.y+z*.95,g.z-seno(g.a)*z*.72+rnd(-.1,.1),'#ffffff',2)}if(r>.6&&!m.so){m.so=1;emo('n',g)}if(r<.1)m.so=0;quieto(cam+(del>cam?-1:1)*0,-.34*r+.08*seno(T*1.3)*(1-r),.2*seno(T*.8)*(1-r),.09*r);return}
  if(adios(62+m.i*.5))return;
  // turno de cada cría dentro de la vuelta
  const S=M.v-m.i*TOB.paso,n=Math.floor(S/TOB.vuelta),w=S-n*TOB.vuelta;
  if(m.gato&&n<1){m.f='mira';const P=m.p;if(!m.ok){if(ir(P,1.5)<.07)m.ok=1;return}quieto(haciaQ(g.x,g.z,...M.pl(0,0)),-.08+.06*seno(T*3),.35*seno(T*1.6));g.lift=T>38?Math.abs(seno(T*5))*.045:0;return}
  if(S<0){// esperan su turno al pie de la loma
   if(ir([...M.pl(-3.75-.05*m.i,.0+.5*m.i)],1.7)<.07){quieto(del,.05,.4*seno(T*1.8+m.w));g.lift=Math.abs(seno(T*4+m.w))*.03}return}
  if(n>1||n==1&&w>6.6){// segunda vuelta terminada: todos alrededor del montón de nieve
   m.f='fin';const L=[[.95,1.12],[1.7,1.42],[2.55,1.28],[3.1,.55],[2.1,.95]][m.i],p=M.pl(...L);if(ir(p,1.5)<.06){const h=T>53&&T<60?Math.abs(seno(T*5.4+m.w))*.13:0;quieto(haciaQ(g.x,g.z,...M.pl(1.95,-.4)),T>53?-.2:.05,.25*seno(T*2+m.w));g.lift=h;if(T>53&&(m.r=(m.r||0)-sp)<0){m.r=rnd(.4,.9);puff(g.x,g.y+z*.7,g.z,'#ffffff',2)}}return}
  if(w<3){m.f='sube';const u=lerp(-3.65,-1.62,w/3);if(w<.25&&Math.hypot(g.x-M.pl(-3.65,0)[0],g.z-M.pl(-3.65,0)[1])>.5){ir(M.pl(u,0),2.6);return}gira(g,del,7,dt);sobre(u);anda(g,sp,dt,.9,6/Math.max(.35,z));g.nod+=(0-g.nod)*k;g.yaw+=(0-g.yaw)*k;g.rol+=(0-g.rol)*k;g.lift=0;return}
  if(w<3.8){// en lo alto
   m.f='cima';const s=m.i==2&&n==0?M.sus:0;gira(g,del,6,dt);const at=s?.16*sstep(.8,1.6,s)*(1-sstep(4.4,5.6,s)):0;sobre(-1.62-at+(w-3)*.14);anda(g,sp,dt,at&&s<1.8?.5:0);g.nod+=((s?.32*seno(s*1.6)**2:.12)-g.nod)*k;g.yaw+=((s>1.6&&s<4.4?.55*seno(s*2.6):0)-g.yaw)*k;g.rol+=((s>1&&s<4.6?.02*seno(T*34):0)-g.rol)*k;g.lift=0;return}
  if(w<5.2){// ¡abajo!
   const q=(w-3.8)/1.4,u=lerp(-1.51,1.85,q*q*(1.35-.35*q));if(m.f!='baja'){m.f='baja';if(m.i==2||m.gato)emo('!',g);UI.sfx.tap?.()}gira(g,del,9,dt);sobre(u,.05*seno(q*9+m.i),.34);anda(g,sp,dt,0);g.nod+=(-.28-g.nod)*k;g.yaw+=(.2*seno(T*9)-g.yaw)*k;g.rol+=(.14*seno(q*9+m.i)-g.rol)*k;g.lift=0;if((m.r=(m.r||0)-sp)<0){m.r=.07;puff(g.x-M.l[0]*z*.35,g.y+.08,g.z-M.l[1]*z*.35,'#ffffff',2)}return}
  if(w<6.6){// de cabeza al montón
   const q=w-5.2;if(m.f!='pila'){m.f='pila';M.pt=T;puff(g.x,g.y+.35,g.z,'#ffffff',18);if(m.i==2&&n==0){emo('h',g);M.cr?.forEach((o,j)=>j!=2&&vivo(o)&&emo('n',o))}}const p=M.pl(1.88,.02*m.i);g.x+=(p[0]-g.x)*k;g.z+=(p[1]-g.z)*k;g.y+=(M.base(1.9)+(.1+.16*sstep(.4,1,q))*E-g.y)*k;anda(g,sp,dt,0);const sa=q>.55?Math.exp(-(q-.55)*2.2):0;g.rol+=(.38*sa*seno(q*30)-g.rol)*Math.min(1,dt*20);g.pit+=((q<.5?-.35:.12)-g.pit)*k;g.nod+=((q<.5?.2:-.15)-g.nod)*k;g.yaw+=(0-g.yaw)*k;g.lift=0;if(sa>.3&&Math.random()<sp*16)puff(g.x,g.y+z*.6,g.z,'#ffffff',2);return}
  // vuelta por delante hasta la cola. Si el reloj está parado, se queda mirando
  m.f='vuelve';if(M.sus){quieto(haciaQ(g.x,g.z,...M.pl(-1.6,0)),-.12,.12*seno(T*2+m.w));return}
  const R=[[2.35,.95],[1.4,1.4],[-.9,1.42],[-3,1.2],[-3.75,.35]];if(m.n!=n){m.n=n;m.q=0}const o=M.pl(...R[m.q]);if(ir(o,1.55)<.12&&m.q<4)m.q++;else if(m.q==4&&Math.hypot(o[0]-g.x,o[1]-g.z)<.1)quieto(del,.05,.3*seno(T*2))},
 mira(M){view.td=.205;view.tel=.3},cam(p,M){const m=innerWidth<700;ojo(p,M,m?[6.8,7.8,8.8]:[5.6,6.4,7.4],{r:2,alto:1.5,mira:m?.4:.7,pref:M.ca,peso:.24});if(m)p.tf=62}};
})();
