/* Réponses écrites du Quiz : tolère accents, articles, pluriels et petites fautes, sans accepter une mauvaise réponse voisine. */
const PETITS=new Set('le la les l un une des du de d en au aux a dans par sur the c est cest'.split(' '));
const UNITES='zero un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize'.split(' ');
const DIZ={vingt:20,trente:30,quarante:40,cinquante:50,soixante:60};
const ROMAIN={i:1,ii:2,iii:3,iv:4,v:5,vi:6,vii:7,viii:8,ix:9,x:10,xi:11,xii:12,xiii:13,xiv:14,xv:15,xvi:16,xvii:17,xviii:18,xix:19,xx:20};
const flat=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/(\d)[\s\u00a0\u202f](?=\d{3}(?!\d))/g,'$1').replace(/(\d)[,.](?=\d)/g,'$1v').replace(/(\d)([a-uw-z])/g,'$1 $2').replace(/[^a-z0-9]+/g,' ').trim();
/* « quarante-deux » donne 42 */
function nombres(w){
  const out=[]; for(let i=0;i<w.length;i++){ let n=null, x=w[i]; const u=UNITES.indexOf(x);
    if(DIZ[x]){ n=DIZ[x]; if(w[i+1]==='et'&&(w[i+2]==='un'||w[i+2]==='onze')){ n+=w[i+2]==='un'?1:11; i+=2; } else { const k=UNITES.indexOf(w[i+1]); if(k>0){ n+=k; i++; const k2=UNITES.indexOf(w[i+1]); if(k===10&&k2>0&&k2<10){ n+=k2; i++; } } } }
    else if(x==='cent'||x==='mille') n=x==='cent'?100:1000;
    else if(u>0&&!(u===1&&w.length>1)){ n=u; if(u===4&&/^vingts?$/.test(w[i+1])){ n=80; i++; const k=UNITES.indexOf(w[i+1]); if(k>0){ n+=k; i++; } } else if(u===10&&UNITES.indexOf(w[i+1])>6&&UNITES.indexOf(w[i+1])<10){ n+=UNITES.indexOf(w[i+1]); i++; } if(w[i+1]==='cents'||w[i+1]==='cent'){ n*=100; i++; } else if(w[i+1]==='mille'){ n*=1000; i++; } }
    out.push(n==null?x:String(n)); }
  return out;
}
const mots=s=>{ const all=nombres(flat(s).split(' ').filter(Boolean)).map((x,i)=>i&&ROMAIN[x]?String(ROMAIN[x]):x), fin=all.length-1, k=all.filter((x,i)=>!PETITS.has(x)||(i&&i===fin&&x.length===1));   // « vitamine D » garde sa lettre
  return (k.length?k:all.slice(-1)).map(x=>/\d/.test(x)||x.length<4?x:x.replace(/[sx]$/,'')); };
const chiffre=x=>/\d/.test(x);
function ecart(a,b){ let p=Array.from({length:b.length+1},(_,i)=>i),c=[]; let pp=null; for(let i=1;i<=a.length;i++){ c=[i]; for(let j=1;j<=b.length;j++){ c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]?1:0)); if(pp&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) c[j]=Math.min(c[j],pp[j-2]+1); } pp=p; p=c; } return p[b.length]; }
const seule=k=>k.length>1&&k[k.length-1].length===1&&!chiffre(k[k.length-1])?k[k.length-1]:'';
/* Distance entre une saisie et une réponse : 0 = identique, null = trop loin */
function dist(A,B){
  const na=A.filter(chiffre).join(), nb=B.filter(chiffre).join();
  if(nb&&A.length===1&&na===B.find(chiffre)&&B.filter(chiffre).length===1&&chiffre(B[0])) return 0;          // « 22 » pour « 22 mois »
  if(na!==nb||seule(A)!==seule(B)) return null; const a=A.join(''), b=B.join(''); if(a===b) return 0;
  const la=A.filter(x=>!chiffre(x)).join(''), lb=B.filter(x=>!chiffre(x)).join(''), n=lb.length, tol=n<=3?0:n<=6?1:n<=11?2:3, d=ecart(la,lb); if(d<=tol&&la.length>=2) return d;
  // la bonne réponse au milieu d'une phrase courte : « je crois que c'est la girafe »
  if(b.length>=4&&A.length<=B.length+5&&(' '+A.join(' ')+' ').includes(' '+B.join(' ')+' ')) return .5; return null;
}
export function juste(texte,q){
  const A=mots(String(texte||'').slice(0,60)); if(!A.join('')) return false;
  const ds=[q.r[0],...(q.aussi||[])].map(x=>dist(A,mots(x))).filter(x=>x!=null); if(!ds.length) return false; const best=Math.min(...ds); if(!best) return true;
  return !q.r.slice(1).some(x=>{ const d=dist(A,mots(x)); return d!=null&&d<=best; });
}
