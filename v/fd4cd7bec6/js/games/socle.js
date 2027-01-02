/* Socle des jeux : contexte partagé (rempli par main.js), petits outils et composants d'écran.
   Un jeu est un module { id, start(), referee(st,t), next(st), render(st) }. Tout l'état est dans le salon. */
import {icon} from '../icons.js';
import {calm} from '../hero.js';
import {son} from '../son.js';
import {GAMES} from './liste.js';
import {EQ,nbEq,eqDe,alterner,tailles,classement} from './equipes.js';
import {eqUrl} from '../visuels.js';
const gsap=window.gsap;
export {icon,calm,son,gsap,GAMES};
export const C={};
export const $=s=>document.querySelector(s);
export const G=()=>(C.room&&C.room.g)||{};
/* Firebase rend parfois une liste sous forme d'objet */
export const list=o=>!o?[]:Array.isArray(o)?o.filter(x=>x!=null):Object.values(o);
export const order=()=>list(G().order);
export const playing=()=>order().includes(C.me);
export const here=pid=>C.awayFor(pid)===0;
export const gone=(pid,ms)=>C.awayFor(pid)>ms;
export const nm=pid=>pid===C.me?'Toi':C.esc(C.pseudoOf(pid));
export function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
/* Tirage sans répétition dans la soirée : quand il n'en reste plus assez, on repart à zéro.
   ok(i) limite les tirages possibles ; deja : tirages de cette même partie, à ne jamais redonner */
export function draw(key,n,total,up,ok=()=>true,deja=[]){
  const used=list(up['used/'+key]||(C.room.used||{})[key]), tous=Array.from({length:total},(_,i)=>i).filter(i=>ok(i)&&!deja.includes(i)); let free=tous.filter(i=>!used.includes(i));
  let base=used; if(free.length<n){ free=tous; base=[...new Set([...used.filter(i=>!ok(i)),...deja])]; }      // tout a été vu : seuls ces titres-là reviennent, les autres restent notés
  const got=shuffle(free).slice(0,n); up['used/'+key]=[...base,...got]; return got;
}
/* Écriture de l'hôte : nouvel état, et données du jeu dans la même écriture */
export const step=(state,up={})=>C.roomRef.update({...up,state:{game:C.room.config.game,...state}});
export const begin=(g,state,up={})=>{ const ids=alterner(C.room,C.connected()), names={}; ids.forEach(p=>names[p]=C.pseudoOf(p)); return step(state,{...up,...tailles(C.room,ids),startedWith:ids.length,g:{order:ids,names,scores:Object.fromEntries(ids.map(p=>[p,0])),...g}}); };
export const addScores=(gain,up={})=>{ const s=G().scores||{}; for(const [p,n] of Object.entries(gain)) if(n) up['g/scores/'+p]=(s[p]||0)+n; return up; };

/* ── Écran ── */
let key='';
export const reset=()=>{ key=''; clock(null); };
/* Construit la vue une seule fois par clé ; les mises à jour suivantes ne touchent que les parties qui changent */
export function view(k,html,after,anime=true){
  if(key===k) return false; key=k; const b=$('#x-body'); b.innerHTML=html; b.dataset.v=k.split(':')[0]; clock(null); scrollTo(0,0);
  if(anime&&!calm()) gsap.fromTo(b.children,{y:26,opacity:0},{y:0,opacity:1,duration:.4,stagger:.05,ease:'back.out(1.4)',clearProps:'transform,opacity'});
  after&&after(b); return true;
}
export function put(sel,html){ const e=typeof sel==='string'?$('#x-body '+sel):sel; if(!e||e._h===html) return e; e._h=html; e.innerHTML=html; return e; }
export const act=(sel,fn)=>{ const b=$('#x-body '+sel); if(b) b.onclick=e=>{ if(!b.disabled&&b.getAttribute('aria-disabled')!=='true') fn(e); }; return b; };
export function chips(a,b){ put($('#x-chip'),a); put($('#x-gold'),b); }
export const myScore=()=>icon('star')+`<b>${(G().scores||{})[C.me]||0}</b>`;
/* Mode Équipes. Blason : l'emblème 3D de l'équipe. Bandeau : une plaque par équipe, son score, et ses joueurs avec ce qu'ils font.
   f(pid) → {hot, out, st, badge, sc} ; sc remplace le score de l'équipe (les vies de La Bombe) */
export const blason=k=>`<img class="bl" src="${eqUrl(EQ[k].em)}" alt="" width="240" height="240" draggable="false">`;
export const enEquipes=()=>!!nbEq(C.room);
export function bandeau(f=()=>({}),{vies=false,ids=null}={}){
  const T=classement(C.room).sort((a,b)=>a.k-b.k), moi=eqDe(C.room,C.me);
  return T.map(t=>{ const J=t.m.filter(p=>!ids||ids.includes(p)).map(p=>[p,f(p)||{}]), hot=J.some(([,o])=>o.hot), sc=vies&&J.length?J[0][1].sc:null;
    return `<div class="eqp${hot?' hot':''}${t.k===moi?' mien':''}${J.length&&J.every(([p,o])=>o.out||C.isAway(p))?' out':''}" data-k="${t.k}" style="--c:${EQ[t.k].c}">${blason(t.k)}<b class="en">${C.esc(t.nom)}</b><span class="es">${sc??t.s}</span><div class="ej">${J.map(([p,o])=>{ const off=C.isAway(p); return `<span class="eu${o.hot?' hot':''}${o.out||off?' out':''}" role="img" aria-label="${C.esc(C.pseudoOf(p))}${o.st==='check'?', a répondu':off?', déconnecté':''}">${C.avatar(p,off?'wifi':o.badge||'')}${o.st?`<i class="st ${o.st}">${icon(o.st)}</i>`:''}</span>`; }).join('')}</div></div>`; }).join('');
}
/* Pose le bandeau ; un score qui change rebondit */
export function poseBandeau(w,h){
  w.classList.add('eqs'); if(w._h===h) return false; const av=Object.fromEntries([...w.querySelectorAll('.eqp')].map(e=>[e.dataset.k,e.querySelector('.es').textContent])); w._h=h; w.innerHTML=h; w.style.setProperty('--n',w.children.length); w.dataset.n=w.children.length;
  if(!calm()) w.querySelectorAll('.eqp').forEach(e=>{ const s=e.querySelector('.es'); if(av[e.dataset.k]!=null&&av[e.dataset.k]!==s.textContent) gsap.fromTo(s,{scale:1.7},{scale:1,duration:.6,ease:'back.out(2.4)',clearProps:'transform'}); }); return true;
}
/* Bandeau des joueurs. f(pid) → {sc, hot, out, st} */
export function strip(f){
  if(enEquipes()) return void poseBandeau($('#x-players'),bandeau(f,{vies:C.room.config.game==='bombe'})); $('#x-players').classList.remove('eqs');
  const h=order().map(p=>{ const o=f?f(p):{}; const off=C.isAway(p); return `<div class="sp${o.hot?' hot':''}${o.out||off?' out':''}">${C.avatar(p,off?'wifi':o.badge||'')}<span class="nm">${nm(p)}</span>${o.st?`<i class="st ok">${icon(o.st)}</i>`:''}<span class="sc">${o.sc??((G().scores||{})[p]||0)}</span></div>`; }).join('');
  const w=$('#x-players'); if(w._h===h) return; w._h=h; const x=w.scrollLeft; w.innerHTML=h; w.scrollLeft=x; const hot=w.querySelector('.hot'); if(hot) w.scrollTo({left:hot.offsetLeft-w.clientWidth/2+hot.clientWidth/2,behavior:calm()?'auto':'smooth'});
}
/* Barre de temps commune. end : heure du serveur, total : durée en ms */
let ck=null,last=-1;
export function clock(end,total,opt={}){
  const w=$('#x-time'); if(end==null){ ck=null; w.hidden=true; return; }
  if(!ck||ck.end!==end) last=-1; ck={end,total,...opt}; w.hidden=false; beat();
}
function beat(){
  if(!ck||!C.room) return; const left=ck.end-C.now(), k=Math.max(0,Math.min(1,left/ck.total)), b=$('#x-timebar'), s=Math.max(0,Math.ceil(Math.min(left,ck.total)/1000));
  b.style.transform=`scaleX(${k})`; b.className=k<.25?'low':k<.5?'mid':''; $('#x-sec').textContent=s;
  if(s!==last){ last=s; if(s>0&&s<=5&&left>0&&!ck.quiet) son.tic(s%2,s); if(!left||s===0) ck.done&&ck.done(); }
}
setInterval(beat,120);

/* ── Cartes ── */
const art=g=>`background-image:url("assets/cards/${GAMES[g].fond}_0.webp")`;
export const emblem=g=>`<img class="gc-em" src="assets/emblems/${GAMES[g].em}.webp" alt="" width="440" height="440" draggable="false">`;
/* Carte de présentation d'un jeu */
export const gameCard=(g,tag='div',x='')=>`<${tag} class="gc" style='${art(g)}' ${x}>${emblem(g)}<b>${GAMES[g].nom}</b></${tag}>`;
const size=t=>t.length<=7?'s1':t.length<=13?'s2':t.length<=26?'s3':t.length<=48?'s4':'s5';
/* Carte de jeu : emblème, étiquette, texte */
/* Un mot composé court ne se coupe pas en fin de ligne (« appelle-t-on », « kouign-amann ») */
export const entier=t=>C.esc(t).replace(/[^\s-]+(?:-[^\s-]+)+/g,m=>m.length<16?`<i class="mot">${m}</i>`:m);
export const face=(g,text,{tag='',sub='',cls=''}={})=>`<div class="gc pc ${cls}" style='${art(g)}'>${emblem(g)}${tag?`<span class="tag">${tag}</span>`:''}<div class="plate ${size(text)}"><b>${entier(text)}</b>${sub?`<small>${entier(sub)}</small>`:''}</div></div>`;
export const flip=(f,cls='',x='')=>`<div class="flip ${cls}" ${x}><div class="flip-in"><div class="gc back" aria-hidden="true"></div>${f}</div></div>`;
export function turn(e,on=true,delay=0){ if(!e) return; const f=()=>{ e.classList.toggle('on',on); on&&son.retourne(); }; delay&&!calm()?setTimeout(()=>e.isConnected&&f(),delay):f(); }
/* Carte secrète : visible tant qu'on appuie */
export function hold(e,seen){
  if(!e) return; const on=v=>{ if(e.classList.contains('on')===v) return; e.classList.toggle('on',v); e.setAttribute('aria-pressed',v); if(v){ son.secret(); seen&&seen(); if(navigator.vibrate) navigator.vibrate(20); } };
  e.addEventListener('pointerdown',ev=>{ ev.preventDefault(); try{ e.setPointerCapture(ev.pointerId); }catch(x){} on(true); }); ['pointerup','pointercancel','lostpointercapture'].forEach(n=>e.addEventListener(n,()=>on(false)));
  e.addEventListener('keydown',ev=>{ if(ev.key===' '||ev.key==='Enter'){ ev.preventDefault(); on(true); } }); e.addEventListener('keyup',()=>on(false)); e.addEventListener('blur',()=>on(false)); e.addEventListener('contextmenu',ev=>ev.preventDefault());
}
/* Suite automatique, avec bouton pour l'hôte */
export const nextBar=t=>`<div class="xnext"><div class="next"><span>${t}</span><div><s></s></div></div><button class="btn sm dark nextb" id="x-next" hidden>${icon('skip')}Suivant</button></div>`;
export function runNext(at,ms){ const s=$('#x-body .next s'); if(!s||s._at===at) return; s._at=at; const k=Math.max(0,Math.min(1,1-(C.now()-at)/ms)); gsap.fromTo(s,{scaleX:k},{scaleX:0,duration:k*ms/1000,ease:'none'}); const b=$('#x-next'); if(b) b.onclick=()=>C.next(); }
export const verdict=(kind,ic,t)=>`<p class="verdict ${kind}" role="status">${icon(ic)}<span>${t}</span></p>`;
export const plural=(n,s)=>`${n} ${s}${n>1?'s':''}`;
export const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[^a-z0-9]+/g,' ').trim();
