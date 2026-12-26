// Modo cámara: entras en el diorama a la altura de los animales. El día se para; ellos siguen a lo suyo.
G.photo=null;
const pcam=new THREE.PerspectiveCamera(50,1,.07,320),pin={x:0,z:0,y:0,lx:0,ly:0};let sky,hills=[],idMat,idRT,cw=1,ch=1;
G.initPhoto=(scene,R)=>{
  sky=new THREE.Mesh(new THREE.SphereGeometry(230,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:new THREE.Color},b:{value:new THREE.Color},n:U.night},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform vec3 a,b;uniform float n;float h(vec3 q){return fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);}
    void main(){vec3 c=mix(b,a,smoothstep(-.05,.6,p.y));vec3 q=floor(p*42.);c+=step(.988,h(q))*smoothstep(.45,.0,length(fract(p*42.)-.5))*n*smoothstep(.05,.4,p.y);gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`}));sky.renderOrder=-9;sky.visible=false;scene.add(sky);
  for(const[r,h0,h1,k]of[[88,13,10,.55],[62,4,6,.3]]){const p=[],ix=[],n=160;for(let i=0;i<=n;i++){const a=i/n*2*Math.PI,x=Math.cos(a)*r,z=Math.sin(a)*r,h=h0+h1*(.5+.5*Math.sin(a*5+r))*(.6+.4*Math.sin(a*11+1))+.6*Math.sin(a*23);p.push(x,h,z,x*.8,-30,z*.8);if(i<n)ix.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));m.visible=false;m.k=k;scene.add(m);hills.push(m)}
  idMat=clayMat({id:1});idMat.side=THREE.DoubleSide};
G.photoSize=(w,h)=>{cw=w;ch=h;pcam.aspect=w/h;pcam.updateProjectionMatrix()};
G.photoZoom=k=>{const p=G.photo;if(p)p.tf=clamp(p.tf*k,14,62)};
G.look=(dx,dy)=>{const p=G.photo;if(!p)return;const k=p.fov/50*.0042*(G.giro||1);p.yaw+=dx*k;p.pitch=clamp(p.pitch+dy*k,-1.35,1.3)};
G.enter=(t)=>{let x=0,z=0,best=-1;t=t&&!t.dead?t:null;
  // busca un sitio despejado: sin troncos delante y mejor de frente
  const clear=(X,Z,tx,tz)=>{let c=0;const dx=tx-X,dz=tz-Z,l=Math.hypot(dx,dz)||1;for(const g of G.agents){if(g==t||g.dead||g.hide>.5)continue;if(g.s.t!='p'&&Math.hypot(g.x-X,g.z-Z)<.9+.5*g.s.z)c+=1.5;if(g.s.z<1.4||g.s.zone=='floor'||g.s.zone=='surf'&&g.s.t=='p')continue;const u=((g.x-X)*dx+(g.z-Z)*dz)/l;const w=Math.abs((g.x-X)*dz-(g.z-Z)*dx)/l,big=g.s.t=='p'?.5+.22*g.s.z:.4*g.s.z;if(u>-big-.4&&u<l&&w<big)c+=2;}return c};
  if(t){let bs=99;for(let i=0;i<24;i++){const q=i*.262,r=(/sea/.test(t.s.zone)?1.4:2)+t.s.z*(i%2?1.55:2),X=t.x+Math.cos(q)*r,Z=t.z-Math.sin(q)*r;if(Math.hypot(X,Z)>rim(Math.atan2(Z,X))*.9)continue;const sea=/sea|floor/.test(t.s.zone),s=clear(X,Z,t.x,t.z)+(1-Math.cos(q-t.a))*.8+(sea&&A.h(X,Z)>-.9?4:0)+(Math.abs(A.h(X,Z)-t.y)>1.2&&!sea?1.5:0);if(s<bs){bs=s;x=X;z=Z}}}
  // el animal hacia el que se mira al llegar: cercano, a ras de suelo y sin una casa por medio
  const cerca=(X,Z)=>{let b=null,bd=99;for(const g of G.agents){if(g.s.t=='p'||g.dead||g.hide>.5)continue;const l=Math.hypot(g.x-X,g.z-Z);if(l<1.6+.5*g.s.z)continue;const d=l+(!A.deep&&g.s.zone=='air'?5:0)+(enSol((X+g.x)/2,(Z+g.z)/2,.3)?6:0);if(d<bd){bd=d;b=g}}return b};
  let o=t;if(!t)for(let i=0;i<70;i++){const p=pickSpot(Math.random()<.25?'bank':'land'),X=p[0],Z=p[2];let n=Z>0?1:0,c=0;for(const g of G.agents){if(g.s.t=='p'||g.dead||g.hide>.5)continue;const l=Math.hypot(g.x-X,g.z-Z),m=.9+(A.deep?1:.75)*g.s.z;if(l<m)n-=5*(1-l/m)+2;else if(l<8)c+=.6}n+=Math.min(c,4);if(enSol(X,Z,1.6))n-=6;const q=cerca(X,Z);if(q)n-=clear(X,Z,q.x,q.z);n+=Math.random()*1.5;if(!i||n>best){best=n;x=X;z=Z;o=q}}
  const h=A.h(x,z);let off=A.deep?clamp(h+rnd(.8,3.2),h+.5,-1):.95;if(t&&/sea|floor/.test(t.s.zone))off=clamp(t.y+.3,h+.45,-.35);else if(t&&t.s.z>2)off=1.5;const y=Math.max(h,0)+off,tx=o?o.x-x:-x,tz=o?o.z-z:-z,ty=o?o.y+o.s.z*.45-y:0;
  G.photo={x,z,y,off,yaw:Math.atan2(-tx,-tz),pitch:t?clamp(Math.atan2(ty,Math.hypot(tx,tz)),-1,1):clamp(Math.atan2(ty,Math.hypot(tx,tz)),-.3,A.deep?.3:.06),fov:62,tf:46,vx:0,vz:0,bob:0};Object.assign(pin,{x:0,z:0,y:0});sky.visible=true;hills.forEach(m=>m.visible=true);G.floor.visible=false;if(G.wires)G.wires.visible=false;Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15});sun.shadow.camera.updateProjectionMatrix()};
G.leave=()=>{G.photo=null;sky.visible=false;hills.forEach(m=>m.visible=false);G.floor.visible=!A.dark;if(G.wires)G.wires.visible=true;U.fog.value.w=0;Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34});sun.shadow.camera.updateProjectionMatrix()};
G.photoCam=(dt,A)=>{const p=G.photo,sp=p.corre?6.4:3.9,fx=-Math.sin(p.yaw),fz=-Math.cos(p.yaw);
  G.look(pin.lx*dt*420,pin.ly*dt*420);
  const tx=(fx*pin.z-fz*pin.x)*sp,tz=(fz*pin.z+fx*pin.x)*sp,e=Math.min(1,dt*8);p.vx+=(tx-p.vx)*e;p.vz+=(tz-p.vz)*e;
  let x=p.x+p.vx*dt,z=p.z+p.vz*dt;const q=Math.hypot(x,z)/(rim(Math.atan2(z,x))*.95);if(q>1){x/=q;z/=q}
  for(const g of G.agents){const r=g.s.t=='p'?(g.s.z>2?.34:0):.46*g.s.z*(g.s.zone=='air'?0:1)+.35;if(!r||g.dead||g.hide>.5||Math.abs(g.y+g.s.z*.4-p.y)>g.s.z)continue;const dx=x-g.x,dz=z-g.z,l=Math.hypot(dx,dz);if(l<r&&l>.001){x=g.x+dx/l*r;z=g.z+dz/l*r}}
  {const q=enSol(x,z,.25);if(q&&p.y<A.h(x,z)+2.2){const l=Math.hypot(x-q[0],z-q[1])||1;x=q[0]+(x-q[0])/l*(q[2]+.25);z=q[1]+(z-q[1])/l*(q[2]+.25)}}
  p.x=x;p.z=z;const h=A.h(x,z),b=Math.max(h,0);p.off=clamp(p.off+pin.y*dt*1.9+(p.uw?pin.z*Math.sin(p.pitch)*dt*2:0),h<-.5&&A.id!='nub'?h+.45:.4,A.dark?-.7:7.5);if((h>=-.5||A.id=='nub')&&p.off<.4)p.off=.4;
  const v=Math.hypot(p.vx,p.vz);p.mov=v>.25||Math.abs(p.yaw-(p.y0??p.yaw))>.004;p.y0=p.yaw;p.bob+=dt*v*3;p.y+=(Math.max(h+.36,b+p.off)-p.y)*Math.min(1,dt*7);
  p.fov+=(p.tf-p.fov)*Math.min(1,dt*9);pcam.fov=p.fov;pcam.updateProjectionMatrix();pcam.rotation.order='YXZ';pcam.rotation.set(p.pitch,p.yaw,0);pcam.position.set(p.x,p.y+(calm?0:Math.sin(p.bob)*.02*Math.min(1,v)),p.z);
  const uw=p.y<-.06&&h<-.1;p.uw=uw;const f=U.fog.value,N=U.night.value,su=sky.material.uniforms;sky.position.copy(pcam.position);
  if(uw){flat.copy(U.tide.value).multiplyScalar(1-N*.6);f.set(flat.r,flat.g,flat.b,A.dark?.045:A.deep?.036:.06);su.a.value.copy(flat).lerp(hex('#d9fff4'),.35*(1-N));su.b.value.copy(flat);hills.forEach(m=>m.material.color.copy(flat).multiplyScalar(.9))}
  else{su.a.value.copy(bgA);su.b.value.copy(bgA).lerp(hex('#fff3dc'),.55*(1-N*.75));f.set(su.b.value.r,su.b.value.g,su.b.value.b,.007);hills.forEach(m=>m.material.color.copy(bgA).lerp(hex(A.hill||'#6a4a78'),.75-m.k).lerp(su.b.value,m.k*.75))}
  return pcam};
// A quién apunta el visor
G.aim=()=>{let b=null,bd=.42;for(const g of G.agents){if(g.dead||g.hide>.5||g.s.t=='p'||g.sd<0||g.sd>26)continue;const d=Math.hypot(g.sx*cw/ch,g.sy)/(1+g.scl)+g.sd*.008;if(d<bd){bd=d;b=g}}return b};
// Dispara: recorta el visor, y con un segundo render de colores cuenta qué se ve de cada figura
G.shoot=(r)=>{const p=G.photo,W0=1400,H0=1050,pr=R.getPixelRatio(),k=clamp(W0/r.w,pr,3);G.emos(false);const vis0=[ring,spark].map(o=>o.visible);ring.visible=spark.visible=false;
  R.setPixelRatio(k);R.render(scene,pcam);const c=document.createElement('canvas');c.width=W0;c.height=H0;c.getContext('2d').drawImage(R.domElement,r.x*k,r.y*k,r.w*k,r.h*k,0,0,W0,H0);const t=document.createElement('canvas');t.width=360;t.height=270;const tc=t.getContext('2d');tc.imageSmoothingQuality='high';tc.drawImage(c,0,0,360,270);R.setPixelRatio(pr);
  // máscara
  const w=400,h=Math.max(80,Math.round(400*ch/cw));if(!idRT||idRT.height!=h){idRT&&idRT.dispose();idRT=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter})}
  const off=[...(G.huellas||[]),...G.waterMats(),sky,...scene.children.filter(o=>o.isPoints),...hills,puffM,sunP,moonP,stars,aurora,G.telon,G.clouds,G.wires,G.huevas].filter(o=>o&&o.visible);off.forEach(o=>o.visible=false);scene.overrideMaterial=idMat;const cc=R.getClearColor(new THREE.Color),ca=R.getClearAlpha();R.setClearColor(0,1);R.setRenderTarget(idRT);R.clear();R.render(scene,pcam);const px=new Uint8Array(w*h*4);R.readRenderTargetPixels(idRT,0,0,w,h,px);R.setRenderTarget(null);R.setClearColor(cc,ca);scene.overrideMaterial=null;off.forEach(o=>o.visible=true);ring.visible=vis0[0];spark.visible=vis0[1];G.emos(true);
  const x0=Math.round(r.x/cw*w),x1=Math.round((r.x+r.w)/cw*w),y0=Math.round((1-(r.y+r.h)/ch)*h),y1=Math.round((1-r.y/ch)*h),hit={};let tot=0;
  for(let y=Math.max(0,y0);y<Math.min(h,y1);y++)for(let x=Math.max(0,x0);x<Math.min(w,x1);x++){tot++;const o=(y*w+x)*4,id=px[o]+px[o+1]*256;if(!id)continue;const q=hit[id]??={n:0,x:0,y:0,e:0};q.n++;q.x+=x;q.y+=y;if(x<x0+2||x>x1-3||y<y0+2||y>y1-3)q.e++}
  const by={};for(const[id,q]of Object.entries(hit)){const g=G.agents[id-1];if(!g)continue;const s=g.s,fr=q.n/tot;if(fr<(s.t=='p'?.012:.0022)||q.n<16)continue;
    const cx=(q.x/q.n-x0)/(x1-x0)-.5,cy=(q.y/q.n-y0)/(y1-y0)-.5,to=Math.atan2(-(p.z-g.z),p.x-g.x),face=Math.cos(wrap(to-g.a-(g.yaw||0)))>.2,far=fr<.55,big=far&&fr>.012+.017*Math.min(2.3,s.z),comp=Math.hypot(cx,cy)<.27&&q.e<q.n*.04;by[s.id+(g.v?'*':'')]??=[];by[s.id+(g.v?'*':'')].push({g,fr,cx:cx+.5,cy:.5-cy,face,big,far,comp,fun:G.fun(g)})}
  const list=Object.entries(by).map(([key,l])=>{l.sort((a,b)=>b.fr-a.fr);const b=l[0],s=b.g.s,pl=s.t=='p',fun=l.find(q=>q.fun),duo=l.length>1;const n=pl?0:Math.min(4,1+b.big+b.face+b.comp+(fun||key.endsWith('*')||duo?1:0));return{k:key,n,c:l.length,f:fun?1:0,nm:b.g.nm?b.g.nm.n:undefined,a:pl?'':G.labelOf((fun||b).g)||(duo?'en grupo':''),fr:b.fr,b:[+b.cx.toFixed(2),+b.cy.toFixed(2),+clamp(.62/Math.sqrt(b.fr),1,2.8).toFixed(2)],tip:pl||n>3?'':!b.far?'Demasiado cerca: aléjate un poco':!b.big?'Acércate más o usa el zoom':!b.face?'Espera a que te mire':!b.comp?'Céntralo en el visor':'Pilla el momento en que haga algo'}}).sort((a,b)=>b.n-a.n||b.fr-a.fr);
  return{full:c.toDataURL('image/jpeg',.9),thumb:t.toDataURL('image/jpeg',.8),list}};
