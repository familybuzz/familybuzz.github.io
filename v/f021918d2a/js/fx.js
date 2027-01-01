/* Effets : transitions d'écran, confettis, vols de cartes, compteurs. */
import {RAYS} from './cardart.js';
import {calm} from './hero.js';
import {son} from './son.js';
import {grains,seme,avance} from './confettis.js';
const g=window.gsap, $=s=>document.querySelector(s);
let cur=null, tl=null;
export const current=()=>cur;
/* Rideau de 6 bandes colorées. L'état logique change tout de suite, l'affichage suit au milieu. */
export function go(id,enter){
  if(cur===id) return false; const first=!cur, avant=cur; cur=id; if(!first) avant==='#screen-lobby'&&/game|hitster|screen-x/.test(id)?son.lance():son.ecran();
  const swap=()=>{ first||finConfetti(); document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active','#'+s.id===id)); scrollTo(0,0); enter&&enter(); };
  if(tl){ tl.kill(); tl=null; }
  const w=$('#wipe'), b=[...w.children];
  if(first||calm()){ w.style.display='none'; swap(); return true; }
  b.forEach((x,i)=>x.style.setProperty('--c',RAYS[i])); w.style.display='flex';
  if(tv){ const T=[]; tl={kill(){ T.forEach(clearTimeout); }}; g.fromTo(b,{yPercent:101},{yPercent:0,duration:.2,ease:'power2.out',stagger:.02});
    T.push(setTimeout(()=>{ swap(); T.push(setTimeout(()=>{ g.fromTo(b,{yPercent:0},{yPercent:-101,duration:.36,ease:'power3.in',stagger:.03}); T.push(setTimeout(()=>{ w.style.display='none'; tl=null; },540)); },50)); },310)); return true; }
  tl=g.timeline({onComplete(){ w.style.display='none'; tl=null; }})
    .fromTo(b,{yPercent:101},{yPercent:0,duration:.26,ease:'power2.out',stagger:.03})
    .call(swap).to(b,{yPercent:-101,duration:.42,ease:'power3.in',stagger:.045},'+=.05');
  return true;
}
export const enter=(sel,o={})=>{ if(calm()) return; const e=typeof sel==='string'?document.querySelectorAll(sel):sel; if(e.length===0) return; g.fromTo(e,{y:34,opacity:0,...o.from},{y:0,opacity:1,rotation:0,scale:1,duration:.5,ease:'back.out(1.5)',stagger:.05,delay:.3,clearProps:'transform,opacity',...o.to}); };
/* Vol d'un élément vers un autre */
export function fly(el,to,done){ const a=el.getBoundingClientRect(), b=to.getBoundingClientRect(); if(calm()||!a.width||!b.width){ done&&done(); return; } const c=el.cloneNode(true); c.removeAttribute('id'); c.classList.add('fly'); Object.assign(c.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'}); document.body.append(c);
  g.to(c,{x:b.left+b.width/2-a.left-a.width/2,y:b.top+b.height/2-a.top-a.height/2,scale:b.width/a.width,rotation:360,duration:.65,ease:'power3.inOut',onComplete(){ c.remove(); done&&done(); }}); }
export function count(el,to,suf=''){ const from=parseInt(el.dataset.v||'0',10)||0; el.dataset.v=to; if(from===to||calm()){ el.textContent=to+suf; return; } const o={v:from}; g.to(o,{v:to,duration:.7,ease:'power2.out',onUpdate(){ el.textContent=Math.round(o.v)+suf; }}); g.fromTo(el,{scale:1.7},{scale:1,duration:.6,ease:'elastic.out(1,.5)'}); }
/* Sur la télé, le rideau et les confettis ne passent pas par le JavaScript de la page : voir fluide.js */
let tv=false, fil=null, pret=false;
export function surTele(oui){ tv=oui; if(!oui||fil||!window.OffscreenCanvas) return;
  try{ const w=fil=new Worker(new URL('confettis.js',import.meta.url),{type:'module'}); w.onerror=()=>{ pret=false; };
    w.onmessage=()=>{ const c=cv().cloneNode(); c.id='fx-tv'; cv().after(c); const t=c.transferControlToOffscreen(); w.postMessage({toile:t},[t]); pret=true; }; }catch(e){} }
/* Confettis */
let raf=0,last=0,garde=0; const cv=()=>$('#fx');
/* Arrêt net : au changement d'écran, quand tout est retombé, ou si l'animation se fige. La toile est vidée et retirée de l'affichage,
   car certains téléphones y laissent sinon des traces de la dernière image. */
export function finConfetti(){ cancelAnimationFrame(raf); clearInterval(garde); raf=garde=0; grains.length=0; const c=cv(); c.width=c.height=0; c.style.display='none'; if(fil&&pret) fil.postMessage({stop:true}); }
export function confetti(n=110,colors=RAYS,y=.35){
  if(calm()||cur==='#screen-home') return; if(tv&&pret) return fil.postMessage({W:innerWidth,H:innerHeight,n:Math.min(n,90),c:[...colors],y});
  const c=cv(),d=tv?1:Math.min(devicePixelRatio||1,2); c.style.display=''; c.width=innerWidth*d; c.height=innerHeight*d; seme(innerWidth,innerHeight,tv?Math.min(n,60):n,colors,y);
  if(!raf){ last=performance.now(); raf=requestAnimationFrame(step); garde=setInterval(()=>performance.now()-last>800&&finConfetti(),400); }
}
function step(n){ const c=cv(),dt=Math.min(.04,(n-last)/1000); last=n; if(avance(c.getContext('2d'),innerWidth,innerHeight,c.width/innerWidth,dt)) raf=requestAnimationFrame(step); else finConfetti(); }
/* Feuilles modales */
let back=null;
export function open(id,focus){ const e=$(id); if(e.classList.contains('show')&&!e._closing) return false; clearTimeout(e._t); e._closing=false; back=back||document.activeElement; e.classList.contains('sheet')&&son.ouvre(); e.classList.add('show'); void e.offsetWidth; e.classList.add('in'); const f=focus?$(focus):e.querySelector('[data-close]'); f&&setTimeout(()=>f.focus({preventScroll:true}),focus?160:60); return true; }
export function close(id){ const e=$(id); if(!e.classList.contains('show')||e._closing) return false; e._closing=true; e.classList.contains('sheet')&&son.ferme(); e.classList.remove('in'); e._t=setTimeout(()=>{ e.classList.remove('show'); e._closing=false; },e.classList.contains('full')||calm()?0:230); if(back&&back.isConnected&&back.offsetParent) back.focus({preventScroll:true}); back=null; return true; }
export const isOpen=id=>$(id).classList.contains('show')&&!$(id)._closing;
/* Clavier : garder le focus dans la fenêtre ouverte */
document.addEventListener('keydown',e=>{ const o=[...document.querySelectorAll('.sheet.show,.full.show')].filter(x=>!x._closing).pop(); if(!o) return; if(e.key==='Escape'){ const c=o.querySelector('[data-close],#btn-board-close'); c&&c.click(); } if(e.key!=='Tab') return; const f=[...o.querySelectorAll('button,input,[tabindex="0"]')].filter(x=>!x.disabled&&x.offsetParent); if(!f.length) return e.preventDefault(); const a=f[0],z=f[f.length-1]; if(!o.contains(document.activeElement)){ a.focus(); e.preventDefault(); } else if(e.shiftKey&&document.activeElement===a){ z.focus(); e.preventDefault(); } else if(!e.shiftKey&&document.activeElement===z){ a.focus(); e.preventDefault(); } });
