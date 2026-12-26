// Música y ambiente: todo se sintetiza aquí, sin archivos de sonido
const MUS={};
(()=>{
const SR=32000,TAU=Math.PI*2,NOTA={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=n=>{const m=/^([A-G])([#b]?)(-?\d)$/.exec(n);return NOTA[m[1]]+(m[2]=='#'?1:m[2]=='b'?-1:0)+(+m[3]+1)*12},hz=m=>440*2**((m-69)/12);
let sem=1;const azar=()=>{sem=(sem*16807)%2147483647;return sem/2147483647},ruido=()=>azar()*2-1;

// ---------- Instrumentos: cada nota se calcula una vez y se guarda ----------
// parciales: [proporción, volumen, segundos que tarda en apagarse]
function campana(f,seg,par,golpe=0,at=.003){const n=SR*seg|0,o=new Float32Array(n);
  for(const[r,v,d]of par){const w=TAU*f*r/SR;if(f*r>SR*.42)continue;const c=2*Math.cos(w),k=Math.exp(-1/(d*SR));let a=0,b=Math.sin(w),e=v;for(let i=0;i<n;i++){o[i]+=a*e;const t=c*b-a;a=b;b=t;e*=k}}
  if(golpe){let lp=0;for(let i=0;i<SR*.03;i++){lp+=(ruido()-lp)*.35;o[i]+=lp*golpe*Math.exp(-i/(SR*.006))}}
  return bordes(o,at,.08)}
function bordes(o,a,r){const n=o.length,A=a*SR|0,R=r*SR|0;for(let i=0;i<A&&i<n;i++)o[i]*=i/A;for(let i=0;i<R&&i<n;i++)o[n-1-i]*=i/R;return o}
// cuerda pulsada (Karplus-Strong) con el ataque redondeado, como una guitarra de nailon
function cuerda(f,seg=2.6){const n=SR*seg|0,o=new Float32Array(n),P=SR/f-.5,N=Math.floor(P),fr=P-N,b=new Float32Array(N+2);let l=0,l2=0;for(let i=0;i<N;i++){l+=(ruido()-l)*.42;l2+=(l-l2)*.5;b[i]=l2}
  let m=0;for(let i=0;i<N;i++)m+=b[i]/N;for(let i=0;i<N;i++)b[i]-=m;const g=Math.exp(-6.9/(f*(f<150?3.4:2.5)));let p=0,y1=0,ap=0,x1=0;
  for(let i=0;i<n;i++){const x=b[p];const lp=(x*.56+y1*.44);y1=x;const c=(1-fr)/(1+fr),y=c*lp+x1-c*ap;x1=lp;ap=y;o[i]=x;b[p]=y*g;p=(p+1)%N}
  let q=0,h=0;for(let i=0;i<n;i++){q+=(o[i]-q)*.5;h+=(q-h)*.006;o[i]=q-h}return norma(bordes(o,.002,.3),.8)}
function norma(o,v){let m=0;for(const x of o)m=Math.max(m,Math.abs(x));if(m)for(let i=0;i<o.length;i++)o[i]*=v/m;return o}
// colchón de fondo: tres voces casi iguales que respiran
function colchon(f,seg,brillo=.35){const n=SR*seg|0,o=new Float32Array(n);for(const[d,g]of[[-.0025,1],[.0008,1],[.003,.8]])for(let h=1;h<6;h++){const v=g*Math.pow(brillo,h-1)/h,w=TAU*f*h*(1+d)/SR;if(f*h>5000)continue;const c=2*Math.cos(w),ph=azar()*TAU;let a=Math.sin(ph),b=Math.sin(ph+w);for(let i=0;i<n;i++){o[i]+=a*v;const t=c*b-a;a=b;b=t}}
  const A=seg*.3*SR,R=seg*.38*SR;for(let i=0;i<n;i++){const e=Math.min(1,i/A,(n-i)/R);o[i]*=.24*(.5-.5*Math.cos(Math.PI*e))}return o}
// flauta de barro: aire, vibrato que entra tarde
function flauta(f,seg){const n=SR*seg|0,o=new Float32Array(n);let p=0,bp=0,bq=0;const k=2*Math.sin(Math.PI*Math.min(f*2,6000)/SR);for(let i=0;i<n;i++){const t=i/SR,vib=1+.0055*Math.sin(TAU*4.7*t)*Math.min(1,Math.max(0,(t-.35)*2));p+=TAU*f*vib/SR;const x=ruido();bq+=k*bp;const hp=x-bq-.25*bp;bp+=k*hp;o[i]=(Math.sin(p)+.16*Math.sin(2*p)+.07*Math.sin(3*p))*.5+bp*.012}
  const A=.07*SR,R=Math.min(.22,seg*.35)*SR;for(let i=0;i<n;i++)o[i]*=Math.sin(Math.min(1,i/A,(n-i)/R)*Math.PI/2);return o}
// canto que resbala de una nota a otra, como una ballena de juguete
function canto(f,seg,g=1.5){const n=SR*seg|0,o=new Float32Array(n);let p=0;for(let i=0;i<n;i++){const u=i/n,ff=f*Math.pow(g,Math.sin(u*Math.PI)*.8+.12*Math.sin(u*9));p+=TAU*ff/SR;o[i]=(Math.sin(p)+.22*Math.sin(2*p)+.05*Math.sin(3*p))*.5*Math.sin(Math.PI*u)**1.4}return o}
function escobilla(seg=.09,b=.7){const n=SR*seg|0,o=new Float32Array(n);let l=0;for(let i=0;i<n;i++){const x=ruido();l+=(x-l)*b;o[i]=(x-l)*Math.min(1,i/(SR*.012))*Math.exp(-i/(SR*seg*.3))}return bordes(o,.001,.02)}
// clarinete de juguete: armónicos impares y ataque blando
function clarinete(f,seg){const n=SR*seg|0,o=new Float32Array(n);let p=0;for(let i=0;i<n;i++){const t=i/SR,vib=1+.004*Math.sin(TAU*4.4*t)*Math.min(1,Math.max(0,(t-.4)*2));p+=TAU*f*vib/SR;o[i]=(Math.sin(p)+.05*Math.sin(2*p)+.27*Math.sin(3*p)+.08*Math.sin(5*p))*.42}
  const A=.06*SR,R=Math.min(.18,seg*.35)*SR;for(let i=0;i<n;i++)o[i]*=Math.sin(Math.min(1,i/A,(n-i)/R)*Math.PI/2);return o}
// zumbido grave que abre y cierra la boca, como un didyeridú
function dron(f,seg){const n=SR*seg|0,o=new Float32Array(n),A=.35*SR,R=.6*SR;for(let h=1;h<9;h++)for(let i=0;i<n;i++){const t=i/SR,b=.5+.5*Math.sin(TAU*.75*t-1.2),v=h==1?1:Math.exp(-Math.pow((h-2.5-3*b)/1.7,2))*.5;o[i]+=Math.sin(TAU*f*h*t+h)*v*.4*Math.min(1,i/A,(n-i)/R)}return o}
function golpe(f,seg,d){return chirp(seg,(u,t)=>[f*(1+.5*Math.exp(-t*45)),.85*Math.exp(-t/d)])}
const INS={
 caja:(f)=>campana(f,2.6,[[1,.5,.75],[2,.12,.45],[4.02,.16,.22],[6.9,.05,.08]],.1),
 marimba:(f)=>campana(f,1.5,[[1,.62,.34],[3.93,.16,.09],[9.2,.05,.03]],.22),
 piano:(f)=>campana(f,2.4,[[1,.5,.8],[2.003,.2,.5],[3.01,.09,.28],[4.03,.05,.15],[5.2,.03,.06]],.14,.004),
 cristal:(f)=>campana(f,4.2,[[1,.46,1.5],[2.76,.09,.7],[1.004,.2,1.3],[5.4,.035,.25]],.03,.008),
 gota:(f)=>campana(f,3.4,[[1,.5,.9],[2,.1,.4],[.5,.12,.7]],.02,.018),
 guitarra:f=>cuerda(f),bajo:f=>campana(f,1.9,[[1,.7,.7],[2,.2,.35],[3,.06,.15]],.05,.012),
 colchon:(f,s)=>colchon(f,s),hondo:(f,s)=>colchon(f,s,.22),flauta:(f,s)=>flauta(f,s),canto:(f,s)=>canto(f,s),clarinete:(f,s)=>clarinete(f,s),dron:(f,s)=>dron(f,s),uke:f=>cuerda(f,1.3),kalimba:(f)=>campana(f,1.9,[[1,.55,.5],[2.92,.1,.12],[5.4,.06,.05]],.16),acero:(f)=>campana(f,2,[[1,.46,.55],[2,.24,.4],[3.01,.11,.22],[4.1,.05,.1]],.08,.006),tambor:(f)=>golpe(f,.42,.16),madera:(f)=>golpe(f,.12,.025),escoba:(f)=>escobilla(.1,.75)};
const LARGO=new Set(['clarinete','dron','colchon','hondo','flauta','canto']);

// ---------- Partituras ----------
// melodía: "nota:tiempos", r es silencio y | separa compases. acordes: uno por compás.
const P={
 // Mediterráneo: vals de guitarra a mediodía, con marimba que canturrea
 med:{bpm:102,c:3,eco:.2,vol:1,
  mel:{A:'A4:.5 D5:.5 F#5:1 E5:.5 D5:.5 | F#5:2 A5:1 | B5:1 A5:1 G5:1 | F#5:3 | D5:.5 E5:.5 F#5:1 D5:1 | G5:2 F#5:.5 E5:.5 | E5:1.5 F#5:.5 E5:1 | A4:2 r:1 | A4:.5 D5:.5 F#5:1 E5:.5 D5:.5 | F#5:1 A5:1 D6:1 | B5:2 A5:.5 G5:.5 | Bb5:2 A5:.5 G5:.5 | F#5:1 E5:.5 D5:.5 F#5:1 | E5:1 C#5:1 E5:1 | D5:3 | r:3',
       B:'B4:1 D5:1 F#5:1 | A5:2 F#5:1 | G5:1 B5:1 G5:1 | F#5:3 | E5:.5 F#5:.5 G5:1 B5:1 | A5:2 F#5:1 | G5:1 F#5:1 E5:1 | E5:2 r:1'},
  aco:{I:'D G D A',A:'D D G D Bm G A A D D/F# G Gm D A7 D D',B:'Bm F#m G D Em D/F# G A',C:'G D/F# Em D G D/F# A A7'},
  // [parte, quién canta, volumen, quién la acompaña a la tercera/octava]
  forma:[['I'],['A','marimba',.5],['A','marimba',.5,'caja'],['B','flauta',.26],['B','flauta',.26,'caja'],['A','marimba',.5,'caja'],['C'],['A','caja',.4],['B','marimba',.46],['C'],['.',4]],
  toca(q,t,b,ac,sec,i){const[r,l]=ac,g=[0,1,2,1,2,1].map((k,j)=>j?l[(k+(i%2&&j>3?1:0))%l.length]+(k>=l.length?12:0):0);q('guitarra',r,t,.5);for(let j=1;j<6;j++)q('guitarra',g[j],t+j*b/2+(j%2?.012:0),j==2||j==4?.3:.21,.25);if(sec!='I'&&sec!='C'){q('bajo',r-(r>45?12:0),t,.34);q('escoba',60,t+b,.05,-.3);q('escoba',60,t+2*b,.075,-.3)}}},
 // Ártico: campanas de cristal muy despacio sobre un colchón tibio
 art:{bpm:66,c:4,eco:.5,vol:1,
  mel:{A:'C6:1.5 B5:.5 A5:2 | E5:1 G5:1 A5:2 | B5:1.5 A5:.5 G5:2 | D5:1 E5:1 G5:2 | G5:1 B5:1 D6:2 | B5:3 r:1 | C6:1 B5:.5 A5:.5 E5:2 | r:4 | F5:1 A5:1 C6:2 | D6:1 C6:1 A5:2 | B5:1 G5:1 D5:2 | G5:3 r:1 | E5:1 G5:1 C6:2 | B5:2 G5:2 | G5:4 | r:4',
       B:'A5:3 G5:1 | E5:4 | G5:2 D5:2 | E5:3 r:1 | A5:2 C6:2 | B5:3 A5:1 | G5:4 | r:4'},
  aco:{I:'Fmaj7 Fmaj7 Cmaj7 Cmaj7',A:'Fmaj7 Fmaj7 G G Em7 Em7 Am7 Am7 Dm7 Dm7 G G C Cmaj7 C C',B:'Fmaj7 Cmaj7 G Am7 Dm7 G Cmaj7 C'},
  forma:[['I'],['A','cristal',.36],['B','flauta',.17],['A','cristal',.34,'caja'],['B','cristal',.3],['.',3]],
  toca(q,t,b,ac,sec,i){const[r,l]=ac;l.slice(0,4).forEach((n,j)=>q('colchon',n-(n>66?12:0),t-.3,.13,(j-1.5)*.3,b*6.4));q('bajo',r,t,.24);const s=[0,2,1,3,2,1];if(sec!='I')s.forEach((k,j)=>q('caja',l[k%l.length]+12,t+(j+1)*b/2+.01*(j%2),j==2?.12:.085,.45-j*.18))}},
 // Abisal: flotar a oscuras, con gotas de luz y algún canto lejano
 abi:{bpm:54,c:4,eco:.7,vol:1,
  mel:{A:'A5:2 F5:2 | E5:3 r:1 | D5:2 F5:2 | A5:3 r:1 | C6:2 A5:2 | G5:2 E5:2 | D5:4 | r:4 | Bb5:2 A5:2 | D5:3 r:1 | F5:1 E5:1 D5:2 | A4:4 | D5:2 F5:2 | A5:4 | G5:4 | r:4'},
  aco:{I:'Dm9 Dm9 Bbmaj7 Bbmaj7',A:'Dm7 Dm9 Bbmaj7 Bbmaj7 Fmaj7 C Csus2 Csus2 Gm7 Gm9 Dm7 Dm9 Bbmaj7 Bbmaj7 Csus2 C'},
  forma:[['I'],['A','gota',.36],['I'],['A','cristal',.24],['.',2]],
  toca(q,t,b,ac,sec,i){const[r,l]=ac;l.slice(0,4).forEach((n,j)=>q('hondo',n-(n>62?12:0),t-.4,.165,(j-1.5)*.35,b*6.6));q('hondo',r>43?r-12:r,t-.2,.25,0,b*6);if(i%2)[3,1,2].forEach((k,j)=>q('caja',l[k%l.length]+12,t+(j*1.5+.5)*b,.06-j*.012,j%2?.6:-.6));if(i%8==6)q('canto',l[1]-12,t,.16,i%16>8?.5:-.5,b*5)}}};
const rasga=(q,ins,l,t,v,pan=0)=>l.forEach((n,j)=>q(ins,n,t+j*.014,v*(1-j*.08),pan));
Object.assign(P,{
 // Era de Hielo: flauta de hueso en mi menor, tambor de piel y cristales de hielo
 hie:{bpm:76,c:4,eco:.5,vol:1.2,
  mel:{A:'E5:1.5 G5:.5 A5:1 B5:1 | D6:1.5 B5:.5 A5:2 | G5:1 A5:.5 G5:.5 E5:1 D5:1 | E5:3 r:1 | G5:1 A5:1 B5:1.5 D6:.5 | E6:2 D6:1 B5:1 | A5:1 B5:.5 A5:.5 G5:1 F#5:1 | E5:3 r:1',
       B:'B5:2 E6:1 D6:1 | B5:1.5 A5:.5 G5:2 | A5:1 C6:1 B5:1 A5:1 | B5:3 r:1 | C6:1.5 B5:.5 A5:1 G5:1 | B5:2 A5:1 G5:1 | F#5:1 G5:1 A5:1 F#5:1 | E5:3 r:1'},
  aco:{I:'Em Cmaj7',A:'Em D C Em G C D Em',B:'Em G Am7 Em C G D Em'},
  forma:[['I'],['A','flauta',.25],['A','piano',.4,'caja'],['B','clarinete',.2],['I'],['A','kalimba',.42,'flauta'],['B','flauta',.24,'caja'],['.',3]],
  toca(q,t,b,[r,l],sec,i){q('bajo',r,t,.3);if(i%2)q('bajo',r,t+3*b,.14);q('tambor',40,t,.24,-.12);q('tambor',40,t+1.5*b,.12,-.1);q('tambor',45,t+2.5*b,.15,.12);if(sec!='I')for(let j=0;j<4;j++)q('escoba',60,t+(j+.5)*b,.018,.35);[0,2,1,3,2,1].forEach((k,j)=>q('guitarra',l[k%l.length]+(k>=l.length?12:0),t+j*b*.66,.1,j%2?.35:-.35));l.slice(0,3).forEach((n,j)=>q('hondo',n,t-.25,.075,(j-1)*.4,b*4.6));if(i%4==1)[2,1,0].forEach((k,j)=>q('caja',l[k%l.length]+24,t+(1+j*.5)*b,.045,.5-j*.45));if(sec=='I')q('canto',l[(i+1)%3]-(i%2?0:12),t+b,.08,i%2?.5:-.5,b*3)}},
 // Mar prehistórico: canto hondo en re menor, arpa de olas y un tambor muy grande a lo lejos
 pre:{bpm:70,c:4,eco:.52,vol:1.25,
  mel:{A:'D5:2 A5:1 G5:1 | F5:1.5 E5:.5 D5:2 | C5:1 E5:1 G5:1.5 A5:.5 | A5:3 r:1 | Bb5:1.5 A5:.5 G5:1 F5:1 | A5:1 G5:1 F5:1 D5:1 | E5:1 F5:1 G5:1 E5:1 | D5:3 r:1',
       B:'F5:2 C6:2 | Bb5:1.5 A5:.5 G5:2 | A5:1 C6:1 D6:2 | C6:3 r:1 | D6:1.5 C6:.5 Bb5:1 G5:1 | A5:2 F5:1 D5:1 | G5:1 F5:1 E5:1 C#5:1 | D5:3 r:1'},
  aco:{I:'Dm9 Bbmaj7',A:'Dm Bbmaj7 C F Gm7 Dm C Dm',B:'F Gm7 Dm7 F Bbmaj7 Dm A Dm'},
  forma:[['I'],['I'],['A','piano',.42],['A','cristal',.3,'caja'],['B','flauta',.23],['I'],['B','piano',.38,'gota'],['A','flauta',.22,'caja'],['.',3]],
  toca(q,t,b,[r,l],sec,i){q('bajo',r,t,.32);if(i%2)q('bajo',r,t+2.5*b,.15);[0,1,2,3,4,3,2,1].forEach((k,j)=>q('guitarra',l[k%l.length]+(k>=l.length?12:0),t+j*b/2,.1+.06*Math.sin(j/7*Math.PI),-.4+k*.2));l.slice(0,3).forEach((n,j)=>q('hondo',n,t-.3,.1,(j-1)*.4,b*5));if(i%4==0){q('tambor',38,t,.24,-.1);q('tambor',38,t+.75*b,.12,.1)}if(sec=='I')q('canto',l[(i+1)%3]-(i%2?0:12),t+b,.09,i%2?.5:-.5,b*3.2)}},
 // Cretácico: marcha de flores en fa, tambor de manada y cajita de música
 cre:{bpm:92,c:4,eco:.36,vol:1.08,
  mel:{A:'F5:1 A5:.5 C6:.5 D6:1 C6:1 | A5:1.5 G5:.5 F5:2 | G5:1 A5:.5 G5:.5 E5:1 C5:1 | F5:3 r:1 | D5:1 F5:.5 A5:.5 D6:1 C6:1 | A5:1 Bb5:1 A5:1 F5:1 | G5:1 Bb5:.5 A5:.5 G5:1 E5:1 | F5:3 r:1',
       B:'D6:2 A5:1 F5:1 | C6:2 G5:2 | Bb5:1 A5:.5 G5:.5 D6:2 | C6:3 r:1 | A5:1.5 Bb5:.5 C6:1 F5:1 | D6:1 C6:1 A5:2 | G5:1 A5:1 Bb5:1 G5:1 | F5:3 r:1'},
  aco:{I:'F Bb Dm C',A:'F F C F Dm Bb C F',B:'Dm C Gm C F Dm C F'},
  forma:[['I'],['A','kalimba',.44],['A','clarinete',.2,'caja'],['B','flauta',.25],['I'],['A','marimba',.42,'flauta'],['B','clarinete',.2,'kalimba'],['.',4]],
  toca(q,t,b,[r,l],sec,i){q('bajo',r,t,.34);q('bajo',r,t+1.5*b,.16);q('bajo',r+7>55?r-5:r+7,t+2*b,.26);q('tambor',40,t,.26,-.12);q('tambor',40,t+.5*b,.12,-.12);q('tambor',47,t+2*b,.18,.12);if(i%2)q('tambor',47,t+3.5*b,.12,.12);[0,2,1,2,0,2,1,2].forEach((k,j)=>q('guitarra',l[k%l.length]+(j==3?12:0),t+j*.5*b,j%2?.07:.11,j%2?.35:-.35));if(sec!='I')for(let j=0;j<4;j++)q('escoba',60,t+(j+.5)*b,.026,.4);if(i%4==0)q('hondo',r,t-.1,.12,0,b*3.6);if(i%4==3)[0,1,2].forEach(k=>q('caja',l[k%l.length]+24,t+(2+k*.5)*b,.045,.5-k*.4))}},
 // Jurásico: clarinete de gigante, paso lento y campanitas de laguna
 jur:{bpm:84,c:4,eco:.38,vol:1.1,
  mel:{A:'C5:1.5 E5:.5 G5:1 A5:1 | G5:2 E5:1 C5:1 | D5:1 F5:.5 A5:.5 C6:1 A5:1 | G5:3 r:1 | A5:1.5 G5:.5 E5:1 C5:1 | F5:1 A5:1 G5:1 E5:1 | D5:1 E5:.5 F5:.5 G5:1 B4:1 | C5:3 r:1',
       B:'E5:2 G5:1 B5:1 | A5:2 E5:2 | F5:1 A5:1 C6:1 D6:1 | B5:3 r:1 | C6:1.5 B5:.5 A5:1 G5:1 | A5:1 F5:1 C5:2 | D5:1 F5:1 E5:1 D5:1 | C5:3 r:1'},
  aco:{I:'C F C G',A:'C C F C Am F G C',B:'Em Am F G C F G C'},
  forma:[['I'],['A','clarinete',.2],['A','flauta',.24,'kalimba'],['B','flauta',.25],['I'],['A','marimba',.44,'clarinete'],['B','clarinete',.2,'caja'],['.',4]],
  toca(q,t,b,[r,l],sec,i){q('bajo',r,t,.36);q('bajo',r+7>55?r-5:r+7,t+2*b,.24);q('tambor',38,t,.26,-.1);q('tambor',38,t+2*b,.2,.1);[0,1,2,1,2,1,2,1].forEach((k,j)=>j&&q('guitarra',l[k%l.length]+(j==5?12:0),t+j*.5*b,j%2?.08:.12,j%2?.35:-.35));if(sec!='I'){q('madera',62,t+b,.035,.4);q('madera',57,t+3*b,.035,-.4)}if(i%2==0)q('colchon',r+12,t-.2,.09,0,b*8.4);if(i%4==2)q('caja',l[2%l.length]+24,t+2.5*b,.06,.5)}},
 // Triásico: marimba saltarina, flauta de barro y tierra seca
 tri:{bpm:104,c:4,eco:.34,vol:1.08,
  mel:{A:'E5:.5 G5:.5 A5:1 B5:1 A5:1 | G5:.5 A5:.5 G5:.5 E5:.5 D5:2 | E5:.5 G5:.5 A5:1 C6:1 B5:1 | A5:3 r:1 | B5:.5 C6:.5 B5:.5 A5:.5 G5:1 E5:1 | A5:.5 G5:.5 E5:.5 D5:.5 E5:2 | G5:.5 A5:.5 B5:1 A5:.5 G5:.5 F#5:1 | E5:3 r:1',
       B:'B5:2 D6:1 B5:1 | C6:1.5 B5:.5 A5:2 | G5:1 A5:1 B5:1 G5:1 | F#5:3 r:1 | G5:1.5 A5:.5 B5:1 D6:1 | E6:2 D6:1 B5:1 | A5:1 B5:.5 A5:.5 G5:1 F#5:1 | E5:3 r:1'},
  aco:{I:'Em D C D',A:'Em D C D Em C D Em',B:'G C G D G C D Em'},
  forma:[['I'],['A','marimba',.46],['A','marimba',.44,'flauta'],['B','flauta',.24],['I'],['B','clarinete',.2,'kalimba'],['A','kalimba',.46,'marimba'],['.',4]],
  toca(q,t,b,[r,l],sec,i){q('bajo',r,t,.3);q('bajo',r,t+1.5*b,.2);q('bajo',r+7>55?r-5:r+7,t+3*b,.2);[[0,0],[.75,1],[1.5,2],[2,1],[2.75,2],[3.5,1]].forEach(([d,k],j)=>q('guitarra',l[k%l.length],t+d*b,j%2?.09:.13,j%2?.35:-.35));if(sec!='I'){q('tambor',43,t,.2,-.2);q('tambor',50,t+1.5*b,.12,-.2);q('tambor',43,t+2.5*b,.14,-.2);q('madera',69,t+b,.04,.45);q('madera',64,t+3*b,.04,-.45);for(let j=0;j<4;j++)q('escoba',60,t+(j+.5)*b,.028,.4)}if(i%4==3)q('hondo',r,t-.2,.12,0,b*4.4)}},
 // Carbonífero: un pantano antiguo, con madera hueca y un canto grave
 car:{bpm:78,c:4,eco:.5,vol:1.08,
  mel:{A:'D5:1.5 F5:.5 G5:2 | A5:1 G5:.5 F5:.5 D5:2 | C5:1.5 D5:.5 F5:2 | D5:3 r:1 | D5:1.5 F5:.5 G5:2 | A5:1 C6:1 A5:2 | G5:1 F5:.5 G5:.5 F5:1 C5:1 | D5:3 r:1',
       B:'A5:2 C6:1 A5:1 | G5:2 F5:1 G5:1 | A5:3 G5:1 | F5:3 r:1 | F5:1 G5:1 A5:1 C6:1 | D6:2 C6:1 A5:1 | G5:1.5 F5:.5 E5:1 C5:1 | D5:3 r:1'},
  aco:{I:'Dm7 Dm7 G G',A:'Dm7 G C Dm7 Dm7 F G Dm7',B:'F G Dm7 Bbmaj7 F Dm7 C Dm7'},
  forma:[['I'],['A','clarinete',.26],['A','marimba',.4,'clarinete'],['B','flauta',.22],['I'],['B','clarinete',.24,'kalimba'],['A','kalimba',.42],['.',5]],
  toca(q,t,b,[r,l],sec,i){q('hondo',r>43?r-12:r,t-.2,.16,0,b*4.6);q('bajo',r,t,.24);if(i%2)q('bajo',r,t+2.5*b,.14);[[0,0],[.75,2],[1.5,1],[2.25,2],[3,0],[3.5,1]].forEach(([d,k],j)=>q('marimba',l[k%l.length],t+d*b,j%3?.06:.1,j%2?.45:-.45));if(sec!='I'){q('tambor',41,t,.16,-.1);q('madera',62,t+1.5*b,.045,.5);q('madera',57,t+3*b,.035,-.5)}if(i%4==2)[0,1,2].forEach(k=>q('gota',l[k%l.length]+12,t+(1+k*.5)*b,.05,.6-k*.5))}},
 // Japón: un koto tranquilo, flauta de bambú y una campanilla de vez en cuando
 jap:{bpm:84,c:4,eco:.42,vol:1.1,
  mel:{A:'A5:1 A5:1 B5:2 | A5:1 A5:1 B5:2 | C6:1 B5:.5 A5:.5 F5:1 E5:1 | E5:3 r:1 | A4:1 B4:.5 C5:.5 E5:2 | F5:1 E5:.5 C5:.5 B4:2 | C5:1 E5:.5 F5:.5 A5:1 F5:1 | E5:3 r:1',
       B:'E6:1.5 C6:.5 B5:1 A5:1 | B5:1 C6:.5 B5:.5 A5:2 | F5:1 A5:1 B5:.5 C6:.5 B5:1 | A5:3 r:1 | E5:1 F5:.5 A5:.5 B5:1 C6:1 | B5:.5 A5:.5 F5:1 E5:2 | C5:.5 E5:.5 F5:1 E5:.5 C5:.5 B4:1 | A4:3 r:1'},
  aco:{I:'Am F Am E',A:'Am F F E Am F F E',B:'Am F F Am Am F F Am'},
  forma:[['I'],['A','kalimba',.42],['A','guitarra',.44],['B','flauta',.24],['I'],['B','guitarra',.42,'flauta'],['A','flauta',.22,'kalimba'],['.',5]],
  toca(q,t,b,[r,l],sec,i){const e=[69,71,72,76,77,81];q('bajo',r,t,.24);if(i%2)q('bajo',r-5>39?r-5:r+7,t+2.5*b,.13);[[0,0],[.5,1],[1,2],[2,1],[2.5,2],[3.25,3]].forEach(([d,k],j)=>q('guitarra',l[k%l.length]+(k>=l.length?12:0),t+d*b,j%2?.05:.09,j%2?.4:-.35));if(i%4==3)[0,1,2,3,4,5].forEach((k,j)=>q('kalimba',e[k]+(j==5?0:0),t+(2+j*.17)*b,.05+.008*j,.45));l.slice(0,2).forEach((n,j)=>q('colchon',n,t-.2,.04,(j-.5)*.6,b*4.6));if(sec!='I'){q('madera',76,t+1*b,.035,.5);if(i%2)q('tambor',43,t,.14,-.1)}}},
 // Madagascar: tres por cuatro saltarín, con sonido de valiha, la cítara de bambú de la isla
 mad:{bpm:152,c:3,eco:.26,vol:1.05,
  mel:{A:'G5:1 B5:.5 A5:.5 G5:1 | D5:1 G5:.5 A5:.5 B5:1 | C6:1 B5:.5 A5:.5 G5:1 | A5:2 r:1 | G5:1 B5:.5 D6:.5 B5:1 | C6:1 A5:.5 B5:.5 C6:1 | B5:.5 A5:.5 G5:1 F#5:1 | G5:2 r:1',
       B:'E5:1 G5:.5 A5:.5 B5:1 | D6:2 B5:1 | C6:.5 B5:.5 A5:1 E5:1 | A5:2 r:1 | E5:1 G5:.5 A5:.5 B5:1 | D6:1 E6:.5 D6:.5 B5:1 | A5:1 C6:.5 B5:.5 A5:1 | G5:2 r:1'},
  aco:{I:'G C G D',A:'G G C D G C D G',B:'Em G C D Em G D G'},
  forma:[['I'],['A','kalimba',.5],['A','kalimba',.46,'caja'],['B','flauta',.22],['I'],['B','marimba',.4,'caja'],['A','kalimba',.5,'caja'],['.',4]],
  toca(q,t,b,[r,l],sec,i){for(let j=0;j<6;j++)q('guitarra',l[[0,1,2,1,2,1][j]%l.length]+(j==4?12:0),t+j*.5*b,j%2?.055:.095,j%2?.35:-.35);q('bajo',r,t,.32);q('bajo',r,t+1.5*b,.2);q('bajo',r-5>39?r-5:r+7,t+2.5*b,.16);[[0,98,.24],[1.5,147,.14],[2,98,.12],[2.5,147,.13]].forEach(([d,f,v])=>q('tambor',f>100?50:43,t+d*b,sec=='I'?v*.6:v,-.2));if(sec!='I')for(let j=0;j<6;j++)q('escoba',60,t+j*.5*b,j%3?.022:.045,.4)}},
 // Pradera: guitarra al trote, silbido lejano y tambor de cascos
 pra:{bpm:116,c:4,eco:.3,vol:1.1,
  mel:{A:'E5:1.5 G5:.5 A5:2 | B5:1 A5:.5 G5:.5 E5:2 | D5:1 E5:.5 G5:.5 A5:1 B5:1 | A5:3 r:1 | E5:1.5 G5:.5 A5:2 | C6:1 B5:.5 A5:.5 G5:2 | E5:1 G5:.5 E5:.5 D5:1 B4:1 | E5:3 r:1',
       B:'G5:2 B5:1 D6:1 | C6:1.5 B5:.5 A5:2 | B5:1 G5:1 E5:1 G5:1 | A5:3 r:1 | C6:2 B5:1 A5:1 | B5:1.5 A5:.5 G5:2 | A5:1 B5:.5 A5:.5 G5:1 D5:1 | E5:3 r:1'},
  aco:{I:'Em Em C D',A:'Em C G D Em C D Em',B:'G C Em D C G D Em'},
  forma:[['I'],['A','guitarra',.5],['A','flauta',.22,'guitarra'],['B','clarinete',.19],['I'],['B','flauta',.22,'caja'],['A','guitarra',.5,'caja'],['.',3]],
  toca(q,t,b,[r,l],sec,i){q('bajo',r,t,.32);q('bajo',r,t+1.5*b,.2);q('bajo',r-5>39?r-5:r+7,t+2.5*b,.22);for(let j=0;j<4;j++)[0,.5,.75].forEach((d,k)=>q('guitarra',l[(j+k)%3],t+(j+d)*b,k?.075:.12,-.35));[[0,98,.26],[.5,98,.1],[.75,98,.12],[2,98,.24],[2.5,98,.1],[2.75,98,.12]].forEach(([d,f,v])=>q('tambor',43,t+d*b,sec=='I'?v*.6:v,.2));if(sec!='I')[1,3].forEach(d=>q('madera',72,t+d*b,.05,.5));if(sec=='B')l.slice(0,3).forEach((n,j)=>q('colchon',n,t-.2,.055,(j-1)*.4,b*5))}},
 // Jardín: un vals de caja de música, con pizcas de guitarra
 jar:{bpm:138,c:3,eco:.22,vol:1.1,
  mel:{A:'G5:1 E5:1 G5:1 | A5:2 G5:1 | F5:1 D5:1 F5:1 | E5:3 | G5:1 E5:1 G5:1 | C6:2 B5:1 | A5:1 B5:1 D6:1 | C6:2 r:1',
       B:'A5:1 C6:1 A5:1 | G5:2 E5:1 | F5:1 A5:1 F5:1 | E5:3 | A5:1 C6:1 A5:1 | G5:1 C6:1 E6:1 | D6:1 B5:1 G5:1 | C6:2 r:1'},
  aco:{I:'C F C G',A:'C F G C C Am G C',B:'F C Dm C F C G C'},
  forma:[['I'],['A','caja',.4],['A','guitarra',.46,'cristal'],['B','flauta',.22],['A','clarinete',.18,'caja'],['I'],['B','cristal',.32,'flauta'],['A','marimba',.44,'caja'],['.',4]],
  toca(q,t,b,[r,l],sec,i){q('bajo',i%2?(r-5>39?r-5:r+7):r,t,.3);[1,2].forEach(d=>l.slice(0,3).forEach((n,j)=>q('guitarra',n+(n<60?12:0),t+d*b+j*.012,.085,-.3)));if(i%2==0)[0,2,4].forEach((k,j)=>q('kalimba',l[(k/2)%l.length]+12,t+j*b/2,.06,.4));if(i%4==3)[0,.5,1].forEach((d,j)=>q('gota',l[j]+24,t+(2+d*.6)*b,.04,.5-j*.4))}},
 // Arrecife: marimba y cristal que burbujean, con la flauta de paseo
 arr:{bpm:92,c:4,eco:.4,vol:1.15,
  mel:{A:'F#5:1 A5:1 B5:1.5 A5:.5 | E5:1 F#5:1 D5:2 | G5:1 B5:1 D6:1.5 B5:.5 | A5:3 r:1 | F#5:1 A5:1 B5:.5 C#6:.5 D6:1 | B5:1.5 A5:.5 F#5:2 | G5:1 F#5:1 E5:1 A5:1 | D5:3 r:1',
       B:'B5:2 D6:1 C#6:1 | A5:3 F#5:1 | G5:1 A5:1 B5:2 | F#5:3 r:1 | B5:1 C#6:1 D6:2 | A5:1 B5:.5 A5:.5 F#5:2 | G5:1.5 F#5:.5 E5:1 C#5:1 | D5:3 r:1'},
  aco:{I:'Dmaj7 Gmaj7 Dmaj7 Gmaj7',A:'Dmaj7 Bm7 Gmaj7 A Dmaj7 Bm7 G D',B:'Gmaj7 D Em7 Bm7 Gmaj7 D A D'},
  forma:[['I'],['A','marimba',.46],['A','marimba',.44,'cristal'],['B','flauta',.22],['I'],['A','acero',.3],['B','cristal',.32,'caja'],['A','flauta',.22,'cristal'],['.',3]],
  toca(q,t,b,[r,l],sec,i){q('bajo',r,t,.27);q('bajo',r,t+2.5*b,.16);[0,2,1,3,2,1,3,2].forEach((k,j)=>q('kalimba',l[k%l.length]+12,t+j*b/2,j%2?.07:.11,.5-j*.13));if(i%2==0)l.slice(0,4).forEach((n,j)=>q('colchon',n-(n>66?12:0),t-.3,.075,(j-1.5)*.35,b*8.5));if(i%4==3)[0,.33,.66].forEach((d,j)=>q('gota',l[j]+24,t+(3+d)*b,.045,-.6+j*.5))}},
 // Granja: guitarra, clarinete y botas sobre la madera
 gra:{bpm:112,c:4,sw:.08,eco:.16,vol:1,
  mel:{A:'D5:.5 E5:.5 G5:1 B5:1 A5:.5 G5:.5 | E5:1 G5:.5 E5:.5 D5:2 | D5:.5 E5:.5 G5:1 B5:1 D6:1 | A5:3 r:1 | E5:.5 G5:.5 C6:1 B5:1 G5:1 | D5:.5 G5:.5 B5:1 A5:.5 G5:.5 E5:1 | D5:1 F#5:1 A5:1 F#5:1 | G5:3 r:1',
       B:'E5:1 G5:.5 A5:.5 C6:2 | B5:1 A5:.5 G5:.5 D5:2 | E5:.5 G5:.5 A5:.5 C6:.5 B5:1 G5:1 | A5:3 r:1 | C6:1 B5:.5 A5:.5 G5:1 E5:1 | D5:1 G5:.5 A5:.5 B5:2 | A5:.5 B5:.5 A5:1 F#5:1 D5:1 | G5:3 r:1'},
  aco:{I:'G C G D',A:'G C G D C G D G',B:'C G Am D C G D G'},
  forma:[['I'],['A','guitarra',.5],['A','clarinete',.19,'caja'],['B','flauta',.23],['I'],['A','piano',.42],['B','clarinete',.19,'caja'],['A','guitarra',.5,'caja'],['.',2]],
  toca(q,t,b,[r,l],sec,i){q('bajo',r,t,.34);q('bajo',r-5>39?r-5:r+7,t+2*b,.28);[1,3].forEach(d=>rasga(q,'uke',l.slice(0,3).map(n=>n+12),t+d*b,.15,.3));[0,2,1,2,0,2,1,2].forEach((k,j)=>j%4&&q('guitarra',l[k],t+j*b/2,.1,-.35));[1,3].forEach(d=>q('escoba',60,t+d*b,.06,-.2));if(sec!='I')[0,1.5,2].forEach(d=>q('madera',74,t+d*b,.05,.5))}},
 // Taiga: nana de abetos, clarinete y piano junto a la lumbre
 tai:{bpm:84,c:4,eco:.32,vol:1.3,
  mel:{A:'E5:1.5 F#5:.5 G5:1 B5:1 | A5:1 G5:1 E5:2 | D5:1.5 E5:.5 G5:1 B5:1 | A5:3 F#5:1 | E5:1.5 F#5:.5 G5:1 B5:1 | C6:1 B5:1 G5:2 | A5:1 G5:1 F#5:1 D5:1 | E5:3 r:1',
       B:'G5:2 E5:1 G5:1 | B5:2 A5:1 G5:1 | A5:1 C6:1 B5:1 A5:1 | B5:3 r:1 | C6:1.5 B5:.5 A5:1 G5:1 | B5:1 G5:1 D5:2 | E5:1 G5:1 F#5:1 E5:1 | D5:2 F#5:1 r:1'},
  aco:{I:'Em C G D',A:'Em C G D Em C D Em',B:'C G Am Em C G Am D'},
  forma:[['I'],['A','clarinete',.2],['A','piano',.42,'caja'],['B','clarinete',.2,'caja'],['A','clarinete',.2,'caja'],['I'],['B','piano',.42],['A','caja',.36],['.',3]],
  toca(q,t,b,[r,l],sec,i){q('bajo',r,t,.3);if(i%2)q('bajo',r,t+2.5*b,.16);[0,1,2,1,0,2,1,2].forEach((k,j)=>j&&q('piano',l[k],t+j*b/2,j==4?.19:.13,.25));if(sec!='I')l.slice(0,3).forEach((n,j)=>q('colchon',n,t-.2,.06,(j-1)*.4,b*5))}},
 // Sabana: kalimba y tambores de tarde
 sab:{bpm:108,c:4,eco:.18,vol:1,
  mel:{A:'C5:.5 F5:.5 A5:1 G5:.5 F5:.5 G5:1 | A5:.5 C6:.5 A5:1 F5:2 | D5:.5 F5:.5 D6:1 C6:.5 A5:.5 F5:1 | G5:3 r:1 | C6:.5 A5:.5 C6:1 A5:.5 G5:.5 F5:1 | A5:1 F5:.5 D5:.5 F5:2 | D5:.5 F5:.5 G5:1 A5:1 F5:1 | G5:1.5 E5:.5 G5:1 r:1',
       B:'D6:1 C6:.5 A5:.5 F5:2 | A5:1 G5:.5 E5:.5 G5:2 | F5:.5 G5:.5 A5:1 D6:1 A5:1 | C6:3 r:1 | D6:1 C6:.5 A5:.5 F5:2 | G5:.5 A5:.5 G5:1 E5:2 | F5:1 D5:1 G5:1 F5:1 | F5:3 r:1'},
  aco:{I:'F F Bb C',A:'F F Bb C F Dm Bb C',B:'Bb C Dm F Bb C Bb F'},
  forma:[['I'],['A','kalimba',.5],['A','kalimba',.5,'caja'],['B','flauta',.24],['I'],['A','kalimba',.5,'caja'],['B','kalimba',.48,'caja'],['A','flauta',.22],['I'],['.',2]],
  toca(q,t,b,[r,l],sec,i){[[0,0],[1.5,1],[2,2],[3,1],[3.5,2]].forEach(([d,k])=>q('marimba',l[k],t+d*b,.17,.35));q('bajo',r,t,.32);q('bajo',r,t+1.5*b,.2);[[0,98,.3],[1.5,147,.16],[2.5,98,.22],[3,147,.18]].forEach(([d,f,v])=>q('tambor',f>100?50:43,t+d*b,v,-.2));if(sec!='I')for(let j=0;j<4;j++)q('escoba',60,t+(j+.5)*b,.05,.4)}},
 // Desierto: caravana lenta, guitarra que suena a laúd y flauta
 des:{bpm:78,c:4,eco:.42,vol:1.4,
  mel:{A:'D5:1.5 Eb5:.5 F#5:1 G5:1 | A5:3 G5:.5 F#5:.5 | G5:1 Bb5:1 A5:1 G5:1 | F#5:3 r:1 | G5:1 A5:.5 Bb5:.5 C6:1 Bb5:1 | A5:2 F#5:1 G5:1 | Eb5:1 G5:1 F5:1 Eb5:1 | D5:3 r:1',
       B:'D6:2 C6:1 Bb5:1 | Bb5:1 C6:.5 Bb5:.5 G5:2 | C6:1.5 Bb5:.5 A5:1 G5:1 | A5:3 r:1 | Bb5:2 A5:1 G5:1 | F#5:1 G5:.5 A5:.5 F#5:2 | G5:1 F5:1 Eb5:2 | D5:3 r:1'},
  aco:{I:'D D Gm D',A:'D D Gm D Cm D Eb D',B:'Gm Gm Cm D Gm D Eb D'},
  forma:[['I'],['A','flauta',.24],['A','guitarra',.5],['B','clarinete',.19],['I'],['A','guitarra',.5,'caja'],['B','flauta',.24],['.',3]],
  toca(q,t,b,[r,l],sec,i){[[0,-1],[1,0],[1.5,1],[2,2],[2.5,1],[3,0],[3.5,2]].forEach(([d,k])=>q('guitarra',k<0?r:l[k],t+d*b,k<0?.44:.2,.25));q('tambor',41,t,.26,-.2);q('tambor',50,t+1.5*b,.13,-.2);q('tambor',41,t+2*b,.2,-.2);q('tambor',50,t+3*b,.13,-.2);if(i%2==0)q('hondo',r,t-.2,.14,0,b*9)}},
 // Congo: marimbas que se contestan entre la hojarasca
 con:{bpm:114,c:4,eco:.22,vol:.92,
  mel:{A:'D5:.5 G5:.5 B5:.5 G5:.5 A5:1 B5:1 | C6:.5 B5:.5 G5:.5 E5:.5 G5:2 | D5:.5 G5:.5 B5:.5 G5:.5 D6:1 B5:1 | A5:3 r:1 | B5:.5 D6:.5 B5:.5 G5:.5 B5:1 A5:1 | G5:.5 E5:.5 G5:.5 A5:.5 C6:2 | B5:.5 A5:.5 F#5:.5 A5:.5 D5:1 F#5:1 | G5:3 r:1',
       B:'E5:1 G5:.5 B5:.5 B5:2 | G5:1 E5:.5 C5:.5 E5:2 | D5:1 G5:.5 A5:.5 B5:2 | A5:1 F#5:1 D5:2 | E5:1 G5:.5 B5:.5 D6:2 | C6:1 B5:.5 G5:.5 E5:2 | A5:1 G5:.5 E5:.5 A5:1 C6:1 | A5:2 F#5:1 r:1'},
  aco:{I:'G C G D',A:'G C G D G C D G',B:'Em C G D Em C Am D'},
  forma:[['I'],['A','marimba',.5],['A','marimba',.5,'kalimba'],['B','flauta',.22],['A','kalimba',.48],['I'],['B','kalimba',.46,'caja'],['A','marimba',.5,'caja'],['.',2]],
  toca(q,t,b,[r,l],sec,i){[0,2,1,2,0,2,1,2].forEach((k,j)=>q('marimba',l[(k+(i%2))%3],t+j*b/2,j%3?.1:.18,.45));q('bajo',r,t,.32);q('bajo',r,t+2.5*b,.22);[[0,41,.28],[.75,53,.1],[1.5,48,.18],[2,41,.2],[3,48,.18],[3.5,53,.12]].forEach(([d,n,v])=>q('tambor',n,t+d*b,v,-.3));if(sec!='I')[1,2.5].forEach(d=>q('madera',84,t+d*b,.07,.55))}},
 // Amazonas: bossa a la sombra
 ama:{bpm:98,c:4,eco:.22,vol:1,
  mel:{A:'E5:1.5 G5:.5 B5:1 A5:1 | G5:2.5 E5:.5 D5:1 | F5:1.5 A5:.5 C6:1 A5:1 | B5:2.5 A5:.5 G5:1 | B5:1.5 G5:.5 E5:1 G5:1 | C6:1.5 B5:.5 A5:2 | F5:1 A5:1 G5:1 F5:1 | D5:2 G5:1 r:1',
       B:'A5:1.5 C6:.5 A5:2 | G5:1 F5:1 A5:2 | G5:1.5 B5:.5 G5:2 | E5:1 G5:1 A5:2 | F5:1.5 E5:.5 D5:1 F5:1 | B5:1.5 A5:.5 G5:1 F5:1 | E5:2 G5:2 | G5:3 r:1'},
  aco:{I:'Cmaj7 Am7 Dm7 G7',A:'Cmaj7 Cmaj7 Dm7 G7 Em7 Am7 Dm7 G7',B:'Fmaj7 Fmaj7 Em7 Am7 Dm7 G7 Cmaj7 Cmaj7'},
  forma:[['I'],['A','flauta',.24],['A','flauta',.24,'caja'],['B','marimba',.44],['A','clarinete',.18],['I'],['B','flauta',.23,'caja'],['A','marimba',.44,'caja'],['.',2]],
  toca(q,t,b,[r,l],sec,i){(i%2?[.5,1.5,2.5,3]:[0,1,2.5,3.5]).forEach(d=>rasga(q,'guitarra',l.slice(0,4),t+d*b,.17,.25));q('bajo',r,t,.36);q('bajo',r,t+1.5*b,.2);q('bajo',r,t+2*b,.28);for(let j=0;j<8;j++)q('escoba',60,t+j*b/2,j%2?.028:.05,-.35);if(sec!='I')(i%2?[1,2]:[0,1.5,3]).forEach(d=>q('madera',79,t+d*b,.06,.5))}},
 // Bosque nuboso: flauta andina entre la niebla
 nub:{bpm:88,c:3,eco:.5,vol:1.25,
  mel:{A:'A4:1 C5:1 D5:1 | E5:2 G5:1 | A5:1.5 G5:.5 E5:1 | G5:3 | C6:1 A5:1 G5:1 | E5:2 D5:1 | C5:1 D5:1 E5:1 | D5:3 | A4:1 C5:1 D5:1 | E5:2 G5:1 | A5:1.5 C6:.5 A5:1 | G5:2 E5:1 | A5:1 G5:1 E5:1 | D5:1.5 E5:.5 B4:1 | A4:3 | r:3',
       B:'C6:2 D6:1 | C6:1 A5:2 | G5:1 A5:1 C6:1 | B5:3 | A5:1 G5:1 E5:1 | G5:2 D5:1 | E5:1.5 D5:.5 C5:1 | A4:2 r:1'},
  aco:{I:'Am Am Fmaj7 Fmaj7',A:'Am Am Fmaj7 C F C Am G Am Am F C Fmaj7 G Am Am',B:'F F C G Am G C Am'},
  forma:[['I'],['A','flauta',.26],['B','flauta',.25,'cristal'],['A','cristal',.3,'caja'],['I'],['B','clarinete',.18],['A','flauta',.25,'caja'],['.',4]],
  toca(q,t,b,[r,l],sec,i){q('bajo',r,t,.24);[0,1,2,1,2].forEach((k,j)=>q('uke',l[k]+12,t+(j+1)*b/2,.13-(j%2)*.03,.3-j*.12));if(i%2==0)l.slice(0,3).forEach((n,j)=>q('colchon',n,t-.3,.09,(j-1)*.4,b*7.5));if(i%4==3)q('gota',l[2]+24,t+1.5*b,.05,-.6)}},
 // Antártida: marcha de pingüinos en caja de música
 ant:{bpm:94,c:4,eco:.36,vol:1,
  mel:{A:'F5:.5 r:.5 D5:.5 r:.5 F5:.5 G5:.5 F5:1 | D5:.5 r:.5 Bb4:.5 r:.5 D5:2 | G5:.5 r:.5 Eb5:.5 r:.5 G5:.5 A5:.5 Bb5:1 | A5:1 G5:1 F5:2 | F5:.5 r:.5 D5:.5 r:.5 F5:.5 G5:.5 Bb5:1 | Bb5:1 A5:.5 G5:.5 D5:2 | Eb5:1 G5:1 F5:1 A5:1 | Bb5:3 r:1',
       B:'G5:2 Bb5:2 | A5:1 G5:1 D5:2 | Eb5:2 G5:2 | F5:3 r:1 | G5:2 Bb5:2 | D6:1 C6:1 Bb5:2 | C6:1 A5:1 G5:1 A5:1 | F5:3 r:1'},
  aco:{I:'Bb Gm Eb F',A:'Bb Gm Eb F Bb Gm F7 Bb',B:'Eb Gm Cm Bb Eb Gm F F'},
  forma:[['I'],['A','caja',.44],['A','caja',.44,'cristal'],['B','clarinete',.19],['A','piano',.44,'caja'],['I'],['B','cristal',.3],['A','caja',.44,'cristal'],['.',3]],
  toca(q,t,b,[r,l],sec,i){q('bajo',r,t,.3);q('bajo',i%2?r:r+7,t+2*b,.22);[1,3].forEach((d,j)=>rasga(q,'piano',l.slice(0,3),t+d*b,.13,j?.3:-.3));if(sec=='B')l.slice(0,3).forEach((n,j)=>q('colchon',n,t-.2,.07,(j-1)*.4,b*5));else[0,1,2,3].forEach(d=>q('escoba',60,t+d*b,d%2?.05:.025,d%2?.35:-.35))}},
 // Alta montaña: vals de arpa al amanecer
 mon:{bpm:84,c:3,eco:.42,vol:1,
  mel:{A:'E5:1 A5:1 C#6:1 | B5:2 A5:1 | F#5:1 A5:1 D6:1 | C#6:3 | B5:1 C#6:1 D6:1 | C#6:1 A5:1 E5:1 | F#5:1 A5:1 G#5:1 | B5:3 | E5:1 A5:1 C#6:1 | B5:1 C#6:1 A5:1 | F#5:1 A5:1 D6:1 | C#6:2 E5:1 | F#5:1 G#5:1 A5:1 | B5:1 A5:1 G#5:1 | A5:3 | r:3',
       B:'A5:2 F#5:1 | C#6:2 A5:1 | D6:1 C#6:1 B5:1 | A5:3 | F#5:2 A5:1 | E5:2 C#5:1 | D5:1 F#5:1 A5:1 | G#5:2 r:1'},
  aco:{I:'A D A E',A:'A E D A E A Bm E A F#m D A D E A A',B:'F#m A/C# Bm F#m D A Bm E'},
  forma:[['I'],['A','piano',.44],['B','flauta',.23],['A','piano',.44,'caja'],['I'],['B','clarinete',.18,'caja'],['A','flauta',.23,'caja'],['.',4]],
  toca(q,t,b,[r,l],sec,i){q('bajo',r,t,.26);const g=[l[0],l[1],l[2],l[0]+12,l[1]+12,l[2]];g.forEach((n,j)=>q('guitarra',n,t+j*b/2,j?.15:.2,-.4+j*.15));if(sec!='I'&&i%2==0)l.slice(0,3).forEach((n,j)=>q('colchon',n,t-.3,.07,(j-1)*.4,b*7))}},
 // Australia: zumbido hondo, palos y guitarra de polvo rojo
 aus:{bpm:92,c:4,eco:.22,vol:1.2,
  mel:{A:'E5:1 G#5:.5 B5:.5 B5:1 A5:1 | F#5:1 A5:1 D5:2 | C#5:.5 E5:.5 A5:1 C#6:1 A5:1 | B5:3 r:1 | E5:1 G#5:.5 B5:.5 D6:1 B5:1 | A5:1 F#5:1 A5:2 | C#6:1 B5:.5 A5:.5 F#5:1 A5:1 | G#5:1 F#5:1 E5:2',
       B:'B5:2 C#6:1 B5:1 | A5:2 E5:2 | F#5:1 A5:1 B5:1 A5:1 | G#5:3 r:1 | C#6:2 B5:1 G#5:1 | A5:1 F#5:1 D5:2 | E5:1 F#5:.5 G#5:.5 A5:1 C#6:1 | B5:3 r:1'},
  aco:{I:'E E D E',A:'E D A E E D A E',B:'E A D E C#m D A E'},
  forma:[['I'],['A','marimba',.48],['A','clarinete',.18,'caja'],['B','kalimba',.46],['I'],['A','marimba',.48,'kalimba'],['B','flauta',.22],['A','kalimba',.46],['.',2]],
  toca(q,t,b,[r,l],sec,i){if(r%12==4||r%12==9)q('dron',40,t,.2,-.15,b*4);else q('bajo',r,t,.3);[[0,-1],[1,1],[1.5,2],[2,-1],[3,1],[3.5,0]].forEach(([d,k])=>q('guitarra',k<0?r+(d?7:0):l[k],t+d*b,k<0?.36:.2,.3));(i%2?[0,1,2,3]:[0,1,2,2.5,3]).forEach(d=>q('madera',86,t+d*b,.07,-.5));if(sec!='I')q('tambor',43,t+2*b,.2,.1)}},
 // Arrecife: ukelele y tambor de acero con los pies en el agua
 tro:{bpm:112,c:4,eco:.2,vol:1,
  mel:{A:'G5:.5 E5:1 G5:.5 C6:1 B5:.5 A5:.5 | A5:.5 F5:1 A5:.5 C6:2 | B5:.5 G5:1 B5:.5 D6:1 C6:.5 B5:.5 | C6:1.5 G5:.5 E5:1 r:1 | G5:.5 E5:1 G5:.5 C6:1 B5:.5 G5:.5 | A5:.5 F5:1 A5:.5 C6:1 A5:1 | G5:.5 B5:1 A5:.5 G5:.5 F5:.5 D5:1 | C5:1 E5:1 C5:1 r:1',
       B:'A5:1.5 C6:.5 A5:1 F5:1 | G5:1.5 C6:.5 G5:2 | F5:1 A5:.5 F5:.5 D5:1 F5:1 | E5:1 G5:1 C6:1 r:1 | A5:1.5 C6:.5 A5:1 F5:1 | E5:1.5 G5:.5 C6:2 | D6:1 C6:.5 A5:.5 D5:1 F5:1 | G5:2 B5:1 r:1'},
  aco:{I:'C F G C',A:'C F G C C F G C',B:'F C Dm C F C Dm G'},
  forma:[['I'],['A','acero',.4],['A','acero',.4,'caja'],['B','flauta',.23],['A','marimba',.48],['I'],['B','acero',.38,'caja'],['A','acero',.4],['.',2]],
  toca(q,t,b,[r,l],sec,i){[[0,.2],[1,.15],[1.5,.13],[2.5,.15],[3,.17],[3.5,.12]].forEach(([d,v])=>rasga(q,'uke',l.slice(0,3).map(n=>n+12),t+d*b,v,.3));q('bajo',r,t,.36);q('bajo',r+7,t+1.5*b,.24);q('bajo',r,t+3*b,.24);if(sec!='I')for(let j=0;j<4;j++)q('escoba',60,t+(j+.5)*b,.055,-.35)}},
 // Manglar: balanceo perezoso entre raíces
 man:{bpm:84,c:4,sw:.15,eco:.24,vol:1,
  mel:{A:'C5:.5 D5:.5 F5:1 A5:1 G5:.5 F5:.5 | D5:1 F#5:1 A5:2 | Bb5:.5 A5:.5 G5:1 D5:1 F5:1 | E5:1 G5:1 C5:1 r:1 | C5:.5 D5:.5 F5:1 A5:1 C6:1 | D6:1 C6:.5 A5:.5 F#5:2 | G5:.5 A5:.5 Bb5:1 G5:.5 E5:.5 D5:1 | F5:3 r:1',
       B:'D6:1.5 C6:.5 Bb5:1 G5:1 | C6:1 A5:1 F5:2 | Bb5:1 G5:.5 F5:.5 D5:1 G5:1 | A5:3 r:1 | D6:1.5 C6:.5 Bb5:2 | C6:1 A5:.5 F5:.5 D5:2 | B5:1 A5:1 G5:1 F5:1 | E5:1 G5:1 Bb5:1 r:1'},
  aco:{I:'F6 D7 Gm7 C7',A:'F6 D7 Gm7 C7 F6 D7 C7 F6',B:'Bb F6 Gm7 F6 Bb F6 G7 C7'},
  forma:[['I'],['A','clarinete',.21],['A','piano',.42],['B','clarinete',.2,'caja'],['I'],['A','marimba',.46],['B','piano',.42,'caja'],['A','clarinete',.21],['.',2]],
  toca(q,t,b,[r,l],sec,i){[r,r+(l[1]-l[0]),r+7,r+(l[3]-l[0])].forEach((n,j)=>q('bajo',n,t+j*b,j?.24:.34));[1,3].forEach(d=>rasga(q,'guitarra',l.slice(0,4),t+d*b,.15,.3));if(i%2)rasga(q,'guitarra',l.slice(0,4),t+2.65*b,.1,.3);[0,1,1.65,2,3,3.65].forEach(d=>q('escoba',60,t+d*b,d%2==1?.06:.035,-.35))}},
 // Océano abierto: arpa que va y viene como el oleaje
 oce:{bpm:72,c:4,eco:.5,vol:1.35,
  mel:{A:'G5:2 Bb5:1 Eb5:1 | C6:2 G5:2 | Eb5:1 G5:1 Bb5:2 | F5:3 r:1 | G5:2 Bb5:1 D6:1 | C6:1 Bb5:1 G5:2 | Ab5:1 G5:1 F5:1 C5:1 | Bb4:1 D5:1 F5:2',
       B:'C6:3 Bb5:1 | G5:4 | Ab5:2 C6:2 | Bb5:3 r:1 | Eb5:1 G5:1 C6:2 | Bb5:2 G5:2 | F5:2 Ab5:1 G5:1 | Eb5:3 r:1'},
  aco:{I:'Ebmaj7 Abmaj7',A:'Ebmaj7 Abmaj7 Cm7 Bb Ebmaj7 Cm7 Fm7 Bb',B:'Abmaj7 Ebmaj7 Fm7 Bb Cm7 Ebmaj7 Bb Eb'},
  forma:[['I'],['I'],['A','piano',.42],['B','flauta',.2],['A','cristal',.32,'caja'],['I'],['B','gota',.38],['A','flauta',.2,'caja'],['.',2]],
  toca(q,t,b,[r,l],sec,i){q('bajo',r,t,.26);[0,1,2,3,4,3,2,1].forEach((k,j)=>q('guitarra',l[k%l.length]+(k>=l.length?12:0),t+j*b/2,.11+.06*Math.sin(j/7*Math.PI),-.4+k*.2));l.slice(0,3).forEach((n,j)=>q('hondo',n,t-.3,.1,(j-1)*.4,b*6));if(sec=='I'&&i==1)q('canto',l[1],t+b,.09,.5,b*3.5)}}
});
const GRADO={'6':[0,4,7,9],'':[0,4,7],m:[0,3,7],'7':[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],m9:[0,3,7,14],sus2:[0,2,7],sus4:[0,5,7]};
// un acorde da su bajo y sus notas en el registro medio
function acorde(s){const[a,b]=s.split('/'),m=/^([A-G][#b]?)(.*)$/.exec(a),r=midi(m[1]+'3');let l=GRADO[m[2]].map(k=>r+k);while(l[0]<53)l=l.map(n=>n+12);if(l[0]>62)l=l.map(n=>n-12);const bj=midi((b||m[1])+'2');return[bj<40?bj+12:bj,l]}
for(const p of Object.values(P)){for(const k in p.mel){let t=0;p.mel[k]=p.mel[k].split('|').flatMap((c,i)=>{let s=0;const l=c.trim().split(/\s+/).map(x=>{const[n,d]=x.split(':'),o={n:n=='r'?0:midi(n),t:i*p.c+s,d:+d};s+=+d;return o});if(Math.abs(s-p.c)>.001)throw new Error('compás '+(i+1)+' de '+k);return l}).filter(o=>o.n)}
  for(const k in p.aco)p.aco[k]=p.aco[k].split(' ').map(acorde)}

// ---------- Ambiente ----------
// solo viento, agua y hojas: los animales nunca suenan por su cuenta (sus voces están en voces.js)
// capas continuas: [tipo de filtro, frecuencia, anchura, volumen, vaivén en segundos, cuánto se mece]. suelto: [sonido, cada cuántos segundos, volumen]
const AMB={
 hie:{c:[['bandpass',430,.6,.1,12,.72],['lowpass',300,.4,.08,9,.7]],d:[['goteo',7,.022],['hojas',8,.05]],n:[['goteo',9,.018]]},
 pre:{c:[['lowpass',400,.4,.24,9,.72]],d:[['burbuja',4.2,.06]],n:[['burbuja',5,.05]]},
 cre:{c:[['bandpass',620,.5,.09,10,.66],['lowpass',360,.5,.08,8,.7]],d:[['hojas',8,.05]],n:[['goteo',12,.02],['hojas',10,.045]]},
 jur:{c:[['bandpass',560,.5,.09,11,.66],['lowpass',340,.5,.08,8,.7]],d:[['hojas',8,.05]],n:[['goteo',10,.025],['hojas',10,.045]]},
 tri:{c:[['bandpass',500,.5,.09,10,.66]],d:[['hojas',8,.05]],n:[['goteo',12,.025],['hojas',10,.045]]},
 car:{c:[['bandpass',380,.5,.08,11,.6]],d:[['burbuja',4,.04],['goteo',6,.035],['hojas',8,.05]],n:[['burbuja',5,.04],['hojas',10,.045]]},
 jap:{c:[['bandpass',560,.5,.05,9,.62]],d:[['goteo',7,.035],['hojas',8,.05]],n:[['goteo',9,.03],['hojas',10,.045]]},
 mad:{c:[['bandpass',600,.5,.05,9,.62]],d:[['hojas',8,.05]],n:[['hojas',10,.045]]},
 pra:{c:[['bandpass',520,.5,.08,9,.7]],d:[['hojas',8,.05]],n:[['hojas',10,.045]]},
 jar:{c:[['bandpass',640,.5,.04,9,.55]],d:[['goteo',8,.03],['hojas',8,.05]],n:[['hojas',10,.045]]},
 arr:{c:[['lowpass',520,.4,.2,7.5,.65]],d:[['burbuja',3.2,.07],['campanilla',9,.02]],n:[['burbuja',4.5,.06]]},
 gra:{c:[['bandpass',560,.5,.05,9,.6]],d:[['hojas',8,.05]],n:[['hojas',10,.045]]},
 med:{c:[['lowpass',520,.4,.2,7,.75]],d:[['hojas',8,.05]],n:[['hojas',10,.045]]},tai:{c:[['bandpass',420,.5,.09,11,.6]],d:[['hojas',8,.05]],n:[['hojas',10,.045]]},
 sab:{c:[['bandpass',600,.5,.05,9,.7]],d:[['hojas',8,.05]],n:[['hojas',10,.045]]},des:{c:[['bandpass',380,.7,.11,13,.8]],d:[],n:[]},
 con:{c:[['bandpass',1500,.4,.03,8,.4]],d:[['hojas',8,.05]],n:[['hojas',10,.045]]},ama:{c:[['bandpass',2400,.3,.03,9,.4]],d:[['hojas',8,.05]],n:[['hojas',10,.045]]},
 nub:{c:[['bandpass',700,.4,.07,12,.7]],d:[['goteo',3,.05],['hojas',8,.05]],n:[['goteo',2.4,.05],['hojas',10,.045]]},art:{c:[['bandpass',520,.9,.1,12,.85]],d:[['campanilla',9,.035]],n:[['campanilla',7,.035]]},
 ant:{c:[['bandpass',460,.9,.13,10,.85]],d:[['campanilla',12,.028]],n:[['campanilla',12,.028]]},mon:{c:[['bandpass',560,1,.11,9,.85]],d:[['campanilla',8,.04],['hojas',8,.05]],n:[['hojas',10,.045]]},
 aus:{c:[['bandpass',500,.5,.05,10,.6]],d:[['hojas',8,.05]],n:[['hojas',10,.045]]},tro:{c:[['lowpass',620,.4,.23,6.5,.75]],d:[['hojas',8,.05]],n:[['hojas',10,.045]]},
 man:{c:[['lowpass',400,.4,.1,8,.5]],d:[['burbuja',4,.07],['hojas',8,.05]],n:[['burbuja',4,.06],['hojas',10,.045]]},oce:{c:[['lowpass',430,.4,.24,8.5,.7]],d:[['burbuja',5,.06]],n:[['burbuja',7,.05]]},abi:{c:[['lowpass',170,.5,.3,14,.4]],d:[['burbuja',4.5,.08]],n:[['burbuja',4.5,.08]]}};
const chirp=(l,f)=>{const o=new Float32Array(SR*l|0);let p=0;for(let i=0;i<o.length;i++){const[h,v]=f(i/o.length,i/SR);p+=TAU*h/SR;o[i]=Math.sin(p)*v}return bordes(o,.004,.01)};
const SON={
 // hojas que mueve una racha de viento
 hojas:()=>{const n=SR*(1.3+azar()*.9)|0,o=new Float32Array(n);let a=0,b=0,r=0;for(let i=0;i<n;i++){const u=i/n;if(i%900==0)r=.45+.55*azar();const x=ruido();a+=(x-a)*.34;b+=(a-b)*.09;o[i]=(a-b)*Math.sin(u*Math.PI)**1.6*r*.9}let q=0;for(let i=0;i<n;i++){q+=(o[i]-q)*.5;o[i]=q}return o},
 goteo:()=>{const b=900+azar()*900;return chirp(.12,u=>[b*(1+u*.7),Math.exp(-u*5)*.8])},
 burbuja:()=>{const b=230+azar()*260,n=1+azar()*4|0;return chirp(n*.11,u=>{const q=u*n%1;return[b*(1+(u*n|0)*.16)*(1+q*.9),q<.8?Math.sin(q/.8*Math.PI)**2*.8:0]})},
 campanilla:()=>campana([1568,1760,2093,2349][azar()*4|0],2.6,[[1,.5,.9],[2.76,.12,.4]],0,.01)};

// ---------- Reproductor ----------
// Sirve igual para el juego que para grabar una prueba sin altavoces
MUS.crea=(ac)=>{const M={ac},n=(t,o={})=>Object.assign(ac['create'+t](),o),gan=(v,a)=>{const g=ac.createGain();g.gain.value=v;g.connect(a);return g},memo={},T=()=>ac.currentTime;
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=5;lim.attack.value=.006;lim.release.value=.25;lim.connect(ac.destination);
  M.efx=gan(1,lim);M.mus=gan(.6,lim);M.amb=gan(.6,lim);
  const fil=ac.createBiquadFilter();fil.type='lowpass';fil.frequency.value=9000;fil.Q.value=.3;fil.connect(M.mus);const agacha=gan(1,fil);
  const rev=ac.createConvolver(),AR=ac.sampleRate,ir=ac.createBuffer(2,AR*2.8|0,AR);for(const c of[0,1]){const d=ir.getChannelData(c);let l=0;for(let i=0;i<d.length;i++){const t=i/d.length;l+=(ruido()-l)*(.55-.42*t)*Math.min(1,SR/AR);d[i]=l*Math.exp(-t*5.2)*Math.min(1,i/400)}}rev.buffer=ir;const vuelta=gan(.8,agacha);rev.connect(vuelta);
  const buf=(k,f)=>{let b=memo[k];if(!b){const d=f();b=memo[k]=ac.createBuffer(1,d.length,SR);b.copyToChannel?b.copyToChannel(d,0):b.getChannelData(0).set(d)}return b};
  let cur=null,noche=false;
  function pieza(id){const p=P[MUS.usa(id)],b=60/p.bpm,o={id,p,sal:gan(0,agacha),eco:gan(p.eco,rev),i:0,t:0,fin:false};o.sal.connect(o.eco);
    o.toca=(ins,m,t,v,pan=0,seg=0)=>{const L=LARGO.has(ins),s=L?Math.round(seg*10)/10:0,B=buf(ins+m+'_'+s,()=>INS[ins](hz(m),s||undefined)),q=ac.createBufferSource(),g=ac.createGain();q.buffer=B;g.gain.value=v*(ins=='escoba'||L?1:.9+azar()*.2);q.connect(g);if(pan&&ac.createStereoPanner){const w=ac.createStereoPanner();w.pan.value=pan;g.connect(w);w.connect(o.sal)}else g.connect(o.sal);q.start(Math.max(0,t+(L||ins=='escoba'?0:azar()*.008)))};
    // la forma se despliega en una lista de compases
    o.comp=p.forma.flatMap(([s,quien,v,dobla])=>s=='.'?Array.from({length:quien},()=>null):p.aco[s].map((a,i)=>({s,i,a,quien,v,dobla,mel:quien?p.mel[s].filter(x=>x.t>=i*p.c&&x.t<(i+1)*p.c).map(x=>({...x,t:x.t-i*p.c})):[]})));
    o.b=b;return o}
  function compas(o){const sw=o.p.sw||0,c=o.comp[o.i%o.comp.length],t=o.t,b=o.b;o.i++;o.t+=o.p.c*b;if(!c)return;o.p.toca(o.toca,t,b,c.a,c.s,c.i);
    for(const x of c.mel){const q=noche&&c.quien=='marimba'?'caja':c.quien,v=c.v*(noche?.8:1)*(x.t==0?1:.88);o.toca(q,x.n,t+(x.t+(x.t%1==.5?sw:0))*b,v,-.08,x.d*b*.98);if(c.dobla&&x.d>=1&&!noche)o.toca(c.dobla,x.n+12>88?x.n:x.n+12,t+x.t*b+.02,v*.2,.35,x.d*b*.98)}}
  M.toca=(id,ya)=>{if(cur&&cur.id==id)return;const t=T();if(cur){const v=cur;v.fin=true;v.sal.gain.cancelScheduledValues(t);v.sal.gain.setTargetAtTime(0,t,.5);setTimeout(()=>{v.sal.disconnect();v.eco.disconnect()},9000)}cur=pieza(id);cur.t=t+(ya||1.2);cur.sal.gain.setTargetAtTime(cur.p.vol,t+(ya?0:.6),.5);ambiente(id)};
  M.programa=hasta=>{while(cur&&cur.t<hasta)compas(cur);suelta(hasta)};
  // ambiente
  let am=null;const rd=buf('ruido',()=>{const o=new Float32Array(SR*5);for(let i=0;i<o.length;i++)o[i]=ruido()*.7;const F=SR*.3|0;for(let i=0;i<F;i++)o[i]=o[i]*Math.sqrt(i/F)+o[o.length-F+i]*Math.sqrt(1-i/F);return o.slice(0,o.length-F)});
  function ambiente(id){const t=T();if(am){const v=am;v.sal.gain.setTargetAtTime(0,t,.5);setTimeout(()=>{v.par.forEach(q=>{try{q.stop()}catch(e){}});v.sal.disconnect()},4000)}
    const d=AMB[id];am={d,sal:gan(0,M.amb),par:[],sig:{}};am.sal.gain.setTargetAtTime(1,t+.3,.8);
    d.c.forEach(([ty,f,Q,v,per,va],k)=>{const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=gan(v*(1-va/2),am.sal),l=ac.createOscillator(),lg=gan(v*va/2,g.gain),l2=ac.createOscillator(),lf=gan(f*.28,q.frequency);s.buffer=rd;s.loop=true;q.type=ty;q.frequency.value=f;q.Q.value=Q;l.frequency.value=1/per;l2.frequency.value=1/(per*1.618);s.connect(q);q.connect(g);l.connect(lg);l2.connect(lf);s.start(t);l.start(t);l2.start(t);am.par.push(s,l,l2)})}
  function suelta(hasta){if(!am)return;for(const[k,cada,v]of am.d[noche?'n':'d']){am.sig[k]??=T()+1+azar()*cada;while(am.sig[k]<hasta){const q=ac.createBufferSource(),g=gan(v*(.5+azar()*.6),am.sal);q.buffer=buf(k+(azar()*7|0),SON[k]);if(ac.createStereoPanner){const w=ac.createStereoPanner();w.pan.value=azar()*1.5-.75;g.disconnect();g.connect(w);w.connect(am.sal)}q.playbackRate.value=.95+azar()*.1;q.connect(g);q.start(Math.max(T(),am.sig[k]));am.sig[k]+=cada*(.5+azar())}}}
  // lluvia, viento y truenos
  let cae=null;M.tiempo=(ll,vi)=>{if(!cae){if(ll<.05&&vi<.05)return;const mk=(ty,f,Q)=>{const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=gan(0,M.amb);s.buffer=rd;s.loop=true;q.type=ty;q.frequency.value=f;q.Q.value=Q;s.connect(q);q.connect(g);s.start();return g.gain};cae=[mk('bandpass',2600,.35),mk('lowpass',420,.6)]}cae[0].setTargetAtTime(ll*.16,T(),.8);cae[1].setTargetAtTime(vi*.3,T(),1.2)};
  M.trueno=()=>{const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=gan(0,M.amb),t=T()+.5;s.buffer=rd;q.type='lowpass';q.frequency.value=120;s.connect(q);q.connect(g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1.3,t+.15);g.gain.exponentialRampToValueAtTime(.001,t+3);s.start(t);s.stop(t+3.2)};
  M.noche=v=>{if(v==noche)return;noche=v;if(am)am.sig={};fil.frequency.setTargetAtTime(v?3200:9000,T(),1.5)};
  M.baja=(v,s=.4)=>agacha.gain.setTargetAtTime(v,T(),s);
  M.vol=(m,a,e)=>{for(const[g,v]of[[M.mus,m],[M.amb,a*1.8],[M.efx,e]])g.gain.setTargetAtTime(v,T(),.08)};
  return M};
// cada mundo tiene su pieza
MUS.usa=id=>P[id]?id:'med';
MUS.P=P;MUS.INS=INS;MUS.SON=SON;MUS.AMB=AMB;MUS.hz=hz;MUS.SR=SR;
if(typeof module!='undefined')module.exports=MUS;
})();
