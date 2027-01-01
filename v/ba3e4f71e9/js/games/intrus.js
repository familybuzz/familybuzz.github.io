/* L'INTRUS : mot commun, un ou deux joueurs avec un mot proche. Indices, vote, élimination. */
import {C,G,$,GAMES,list,order,playing,here,gone,shuffle,draw,step,begin,addScores,view,put,act,chips,myScore,strip,clock,face,flip,turn,hold,nextBar,runNext,verdict,nm,plural,norm,icon,son} from './socle.js';
import {cfg} from './liste.js';
import {PAIRES} from './mots.js';
import {confetti} from '../fx.js';
export const SEE=45000, CLUE=60000, VOTE=60000, OUT=8000, WON=15000;
const MAX=6;
export const alive=()=>order().filter(p=>!(G().out||{})[p]);
export const isI=p=>!!(G().intrus||{})[p];
const word=p=>isI(p)?G().mots.i:G().mots.n;
const turnKey=st=>`m${st.manche}t${st.tour}`;
const written=()=>cfg(C.room,'voix')==='ecrit';
/* Nouvelle manche : mots, intrus et ordre de parole */
function deal(manche,ids){
  const up={}, [k]=draw('intrus',1,PAIRES.length,up), p=shuffle(PAIRES[k]), intrus={}; shuffle(ids).slice(0,ids.length>=7?2:1).forEach(x=>intrus[x]=true);
  return {up,g:{mots:{n:p[0],i:p[1]},intrus,out:null,clues:null,votes:null,seen:null,parole:shuffle(ids)}};
}
export const speakers=()=>list(G().parole).filter(p=>!(G().out||{})[p]);
/* Fin de manche ? 'n' : les autres gagnent, 'i' : l'intrus gagne */
function winner(out,tour){ const a=order().filter(p=>!out[p]), i=a.filter(isI).length; return !i?'n':i>=a.length-i||tour>=MAX?'i':null; }
function won(st,side){ const gain={}; order().forEach(p=>{ if(isI(p)===(side==='i')&&!((G().out||{})[p]||{}).parti) gain[p]=side==='i'?20:10; }); step({phase:'x_won',manche:st.manche,at:C.now(),side,gain},addScores(gain)); }

export const intrus={
  start(){ const ids=C.connected(), {up,g}=deal(0,ids); begin(g,{phase:'x_see',manche:0,at:C.now()},up); },
  referee(st,t){
    const g=G();
    // un joueur parti sort de la manche ; si c'était l'intrus, les autres gagnent
    if(['x_see','x_clue','x_vote'].includes(st.phase)){
      const left=alive().filter(p=>gone(p,20000)); if(left.length){ const up={}, out={...(g.out||{})}; left.forEach(p=>{ out[p]={parti:true}; up['g/out/'+p]={parti:true}; }); const w=winner(out,st.tour||0); if(w){ Object.assign(g,{out}); C.roomRef.update(up); return won(st,w); } C.roomRef.update(up); return; }
    }
    if(st.phase==='x_see'){ const s=g.seen||{}, on=alive().filter(here); if(t-st.at>SEE||(on.length&&on.every(p=>s[p]))) step({phase:'x_clue',manche:st.manche,tour:0,i:0,at:t}); }
    else if(st.phase==='x_clue'){
      const sp=speakers(), p=sp[st.i], c=((g.clues||{})[turnKey(st)]||{})[p];
      if(!p) return step({phase:'x_vote',manche:st.manche,tour:st.tour,at:t});
      if(c||t-st.at>CLUE||gone(p,5000)) step({phase:'x_clue',manche:st.manche,tour:st.tour,i:st.i+1,at:t},c?{}:{[`g/clues/${turnKey(st)}/${p}`]:'…'});
    }
    else if(st.phase==='x_vote'){
      const v=(g.votes||{})[turnKey(st)]||{}, on=alive().filter(here);
      if(t-st.at>VOTE||(on.length&&on.every(p=>v[p]))){
        const n={}; alive().forEach(p=>{ if(v[p]) n[v[p]]=(n[v[p]]||0)+1; }); const best=Math.max(0,...Object.values(n)), top=Object.keys(n).filter(p=>n[p]===best);
        const pid=top.length===1?top[0]:null; step({phase:'x_out',manche:st.manche,tour:st.tour,at:t,pid,i:pid?isI(pid):null,n},pid?{['g/out/'+pid]:{tour:st.tour}}:{});
      }
    }
    else if(st.phase==='x_out'){ if(t-st.at>OUT) this.next(st); }
    else if(st.phase==='x_won'){ if(t-st.at>WON) this.next(st); }
  },
  next(st){
    if(st.phase==='x_out'){ const w=winner(G().out||{},st.tour+1); w?won(st,w):step({phase:'x_clue',manche:st.manche,tour:st.tour+1,i:0,at:C.now()}); }
    else if(st.phase==='x_won'){
      const ids=order().filter(p=>!gone(p,20000)); if(st.manche+1>=cfg(C.room,'intrusN')||ids.length<3) return C.end();
      const {up,g}=deal(st.manche+1,ids); for(const k in g) up['g/'+k]=g[k]; up['g/order']=ids; step({phase:'x_see',manche:st.manche+1,at:C.now()},up);
    }
  },
  render(st){
    const g=G(), inn=playing(), out=(g.out||{})[C.me], m=st.manche, tk=turnKey(st), n=cfg(C.room,'intrusN');
    chips(`${icon('eye')}Manche <b>${m+1}</b>/${n}`,myScore());
    const secret=c=>flip(face('intrus',word(C.me)),c+' hold',`role="button" tabindex="0" aria-pressed="false" aria-label="Maintenir pour voir ton mot"`);
    if(st.phase==='x_see'){
      const s=g.seen||{};
      view('see:'+m,inn?`<h2 class="h center">Ton mot secret</h2>${secret('big')}<p class="hint center">Maintiens la carte pour voir ton mot. Cache ton écran !</p><button class="btn pink" id="x-seen" disabled>${icon('check')}J'ai vu mon mot</button>`:`<p class="wait">${icon('eye')}Tu regardes cette partie</p>`,b=>{ son.carte(); hold(b.querySelector('.hold'),()=>{ const k=$('#x-seen'); if(k&&!k._ok){ k._ok=1; k.disabled=false; } }); });
      const k=$('#x-seen'); if(k){ act('#x-seen',()=>{ k.disabled=true; C.roomRef.child(`g/seen/${C.me}`).set(true); }); if(s[C.me]) k.disabled=true; }
      const c=order().filter(p=>s[p]).length; C.say('#x-state','users',`${c} sur ${order().length} prêts`); clock(st.at+SEE,SEE,{quiet:true}); strip(p=>({st:s[p]?'check':''})); return;
    }
    const clues=p=>{ const r=[]; for(let i=0;i<=(st.tour??MAX);i++){ const c=((g.clues||{})[`m${m}t${i}`]||{})[p]; if(c) r.push(c===true?'✓':c); } return r; };
    if(st.phase==='x_clue'){
      const p=speakers()[st.i], mine=p===C.me, w=written();
      view(`clue:${m}:${st.tour}`,`<div class="who-turn"></div><div class="split">${inn?`<div class="mini-w">${secret('mini')}<p class="hint center">Maintiens pour revoir ton mot</p></div>`:''}<div class="panel cl"></div></div><div class="xact"></div>`,b=>hold(b.querySelector('.hold')));
      if(!p) return; put('.who-turn',`${C.avatar(p)}<h2 class="h">${mine?'À toi : donne un indice !':`${C.esc(C.pseudoOf(p))} donne un indice`}</h2>`);
      put('.cl',speakers().map((q,i)=>{ const c=clues(q); return `<div class="rr${i===st.i?' hot':''}">${C.avatar(q)}<div><b>${nm(q)}</b><small class="clue">${c.length?C.esc(c.join(', ')):i===st.i?'…':''}</small></div></div>`; }).join(''));
      const e=$('#x-body .xact'), k=mine+tk+w; if(e._k!==k){ e._k=k; e.innerHTML=!mine?`<p class="hint center">${w?'Chacun écrit un indice à son tour.':'Écoutez bien son indice.'} Le mot lui-même est interdit.</p>`:w?`<form class="ans-line"><input aria-label="Ton indice" placeholder="Ton indice" maxlength="24" autocomplete="off" enterkeyhint="send"><button class="mic send" aria-label="Envoyer">${icon('send')}</button></form>`:`<button class="btn pink">${icon('check')}J'ai dit mon indice</button>`;
        if(mine){ son.tour(); if(navigator.vibrate) navigator.vibrate([30,50,30]); const send=v=>{ const s=C.room.state; if(s.phase==='x_clue'&&s.i===st.i&&turnKey(s)===tk) C.roomRef.child(`g/clues/${tk}/${C.me}`).set(v); };
          if(w){ const f=e.querySelector('form'), i=f.querySelector('input'); setTimeout(()=>i.isConnected&&i.focus({preventScroll:true}),250); f.onsubmit=ev=>{ ev.preventDefault(); const v=i.value.trim(); if(!v) return C.toast('Écris un indice'); if(norm(v).split(' ').includes(norm(word(C.me)))||norm(v)===norm(word(C.me))) return C.toast('Tu ne peux pas donner ton mot !'); send(v); }; }
          else e.querySelector('button').onclick=()=>send(true); } }
      clock(st.at+CLUE,CLUE,{quiet:!mine}); C.say('#x-state',out?'eye':'',out?'Tu es sorti de cette manche':''); strip(q=>({hot:q===p,out:(g.out||{})[q]})); return;
    }
    if(st.phase==='x_vote'){
      const v=(g.votes||{})[tk]||{}, can=inn&&!out;
      view(`vote:${m}:${st.tour}`,`<h2 class="h center">${can?'Qui est l\'intrus ?':'Les autres votent'}</h2><div class="votes">${alive().map(p=>`<button class="vc" data-p="${p}" aria-pressed="false" ${!can||p===C.me?'disabled':''}>${C.avatar(p)}<b>${nm(p)}</b><small>${C.esc(clues(p).filter(c=>c!=='✓').join(', '))}</small></button>`).join('')}</div>${can?`<button class="btn pink" id="x-vote" disabled>${icon('hand')}<span>Choisis un joueur</span></button>`:''}`,b=>{ son.tour(); let sel=null; const ok=$('#x-vote');
        b.querySelectorAll('.vc').forEach(e=>e.onclick=()=>{ if(((G().votes||{})[tk]||{})[C.me]) return; sel=e.dataset.p; b.querySelectorAll('.vc').forEach(x=>{ x.classList.toggle('sel',x===e); x.setAttribute('aria-pressed',x===e); }); ok.disabled=false; ok.querySelector('span').textContent='Voter contre '+C.pseudoOf(sel); if(navigator.vibrate) navigator.vibrate(20); son.choix(); });
        act('#x-vote',()=>{ if(!sel) return; ok.disabled=true; ok.querySelector('span').textContent='Vote envoyé'; son.vote(); C.roomRef.child(`g/votes/${tk}/${C.me}`).set(sel); }); });
      if(v[C.me]){ const ok=$('#x-vote'); if(ok){ ok.disabled=true; ok.querySelector('span').textContent='Vote envoyé'; } document.querySelectorAll('#x-body .vc').forEach(x=>{ x.disabled=true; x.classList.toggle('sel',x.dataset.p===v[C.me]); }); }
      const k=alive().filter(p=>v[p]).length; C.say('#x-state','hand',`${k} sur ${alive().length} ont voté`); clock(st.at+VOTE,VOTE,{quiet:!can||!!v[C.me]}); strip(p=>({st:v[p]?'check':'',out:(g.out||{})[p]})); return;
    }
    clock(null); C.say('#x-state','','');
    if(st.phase==='x_out'){
      const p=st.pid, nn=st.n||{}, v=(g.votes||{})[tk]||{};
      if(view(`out:${m}:${st.tour}`,`${p?verdict(st.i&&p!==C.me?'good':'bad',st.i&&p!==C.me?'check':'x',`${p===C.me?'Tu sors':C.esc(C.pseudoOf(p))+' sort'}`):verdict('none','users','Égalité, personne ne sort')}
        ${flip(face('intrus',p?C.pseudoOf(p):'Égalité',{sub:p?(st.i?"C'était l'intrus !":"Ce n'était pas l'intrus"):'On refait un tour'}),'mid')}
        <div class="panel vt">${Object.keys(nn).sort((a,b)=>nn[b]-nn[a]).map(x=>`<div class="rr">${C.avatar(x)}<div><b>${nm(x)}</b></div><span class="vs">${Object.keys(v).filter(y=>v[y]===x).map(y=>C.avatar(y)).join('')}</span></div>`).join('')||'<p class="hint center">Aucun vote</p>'}</div>${nextBar('La suite')}`,b=>{ turn(b.querySelector('.flip'),true,900); setTimeout(()=>p&&(st.i?son.bon():son.rate()),1000); if(p&&st.i) setTimeout(()=>confetti(60,[GAMES.intrus.c,'#FFF4DF','#FFC91F']),1100); })) runNext(st.at,OUT);
      strip(q=>({out:(g.out||{})[q]}));
    } else if(st.phase==='x_won'){
      const gain=st.gain||{}, who=order().filter(isI), me=gain[C.me], names=who.map(p=>C.esc(C.pseudoOf(p))).join(' et '), s=who.length>1;
      if(view('won:'+m,`${verdict(st.side==='i'?'bad':'good',st.side==='i'?'eye':'trophy',st.side==='i'?`${names} ${s?'ont':'a'} trompé tout le monde !`:s?'Les intrus sont démasqués !':"L'intrus est démasqué !")}
        <div class="pair">${flip(face('intrus',g.mots.n,{tag:'Le mot'}),'half')}${flip(face('intrus',g.mots.i,{tag:s?'Les intrus':"L'intrus"}),'half')}</div>
        <div class="panel vt">${order().slice().sort((a,b)=>(gain[b]||0)-(gain[a]||0)).map(p=>`<div class="rr${gain[p]?' ok':''}">${C.avatar(p,isI(p)?'eye':'')}<div><b>${nm(p)}</b>${isI(p)?"<small>L'intrus</small>":''}</div><span class="gn">${gain[p]?'+'+gain[p]:'0'}</span></div>`).join('')}</div>${nextBar(m+1<n?'Manche suivante':'Classement final')}`,b=>{ b.querySelectorAll('.flip').forEach((f,i)=>turn(f,true,300+i*350)); me?son.bon():son.rate(); if(me) setTimeout(()=>confetti(100,[GAMES.intrus.c,'#FFF4DF','#FFC91F']),700); })) runNext(st.at,WON);
      strip();
    }
  }
};
