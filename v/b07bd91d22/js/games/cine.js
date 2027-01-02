/* CINÉ QUIZ : un extrait de film ou de série, chacun donne le titre.
   L'extrait passe sur la télé s'il y en a une, sinon sur chaque téléphone.
   Phases : armed (son à activer), x_load (l'extrait se charge, caché), x_c (on joue), x_cr (réponse). */
import {C,G,$,calm,gsap,list,order,playing,here,shuffle,draw,step,begin,addScores,view,put,chips,myScore,strip,clock,face,emblem,turn,nextBar,runNext,verdict,nm,icon,son} from './socle.js';
import {cfg} from './liste.js';
import {CINE} from './cine-data.js';
import {film,trouve,quatre} from './cine-titres.js';
import {dans} from './cine-categories.js';
import {confetti} from '../fx.js';
/* L'extrait part AVANCE secondes plus tôt, caché et sans le son, le temps que le bandeau de YouTube (où le titre est écrit) disparaisse */
export const AVANCE=5;
export const TIME={ecrit:40000,choix:30000,deux:40000};
const SHOW=11000, JUGE=8000, RESERVES=3, CHARGE=[3000,20000], AIDE=5, COL=['var(--pink)','var(--yellow)','var(--cyan)','var(--green)'];
/* ── Manche ── */
export const round=st=>list(G().rounds)[st.round];
export const mode=()=>G().mode||'deux';
export const clip=r=>CINE[r.c][5][r.v]||CINE[r.c][5][0];
/* Extraits où le titre reste écrit sur l'image, en haut (1) ou en bas (2) : l'image est agrandie pour sortir cette bande du cadre */
const ECRIT=new Map(CINE.flatMap(c=>c[5].filter(x=>x[3]).map(x=>[x[0],x[3]])));
/* Titres dont il ne reste qu'une bande-annonce (cinquième case) : une vraie scène est préférée, ils ne participent donc qu'à un tirage sur cinq */
export const sansScene=i=>CINE[i][5].every(x=>x[4]);
/* Tirage d'une partie : k titres parmi ceux que ok(i) accepte, sauf ceux de deja. Les bandes-annonces reviennent toutes s'il manque des titres */
export const tirage=up=>{
  const passe=CINE.map((_,i)=>!sansScene(i)||Math.random()<.2);
  return (k,ok,deja=[])=>{ const mieux=i=>ok(i)&&passe[i], n=CINE.filter((_,i)=>mieux(i)&&!deja.includes(i)).length; return draw('cine',k,CINE.length,up,n<k?ok:mieux,deja); };
};
export const titreEcrit=id=>ECRIT.get(id)||0;
export const sent=(n,pid)=>((G().ans||{})['r'+n]||{})[pid];
const pick=(n,pid)=>((G().pick||{})['r'+n]||{})[pid];
const accepted=(n,pid)=>!!((G().juste||{})['r'+n]||{})[pid];
export const good=(r,a)=>!!a&&!a.p&&(a.w!=null?trouve(r.c,a.w):list(r.o)[a.i]===r.c);
const points=(st,a)=>mode()==='deux'&&a.w==null?AIDE:10+Math.round(5*(1-Math.max(0,Math.min(1,(a.at-st.at)/TIME[mode()]))));
/* Ce que le joueur a répondu, pour les écrans de résultat */
export const dit=(r,a)=>!a?'Pas de réponse':a.p?'A passé':a.w!=null?`« ${C.esc(a.w)} »`:C.esc((CINE[list(r.o)[a.i]]||[''])[0]);
/* Une réponse écrite refusée laisse à l'hôte le temps de la relire */
export const showFor=(r,n)=>SHOW+(order().some(p=>{ const a=sent(n,p); return a&&a.w!=null&&!good(r,a); })?JUGE:0);
const genre=c=>film(c)?'film':'série';
export const question=()=>({film:'Quel est ce film ?',serie:'Quelle est cette série ?'})[G().type]||'Quel film ou quelle série ?';
const nouvelle=i=>({c:i,v:Math.random()<.5?0:Math.floor(Math.random()*CINE[i][5].length),o:quatre(i,cfg(C.room,'cineG')),e:0});
const charge=(r,n)=>{ const [id,s]=clip(r); return {phase:'x_load',round:n,preloadAt:C.now(),videoId:id,startSeconds:Math.max(0,s-AVANCE)}; };

export const cine={
  start(){
    const n=cfg(C.room,'cineN'), type=cfg(C.room,'cineT'), cat=cfg(C.room,'cineG'), up={}, tire=tirage(up); let L;
    if(cat!=='tout') L=tire(n+RESERVES,i=>dans(cat,i)&&(type==='tout'||film(i)===(type==='film')));
    else if(type==='film') L=tire(n+RESERVES,film); else if(type==='serie') L=tire(n+RESERVES,i=>!film(i));
    else { const F=tire(Math.ceil((n+RESERVES)/2),film), S=tire(Math.floor((n+RESERVES)/2),i=>!film(i),F); L=shuffle([...F,...S]); }
    const rounds=L.slice(0,n).map(nouvelle);
    begin({rounds,res:L.slice(n),mode:cfg(C.room,'cineM'),type},{phase:'armed',armedAt:C.now(),videoId:clip(rounds[0])[0]},up);
  },
  /* Tout le monde a activé son son */
  pret(){ step(charge(list(G().rounds)[0],0)); },
  referee(st,t){
    const r=round(st), n=st.round; if(!r) return C.end();
    if(st.phase!=='x_cr'&&st.err&&st.err===st.videoId) return this.panne(st,r);
    if(st.phase==='x_load'){ if(C.pubTrop(st)) return this.panne(st,r); if(C.sontPrets(st,'pret',CHARGE)) step({phase:'x_c',round:n,at:t+250,preloadAt:st.preloadAt,videoId:st.videoId,startSeconds:st.startSeconds}); }
    else if(st.phase==='x_c'){
      const on=order().filter(here);
      if(t>st.at+TIME[mode()]+1100||(t>st.at&&on.length&&on.every(p=>sent(n,p)))){
        const gain={}; order().forEach(p=>{ const a=sent(n,p); if(good(r,a)) gain[p]=points(st,a); });
        step({phase:'x_cr',round:n,at:t,q:st.at,preloadAt:st.preloadAt,videoId:st.videoId,startSeconds:st.startSeconds,gain},addScores(gain));
      }
    } else if(st.phase==='x_cr'&&t-st.at>showFor(r,n)) this.next(st);
  },
  /* Extrait retiré ou bloqué : un autre extrait du même titre, sinon un titre de réserve, sinon on passe */
  panne(st,r){
    const n=st.round, e=(r.e||0)+1, k=CINE[r.c][5].length, up={};
    if(e<k){ const x={...r,v:(r.v+1)%k,e}; up['g/rounds/'+n]=x; return step(charge(x,n),up); }
    const R=list(G().res); up[`g/ans/r${n}`]=null; up[`g/pick/r${n}`]=null;
    if(R.length){ const x=nouvelle(R[0]); up['g/rounds/'+n]=x; up['g/res']=R.slice(1); return step(charge(x,n),up); }
    n+1<list(G().rounds).length?step(charge(list(G().rounds)[n+1],n+1),up):C.end(up);
  },
  next(st){ if(st.phase!=='x_cr') return; const L=list(G().rounds), n=st.round+1; n<L.length?step(charge(L[n],n)):C.end(); },
  render(st){
    const L=list(G().rounds), n=st.round||0; chips(`${icon('film')}<b>${n+1}</b>/${L.length}`,myScore());
    if(st.phase==='armed') arme(st); else if(st.phase==='x_cr') result(st,round(st),L.length); else ask(st,round(st));
  }
};

/* ── Écran de projection : le lecteur vient se poser dessus (main.js). Dessous, un cache en attendant l'extrait ── */
export const cadre=(t,cls='')=>`<div class="cad ${cls}"><div class="ec"><div class="amorce"><i></i><i></i>${emblem('cine')}<b>${t}</b></div></div></div>`;
const ticket=(h,p,mini)=>`<div class="tick${mini?' mini':''}">${emblem('cine')}<h3>${h}</h3><p>${p}</p></div>`;
function pose(anime){ C.ecran(C.muet()?null:'#x-body .ec',anime); }

function arme(st){
  const m=C.muet(); view('ca:'+(m?1:0),m?ticket('Ciné Quiz','L\'extrait va passer sur la télé'):cadre('Ciné Quiz'));
  C.ecran(null); C.say('#x-state',m?'tv':'speaker',m?'La télé se prépare':'On active le son'); strip(p=>({st:(st.ready||{})[p]?'check':''}));
}

/* ── Extrait en cours ── */
function ask(st,r){
  const n=st.round, T=TIME[mode()], m=C.muet(), inn=playing(), mine=sent(n,C.me), va=st.phase==='x_c';
  view(`c:${n}:${r.c}:${m?1:0}`,`${m?ticket(question(),'L\'extrait passe sur la télé'):cadre(`Extrait ${n+1}`)+`<h3 class="cq">${question()}</h3>`}<div class="zone attend"></div>`);
  const z=$('#x-body .zone');
  if(va&&!z._open){ z._open=true; z.classList.remove('attend'); z._k=null; }
  if(va) zone(z,r,st);
  if(va) clock(st.at+T,T,{done(){ const i=$('#x-body .zone input'); if(i&&i.value.trim()&&!sent(n,C.me)) answer(st,{w:i.value.trim()}); document.querySelectorAll('#x-body .zone button,#x-body .zone input').forEach(x=>x.disabled=true); }}); else clock(C.now()+T+6e5,T,{quiet:true});      // barre pleine : sa place est prise dès le chargement
  const k=order().filter(p=>sent(n,p)).length;
  !va?C.say('#x-state','film','L\'extrait arrive'):!inn?C.say('#x-state','eye','Tu regardes cette partie'):mine?C.say('#x-state','check',k<order().length?'Réponse envoyée, on attend les autres':'Tout le monde a répondu'):k?C.say('#x-state','cards',`${k} sur ${order().length} ont répondu`):C.say('#x-state','','');
  strip(p=>({st:va&&sent(n,p)?'check':''})); pose(true);
}
const answer=(st,a)=>{ const s=C.room&&C.room.state; if(!s||s.phase!=='x_c'||s.round!==st.round||sent(st.round,C.me)) return; if(navigator.vibrate) navigator.vibrate(30); son.pose(); C.roomRef.child(`g/ans/r${st.round}/${C.me}`).set({...a,at:Math.min(C.now(),st.at+TIME[mode()])}); };
/* Zone de réponse : reconstruite seulement quand la façon de répondre change */
function zone(z,r,st){
  const n=st.round, M=mode(), mine=sent(n,C.me), inn=playing(), aide=M==='deux'&&(mine?mine.i!=null:!!pick(n,C.me)), how=M==='choix'||aide?'choix':'ecrit', k=[how,!!mine,inn].join();
  if(z._k!==k){
    z._k=k; $('#x-body').classList.toggle('aidee',how==='choix');
    if(how==='choix') z.innerHTML=(aide?`<p class="aide pop" style="--c:var(--yellow)"><b>4 choix</b>${AIDE} points</p>`:'')+`<div class="answers">${list(r.o).map((c,i)=>`<button class="btn ans cho pop" data-i="${i}" style="--c:${COL[i]}">${C.esc(CINE[c][0])}</button>`).join('')}</div>`;
    else z.innerHTML=mine?`<p class="ecrit pop">${icon(mine.p?'skip':'pencil')}<span>${mine.p?'Tu as passé':C.esc(mine.w)}</span></p>`:inn?`<form class="cform pop"><div class="cin"><input aria-label="Titre du film ou de la série" placeholder="Écris le titre" maxlength="60" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button type="button" class="cmic" aria-label="Dicter le titre">${icon('mic')}</button></div><button class="btn" style="--c:var(--g);--d:#B92A20">Valider</button></form>${M==='deux'?`<div class="pop coup"><button class="btn dark c4">${icon('cards')}4 choix</button><p class="hint center">Un coup de pouce : ${AIDE} points au lieu de 10</p></div>`:`<button class="lien pop passe">Je passe</button>`}`:'';
    z.querySelectorAll('.ans').forEach(e=>e.onclick=()=>{ if(e.disabled) return; z.querySelectorAll('.ans').forEach(y=>{ y.disabled=true; y.classList.toggle('sel',y===e); }); answer(st,{i:+e.dataset.i}); });
    const f=z.querySelector('form'), c=z.querySelector('.c4'), p=z.querySelector('.passe');
    if(f){ const i=f.querySelector('input'), b=f.querySelector('.cmic'); f.onsubmit=ev=>{ ev.preventDefault(); const v=i.value.trim(); if(!v) return C.toast('Écris un titre'); answer(st,{w:v}); }; C.dicte?b.onclick=()=>C.dicte(b,i):b.remove(); }
    if(c) c.onclick=()=>{ if(c.disabled||pick(n,C.me)) return; z.querySelectorAll('button,input').forEach(x=>x.disabled=true); son.tour(); if(navigator.vibrate) navigator.vibrate(30); C.roomRef.child(`g/pick/r${n}/${C.me}`).set('c'); };
    if(p) p.onclick=()=>answer(st,{p:true});
    if(!calm()) gsap.fromTo(z.querySelectorAll('.pop'),{y:24,opacity:0,scale:.94},{y:0,opacity:1,scale:1,duration:.35,stagger:.05,ease:'back.out(1.8)',clearProps:'transform,opacity'});
    z._on=null;
  }
  const on=inn&&!mine&&C.now()<st.at+TIME[M]; if(z._on!==on){ z._on=on; z.querySelectorAll('button,input').forEach(x=>x.disabled=!on); }
  if(mine&&mine.i!=null) z.querySelectorAll('.ans').forEach(x=>x.classList.toggle('sel',+x.dataset.i===mine.i));
}

/* ── Réponse ── */
/* Carte du film : année, emblème, titre, réalisation */
export const carte=c=>face('cine',CINE[c][0],{sub:CINE[c][2],cls:'cqc'}).replace('<div class="plate',`<span class="an">${CINE[c][1]}</span><div class="plate`);
function result(st,r,N){
  const n=st.round, gain=st.gain||{}, me=gain[C.me], inn=playing(), mine=sent(n,C.me), ms=showFor(r,n), m=C.muet(), c=CINE[r.c];
  if(view(`cr:${n}:${me?1:0}:${m?1:0}`,`${m?'':cadre('')}${!inn?verdict('none','eye','Résultats'):me?verdict('good','check',`${accepted(n,C.me)?'Accepté':'Bravo'} ! +${me}`):verdict(mine&&!mine.p?'bad':'none',mine?mine.p?'skip':'x':'timer',mine?mine.p?'Passé':'Raté':'Trop tard')}
    ${m?`<div class="flip cflip"><div class="flip-in"><div class="gc back" aria-hidden="true"></div>${carte(r.c)}</div></div>`:`<div class="tick fiche"><h3>${C.esc(c[0])}</h3><p>${c[1]}, ${C.esc(c[2])}</p></div>`}<div class="panel res"></div>${nextBar(n+1<N?'Extrait suivant':'Classement final')}`,b=>{ turn(b.querySelector('.flip'),true,250); if(me){ son.bon(); setTimeout(()=>confetti(70,['#FF4B3E','#FFC91F','#FFF4DF']),400); } else if(inn) son.rate(); })) runNext(st.at,ms);
  clock(null); C.say('#x-state','','');
  put('.res',order().slice().sort((x,y)=>(gain[y]||0)-(gain[x]||0)).map(p=>{
    const a=sent(n,p), refus=a&&a.w!=null&&!good(r,a), ok=accepted(n,p);
    return `<div class="rr${gain[p]?' ok':''}">${C.avatar(p)}<div><b>${nm(p)}${a&&a.i!=null&&mode()==='deux'?'<em>4 choix</em>':''}</b><small>${dit(r,a)}</small>${refus&&C.isHost?`<button class="btn sm ${ok?'dark':'green'} jg" data-p="${p}">${icon(ok?'x':'check')}${ok?'Annuler':'Compter juste'}</button>`:refus&&ok&&p!==C.me?'<small>Accepté par l\'hôte</small>':''}</div><span class="gn">${gain[p]?'+'+gain[p]:icon('x')}</span></div>`; }).join(''));
  const res=$('#x-body .res'); if(res) res.onclick=e=>{ const b=e.target.closest('.jg'); if(b) judge(st,r,b.dataset.p); };
  strip(); pose(true);
}
/* L'hôte compte juste une réponse écrite refusée, ou annule */
function judge(st,r,p){
  const s=C.room.state, n=st.round; if(!C.isHost||s.phase!=='x_cr'||s.round!==n) return; const a=sent(n,p), on=accepted(n,p), g=(s.gain||{})[p]||0, sc=(G().scores||{})[p]||0; if(!a||on!==!!g) return;
  const v=on?0:points({at:s.q||s.at},a); C.roomRef.update({[`g/juste/r${n}/${p}`]:on?null:true,[`g/scores/${p}`]:sc+(on?-g:v),[`state/gain/${p}`]:on?null:v});
}
