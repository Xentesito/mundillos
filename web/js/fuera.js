// Solo en la web y en la app: lo que dentro de Claude ponía Claude (guardar archivos),
// además del botón Atrás de Android y del juego sin internet.
(()=>{
 const APP=window.MundillosApp,trozo=196608;
 const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
 // en la app el archivo pasa a Android por trozos, porque una copia con muchas fotos pesa bastante
 async function enApp(nombre,blob){const id=APP.abre(nombre,blob.type);if(!id)throw Error('abre');
  try{for(let i=0;i<blob.size;i+=trozo)if(!APP.sigue(id,b64(new Uint8Array(await blob.slice(i,i+trozo).arrayBuffer()))))throw Error('sigue')}catch(e){APP.cierra(id,false);throw e}
  if(!APP.cierra(id,true))throw Error('cierra')}
 function enWeb(nombre,blob){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=nombre;a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
 const guarda={save:async({filename,data})=>APP?enApp(filename,data):enWeb(filename,data)};
 if(!window.claude)window.claude={use:async q=>{if(q=='downloads')return guarda;throw Error(q)}};

 const lista=()=>document.getElementById('load')?.className=='off';
 // Atrás: cierra lo que esté abierto. Devuelve si había algo que cerrar
 window.ATRAS=()=>{if(!lista())return false;const d=[...document.querySelectorAll('dialog[open]')].pop();
  if(d){if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close();return true}
  const cam=document.getElementById('cam'),caja=document.getElementById('caja'),ficha=document.getElementById('card');
  if(!cam.hidden||!ficha.hidden){(document.activeElement||document.body).dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,cancelable:true}));return true}
  if(!caja.classList.contains('cerrado')){document.getElementById('bcaj').click();return true}
  return false};
 // al salir o cambiar de app se guarda la partida
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&lista())try{UI.save()}catch(e){}});
 // que el navegador no borre la partida si le falta sitio
 if(!APP)addEventListener('load',()=>{navigator.storage?.persist?.().catch(()=>{});
  // una vez dentro del mundo, se guarda el juego entero para poder jugar sin conexión
  if('serviceWorker'in navigator&&(location.protocol=='https:'||/localhost$|^127/.test(location.hostname))){const t=setInterval(()=>{if(lista()){clearInterval(t);navigator.serviceWorker.register('sw.js').catch(()=>{})}},3000)}});
})();
