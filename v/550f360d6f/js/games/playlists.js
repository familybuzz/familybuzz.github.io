/* Playlists du Blind Test, choisies au salon dans le même panneau que les catégories du Ciné Quiz. Une ou plusieurs à la fois.
   Réglage playlist : 'tout', 'grandMix' (les chansons seules), la clé d'une playlist, ou '+' suivi d'une lettre par playlist cochée (champ l).
   La base limite ce réglage à 20 signes : 19 playlists au plus. Une lettre déjà prise ne change jamais. */
import {PLAYLISTS} from '../data.js';
import {THEME} from '../theme.js';
const T=(k,l,nom,x={})=>({k,l,nom,c:THEME.playlists[k].color,em:THEME.playlists[k].emblem+'_00',...x});
export const CHANSONS=[
  T('hits2010','A','Hits 2000 et 2010'),T('recents','B','Hits récents'),T('fr','C','Variété française'),
  T('n90','D','Génération 90'),T('retro','E','Années 70-80'),T('vintage','F','Vintage 30-60'),
  T('electro','G','Électro et dance'),T('rock','H','Rock et métal',{c:'#F5404B'}),T('rap','I','Rap français'),
  T('rnb','J',"Rap US et R'n'B",{c:'#7C7CFF'}),T('soul','K','Soul, funk et disco'),T('soleil','L','Reggae, latino et zouk')
];
export const AUTRES=[
  T('series','M','Génériques de séries et films',{large:true}),T('tvgen','N','Génériques TV'),
  T('animes','O','Dessins animés et Disney'),T('hymnes','P','Hymnes nationaux'),T('classique','Q','Musique classique')
];
export const MIX=[
  {k:'tout',nom:'Toutes les playlists',c:'#FFF4DF',em:['clap_00','headphones_00','wand_00']},
  {k:'grandMix',nom:'Le Grand Mix',sous:'chansons seules',c:'#FFD9A0',em:['cassette_00','mic_01','headphones_02']}
];
const P=[...CHANSONS,...AUTRES], LU=new Map();
/* Lit le réglage : {mix : raccourci ou null, L : playlists cochées} */
export function lirePl(v){
  v=String(v||''); if(LU.has(v)) return LU.get(v); let mix=MIX.find(x=>x.k===v)||null, L=mix?[]:v[0]==='+'?P.filter(x=>v.slice(1).includes(x.l)):P.filter(x=>x.k===v);
  if(!mix&&!L.length) L=[P[0]]; const r={mix,L}; if(LU.size>200) LU.clear(); LU.set(v,r); return r;
}
/* Coche ou décoche. Un raccourci remplace tout ; plus rien de coché, ou tout coché, donne « Toutes les playlists » */
export function basculePl(v,k){
  if(MIX.some(x=>x.k===k)) return k; const {L}=lirePl(v), N=P.filter(x=>L.includes(x)!==(x.k===k));
  return !N.length||N.length===P.length?'tout':N.length===1?N[0].k:'+'+N.map(x=>x.l).join('');
}
const TI=new Map();
/* Titres de la sélection. Une chanson présente dans deux playlists n'y est qu'une fois */
export function titresPl(v){
  const {mix,L}=lirePl(v), c=mix?mix.k:L.map(x=>x.l).join(''); if(TI.has(c)) return TI.get(c);
  const ids=new Set(), noms=new Set(), R=[]; for(const k of mix&&mix.k==='grandMix'?['grandMix']:(mix?P:L).map(x=>x.k)) for(const t of PLAYLISTS[k].tracks){ const n=(t.t+'|'+t.a).toLowerCase(); if(ids.has(t.id)||noms.has(n)) continue; ids.add(t.id); noms.add(n); R.push(t); }
  if(TI.size>60) TI.clear(); TI.set(c,R); return R;
}
/* Durée du titre, pour choisir le départ de l'extrait : 2 très court, 1 court, 0 chanson entière. Un titre présent dans plusieurs playlists prend la plus courte */
export function courtPl(v,t){ const {mix,L}=lirePl(v); return Math.max(0,...(mix?[{k:'grandMix'},...(mix.k==='tout'?P:[])]:L).map(x=>PLAYLISTS[x.k]).filter(p=>p.short&&p.tracks.some(y=>y.id===t.id)).map(p=>+p.short)); }
/* En toutes lettres, pour le salon */
export function enLettresPl(v){ const {mix,L}=lirePl(v), t=L.map(x=>x.nom).join(', '); return mix?{t:mix.nom,f:mix.sous||''}:{t:L.length<2||L.length<3&&t.length<27?t:L.length+' playlists',f:''}; }
