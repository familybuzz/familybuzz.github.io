/* Éventail de cartes de jeu : glisser, flèches, clavier ou appui sur une carte.
   Principe de défilement repris du « Card Fan Carousel » de 21st.dev, redessiné avec les cartes de l'application. */
import {GAMES,IDS} from './liste.js';
import {gameCard,gsap,calm} from './socle.js';
import {icon} from '../icons.js';
import {son} from '../son.js';
const N=IDS.length, wrap=d=>((d+N/2)%N+N)%N-N/2;
export function fan(el,{onchange,can=()=>true}={}){
  el.classList.add('fan'); el.setAttribute('role','radiogroup'); el.setAttribute('aria-label','Choix du jeu');
  el.innerHTML=IDS.map(g=>gameCard(g,'button',`type="button" role="radio" data-game="${g}" aria-label="${GAMES[g].nom}. ${GAMES[g].acc}"`)).join('')+`<button type="button" class="round fl" aria-label="Jeu précédent">${icon('back')}</button><button type="button" class="round fr" aria-label="Jeu suivant">${icon('right')}</button>`;
  const cards=[...el.querySelectorAll('.gc')]; let pos=0, cur=0, tw=null;
  const place=()=>cards.forEach((c,i)=>{ const d=wrap(i-pos), a=Math.abs(d), s=Math.sign(d), k=Math.min(a,1), far=Math.max(0,a-1);
    gsap.set(c,{xPercent:-50+s*(k*54+far*24),yPercent:far*5,rotation:s*(k*9+far*8),scale:1-k*.28-far*.14,opacity:a>2.4?Math.max(0,(2.9-a)*2):1,zIndex:20-Math.round(a*4)}); c.style.visibility=a>2.9?'hidden':''; c.style.filter=`brightness(${1-Math.min(a,1.5)*.22})`; });
  const mark=()=>cards.forEach((c,i)=>{ const on=i===cur; c.setAttribute('aria-checked',on); c.tabIndex=on?0:-1; c.classList.toggle('on',on); });
  const to=(i,fast)=>{ const d=wrap(i-pos), o={p:pos}, end=pos+d; tw&&tw.kill(); cur=((i%N)+N)%N; mark(); if(calm()||fast){ pos=end; return place(); } tw=gsap.to(o,{p:end,duration:.5,ease:'back.out(1.3)',onUpdate(){ pos=o.p; place(); }}); };
  const choose=i=>{ i=((i%N)+N)%N; if(i===cur) return to(i); to(i); son.glisse(); if(navigator.vibrate) navigator.vibrate(10); onchange&&onchange(IDS[i]); };
  let s=null;
  el.addEventListener('pointerdown',e=>{ if(!can()||e.target.closest('.round')) return; tw&&tw.kill(); s={x:e.clientX,p:pos,t:e.timeStamp,m:0,w:el.clientWidth*.42}; });
  addEventListener('pointermove',e=>{ if(!s) return; const d=e.clientX-s.x; if(!s.m&&Math.abs(d)>7){ s.m=1; try{ el.setPointerCapture(e.pointerId); }catch(x){} } if(s.m){ pos=s.p-d/s.w; s.v=(e.clientX-(s.l??e.clientX))||s.v||0; s.l=e.clientX; place(); } });
  const up=()=>{ if(!s) return; const m=s.m, v=s.v||0; s=null; if(!m) return; el._drag=true; setTimeout(()=>el._drag=false,60); choose(Math.round(pos+(Math.abs(v)>3?-Math.sign(v)*.35:0))); };
  addEventListener('pointerup',up); addEventListener('pointercancel',up);
  cards.forEach((c,i)=>{ c.ondragstart=()=>false; c.onclick=()=>{ if(!el._drag&&can()) choose(i); }; });
  el.querySelector('.fl').onclick=()=>can()&&choose(cur-1); el.querySelector('.fr').onclick=()=>can()&&choose(cur+1);
  el.addEventListener('keydown',e=>{ const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key]; if(!d||!can()) return; e.preventDefault(); choose(cur+d); cards[cur].focus({preventScroll:true}); });
  mark(); place();
  return { set(g,fast){ const i=IDS.indexOf(g); if(i>=0&&i!==cur&&!s) to(i,fast); }, get:()=>IDS[cur], intro(){ if(calm()) return; const i=pos; const o={p:i-1.6}; tw&&tw.kill(); tw=gsap.to(o,{p:i,duration:.9,ease:'back.out(1.2)',onUpdate(){ pos=o.p; place(); }}); } };
}
