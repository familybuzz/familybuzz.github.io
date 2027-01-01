/* SKYJO, les règles seules : fonctions pures, sans écran ni réseau. Vérifiées par tests/skyjo-regles.mjs.
   Une main est une liste de 12 nombres (3 lignes de 4) : valeur visible, valeur + CACHE si la carte est cachée, OTE si elle a quitté la grille. */
export const CACHE=50, OTE=99;
export const cachee=c=>c>30&&c!==OTE, visible=c=>c<30, val=c=>cachee(c)?c-CACHE:c;
const L=o=>!o?[]:Array.isArray(o)?o.filter(x=>x!=null):Object.values(o);
const melange=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
/* 150 cartes : 5 fois −2, 15 fois 0, 10 fois toutes les autres */
export const paquet=()=>{ const p=[]; for(let v=-2;v<=12;v++) for(let k=0;k<(v===-2?5:v===0?15:10);k++) p.push(v); return p; };
export const nbCachees=h=>L(h).filter(cachee).length, nbVisibles=h=>L(h).filter(visible).length;
export const somme=h=>L(h).reduce((s,c)=>s+(visible(c)?c:0),0);
export function distribue(ordre){ const d=melange(paquet()), h={}; ordre.forEach(p=>h[p]=d.splice(0,12).map(v=>v+CACHE)); const disc=[d.pop()]; return {deck:d,disc,h}; }
/* Colonne de trois cartes visibles identiques : elle sort de la grille */
const colonne=(h,c)=>{ const k=[c,c+4,c+8]; return visible(h[c])&&k.every(i=>h[i]===h[c])?k:null; };
/* Première manche : la plus forte somme de deux cartes commence */
export const premier=(s,ordre)=>ordre.reduce((a,p)=>somme(s.h[p])>somme(s.h[a])?p:a,ordre[0]);

/* Un geste du joueur p : {t:'pile'}, {t:'def'} (prendre, jeter ou reposer) ou {t:'carte',i}. Rend le nouvel état, ou rien si le geste est interdit. */
export function jouer(s,p,m,ordre,t){
  if(!s||s.phase!=='x_play'||s.cur!==p) return;
  const h=L(s.h[p]), held=s.held||null, disc=L(s.disc); let deck=L(s.deck); const suite=(x,act)=>({...s,deck,disc,...x,n:s.n+1,at:t,act:{p,...act}});
  if(m.t==='pile'){
    if(held||s.jete||!deck.length) return; const v=deck.pop();
    if(!deck.length&&disc.length>1){ const haut=disc.pop(); deck=melange(disc); disc.length=0; disc.push(haut); }
    return suite({held:{v,s:'p'}},{t:'pile',v});
  }
  if(m.t==='def'){
    if(s.jete) return;
    if(!held){ if(!disc.length) return; const v=disc.pop(); return suite({held:{v,s:'d'}},{t:'def',v}); }
    disc.push(held.v); return held.s==='d'?suite({held:null},{t:'repose',v:held.v}):suite({held:null,jete:true},{t:'jette',v:held.v});
  }
  if(m.t!=='carte'||!(m.i>=0&&m.i<12)) return; const i=m.i, c=h[i]; let act;
  if(c===OTE) return;
  if(held){ h[i]=held.v; disc.push(val(c)); act={t:'echange',i,v:held.v,o:val(c)}; }
  else if(s.jete){ if(!cachee(c)) return; h[i]=val(c); act={t:'retourne',i,v:val(c)}; }
  else return;
  const k=colonne(h,i%4); if(k){ act.c=i%4; act.cv=h[i]; k.forEach(j=>{ disc.push(h[j]); h[j]=OTE; }); }
  const fin=s.fin||(nbCachees(h)?null:p), next=ordre[(ordre.indexOf(p)+1)%ordre.length], x={h:{...s.h,[p]:h},held:null,jete:null,fin};
  return next===fin?compte(suite({...x,cur:p},act),ordre):suite({...x,cur:next,tat:t},act);
}
/* Fin de manche : tout est retourné, les colonnes identiques sortent. Celui qui a fini double ses points s'il n'a pas, seul, le plus petit total. */
export function compte(s,ordre){
  const h={}, pts={}; ordre.forEach(p=>{ const x=L(s.h[p]).map(val); for(let c=0;c<4;c++){ const k=colonne(x,c); if(k) k.forEach(j=>x[j]=OTE); } h[p]=x; pts[p]=somme(x); });
  const f=s.fin, dbl=pts[f]>0&&ordre.some(p=>p!==f&&pts[p]<=pts[f]); if(dbl) pts[f]*=2;
  return {...s,phase:'x_count',h,pts,dbl:!!dbl};
}
/* Joueur absent ou trop lent : un geste raisonnable */
export function robot(s){
  const h=L(s.h[s.cur]), at=a=>a[Math.floor(Math.random()*a.length)], idx=f=>h.map((c,i)=>f(c)?i:-1).filter(i=>i>=0), cach=idx(cachee);
  if(s.jete) return {t:'carte',i:at(cach)};
  if(!s.held){ const d=L(s.disc), v=d[d.length-1]; return {t:v!=null&&(v<=2||paire(h,v)>=0)||!L(s.deck).length?'def':'pile'}; }
  const v=s.held.v, q=paire(h,v), pire=idx(visible).sort((a,b)=>h[b]-h[a])[0];
  if(q>=0) return {t:'carte',i:q};
  if(pire!=null&&h[pire]-v>=4) return {t:'carte',i:pire};
  if((v<=4||s.held.s==='d')&&cach.length) return {t:'carte',i:at(cach)};
  if(s.held.s==='p'&&cach.length) return {t:'def'};
  return {t:'carte',i:pire??cach[0]};
}
const paire=(h,v)=>{ if(v<=0) return -1; for(let c=0;c<4;c++){ const k=[c,c+4,c+8], o=k.filter(i=>h[i]!==v); if(o.length===1&&h[o[0]]!==OTE) return o[0]; } return -1; };
