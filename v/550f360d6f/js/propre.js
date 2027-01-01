/* Tout ce qui vient d'un salon ou d'un compte passe ici avant d'être utilisé.
   Une personne qui a le code peut écrire n'importe quoi dans la base : les signes qui permettent de glisser du code dans la page
   deviennent des signes d'imprimerie proches, les noms de champs inhabituels sont écartés, les textes trop longs sont coupés. */
const SIGNES={'<':'‹','>':'›','"':'”',"'":'’','`':'’'}, CLE=/^[A-Za-z0-9_-]{1,64}$/, PIEGE=/^(__proto__|constructor|prototype)$/;
export const texte=s=>String(s).slice(0,400).replace(/[<>"'`]/g,c=>SIGNES[c]);
export function propre(v,n=0){
  if(typeof v==='string') return texte(v);
  if(typeof v==='number') return Number.isFinite(v)?v:0;
  if(!v||typeof v!=='object') return v;
  if(n>8) return null;
  if(Array.isArray(v)) return v.map(x=>propre(x,n+1));
  const o={}; for(const k of Object.keys(v)) if(CLE.test(k)&&!PIEGE.test(k)) o[k]=propre(v[k],n+1); return o;
}
/* Code de salon venu d'une adresse ou d'une saisie */
export const codeSalon=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
