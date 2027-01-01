/* FLUIDITÉ DE LA TÉLÉ
   Une télé calcule dix à vingt fois moins vite qu'un téléphone. GSAP recalcule chaque image en JavaScript : dès que la page
   a autre chose à faire (un message du salon, le lecteur vidéo), l'animation se fige et le message attend.
   Ici, les mêmes appels gsap.fromTo / from / to sont confiés au navigateur, qui les joue à part, sans JavaScript.
   Tout ce qui n'est pas un simple déplacement ou fondu d'éléments reste à GSAP. Rien ne change sur les téléphones. */
const AXES=['xPercent','yPercent','x','y','z','rotation','rotationX','rotationY','scaleX','scaleY'];
const REGLAGES=new Set(['duration','delay','stagger','ease','clearProps','onComplete','overwrite','immediateRender','opacity','scale',...AXES]);
const NEUTRE={xPercent:0,yPercent:0,x:0,y:0,z:0,rotation:0,rotationX:0,rotationY:0,scaleX:1,scaleY:1};
const enCours=new WeakMap(), courbes={};
const n=v=>+v.toFixed(4);
const ecrit=t=>`translate(${n(t.xPercent)}%,${n(t.yPercent)}%) translate3d(${n(t.x)}px,${n(t.y)}px,${n(t.z)}px) rotate(${n(t.rotation)}deg) rotateY(${n(t.rotationY)}deg) rotateX(${n(t.rotationX)}deg) scale(${n(t.scaleX)},${n(t.scaleY)})`;
/* Transformation posée par la feuille de style. Rend null si elle est en 3D : GSAP s'en charge */
function pose(c){ const m=c.transform; if(!m||m==='none') return {...NEUTRE}; const v=(/^matrix\(([^)]+)\)/.exec(m)||[])[1]; if(!v) return null; const [a,b,x,y,e,f]=v.split(',').map(Number), sx=Math.hypot(a,b)||1e-6, r=Math.atan2(b,a)*180/Math.PI; return {...NEUTRE,x:e,y:f,rotation:r,scaleX:sx,scaleY:(a*y-b*x)/sx}; }
export function arrete(e){ const a=enCours.get(e); if(a){ enCours.delete(e); a.onfinish=null; a.cancel(); } }
export function fluide(g){
  const vrai={fromTo:g.fromTo,from:g.from,to:g.to,kill:g.killTweensOf};
  const courbe=e=>{ if(!e||typeof e==='string'){ const k=e||'power1.out'; if(!courbes[k]){ const f=g.parseEase(k), N=k==='none'||k==='linear'?1:/elastic|bounce/.test(k)?40:/back/.test(k)?24:14; courbes[k]=Array.from({length:N+1},(_,i)=>i===0?0:i===N?f(1):f(i/N)); } return courbes[k]; } return null; };
  function joue(cible,A,B,V){
    const L=(typeof cible==='string'?[...document.querySelectorAll(cible)]:cible instanceof Element?[cible]:cible&&cible.length!=null?[...cible]:[]);
    if(!L.length||!L.every(e=>e instanceof HTMLElement&&e.animate)) return null;
    for(const o of [A,B]) for(const k in o) if(!REGLAGES.has(k)) return null;
    for(const o of [A,B]) for(const k in o) if((AXES.includes(k)||k==='scale'||k==='opacity')&&!['number','function'].includes(typeof o[k])) return null;
    const C=courbe(V.ease), dec=V.stagger||0; if(!C||typeof dec!=='number') return null;
    /* Lectures d'abord, écritures ensuite : la page n'est mesurée qu'une fois */
    const val=(o,k,i)=>typeof o[k]==='function'?o[k](i,L[i],L):o[k];
    const lu=L.map((e,i)=>{ if(A&&enCours.has(e)) arrete(e); const c=getComputedStyle(e), b=pose(c); if(!b) return null; const de={...b}, a={...b}, op=+c.opacity; let o0=op, o1=op;
      for(const [src,t] of [[A,de],[B,a]]) if(src) for(const k in src){ const v=val(src,k,i); if(k==='scale') t.scaleX=t.scaleY=v; else if(AXES.includes(k)) t[k]=v; else if(k==='opacity') t===de?o0=v:o1=v; }
      return {de,a,o0,o1,op,T:AXES.some(k=>de[k]!==b[k]||a[k]!==b[k]),O:o0!==o1||o0!==op,base:b}; });
    if(lu.some(x=>!x)) return null;
    const d=(V.duration??.5)*1000, t0=(V.delay||0)*1000;
    L.forEach((e,i)=>{ const {de,a,o0,o1,op,T,O,base}=lu[i]; arrete(e); if(!T&&!O) return;
      const F=C.map(p=>{ const f={}; if(T){ const t={}; for(const k of AXES) t[k]=de[k]+(a[k]-de[k])*p; f.transform=ecrit(t); } if(O) f.opacity=Math.max(0,Math.min(1,o0+(o1-o0)*p)); return f; });
      const w=e.animate(F,{duration:Math.max(1,d),delay:t0+dec*i*1000,fill:'both',easing:'linear'}); enCours.set(e,w);
      w.onfinish=()=>{ if(enCours.get(e)!==w) return; enCours.delete(e);
        /* L'état final est écrit dans l'élément, sauf s'il est déjà celui de la feuille de style */
        if(V.clearProps){ if(/transform|all/.test(V.clearProps)) e.style.transform=''; if(/opacity|all/.test(V.clearProps)) e.style.opacity=''; }
        else { if(T&&AXES.some(k=>Math.abs(a[k]-base[k])>1e-3)) e.style.transform=ecrit(a); if(O&&o1!==op) e.style.opacity=o1; }
        if(e._gsap) e._gsap.uncache=1; w.cancel(); };
    });
    let fin=0; if(V.onComplete) fin=setTimeout(V.onComplete,t0+d+dec*1000*(L.length-1));
    return {kill(){ clearTimeout(fin); L.forEach(arrete); }};
  }
  g.fromTo=(c,a,b)=>joue(c,sans(a),sans(b),b)||vrai.fromTo.call(g,c,a,b);
  g.from=(c,a)=>joue(c,sans(a),{},a)||vrai.from.call(g,c,a);
  g.to=(c,b)=>(b&&!b.onUpdate&&!b.repeat&&!b.keyframes&&joue(c,null,sans(b),b))||vrai.to.call(g,c,b);
  g.killTweensOf=(c,...r)=>{ (typeof c==='string'?[...document.querySelectorAll(c)]:[].concat(c&&c.length!=null&&!(c instanceof Element)?[...c]:c)).forEach(e=>e instanceof Element&&arrete(e)); return vrai.kill.call(g,c,...r); };
  return ()=>{ g.fromTo=vrai.fromTo; g.from=vrai.from; g.to=vrai.to; g.killTweensOf=vrai.kill; };
}
/* Propriétés animées et réglages mélangés dans le même objet : les réglages inconnus font repasser par GSAP */
const TEMPS=['duration','delay','stagger','ease','clearProps','onComplete','overwrite','immediateRender'];
const sans=o=>{ const r={}; for(const k in o) if(!TEMPS.includes(k)) r[k]=o[k]; return r; };

/* Images chargées et décodées d'avance, une par une : sinon la télé se fige au moment de les montrer */
const pretes=new Map(); let file=Promise.resolve();
export function chauffe(html){ for(const m of String(html).matchAll(/(?:src="|url\(["']?|^)([^"')\s<>]+\.webp)/g)){ const u=m[1]; if(pretes.has(u)) continue; const i=new Image(); pretes.set(u,i); file=file.then(()=>{ i.src=u; return i.decode(); }).catch(()=>{}).then(()=>new Promise(r=>setTimeout(r,20))); } }
