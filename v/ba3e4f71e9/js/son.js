/* Bruitages : une seule bande son (assets/sons/sons.mp3), découpée par sons.js.
   Interface très discrète, cartes et bois pour la matière, notes en do majeur pour ce qui compte.
   Le nom d'une fonction dit le moment du jeu, pas le son : le son se change dans tools/fabriquer-sons.py. */
import {SONS,BANDE} from './sons.js';
let ac=null, sortie=null, bande=null, decalage=0, coupe=false, vol=.8;
try{ coupe=localStorage.getItem('fb_son')==='0'; const v=parseFloat(localStorage.getItem('fb_vol')); if(v>=0&&v<=1) vol=v; }catch(e){}
export const estCoupe=()=>coupe, leVolume=()=>vol;
/* Téléphone à côté de la télé : c'est elle qui fait les bruitages */
let tait=false; export const taire=v=>{ tait=v; };
const regle=()=>{ if(sortie) sortie.gain.value=vol*vol*1.56; };      // 80 % : volume d'origine ; courbe au carré, plus naturelle à l'oreille
export const couper=v=>{ coupe=v; try{ localStorage.setItem('fb_son',v?'0':'1'); }catch(e){} };
export const regler=v=>{ vol=Math.max(0,Math.min(1,v)); regle(); try{ localStorage.setItem('fb_vol',String(vol)); }catch(e){} couper(!vol); };
/* Pendant la musique, l'interface baisse ; pendant une réponse au micro, elle se tait */
let fond=1; export const ambiance=v=>{ fond=v; };

/* La bande est chargée une fois la page affichée, et décodée avant le premier appui */
const lire=()=>fetch(BANDE).then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); }); let charge=null;
function charger(){ return charge=charge||lire().then(b=>new Promise((ok,non)=>{ const A=window.OfflineAudioContext||window.webkitOfflineAudioContext; new A(1,1,44100).decodeAudioData(b,ok,non); })).then(b=>{
  const d=b.getChannelData(0), n=Math.min(d.length,Math.round(b.sampleRate*.2)); let i=0; while(i<n&&Math.abs(d[i])<.25) i++;      // impulsion placée à 50 ms : certains navigateurs décalent le MP3
  decalage=i<n?i/b.sampleRate-.05:0; bande=b; }).catch(()=>{ charge=null; }); }
const tot=window.requestIdleCallback||(f=>setTimeout(f,300)); document.readyState==='complete'?tot(charger):addEventListener('load',()=>tot(charger));
const reveil=()=>{ try{ if(!ac){ ac=new (window.AudioContext||window.webkitAudioContext)(); const c=ac.createDynamicsCompressor(); c.threshold.value=-10; c.ratio.value=8; c.attack.value=.002; c.release.value=.12; sortie=ac.createGain(); regle(); sortie.connect(c).connect(ac.destination); } if(ac.state!=='running') ac.resume(); charger(); }catch(e){} };
addEventListener('pointerdown',reveil,{passive:true}); addEventListener('pointerup',reveil,{passive:true}); addEventListener('keydown',reveil);      // pointerup : iPhone n'ouvre le son qu'au relâchement ; keydown : touche OK d'une télécommande

/* v : volume, r : vitesse (donc hauteur), at : départ dans at secondes, ui : bruit d'interface, serre : écart minimal avec le même bruit */
let dernier=-1, voix=0; const vu={};
function joue(nom,{v=1,r=1,at=0,ui=false,serre=.05}={}){
  if(coupe||tait||!bande||!ac||ac.state!=='running') return false; const t=ac.currentTime+at, [d,l]=SONS[nom];
  if(ui){ v*=fond; if(!v||t-dernier<.07) return false; } if(Math.abs(t-(vu[nom]??-9))<serre||voix>14) return false; vu[nom]=t; if(!at) dernier=t;
  const s=ac.createBufferSource(), g=ac.createGain(); s.buffer=bande; s.playbackRate.value=r; g.gain.value=v; s.connect(g).connect(sortie); voix++; s.onended=()=>{ voix--; s.disconnect(); g.disconnect(); }; s.start(t,Math.max(0,d+decalage),l); return true;
}
/* Un même geste répété ne sonne jamais deux fois pareil */
const un=a=>a[Math.random()*a.length|0], peu=(k=.03)=>1+(Math.random()*2-1)*k; let tourne=0;
export const son={
  /* Interface */
  touche:()=>joue('touche',{ui:true,r:peu(.05)}), choix:()=>joue('choix',{ui:true,r:peu(.01)}), valide:()=>joue('valide',{ui:true}), retour:()=>joue('retour',{ui:true}),
  ouvre:()=>joue('ouvre',{ui:true}), ferme:()=>joue('ferme',{ui:true}), bulle:()=>joue('bulle',{ui:true}), erreur:()=>joue('erreur'),
  glisse:()=>joue(un(['carte1','carte3']),{v:.45,r:1.25+Math.random()*.15,ui:true,serre:.09}), cale:()=>joue('cran',{v:.8,ui:true,r:peu()}),
  /* Transitions et salon */
  ecran:()=>joue('ecran',{r:peu()}), lance:()=>joue('lance'), arrive:()=>joue('arrive',{serre:.2}), part:()=>joue('part',{serre:.2}),
  /* Cartes */
  carte:()=>joue('carte'+(1+(tourne++%3)),{r:peu(),serre:.04}), pose:()=>joue(un(['pose1','pose2']),{r:peu()}), retourne:()=>joue('retourne',{r:peu(),serre:.09}), revele:()=>joue('revele'),
  /* Temps : tic(k) alterne deux bois ; les dernières secondes montent */
  tic:(k,reste=9)=>joue(k?'tic':'tac',{r:reste<=3?1+(4-reste)*.06:1,v:reste<=3?1.25:1}), cran:k=>joue('cran',{r:1+(k%6)*.035,serre:.02,v:1.3}), meche:(k,p=0)=>joue('meche',{r:(k%2?1:.9)*(1+p*.3),v:.8+p*.5}),
  /* En jeu */
  tour:()=>joue('tour'), buzz:()=>joue('buzz',{serre:.5}), bon:()=>joue('bon',{serre:.3}), rate:()=>joue('rate',{serre:.3}), points:()=>joue('points',{serre:.3}), secret:()=>joue('secret'),
  vote:()=>joue('vote'), passe:()=>joue('passe'), tampon:()=>joue('tampon',{r:peu(.04)}), alarme:()=>joue('alarme'), colonne:()=>joue('colonne'), boum:()=>joue('boum'),
  /* Podium : les trois socles montent, le trophée tombe. at : secondes avant chaque bruit */
  podium(places,anime){ if(anime) places.forEach(([k,at])=>joue('socle'+k,{at})); joue('victoire',{at:anime?1.95:.15}); }
};
/* Tout bouton répond. Écouté en dernier : si l'action a déjà fait un bruit, le bouton se tait */
const RETOUR='[data-close],[data-quit],#btn-leave,#btn-test-back,#btn-board-close', CHOIX='.seg button,.pl,.kt,.stepper button,.avatars label,[role=radio],[role=switch]';
addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('button,a[href],label,[role=button]'); if(!b||b.disabled||b.matches('#btn-buzz,.hold')) return; b.matches(RETOUR)?son.retour():b.matches(CHOIX)?son.choix():b.matches('.btn:not(.dark):not(.off)')?son.valide():son.touche(); });
