/* Palmarès : les parties terminées de ce joueur, une entrée par partie.
   Une liste, et non des totaux : la même partie vue deux fois, ou sur deux appareils, ne compte qu'une fois.
   Sans compte, elle reste sur l'appareil. Avec un compte, elle est rangée dans users/UID/parties, lisible par lui seul. */
import {GAMES} from './games/liste.js';
import {propre} from './propre.js';
const CLE='fb_palmares', MAX=500;
const lire=()=>{ try{ return propre(JSON.parse(localStorage.getItem(CLE)))||{}; }catch(e){ return {}; } };
const ecrire=o=>{ try{ localStorage.setItem(CLE,JSON.stringify(o)); }catch(e){} };
let ici=lire(), enLigne={}, ref=null, envoi=null;

export const parties=()=>Object.values({...enLigne,...ici}).filter(e=>e&&GAMES[e.g]).sort((a,b)=>b.t-a.t);
export const gagnee=e=>e.r===1&&e.n>1&&(e.s>0||!!e.e||!!GAMES[e.g].bas);

/* Le record se lit autrement selon le jeu : [valeur, unité, plus petit = meilleur] */
export function valeur(e){ return e.g==='skyjo'?e.b:e.s; }
const UNITE={blindtest:'points',hitster:'cartes',quiz:'points',cine:'points',intrus:'points',bac:'points',skyjo:'meilleure manche',bombe:'victoires de suite'};
const serie=L=>{ let m=0,k=0; for(const e of L){ k=gagnee(e)?k+1:0; m=Math.max(m,k); } return m; };      // L du plus ancien au plus récent
export function bilan(g,L=parties()){
  const P=L.filter(e=>!g||e.g===g), old=P.slice().reverse(); if(!g) return {n:P.length,v:P.filter(gagnee).length,serie:serie(old)};
  const V=P.map(valeur).filter(Number.isFinite), rec=g==='bombe'?serie(old):V.length?(GAMES[g].bas?Math.min(...V):Math.max(...V)):null;
  return {n:P.length,v:P.filter(gagnee).length,rec,u:UNITE[g]};
}

/* Note une partie terminée. Rend ce qu'il y a à fêter : 'record', 'victoire' (la première à ce jeu), ou rien */
export function noter(id,e){
  if(!id||ici[id]||enLigne[id]) return null;
  const av=bilan(e.g), gagne=gagnee(e); ici[id]=e; const L=Object.entries(ici); if(L.length>MAX) ici=Object.fromEntries(L.sort((a,b)=>b[1].t-a[1].t).slice(0,MAX)); ecrire(ici); envoyer();
  const ap=bilan(e.g); if(gagne&&!av.v) return 'victoire';
  return av.n>1&&av.rec!=null&&(GAMES[e.g].bas?ap.rec<av.rec:ap.rec>av.rec)?'record':null;
}

/* Compte : ce qui était sur l'appareil le rejoint, puis quitte l'appareil. Sans réseau, tout reste ici jusqu'à la prochaine fois */
export async function compte(r){
  ref=r; enLigne={}; if(!r) return;
  try{ const v=propre((await r.get()).val())||{}; if(ref!==r) return; enLigne=v; }catch(e){ return; }
  return envoyer();
}
function envoyer(){
  if(!ref||envoi) return envoi; const r=ref, lot={...ici}; if(!Object.keys(lot).length) return;
  return envoi=r.update(lot).then(()=>{ envoi=null; if(ref!==r) return; enLigne={...enLigne,...lot}; for(const k in lot) delete ici[k]; ecrire(ici); return envoyer(); },()=>{ envoi=null; });
}
export async function effacer(){ if(ref) await ref.remove(); enLigne={}; ici={}; ecrire(ici); }

/* « 1er sur 4 », « hier » */
export const rang=e=>e.e&&e.n>1?`${e.r===1?'1re':e.r+'e'} équipe sur ${e.n}`:e.n>1?`${e.r===1?'1er':e.r+'e'} sur ${e.n}`:'En solo';
export function jour(t,now=Date.now()){ const j=x=>{ const d=new Date(x); return Math.round(new Date(d.getFullYear(),d.getMonth(),d.getDate())/864e5); }, k=j(now)-j(t); return k<=0?'Aujourd’hui':k===1?'Hier':k<7?`Il y a ${k} jours`:new Date(t).toLocaleDateString('fr-FR',{day:'numeric',month:'long'}); }
