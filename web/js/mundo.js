// Relieves: cada mundo se levanta con su semilla. La semilla 0 conserva el relieve clásico de scene.js.
// Medidas en unidades base: x de -10 a 10, z de -7.6 (fondo) a 7.6 (delante, donde está la cámara).
const smax=(a,b,k=.8)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k*.25},smin=(a,b,k=.8)=>-smax(-a,-b,k);
const LOOK={
 med:{land:1,rise:3.4,dep:3.1,fall:4.6,hill:1.6,rug:.12},tai:{land:.74,rise:1.2,dep:2.9,fall:2.1,hill:1.5,rug:.17},sab:{land:.64,rise:1.1,dep:2.3,fall:.85,hill:1.6,rug:.13},
 con:{land:.68,rise:1.3,dep:2.85,fall:2.1,hill:1.5,rug:.16},art:{land:.8,rise:1.6,dep:3.1,fall:3.2,hill:2.3,rug:.1},tro:{land:.86,rise:3.6,dep:3.1,fall:6,hill:1.7,rug:.09},man:{land:.6,rise:3.2,dep:2.7,fall:3.4,hill:.5,rug:.07}};
// cuánta superficie de cada mundo es agua. En la costa manda el mar; tierra adentro solo hay ríos, charcas y lagunas
const PARTE={sab:.13,aus:.11,tai:.2,con:.21,ama:.27},PARTESH={archipielago:1.4,cabo:1.2,rio:1.05,montes:.9};
const RIBERA={sab:1,aus:1};
function relieve(id,G0){const R=azar(G0.seed^0x5bd1e995);for(let i=0;i<4;i++)R();const rn=(a,b)=>a+R()*(b-a),L0=LOOK[id],sh=G0.sh,mx=R()<.5?-1:1,p1=rn(0,6.3),p2=rn(0,6.3),f1=rn(.32,.5),am=rn(.7,1.2),nw=rn(0,40);
  const w=(x,z)=>wob(x+nw,z-nw*.7);
  if(id=='arr'){const H=[],n=sh=='cumbres'?9:sh=='arco'?4:sh=='canon'?5:6;for(let i=0;i<n;i++)H.push([-8+16*(i+.5)/n+rn(-1,1),i%2?rn(-5.6,-1.6):rn(-1,3.6),rn(.85,1.5),rn(.7,sh=='cumbres'?2.5:1.4)]);const ca=rn(-.8,.8),cx=rn(-2.4,2.4),r0=rn(5,5.8);
    return(x,z)=>{let h=-4.15+sstep(1.5,-7,z)*1.25+w(x*.5,z*.5)*.4+w(x*1.5,z*1.5)*.14;let m=0;for(const q of H)m=Math.max(m,sstep(1.75,.45,Math.hypot(x-q[0],(z-q[1])*1.1)/q[2]+w(x*1.2,z*1.2)*.35)*q[3]);h+=m;
      // canales de arena entre lomos de coral
      if(sh!='arco')h-=.55*sstep(.35,.9,Math.sin(x*.95+z*.35+p1+w(x*.4,z*.4)*2.2))*sstep(-6,1,z);
      if(sh=='canon'){const d=Math.abs((x-cx)*Math.cos(ca)+z*Math.sin(ca)+Math.sin(z*.6+p1)*.8);h+=.5-sstep(2.2,.8,d)*2}
      if(sh=='arco'){const d=Math.hypot(x*.8,(z-2.6)*1.02),b=sstep(3.4,1.2,z);h+=Math.exp(-(((d-r0-w(x,z)*.6)/1.1)**2))*2.2*b-.35*sstep(r0-.8,r0-2.4,d)}
      return clamp(h,-5.4,-1.05)}}
  if(AGUA[id]){const base=id=='abi'?-5.6:-5.3,H=[],n=sh=='cumbres'?4:sh=='arco'?1:2;for(let i=0;i<n;i++)H.push([rn(-8,8),rn(-6,-.5),rn(1.5,2.7),rn(1.2,sh=='cumbres'?3:1.9)]);const ca=rn(-.7,.7),cx=rn(-3,3),r0=rn(4.6,5.6);
    return(x,z)=>{let h=base+sstep(1,-7.4,z)*1.5+w(x*.55,z*.55)*.5+w(x*1.4,z*1.4)*.12;for(const q of H)h+=gs(x,z,q[0],q[1],q[2])*q[3];
      if(sh=='canon'){const d=Math.abs((x-cx)*Math.cos(ca)+z*Math.sin(ca)+Math.sin(z*.6+p1)*.7);h+=.8-sstep(2.1,.7,d)*2.1}
      if(sh=='arco'){const d=Math.hypot(x*.78,(z-3.2)*1.02),b=sstep(3.6,1.5,z);h+=Math.exp(-(((d-r0-w(x,z)*.5)/1.05)**2))*2.3*b}
      return clamp(h,-6.6,-1.9)}}
  if(id=='des'||id=='mon')return tierraSeca(id,sh,rn,w,mx,p1,p2);
  const cx=mx*rn(1.5,4.5),lx=mx*rn(1,4),lr=rn(1.9,2.5),isl=[];if(sh=='archipielago')for(let i=0;i<4;i++)isl.push([-7.4+i*4.9+rn(-.8,.8),(i%2?3.7:1.4)+rn(-.9,.9),rn(1.5,2.2)]);
  const rx=z=>mx*2+2.1*Math.sin(z*.42+p1)*mx,rw=z=>lerp(.85,3.9,clamp((z+7)/14,0,1));
  const char=(x,z,X,Z,q)=>Math.hypot((x-X)*.86,z-Z)-q,PZ=[];if(RIBERA[id]){const n=sh=='archipielago'?5:2;for(let i=0;i<n;i++)PZ.push(n>2?[-7+i*3.5+rn(-.7,.7),(i%2?3.4:-.6)+rn(-1.2,1.2),rn(1.1,2)]:[mx*(i?-1:1)*rn(3.6,6),rn(-1.5,3.2),rn(.9,1.4)])}
  const d0=RIBERA[id]?(x,z)=>{const e=w(x*1.2,z*1.2)*.34;let v;switch(sh){
    case'costa':v=Math.abs(z-2.4-Math.sin(x*.34+p1)*1.5)-.75-.25*Math.sin(x*.5+p2);break;
    case'bahia':v=smin(char(x,z,cx*.5,2.2,2.9),Math.max(Math.abs(x-cx*.5-Math.sin(z*.6+p1)*.8)-.5,2-z),.9);break;
    case'archipielago':v=9;for(const q of PZ)v=smin(v,char(x,z,...q),.7);break;
    case'cabo':v=Math.max(Math.abs(Math.hypot((x-lx*.6)*.8,z-2.6)-3.4)-.7,-1.2-z);break;
    case'laguna':v=Math.min(char(x,z,lx,-1.4,1.9),char(x,z,-lx*1.6,3.6,1.7));break;
    case'montes':v=smin(Math.abs(x-rx(z)*1.2)-.55-.3*Math.sin(z*.7+p2),char(x,z,PZ[0][0],PZ[0][1],1.5),.6);break;
    default:v=Math.abs(x-rx(z)*1.3)-.8-.35*Math.sin(z*.6+p2)}
    if(sh!='archipielago'&&sh!='laguna')for(const q of PZ)v=Math.min(v,char(x,z,...q)+.35);return v+e}:(x,z)=>{const e=w(x,z)*.28;switch(sh){
    case'bahia':return 3.1+Math.sin(x*f1+p1)*.5-z-6.6*Math.exp(-(((x-cx)/3.1)**2))+e;
    case'archipielago':{let v=-2+Math.sin(x*f1+p1)*.8-z;for(const q of isl)v=smax(v,q[2]-Math.hypot(x-q[0],(z-q[1])*1.1),.9);return v+e}
    case'cabo':return smax(-1.4+Math.sin(x*f1+p1)*.7-z,Math.min(2.5-Math.abs(x-cx-Math.sin(z*.6+p2)*.6),5.4-z),1.6)+e;
    case'laguna':return smin(2.5+Math.sin(x*f1+p1)*.8-z,Math.hypot((x-lx)*.85,z+2.1)-lr,.6)+e;
    case'montes':return .9+Math.sin(x*f1+p1)*am-z+e;
    case'rio':return Math.abs(x-rx(z))-rw(z)+e*.8;
    default:return .5+Math.sin(x*f1+p1)*1.1*am-z+e}};
  // la orilla se corre hasta que el agua ocupa la parte que le toca
  const FR=(id=='con'||id=='ama')&&(sh=='rio'||sh=='laguna'),kz=z=>FR?.25+.75*sstep(-5,-1.5,z):1;let sesgo=0;
  if(PARTE[id]){const V=[];for(let i=0;i<44;i++)for(let j=0;j<34;j++){const x=-10+20*i/43,z=-7.6+15.2*j/33;if(Math.hypot(x,z)<rim(Math.atan2(z,x))/ESC*.95)V.push([d0(x,z),kz(z)])}const q=PARTE[id]*(PARTESH[sh]||1);let a=-3,b=4;for(let i=0;i<18;i++){sesgo=(a+b)/2;let n=0;for(const v of V)if(v[0]+sesgo*v[1]<0)n++;if(n/V.length>q)a=sesgo;else b=sesgo}}
  const d=(x,z)=>d0(x,z)+sesgo*kz(z);
  const HL=[],nh=sh=='montes'?5:2+(R()<.5?1:0);for(let i=0,k=0;i<nh&&k<90;k++){const x=rn(-8.6,8.6),z=rn(-6.6,sh=='montes'?-1.5:-3.2);if(d(x,z)<1.7||HL.some(q=>Math.hypot(q[0]-x,q[1]-z)<2.6))continue;i++;HL.push([x,z,rn(1.5,2.5),L0.hill*rn(.6,1.15)*(x>7.5||x<-7.5?1.1:1)])}
  const cliff=id=='art'||id=='ant'?mx:0,fallR=(id=='con'||id=='ama')&&(sh=='rio'||sh=='laguna');const F=fallR?{x:sh=='rio'?rx(-4.8):lx,z:-5}:null;
  const h=(x,z)=>{const v=d(x,z);let y;if(v>0){let ri=L0.rise;if(cliff)ri=lerp(.7,3,sstep(-3,3,x*cliff));y=.02+sstep(0,ri,v)*L0.land;for(const q of HL)y+=gs(x,z,q[0],q[1],q[2])*q[3]*sstep(.4,1.7,v);y+=w(x*1.2,z*1.2)*L0.rug*sstep(.7,2.2,v);if(id=='man')y=Math.min(y,.3+sstep(1.3,3,v)*1.4)}
    else{let fl=L0.fall;if(id=='tro')y=.02-(sstep(0,2,-v)*1.15+sstep(1.8,L0.fall,-v)*(L0.dep-1.15));else y=.02-sstep(0,fl,-v)*L0.dep;y+=w(x*1.4,z*1.4)*.13*sstep(1,2.6,-v)}
    if(F){const c=sstep(-4.7,-5.25,z+Math.sin(x*1.4)*.1)*sstep(3.6,1.9,Math.abs(x-F.x));y=lerp(y,Math.max(y,2.9),c)}return y};h.fall=F;h.d=d;return h}
// Mundos sin agua: arena y roca, siempre por encima de cero. En el desierto la zona baja es un cauce seco; en la montaña la zona alta son las peñas.
function tierraSeca(id,sh,rn,w,mx,p1,p2){const G2=(x,z,q)=>gs(x,z,q[0],q[1],q[2])*q[3];
  if(id=='des'){const an=rn(-.45,.45)+(mx>0?0:Math.PI),C=Math.cos(an),S=Math.sin(an),big=sh=='dunas'?1.75:sh=='hoya'?1.35:1.05,cx=mx*rn(1,4),MS=[];
    for(let i=0,k=0;i<(sh=='mesetas'?4:sh=='canon'?2:1)&&k<60;k++){const q=[rn(-8,8),rn(-6.4,-2.2),rn(1.1,1.9),rn(1.9,3.1)];if(MS.some(o=>Math.hypot(o[0]-q[0],o[1]-q[1])<3.4))continue;MS.push(q);i++}
    const seco=z=>mx*1.2+2*Math.sin(z*.4+p1)*mx,hx=mx*rn(-2.5,2.5),hz=rn(.6,1.6);
    return(x,z)=>{const u=(x*C+z*S+Math.sin(z*.38+p2)*1.1+w(x*.4,z*.4)*.9)/(sh=='dunas'?3.7:3.2),t=u-Math.floor(u),du=t<.7?Math.pow(t/.7,1.45):1-sstep(0,1,(t-.7)/.3);
      let m=lerp(.42,1,sstep(3.5,-4,z))*(.65+.5*sstep(-.3,.4,w(x*.35+9,z*.35))),y=.62+du*big*m+w(x*1.5,z*1.5)*.05;
      // cauce seco
      const cw=sh=='canon'?1.5+.09*(z+7):sh=='dunas'?.95:1.05,cd=Math.abs(x-seco(z)),hu=sh=='hoya'?Math.hypot((x-hx)*.8,z-hz)/3.6:9,a=sh=='canon'?1.15:0;
      if(a)y+=a*sstep(cw+.3,cw+2.1,cd);y=lerp(.2+Math.abs(w(x*2,z*2))*.08,y,Math.min(sstep(cw*.5,cw+(a?1.1:1.5),cd),sstep(.55,1.2,hu)));if(sh=='hoya')y+=Math.exp(-(((hu-1.45)/.3)**2))*.7;
      for(const q of MS){const d=Math.hypot(x-q[0],(z-q[1])*1.15)+w(x*1.4,z*1.4)*.45;y=lerp(y,q[3]+.7+w(x,z)*.12,sstep(q[2]+.78,q[2]-.05,d));y+=sstep(q[2]+1.7,q[2]+.6,d)*.4*sstep(q[2],q[2]+.7,d)}
      return Math.max(.12,y)}}
  const PK=[],cx=mx*rn(3,5.5);if(sh=='valle')PK.push([-6.8,-4.6,3,3.6],[6.6,-5,2.8,3.1],[mx*1.2,-6.6,2.6,2.7]);else if(sh=='cresta')for(let i=0;i<5;i++)PK.push([-7.6+i*3.8+rn(-.6,.6),-3.4+Math.sin(i*1.3+p1)*1.1,2.3,rn(2,3.5)]);else if(sh=='circo')for(let i=0;i<6;i++){const a=Math.PI*(1.0+i/5)+rn(-.1,.1);PK.push([Math.cos(a)*7.2,-.6+Math.sin(a)*5.4,2.4,rn(2.2,3.6)])}else PK.push([-4.8*mx,-4.2,3.1,4.3],[5.2*mx,-4.8,2.9,3.6]);
  PK.push([mx*8.2,rn(-.5,1.2),2.1,1.5]);const lk=sh=='circo'?[mx*.6,.2,2.3]:[cx*(sh=='gemelos'?-.1:1),sh=='cresta'?2.8:1.2,1.5];
  return(x,z)=>{let y=.72+w(x*.7,z*.7)*.24+sstep(5,-6,z)*.4;for(const q of PK){const d=Math.hypot(x-q[0],z-q[1]),a=Math.atan2(z-q[1],x-q[0]);y+=Math.exp(-((d/q[2])**2))*q[3]*.62;const c=Math.max(0,1-d/(q[2]*.62)*(1+.16*Math.sin(a*5+q[0])+.07*Math.sin(a*11)));y+=Math.pow(c,1.15)*q[3]*.62}
    y+=Math.abs(w(x*1.9,z*1.9))*.32*sstep(1.6,3,y);const l=Math.hypot(x-lk[0],(z-lk[1])*1.25)+w(x,z)*.35;return lerp(.3,Math.max(y,.52),sstep(lk[2]-.1,lk[2]+1.25,l))}}
// a qué zona pertenece un punto de un mundo sin agua: s es la pendiente
const suelo=(id,h,s)=>id=='des'?(h>.1&&h<.44?'bank':h>.5&&h<3.6&&s<.75?'land':''):h>1.75&&h<5&&s<1.15?'bank':h>.46&&h<2&&s<.7?'land':'';
// matiz propio de cada mundo
function matiz(G0){if(!G0.seed)return null;const R=azar(G0.seed^0x2f6e2b1);R();R();return[(R()-.5)*.055,(R()-.5)*.12,(R()-.5)*.04,(R()-.5)*.018]}
const tono=(c,h,s=0,l=0)=>'#'+new THREE.Color(c).offsetHSL(h,s,l).getHexString();
Object.assign(ART,{
 con:{bg:['#ffb35c','#1d1a4a','#ff7f6a'],hill:'#2f6a4a',rim:'#ffe0a0',water:['#7fd8a8','#1f7f78'],tide:'#2a9a80',strata:['#c4683f','#a04a3a','#7a3a4a','#54285a'],
  col(c,x,z,h,n){c.set('#3f9f50');mixc(c,'#7cc653',sstep(-.1,.5,wob(x*1.7,z*1.7)));mixc(c,'#257a52',sstep(.15,.6,-wob(x*.9+3,z)));mixc(c,'#b5713f',sstep(.42,.62,wob(x*2.1+8,z*1.9))*.8);if(h<.42)mixc(c,'#c4764a',sstep(.4,.24,h));if(h<0)mixc(c,'#94604a',sstep(0,-1.2,h)*.75);if(n<.72&&h>.1)mixc(c,'#8a4a42',sstep(.75,.55,n))}},
 tro:{bg:['#5fd0f0','#1a2a6c','#ff9a7a'],hill:'#3f8f8a',rim:'#fff0c0',water:['#6ff5e4','#1590e0'],tide:'#18bcd8',strata:['#fff0cf','#f7d79a','#e8b07a','#c98468'],
  col(c,x,z,h,n){c.set('#ffedc4');mixc(c,'#ffe0a6',sstep(0,.5,wob(x*1.5,z*1.5))*.7);if(h>.36){mixc(c,'#8fd65a',sstep(.38,.56,h));mixc(c,'#5fbf57',sstep(.5,.7,h)*sstep(-.05,.45,wob(x*1.6,z*1.6)))}if(h<0){c.set('#fff2d0');mixc(c,'#ffdca4',sstep(-.2,-1.4,h));mixc(c,'#d9b8a8',sstep(-1.6,-3.2,h));mixc(c,'#f7b8b0',sstep(.2,.55,wob(x*1.6+4,z*1.6))*.45)}if(n<.72&&h>.6)mixc(c,'#8a6a70',sstep(.72,.5,n))}},
 man:{bg:['#ffc78a','#2a1f52','#ff8f8a'],hill:'#4a6a5a',rim:'#ffe6b0',water:['#a8e0b0','#2f8078'],tide:'#5aa890',strata:['#8a6a52','#a5805a','#6f5560','#4a3a58'],
  col(c,x,z,h,n){c.set('#8a6f58');mixc(c,'#a3866a',sstep(-.1,.5,wob(x*1.9,z*1.9)));mixc(c,'#6d5a52',sstep(.2,.6,-wob(x*1.1+3,z)));if(h>.4){mixc(c,'#7fa858',sstep(.42,.56,h));mixc(c,'#5a9058',sstep(.45,.6,h)*sstep(0,.45,wob(x*1.5,z*1.5)))}if(h<.05)mixc(c,'#6f6458',sstep(.05,-.6,h));if(h<-.6)mixc(c,'#5f7468',sstep(-.6,-2.2,h)*.8)}},
 oce:{bg:['#58c8f7','#14205c','#ff9c86'],hill:'#4aa0d0',rim:'#d8fbff',water:['#5fe3f0','#0f62cf'],tide:'#1580cf',deep:1,top:-1.1,strata:['#f4dcae','#d9b48c','#a98a8a','#6a6488'],
  col(c,x,z,h,n){c.set('#f7e0b0');mixc(c,'#ffeec8',sstep(0,.5,wob(x*1.6,z*1.6)));mixc(c,'#d8bd9c',sstep(.1,.6,-wob(x*.9+3,z*1.1)));if(h>-4.3)mixc(c,'#d59a94',sstep(-4.3,-3.2,h)*.7);if(h>-3.6)mixc(c,'#b07aa0',sstep(-3.6,-2.4,h)*.5);if(n<.8)mixc(c,'#8a6a8c',sstep(.82,.55,n))}},
 abi:{bg:['#1c1a4e','#16143f','#1c1a4e'],hill:'#1a1a40',rim:'#6f8cff',water:['#5a7ff0','#26348c'],tide:'#2a3588',deep:1,dark:1,top:-1.3,strata:['#5a5078','#453c68','#332c58','#241f48'],
  col(c,x,z,h,n){c.set('#6a5f88');mixc(c,'#8a7ca6',sstep(0,.5,wob(x*1.6,z*1.6)));mixc(c,'#4a4270',sstep(.1,.6,-wob(x*.9+3,z*1.1)));mixc(c,'#b8876a',sstep(.42,.62,wob(x*1.1+9,z*1.3))*.55);if(n<.8)mixc(c,'#3a3258',sstep(.82,.55,n))}}});
for(const k in ART)ART[k].h0=ART[k].h;delete ART.sab.h0;
// Prepara el aspecto de un mundo concreto: relieve, colores y una rejilla de alturas para que los animales la consulten rápido
function forjar(id,S0){const G0=genOf(WBY[id],S0||{}),A0={...ART[id],id,gen:G0};let g=G0,n=0;
  if(g.seed||!A0.h0){for(;n<14;n++){const k=n?{...g,seed:(g.seed||1)+n*104729}:g.seed?g:{...g,seed:1};const f=relieve(id,k);A0.h=(x,z)=>alza(id,f(x/ESC,z/ESC)*(AGUA[id]?1:1.12));A0.fall=f.fall;if(sirve(A0))break}}else A0.h=A0.h0;
  const m=matiz(G0);if(m){const col=A0.col,hs={};A0.col=(c,x,z,h,nn)=>{col(c,x,z,h,nn);c.offsetHSL(m[0]*.8,m[1]*.5,0)};A0.water=A0.water.map(c=>tono(c,m[2],m[1]*.4));A0.tide=tono(A0.tide,m[2]);A0.bg=A0.bg.map(c=>tono(c,m[3],0,m[1]*.2))}
  const hx=A0.h,nx=340,nz=260,X=HX+.6,Z=HZ+.6,F=new Float32Array((nx+1)*(nz+1));for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)F[i*(nz+1)+j]=hx(-X+2*X*i/nx,-Z+2*Z*j/nz);
  A0.hx=hx;A0.h=(x,z)=>{const u=clamp((x+X)/(2*X)*nx,0,nx-.001),v=clamp((z+Z)/(2*Z)*nz,0,nz-.001),i=u|0,j=v|0,a=u-i,b=v-j,k=i*(nz+1)+j;return(F[k]*(1-a)+F[k+nz+1]*a)*(1-b)+(F[k+1]*(1-a)+F[k+nz+2]*a)*b};
  A0.bot=A0.deep?-11.4:id=='des'||id=='mon'?-4.6:-7;return A0}
// comprueba que haya sitio para todos antes de dar un relieve por bueno
function sirve(a){if(AGUA[a.id])return true;if(a.id=='des'||a.id=='mon'){let l=0,b=0,n=0;for(let i=0;i<60;i++)for(let j=0;j<46;j++){const x=-HX+2*HX*i/59,z=-HZ+2*HZ*j/45;if(Math.hypot(x,z)>rim(Math.atan2(z,x))*.93)continue;n++;const h=a.h(x,z),k=suelo(a.id,h,Math.hypot(a.h(x+.2,z)-h,a.h(x,z+.2)-h)/.2);if(k=='land')l++;if(k=='bank')b++}return l/n>.36&&b/n>(a.id=='mon'?.07:.05)}let l=0,b=0,s=0,f=0,n=0;for(let i=0;i<60;i++)for(let j=0;j<46;j++){const x=-HX+2*HX*i/59,z=-HZ+2*HZ*j/45;if(Math.hypot(x,z)>rim(Math.atan2(z,x))*.93)continue;n++;const h=a.h(x,z);if(h>.46&&h<3.6)l++;if(h>.06&&h<.42)b++;if(h<-1.6)s++;if(h<-.9&&(z>.6||PARTE[a.id]))f++}const o=RIBERA[a.id]?[.5,.02,.035,.05]:PARTE[a.id]?[.4,.025,.07,.09]:a.id=='man'?[.24,.12,.13,.13]:[.33,.025,.13,.12];return l/n>o[0]&&b/n>o[1]&&s/n>o[2]&&f/n>o[3]}
// sitio llano para casas y grandes piezas de decorado
function solar(R,ok,z0=-5.8,z1=-1.2,pad=1){for(let k=0;k<400;k++){const x=(R()*2-1)*7.6*ESC,z=lerp(z0,z1,R())*ESC,h=A.h(x,z);if(!ok(h,x,z)||USED.some(u=>Math.hypot(u[0]-x,u[1]-z)<(u[2]+pad)))continue;let m=0;for(let i=0;i<8;i++)m=Math.max(m,Math.abs(A.h(x+Math.cos(i*.785)*.8*pad,z+Math.sin(i*.785)*.8*pad)-h));if(m>.34+k*.0012)continue;USED.push([x,z,pad]);return[x,h,z]}return null}
let USED=[];
// ---------- Decorado de los mundos nuevos ----------
const tejado=(b,y,w,l,h,col)=>{for(const s of[1,-1])b.leaf([-w,y,s*l*.42],[2*w,0,0],[0,h,-s*l],col,{th:.075})};
const DECO={
 con(){const lf=new Clay;for(let i=0;i<8;i++){const a=i*.785+.2,l=.4+.12*(i%2);lf.leaf([0,.03,0],[Math.cos(a)*l,.3+.1*(i%3),Math.sin(a)*l],[-Math.sin(a)*.3,0,Math.cos(a)*.3],i%2?'#2f9a4f':'#5fc04a',{th:.018})}still(lf,scat('land',58,.7,1.6));still(mata(['#3f9f50','#86cf55'],5,.3,.045,{w:.8}),scat('land',110,.6,1.2));
  still(rock('#8a4a42','#7cc653'),[...scat('land',7,.4,1.1),...scat('floor',8,.4,1)]);
  // setas y raíces tabulares
  const mu=new Clay;for(const[x,z,s]of[[0,0,1],[.16,.08,.7],[-.12,.12,.55]]){mu.tube([[x,0,z],[x,.2*s,z]],.03*s,.024*s,'#fff0dc',{n:2});mu.ball([x,.21*s,z],[.1*s,.06*s,.1*s],'#ff7a3d')}still(mu,scat('land',22,.7,1.3));
  // cabaña sobre pilotes
  const h=new Clay;for(const x of[-.55,.55])for(const z of[-.38,.38])h.tube([[x,-.3,z],[x,.42,z]],.055,.055,'#6d4633',{n:2});h.sculpt([P([0,.72,0],[.74,.4,.5],'#c98a52')],{res:46,paint(c,x,y){if(Math.sin(x*34)>.7)c.multiplyScalar(.7)}});h.ball([0,.4,0],[.86,.06,.62],'#8a5a3c');tejado(h,.86,1.02,.86,.62,'#7fa84a');tejado(h,.95,.98,.8,.6,'#98bf58');h.ball([.12,.7,.47],[.13,.24,.05],'#4a2f33');h.ball([-.34,.76,.45],[.11,.1,.04],'#ffd84f',{glow:.9});
  for(let i=0;i<4;i++)h.tube([[.02,.38-i*.12,.62+i*.1],[.26,.38-i*.12,.62+i*.1]],.025,.025,'#6d4633',{n:2});still(h,[SITE(-5.2,-3.8,-.02,1.5,.2)]);
  const F=A.fall;if(F){const pr=(x,y,z,s,r)=>[x,y,z,s,r],X=F.x*ESC,Y=F.z*ESC+1.7;still(rock('#8a4a42','#7cc653'),[pr(X-4.1,A.h(X-4.1,Y)-.1,Y,2.5,.6),pr(X+4.2,A.h(X+4.2,Y)-.1,Y,2.3,2)]);cascada(X,F.z*ESC);SOL.push([X,F.z*ESC-5,6.4])}},
 tro(){still(mata(['#5fbf57','#a4dd62'],5,.28,.045,{w:.8}),scat('land',130,.6,1.2));still(rock('#b98a86','#ffd9c0'),[...scat('land',5,.4,1),...scat('floor',9,.4,1.1)]);
  const sh=new Clay;sh.ball([0,.06,0],[.16,.07,.14],'#ffb7a8');sh.ball([.03,.09,0],[.1,.06,.09],'#fff0e0');sh.tube([[.2,.03,.16],[.3,.05,.2],[.36,.03,.16]],.05,.01,'#ffd9ef');still(sh,scat('bank',20,.6,1.1));
  const co=new Clay;for(let i=0;i<9;i++){const a=i*2.4;co.tube([[0,0,0],[Math.cos(a)*.14,.22,Math.sin(a)*.14],[Math.cos(a)*.26,.4+.1*(i%3),Math.sin(a)*.26]],.06,.045,['#ff7fa6','#ffb04f','#b08af5'][i%3])}still(co,scat('floor',14,.5,1));
  // casita sobre el agua o en tierra, con techo de palma, y una canoa
  const h=new Clay;for(const x of[-.6,.6])for(const z of[-.42,.42])h.tube([[x,-1.1,z],[x,.42,z]],.05,.05,'#8a5f45',{n:2});h.ball([0,.42,0],[.95,.06,.7],'#a87850');h.sculpt([P([0,.74,-.04],[.68,.4,.46],'#fff1d6')],{res:40});tejado(h,.92,.98,.86,.62,'#d9a752');tejado(h,1.0,.92,.78,.6,'#f0c56a');h.ball([.1,.72,.42],[.13,.24,.05],'#2fa9b8');h.ball([-.32,.78,.4],[.11,.1,.04],'#ffd84f',{glow:.9});h.ball([.42,.78,.4],[.11,.1,.04],'#ffd84f',{glow:.9});
  still(h,[SITE(-5.4,-4,.1,1.5,.25)]);const ca=new Clay;ca.sculpt([P([0,.1,0],[.8,.17,.22],'#ff7a5a'),P([0,.24,0],[.66,.14,.15],'#8a4a3a',{k:.02})],{res:44,k:.02,paint(c,x,y){if(y>.13&&y<.17)c.set('#fff0d8')}});ca.tube([[-.4,.26,-.1],[.35,.3,.3]],.025,.025,'#e8c08f');ca.ball([.42,.3,.34],[.14,.03,.07],'#e8c08f');const p=pickSpot('bank');still(ca,[[p[0],p[1]-.02,p[2],1.25,Math.random()*6.3]])},
 man(){still(mata(['#6a9a55','#9cc060'],5,.3,.045,{w:.8}),scat('land',90,.6,1.1));still(rock('#7d7068','#a8b88a'),[...scat('land',4,.4,.8),...scat('floor',7,.4,.9)]);
  // neumatóforos: raíces que respiran, y montículos de cangrejo
  const ne=new Clay;for(let i=0;i<9;i++){const a=i*2.4,r=.07*Math.sqrt(i)*1.9;ne.tube([[Math.cos(a)*r,-.04,Math.sin(a)*r],[Math.cos(a)*r*1.05,.12+.07*(i%3),Math.sin(a)*r*1.05]],.026,.014,i%2?'#a08468':'#7d6450',{n:2})}still(ne,scat('bank',70,.7,1.4));const mo=new Clay;mo.sculpt([P([0,.03,0],[.16,.09,.16],'#7a614e'),P([0,.1,0],[.05,.05,.05],'#4a3a38',{k:.01})],{res:20,k:.03});still(mo,scat('bank',22,.6,1.1));
  const ro=new Clay;for(let i=0;i<5;i++){const a=i*1.257+.3;ro.tube([[0,.62,0],[Math.cos(a)*.22,.5,Math.sin(a)*.22],[Math.cos(a)*.42,-.1,Math.sin(a)*.42]],.05,.035,'#8a6450')}ro.tube([[0,.5,0],[.05,1.05,0]],.08,.05,'#8a6450',{n:3});for(let i=0;i<6;i++){const a=i*1.05;ro.leaf([.05,1,0],[Math.cos(a)*.42,.16,Math.sin(a)*.42],[-Math.sin(a)*.2,0,Math.cos(a)*.2],i%2?'#4f9a5a':'#7fba58',{th:.03})}still(ro,scat('bank',12,.6,1.05));
  // caseta de pescadores con pasarela
  const h=new Clay;for(const x of[-.6,.6])for(const z of[-.42,.42])h.tube([[x,-1.2,z],[x,.5,z]],.05,.05,'#6d5344',{n:2});h.ball([0,.5,0],[.95,.06,.7],'#8a6a52');h.sculpt([P([0,.82,-.06],[.62,.38,.44],'#e8785a')],{res:42,paint(c,x,y){if(Math.sin(y*46)>.75)c.multiplyScalar(.75)}});tejado(h,.98,.84,.8,.5,'#6a8fa8');h.ball([.1,.78,.38],[.12,.22,.05],'#4a3038');h.ball([-.28,.84,.36],[.1,.1,.04],'#ffd84f',{glow:.9});for(let i=0;i<9;i++)h.ball([-.1+i*.0,.5-.02*i,.78+i*.17],[.22,.03,.075],i%2?'#a5805f':'#8a6a52');for(const z of[1.1,1.7,2.2])for(const x of[-.28,.1])h.tube([[x,-1.1,z],[x,.48,z]],.03,.03,'#6d5344',{n:2});h.ball([.72,.68,.46],[.06,.08,.06],'#ffdf6a',{glow:1});still(h,[SITE(-4,-2.6,.05,1.4,.1)])},
 oce(){still(rock('#8a6a8c','#d8a0b4'),[...scat('floor',20,.5,1.5)]);const co=new Clay;for(let i=0;i<9;i++){const a=i*2.4;co.tube([[0,0,0],[Math.cos(a)*.14,.26,Math.sin(a)*.14],[Math.cos(a)*.28,.46+.1*(i%3),Math.sin(a)*.28]],.065,.045,['#ff6f8f','#ffa04f','#a07af0'][i%3])}still(co,scat('floor',18,.6,1.2));
  still(mata(['#3f9f7a','#8fce6a'],6,.42,.045,{w:1}),scat('floor',70,.6,1.4));const st=new Clay;for(let i=0;i<5;i++){const a=i*1.257;st.tube([[0,.05,0],[Math.cos(a)*.2,.035,Math.sin(a)*.2]],.06,.025,'#ff8a5a')}still(st,scat('floor',12,.6,1.1));
  // pecio
  const b=new Clay;b.sculpt([P([0,.28,0],[1.5,.52,.5],'#a5684a'),P([1.35,.5,0],[.5,.36,.3],'#a5684a'),P([0,.82,0],[1.35,.4,.38],'#5a3a48',{k:.02})],{res:62,k:.1,paint(c,x,y,z){if(y<.62&&Math.sin(y*30)>.6)c.multiplyScalar(.7);mixc(c,'#7fb08a',sstep(.2,.55,wob(x*3,z*3+y*2))*.6)}});b.tube([[-.2,.4,0],[-.28,1.75,.05]],.07,.05,'#8a5a44');b.tube([[-.75,1.3,0],[.28,1.36,.05]],.04,.03,'#8a5a44');b.tube([[1.7,.7,0],[2.4,1.0,0]],.05,.03,'#8a5a44');b.leaf([-.22,1.32,.03],[.45,-.05,0],[0,-.5,.06],'#fff0d8',{th:.02});b.ball([.5,.3,.5],[.13,.13,.04],'#ffd84f');b.ball([-.2,.3,.51],[.13,.13,.04],'#ffd84f');b.ball([-.9,.32,.43],[.13,.13,.04],'#ffd84f');const s=SITE(-4,-3,-.12,1.5,.35,1.5);if(s){const m=still(b,[s]);dummy.position.set(s[0],s[1],s[2]);dummy.rotation.set(.16,s[4],.12);dummy.scale.setScalar(s[3]);dummy.updateMatrix();m.setMatrixAt(0,dummy.matrix)}
  // ancla y cofre
  const an=new Clay;an.tube([[0,.1,0],[0,1,0]],.06,.05,'#7d88a8',{n:3});an.tube([[-.4,.42,0],[-.24,.14,0],[0,.06,0],[.24,.14,0],[.4,.42,0]],.05,.05,'#7d88a8');an.tube([[-.24,.84,0],[.24,.84,0]],.04,.04,'#7d88a8',{n:2});an.ball([0,1.08,0],[.12,.12,.04],'#7d88a8');still(an,scat('floor',1,1,1.2));const cf=new Clay;cf.sculpt([P([0,.18,0],[.34,.2,.22],'#b5744a'),P([0,.36,-.05],[.34,.16,.2],'#c98a52',{k:.02})],{res:34,k:.03,paint(c,x){if(Math.abs(Math.abs(x)-.18)<.04)c.set('#ffd05a')}});for(let i=0;i<7;i++)cf.ball([-.2+.07*i,.33+.02*(i%2),.12],.05,'#ffd84f',{glow:.3,seg:8});still(cf,scat('floor',1,1,1.2));rayos()},
 abi(){still(rock('#4a4270','#7f78b8'),[...scat('floor',24,.5,1.5)]);const no=new Clay;for(let i=0;i<5;i++)no.ball([Math.cos(i*2.4)*.16,.04,Math.sin(i*2.4)*.16],[.07,.05,.06],'#3a3050',{seg:8});still(no,scat('floor',30,.7,1.4));
  // fumarolas
  const v=new Clay;v.sculpt([L([0,-.1,0],[.05,1.5,0],.42,.17,'#6a4a5a'),L([.42,-.1,.1],[.5,.95,.12],.28,.13,'#6a4a5a'),L([-.36,-.1,.16],[-.42,.7,.18],.24,.11,'#6a4a5a'),P([0,0,0],[.75,.2,.6],'#6a4a5a')],{res:56,k:.16,paint(c,x,y,z){mixc(c,'#d9824a',sstep(.1,.5,wob(x*5,y*4+z*3))*.75);mixc(c,'#ffd08a',sstep(.35,.62,wob(x*4+3,y*5))*.7)}});for(const[x,y,z,r]of[[.05,1.62,0,.13],[.5,1.05,.12,.1],[-.42,.79,.18,.085]])v.ball([x,y,z],[r,.05,r],'#ff8a3a',{glow:1.1});
  const V=[SITE(-4.5,-3,-.1,1.7,.3,1.2),SITE(3.5,-3.4,-.1,1.3,1.6,1.1)].filter(Boolean);still(v,V);G.vents=[];for(const s of V)for(const[x,y,z]of[[.05,1.7,0],[.5,1.1,.12],[-.42,.85,.18]]){const c=Math.cos(s[4]),k=Math.sin(s[4]);G.vents.push([s[0]+(x*c+z*k)*s[3],s[1]+y*s[3],s[2]+(-x*k+z*c)*s[3]])}
  // esqueleto de ballena
  const w=new Clay,bn='#f4ecdc';w.tube([[-1.6,.42,0],[-.6,.62,0],[.6,.6,0],[1.1,.5,0]],.06,.09,bn,{n:12});for(let i=0;i<7;i++){const x=-.75+i*.26,h=.62-.03*Math.abs(i-3);for(const s of[1,-1])w.tube([[x,.6,0],[x-.02,h,s*.34],[x-.05,.02,s*.42]],.045,.03,bn)}w.sculpt([P([1.5,.36,0],[.42,.24,.26],bn),L([1.7,.3,0],[2.35,.16,0],.15,.06,bn)],{res:36,k:.12});for(const s of[1,-1])w.ball([1.42,.42,s*.21],[.09,.08,.06],'#4a3f6a');still(w,[SITE(1.5,-2.6,-.03,1.35,-.35,1.5)]);
  // batiscafo curioso
  const b=new Clay;b.sculpt([P([0,0,0],[.52,.42,.42],'#ffc52e'),P([-.45,0,0],[.26,.2,.2],'#ffc52e')],{res:44,k:.1});b.ball([.4,.05,0],[.2,.25,.25],'#aef0ff',{glow:.5,rough:.15});b.ball([.2,.44,0],[.16,.08,.16],'#ff7a5a');b.tube([[.3,-.36,.2],[.5,-.42,.22]],.04,.04,'#7d88a8',{n:2});b.ball([.56,-.42,.22],.07,'#fff6c0',{glow:1.6});b.tube([[.3,-.36,-.2],[.5,-.42,-.22]],.04,.04,'#7d88a8',{n:2});b.ball([.56,-.42,-.22],.07,'#fff6c0',{glow:1.6});for(const s of[1,-1])b.tube([[-.4,-.42,s*.28],[.35,-.42,s*.28]],.05,.05,'#ff7a5a',{n:2});b.leaf([-.6,.1,0],[-.26,.14,0],[0,.36,0],'#ff7a5a',{th:.05});G.sub=still(b,[[0,0,0,1.05,0]],dry)}};
// motas en suspensión: plancton de día, nieve marina en el fondo
function particulas(){const n=A.dark?1100:600,p=new Float32Array(n*3),k=new Float32Array(n);for(let i=0;i<n;i++){const a=Math.random()*6.283,r=rim(a)*Math.sqrt(Math.random())*.97;p[i*3]=Math.cos(a)*r;p[i*3+1]=Math.random();p[i*3+2]=Math.sin(a)*r;k[i]=Math.random()}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('k',new THREE.BufferAttribute(k,1));const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U.t,c:{value:new THREE.Color(A.dark?'#bfe0ff':'#e8fff4')},top:{value:A.dark?-.3:-.1},bot:{value:-8},o:{value:A.dark?.75:.5},pr:{value:ratio}},vertexShader:'attribute float k;uniform float t,top,bot,pr;varying float a;void main(){vec3 p=position;float u=fract(p.y-t*(.012+.012*k));p.y=mix(bot,top,u);p.x+=sin(t*.3+k*40.)*.18;p.z+=cos(t*.25+k*31.)*.18;a=smoothstep(0.,.1,u)*smoothstep(1.,.9,u)*(.4+.6*k);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(16.,pr*(34.+40.*k)/-q.z*1.6);}',fragmentShader:'uniform vec3 c;uniform float o;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,smoothstep(.5,.15,d)*a*o);}'}));m.frustumCulled=false;m.renderOrder=5;root.add(m);G.motas=m}
// rayos de sol que entran en el agua
function rayos(){const p=[],u=[],ix=[];for(let i=0;i<16;i++){const x=(-9+i*1.2+Math.random()*1.6)*2.1,z=-13+Math.random()*24,w=.7+Math.random()*1.1,b=p.length/3;p.push(x-w,-.02,z,x+w,-.02,z,x-w*1.8-1.9,-7.4,z+.8,x+w*1.8-1.9,-7.4,z+.8);u.push(0,0,1,0,0,1,1,1);ix.push(b,b+2,b+1,b+1,b+2,b+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:U.t,n:U.night},vertexShader:'varying vec2 v;varying float s;uniform float t;void main(){v=uv;s=.6+.4*sin(t*.5+position.x);vec3 p=position;p.x+=sin(t*.2+position.z)*.3;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying vec2 v;varying float s;uniform float n;void main(){float e=smoothstep(0.,.35,v.x)*smoothstep(1.,.65,v.x)*pow(1.-v.y,1.3);gl_FragColor=vec4(vec3(.75,1.,.95),e*.2*s*(1.-n*.85));}'}));m.frustumCulled=false;m.renderOrder=4;root.add(m)}
