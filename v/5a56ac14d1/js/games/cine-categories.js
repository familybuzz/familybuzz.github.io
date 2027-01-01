/* Catégories du Ciné Quiz, choisies au salon dans le panneau « Catégories ». Une ou plusieurs à la fois.
   Le réglage cineG est une suite de signes, un par case cochée (champ k), ou 'tout'. Exemple : 'RP2' = comédies ou policiers, sortis avant 2000.
   GENRES : plusieurs genres cochés s'ajoutent. Leur lettre est celle de cine-data.js.
   FILTRES : ils resserrent le choix. Deux filtres de la même sorte (champ s) s'ajoutent, deux sortes différentes se combinent.
   em : emblème, dans assets/emblems. */
import {CINE} from './cine-data.js';
const genres=c=>c[6]||(c[2]==="Série d'animation japonaise"?'M':'X');
export const GENRES=[
  {k:'R',nom:'Comédie',c:'#FF8A1F',em:'k_comedie'},
  {k:'A',nom:'Action et aventure',c:'#14CDB0',em:'k_aventure'},
  {k:'P',nom:'Policier',c:'#9A72FF',em:'k_policier'},
  {k:'T',nom:'Suspense et frissons',c:'#7C86FF',em:'k_frissons'},
  {k:'S',nom:'SF et super-héros',c:'#4D9BFF',em:'k_sf'},
  {k:'F',nom:'Fantastique',c:'#F26BFF',em:'k_fantastique'},
  {k:'D',nom:'Drame et romance',c:'#FFA6C4',em:'k_drame'},
  {k:'J',nom:'Ados et famille',c:'#2FDB77',em:'k_ados'},
  {k:'X',nom:'Dessins animés',c:'#22C8F5',em:'wand_10'},
  {k:'M',nom:'Animes japonais',c:'#FF7A9E',em:'k_animes'}
];
export const FILTRES=[
  {k:'1',s:'pays',nom:'Made in France',c:'#C6F135',em:'eiffel_00',ok:c=>c[3]==='c'||c[2]==='Série française'||genres(c).includes('N')},
  {k:'2',s:'date',nom:'Avant 2000',c:'#FFC91F',em:'k_retro',ok:c=>c[1]<2000},
  {k:'3',s:'date',nom:'Depuis 2020',c:'#FF5A6E',em:'bolt_10',ok:c=>c[1]>=2020}
];
export const TOUS={nom:'Tous genres',c:'#FFF4DF',em:['clap_00','cine','tv_00']};
const ANCIENS={comedie:'R',action:'A',policier:'P',frissons:'T',sf:'S',fantastique:'F',drame:'D',ados:'J',anime:'X',manga:'M',fr:'1',retro:'2',recent:'3'};      // salons ouverts avant le choix multiple
const LU=new Map();
/* Lit le réglage : {g : genres cochés, f : filtres cochés}. Un signe inconnu est ignoré */
export function lire(v){
  v=String(v||''); if(LU.has(v)) return LU.get(v); const t=ANCIENS[v]||(v==='tout'?'':v), L=A=>A.filter(x=>t.includes(x.k)), r={g:L(GENRES),f:L(FILTRES)};
  if(LU.size>200) LU.clear(); LU.set(v,r); return r;
}
const ecrire=r=>[...r.g,...r.f].map(x=>x.k).join('')||'tout';
/* Coche ou décoche une case. k vide : tous les genres. Cocher les dix genres revient à « Tous genres » */
export function bascule(v,k){
  const r=lire(v), T=A=>L=>A.filter(x=>L.includes(x)!==(x.k===k)); let g=k?T(GENRES)(r.g):[]; if(g.length===GENRES.length) g=[];
  return ecrire({g,f:T(FILTRES)(r.f)});
}
/* Ce titre est-il dans la sélection ? */
export function dans(v,i){
  const {g,f}=lire(v), c=CINE[i]; if(g.length&&!g.some(x=>genres(c).includes(x.k))) return false;
  return !f.length||f.every(x=>f.some(y=>y.s===x.s&&y.ok(c)));
}
const N=new Map();
/* Nombre de titres de la sélection, pour les films, les séries ou les deux */
export function combien(v,type){ const c=v+type; if(!N.has(c)){ if(N.size>500) N.clear(); N.set(c,CINE.filter((x,i)=>dans(v,i)&&(type==='tout'||(type==='serie')==='sd'.includes(x[3]))).length); } return N.get(c); }
/* En toutes lettres, pour le salon. Deux noms longs ne tiendraient pas : on donne leur nombre */
export function enLettres(v){ const {g,f}=lire(v), n=g.map(x=>x.nom), t=n.join(', '); return {t:!n.length?TOUS.nom:n.length<2||n.length<3&&t.length<27?t:n.length+' genres',f:f.map(x=>x.nom).join(', ')}; }
