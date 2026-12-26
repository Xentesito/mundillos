// Orcas: cuerpo rollizo, aletas negras en remo y manchas de borde limpio
const orcaM=o=>{const K=o.k||1;return whale({c:o.c,s:[.52,.315,.3],end:.9,fk:1.2,fc:o.fc||o.c,fw:1.75,fl:.98,ink:[o.w,o.g],dorsal:[.0,o.dh||.46,.3],er:.047,res:74,eye:{yaw:.92,pitch:.02,ring:o.r,cheek:'#ff8f95',cy:.06,cp:.5},mouth:[.62,-.3,.75],mc:'#8a7f9c',extra:[P([.44,.0,0],[.2,.21,.215],o.c)],
  paint(k,x,y,z,a,n,c,d,q){const Z=Math.abs(z),h=Math.min(1,Math.max(0,((x-.2)*-.18+(y+.14)*-.157+(Z-.24)*.23)/.11)),pec=Math.hypot(x-.2+.18*h,y+.14+.157*h,Z-.24-.23*h)-.158+.118*h;
    // vientre, barbilla y la lengua blanca que sube por el costado
    const lim=-.115+.05*sstep(.12,.5,x)+.235*Math.exp(-(((x+.33+(y+.02)*.55)/.125)**2))-.1*sstep(-.42,-.7,x);ink(Math.min((lim-y)*9,pec*16));
    // mancha sobre el ojo
    {const u=x-.355,v=y-.118,c=Math.cos(.3),s=Math.sin(.3),U=u*c+v*s,V=v*c-u*s;ink(Math.min((1-Math.hypot(U/(.125*K),V/(.056*K)))*1.6,(Z-.07)*14))}
    // silla gris detrás de la aleta
    ink(Math.min((1-Math.hypot((x+.25)/.17,Z/.17))*1.6,(n-.1)*5,(y-.05)*9),1);
    if(o.capa)ink(Math.min((.075-Math.abs(x-.13+Z*.55))*9,(y+.02)*8),1)}})};
M.orca=()=>orcaM({c:'#2e2c44',w:'#ffffff',g:'#a5a3bd',r:'#3f3c58'});
M.orcaant=()=>orcaM({c:'#5d6580',fc:'#4b526c',w:'#fff1d2',g:'#454c64',r:'#7d86a3',dh:.4,k:1.3,capa:1});
