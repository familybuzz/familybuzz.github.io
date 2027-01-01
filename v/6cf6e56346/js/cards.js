/* Une carte unique par musique : playlist d'origine + motif + couleurs + pose de l'emblème. */
import {PLAYLISTS,HITSTER_DECK} from './data.js';
import {THEME} from './theme.js';
import {ICONS} from './icons.js';
import {fit,isClip,base} from './cardart.js';
const HOME={FGBhQbmPwH8:'electro','5NV6Rdv1a3I':'electro'};   // titres présents dans plusieurs playlists
export const CARDS={};
for(const [pl,p] of Object.entries(PLAYLISTS)){
  if(pl==='grandMix'||!THEME.playlists[pl]) continue;
  for(const t of p.tracks){ if(CARDS[t.id]||(HOME[t.id]&&HOME[t.id]!==pl)) continue; CARDS[t.id]={id:t.id,t:t.t,a:t.a,y:t.y,pl}; }
}
const n={}; for(const c of Object.values(CARDS)){ const i=n[c.pl]=(n[c.pl]??-1)+1, k=(i*29)%72; c.pat=k%6; c.way=Math.floor(k/6)%3; c.ang=Math.floor(k/18); }
const FALL=Object.keys(THEME.playlists)[0];
/* Carte d'un titre ; une playlist ajoutée sans charte reprend celle de la première. */
export function cardOf(t){ return CARDS[t.id]||{id:t.id,t:t.t||'',a:t.a||'',y:t.y||'',pl:FALL,pat:0,way:0,ang:0}; }
export const deckCard=i=>{const d=HITSTER_DECK[i];return {...cardOf(d),y:d.y}};
export const themeOf=pl=>THEME.playlists[pl]||null;
export const emblem=c=>`assets/emblems/${THEME.playlists[c.pl].emblem}_${c.way}${c.ang}.webp`;
export const blankUrl=c=>`assets/cards/${c.pl}_${c.pat}.webp`;
const esc=s=>String(s??'').replace(/[<>&"]/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[m]));
let ctx; const measure=()=>ctx||(ctx=document.createElement('canvas').getContext('2d'));
/* Carte 2D (rendus Blender + texte réel). mode : classic | hitster */
export function mini(c,mode='classic',tag='div'){
  const el=document.createElement(tag); el.className='mc '+mode; if(tag==='button') el.type='button';
  const x=measure(), clip=isClip(mode), hit=base(mode)==='hitster';
  const t=fit(x,c.t,clip&&hit?545:770,clip?(hit?96:136):hit?138:132,clip?48:86,s=>`${s}px "Lilita One"`), a=fit(x,c.a,clip&&hit?545:770,clip?(hit?52:66):86,clip?34:78,s=>`600 ${s}px "Outfit"`,1);
  el.style.backgroundImage=`url("${blankUrl(c)}")`; el.style.setProperty('--deep',THEME.playlists[c.pl].deep);
  el.innerHTML=`<svg class="mc-ic" viewBox="0 0 256 256" aria-hidden="true"><path d="${ICONS[THEME.playlists[c.pl].icon]}"/></svg>${clip?'<span class="mc-v"></span>':""}<span class="mc-y" data-t="${esc(c.y)}">${esc(c.y)}</span><img class="mc-em" src="${emblem(c)}" alt="" width="440" height="440" loading="lazy" decoding="async" draggable="false"><span class="mc-p"><b style="font-size:calc(var(--cq)*${t.s/10})">${t.l.map(esc).join('<br>')}</b><i style="font-size:calc(var(--cq)*${a.s/10})">${esc(a.l[0])}</i></span>`;
  if(tag==='button') el.setAttribute('aria-label',`${c.t}, ${c.a}, ${c.y}. Voir la carte`);
  return el;
}
export function backCard(tag='div'){ const e=document.createElement(tag); e.className='mc back'; return e; }
