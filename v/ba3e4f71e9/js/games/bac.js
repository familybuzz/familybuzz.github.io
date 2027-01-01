/* LE BAC : une lettre, cinq catégories, une correction faite par les joueurs. */
import {C,G,$,GAMES,calm,gsap,list,order,playing,here,shuffle,draw,step,begin,addScores,view,put,act,chips,myScore,strip,clock,face,flip,turn,nextBar,runNext,verdict,nm,norm,icon,son} from './socle.js';
import {cfg,categories} from './liste.js';
import {LETTRES,BAC} from './mots.js';
import {confetti} from '../fx.js';
import {catCourt,catUrl,podUrl} from '../visuels.js';
export const WRITE=90000, STOP=10000, CHECK=40000, SUM=11000;
const LET=4200;
export const words=(m,p)=>(((G().ans||{})['m'+m]||{})[p])||{};
/* Un article devant le mot est accepté : « le lion » vaut pour L et « une orange » pour O */
export function starts(w,l){ const a=norm(w), L=l.toLowerCase(); return !!a&&(a[0]===L||a.replace(/^(les|le|la|l|un|une|des|du|de|d|the)\s+/,'')[0]===L); }
const key=w=>norm(w).replace(/^(les|le|la|l|un|une|des|du|de|d|the)\s+/,'').replace(/\s/g,'').replace(/s$/,'');
const refused=(m,c,p)=>{ const v=Object.keys((((G().no||{})[`m${m}c${c}`])||{})[p]||{}).filter(x=>x!==p), others=order().filter(x=>x!==p&&here(x)).length; return v.length>=Math.floor(others/2)+1; };
/* État d'une réponse : vide, lettre, refus, ou points */
export function mark(m,c,p,l){ const w=words(m,p)['c'+c]; if(!norm(w)) return {k:'vide',n:0}; if(!starts(w,l)) return {k:'lettre',n:0}; if(refused(m,c,p)) return {k:'refus',n:0}; const same=order().some(q=>q!==p&&key(words(m,q)['c'+c])===key(w)&&!refused(m,c,q)); return {k:same?'meme':'seul',n:same?5:10}; }
function pickCats(up){ const sel=categories((C.room.config||{}).bacC); return (cfg(C.room,'bacM')==='choix'&&sel.length===5?sel:draw('bac',5,BAC.length,up)); }
function letters(n){ const used=list((C.room.used||{}).lettres), free=[...LETTRES].filter(l=>!used.includes(l)), pool=free.length>=n?free:[...LETTRES]; return shuffle(pool).slice(0,n); }

const NOMBRE=['Zéro','Un','Deux','Trois','Quatre','Cinq'];
/* Début d'article en cours de frappe (« le », « une »…) : trop tôt pour dire que la lettre est fausse */
const debut=w=>/^(l|le|les|la|u|un|une|d|de|des|du|t|th|the)$/.test(norm(w));
/* Écran d'écriture : un tas de cinq cartes, une seule au premier plan, et leurs miniatures. Chaque carte garde son propre champ */
function ecrire(l,cats,my){
  return `<h2 class="h big center bfin" hidden>Cinq mots en ${l} !</h2><p class="alerte" role="status" hidden></p>
<form class="tas"><i class="ct d2"></i><i class="ct d1"></i>${cats.map((c,i)=>`<div class="ct bf" data-i="${i}" hidden><div class="in"><p class="n" aria-live="polite"></p><label for="b${i}">${BAC[c]}</label><img class="em" src="${catUrl(c)}" alt="" width="300" height="300" draggable="false"><div class="lig"><span class="L" aria-hidden="true">${l}</span><input id="b${i}" data-c="${i}" maxlength="28" autocomplete="off" autocapitalize="sentences" enterkeyhint="next" value="${C.esc(my['c'+i]||'')}"><button type="button" class="go" aria-label="Carte suivante">${icon('skip')}</button></div></div></div>`).join('')}</form>
<div class="mn">${cats.map((c,i)=>`<button type="button" data-i="${i}"><img src="${catUrl(c)}" alt="" width="300" height="300" draggable="false"><span></span><i>${icon('check')}</i></button>`).join('')}</div>
<button type="button" class="stp" id="x-stop" disabled><img class="on" src="${podUrl('stop')}" alt="" width="384" height="384" draggable="false"><img class="off" src="${podUrl('stop_off')}" alt="" width="384" height="384" draggable="false"><span></span></button>`;
}

export const bac={
  start(){ const n=cfg(C.room,'bacN'), up={}, L=letters(n), cats=[]; for(let i=0;i<n;i++){ const u={}; cats.push(pickCats(u)); if(u['used/bac']){ up['used/bac']=u['used/bac']; C.room.used={...(C.room.used||{}),bac:u['used/bac']}; } } up['used/lettres']=[...list((C.room.used||{}).lettres),...L].slice(-LETTRES.length+n);
    begin({L,cats:Object.fromEntries(cats.map((c,i)=>['m'+i,c]))},{phase:'x_letter',m:0,at:C.now()},up); },
  referee(st,t){
    const m=st.m, on=order().filter(here);
    if(st.phase==='x_letter'){ if(t-st.at>LET) step({phase:'x_write',m,at:t,end:t+WRITE}); }
    else if(st.phase==='x_write'){ const d=(G().done||{})['m'+m]||{}; if(t>st.end+1100||(on.length&&on.every(p=>d[p]))) step({phase:'x_check',m,c:0,at:t}); }
    else if(st.phase==='x_check'){ const o=(G().ok||{})[`m${m}c${st.c}`]||{}; if(t-st.at>CHECK||(on.length&&on.every(p=>o[p]))) this.next(st); }
    else if(st.phase==='x_sum'&&t-st.at>SUM) this.next(st);
  },
  next(st){
    const m=st.m, t=C.now();
    if(st.phase==='x_check'){ if(st.c<4) return step({phase:'x_check',m,c:st.c+1,at:t}); const gain={}, l=list(G().L)[m]; order().forEach(p=>{ gain[p]=[0,1,2,3,4].reduce((s,c)=>s+mark(m,c,p,l).n,0); }); step({phase:'x_sum',m,at:t,gain},addScores(gain)); }
    else if(st.phase==='x_sum'){ if(m+1<list(G().L).length) step({phase:'x_letter',m:m+1,at:t}); else C.end(); }
  },
  render(st){
    const m=st.m, L=list(G().L), l=L[m], cats=list((G().cats||{})['m'+m]), inn=playing();
    chips(`${icon('cards')}Manche <b>${m+1}</b>/${L.length}`,myScore());
    if(st.phase==='x_letter'){ view('letter:'+m,`<h2 class="h center">La lettre est…</h2>${flip(face('bac',l,{cls:'letter'}),'big')}`,b=>{ son.carte(); turn(b.querySelector('.flip'),true,900); setTimeout(()=>son.tour(),950); }); C.say('#x-state','cards',cats.map(c=>BAC[c]).join(', ')); strip(); return; }
    if(st.phase==='x_write'){
      const d=(G().done||{})['m'+m]||{}, my=words(m,C.me);
      view('write:'+m,inn?ecrire(l,cats,my):`<p class="wait">${icon('eye')}Les joueurs écrivent</p>`,b=>{
        const I=[...b.querySelectorAll('input')], F=[...b.querySelectorAll('.bf')], M=[...b.querySelectorAll('.mn button')], btn=$('#x-stop'), T={}; if(!btn) return; let cur=-1;
        const path=`g/ans/m${m}/${C.me}`, live=()=>{ const s=C.room&&C.room.state; return s&&s.phase==='x_write'&&s.m===m; };
        const save=i=>{ clearTimeout(T[i]); delete T[i]; if(live()) C.roomRef.child(path+'/c'+i).set(I[i].value.trim()); };
        const bon=i=>starts(I[i].value,l), reste=()=>I.filter((x,i)=>!bon(i)).length;
        const chk=()=>{ I.forEach((x,i)=>{ const v=x.value.trim(), g=bon(i), ko=!!norm(v)&&!g&&!debut(v), n=[...v].length;
            F[i].classList.toggle('ok',g); F[i].classList.toggle('ko',ko); x.setAttribute('aria-invalid',ko); x.classList.toggle('m1',n>9); x.classList.toggle('m2',n>14); put(F[i].querySelector('.n'),ko?`Il faut un mot en ${l}`:`Carte ${i+1} sur 5`);
            if(g&&!M[i].classList.contains('ok')&&!calm()) gsap.fromTo(M[i],{scale:.86},{scale:1,duration:.5,ease:'back.out(3)',clearProps:'transform'});
            M[i].className=(g?'ok':ko?'ko':'')+(i===cur?' cur':''); put(M[i].querySelector('span'),C.esc(v||catCourt(cats[i]))); M[i].setAttribute('aria-label',`Carte ${i+1}, ${BAC[cats[i]]} : ${v||'vide'}`); });
          const k=reste(); F.forEach(f=>{ const g=f.querySelector('.go'); put(g,icon(k?'skip':'check')); g.setAttribute('aria-label',k?'Carte suivante':'J’ai fini'); }); b._stop&&b._stop(); };
        /* Montre la carte i ; -1 : tout est écrit, place au buzzer. Le champ est visible avant de recevoir le focus : le clavier reste ouvert */
        const show=(i,focus=true)=>{ if(i===cur) return i>=0&&focus&&I[i].focus({preventScroll:true}); const old=F[cur], dir=i<cur?-1:1; cur=i; b.classList.toggle('fini',i<0); b.querySelector('.bfin').hidden=i>=0; b.querySelector('.tas').hidden=i<0;
          F.forEach(f=>{ gsap.killTweensOf(f); gsap.set(f,{clearProps:'all'}); f.hidden=f!==F[i]&&f!==old; f.classList.toggle('part',f===old); });
          if(i<0){ document.activeElement&&document.activeElement.blur(); son.bon(); if(!calm()) gsap.fromTo(btn,{scale:.6},{scale:1,duration:.7,ease:'elastic.out(1,.5)',clearProps:'transform'}); }
          else { if(focus) I[i].focus({preventScroll:true}); if(old){ son.carte(); const fin=()=>{ if(F[cur]!==old) old.hidden=true; old.classList.remove('part'); gsap.set(old,{clearProps:'all'}); };
              if(calm()) fin(); else { gsap.to(old,{xPercent:-115*dir,rotation:-14*dir,duration:.32,ease:'power2.in',onComplete:fin}); gsap.fromTo(F[i],{scale:.93,rotation:3*dir,y:8},{scale:1,rotation:0,y:0,duration:.4,delay:.08,ease:'back.out(1.8)',clearProps:'transform'}); } } }
          chk(); };
        const suite=()=>{ if(!reste()) return show(-1); for(let k=1;k<=5;k++){ const j=(cur+k)%5; if(!bon(j)) return show(j); } };
        const garde=e=>e.preventDefault();      // toucher un bouton ne ferme pas le clavier
        I.forEach((x,i)=>{ x.oninput=()=>{ chk(); clearTimeout(T[i]); T[i]=setTimeout(()=>save(i),350); }; x.onblur=()=>T[i]&&save(i); x.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); suite(); } }; const g=F[i].querySelector('.go'); g.onmousedown=garde; g.onclick=suite; });
        M.forEach((x,i)=>{ x.onmousedown=garde; x.onclick=()=>show(i); });
        b._stop=()=>{ const s=C.room&&C.room.state||{}, k=reste(), fait=!!btn._sent; btn.disabled=fait||k>0; put(btn.querySelector('span'),fait?`${icon('check')}C'est envoyé`:k?`Encore ${k} mot${k>1?'s':''}`:s.stop?'J\'ai fini':'Stop, j\'ai fini !'); };
        b._flush=()=>I.forEach((x,i)=>{ if(x.value.trim()!==(words(m,C.me)['c'+i]||'')) save(i); });
        if(d[C.me]) btn._sent=true; const vide=I.findIndex((x,i)=>!bon(i)); show(vide,false); if(vide>=0) setTimeout(()=>I[0].isConnected&&cur>=0&&!I.includes(document.activeElement)&&I[cur].focus({preventScroll:true}),400);
        b.querySelector('form').onsubmit=e=>e.preventDefault();
        act('#x-stop',()=>{ btn._sent=true; b._stop(); b._flush(); if(!calm()) gsap.fromTo(btn,{scale:.88},{scale:1,duration:.5,ease:'elastic.out(1,.4)',clearProps:'transform'}); C.roomRef.child(`g/done/m${m}/${C.me}`).set(true); C.roomRef.child('state').transaction(s=>{ if(!s) return s; if(s.phase!=='x_write'||s.m!==m||s.stop) return; return {...s,stop:C.me,end:Math.min(s.end,C.now()+STOP)}; }); }); });
      const btn=$('#x-stop'); if(btn){ if(d[C.me]) btn._sent=true; $('#x-body')._stop(); }
      clock(st.end,st.stop?STOP:WRITE,{done(){ const b=$('#x-body'); b._flush&&b._flush(); b.querySelectorAll('input').forEach(x=>{ x.readOnly=true; x.blur(); }); }});
      const alarm=$('#x-state'); if(st.stop&&alarm._stop!==m+st.stop){ alarm._stop=m+st.stop; son.alarme(); if(navigator.vibrate) navigator.vibrate([80,60,80]); }
      const dit=st.stop?(st.stop===C.me?'Stop ! Les autres ont 10 secondes':`Stop de ${C.esc(C.pseudoOf(st.stop))} : 10 secondes !`):'', al=$('#x-body .alerte');
      if(al){ C.say('#x-state','',''); if(dit&&al.hidden){ al.hidden=false; put(al,icon('hand')+`<span>${dit}</span>`); if(!calm()) gsap.fromTo(al,{scale:.5,rotation:-6},{scale:1,rotation:0,duration:.5,ease:'elastic.out(1,.5)'}); } } else C.say('#x-state',dit?'hand':'',dit);
      strip(p=>({st:d[p]?'check':''})); return;
    }
    if(st.phase==='x_check'){
      const c=st.c, o=(G().ok||{})[`m${m}c${c}`]||{}, no=(G().no||{})[`m${m}c${c}`]||{};
      view(`check:${m}:${c}`,`<div class="lt"><b>${l}</b><div><h2 class="h">${BAC[cats[c]]}</h2><p class="hint">Touche une carte pour la contester.</p></div></div><div class="ck${order().length>6?' n3':order().length>4?' n2':''}"></div>${inn?`<button class="btn green" id="x-ok">${icon('check')}<span>C'est bon</span></button>`:''}<button class="btn sm dark nextb" id="x-next" hidden>${icon('skip')}Suivant</button>`,b=>{ son.carte(); act('#x-ok',()=>C.roomRef.child(`g/ok/m${m}c${c}/${C.me}`).set(true)); $('#x-next').onclick=()=>C.next();
        b.querySelector('.ck').onclick=e=>{ const r=e.target.closest('.rc'); if(!r||r.disabled||!playing()) return; const p=r.dataset.p, on=!!(((G().no||{})[`m${m}c${c}`]||{})[p]||{})[C.me]; C.roomRef.child(`g/no/m${m}c${c}/${p}/${C.me}`).set(on?null:true); son.vote(); if(navigator.vibrate) navigator.vibrate(20); }; });
      const T={vide:'',lettre:'Mauvaise lettre',refus:'Refusé',meme:'Même réponse',seul:''};
      const ck=$('#x-body .ck'), avant=ck._ref, foc=ck.contains(document.activeElement)&&document.activeElement.dataset.p, ref=[];
      put(ck,order().map(p=>{ const k=mark(m,c,p,l), w=words(m,p)['c'+c], n=Object.keys(no[p]||{}).length, dead=!inn||p===C.me||k.k==='vide'||k.k==='lettre', moi=!!(no[p]||{})[C.me]; if(k.k==='refus') ref.push(p);
        return `<button class="rc ${k.n?'ok':k.k==='vide'?'vide':'ko'}${moi?' contre':''}" style="--c:${C.color(p)}" data-p="${p}" ${dead?'disabled':`aria-pressed="${moi}"`} aria-label="${C.esc(C.pseudoOf(p))} : ${C.esc(w||'rien')}. ${k.n} points${T[k.k]?', '+T[k.k].toLowerCase():''}${n?`, ${n} contre`:''}"><span class="hd">${C.tete(p)}</span>${k.k==='refus'?'<span class="tam">Refusé</span>':''}<b class="${[...(w||'')].length>12?'lg':[...(w||'')].length>8?'md':''}">${C.esc(w||'Rien')}</b><small>${nm(p)}${k.k==='meme'&&order().length<7||k.k==='lettre'?', '+T[k.k].toLowerCase():''}${n?`, ${n} contre`:''}</small><span class="pt">${k.n?'+'+k.n:'0'}</span></button>`; }).join(''));
      if(foc){ const e=ck.querySelector(`[data-p="${foc}"]`); e&&e.focus({preventScroll:true}); }
      if(!calm()){ if(!avant) gsap.fromTo(ck.children,{y:60,rotation:i=>i%2?7:-7,opacity:0},{y:0,rotation:0,opacity:1,duration:.5,stagger:.09,delay:.1,ease:'back.out(1.6)',clearProps:'transform,opacity'}); else ref.filter(p=>!avant.includes(p)).forEach(p=>gsap.fromTo(ck.querySelector(`[data-p="${p}"] .tam`),{scale:2.6,opacity:0},{scale:1,opacity:1,duration:.28,ease:'power3.in',onComplete:()=>son.tampon()})); } ck._ref=ref;
      const b=$('#x-ok'); if(b){ b.disabled=!!o[C.me]; b.querySelector('span').textContent=o[C.me]?'On attend les autres':'C\'est bon'; }
      const k=order().filter(p=>o[p]).length; C.say('#x-state','users',`${k} sur ${order().length} d'accord`); clock(st.at+CHECK,CHECK,{quiet:true}); strip(p=>({st:o[p]?'check':''})); return;
    }
    const gain=st.gain||{}, best=Math.max(...Object.values(gain),0);
    if(view('sum:'+m,`${verdict('good','star',best?`Meilleure manche : ${order().filter(p=>gain[p]===best).map(p=>nm(p)).join(' et ')}`:'Personne ne marque')}<div class="panel vt">${order().slice().sort((a,b)=>(gain[b]||0)-(gain[a]||0)).map(p=>`<div class="rr${gain[p]?' ok':''}">${C.avatar(p)}<div><b>${nm(p)}</b><small>${[0,1,2,3,4].map(c=>words(m,p)['c'+c]).filter(Boolean).map(C.esc).join(', ')}</small></div><span class="gn">+${gain[p]||0}</span></div>`).join('')}</div>${nextBar(m+1<L.length?'Lettre suivante':'Classement final')}`,()=>{ if(gain[C.me]===best&&best){ son.bon(); confetti(80,[GAMES.bac.c,'#FFC91F','#FFF4DF']); } else son.points(); })) runNext(st.at,SUM);
    clock(null); C.say('#x-state','',''); strip();
  }
};
