/* Cache le nom du titre dans la notification du téléphone.
   Le lecteur YouTube envoie lui-même « artiste - titre » au système. Le navigateur affiche en priorité la page principale quand elle joue
   aussi un son : on joue donc un silence en boucle, présenté comme « Titre mystère ». Les boutons de la notification ne font rien,
   pour que personne ne mette la musique en pause en pleine manche. */
let son=null;
function silence(){
  const r=8000, n=r*10, b=new DataView(new ArrayBuffer(44+n)), t=(o,s)=>[...s].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));
  t(0,'RIFF'); b.setUint32(4,36+n,true); t(8,'WAVEfmt '); b.setUint32(16,16,true); b.setUint16(20,1,true); b.setUint16(22,1,true);
  b.setUint32(24,r,true); b.setUint32(28,r,true); b.setUint16(32,1,true); b.setUint16(34,8,true); t(36,'data'); b.setUint32(40,n,true);
  for(let i=0;i<n;i++) b.setUint8(44+i,128);
  const a=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'}))); a.loop=true; return a;
}
export function masque(on){
  const M=navigator.mediaSession; if(!M||!window.MediaMetadata) return;
  if(!on){ if(son&&!son.paused) son.pause(); return; }
  if(!son){
    son=silence(); const img=n=>({ src:new URL(`assets/ui/app-${n}.png`,document.baseURI).href, sizes:`${n}x${n}`, type:'image/png' });
    M.metadata=new MediaMetadata({ title:'Titre mystère', artist:'Family Buzz', artwork:[img(192),img(512)] });
    for(const a of ['play','pause','stop','seekbackward','seekforward','seekto','previoustrack','nexttrack']) try{ M.setActionHandler(a,()=>{}); }catch(e){}
    try{ M.setPositionState({ duration:Infinity, position:0, playbackRate:1 }); }catch(e){}      // pas de durée affichée : elle aiderait à deviner
  }
  if(son.paused) son.play().catch(()=>{});
}
