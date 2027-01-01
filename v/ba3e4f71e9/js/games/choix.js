/* Blind Test à 4 choix, sans affichage : trouver trois mauvaises réponses selon la difficulté, compter les points.
   Facile : artistes et époques éloignés. Moyen : même style, même époque. Difficile : titres seuls, du même artiste si possible.
   Vérifié par node tests/choix.mjs */
import {PLAYLISTS} from '../data.js';
import {CARDS,cardOf} from '../cards.js';
import {answerIsCorrect,norm} from '../answers.js';
const shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const noms=a=>new Set(String(a||'').split(/,|&|\s\/\s/).map(norm).filter(Boolean));
const commun=(a,b)=>{ const B=noms(b); return [...noms(a)].some(x=>B.has(x)); };
/* Même chanson : même titre, titre contenu dans l'autre, ou surnom accepté à l'écrit */
const pareil=(x,y)=>{ const a=norm(x.t), b=norm(y.t); return a===b||(' '+a+' ').includes(' '+b+' ')||(' '+b+' ').includes(' '+a+' ')||answerIsCorrect(x.t,y,'titre')||answerIsCorrect(y.t,x,'titre'); };
/* L'artiste n'est pas affiché s'il répète le titre (« Koh-Lanta (Générique) », « Koh-Lanta ») */
const montre=(t,niveau)=>({t:t.t,a:niveau==='difficile'||norm(t.t).includes(norm(t.a))?null:t.a});
export function propositions(t,playlist,niveau){
  const pl=cardOf(t).pl, liste=(PLAYLISTS[playlist]||{tracks:[]}).tracks, pool=liste.filter(x=>x.id!==t.id), ecart=x=>Math.abs((x.y||0)-(t.y||0)), style=x=>cardOf(x).pl===pl, out=[];
  /* Groupes essayés dans l'ordre : on passe au suivant quand le premier n'a pas donné trois réponses */
  const G=niveau==='facile'?[pool.filter(x=>ecart(x)>=12),pool.filter(x=>ecart(x)>=6),pool]
    :niveau==='difficile'?[Object.values(CARDS).filter(x=>x.id!==t.id&&commun(x.a,t.a)),pool.filter(x=>style(x)&&ecart(x)<=2),pool.filter(x=>style(x)&&ecart(x)<=6),pool.filter(style),pool]
    :[pool.filter(x=>style(x)&&ecart(x)<=5),pool.filter(x=>style(x)&&ecart(x)<=12),pool.filter(style),pool];
  for(const souple of [false,true]) for(const g of G) for(const x of shuffle(g)){
    if(out.length===3) break;
    if([t,...out].some(y=>y.id===x.id||pareil(x,y))) continue;
    if(!souple&&niveau!=='difficile'&&[t,...out].some(y=>commun(x.a,y.a))) continue;      // deux fois le même artiste : trop d'indices
    out.push(x);
  }
  return shuffle([t,...out]).map(x=>montre(x,niveau));
}
/* Place de la bonne réponse. Les textes lus dans le salon sont déjà passés par propre.js des deux côtés */
export const bonne=(choix,t)=>Object.values(choix||{}).findIndex(x=>x&&x.t===t.t);
/* 10 points, et jusqu'à 5 de plus pour les rapides */
export const points=(st,t,rep)=>!rep||rep.i!==bonne(st.choix,t)?0:10+Math.round(5*(1-Math.max(0,Math.min(1,(rep.at-(st.segAt||rep.at))/(st.clipMs||15000)))));
