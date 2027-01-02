/* MODE TÉLÉ : le jeu en grand, les téléphones comme manettes.
   La télé regarde le salon et n'écrit que sa présence (rooms/CODE/tele/ID) : jamais joueuse, jamais hôte.
   Règle d'or : rien de secret ici. Ni les mots de L'Intrus, ni le temps de La Bombe, ni les réponses avant la fin.
   Le Skyjo et les classements reprennent les écrans des téléphones, agrandis par css/tele.css. */
import {C,G,GAMES,calm,gsap,list,order,face,flip,turn,emblem,gameCard,entier,put,icon,son,blason,enEquipes,bandeau,poseBandeau} from './games/socle.js';
import {EQ as EQUIPES,nbEq,eqDe,nomEq,membres,ligne} from './games/equipes.js';
import {cfg} from './games/liste.js';
import {hero} from './hero.js';
import {cardOf,deckCard,mini} from './cards.js';
import {RAYS} from './cardart.js';
import {THEME} from './theme.js';
import {confetti,surTele} from './fx.js';
import {fluide,chauffe} from './fluide.js';
import {generate} from '../vendor/qr.js';
import {THEMES,LEVELS,themeName} from './games/quiz-data.js';
import * as Q from './games/quiz.js';
import {isI,speakers,alive,CLUE,VOTE,SEE,OUT,WON} from './games/intrus.js';
import * as K from './games/cine.js';
import {lives,fuse,hearts,BOOM} from './games/bombe.js';
import {mark,words,CHECK,WRITE,STOP,SUM} from './games/bac.js';
import {CATEGORIES,BAC} from './games/mots.js';
import {catUrl} from './visuels.js';
const $=s=>document.querySelector(s), B=()=>$('#tv-body'), $b=s=>B().querySelector(s);
const esc=t=>C.esc(t), nom=p=>esc(C.pseudoOf(p)), duo=L=>L.map(nom).join(', ').replace(/, ([^,]*)$/,' et $1');
const actifs=()=>Object.entries(C.room.players||{}).filter(([,p])=>!p.left).map(([id])=>id);

/* ── Cadre : bandeau du haut, corps, joueurs en bas ── */
let cle='';
export const effacer=()=>{ cle=''; temps(null); eclat(null); $('#tv-bas').innerHTML=''; $('#tv-bas')._h=''; B().innerHTML=''; };
function vue(k,html,apres){
  if(cle===k) return false; cle=k; const b=B(); b.innerHTML=html; b.dataset.v=k.split(':')[0]; b.classList.remove('rev'); b.classList.toggle('suite',[...b.children].some(e=>e.matches('.tv-suite'))); temps(null);
  if(!calm()) gsap.fromTo(b.children,{y:40,opacity:0},{y:0,opacity:1,duration:.5,stagger:.07,ease:'back.out(1.4)',clearProps:'transform,opacity'});
  apres&&apres(b); return true;
}
const met=(s,h)=>{ const e=$b(s); return e&&put(e,h); };
/* Rayons colorés derrière une révélation */
function eclat(c,d){ const e=$('#screen-tele'); e.classList.toggle('eclat',!!c); document.documentElement.classList.toggle('ecl',!!c); if(c){ e.style.setProperty('--fc',c); e.style.setProperty('--fd',d); } }
/* Temps restant : f() rend {k: 0 à 1, s: secondes à écrire} */
let T=null, sec=-1;
function temps(f,o={}){ T=f?{f,...o}:null; sec=-1; $('#tv-time').hidden=!f; T&&bat(); }
const jusqua=(fin,total,o)=>T&&T.fin===fin&&T.total===total||temps(()=>{ const r=fin-C.now(); return {k:r/total,v:r<total&&r>0?1/total:0,s:Math.ceil(Math.max(0,Math.min(r,total))/1000)}; },{fin,total,...o});
/* La barre avance seule : elle n'est relancée que si le temps s'arrête, repart ou saute. f rend aussi v, la part perdue par milliseconde */
let barre=null;
function glisse(b,k,v){ const t=performance.now(); if(barre&&barre.v===v&&barre.b===b&&Math.abs(barre.k-v*(t-barre.t)-k)<.012) return; if(barre) barre.a&&barre.a.cancel(); b.style.transform=`scaleX(${k})`; barre={k,v,t,b,a:v>0&&k>0&&b.animate?b.animate([{transform:`scaleX(${k})`},{transform:'scaleX(0)'}],{duration:k/v,fill:'forwards'}):null}; }
function bat(){ if(!T||!C.room) return; const {k,s,v=0}=T.f(), b=$('#tv-time i'), x=Math.max(0,Math.min(1,k)), c=x<.25?'low':x<.5?'mid':''; glisse(b,x,v); if(b.className!==c) b.className=c; const e=$('#tv-time b'), t=String(s??''); if(e.textContent!==t) e.textContent=t; if(s!=null&&s!==sec){ sec=s; if(s>0&&s<=5&&!T.muet) son.tic(s%2,s); } }
/* Mode télé allumé ou éteint */
let eteint=null; export const fluidite=oui=>{ surTele(oui); if(oui&&!eteint) eteint=fluide(gsap); else if(!oui&&eteint){ eteint(); eteint=null; } };
/* Images du jeu choisi et des joueurs, préparées pendant que le salon attend */
let chaud=''; function prepare(g,ids){ const k=g+ids.map(C.tete).join(''); if(chaud===k) return; chaud=k; chauffe(ids.map(C.tete).join('')+gameCard(g)+'url(assets/cards/back.webp)'+(g==='quiz'?THEMES.map(t=>Q.fond(t)+Q.image(t)).join(''):'')); }
setInterval(bat,100);
/* Joueurs en bas. f(pid) → {sc, st, hot, out} */
function bas(f=()=>({}),ids=order()){
  const w=$('#tv-bas'); if(enEquipes()&&ids.length){ w.className=''; return void poseBandeau(w,bandeau(f,{vies:C.room.config.game==='bombe',ids})); }
  const h=ids.map(p=>{ const o=f(p)||{}, off=C.isAway(p); return `<div class="tp${nom(p).length>6?' lg':''}${o.st==='check'?' fait':''}${o.hot?' hot':''}${o.out||off?' out':''}" data-p="${p}">${C.avatar(p,off?'wifi':'')}${o.st?`<i class="st ${o.st}">${icon(o.st)}</i>`:''}<div><b>${nom(p)}</b><span>${o.sc??((G().scores||{})[p]||0)}</span></div></div>`; }).join('');
  if(w._h===h) return; const av=new Set([...w.children].filter(e=>e.classList.contains('hot')||e.querySelector('.st')).map(e=>e.dataset.p)); w._h=h; w.innerHTML=h; w.style.setProperty('--n',ids.length); w.className=ids.length>10?'m9 m11':ids.length>8?'m9':ids.length>6?'m7':'';
  if(!calm()) w.querySelectorAll('.tp').forEach(e=>{ if((e.matches('.hot')||e.querySelector('.st'))&&!av.has(e.dataset.p)) gsap.fromTo(e.querySelector('.av'),{y:-22,scale:1.15},{y:0,scale:1,duration:.6,ease:'bounce.out',clearProps:'transform'}); });
}
/* Une question longue : le texte rétrécit jusqu'à tenir dans sa carte */
function tasse(){ B().querySelectorAll('.qp').forEach(e=>{ let k=1; e.style.setProperty('--k',1); while(k>.55&&e.scrollHeight>e.clientHeight+1){ k-=.05; e.style.setProperty('--k',k.toFixed(2)); } }); }
const suite=(t,at,ms)=>`<div class="tv-suite"><span>${t}</span><div><s data-at="${at}" data-ms="${ms}"></s></div></div>`;
function lance(b){ const s=b.querySelector('.tv-suite s'); if(!s) return; const k=Math.max(0,Math.min(1,1-(C.now()-s.dataset.at)/s.dataset.ms)); gsap.fromTo(s,{scaleX:k},{scaleX:0,duration:k*s.dataset.ms/1000,ease:'none'}); }
/* Blind Test à 4 choix : les propositions, puis les têtes de ceux qui ont trouvé */
const quatre=st=>`<ol class="tv4">${list(st.choix).map((x,i)=>`<li style="--c:${COL[i]}"><b>${esc(x.t)}</b>${x.a?`<small>${esc(x.a)}</small>`:''}</li>`).join('')}</ol>`;
const trouveurs=L=>`<h2>${L.length>1?L.length+' ont trouvé !':`${nom(L[0][0])}<br>a trouvé !`}</h2><div class="tv-oui">${L.map(([p,n])=>`<div>${C.avatar(p)}<b>${nom(p)}</b><em>+${n}</em></div>`).join('')}</div>`;
const grand=(p,t,sous='')=>`<div class="qui"><div class="tete">${C.tete(p)}</div><h2>${t}</h2>${sous?`<p>${sous}</p>`:''}</div>`;
const saute=(e,d=0)=>{ if(!e||calm()) return; gsap.fromTo(e,{y:90,scale:.4,opacity:0},{y:0,scale:1,opacity:1,duration:.8,delay:d,ease:'elastic.out(1,.55)'}); };

/* ── Bandeau du haut ── */
const NV=k=>LEVELS.find(l=>l[0]===k)[1];
function info(st){
  const r=C.room, g=r.g||{};
  if(st.phase==='armed') return '';
  if(st.game==='quiz') return `Question <b>${st.round+1}</b>/${list(g.rounds).length}`;
  if(st.game==='cine') return `Extrait <b>${st.round+1}</b>/${list(g.rounds).length}`;
  if(st.game==='intrus') return `Manche <b>${st.manche+1}</b>/${cfg(r,'intrusN')}`;
  if(st.game==='bombe') return `Bombe <b>${st.m+1}</b>`;
  if(st.game==='bac') return `Manche <b>${st.m+1}</b>/${list(g.L).length}`;
  if(st.game==='skyjo') return `Manche <b>${st.m+1}</b>`;
  if(st.phase.startsWith('h_')) return `Objectif <b>${(r.hitster||{}).target||10}</b> cartes`;
  return st.round!=null?`Titre <b>${st.round+1}</b>/${list(r.tracks).length}`:'';
}
export function haut(code){
  const st=C.room.state, g=(C.room.config||{}).game||'blindtest', salon=st.phase==='lobby', fini=['finished','h_end','x_end'].includes(st.phase);
  put($('#tv-jeu'),salon?'':`<i style="--c:${GAMES[g].c}"></i><b>${GAMES[g].nom}</b>${fini?'':`<span>${info(st)}</span>`}`);
  put($('#tv-code'),salon?'':`<span>Salon</span>${[...code].map((c,i)=>`<b style="--c:${RAYS[i%6]}">${c}</b>`).join('')}`);
}

/* ── Salon ── */
/* QR code en un seul tracé : une ligne par suite de modules noirs */
export function qr(texte){ const q=generate(texte), n=q.size; let d=''; for(let y=0;y<n;y++) for(let x=0;x<n;x++) if(q.get(x,y)){ let k=1; while(q.get(x+k,y)) k++; d+=`M${x} ${y}h${k}v1h-${k}z`; x+=k; } return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="QR code pour rejoindre le salon"><path d="${d}"/></svg>`; }
function salon(code,lien){
  const r=C.room, g=(r.config||{}).game||'blindtest', J=GAMES[g], N=r.night||{}, nuit=Object.keys(N).length>0, ids=actifs(), top=Math.max(1,...Object.values(N));
  vue('salon:'+code,`<div class="tv-qr"><h2>Scanne pour jouer</h2><div class="qr">${qr(lien)}</div><p>ou entre le code sur <b>${esc(lien.replace(/^https?:\/\//,'').replace(/\/?\?.*$/,''))}</b></p><div class="tv-c">${[...code].map((c,i)=>`<b style="--c:${RAYS[i%6]}">${c}</b>`).join('')}</div></div><div class="tv-choix"></div><div class="tv-ici"></div>`,b=>{ if(!calm()) gsap.fromTo(b.querySelectorAll('.tv-c b'),{rotationY:180,y:-50,opacity:0},{rotationY:0,y:0,opacity:1,duration:.6,stagger:.09,delay:.4,ease:'back.out(1.6)'}); });
  const ch=$b('.tv-choix'); if(ch._g!==g){ const deja=ch._g; ch._g=g; ch.innerHTML=`<div class="pile">${gameCard(g)}</div><div class="txt"><h2>${J.nom}</h2><p>${J.acc}</p><ul>${J.regles.slice(0,4).map(([i,x])=>`<li><i style="--c:${J.c}">${icon(i)}</i><span>${esc(x.replace('sur tous les téléphones','sur cet écran'))}</span></li>`).join('')}</ul></div>`; if(deja) son.carte();
    if(!calm()){ gsap.fromTo(ch.querySelector('.gc'),{rotationY:180,x:120,scale:.6},{rotationY:0,x:0,scale:1,duration:.8,ease:'back.out(1.5)'}); gsap.fromTo(ch.querySelectorAll('.txt>h2,.txt>p,li'),{x:50,opacity:0},{x:0,opacity:1,duration:.4,stagger:.06,delay:.15,ease:'power3.out'}); } }
  const w=$b('.tv-ici'), vus=w._v||new Set(), n=ids.length, E=nbEq(r); w.classList.toggle('eqt',!!E);
  const place=p=>`<div class="ts${C.isAway(p)?' off':''}" data-p="${p}">${C.avatar(p,C.isAway(p)?'wifi':p===r.hostId?'crown':'')}<b>${nom(p)}</b>${nuit?`<span class="${(N[p]||0)===top?'top':''}">${N[p]||0}</span>`:g==='quiz'?`<small>${NV((r.levels||{})[p]||'g')}</small>`:''}</div>`;
  if(put(w,E?Array.from({length:E},(_,k)=>`<section style="--c:${EQUIPES[k].c};--m:${Math.max(1,membres(r,k,ids).length)}"><header>${blason(k)}<b>${esc(nomEq(r,k))}</b></header><div>${membres(r,k,ids).map(place).join('')}</div></section>`).join(''):n?ids.map(place).join(''):`<p>${icon('users')}Les joueurs apparaîtront ici</p>`)) w.style.setProperty('--n',Math.max(n,1));
  prepare(g,ids); ids.forEach(p=>{ if(!vus.has(p)){ saute(w.querySelector(`[data-p="${p}"]`)); if(w._v) son.arrive(); } }); w._v=new Set(ids);
  temps(null); $('#tv-bas').innerHTML=''; $('#tv-bas')._h='';
}

/* ── Blind Test ── */
const EQ=Array.from({length:15},(_,i)=>`<s style="--c:${RAYS[i%6]};--d:-${((i*.37)%1).toFixed(2)}s;--t:${(.5+(i*.23)%.5).toFixed(2)}s"></s>`).join('');
const scene=()=>`<div class="tv-g"></div><div class="stage-wrap"><div class="rings"><s></s><s></s></div><div class="stage"></div></div><div class="tv-d"></div><div class="tv-eq">${EQ}</div>`;
const ecoute=on=>{ hero.listen(on); B().querySelector('.rings').classList.toggle('on',on); const e=$b('.tv-eq'); e&&e.classList.toggle('on',on); };
function arme(st,X){
  const hit=C.room.config.game==='hitster'; eclat(null); vue('son:'+st.armedAt,scene()); X.mystery($b('.stage'),'wait'+st.armedAt);
  const n=C.connected(), pr=n.filter(p=>(st.ready||{})[p]).length; met('.tv-g',`<h2>Montez le son !</h2><p>La musique sort de cet écran.</p>`); met('.tv-d',`<h2>${pr}/${n.length}</h2><p>prêts</p>`);
  bas(p=>({st:(st.ready||{})[p]?'check':'',sc:hit?'':0}),n);
}
function blind(st,X){
  const r=C.room, tr=list(r.tracks)[st.round], c=cardOf(tr), rev=st.phase==='reveal', P=actifs().filter(p=>!C.isAway(p)||st.buzzer&&st.buzzer.pid===p), pts=p=>((r.players||{})[p]||{}).score||0;
  const neuf=vue('bt:'+st.round,scene()); if(neuf) bl=''; const mode='classic';
  if(rev){ const t=THEME.playlists[c.pl], R=st.reveal||{}, w=R.winner, oui=Object.entries(R.gain||{}).filter(([p])=>(r.players||{})[p]).sort((a,b)=>b[1]-a[1]); if(bl!=='r'){ bl='r'; temps(null); ecoute(false); eclat(t.color,t.deep); met('.tv-g',w?grand(w.pid,`${esc(w.pseudo)}<br>a trouvé !`,'+10 points'):oui.length?trouveurs(oui):`<h2>${R.error?'Vidéo indisponible':'Personne<br>n’a trouvé'}</h2>`); const grandClip=!R.error, W=$b('.stage-wrap'), av=W.getBoundingClientRect(); B().classList.toggle('rev',grandClip); met('.tv-d',`${grandClip?'<div class="tv-clip"><div></div></div>':`<h2>${esc(c.t)}</h2><p>${esc(c.a)}</p><strong>${c.y}</strong>`}${suite(st.round+1<list(r.tracks).length?'Titre suivant':'Classement final',st.revealAt||C.now(),1e4)}`);
      lance(B()); X.unveil($b('.stage'),'g'+st.round,c,mode);
      /* La carte se retourne au centre, puis se range à droite et laisse sa place au clip */
      if(grandClip){ const ap=W.getBoundingClientRect(); if(!calm()) gsap.fromTo(W,{x:av.left+av.width/2-ap.left-ap.width/2,y:av.top+av.height/2-ap.top-ap.height/2,scale:Math.min(1.5,av.width/ap.width)},{x:0,y:0,scale:1,duration:.6,delay:1.15,ease:'power3.inOut'}); X.clipGrand('.tv-clip>div',1.35); } saute($b('.tv-g .tete'),.2); if(!R.error) setTimeout(()=>w||oui.length?son.bon():son.rate(),620); if(w||oui.length){ setTimeout(()=>confetti(150,[t.deep,'#FFF4DF',...t.ways[c.way]]),500); } } }
  else {
    eclat(null); X.mystery($b('.stage'),'g'+st.round,c,mode); ecoute(st.phase!=='preload'); const bz=st.phase==='buzzed'&&st.buzzer;
    if(bz){ if(bl!=='b'+bz.at){ bl='b'+bz.at; met('.tv-g',grand(bz.pid,`${esc(bz.pseudo)} a buzzé !`)); saute($b('.tv-g .tete')); met('.tv-d','<h2>Alors ?</h2><p>Réponds sur ton téléphone</p>'); son.buzz(); jusqua(st.answerDeadline,2e4); } }
    else { const pub=C.enPub(), e0='j'+st.phase+pub; if(bl!==e0){ bl=e0; ecoute(st.phase!=='preload'&&!pub); met('.tv-g',pub?'<h2>Pub YouTube</h2>':st.phase==='preload'?'<h2>Nouvelle carte</h2>':st.choix?'<h2>Écoute…</h2><p>Choisis sur ton téléphone</p>':'<h2>Écoute…</h2>'); met('.tv-d',pub?'<h2>La musique</h2><p>arrive juste après</p>':st.phase==='preload'?'':st.choix?quatre(st):`<h2>…et buzze !</h2><p>${st.requiredField?(st.requiredField==='titre'?'Titre exigé':'Artiste exigé'):'Titre ou artiste'}</p>`);
      temps(()=>{ const s=C.room.state; let e=s.playedMs||0; if(s.phase==='playing') e+=Math.max(0,C.now()-s.segAt); return {k:1-e/(s.clipMs||1),v:s.phase==='playing'&&C.now()>=s.segAt?1/(s.clipMs||1):0}; }); } }
  }
  bas(p=>({sc:pts(p),hot:st.buzzer&&st.buzzer.pid===p||rev&&st.reveal&&(st.reveal.gain||{})[p]||rev&&st.reveal&&st.reveal.winner&&st.reveal.winner.pid===p,out:(st.blocked||{})[p]||(st.passed||{})[p],st:(st.blocked||{})[p]?'x':(st.passed||{})[p]?'question':!rev&&(st.reps||{})[p]?'check':''}),P);
}
let bl='';

/* ── Hitster ── */
function hitster(st,X){
  const h=C.room.hitster||{}, a=list(h.order)[h.turnIdx], c=deckCard(h.current), k='h'+h.deckPos, rev=st.phase==='h_reveal', R=st.reveal||{};
  const neuf=vue('hs:'+h.deckPos,`<div class="stage-wrap"><div class="rings"><s></s><s></s></div><div class="stage"></div></div><div class="hs"><div class="tour"></div><div class="dit"></div><div class="lt2"></div></div>`); if(neuf) bl='';
  const L=ligne(C.room,rev?R.pid:a), E=nbEq(C.room), eqp=p=>E?`<p class="de" style="--c:${C.color(p)}">${blason(eqDe(C.room,p))}${esc(nomEq(C.room,eqDe(C.room,p)))}</p>`:'', w=$b('.lt2'), kl=L.join()+rev; if(w._k!==kl){ w._k=kl; w.innerHTML=''; const ran=L.length>6?2:1; w.style.setProperty('--n',Math.ceil(L.length/ran)); w.classList.toggle('deux',ran>1); w.parentElement.classList.toggle('serre',ran>1); L.forEach(i=>{ const e=mini(deckCard(i),'hitster'); if(rev&&R.correct&&i===h.current) e.classList.add('neuve'); w.append(e); }); if(neuf&&!calm()) gsap.fromTo(w.children,{y:60,rotation:8,opacity:0},{y:0,rotation:0,opacity:1,duration:.45,stagger:.05,ease:'back.out(1.5)',clearProps:'transform,opacity'}); }
  if(rev){ if(bl!=='r'){ bl='r'; const t=THEME.playlists[c.pl]; ecoute(false); if(!R.skipped) eclat(t.color,t.deep);
      met('.tour',R.skipped?`<h2>${R.why==='error'?'Vidéo indisponible':R.why==='away'?`${nom(R.pid)} est parti`:'Carte passée'}</h2>`:`${C.avatar(R.pid)}<h2>${nom(R.pid)} ${R.correct?'a bien placé !':'s’est trompé'}</h2>${eqp(R.pid)}`); met('.dit',`<strong>${R.y}</strong><span>${esc(R.t)}<small>${esc(R.a)}</small></span>`);
      if(X.unveil($b('.stage'),k,c,R.skipped?'hitster':'hitster clip')&&!R.skipped) X.clip(); const n=$b('.neuve'); if(n&&!calm()) gsap.fromTo(n,{scale:0,rotation:-40,y:-80},{scale:1,rotation:0,y:0,duration:.8,delay:1.1,ease:'back.out(1.8)'});
      if(R.correct){ setTimeout(()=>{ son.bon(); confetti(130,[t.deep,'#FFF4DF',...t.ways[c.way]]); },1000); } else if(!R.skipped) setTimeout(()=>{ son.rate(); hero.shake(); },1050); } }
  else { eclat(null); X.mystery($b('.stage'),k,c,'hitster clip'); ecoute(st.phase==='h_play'); const abs=C.isAway(a);
    met('.tour',`${C.avatar(a)}<h2>Au tour de ${nom(a)}</h2>${eqp(a)}`); met('.dit',`<p>${abs?'N’est plus connecté, on passe son tour':st.phase==='h_play'?'De quelle année est ce titre ?':st.phase==='h_placing'?'La carte se place sur son téléphone…':C.enPub()?'Pub YouTube : la musique arrive juste après':'Nouvelle carte'}</p>${h.finalRound?`<em>${icon('flag')}Dernier tour : ${E?'l’équipe '+esc(nomEq(C.room,eqDe(C.room,list(h.order)[h.finalRound.triggerIdx]))):nom(list(h.order)[h.finalRound.triggerIdx])} a atteint l’objectif</em>`:''}`); }
  bas(p=>({hot:p===(rev?R.pid:a),sc:`${((h.timelines||{})[p]||[]).length}/${h.target||10}`}),E?actifs():list(h.order));
}

/* ── Le Quiz : le même thème, puis une carte par niveau présent ── */
const niveaux=()=>LEVELS.map(l=>l[0]).filter(k=>order().some(p=>Q.lv(p)===k));
const COL=['var(--pink)','var(--yellow)','var(--cyan)','var(--green)'];
function quiz(st){
  const g=G(), r=Q.round(st), n=st.round, f=Q.form(r), N=niveaux(), look=Q.LOOK[r.t], rep=st.phase==='x_r', gain=st.gain||{}, q=k=>Q.quest(r,N.length?order().find(p=>Q.lv(p)===k):'');
  const tetes=(k,rr)=>`<span class="qp-t">${order().filter(p=>Q.lv(p)===k).map(p=>`<span class="${rr?(gain[p]?'oui':'non'):Q.sent(n,p)?'oui':''}">${C.avatar(p,rr?(gain[p]?'check':'x'):Q.sent(n,p)?'check':'')}</span>`).join('')}</span>`;
  const carte=k=>`<article class="qp${rep&&!q(k).x?" sx":""}" data-k="${k}" style="--tc:${look[1]}"><header>${Q.image(r.t)}<b>${N.length>1?NV(k):themeName(r.t)}</b><div></div></header><p class="qq"><span>${entier(q(k).q)}</span></p>${rep?`<p class="bon">${icon('check')}<span>${esc(q(k).r[0])}</span></p>${q(k).x?`<p class="x">${esc(q(k).x)}</p>`:''}`:f==='qcm'?`<ol class="qo">${list(r.o).map((x,i)=>`<li style="--c:${COL[i]}"><i>${'ABCD'[i]}</i><span>${entier(q(k).r[x])}</span></li>`).join('')}</ol>`:f==='ecrit'?`<p class="mode">${icon('pencil')}Écris ta réponse</p>`:`<p class="mode trois"><b style="--c:var(--cyan)">Duo<small>5 pts</small></b><b style="--c:var(--yellow)">Carré<small>10 pts</small></b><b style="--c:var(--pink)">Cash<small>20 pts</small></b></p>`}</article>`;
  if(!rep){
    vue('q:'+n,`<div class="roue" style="--tc:${look[1]}">${THEMES.map(t=>`<div data-t="${t}" style='${Q.fond(t)}'>${Q.image(t)}<b>${themeName(t)}</b></div>`).join('')}</div><div class="qs n${N.length}" hidden>${N.map(carte).join('')}</div>`,b=>{
      const attend=st.at-C.now(), la=()=>b.contains(R), at=(ms,fn)=>setTimeout(()=>la()&&fn(),Math.max(0,ms)), R=b.querySelector('.roue'), S=b.querySelector('.qs'), L=t=>R.querySelector(`[data-t="${t}"]`);
      const pose=()=>{ L(r.t).style.zIndex=99; R.classList.add('fixe'); };
      if(calm()||attend<Q.ARRET+900) pose(); else { const D=[90,90,95,100,110,125,150,190,250,340], a=THEMES.indexOf(r.t); let i=0; L(THEMES[(a+THEMES.length*2-D.length)%THEMES.length]).style.zIndex=1;
        const va=()=>{ if(!la()) return; const e=L(THEMES[(a+THEMES.length*2-D.length+i+1)%THEMES.length]); e.style.zIndex=i+2; gsap.fromTo(e,{yPercent:-101},{yPercent:0,duration:Math.min(.2,D[i]/1000),ease:'power2.out'}); son.cran(i); if(++i<D.length) setTimeout(va,D[i]); else at(200,()=>{ pose(); son.revele(); gsap.fromTo(R,{scale:1.16},{scale:1,duration:.7,ease:'elastic.out(1.1,.4)'}); confetti(80,[look[1],'#FFF4DF']); }); }; at(attend-Q.ARRET-1950,va); }
      at(attend-Q.TOURNE,()=>{ son.retourne(); const montre=()=>{ R.hidden=true; S.hidden=false; tasse(); if(!calm()) gsap.fromTo(S.children,{rotationY:-90,scale:.8},{rotationY:0,scale:1,duration:.6,stagger:.12,ease:'back.out(1.4)',clearProps:'transform'}); }; calm()||attend<Q.TOURNE?montre():gsap.to(R,{rotationY:90,scale:.9,duration:.28,ease:'power2.in',onComplete:montre}); });
      at(attend,()=>S.classList.add('go')); });
    jusqua(st.at+Q.TIME[f],Q.TIME[f],{muet:false}); B().querySelectorAll('.qp').forEach(e=>put(e.querySelector('header div'),tetes(e.dataset.k)));
    bas(p=>({st:Q.sent(n,p)?'check':''}));
  } else {
    const oui=order().filter(p=>gain[p]);
    vue('r:'+n,`<div class="qs rep n${N.length}">${N.map(carte).join('')}</div>${suite(n+1<list(g.rounds).length?'Question suivante':'Classement final',st.at,Q.showFor(r,n))}`,b=>{ tasse(); lance(b); oui.length?son.bon():son.rate(); if(oui.length) setTimeout(()=>confetti(120,[look[1],'#FFC91F','#FFF4DF']),300); });
    B().querySelectorAll('.qp').forEach(e=>put(e.querySelector('header div'),tetes(e.dataset.k,true))); bas(p=>({hot:!!gain[p],sc:`${(g.scores||{})[p]||0}${gain[p]?`<em>+${gain[p]}</em>`:''}`}));
  }
}

/* ── Ciné Quiz : l'extrait en grand, les joueurs à droite ; à la réponse, la carte du film à côté de l'extrait ── */
function cine(st,X){
  const g=G(), n=st.round||0, N=list(g.rounds).length, arm=st.phase==='armed', P=order();
  if(st.phase!=='x_cr'){
    vue(arm?'cine:son':'cine:'+n,K.cadre(arm?'Montez le son !':`Extrait ${n+1}`)); X.ecran('#tv-body .ec',true); const am=$b('.amorce b'), mot=arm?'Montez le son !':C.enPub()?'Pub YouTube, l’extrait arrive':`Extrait ${n+1}`; if(am.textContent!==mot) am.textContent=mot;
    st.phase==='x_c'?jusqua(st.at+K.TIME[K.mode()],K.TIME[K.mode()],{muet:true}):temps(null);
    return bas(p=>({st:(arm?(st.ready||{})[p]:st.phase==='x_c'&&K.sent(n,p))?'check':''}),P);
  }
  const r=K.round(st), gain=st.gain||{}, oui=P.filter(p=>gain[p]);
  if(vue('ciner:'+n,`${K.cadre('')}<div class="flip"><div class="flip-in"><div class="gc back" aria-hidden="true"></div>${K.carte(r.c)}</div></div><div class="crs" style="--n:${P.length>6?Math.ceil(P.length/2):P.length}"></div>${suite(n+1<N?'Extrait suivant':'Classement final',st.at,K.showFor(r,n))}`,b=>{ b.classList.toggle('deux',P.length>6); lance(b); turn(b.querySelector('.flip'),true,350); setTimeout(()=>{ oui.length?son.bon():son.rate(); oui.length&&confetti(130,[GAMES.cine.c,'#FFC91F','#FFF4DF']); },700); })) X.ecran('#tv-body .ec',true);
  met('.crs',P.slice().sort((a,b)=>(gain[b]||0)-(gain[a]||0)).map(p=>{ const a=K.sent(n,p); return `<div class="${gain[p]?'ok':''}">${C.avatar(p)}<p><b>${nom(p)}</b><small>${gain[p]?a.w==null?'4 choix':'Écrit':K.dit(r,a)}</small></p><em>${gain[p]?'+'+gain[p]:''}</em></div>`; }).join('')); bas(()=>({}),[]);
}

/* ── L'Intrus : aucun mot avant la fin de la manche ── */
function intrus(st){
  const g=G(), m=st.manche, tk=`m${m}t${st.tour}`, sorti=p=>(g.out||{})[p], ind=p=>{ const r=[]; for(let i=0;i<=(st.tour??0);i++){ const c=((g.clues||{})[`m${m}t${i}`]||{})[p]; if(c) r.push(c===true?'':c); } return r; };
  if(st.phase==='x_see'){ const s=g.seen||{}; vue('see:'+m,`<div class="secrets">${[0,1,2].map(()=>flip(face('intrus','?'))).join('')}</div><div class="cote"><h2>Regarde ton mot en secret</h2><p>Il est sur ton téléphone. Presque tout le monde a le même. L’intrus en a un autre.</p></div>`,()=>son.carte()); jusqua(st.at+SEE,SEE,{muet:true}); bas(p=>({st:s[p]?'check':''})); return; }
  if(st.phase==='x_clue'){ const sp=speakers(), p=sp[st.i]; if(!p) return; vue(`clue:${m}:${st.tour}`,`<div class="tv-g"></div><div class="indices"></div>`);
    if($b('.tv-g')._p!==p){ $b('.tv-g')._p=p; met('.tv-g',grand(p,`${nom(p)}, un indice !`,'Sans dire ton mot')); saute($b('.tv-g .tete')); son.tour(); }
    met('.indices',sp.map((q,i)=>{ const c=ind(q); return `<div class="${i===st.i?'la':''}">${C.avatar(q)}<b>${nom(q)}</b><span>${c.length?(c.filter(Boolean).map(esc).join(', ')||icon('check')):i===st.i?'…':''}</span></div>`; }).join('')); jusqua(st.at+CLUE,CLUE,{muet:true}); bas(q=>({hot:q===p,out:sorti(q)})); return; }
  if(st.phase==='x_vote'){ const v=(g.votes||{})[tk]||{}, A=alive(); vue(`vote:${m}:${st.tour}`,`<h2 class="gros">Qui est l’intrus ?</h2><div class="suspects" style="--n:${A.length}">${A.map(p=>`<div style="--c:${C.color(p)}"><div class="tete">${C.tete(p)}</div><b>${nom(p)}</b><span>${ind(p).filter(Boolean).map(esc).join(', ')}</span></div>`).join('')}</div>`,()=>son.tour()); jusqua(st.at+VOTE,VOTE,{muet:true}); bas(p=>({st:v[p]?'check':'',out:sorti(p)})); return; }
  if(st.phase==='x_out'){ const p=st.pid, nn=st.n||{}, v=(g.votes||{})[tk]||{};
    vue(`out:${m}:${st.tour}`,`<div class="tv-g">${p?grand(p,`${nom(p)} sort`):'<h2>Égalité</h2><p>Personne ne sort</p>'}</div>${flip(face('intrus',p?(st.i?'C’était l’intrus !':'Ce n’était pas l’intrus'):'On refait un tour'),'')}<div class="indices">${Object.keys(nn).sort((a,b)=>nn[b]-nn[a]).map(x=>`<div>${C.avatar(x)}<b>${nom(x)}</b><span class="vs">${Object.keys(v).filter(y=>v[y]===x).map(y=>C.avatar(y)).join('')}</span></div>`).join('')}</div>${suite('La suite',st.at,OUT)}`,b=>{ lance(b); saute(b.querySelector('.tete')); turn(b.querySelector('.flip'),true,900); setTimeout(()=>{ if(!p) return; st.i?son.bon():son.rate(); if(st.i) confetti(140,[GAMES.intrus.c,'#FFF4DF','#FFC91F']); },1100); }); bas(q=>({out:sorti(q)})); return; }
  if(st.phase==='x_won'){ const who=order().filter(isI), s=who.length>1, gain=st.gain||{}, i=st.side==='i';
    vue('won:'+m,`<div class="tv-g"><div class="tete duo" style="--n:${who.length}">${who.map(p=>`<div>${C.tete(p)}</div>`).join('')}</div><h2>${i?`${duo(who)} ${s?'ont':'a'} trompé tout le monde !`:`${s?'Les intrus étaient':'L’intrus était'} ${duo(who)}`}</h2></div><div class="mots">${flip(face('intrus',g.mots.n,{tag:'Le mot'}))}${flip(face('intrus',g.mots.i,{tag:s?'Les intrus':'L’intrus'}))}</div>${suite(m+1<cfg(C.room,'intrusN')?'Manche suivante':'Classement final',st.at,WON)}`,b=>{ lance(b); saute(b.querySelector('.tete')); b.querySelectorAll('.flip').forEach((f,k)=>turn(f,true,400+k*450)); setTimeout(()=>{ i?son.rate():son.bon(); confetti(150,[GAMES.intrus.c,'#FFF4DF','#FFC91F']); },900); }); bas(p=>({hot:!!gain[p],sc:`${(g.scores||{})[p]||0}${gain[p]?`<em>+${gain[p]}</em>`:''}`})); }
}

/* ── La Bombe : le tic-tac s'entend, le temps ne s'affiche jamais ── */
function bombe(st){
  const cat=CATEGORIES[st.cat], jb=()=>bas(p=>({hot:st.phase!=='x_cat'&&p===st.holder,out:lives(p)<=0,sc:hearts(lives(p))}));
  if(st.phase==='x_cat'){ vue('cat:'+st.m,`<div class="cote d"><h2>Catégorie</h2><p>${nom(st.holder)} commence</p></div>${flip(face('bombe',cat))}<div class="cote"></div>`,b=>{ son.carte(); turn(b.querySelector('.flip'),true,700); }); return jb(); }
  if(st.phase==='x_tick'){ vue('tick:'+st.m,`<p class="cat">${esc(cat)}</p><div class="bombe"><i class="halo"></i>${emblem('bombe')}</div><div class="tient"></div><p class="wl"></p>`,()=>fuse(st.m,'#tv-body .halo'));
    const t=$b('.tient'); if(t._p!==st.holder+st.n){ const deja=t._p; t._p=st.holder+st.n; put(t,`<div class="tete">${C.tete(st.holder)}</div><h2>${nom(st.holder)}</h2>`); saute(t.querySelector('.tete')); if(deja){ son.passe(); if(!calm()) gsap.fromTo('#tv-body .bombe .gc-em',{x:-220,y:-120,rotation:-50,scale:.7},{x:0,y:0,rotation:0,scale:1,duration:.5,ease:'back.out(1.8)'}); } }
    met('.wl',list(st.words).slice(-7).map((x,i,a)=>`<span class="${i===a.length-1?'new':''}">${esc(x.w)}</span>`).join('')); return jb(); }
  if(st.phase==='x_boom'){ const p=st.holder; vue('boom:'+st.m,`<h2 class="boum" data-t="BOUM !">BOUM !</h2><div class="qui"><div class="tete">${C.tete(p)}</div><h2>${enEquipes()?`${nom(p)} tenait la bombe`:`${nom(p)} ${st.n?'perd une vie':'est éliminé'}`}</h2><p>${hearts(st.n)}</p>${enEquipes()?`<p class="de" style="--c:${C.color(p)}">${blason(eqDe(C.room,p))}${esc(nomEq(C.room,eqDe(C.room,p)))} : ${st.n?'une vie de moins':'équipe éliminée'}</p>`:''}</div>${suite('La suite',st.at,BOOM)}`,b=>{ lance(b); son.boum(); confetti(170,['#FF7A1A','#FFC91F','#FF5A5A','#FFF4DF']); if(!calm()){ gsap.fromTo(b.querySelector('.boum'),{scale:.1,rotation:-30},{scale:1,rotation:-6,duration:.7,ease:'elastic.out(1,.45)'}); gsap.fromTo('#screen-tele',{x:-24},{x:0,duration:.8,ease:'elastic.out(1,.2)',clearProps:'transform'}); } }); jb(); }
}

/* ── Le Bac ── */
function bac(st){
  const g=G(), m=st.m, l=list(g.L)[m], cats=list((g.cats||{})['m'+m]);
  const cinq=`<div class="cinq">${cats.map(c=>`<div><img src="${catUrl(c)}" alt="" width="300" height="300"><b>${BAC[c]}</b></div>`).join('')}</div>`;
  if(st.phase==='x_letter'){ vue('letter:'+m,`<div class="cote d"><h2>La lettre est…</h2></div>${flip(face('bac',l,{cls:'letter'}))}<div class="cote"></div>`,b=>{ son.carte(); turn(b.querySelector('.flip'),true,900); setTimeout(()=>son.tour(),950); }); return bas(); }
  if(st.phase==='x_write'){ const d=(g.done||{})['m'+m]||{}; vue('write:'+m,`<div class="lettre">${l}</div><div class="cote"><h2></h2><p></p></div>${cinq}`); const h=$b('.cote'), k=st.stop||'';
    if(h._k!==k){ h._k=k; h.classList.toggle('stop',!!k); put(h.querySelector('h2'),k?`Stop de ${nom(k)} !`:`Cinq mots en ${l}`); put(h.querySelector('p'),k?'Plus que 10 secondes':'Écrivez sur vos téléphones. Le premier qui a fini dit stop.'); if(k){ son.alarme(); if(!calm()) gsap.fromTo(h,{scale:.6,rotation:-4},{scale:1,rotation:0,duration:.7,ease:'elastic.out(1,.5)'}); } }
    jusqua(st.end,st.stop?STOP:WRITE); return bas(p=>({st:d[p]?'check':''})); }
  if(st.phase==='x_check'){ const c=st.c, o=(g.ok||{})[`m${m}c${c}`]||{}, no=(g.no||{})[`m${m}c${c}`]||{}; vue(`check:${m}:${c}`,`<div class="cat2"><div class="lettre">${l}</div><img src="${catUrl(cats[c])}" alt="" width="300" height="300"><h2>${BAC[cats[c]]}</h2><p>Contestez sur vos téléphones</p></div><div class="reps${order().length>4?" n5":""}${[5,6].includes(order().length)?" n6":""}" style="--n:${order().length}"></div>`,()=>son.carte());
    const w=$b('.reps'), av=w._r; const ref=[]; put(w,order().map(p=>{ const k=mark(m,c,p,l), t=words(m,p)['c'+c]||'', n=Object.keys(no[p]||{}).length; if(k.k==='refus') ref.push(p); return `<div class="${k.n?'ok':k.k==='vide'?'vide':'ko'}" data-p="${p}" style="--c:${C.color(p)}"><span class="hd">${C.tete(p)}</span>${k.k==='refus'?'<span class="tam">Refusé</span>':''}<b class="${[...t].length>14?'lg':[...t].length>9?'md':''}">${esc(t||'Rien')}</b><small>${nom(p)}${k.k==='meme'?', même réponse':k.k==='lettre'?', mauvaise lettre':''}${n?`, ${n} contre`:''}</small><i>${k.n?'+'+k.n:'0'}</i></div>`; }).join(''));
    if(!calm()){ if(!av) gsap.fromTo(w.children,{y:80,rotation:i=>i%2?6:-6,opacity:0},{y:0,rotation:0,opacity:1,duration:.55,stagger:.1,delay:.1,ease:'back.out(1.6)',clearProps:'transform,opacity'}); else ref.filter(p=>!av.includes(p)).forEach(p=>gsap.fromTo(w.querySelector(`[data-p="${p}"] .tam`),{scale:2.6,opacity:0},{scale:1,opacity:1,duration:.28,ease:'power3.in',onComplete:()=>son.tampon()})); } w._r=ref;
    jusqua(st.at+CHECK,CHECK,{muet:true}); return bas(p=>({st:o[p]?'check':''})); }
  if(st.phase==='x_sum'){ const gain=st.gain||{}, top=Math.max(0,...Object.values(gain)), best=order().filter(p=>top&&gain[p]===top);
    vue('sum:'+m,`<div class="tv-g"><div class="tete duo" style="--n:${Math.min(3,best.length)}">${best.slice(0,3).map(p=>`<div>${C.tete(p)}</div>`).join('')}</div><h2>${best.length?`Meilleure manche : ${duo(best)}`:'Personne ne marque'}</h2></div><div class="indices">${order().slice().sort((a,b)=>(gain[b]||0)-(gain[a]||0)).map(p=>`<div>${C.avatar(p)}<b>${nom(p)}</b><span>${[0,1,2,3,4].map(c=>words(m,p)['c'+c]).filter(Boolean).map(esc).join(', ')}</span><em>+${gain[p]||0}</em></div>`).join('')}</div>${suite(m+1<list(g.L).length?'Lettre suivante':'Classement final',st.at,SUM)}`,b=>{ lance(b); saute(b.querySelector('.tete')); if(best.length){ son.bon(); confetti(140,[GAMES.bac.c,'#FFC91F','#FFF4DF']); } }); bas(); }
}

/* X : cartes 3D et clip, fournis par main.js. Rend faux si l'écran n'est pas celui de la télé */
export function rendre(st,X){
  const p=st.phase, x=p.startsWith('x_'), musique=!x&&p!=='lobby', film=st.game==='cine'; $('#screen-tele').classList.toggle('cine',film&&p!=='lobby'); $('#screen-tele').classList.toggle('rep',p==='x_cr');
  if(!musique) eclat(null);
  if(p==='lobby') salon(X.code,X.lien); else if(film) cine(st,X); else if(p==='armed') arme(st,X); else if(p.startsWith('h_')) hitster(st,X); else if(!x) blind(st,X);
  else ({quiz,intrus,bombe,bac})[st.game](st);
}
