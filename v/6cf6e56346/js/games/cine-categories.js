/* Catégories du Ciné Quiz, choisies au salon comme les playlists du Blind Test.
   k : valeur du réglage cineG. g : lettre du genre (voir cine-data.js), ou ok : autre façon de choisir. em : emblèmes, dans assets/emblems. */
import {CINE} from './cine-data.js';
const genres=c=>c[6]||(c[2]==="Série d'animation japonaise"?'M':'X');
export const CATS=[
  {k:'tout',nom:'Tout mélanger',c:'#FFF4DF',em:['clap_00','cine','tv_00'],ok:()=>true},
  {k:'comedie',nom:'Comédie',c:'#FF8A1F',em:['k_comedie'],g:'R'},
  {k:'action',nom:'Action et aventure',c:'#14CDB0',em:['k_aventure'],g:'A'},
  {k:'policier',nom:'Policier',c:'#8A5BFF',em:['k_policier'],g:'P'},
  {k:'frissons',nom:'Suspense et frissons',c:'#5B5BFF',em:['k_frissons'],g:'T'},
  {k:'sf',nom:'SF et super-héros',c:'#3D74FF',em:['k_sf'],g:'S'},
  {k:'fantastique',nom:'Fantastique',c:'#F26BFF',em:['k_fantastique'],g:'F'},
  {k:'drame',nom:'Drame et romance',c:'#FFA6C4',em:['k_drame'],g:'D'},
  {k:'ados',nom:'Ados et famille',c:'#2FDB77',em:['k_ados'],g:'J'},
  {k:'anime',nom:'Dessins animés',c:'#22C8F5',em:['wand_10'],g:'X'},
  {k:'manga',nom:'Animes japonais',c:'#FF7A9E',em:['k_animes'],g:'M'},
  {k:'fr',nom:'Made in France',c:'#C6F135',em:['eiffel_00'],ok:c=>c[3]==='c'||c[2]==='Série française'},
  {k:'retro',nom:'Avant 2000',c:'#FFC91F',em:['k_retro'],ok:c=>c[1]<2000},
  {k:'recent',nom:'Depuis 2020',c:'#FF5A6E',em:['bolt_10'],ok:c=>c[1]>=2020}
];
const PAR=new Map(CATS.map(x=>[x.k,x]));
/* Ce titre est-il dans la catégorie ? Une valeur inconnue laisse tout passer */
export const dans=(k,i)=>{ const x=PAR.get(k); return !x||(x.ok?x.ok(CINE[i]):genres(CINE[i]).includes(x.g)); };
const N=new Map();
/* Nombre de titres de la catégorie, pour les films, les séries ou les deux */
export function combien(k,type){ const c=k+type; if(!N.has(c)) N.set(c,CINE.filter((x,i)=>dans(k,i)&&(type==='tout'||(type==='serie')==='sd'.includes(x[3]))).length); return N.get(c); }
