// Taller de plastilina: funde esferas y cápsulas en una sola pieza (SDF + surface nets),
// pinta por vértice y anota cómo se anima cada zona. Adelante = +x, arriba = +y.
// an: [tipo, pivote, fase, amplitud]. 1 pata, 2 ala, 3 cola, 4 mecerse, 5 ojo, 6 rueda (gira sobre z en la altura del pivote),
// 7 tiovivo (gira sobre y; el pivote es cuánto sube y baja), 8 cabina de noria (recorre el círculo sin volcar).
const P=(c,r,col,o)=>({c,r:Array.isArray(r)?r:[r,r,r],col,...o});
const L=(a,b,r1,r2,col,o)=>({a,b,r1,r2,col,...o});
const mir=(...ps)=>ps.flatMap(p=>{const q={...p};
  if(p.c)q.c=[p.c[0],p.c[1],-p.c[2]];else{q.a=[p.a[0],p.a[1],-p.a[2]];q.b=[p.b[0],p.b[1],-p.b[2]]}
  if(p.rot)q.rot=[-p.rot[0],-p.rot[1],p.rot[2]];
  if(p.an&&p.an[0]==1)q.an=[1,p.an[1],p.an[2]+Math.PI,p.an[3]];return[p,q]});
const hex=(()=>{const m={};return c=>c.isColor?c:(m[c]||(m[c]=new THREE.Color(c)))})();
const sstep=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};

// Tinta: rayas, manchas y máscaras de borde limpio. En paint(), ink(v) pinta donde v>0 con el color 0 del modelo e ink(v,1) con el 1.
const INK=[-1,-1],ink=(v,k=0)=>{INK[k]=Math.max(INK[k],v)};const rub=(v,k=0)=>{INK[k]=Math.min(INK[k],v)};
const packc=c=>hex(c).getHex();
class Clay{
  constructor(){this.p=[];this.n=[];this.c=[];this.a=[];this.m=[];this.i=[];this.q=[]}
  dist(q,x,y,z){
    if(q.c){x-=q.c[0];y-=q.c[1];z-=q.c[2];
      if(q.inv){const e=q.inv,X=e[0]*x+e[3]*y+e[6]*z,Y=e[1]*x+e[4]*y+e[7]*z;z=e[2]*x+e[5]*y+e[8]*z;x=X;y=Y}
      const r=q.r,a=r[0],b=r[1],c=r[2],u=x/a,v=y/b,w=z/c,k0=Math.sqrt(u*u+v*v+w*w),u1=u/a,v1=v/b,w1=w/c,k1=Math.sqrt(u1*u1+v1*v1+w1*w1);
      return k1<1e-6?-Math.min(a,b,c):k0*(k0-1)/k1}
    const qa=q.a,qb=q.b,a0=qa[0],a1=qa[1],a2=qa[2],bx=qb[0]-a0,by=qb[1]-a1,bz=qb[2]-a2;x-=a0;y-=a1;z-=a2;
    const h=Math.min(1,Math.max(0,(x*bx+y*by+z*bz)/(bx*bx+by*by+bz*bz||1)));
    x-=bx*h;y-=by*h;z-=bz*h;return Math.sqrt(x*x+y*y+z*z)-(q.r1+(q.r2-q.r1)*h)}
  sculpt(...a){this.mole=1;return this.sculpt0(...a)}
  sculpt0(ps,{k=.1,res=44,paint,rough=.78,glow=0,sharp=55,ink:ik}={}){const c0=ik?packc(ik[0]):0,c1=ik&&ik[1]?packc(ik[1]):0;
    ps=ps.flat();if(Clay.low)res=Math.max(18,res*.6);const lo=[9,9,9],hi=[-9,-9,-9];
    for(const q of ps){
      if(q.rot){const e=new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...q.rot))).elements;q.inv=e}
      const R=q.c?Math.max(...q.r):Math.max(q.r1,q.r2);
      for(let i=0;i<3;i++){const A=q.c?q.c[i]:Math.min(q.a[i],q.b[i]),B=q.c?q.c[i]:Math.max(q.a[i],q.b[i]),r=q.c&&!q.rot?q.r[i]:R;lo[i]=Math.min(lo[i],A-r);hi[i]=Math.max(hi[i],B+r)}}
    const D=this.dist,f=this.f=(x,y,z)=>{let d=1e9;for(const q of ps){const e=D(q,x,y,z),kk=q.k||k,h=Math.max(kk-Math.abs(d-e),0)/kk;d=Math.min(d,e)-h*h*kk*.25}return d};
    const size=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]),s=size/res;
    const N=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/s)+5),o=lo.map(v=>v-2*s),[nx,ny,nz]=N,V=new Float32Array(nx*ny*nz);
    const I=(x,y,z)=>x+nx*(y+ny*z);
    // por bloques: solo se calcula fino cerca de la superficie, y solo con las piezas que tocan ese bloque
    const cd=new Float64Array(ps.length),mk=Math.max(k,...ps.map(q=>q.k||0)),fl=(l,x,y,z)=>{let d=1e9;for(let i=0;i<l.length;i++){const q=l[i],e=D(q,x,y,z),kk=q.k||k,h=Math.max(kk-Math.abs(d-e),0)/kk;d=Math.min(d,e)-h*h*kk*.25}return d},LA=new Map,LB=new Map,bi=(x,y,z)=>(x>>2)+1024*((y>>2)+1024*(z>>2));
    const BS=4,mg=BS*s*1.75;for(let bz=0;bz<nz;bz+=BS)for(let by=0;by<ny;by+=BS)for(let bx=0;bx<nx;bx+=BS){const X=o[0]+(bx+1.5)*s,Y=o[1]+(by+1.5)*s,Z=o[2]+(bz+1.5)*s;let d=1e9,mn=1e9;for(let i=0;i<ps.length;i++){const q=ps[i],e=D(q,X,Y,Z),kk=q.k||k,h=Math.max(kk-Math.abs(d-e),0)/kk;cd[i]=e;if(e<mn)mn=e;d=Math.min(d,e)-h*h*kk*.25}const far=Math.abs(d)>mg;let f=null;
      if(!far){const a=mn+s*10+mk*1.3,b=mn+s*13+mk*1.3+size*.2,l=ps.filter((q,i)=>cd[i]<a),j=bi(bx,by,bz);LA.set(j,l);LB.set(j,ps.filter((q,i)=>cd[i]<b));f=(x,y,z)=>fl(l,x,y,z)}
      if(far){for(let z=bz;z<Math.min(nz,bz+BS);z++)for(let y=by;y<Math.min(ny,by+BS);y++)for(let x=bx;x<Math.min(nx,bx+BS);x++)V[I(x,y,z)]=d;continue}
      // y dentro del bloque, de dos en dos
      for(let cz=bz;cz<Math.min(nz,bz+BS);cz+=2)for(let cy=by;cy<Math.min(ny,by+BS);cy+=2)for(let cx=bx;cx<Math.min(nx,bx+BS);cx+=2){const d2=f(o[0]+(cx+.5)*s,o[1]+(cy+.5)*s,o[2]+(cz+.5)*s),no=Math.abs(d2)>s*3.8;
        for(let z=cz;z<Math.min(nz,cz+2);z++)for(let y=cy;y<Math.min(ny,cy+2);y++)for(let x=cx;x<Math.min(nx,cx+2);x++)V[I(x,y,z)]=no?d2:f(o[0]+x*s,o[1]+y*s,o[2]+z*s)}}
    const id=new Int32Array(V.length).fill(-1),e=s*.6,col=new THREE.Color();
    for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
      let cx=0,cy=0,cz=0,n=0;
      for(let a=0;a<8;a++)for(let b=0;b<3;b++){if(a>>b&1)continue;const q=a|1<<b,ax=a&1,ay=a>>1&1,az=a>>2,qx=q&1,qy=q>>1&1,qz=q>>2;
        const va=V[I(x+ax,y+ay,z+az)],vq=V[I(x+qx,y+qy,z+qz)];if(va<0==vq<0)continue;const t=va/(va-vq);cx+=ax+(qx-ax)*t;cy+=ay+(qy-ay)*t;cz+=az+(qz-az)*t;n++}
      if(!n)continue;let X=o[0]+(x+cx/n)*s,Y=o[1]+(y+cy/n)*s,Z=o[2]+(z+cz/n)*s;
      const j=bi(x,y,z),la=LA.get(j)||ps,ps1=LB.get(j)||ps,ga=fl(la,X+e,Y,Z)-fl(la,X-e,Y,Z),gb=fl(la,X,Y+e,Z)-fl(la,X,Y-e,Z),gc=fl(la,X,Y,Z+e)-fl(la,X,Y,Z-e),gl=Math.hypot(ga,gb,gc)||1,g=[ga/gl,gb/gl,gc/gl],d=fl(la,X,Y,Z);X-=g[0]*d;Y-=g[1]*d;Z-=g[2]*d;
      let best=ps1[0],bd=1e9;const ds=ps1.map(q=>{const v=D(q,X,Y,Z);if(v<bd){bd=v;best=q}return v});
      let w=0;col.setRGB(0,0,0);ps1.forEach((q,i)=>{const h=Math.exp(-(ds[i]-bd)*sharp/size);w+=h;const c=hex(q.col);col.r+=c.r*h;col.g+=c.g*h;col.b+=c.b*h});col.multiplyScalar(1/w);
      INK[0]=INK[1]=-1;if(paint)paint(col,X,Y,Z,g[0],g[1],g[2],best);
      const q=size*.09,ao=Math.min(1,Math.max(0,fl(ps1,X+g[0]*q,Y+g[1]*q,Z+g[2]*q)/q));col.r*=.62+.38*ao;col.g*=.5+.5*ao;col.b*=.58+.42*ao;
      id[I(x,y,z)]=this.vert(X,Y,Z,g[0],g[1],g[2],col,best.an,rough,best.glow??glow,ao,ik?[Math.max(-1,Math.min(1,INK[0])),c0,Math.max(-1,Math.min(1,INK[1])),c1]:null)}
    const st=[1,nx,nx*ny];
    for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){const i=I(x,y,z);
      for(let u=0;u<3;u++){const a=V[i]<0,b=V[i+st[u]]<0;if(a==b)continue;const v=st[(u+1)%3],w=st[(u+2)%3],A=id[i-v-w],B=id[i-w],C=id[i],E=id[i-v];
        a?this.i.push(A,B,C,A,C,E):this.i.push(A,C,B,A,E,C)}}
    return this}
  grad(x,y,z,e){const f=this.f,a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l]}
  vert(x,y,z,a,b,c,col,an,rough=.78,glow=0,ao=1,q=null){q?this.q.push(...q):this.q.push(-1,0,-1,0);this.p.push(x,y,z);this.n.push(a,b,c);this.c.push(col.r,col.g,col.b);an?this.a.push(...an):this.a.push(0,0,0,0);this.m.push(rough,glow,ao);return this.p.length/3-1}
  geo(g,col,{an,rough,glow,m}={}){if(m)g.applyMatrix4(m);const b=this.p.length/3,p=g.attributes.position,n=g.attributes.normal,c=hex(col);
    for(let i=0;i<p.count;i++)this.vert(p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),c,an,rough,glow);
    if(g.index)for(const i of g.index.array)this.i.push(b+i);else for(let i=0;i<p.count;i++)this.i.push(b+i);return this}
  ball(c,r,col,o={}){r=Array.isArray(r)?r:[r,r,r];const sg=Clay.low?Math.max(5,(o.seg||14)*.6|0):o.seg||14,g=new THREE.SphereGeometry(1,sg,Math.max(4,sg*.7|0));
    return this.geo(g,col,{...o,m:new THREE.Matrix4().compose(new THREE.Vector3(...c),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot||[0,0,0]))),new THREE.Vector3(...r))})}
  // tubo que adelgaza de r0 a r1
  tube(pts,r0,r1,col,o={}){const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),n=Clay.low?Math.max(2,(o.n||8)*.6|0):o.n||8,m=Clay.low?4:o.seg||7,F=cv.computeFrenetFrames(n),b=this.p.length/3,c0=hex(col),c1=hex(o.tip||col),c=new THREE.Color();
    for(let i=0;i<=n;i++){const t=i/n,q=cv.getPointAt(t),r=r0+(r1-r0)*t;c.copy(c0).lerp(c1,t);for(let j=0;j<m;j++){const a=j/m*6.2832,x=Math.cos(a),y=Math.sin(a),N=F.normals[i],B=F.binormals[i],nx=N.x*x+B.x*y,ny=N.y*x+B.y*y,nz=N.z*x+B.z*y;this.vert(q.x+nx*r,q.y+ny*r,q.z+nz*r,nx,ny,nz,c,o.an,o.rough,o.glow)}}
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){const A=b+i*m+j,B=b+i*m+(j+1)%m,C=A+m,D=B+m;this.i.push(A,B,C,B,D,C)}
    const e=pts[pts.length-1];if(r1>.008&&o.bola!==0)this.ball(e,r1,o.tip||col,{...o,seg:8,rot:null});return this}
  tube2(pts,...r){this.tube(pts,...r);return this.tube(pts.map(p=>[p[0],p[1],-p[2]]),...r)}
  // hoja o ala plana con grosor, en el plano dado por los ejes u (largo) y v (ancho)
  leaf(o,u,v,col,opt={}){const U=new THREE.Vector3(...u),W=new THREE.Vector3(...v),n=new THREE.Vector3().crossVectors(U,W).normalize(),len=U.length(),wd=W.length();
    const m=new THREE.Matrix4().makeBasis(U.normalize(),W.normalize(),n).setPosition(o[0]+u[0]/2,o[1]+u[1]/2,o[2]+u[2]/2);const g=new THREE.SphereGeometry(1,Clay.low?9:16,Clay.low?6:10);g.scale(len/2,wd/2,opt.th||.02);return this.geo(g,col,{...opt,m})}
  hit(o,d){let t=0;for(;t<3;t+=.01)if(this.f(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t)>0)break;const q=[o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t];return[q,this.grad(...q,.03)]}
  // botón aplastado pegado a la superficie
  dot(o,yaw,pitch,r,col,opt={}){const d=[Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),Math.sin(yaw)*Math.cos(pitch)],[q,n]=this.hit(o,d);
    const z=new THREE.Vector3(...n),x=new THREE.Vector3(0,1,0).cross(z).normalize(),y=z.clone().cross(x),R=Array.isArray(r)?r:[r,r,r*.4];
    const g=new THREE.SphereGeometry(1,Clay.low?9:16,Clay.low?7:12);g.scale(...R);this.geo(g,col,{...opt,m:new THREE.Matrix4().makeBasis(x,y,z).setPosition(q[0]+n[0]*(opt.out||0),q[1]+n[1]*(opt.out||0),q[2]+n[2]*(opt.out||0))});return[q,x,y,z]}
  // La cara de la casa: ojos muy separados, brillo doble y mofletes
  eyes(o,{yaw=.62,pitch=.12,r=.075,cheek='#ff7f78',col='#2a1626',ring,cy=.34,cp=.42,shine=1}={}){
    for(const s of[1,-1]){const Y=yaw*s;
      if(ring)this.dot(o,Y,pitch,[r*1.5,r*1.7,r*.4],ring);
      const d=[Math.cos(Y)*Math.cos(pitch),Math.sin(pitch),Math.sin(Y)*Math.cos(pitch)],[c]=this.hit(o,d),fr=Math.abs(Math.cos(Y))>.6,an=[5,c[1],fr?c[2]:c[0],fr?r:-r],bz=[5.3,c[1],c[2],c[0]];
      const[q,x,y,z]=this.dot(o,Y,pitch,[r*.92,r*1.2,r*.55],col,{an,rough:.12,out:ring?r*.25:0}),out=ring?r*.25:0;
      const at=(a,b,e)=>q.map((v,i)=>v+x.getComponent(i)*a*r+y.getComponent(i)*b*r+z.getComponent(i)*(e*r+out));
      if(shine){this.ball(at(.3,.5,.42),r*.3,'#ffffff',{an:bz,rough:.3,glow:.5,seg:8});this.ball(at(-.32,-.45,.42),r*.15,'#ffffff',{an:bz,rough:.3,glow:.3,seg:6})}
      if(!Clay.low&&r>.04)this.ball(at(0,-.62,.3),[r*.46,r*.2,r*.16],'#8a4f6a',{an:bz,rough:.3,glow:.12,seg:10});
      if(cheek)this.dot(o,(yaw+cy)*s,pitch-cp,[r*1.05,r*.75,r*.22],cheek)}
    return this}
  build(){const g=new THREE.BufferGeometry(),A=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));
    A('position',this.p,3);A('normal',this.n,3);A('color',this.c,3);A('aA',this.a,4);A('aM',this.m,3);A('aQ',this.q,4);{let L=0,W=0;for(let i=0;i<this.a.length;i+=4)if(this.a[i]==1){L=Math.max(L,this.a[i+1]);W=Math.max(W,Math.abs(this.a[i+3]))}g.userData.leg=L;g.userData.step=3*L*W}const N=this.neck,H=new Float32Array(this.p.length);if(N){const d2=N[2]*N[2]+N[3]*N[3];for(let i=0;i<H.length;i+=3){const t=((this.p[i]-N[0])*N[2]+(this.p[i+1]-N[1])*N[3])/d2;H[i]=N[5]?sstep(.03,N[5],t):sstep(.12,.72,t);H[i+1]=N[0];H[i+2]=N[1]}
      const D=Math.sqrt(d2)+(N[4]||.2);g.userData.nod=Math.min(2.1,Math.atan2(N[3],N[2])+Math.asin(Math.min(.95,Math.max(-.5,(N[1]-.1)/D))))}
    g.setAttribute('aH',new THREE.BufferAttribute(H,3));g.setIndex(this.i);g.computeBoundingSphere();g.computeBoundingBox();return g}}

// Relieve de huellas precalculado (gradiente en un volumen 3D que se repite)
const GRAIN=(()=>{const n=48,h=(s)=>{const a=new Float32Array(4096);let x=s;for(let i=0;i<4096;i++){x=(x*1103515245+12345)&0x7fffffff;a[i]=x/0x7fffffff}return a},A=h(7),B=h(99),C=h(1234);
  const ns=(T,x,y,z,p)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let u=x-X,v=y-Y,w=z-Z;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const g=(a,b,c)=>T[((a+p)%p)+16*(((b+p)%p)+16*((c+p)%p))],m=(a,b,t)=>a+(b-a)*t;return m(m(m(g(X,Y,Z),g(X+1,Y,Z),u),m(g(X,Y+1,Z),g(X+1,Y+1,Z),u),v),m(m(g(X,Y,Z+1),g(X+1,Y,Z+1),u),m(g(X,Y+1,Z+1),g(X+1,Y+1,Z+1),u),v),w)};
  const H=new Float32Array(n*n*n);let i=0;for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=x/n,b=y/n,c=z/n;H[i++]=ns(A,a*13,b*13,c*13,13)*.7+Math.sin(ns(B,a*5,b*5,c*5,5)*34)*.09*sstep(.4,.7,ns(C,a*4,b*4,c*4,4))}
  const D=new Uint8Array(n*n*n*4),at=(x,y,z)=>H[(x+n)%n+n*((y+n)%n+n*((z+n)%n))];i=0;const q=v=>Math.max(0,Math.min(255,127.5+v*300));for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){D[i++]=q(at(x+1,y,z)-at(x-1,y,z));D[i++]=q(at(x,y+1,z)-at(x,y-1,z));D[i++]=q(at(x,y,z+1)-at(x,y,z-1));D[i++]=255}
  const t=new THREE.Data3DTexture(D,n,n,n);t.format=THREE.RGBAFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.needsUpdate=true;return{value:t}})();
// Material común: plastilina con huellas, borde de luz y animación en el vértice
const U={t:{value:0},rim:{value:new THREE.Color('#ffd9b0')},night:{value:0},tide:{value:new THREE.Color('#1c8fa8')},tin:{value:1},fog:{value:new THREE.Vector4(0,0,0,0)},es:{value:new THREE.Vector3(0,0,0)},ce:{value:new THREE.Vector4(0,0,0,0)},ar:{value:new THREE.Vector4(0,0,0,0)}};
function clayMat(opt={}){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0,envMapIntensity:.5,...opt.mat});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:U.t,uRim:U.rim,uNight:U.night,uG:GRAIN,uTide:U.tide,uTin:U.tin,uFog:U.fog,uEs:U.es,uCe:U.ce,uAr:U.ar});
    s.vertexShader='attribute vec4 aA,aQ;varying vec2 vQ;varying vec3 vQ0,vQ1;vec3 unp(float h){vec3 c=vec3(floor(h/65536.),mod(floor(h/256.),256.),mod(h,256.))/255.;return c*(c*(c*.305306011+.682171111)+.012522878);}attribute vec3 aM;attribute vec4 iS;attribute vec3 aH;attribute vec4 iE,iB;varying float vI;varying vec3 vM;varying vec3 vL;varying vec3 vW;uniform float uT;\n'+s.vertexShader.replace('void main() {','vec3 headR(vec3 q,vec4 E,float w){float a=-E.x*w,b=E.y*w;q.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xy;q.xz=mat2(cos(b),-sin(b),sin(b),cos(b))*q.xz;return q;}\nvoid main() {').replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
    vec4 E=vec4(0.,0.,0.,1.);float fold=0.;
    #ifdef USE_INSTANCING
    E=iE;fold=floor(E.w/10.)/100.;E.w=mod(E.w,10.);
    #endif
    vec4 Q=vec4(0.);float S0=0.;
    #ifdef USE_INSTANCING
    S0=iS.x;
    Q=vec4(iB.xyz,max(0.,iB.w-1.));
    #endif
    if(aA.x>5.6&&aA.x<7.5){float w=(uT+S0*7.)*aA.w,c=cos(w),s=sin(w);if(aA.x<6.5)objectNormal.xy=mat2(c,s,-s,c)*objectNormal.xy;else objectNormal.xz=mat2(c,s,-s,c)*objectNormal.xz;}
    if(aH.x>0.){if(Q.y!=0.){float c=cos(Q.y*aH.x),s=sin(Q.y*aH.x);objectNormal.yz=mat2(c,s,-s,c)*objectNormal.yz;}objectNormal=headR(objectNormal,E,aH.x);}
    if(Q.x!=0.){float a=Q.x*mix(position.x,aH.y,aH.x),c=cos(a),s=sin(a);objectNormal.xz=mat2(c,-s,s,c)*objectNormal.xz;}`).replace('#include <begin_vertex>',`#include <begin_vertex>
    vM=aM;vQ=aQ.xz;vQ0=unp(aQ.y);vQ1=unp(aQ.w);vL=position;vI=0.;vec4 S=vec4(0.);
    #ifdef USE_INSTANCING
    S=iS;vI=iE.z;
    #endif
    float T=uT+S.x*7.,ph=aA.z,d;
    if(aA.x>5.6){float w=T*aA.w,c=cos(w),s=sin(w);if(aA.x<6.5){vec2 q=transformed.xy-vec2(0.,aA.y);transformed.xy=mat2(c,s,-s,c)*q+vec2(0.,aA.y);}else if(aA.x<7.5){transformed.xz=mat2(c,s,-s,c)*transformed.xz;transformed.y+=aA.y*sin(T*1.7+ph);}else transformed.xy+=.62*vec2(cos(ph+w)-cos(ph),sin(ph+w)-sin(ph));}
    else if(aA.x>.5&&aA.x<1.5){d=max(0.,aA.y-transformed.y);float w=S.w,gl=max(0.,Q.z),tr=1.-smoothstep(-.03,.03,position.x),wg=w+tr*2.5+(position.z>0.?.55:0.),fo=max(fold,Q.w*tr*.95),de=Q.w*(1.-tr),aw=abs(aA.w),ab=aA.w<0.?(1.-smoothstep(.45,.8,fold))*fo:0.;
      transformed.z+=sign(position.z)*ab*d*1.45;
      transformed.x+=mix(sin(w+ph),sin(wg)*1.25,gl)*S.y*d*aw*.75+(fo-ab)*d*.35-de*d*.45;transformed.y+=max(0.,mix(cos(w+ph),cos(wg)*1.2,gl))*S.y*d*.32+fo*d*.62-de*d*.12;}
    else if(aA.x<2.5&&aA.x>1.5){d=max(0.,abs(transformed.z)-aA.y);float a=sin(T*ph)*aA.w*S.y+(1.-S.y)*.18;a*=1.-Q.w;transformed.y+=a*d-Q.w*d*.12;float sz=sign(transformed.z);transformed.z-=sz*abs(a)*d*.28;transformed.z=mix(transformed.z,sz*(aA.y*.8+min(d,.3)*.16),Q.w);transformed.x-=d*.62*Q.w;}
    else if(aA.x<3.5&&aA.x>2.5){d=max(0.,aA.y-transformed.x);float o=sin(T*1.5+S.w+ph-d*1.7)*d*abs(aA.w)*(.4+.6*S.y);if(Q.z<0.)o+=sin(uT*13.+S.x)*d*.55*-Q.z;if(aA.w<0.)transformed.y+=o;else transformed.z+=o;}
    else if(aA.x<4.5&&aA.x>3.5){d=max(0.,transformed.y-aA.y);transformed.x+=sin(T*1.3+ph)*d*d*aA.w;transformed.z+=cos(T*1.1+ph)*d*d*aA.w*.6;}
    else if(aA.x>4.5){float b=max(S.z,smoothstep(.965,1.,sin(T*1.7)));if(aA.x>5.2){if(b>.5)transformed=vec3(aA.w,aA.y,aA.z);}else{float R=abs(aA.w)<.9?abs(aA.w):0.,u=R>0.?((aA.w>0.?transformed.z:transformed.x)-aA.z)/R:0.;transformed.y=mix(transformed.y,aA.y+(transformed.y-aA.y)*.14+R*(min(u*u,1.4)*.75-.3),b);}}
    if(aH.x>0.){vec3 pv=vec3(aH.y,aH.z,0.),hq=(transformed-pv)*(1.+(E.w-1.)*aH.x);if(Q.y!=0.){float c=cos(Q.y*aH.x),s=sin(Q.y*aH.x);hq.yz=mat2(c,s,-s,c)*hq.yz;}transformed=headR(hq,E,aH.x)+pv;}
    if(Q.z>0.)transformed.y+=Q.z*sin(S.w+1.2)*.07*(1.-4.*min(.25,position.x*position.x));
    if(Q.x!=0.){float x=mix(transformed.x,aH.y,aH.x),e=transformed.x-x,z=transformed.z,a=Q.x*clamp(x,-1.2,1.2),c=cos(a),s=sin(a);transformed.x=x+e*c+z*s;transformed.z=z*c-e*s-.5*Q.x*x*x;}
    vec4 wp=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    wp=instanceMatrix*wp;
    #endif
    vW=(modelMatrix*wp).xyz;`);
    s.fragmentShader=`precision highp sampler3D;varying float vI;varying vec3 vM;varying vec2 vQ;varying vec3 vQ0,vQ1;varying vec3 vL;varying vec3 vW;uniform vec4 uFog;uniform vec3 uEs;uniform vec4 uCe,uAr;uniform sampler3D uG;uniform vec3 uRim,uTide;uniform float uTin;uniform float uNight,uT;
    float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
\n`+s.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
    {float wq=max(fwidth(vQ.x),.002)*.8;diffuseColor.rgb=mix(diffuseColor.rgb,vQ0*(.6+.4*vM.z),smoothstep(-wq,wq,vQ.x));wq=max(fwidth(vQ.y),.002)*.8;diffuseColor.rgb=mix(diffuseColor.rgb,vQ1*(.6+.4*vM.z),smoothstep(-wq,wq,vQ.y));}
    ${opt.dec?`if(vM.y<-.004){vec4 kc=vM.y<-.037?vec4(0.):vM.y<-.02?uAr:uCe;diffuseColor.rgb=mix(diffuseColor.rgb,kc.rgb*(.3+dot(diffuseColor.rgb,vec3(.3,.6,.1))),kc.w);}
    if(uEs.x+uEs.y+uEs.z>.01){vec3 dc=diffuseColor.rgb;float ve=smoothstep(.0,.1,dc.g-max(dc.r*1.02,dc.b*1.35)),az=fract(sin(dot(floor(vW.xz*.22+.5),vec2(12.9,78.2)))*43758.5);
    vec3 oto=mix(vec3(.86,.22,.03),vec3(.93,.52,.05),az)*(.45+dc.g*1.5),sec=vec3(.8,.56,.2)*(.4+dc.g*1.1);dc=mix(dc,oto,ve*smoothstep(.0,.06,dc.g-dc.b*2.1)*uEs.y*step(-.037,vM.y)*${opt.tint?'.28':'.9'});dc=mix(dc,sec,ve*uEs.z*${opt.tint?'.8':'.5'});
    float ny=(vec4(normalize(vNormal),0.)*viewMatrix).y,no=texture(uG,vW*.055).r-.5;dc=mix(dc,vec3(.86,.91,1.),smoothstep(.30,.62,ny+no*1.6+uEs.x*.18-.12-.4*step(vM.y,-.055))*smoothstep(.05,.3,vW.y+no)*uEs.x*.94);diffuseColor.rgb=dc;}`:''}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=vM.x;')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if(vM.x>.4){vec3 g=(texture(uG,vL*${((opt.grain||3)*.5).toFixed(2)}).rgb-.5)*10.;normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz*${(opt.bump||.035).toFixed(3)});}`)
    .replace('#include <opaque_fragment>',`float rm=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6);
    outgoingLight+=rm*uRim*(diffuseColor.rgb*.75+.12)*.8;
    if(${opt.dry?'false':'true'}&&vW.y<-.02){float dp=clamp(-vW.y/3.4,0.,1.);outgoingLight=mix(outgoingLight,uTide*(1.-uNight*.7),${opt.tint?'(.22+.42*dp)*uTin':'(.03+.13*dp)*uTin'});
      float c=ns(vec3(vW.xz*1.5,uT*.5));c=smoothstep(.09,0.,abs(c-.5));outgoingLight+=c*.115*(1.-dp*.7)*max(0.,normal.y*.5+.5)*(1.-uNight*.8);}
    outgoingLight+=diffuseColor.rgb*vM.y*(.25+uNight*1.6);
    if(uFog.w>0.)outgoingLight=mix(outgoingLight,uFog.rgb,1.-exp(-length(vViewPosition)*uFog.w));
    #include <opaque_fragment>`).replace('#include <dithering_fragment>',opt.id?'float q=floor(vI+.5);gl_FragColor=vec4(mod(q,256.)/255.,floor(q/256.)/255.,0.,1.);':'')};
  m.customProgramCacheKey=()=>'clay'+!!opt.id+!!opt.dec+!!opt.dry+!!opt.tint+(opt.grain||3)+(opt.bump||.035);return m}
