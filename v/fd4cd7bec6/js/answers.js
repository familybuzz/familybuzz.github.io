/* Vérification des réponses du Blind Test : tolère les fautes et la dictée vocale,
   sans confondre deux noms proches qui existent tous les deux dans le jeu. */
import {PLAYLISTS} from './data.js';
import {SURNOMS} from './titres.js';

const flat=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ø/g,"o").replace(/œ/g,"oe").replace(/æ/g,"ae").replace(/ß/g,"ss").replace(/&/g," et ").replace(/[^a-z0-9]+/g," ").trim();
const noParen=s=>String(s||"").replace(/\(.*?\)|\[.*?\]/g," ");
/* Les articles ne comptent pas, sauf si le nom devient trop court sans eux (« Pas là ») */
export function norm(s){
  const full=flat(noParen(s)), bare=full.replace(/\b(feat|ft|featuring|le|la|les|the|l)\b/g," ").trim().replace(/\s+/g," ");
  return bare.replace(/ /g,"").length>=4?bare:full;
}
function lev(a,b){
  const m=a.length,n=b.length; if(!m) return n; if(!n) return m;
  let prev=Array.from({length:n+1},(_,i)=>i), cur=new Array(n+1);
  for(let i=1;i<=m;i++){ cur[0]=i;
    for(let j=1;j<=n;j++) cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]!==b[j-1]?1:0));
    [prev,cur]=[cur,prev];
  } return prev[n];
}
const typo=(a,t)=>a.length>=2&&a.length>=t.length*.5&&lev(a,t)<=(t.length<=3?0:t.length<=6?1:t.length<=9?2:3);

/* Noms acceptés pour un titre : le titre, ses moitiés (« Tuyo - Narcos »), et ce qui est entre parenthèses */
const NOISE=/\b(generique|theme|hymne|officiel|officielle|francais|version|remix|live)\b/g;
function titleNames(t){
  const main=noParen(t), out=[norm(main),flat(main)];
  main.split(/\s[-–]\s|\s*:\s/).forEach((p,_,all)=>all.length>1&&out.push(norm(p)));
  for(const m of String(t).matchAll(/\((.*?)\)/g)) m[1].split(",").forEach(p=>{ const n=norm(flat(p).replace(NOISE," ")); if(n.length>=4) out.push(n); });
  return [...new Set(out.filter(Boolean))];
}
/* Groupes dont le nom contient déjà une virgule ou un « & » */
const WHOLE=/earth, wind/i;
const artistNames=a=>[...new Set((WHOLE.test(a)?[a]:[a,...String(a).split(/,|&|\s\/\s|\set\s|\sx\s/i)]).map(norm).filter(Boolean))];
/* Nom de famille seul (« Goldman », « Brel »), sauf quand le dernier mot est un nom commun */
const PLAIN=new Set("boys girls park beat club band family brothers orchestra studios animals dragons republic monkeys direction".split(" "));
const surnames=names=>names.map(n=>n.split(" ")).filter(w=>(w.length===2||w.length===3)&&w[w.length-1].length>=4&&!PLAIN.has(w[w.length-1])).map(w=>w[w.length-1]);

/* Tous les noms du jeu, pour ne pas prendre « Angèle » pour une faute de frappe d'« Adele » */
const KNOWN=new Map();
Object.values(PLAYLISTS).forEach(p=>p.tracks.forEach(t=>{ const ar=artistNames(t.a); [norm(t.t),...ar].forEach(n=>{ if(!KNOWN.has(n)) KNOWN.set(n,new Set()); ar.forEach(x=>KNOWN.get(n).add(x)); }); }));
const COMMON=new Set("love baby girl dance music musique chanson sais heart fire night star king life time good theme generique film monde france hello amour".split(" "));
const known=new WeakMap();
const facts=t=>{ let f=known.get(t); if(!f){ const ti=[...new Set([...titleNames(t.t),...(SURNOMS[t.id]||"").split(",").map(norm).filter(Boolean)])], ar=artistNames(t.a); known.set(t,f={ti,ar,fam:surnames(ar)}); } return f; };

/* 2 = nom exact, 1 = approché, 0 = non */
function rate(a,names){
  if(!a) return 0; let r=0;
  for(const t of names){
    if(a===t) return 2;
    if(t.length>=4&&(" "+a+" ").includes(" "+t+" ")&&a.length-t.length<=t.length) r=1;        // « c'est hello »
    else if(a.length>=4&&a.length>=t.length*.4&&(" "+t+" ").includes(" "+a+" ")) r=1;         // « bohemian »
    else if(typo(a,t)) r=1;
  }
  return r;
}
const FILL=new Set("de du des d par by le la les l the c est cest un une groupe chanson chante titre artiste morceau avec feat ft et and je crois que pense euh".split(" "));
const trim=w=>{ let i=0,j=w.length; while(i<j&&FILL.has(w[i])) i++; while(j>i&&FILL.has(w[j-1])) j--; return w.slice(i,j).join(" "); };

export function answerIsCorrect(answer,track,field){
  const f=facts(track), raw=flat(noParen(answer)), words=raw.split(" ").filter(Boolean).slice(0,14); if(!words.length) return false;
  const title=x=>rate(norm(x),f.ti), artist=x=>{ const n=norm(x); return f.fam.includes(n)?2:Math.max(rate(n,f.ar),f.fam.some(s=>s.length>=5&&typo(n,s))?1:0); };
  // titre ET artiste dans la même réponse, dans un sens ou dans l'autre
  for(let i=1;i<words.length;i++){ const L=[words.slice(0,i).join(" "),trim(words.slice(0,i))], R=[words.slice(i).join(" "),trim(words.slice(i))]; if((L.some(title)&&R.some(artist))||(L.some(artist)&&R.some(title))) return true; }
  const judge=x=>{
    const n=norm(x), own=KNOWN.get(n), other=own&&![...own].some(a=>f.ar.includes(a)||f.fam.includes(a));      // nom d'un autre morceau du jeu
    const pass=k=>k===2&&!(other&&f.fam.includes(n))||k===1&&!other&&!COMMON.has(n);
    const t=pass(title(x)), a=pass(artist(x)); return field==="titre"?t:field==="artiste"?a:t||a;
  };
  return judge(raw)||judge(trim(words));
}
