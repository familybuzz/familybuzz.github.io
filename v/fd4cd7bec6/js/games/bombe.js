/* LA BOMBE : une catégorie, une bombe qui passe de main en main, une explosion cachée. */
import {C,G,$,GAMES,calm,gsap,list,order,playing,here,gone,draw,step,begin,view,put,chips,strip,clock,face,flip,turn,emblem,nextBar,runNext,verdict,nm,plural,norm,icon,son} from './socle.js';
import {cfg} from './liste.js';
import {nbEq,eqDe,membres,releve,nomEq} from './equipes.js';
import {CATEGORIES} from './mots.js';
import {confetti} from '../fx.js';
export const BOOM=6000;
const CAT=4200, LOCK=700;
export const lives=p=>(G().lives||{})[p]||0;
const alive=()=>order().filter(p=>lives(p)>0&&!gone(p,20000));
/* En équipes, les vies sont communes : combien de camps sont encore en jeu */
const camps=()=>{ const A=alive(); return nbEq(C.room)?new Set(A.map(p=>eqDe(C.room,p))).size:A.length; };
/* En équipes, la bombe passe à l'équipe suivante, et chacun la tient à son tour : der garde le dernier porteur de chaque équipe */
const suite=(p,der)=>{ const n=nbEq(C.room), k=eqDe(C.room,p), vif=q=>lives(q)>0&&here(q)&&order().includes(q); for(let d=1;d<=n;d++){ const e=(k+d)%n, M=membres(C.room,e); if(!M.length) continue; const q=releve(C.room,der['e'+e]||M[M.length-1],vif); if(vif(q)) return q; } return p; };
const memo=(p,der)=>nbEq(C.room)?{...(der||{}),['e'+eqDe(C.room,p)]:p}:null;
const after=(p,der)=>{ if(nbEq(C.room)) return suite(p,der||{}); const o=order(), i=o.indexOf(p); for(let k=1;k<=o.length;k++){ const q=o[(i+k)%o.length]; if(lives(q)>0&&here(q)) return q; } return p; };
const written=()=>cfg(C.room,'voix')==='ecrit';
export const hearts=n=>`<span class="hearts" aria-label="${plural(n,'vie')}">${Array.from({length:Math.max(n,0)},()=>icon('heart')).join('')||icon('x')}</span>`;
function round(m,holder,der){ const up={}, [cat]=draw('bombe',1,CATEGORIES.length,up); step({phase:'x_cat',m,cat,holder,der:memo(holder,der),at:C.now()},up); }
/* Passage de la bombe : une transaction, pour qu'elle n'ait jamais deux porteurs */
const pass=(from,n,w)=>{ const s0=C.room.state, to=after(from,s0.der), der=memo(to,s0.der); return C.roomRef.child('state').transaction(s=>{ if(!s) return s; if(s.phase!=='x_tick'||s.holder!==from||s.n!==n||C.now()>=s.boom) return; const words=list(s.words); if(w){ if(words.some(x=>norm(x.w)===norm(w))) return; words.push({p:from,w}); } return {...s,holder:to,der,n:n+1,got:C.now(),words:words.slice(-40)}; }); };

export const bombe={
  start(){ const ids=C.connected(), n=cfg(C.room,'bombeN'), up={}, [cat]=draw('bombe',1,CATEGORIES.length,up), first=ids[Math.floor(Math.random()*ids.length)];
    begin({lives:Object.fromEntries(ids.map(p=>[p,n])),scores:Object.fromEntries(ids.map(p=>[p,10])),tombes:0},{phase:'x_cat',m:0,cat,holder:first,der:memo(first),at:C.now()},up); },
  referee(st,t){
    if(st.phase==='x_cat'){ if(camps()<2) return this.finish(); if(t-st.at>CAT){ const h=here(st.holder)&&lives(st.holder)?st.holder:after(st.holder,st.der); step({phase:'x_tick',m:st.m,cat:st.cat,holder:h,der:memo(h,st.der),n:0,got:t,from:t,boom:t+15000+Math.floor(Math.random()*30000)}); } }
    else if(st.phase==='x_tick'){
      if(t>st.boom+350){
        const p=st.holder, n=lives(p)-1, J=nbEq(C.room)?membres(C.room,eqDe(C.room,p),order()):[p], up=Object.fromEntries(J.map(q=>['g/lives/'+q,n])); if(!n){ J.forEach(q=>up['g/scores/'+q]=((G().tombes||0)+1)*10); up['g/tombes']=(G().tombes||0)+1; }
        step({phase:'x_boom',m:st.m,cat:st.cat,holder:p,der:st.der||null,at:t,n,words:st.words||null},up);
      } else if(gone(st.holder,4000)&&after(st.holder,st.der)!==st.holder) pass(st.holder,st.n,'');
    }
    else if(st.phase==='x_boom'&&t-st.at>BOOM) this.next(st);
  },
  finish(){ const a=alive(), up={}; a.forEach(p=>up['g/scores/'+p]=((G().tombes||0)+1)*10); C.end(up); },
  next(st){ if(st.phase!=='x_boom') return; if(camps()<2) return this.finish(); const p=st.holder; round(st.m+1,nbEq(C.room)&&lives(p)>0?releve(C.room,p,q=>here(q)&&order().includes(q)):lives(p)>0&&here(p)?p:after(p,st.der),st.der); },
  render(st){
    const w=written(), inn=playing(), cat=CATEGORIES[st.cat], me=lives(C.me);
    chips(`${icon('cards')}Bombe <b>${st.m+1}</b>`,inn?hearts(me):icon('eye'));
    const bar=()=>strip(p=>({hot:st.phase!=='x_cat'&&p===st.holder,out:lives(p)<=0,sc:hearts(lives(p))}));
    if(st.phase==='x_cat'){
      view('cat:'+st.m,`<h2 class="h center">Catégorie</h2>${flip(face('bombe',cat),'big')}`,b=>{ son.carte(); turn(b.querySelector('.flip'),true,700); });
      C.say('#x-state','hand',st.holder===C.me?'Tu commences. Prépare un mot !':`${C.esc(C.pseudoOf(st.holder))} commence`); bar(); return;
    }
    if(st.phase==='x_tick'){
      const mine=st.holder===C.me, words=list(st.words);
      view('tick:'+st.m,`<div class="catline">${C.esc(cat)}</div><div class="bomb"><i class="halo"></i>${emblem('bombe')}<div class="holder"></div></div><p class="wl"></p><div class="xact"></div>`,b=>{ fuse(st.m); });
      put('.holder',`${C.avatar(st.holder)}<b>${mine?'Tu as la bombe !':C.esc(C.pseudoOf(st.holder))}</b>`);
      put('.wl',words.slice(-6).map((x,i,a)=>`<span class="${i===a.length-1?'new':''}">${C.esc(x.w)}</span>`).join(''));
      const e=$('#x-body .xact'), k=[mine,w,mine&&st.n].join(); if(e._k!==k){ const first=e._k==null; e._k=k; $('#x-body .bomb').classList.toggle('chez',mine);
        if(!first&&!mine) son.passe(); if(!first&&!calm()) gsap.fromTo('#x-body .bomb .gc-em',{x:mine?-160:0,y:-70,rotation:-60,scale:.6},{x:0,y:0,rotation:0,scale:1,duration:.45,ease:'back.out(1.8)'});
        e.innerHTML=!mine?`<p class="hint center">${inn&&me>0?'Prépare ton mot, ça va être à toi.':inn?`${nbEq(C.room)?'Ton équipe est éliminée':'Tu es éliminé'}. Regarde les autres trembler !`:'Tu regardes cette partie.'}</p>`:w?`<form class="ans-line"><input aria-label="Ton mot" placeholder="Ton mot" maxlength="24" autocomplete="off" enterkeyhint="send"><button class="mic send" aria-label="Passer la bombe">${icon('send')}</button></form>`:`<button class="btn yellow huge" aria-disabled="true">${icon('hand')}Passer la bombe</button>`;
        if(mine){ son.tour(); if(navigator.vibrate) navigator.vibrate([60,40,60]);
          if(w){ const f=e.querySelector('form'), i=f.querySelector('input'); setTimeout(()=>i.isConnected&&i.focus({preventScroll:true}),60); f.onsubmit=ev=>{ ev.preventDefault(); const v=i.value.trim(); if(norm(v).length<2) return C.toast('Écris un mot'); if(list(C.room.state.words).some(x=>norm(x.w)===norm(v))){ i.select(); son.rate(); return C.toast('Déjà dit, trouve autre chose !'); } pass(C.me,C.room.state.n,v); }; }
          else { const b=e.querySelector('button'); setTimeout(()=>b.removeAttribute('aria-disabled'),LOCK); b.onclick=()=>{ if(b.getAttribute('aria-disabled')) return; b.setAttribute('aria-disabled','true'); pass(C.me,C.room.state.n,''); }; } } }
      C.say('#x-state','',''); bar(); return;
    }
    if(st.phase==='x_boom'){
      const p=st.holder, mine=p===C.me, n=st.n;
      if(view('boom:'+st.m,`<h2 class="boum" aria-hidden="true">BOUM !</h2>${verdict('bad','timer',nbEq(C.room)?`${mine?'Explosé chez toi':'Explosé chez '+C.esc(C.pseudoOf(p))}.<br>${C.esc(nomEq(C.room,eqDe(C.room,p)))} : ${n?'une vie de moins':'équipe éliminée'}`:mine?(n?'La bombe a explosé chez toi':'Tu es éliminé'):`${C.esc(C.pseudoOf(p))} ${n?'perd une vie':'est éliminé'}`)}<div class="lost">${C.avatar(p)}${hearts(n)}</div><p class="wl">${list(st.words).slice(-12).map(x=>`<span>${C.esc(x.w)}</span>`).join('')}</p>${nextBar(camps()<2?'Classement final':'Nouvelle catégorie')}`,b=>{ son.boum(); confetti(90,['#FF7A1A','#FFC91F','#FF5A5A','#FFF4DF']); if(mine&&navigator.vibrate) navigator.vibrate([200,60,300]); if(!calm()){ gsap.fromTo('.boum',{scale:.1,rotation:-30},{scale:1,rotation:-6,duration:.6,ease:'elastic.out(1,.45)'}); gsap.fromTo('#screen-x',{x:-14},{x:0,duration:.7,ease:'elastic.out(1,.2)',clearProps:'transform'}); } })) runNext(st.at,BOOM);
      C.say('#x-state','',''); bar();
    }
  }
};
/* Tic-tac : le rythme accélère à l'approche de l'explosion, sans jamais afficher de temps */
export function fuse(m,halo='#x-body .halo'){ let k=0; const go=()=>{ const s=C.room&&C.room.state; if(!s||s.phase!=='x_tick'||s.m!==m) return; const left=(s.boom-C.now())/1000; if(left<0) return; son.meche(k++,Math.max(0,1-left/12)); const b=$(halo); if(b&&!calm()) gsap.fromTo(b,{scale:.8,opacity:.9},{scale:1.5,opacity:0,duration:.35,ease:'power2.out'}); setTimeout(go,Math.max(150,Math.min(950,left*32+140))); }; go(); }
