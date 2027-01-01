/* Ciné Quiz, sans affichage : reconnaître un titre écrit, choisir trois mauvaises réponses crédibles. Vérifié par node tests/cine-titres.mjs */
import {CINE} from './cine-data.js';
import {juste} from './saisie.js';
import {dans} from './cine-categories.js';
const shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
export const film=i=>!'sd'.includes(CINE[i][3]);
const ID=CINE.map((_,i)=>i), cle=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,''), NOMS=CINE.map(c=>[c[0],...c[4]].map(cle));
/* Même saga : un nom en commun (« star wars » pour les trois épisodes) */
export const saga=(a,b)=>NOMS[a].some(x=>NOMS[b].includes(x));
const faux=new Map(), vus=new Map();
/* Ce texte désigne-t-il ce titre ? Les autres titres servent de mauvaises réponses : on n'accepte pas une faute de frappe plus proche d'un autre film */
export function trouve(i,texte){
  const k=i+'|'+texte; if(vus.has(k)) return vus.get(k);
  if(!faux.has(i)) faux.set(i,ID.filter(j=>!saga(i,j)).map(j=>CINE[j][0]));
  const v=juste(texte,{r:[CINE[i][0],...faux.get(i)],aussi:CINE[i][4]}); vus.set(k,v); return v;
}
/* Trois autres titres du même genre, de la même origine et si possible de la même époque. cat : catégorie choisie au salon, pour que les mauvaises réponses en fassent partie */
export function quatre(i,cat='tout'){
  const c=CINE[i], genre=j=>CINE[j][3]===c[3]&&('sd'.includes(c[3])&&c[2].startsWith('Série')?CINE[j][2]===c[2]:true), pres=j=>Math.abs(CINE[j][1]-c[1])<=12;
  const L=ID.filter(j=>j!==i&&!saga(i,j)), T=[L.filter(j=>genre(j)&&pres(j)),L.filter(genre),L.filter(j=>CINE[j][3]===c[3]),L], out=[];
  if(cat!=='tout'){ const F=T.map(P=>P.filter(j=>dans(cat,j))); T.unshift(...F); }
  for(const P of T) for(const j of shuffle(P)) { if(out.length===3) break; if(!out.includes(j)&&!out.some(k=>saga(j,k))&&!trouve(i,CINE[j][0])) out.push(j); }      // « trouve » est le plus long : seulement sur les titres tirés
  return shuffle([i,...out]);
}
