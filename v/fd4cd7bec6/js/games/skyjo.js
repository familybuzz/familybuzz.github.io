/* SKYJO : douze cartes cachées chacun, le plus petit total gagne.
   Toute la table est dans `state` : chaque geste est une transaction, donc jamais deux gestes à la fois. Règles dans skyjo-regles.js. */
import {bandeau,enEquipes,C,G,$,calm,gsap,list,order,playing,here,gone,step,begin,addScores,view,put,chips,clock,nextBar,runNext,verdict,nm,icon,son} from './socle.js';
import {cfg} from './liste.js';
import {nbEq} from './equipes.js';
import * as R from './skyjo-regles.js';
import {confetti} from '../fx.js';
const DEUX=25000, TOUR=45000, PAS=950, COMPTE=3400, SHOW=16000, LIM={une:0,c50:50,c100:100};
const nom=v=>v<0?'m'+-v:v, face=v=>`url("assets/cards/sj_${nom(v)}.webp")`, DOS='url("assets/cards/sj_back.webp")';
const fam=v=>v<0?'a':v===0?'b':v<5?'c':v<9?'d':'e';
const H=(st,p)=>list((st.h||{})[p]);
const haut=st=>list(st.disc).slice(-1)[0];
const tx=(path,f)=>C.roomRef.child(path).transaction(f);
const donne=(m,x={})=>({phase:'x_deux',m,n:0,at:C.now(),...R.distribue(order().length?order():C.connected()),held:null,jete:null,fin:null,act:null,...x});
/* Une carte de la grille ou de la table : dos et face, retournée par la classe « on » */
const carte=(tag,x='')=>`<${tag} class="sjc" ${x}><span class="in"><i class="bk" style='background-image:${DOS}'></i><i class="fc"></i></span></${tag}>`;

export const skyjo={
  start(){ const ids=C.connected(); begin({fini:0},{phase:'x_deux',m:0,n:0,at:C.now(),...R.distribue(ids),held:null,jete:null,fin:null,act:null}); },
  referee(st,t){
    const o=order();
    if(st.phase==='x_deux'){
      const tard=t>st.at+DEUX+600;
      for(const p of o) if(R.nbVisibles(H(st,p))<2&&(tard||gone(p,4000))) return une(`deux${st.m}${p}${R.nbVisibles(H(st,p))}`,()=>tx(`state/h/${p}`,h=>{ if(!h) return h; const a=list(h), k=a.map((c,i)=>i).filter(i=>R.cachee(a[i])); if(R.nbVisibles(a)>1) return; const i=k[Math.floor(Math.random()*k.length)]; a[i]-=R.CACHE; return a; }));
      if(o.every(p=>R.nbVisibles(H(st,p))>1)&&t-st.at>2600) une('go'+st.m,()=>tx('state',s=>{ if(!s) return s; if(s.phase!=='x_deux'||s.m!==st.m) return; return {...s,phase:'x_play',cur:st.deb&&o.includes(st.deb)?st.deb:R.premier(s,o),tat:t,n:1}; }));
    } else if(st.phase==='x_play'){
      if((gone(st.cur,4000)||t>st.tat+TOUR+600)&&t-st.at>PAS) une(`auto${st.m}.${st.n}`,()=>geste(st.cur,st.n,R.robot(st)));
    } else if(st.phase==='x_count'){
      if(t-st.at>COMPTE){ const {deck,disc,held,act,jete,...x}=st; step({...x,phase:'x_sum',at:t},addScores(st.pts||{},{'g/fini':(G().fini||0)+1,...meilleures(st.pts||{})})); }
    } else if(st.phase==='x_sum'&&t-st.at>SHOW) this.next(st);
  },
  next(st){ if(st.phase!=='x_sum') return; if(bout()) return C.end(); step(donne(st.m+1,{deb:st.fin||null})); },
  render(st){
    chips(`${icon('cards')}Manche <b>${st.m+1}</b>`,playing()?`${icon('star')}<b>${(G().scores||{})[C.me]||0}</b>`:icon('eye'));
    if(st.phase==='x_sum') return bilan(st);
    table(st);
  }
};
const bout=()=>{ const l=LIM[cfg(C.room,'sjF')]??100, s=G().scores||{}; return !l||order().some(p=>(s[p]||0)>=l); };
/* Meilleure manche de chacun, pour le palmarès */
const meilleures=pts=>Object.fromEntries(Object.entries(pts).map(([p,n])=>['g/best/'+p,Math.min(n,(G().best||{})[p]??n)]));
/* L'arbitre passe plusieurs fois par seconde : une même action n'est lancée qu'une fois, puis retentée après 2 s */
let fait='', quand=0; const une=(k,f)=>{ if(fait===k&&Date.now()-quand<2000) return; fait=k; quand=Date.now(); f(); };
const geste=(p,n,m)=>{ const o=order(), t=C.now(); return tx('state',s=>{ if(!s) return s; if(s.n!==n) return; return R.jouer(s,p,m,o,t); }); };

/* ── Table ── */
let prev=null, vols=[];
/* Fin immédiate des animations en cours, avant d'en montrer d'autres */
const finis=()=>vols.splice(0).forEach(f=>f());
function table(st){
  const inn=playing(), moi=inn?C.me:null, autres=order().filter(p=>p!==moi);
  if(view(`sj:${st.m}:${inn?1:0}`,`<div class="sjo${autres.length>6?" m5 m7":autres.length>4?" m5":""}">${autres.map(p=>`<div class="mg" data-p="${p}">${'<div class="mt">'+'<i></i>'.repeat(12)+'</div>'}<p>${C.avatar(p)}<b>${nm(p)}</b><span class="sm"></span></p></div>`).join('')}</div>
    <div class="sjt"><div><button class="sjc pile" aria-label="Piocher une carte"><span class="in"><i class="bk" style='background-image:${DOS}'></i></span></button><small>Pioche</small></div><div class="main"><div class="sjc held"><span class="in"><i class="fc"></i></span></div><small></small></div><div>${carte('button','data-def')}<small>Défausse</small></div></div>
    <p class="sjm" role="status"></p>${inn?`<div class="sjg" role="group" aria-label="Tes douze cartes">${Array.from({length:12},(_,i)=>carte('button',`data-i="${i}"`)).join('')}</div>`:''}`,b=>{
      prev=null; vols=[]; b.style.setProperty('--n',autres.length); b.classList.toggle('vue',!inn);
      for(let v=-2;v<13;v++) new Image().src=face(v).slice(5,-2);
      b.querySelector('.pile').onclick=()=>agir({t:'pile'}); b.querySelector('[data-def]').onclick=()=>agir({t:'def'});
      b.querySelectorAll('.sjg .sjc').forEach(e=>e.onclick=()=>agir({t:'carte',i:+e.dataset.i}));
      if(!calm()&&st.phase==='x_deux'&&C.now()-st.at<2500){ const g=[...b.querySelectorAll('.sjg .sjc')], q=b.querySelector('.pile').getBoundingClientRect(); if(g.length) requestAnimationFrame(()=>gsap.from(g,{x:i=>q.left-g[i].getBoundingClientRect().left,y:i=>q.top-g[i].getBoundingClientRect().top,rotation:()=>Math.random()*90-45,opacity:0,duration:.45,stagger:.06,delay:.35,ease:'power3.out',clearProps:'transform,opacity'})); g.forEach((_,i)=>i%2||setTimeout(()=>g[0].isConnected&&son.carte(),350+i*60)); }
    },false)) $('#x-state').textContent='';
  const nouveau=!prev||prev.n!==st.n||prev.phase!==st.phase, a=prev&&nouveau&&st.n===prev.n+1&&!calm()&&!document.hidden?st.act:null;
  if(nouveau) finis();
  const E=lieux(moi);
  // position finale tout de suite ; les cartes en vol la cachent le temps d'arriver
  order().forEach(p=>{ const h=H(st,p), avant=prev?H(prev,p):null, el=k=>p===moi?E.grille[k]:E.mini(p,k);
    h.forEach((c,k)=>{ const sort=c===R.OTE&&a&&a.p===p&&a.c===k%4; if(sort){ pose(el(k),a.cv,p===moi,k); return; } const revele=st.phase==='x_count'&&avant&&R.cachee(avant[k]); if(revele&&!calm()){ const f=setTimeout(()=>{ pose(el(k),c,p===moi,k); if(p===(moi||order()[0])) son.pose(); },250+k*110); vols.push(()=>{ clearTimeout(f); pose(el(k),c,p===moi,k); }); } else pose(el(k),c,p===moi,k); });
    if(p!==moi){ const m=E.grid(p); m.classList.toggle('hot',st.phase==='x_play'&&st.cur===p); m.classList.toggle('off',C.isAway(p)); m.classList.toggle('fini',st.fin===p); const s=m.querySelector('.sm'), n=R.somme(h); if(s.textContent!==String(n)){ s.textContent=n; s.setAttribute('aria-label',`${n} points visibles`); } } });
  montre(E.disc,haut(st)); E.held.classList.toggle('la',!!st.held); if(st.held) montre(E.held,st.held.v);
  if(a) anime(a,E,moi,prev);
  if(st.fin&&prev&&!prev.fin) dernier(st);
  consigne(st,moi,E);
  if(st.phase==='x_deux') clock(st.at+DEUX,DEUX,{quiet:!inn||R.nbVisibles(H(st,C.me))>1}); else if(st.phase==='x_play') clock(st.tat+TOUR,TOUR,{quiet:st.cur!==C.me}); else clock(null);
  if(st.phase==='x_play'&&st.cur===C.me&&!(prev&&prev.phase==='x_play'&&prev.cur===C.me)){ son.tour(); if(navigator.vibrate) navigator.vibrate(40); }
  const hot=$('#x-body .mg.hot'); if(hot&&nouveau&&(!prev||prev.cur!==st.cur)){ const w=hot.parentElement; w.scrollTo({left:hot.offsetLeft-w.clientWidth/2+hot.clientWidth/2,behavior:calm()?'auto':'smooth'}); }
  prev=st;
}
const lieux=moi=>{ const b=$('#x-body'), grid=p=>b.querySelector(`.mg[data-p="${p}"]`); return {b,grille:moi?[...b.querySelectorAll('.sjg .sjc')]:[],grid,mini:(p,k)=>grid(p).querySelectorAll('.mt i')[k],pile:b.querySelector('.pile'),disc:b.querySelector('[data-def]'),held:b.querySelector('.held'),msg:b.querySelector('.sjm')}; };
const montre=(e,v)=>{ if(v==null){ e.classList.remove('on'); return; } const f=e.querySelector('.fc'), u=face(v); if(f._v!==v){ f._v=v; f.style.backgroundImage=u; } e.classList.add('on'); e.dataset.v=v; };
/* Écrit une case : grande carte à moi, petite tuile chez les autres */
function pose(e,c,grande,k){
  if(e._c===c) return; const avant=e._c; e._c=c;
  if(grande){ e.classList.toggle('ote',c===R.OTE); if(R.visible(c)) montre(e,c); else if(R.cachee(c)) e.classList.remove('on'); e.setAttribute('aria-label',`Ligne ${Math.floor(k/4)+1}, colonne ${k%4+1} : ${c===R.OTE?'vide':R.cachee(c)?'cachée':c}`); return; }
  e.className=c===R.OTE?'o':R.cachee(c)?'h':'f'+fam(c); e.textContent=R.visible(c)?String(c).replace('-','−'):''; if(avant!=null&&!calm()) gsap.fromTo(e,{scale:1.5},{scale:1,duration:.4,ease:'back.out(2)',clearProps:'transform'});
}
/* Carte qui vole d'un endroit à l'autre. L'arrivée reste cachée jusqu'à l'atterrissage */
function vole(de,vers,v,{dos=false,cache=true,t=.42}={}){
  const a=de.getBoundingClientRect(), z=vers.getBoundingClientRect(); if(!a.width||!z.width) return; const g=document.createElement('div'); g.className='sjc vol'+(dos?'':' on'); g.innerHTML=`<span class="in"><i class="bk" style='background-image:${DOS}'></i><i class="fc" style='background-image:${face(v)}'></i></span>`;
  Object.assign(g.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'}); $('#screen-x').append(g); if(cache) vers.classList.add('attend');
  let ok=false; const fini=()=>{ if(ok) return; ok=true; tl.kill(); g.remove(); vers.classList.remove('attend'); };
  if(dos) requestAnimationFrame(()=>g.classList.add('on'));
  const tl=gsap.timeline({onComplete:fini}).to(g,{x:z.left+z.width/2-a.left-a.width/2,y:z.top+z.height/2-a.top-a.height/2,scale:z.width/a.width,duration:t,ease:'power2.inOut'}).fromTo(g,{rotation:0},{rotation:Math.random()*16-8,duration:t/2,yoyo:true,repeat:1,ease:'sine.inOut'},0); vols.push(fini);
}
function anime(a,E,moi,av){
  const cible=a.i==null?null:a.p===moi?E.grille[a.i]:E.mini(a.p,a.i); son.carte(); setTimeout(son.pose,a.t==='echange'?400:300);
  if(a.t==='pile') vole(E.pile,E.held,a.v,{dos:true}); else if(a.t==='def') vole(E.disc,E.held,a.v,{t:.32}); else if(a.t==='repose'||a.t==='jette') vole(E.held,E.disc,a.v,{t:.32});
  else if(a.t==='echange'){ vole(E.held,cible,a.v); vole(cible,E.disc,a.o,{dos:av&&R.cachee(H(av,a.p)[a.i]),t:.5}); }
  if(a.c!=null){ const k=[a.c,a.c+4,a.c+8], el=k.map(i=>a.p===moi?E.grille[i]:E.mini(a.p,i)); let ok=false; const fin=()=>{ if(ok) return; ok=true; clearTimeout(d); el.forEach((e,j)=>{ gsap.killTweensOf(e); gsap.set(e,{clearProps:'transform,opacity'}); pose(e,R.OTE,a.p===moi,k[j]); }); }; vols.push(fin);
    const d=setTimeout(()=>{ if(ok||!el[0].isConnected) return; son.colonne(); if(a.p===moi){ confetti(60,['#22C8F5','#FFC91F','#FF3D7F','#2FDB77']); if(navigator.vibrate) navigator.vibrate([40,40,80]); } gsap.to(el,{scale:1.18,duration:.14,yoyo:true,repeat:1}); gsap.to(el,{scale:0,rotation:25,opacity:0,duration:.35,delay:.3,stagger:.07,ease:'back.in(1.8)',onComplete:fin}); },620); }
}
function dernier(st){ const d=document.createElement('p'); d.className='sjl'; d.innerHTML=st.phase==='x_count'?'Fin !':`Dernier tour !<small>${st.fin===C.me?'Tu as tout retourné':C.esc(C.pseudoOf(st.fin))+' a tout retourné'}</small>`; $('#screen-x').append(d); son.alarme(); if(calm()) return setTimeout(()=>d.remove(),1600); gsap.timeline({onComplete:()=>d.remove()}).fromTo(d,{scale:.2,rotation:-14,opacity:0},{scale:1,rotation:-4,opacity:1,duration:.5,ease:'back.out(2)'}).to(d,{scale:1.3,opacity:0,duration:.3,ease:'power2.in'},'+=1'); }

/* ── Ce que je peux toucher, et la consigne ── */
const permis=(st,moi)=>{ const h=moi?H(st,moi):[]; if(!moi) return {}; if(st.phase==='x_deux') return R.nbVisibles(h)<2?{cartes:R.cachee}:{}; if(st.phase!=='x_play'||st.cur!==moi) return {}; if(st.jete) return {cartes:R.cachee}; if(st.held) return {def:true,cartes:c=>c!==R.OTE}; return {pile:true,def:haut(st)!=null}; };
function consigne(st,moi,E){
  const p=permis(st,moi), cur=st.cur&&C.esc(C.pseudoOf(st.cur)), nv=moi?R.nbVisibles(H(st,moi)):0, on=(e,v)=>{ e.classList.toggle('peut',!!v); e.setAttribute('aria-disabled',!v); };
  on(E.pile,p.pile); on(E.disc,p.def); E.grille.forEach((e,i)=>on(e,p.cartes&&p.cartes(H(st,moi)[i])));
  E.disc.setAttribute('aria-label',st.held&&st.cur===moi?(st.held.s==='d'?`Reposer le ${st.held.v}`:`Jeter le ${st.held.v}`):`Prendre la défausse : ${haut(st)??'vide'}`);
  put(E.disc.parentElement.querySelector('small'),p.def&&st.held?(st.held.s==='d'?'Reposer':'Jeter'):'Défausse'); E.disc.parentElement.classList.toggle('jet',!!(p.def&&st.held));
  put(E.held.parentElement.querySelector('small'),st.held?(st.cur===moi?'Ta carte':nm(st.cur)):'');
  put(E.msg,st.phase==='x_deux'?(!moi?'Chacun retourne deux cartes':nv<2?`Retourne ${nv?'encore une carte':'deux cartes'}`:'On attend les autres'):st.phase==='x_count'?'On compte les points':st.cur!==moi?`Au tour de <b>${cur}</b>${st.fin?' · dernier tour':''}`:st.jete?'Retourne une carte cachée':st.held?(st.held.s==='d'?'Touche la carte à remplacer':'Remplace une carte, ou jette-la'):`À toi${st.fin?', dernier tour':''} : pioche ou prends la défausse`);
  E.msg.classList.toggle('toi',!!(p.pile||p.def||p.cartes));
}
function agir(m){
  const st=C.room&&C.room.state; if(!st||!playing()) return; const p=permis(st,C.me);
  if(m.t==='pile'?!p.pile:m.t==='def'?!p.def:!(p.cartes&&p.cartes(H(st,C.me)[m.i]))) return;
  if(navigator.vibrate) navigator.vibrate(12);
  if(st.phase==='x_deux'){ son.retourne(); return tx(`state/h/${C.me}`,h=>{ if(!h) return h; const a=list(h); if(R.nbVisibles(a)>1||!R.cachee(a[m.i])) return; a[m.i]-=R.CACHE; return a; }); }
  geste(C.me,st.n,m);
}

/* ── Bilan de manche ── */
function bilan(st){
  finis(); prev=null; document.querySelectorAll('.sjl').forEach(e=>e.remove()); const pts=st.pts||{}, s=G().scores||{}, l=LIM[cfg(C.room,'sjF')]??100, o=order().slice().sort((a,b)=>pts[a]-pts[b]), min=pts[o[0]], moi=playing(), dbl=st.dbl&&st.fin===C.me, win=moi&&pts[C.me]===min, stop=bout();
  const txt=n=>String(n).replace('-','−');
  if(view('sjr:'+st.m,`${!moi?verdict('none','eye','Résultats'):dbl?verdict('bad','x',`Points doublés : ${txt(pts[C.me])}`):win?verdict('good','check',`Meilleure manche : ${txt(pts[C.me])}`):verdict('none','cards',`Cette manche : ${txt(pts[C.me])}`)}
    <div class="panel res">${o.map(p=>`<div class="rr sjr${pts[p]===min?' ok':''}">${C.avatar(p,pts[p]===min?'star':'')}<div><b>${nm(p)}${st.fin===p?`<em>${st.dbl?'Doublé':'A fini'}</em>`:''}</b><div class="tot"><s style="--k:${l?Math.max(0,Math.min(1,(s[p]||0)/l)):0}"></s></div><small>Total ${txt(s[p]||0)}${l?` sur ${l}`:''}</small></div><div class="mt">${H(st,p).map(c=>`<i class="${c===R.OTE?'o':'f'+fam(c)}">${c===R.OTE?'':txt(c)}</i>`).join('')}</div><span class="gn">${pts[p]>0?'+':''}${txt(pts[p])}</span></div>`).join('')}</div>
    ${enEquipes()?`<div class="scores eqs" style="--n:${nbEq(C.room)}" data-n="${nbEq(C.room)}">${bandeau()}</div>`:''}
    ${l?`<p class="hint center">${stop?`${l} points atteints : le plus petit total${enEquipes()?' d\'équipe':''} gagne.`:`La partie s'arrête à ${l} points. Le plus petit total${enEquipes()?' d\'équipe':''} gagne.`}</p>`:''}${nextBar(stop?'Classement final':'Manche suivante')}`,b=>{ b.classList.toggle('r7',b.querySelectorAll('.res>.rr').length>6); if(win&&!dbl){ son.bon(); confetti(90); } else dbl?son.rate():son.points(); if(!calm()) gsap.from(b.querySelectorAll('.tot s'),{scaleX:0,duration:.8,delay:.4,stagger:.06,ease:'power3.out'}); })) runNext(st.at,SHOW);
  clock(null); C.say('#x-state','','');
}
