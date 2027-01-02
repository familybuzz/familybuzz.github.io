/* Mode Équipes : 2 à 4 équipes, un score commun. Il s'ajoute aux jeux sans changer leurs règles, sauf deux :
   au Hitster chaque équipe a une seule ligne du temps, à La Bombe une seule réserve de vies.
   Tout est rangé dans les réglages du salon : eq (nombre d'équipes), eq_JOUEUR (son équipe, de 0 à 3), eqn0 à eqn3 (noms choisis),
   eqt (tailles au lancement, « 2,3 »). Rien ici n'écrit dans le salon ni dans la page. */
import {GAMES} from './liste.js';
export const EQ=[{nom:'Éclairs',c:'#FF3D7F',em:'eclair'},{nom:'Étoiles',c:'#FFC91F',em:'etoile'},{nom:'Fusées',c:'#22C8F5',em:'fusee'},{nom:'Trèfles',c:'#2FDB77',em:'trefle'}];
/* L'Intrus repose sur des rôles secrets : il se joue chacun pour soi */
export const possible=g=>g!=='intrus';
export const voulu=room=>{ const n=((room&&room.config)||{}).eq; return n===2||n===3||n===4?n:0; };
/* Nombre d'équipes de la partie, 0 si chacun joue pour soi */
export const nbEq=room=>possible(((room&&room.config)||{}).game)?voulu(room):0;
export const eqDe=(room,pid)=>{ const k=((room&&room.config)||{})['eq_'+pid]; return Number.isInteger(k)&&k>=0&&k<nbEq(room)?k:null; };
export const nomEq=(room,k)=>String(room.config['eqn'+k]||EQ[k].nom).slice(0,14);
const joueurs=room=>Object.entries(room.players||{}).filter(([,p])=>!p.left).map(([id])=>id).sort();
/* Joueurs d'une équipe, toujours dans le même ordre */
export const membres=(room,k,L=joueurs(room))=>L.filter(p=>eqDe(room,p)===k);

/* Joueurs sans équipe : chacun va dans la moins remplie. tout : on remélange tout le monde */
export function repartir(room,tout=false){
  const n=nbEq(room), L=joueurs(room), up={}; if(!n) return up; const T=Array.from({length:n},(_,k)=>tout?0:membres(room,k,L).length);
  const Q=L.filter(p=>tout||eqDe(room,p)==null); for(let i=Q.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [Q[i],Q[j]]=[Q[j],Q[i]]; }
  for(const p of Q){ const k=T.indexOf(Math.min(...T)); T[k]++; up['config/eq_'+p]=k; } return up;
}
/* Ordre de jeu : une personne de chaque équipe à tour de rôle */
export function alterner(room,ids){ const n=nbEq(room); if(!n) return ids; const M=Array.from({length:n},(_,k)=>membres(room,k,ids)), R=[]; for(let i=0;i<ids.length;i++) for(const m of M) if(m[i]!=null) R.push(m[i]); return [...R,...ids.filter(p=>!R.includes(p))]; }
export const tailles=(room,ids)=>nbEq(room)?{'config/eqt':Array.from({length:nbEq(room)},(_,k)=>membres(room,k,ids).length).join()}:{};
/* Celui qui joue après pid dans son équipe, parmi ceux que ok accepte */
export function releve(room,pid,ok=()=>true){ const M=membres(room,eqDe(room,pid)), i=M.indexOf(pid); for(let d=1;d<=M.length;d++){ const q=M[(i+d+M.length)%M.length]; if(ok(q)) return q; } return pid; }

/* Hitster : la ligne du temps appartient à l'équipe */
export const cleLigne=(room,pid)=>{ const k=eqDe(room,pid); return k==null?pid:'e'+k; };
export const ligne=(room,pid)=>{ const t=(((room.hitster||{}).timelines)||{})[cleLigne(room,pid)]; return !t?[]:Array.isArray(t)?t.filter(x=>x!=null):Object.values(t); };

/* Classement des équipes : [{k, nom, m, s, rang}], de la première à la dernière.
   s additionne les points de chacun. Équipes inégales au lancement : le total de la plus petite est ramené à la taille de la plus grande.
   scores : points déjà calculés, avant leur écriture ; gagnant : joueur qui l'emporte au Hitster à nombre de cartes égal */
export function classement(room,{scores,gagnant}={}){
  const n=nbEq(room), c=room.config||{}, g=c.game, X=!!(room.g&&room.g.scores), hit=g==='hitster', bas=GAMES[g]&&GAMES[g].bas; if(!n) return [];
  const S=scores||(X&&g!=='blindtest'?room.g.scores:Object.fromEntries(Object.entries(room.players||{}).map(([p,x])=>[p,x.score||0])));
  const L=hit?joueurs(room):X&&g!=='blindtest'?Object.keys(room.g.scores):Object.keys(room.players||{}), T=String(c.eqt||'').split(',').map(Number), ok=T.length===n&&T.every(x=>x>0), max=Math.max(...T);
  const R=Array.from({length:n},(_,k)=>{ const m=membres(room,k,L), pts=m.map(p=>S[p]||0), som=pts.reduce((a,b)=>a+b,0);
    const s=hit?(m.length?ligne(room,m[0]).length:0):g==='bombe'?Math.max(0,...pts):ok?Math.round(som*max/T[k]):som;
    const ici=m.some(p=>{ const x=(room.players||{})[p]; return x&&!x.left; }); return {k,nom:nomEq(room,k),m,s,v:(bas?(ici?0:-1e6)-s:s)+(hit&&gagnant&&m.includes(gagnant)?.5:0)}; }).filter(t=>t.m.length);
  R.forEach(t=>t.rang=1+R.filter(o=>o.v>t.v).length); return R.sort((a,b)=>b.v-a.v||a.k-b.k);
}
/* Ce que le mode change pour ce jeu, en une phrase */
export const REGLE={blindtest:'Les points de chacun vont à son équipe.',hitster:'Une seule ligne du temps par équipe. Ses joueurs placent chacun leur tour.',quiz:'Chacun répond à son niveau, les points vont à l\'équipe.',cine:'Chacun répond, les points vont à l\'équipe.',bombe:'Les vies sont partagées. La dernière équipe en jeu gagne.',bac:'Les points de chacun vont à son équipe.',skyjo:'Les points s\'additionnent : le plus petit total d\'équipe gagne.'};
