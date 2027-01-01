/* LE QUIZ : même thème pour tous, une question par niveau.
   Trois façons de répondre, fixées par manche (r.f) : qcm, ecrit, dcc (duo, carré, cash). */
import {C,G,$,GAMES,calm,gsap,list,order,playing,here,shuffle,draw,step,begin,addScores,view,put,chips,myScore,strip,clock,face,turn,nextBar,runNext,verdict,nm,icon,son} from './socle.js';
import {cfg} from './liste.js';
import {THEMES,LEVELS,themeName,questions} from './quiz-data.js';
import {juste} from './saisie.js';
import {confetti} from '../fx.js';
/* Avant les réponses : défilé des thèmes, arrêt sur le bon, retournement, lecture de la question */
export const INTRO=5400, ARRET=3300, TOURNE=2300;
const MONTRE=450;
export const TIME={qcm:20000,ecrit:30000,dcc:40000};
const SHOW=11000, JUGE=8000, COL=['var(--pink)','var(--yellow)','var(--cyan)','var(--green)'];
const PTS={duo:5,carre:10,cash:20}, NOM={duo:'Duo',carre:'Carré',cash:'Cash'};
export const LOOK={nature:['n90','#2FDB77'],histoire:['retro','#FF7A1A'],geo:['tvgen','#22C8F5'],sciences:['electro','#9A72FF'],culture:['hits2010','#FF3D7F'],vie:['recents','#FFC91F']};
export const levelOf=pid=>((C.room||{}).levels||{})[pid]||'g';
export const lv=pid=>(G().lv||{})[pid]||'g';
export const quest=(r,pid)=>questions(r.t,lv(pid))[r[lv(pid)]];
export const round=st=>list(G().rounds)[st.round];
export const form=r=>r.f||'qcm';
export const sent=(n,pid)=>((G().ans||{})['r'+n]||{})[pid];
const pick=(n,pid)=>((G().pick||{})['r'+n]||{})[pid];
const accepted=(n,pid)=>!!((G().juste||{})['r'+n]||{})[pid];
const good=(r,pid,a)=>!!a&&(a.w!=null?juste(a.w,quest(r,pid)):list(r.o)[a.i]===0);
const points=(r,st,a)=>form(r)==='dcc'?PTS[a.f]||0:10+Math.round(5*(1-Math.max(0,Math.min(1,(a.at-st.at)/TIME[form(r)]))));
/* Une réponse écrite refusée laisse à l'hôte le temps de la relire */
export const showFor=(r,n)=>SHOW+(order().some(p=>{ const a=sent(n,p); return a&&a.w!=null&&!good(r,p,a); })?JUGE:0);
export const fond=t=>`background-image:url("assets/cards/${LOOK[t][0]}_0.webp")`;
export const image=t=>`<img class="gc-em" src="assets/emblems/t_${t}.webp" alt="" width="440" height="440" draggable="false">`;
/* Face « question » ou « réponse », aux couleurs du thème */
const carte=(t,text,o)=>face('quiz',text,{...o,cls:'q'}).replace(/style='[^']*'/,`style='${fond(t)}'`).replace(/<img[^>]*>/,image(t));

export const quiz={
  start(){
    const n=cfg(C.room,'quizN'), m=cfg(C.room,'quizM'), up={}, rounds=[]; let bag=[];
    const F=m==='mix'?shuffle(Array.from({length:n},(_,i)=>i%2?'qcm':'ecrit')):Array(n).fill(m);
    for(let i=0;i<n;i++){ if(!bag.length){ bag=shuffle(THEMES); const l=rounds[i-1]; if(l&&bag[5]===l.t) bag.reverse(); } rounds.push({t:bag.pop(),f:F[i],o:shuffle([0,1,2,3]),d:1+Math.floor(Math.random()*3)}); }
    // les questions à écrire d'abord : toutes ne s'y prêtent pas
    for(const t of THEMES) for(const [l] of LEVELS){ const Q=questions(t,l), R=rounds.filter(r=>r.t===t), e=R.filter(r=>r.f!=='qcm'), q=R.filter(r=>r.f==='qcm'); let a=[]; if(e.length){ a=draw(`quiz-${t}-${l}`,e.length,Q.length,up,i=>Q[i].ecrit); e.forEach((r,i)=>r[l]=a[i]); } if(q.length){ const b=draw(`quiz-${t}-${l}`,q.length,Q.length,up,undefined,a); q.forEach((r,i)=>r[l]=b[i]); } }
    const levels={}; C.connected().forEach(p=>levels[p]=levelOf(p));
    begin({rounds,lv:levels},{phase:'x_q',round:0,at:C.now()+INTRO+600},up);
  },
  referee(st,t){
    const r=round(st);
    if(st.phase==='x_q'){
      const on=order().filter(here), n=st.round;
      if(t>st.at+TIME[form(r)]+1100||(t>st.at&&on.length&&on.every(p=>sent(n,p)))){
        const gain={}; order().forEach(p=>{ const a=sent(n,p); if(good(r,p,a)) gain[p]=points(r,st,a); });
        step({phase:'x_r',round:n,at:t,q:st.at,gain},addScores(gain));
      }
    } else if(st.phase==='x_r'&&t-st.at>showFor(r,st.round)) this.next(st);
  },
  next(st){ if(st.phase!=='x_r') return; st.round+1<list(G().rounds).length?step({phase:'x_q',round:st.round+1,at:C.now()+INTRO}):C.end(); },
  render(st){ const r=round(st), n=list(G().rounds).length; chips(`${icon('question')}<b>${st.round+1}</b>/${n}`,myScore()); st.phase==='x_q'?ask(st,r):result(st,r,n); }
};

/* ── Question ── */
function ask(st,r){
  const n=st.round, f=form(r), T=TIME[f], inn=playing(), q=quest(r,C.me), mine=sent(n,C.me);
  view('q:'+n,`<div class="flip qcard" style="--tc:${LOOK[r.t][1]}"><i class="onde"></i><div class="flip-in"><div class="gc th">${THEMES.map(t=>`<div class="thl" data-t="${t}" style='${fond(t)}'>${image(t)}<b>${themeName(t)}</b></div>`).join('')}</div>${carte(r.t,q.q,{tag:themeName(r.t)})}</div></div><div class="zone attend"></div>`,b=>{
    const z=b.querySelector('.zone'), card=b.querySelector('.flip'), wait=st.at-C.now(), live=()=>z.isConnected, at=(ms,fn)=>setTimeout(()=>live()&&fn(),Math.max(0,ms));
    intro(card,r.t,wait,b,live);
    at(wait-TOURNE,()=>{ turn(card); });
    at(wait-MONTRE,()=>{ z.classList.remove('attend'); if(!calm()&&wait>0) gsap.fromTo(z.querySelectorAll('.pop'),{y:40,opacity:0,scale:.9},{y:0,opacity:1,scale:1,duration:.4,stagger:.07,ease:'back.out(1.8)',clearProps:'transform,opacity'}); });
    at(wait,()=>{ z._open=true; zone(z,r,st); });
  },false);
  const z=$('#x-body .zone'); if(z) zone(z,r,st);
  clock(st.at+T,T,{done(){ const i=$('#x-body .zone input'); if(i&&i.value.trim()&&!sent(n,C.me)) answer(st,r,{w:i.value.trim()}); document.querySelectorAll('#x-body .zone button,#x-body .zone input').forEach(x=>x.disabled=true); }});
  const k=order().filter(p=>sent(n,p)).length, seen=C.now()>=st.at-ARRET;
  !inn?C.say('#x-state','eye','Tu regardes cette partie'):mine?C.say('#x-state','check',k<order().length?'Réponse envoyée, on attend les autres':'Tout le monde a répondu'):k?C.say('#x-state','cards',`${k} sur ${order().length} ont répondu`):C.say('#x-state',seen?'cards':'',seen?`Thème : ${themeName(r.t)}`:'');
  strip(p=>({st:sent(n,p)?'check':''}));
}
/* Défilé des thèmes, qui ralentit et s'arrête sur le bon */
function intro(card,t,wait,b,live){
  const L=k=>card.querySelector(`.thl[data-t="${k}"]`), fin=()=>{ card.classList.add('fixe'); C.say('#x-state','cards',`Thème : ${themeName(t)}`); };
  if(calm()||wait<ARRET+900){ L(t).style.zIndex=99; return wait>0&&fin(); }
  // au centre de l'écran d'abord. L'écran peut encore être caché par la transition de page : on attend qu'il ait une taille
  gsap.set(card,{opacity:0});
  const place=()=>{ if(!live()) return; const box=$('#x-body').getBoundingClientRect(), c=card.getBoundingClientRect(); if(!c.height){ if(st0()>TOURNE+700) setTimeout(place,60); else gsap.set(card,{clearProps:'all'}); return; }
    const hh=card.offsetHeight, h=Math.min(innerHeight-90,box.bottom)-box.top, x=box.left+box.width/2-c.left-c.width/2, y=Math.max(hh*.06+6,h/2-hh/2);
    gsap.fromTo(card,{x,y:y-60,scale:.5,rotation:-14,opacity:0},{x,y,scale:1.12,rotation:0,opacity:1,duration:.5,ease:'back.out(1.6)'}); };
  const fini=Date.now()+wait, st0=()=>fini-Date.now(); place();
  const D=[90,90,95,100,110,125,150,190,250,340], a=THEMES.indexOf(t); let i=0, zi=1; L(THEMES[(a+THEMES.length*2-D.length)%THEMES.length]).style.zIndex=zi;
  const go=()=>{ if(!live()) return; const e=L(THEMES[(a+THEMES.length*2-D.length+i+1)%THEMES.length]); e.style.zIndex=++zi; gsap.fromTo(e,{yPercent:-101},{yPercent:0,duration:Math.min(.2,D[i]/1000),ease:'power2.out'}); son.cran(i); i++; if(i<D.length) setTimeout(go,D[i]); else setTimeout(stop,200); };
  const stop=()=>{ if(!live()) return; fin(); son.revele(); if(navigator.vibrate) navigator.vibrate(40); gsap.fromTo(card,{scale:1.34},{scale:1.12,duration:.7,ease:'elastic.out(1.1,.4)'}); gsap.fromTo(L(t).querySelector('img'),{rotation:-16,scale:.7},{rotation:0,scale:1,duration:.8,ease:'elastic.out(1,.4)'}); gsap.fromTo(card.querySelector('.onde'),{scale:.7,opacity:.9},{scale:1.9,opacity:0,duration:.8,ease:'power2.out'}); confetti(36,[LOOK[t][1],'#FFF4DF']); };
  setTimeout(go,Math.max(0,wait-ARRET-1950));
  setTimeout(()=>live()&&gsap.to(card,{x:0,y:0,scale:1,duration:.7,ease:'power3.inOut',opacity:1,clearProps:'transform,opacity'}),Math.max(0,wait-TOURNE));
}
const answer=(st,r,a)=>{ const s=C.room&&C.room.state; if(!s||s.phase!=='x_q'||s.round!==st.round||sent(st.round,C.me)) return; const f=form(r)==='dcc'?{f:a.w!=null?'cash':pick(st.round,C.me)||'carre'}:{}; if(navigator.vibrate) navigator.vibrate(30); son.pose(); C.roomRef.child(`g/ans/r${st.round}/${C.me}`).set({...a,...f,at:Math.min(C.now(),st.at+TIME[form(r)])}); };
/* Zone de réponse : reconstruite seulement quand la façon de répondre change */
function zone(z,r,st){
  const n=st.round, f=form(r), mine=sent(n,C.me), inn=playing(), p=f==='dcc'?mine?mine.f:pick(n,C.me):null, q=quest(r,C.me);
  const how=f==='dcc'?(p?p==='cash'?'ecrit':p:'choix'):f, k=[how,!!mine].join(), first=z._k==null;
  if(z._k!==k){ const change=!first&&z._how!==how; z._k=k; z._how=how;
    const head=p?`<p class="aide pop" style="--c:${{duo:'var(--cyan)',carre:'var(--yellow)',cash:'var(--pink)'}[p]}"><b>${NOM[p]}</b>${PTS[p]} points</p>`:'';
    if(how==='choix') z.innerHTML=inn?`<div class="choix">${[['duo','cyan','2 réponses','users'],['carre','yellow','4 réponses','cards'],['cash','pink','Écris-la','pencil']].map(([v,c,t,i])=>`<button class="pk pop" data-f="${v}" style="--c:var(--${c})">${icon(i)}<b>${NOM[v]}</b><small>${t}</small><span>${PTS[v]} pts</span></button>`).join('')}</div>`:'';
    else if(how==='ecrit') z.innerHTML=head+(mine?`<p class="ecrit pop">${icon('pencil')}<span>${C.esc(mine.w)}</span></p>`:inn?`<form class="ans-line pop"><input aria-label="Ta réponse" placeholder="Écris ta réponse" maxlength="40" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button class="mic send" aria-label="Envoyer la réponse">${icon('send')}</button></form><p class="hint center pop">Les petites fautes sont acceptées.</p>`:'');
    else z.innerHTML=head+`<div class="answers">${list(r.o).map((x,i)=>how==='duo'&&x&&x!==(r.d||1)?'':`<button class="btn ans pop" data-i="${i}" style="--c:${COL[i]}"><span class="abc"></span><span>${C.esc(q.r[x])}</span></button>`).join('')}</div>`;
    z.querySelectorAll('.abc').forEach((e,i)=>e.textContent='ABCD'[i]);
    z.querySelectorAll('.pk').forEach(e=>e.onclick=()=>{ if(!z._open||pick(n,C.me)) return; z.querySelectorAll('.pk').forEach(x=>x.disabled=true); son.tour(); if(navigator.vibrate) navigator.vibrate(30); C.roomRef.child(`g/pick/r${n}/${C.me}`).set(e.dataset.f); });
    z.querySelectorAll('.ans').forEach(e=>e.onclick=()=>{ if(!z._open||e.disabled) return; z.querySelectorAll('.ans').forEach(y=>{ y.disabled=true; y.classList.toggle('sel',y===e); }); answer(st,r,{i:+e.dataset.i}); });
    const fo=z.querySelector('form'); if(fo) fo.onsubmit=ev=>{ ev.preventDefault(); const v=fo.querySelector('input').value.trim(); if(!z._open) return; if(!v) return C.toast('Écris une réponse'); answer(st,r,{w:v}); };
    if(change&&!calm()) gsap.fromTo(z.querySelectorAll('.pop'),{y:24,opacity:0,scale:.92},{y:0,opacity:1,scale:1,duration:.35,stagger:.05,ease:'back.out(1.8)',clearProps:'transform,opacity'});
    z._on=null;
  }
  const on=!!z._open&&inn&&!mine&&C.now()<st.at+TIME[f]; if(z._on!==on){ z._on=on; z.querySelectorAll('button,input').forEach(x=>x.disabled=!on); const i=z.querySelector('input'); if(on&&i) i.focus({preventScroll:true}); }
  if(mine&&mine.i!=null) z.querySelectorAll('.ans').forEach(x=>x.classList.toggle('sel',+x.dataset.i===mine.i));
}

/* ── Révélation ── */
function result(st,r,n){
  const k=st.round, gain=st.gain||{}, me=gain[C.me], inn=playing(), mine=sent(k,C.me), q=quest(r,C.me), ms=showFor(r,k);
  if(view(`r:${k}:${me?1:0}`,`${!inn?verdict('none','eye','Résultats'):me?verdict('good','check',`${accepted(k,C.me)?'Accepté':'Bravo'} ! +${me}`):verdict(mine?'bad':'none',mine?'x':'timer',mine?'Raté':'Trop tard')}
    <div class="flip qcard"><div class="flip-in"><div class="gc back" aria-hidden="true"></div>${carte(r.t,q.r[0],{tag:'Bonne réponse',sub:q.x})}</div></div><div class="panel res"></div>${nextBar(k+1<n?'Question suivante':'Classement final')}`,b=>{ turn(b.querySelector('.flip'),true,250); if(me){ son.bon(); setTimeout(()=>confetti(70,[LOOK[r.t][1],'#FFC91F','#FFF4DF']),400); } else if(inn) son.rate(); })) runNext(st.at,ms);
  clock(null); C.say('#x-state','','');
  put('.res',order().slice().sort((x,y)=>(gain[y]||0)-(gain[x]||0)).map(p=>{
    const other=lv(p)!==lv(C.me)||!inn, pq=quest(r,p), an=sent(k,p), ecrit=an&&an.w!=null, refus=ecrit&&!good(r,p,an), ok=accepted(k,p);
    const dit=!an?'Pas de réponse':ecrit?`« ${C.esc(an.w)} »`:C.esc(pq.r[list(r.o)[an.i]]), aide=an&&an.f?`<em>${NOM[an.f]}</em>`:'';
    return `<div class="rr${gain[p]?' ok':''}">${C.avatar(p)}<div><b>${nm(p)}${aide}</b><small>${other?`${C.esc(pq.q)} <u>${C.esc(pq.r[0])}</u>${an&&!gain[p]||ecrit?`<br>${dit}`:''}`:dit}</small>${refus&&C.isHost?`<button class="btn sm ${ok?'dark':'green'} jg" data-p="${p}">${icon(ok?'x':'check')}${ok?'Annuler':'Compter juste'}</button>`:refus&&ok&&p!==C.me?'<small>Accepté par l\'hôte</small>':''}</div><span class="gn">${gain[p]?'+'+gain[p]:icon('x')}</span></div>`; }).join(''));
  const res=$('#x-body .res'); if(res) res.onclick=e=>{ const b=e.target.closest('.jg'); if(b) judge(st,r,b.dataset.p); };
  strip();
}
/* L'hôte compte juste une réponse écrite refusée, ou annule */
function judge(st,r,p){
  const s=C.room.state, k=st.round; if(!C.isHost||s.phase!=='x_r'||s.round!==k) return; const a=sent(k,p), on=accepted(k,p), g=(s.gain||{})[p]||0, sc=(G().scores||{})[p]||0; if(!a||on!==!!g) return;
  const v=on?0:points(r,{at:s.q||s.at},a); C.roomRef.update({[`g/juste/r${k}/${p}`]:on?null:true,[`g/scores/${p}`]:sc+(on?-g:v),[`state/gain/${p}`]:on?null:v});
}
