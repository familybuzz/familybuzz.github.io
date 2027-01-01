/* La grande carte interactive : 3D temps réel (modèles Blender), avec repli en images si WebGL manque. */
import {THEME} from './theme.js';
import {front,back,W,H,CLIP,isClip,base} from './cardart.js';
import {mini,backCard} from './cards.js';
import {chauffe} from './fluide.js';
const g=window.gsap;
export const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const PI=Math.PI, ANG=[[-24,10,5],[26,9,-6],[-9,14,-11],[13,12,10]], rad=d=>d*PI/180;
const OVER=1.44;            // le canvas déborde de la scène pour laisser la carte tourner

class Hero3D{
  async init(){
    const T=this.T=await import('../vendor/three-card.js');
    const r=this.r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
    r.setPixelRatio(Math.min(devicePixelRatio||1,2)); r.outputColorSpace=T.SRGBColorSpace; r.toneMapping=T.NoToneMapping;
    this.cv=r.domElement; this.cv.className='hero-cv'; this.cv.setAttribute('aria-hidden','true');
    this.sc=new T.Scene(); const pm=new T.PMREMGenerator(r); this.sc.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture; this.sc.environmentIntensity=.5; pm.dispose();
    const k=new T.DirectionalLight('#fff',1.5); k.position.set(-3,4,6); this.sc.add(k); const f=new T.DirectionalLight('#ffe9d2',.5); f.position.set(4,-1,5); this.sc.add(f);
    this.cam=new T.PerspectiveCamera(24,1,.1,60);
    this.tilt=new T.Group(); this.spin=new T.Group(); this.tilt.add(this.spin); this.sc.add(this.tilt);
    this.ld=new T.GLTFLoader(); this.em={};
    const card=(await this.ld.loadAsync('assets/models/card.glb')).scene; this.spin.add(card);
    this.mats={}; card.traverse(o=>{ if(o.isMesh) this.mats[o.material.name]=o.material; if(o.name==='vinyl') this.vinyl=o; });
    await document.fonts.load('100px "Lilita One"').catch(()=>{}); await document.fonts.load('600 60px "Outfit"').catch(()=>{});
    this.mats.front.roughness=.62; this.mats.front.envMapIntensity=.7; this.mats.back.map=this.tex(back); this.mats.back.needsUpdate=true;
    this.slot=new T.Group(); this.spin.add(this.slot); this.slot.visible=false;
    this.clip={k:0}; this.v3=new T.Vector3(); this.onframe=null;
    this.p={x:0,y:0,tx:0,ty:0,spin:0}; this.spin.rotation.y=PI; this.listening=false; this.beat=0; this.want=null; this.t0=performance.now();
    this.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.dead=true});
    this.cv.addEventListener('webglcontextrestored',()=>{this.dead=false;this.kick()});
    document.addEventListener('visibilitychange',()=>this.kick());
    this.ro=new ResizeObserver(()=>this.size());
    return this;
  }
  tex(draw){ const c=document.createElement('canvas'); c.width=W; c.height=H; draw(c.getContext('2d')); const t=new this.T.CanvasTexture(c); t.flipY=false; t.colorSpace=this.T.SRGBColorSpace; t.anisotropy=8; return t; }
  mount(el){
    if(this.el===el) return; const old=this.el&&this.el.getBoundingClientRect(); this.off&&this.off(); this.ro.disconnect();
    this.el=el; el.appendChild(this.cv); this.ro.observe(el); this.size(); this.bind(el); this.kick();
    const now=el.getBoundingClientRect();
    if(old&&old.width&&now.width&&!calm()) g.fromTo(this.cv,{x:old.left+old.width/2-now.left-now.width/2,y:old.top+old.height/2-now.top-now.height/2,scale:old.height/now.height},{x:0,y:0,scale:1,duration:.5,ease:'power3.out',overwrite:true});
    else g.set(this.cv,{x:0,y:0,scale:1});
  }
  unmount(){ this.off&&this.off(); this.off=null; this.ro.disconnect(); this.cv.remove(); this.el=null; this.listening=false; }
  size(){ if(!this.el) return; const w=this.el.clientWidth,h=this.el.clientHeight; if(!w||!h) return; const cw=Math.round(Math.max(w,h*.72)*OVER),ch=Math.round(h*OVER);
    this.r.setSize(cw,ch,false); Object.assign(this.cv.style,{width:cw+'px',height:ch+'px',left:(w-cw)/2+'px',top:(h-ch)/2+'px'});
    this.cam.aspect=cw/ch; const fit=Math.max(3.5*OVER*1.03, (2.5*OVER*1.03)*(ch/cw)*(w<h*.72?h*.72/w:1)); this.cam.position.z=fit/2/Math.tan(rad(12)); this.cam.updateProjectionMatrix(); this.draw(); }
  bind(el){
    const mv=e=>{ const b=el.getBoundingClientRect(); this.p.tx=Math.max(-1,Math.min(1,(e.clientX-b.left)/b.width*2-1)); this.p.ty=Math.max(-1,Math.min(1,(e.clientY-b.top)/b.height*2-1)); if(this.drag!=null){ this.p.spin=(e.clientX-this.drag)/b.width*PI*.9; } };
    const dn=e=>{ if(el.dataset.spin!==undefined){ this.drag=e.clientX; el.setPointerCapture&&el.setPointerCapture(e.pointerId); } mv(e); };
    const up=()=>{ if(this.drag!=null){ const turn=Math.abs(this.p.spin)>1.1?Math.sign(this.p.spin):0; this.drag=null;
        if(turn){ this.spin.rotation.y+=this.p.spin; this.p.spin=0; const to=Math.round(this.spin.rotation.y/PI)*PI; g.to(this.spin.rotation,{y:to,duration:.6,ease:'back.out(1.6)',onUpdate:()=>this.vis()}); }
        else g.to(this.p,{spin:0,duration:.6,ease:'back.out(2)'}); } this.p.tx=this.p.ty=0; };
    el.addEventListener('pointermove',mv); el.addEventListener('pointerdown',dn); el.addEventListener('pointerup',up); el.addEventListener('pointerleave',up); el.addEventListener('pointercancel',up);
    this.off=()=>{ el.removeEventListener('pointermove',mv); el.removeEventListener('pointerdown',dn); ['pointerup','pointerleave','pointercancel'].forEach(k=>el.removeEventListener(k,up)); this.drag=null; };
  }
  vis(){ this.slot.visible=!!this.cur&&Math.cos(this.spin.rotation.y+this.p.spin)>0&&this.slot.scale.x>.01; }
  kick(){ if(this.raf||!this.el) return; const loop=()=>{ this.raf=0; if(!this.el||document.hidden) return; this.draw(); this.raf=requestAnimationFrame(loop); }; this.raf=requestAnimationFrame(loop); }
  draw(){
    if(this.dead||!this.p) return; const n=performance.now(),t=n/1000,dt=Math.min(.05,(n-this.t0)/1000); this.t0=n; const p=this.p,c=calm(),k=1-Math.exp(-dt*9),q=1-.7*this.clip.k;   // clip en cours : la carte bouge peu
    p.x+=(p.tx-p.x)*k; p.y+=(p.ty-p.y)*k;
    this.tilt.rotation.set(p.y*.34+(c?0:Math.sin(t*1.1)*.05*q), p.x*.5*(.5+.5*q)+p.spin+(c?0:Math.sin(t*.8)*.13*q), c?0:Math.sin(t*.7)*.02*q);
    const b=this.listening&&!c?Math.pow(Math.max(0,Math.sin(t*PI*2)),6):0; this.beat+=(b-this.beat)*.35;
    this.tilt.scale.setScalar(1+this.beat*.03); this.tilt.position.y=c?0:Math.sin(t*1.3)*.035;
    if(this.vinyl&&this.listening) this.vinyl.rotation.z-=dt*3.4;
    if(this.slot.visible&&!c){ this.slot.rotation.y=Math.sin(t*1.2)*.16; } if(p.spin) this.vis();
    this.r.render(this.sc,this.cam); this.onframe&&this.onframe();
  }
  /* Coins de l'écran de la carte, en pixels de la page : haut-gauche, haut-droite, bas-droite, bas-gauche */
  quad(){ if(!this.clip.k||!this.el||!this.L) return null; const b=this.cv.getBoundingClientRect(),[x,y,w,h]=this.L.v;
    return {k:this.clip.k,p:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([a,o])=>{ const v=this.v3.set((a/W-.5)*2.5,(.5-o/H)*3.5,.045); this.spin.localToWorld(v).project(this.cam); return [b.left+(v.x+1)/2*b.width,b.top+(1-v.y)/2*b.height]; })}; }
  noClip(){ g.killTweensOf([this.clip,this.slot.position]); this.clip.k=0; }
  async model(pl){ const n=THEME.playlists[pl].emblem; if(!this.em[n]) this.em[n]=this.ld.loadAsync(`assets/models/${n}.glb`).then(x=>x.scene).catch(e=>{ delete this.em[n]; throw e; }); return this.em[n]; }
  /* Prépare la face sans la montrer */
  async prepare(card,mode){
    const key=card.id+mode; if(this.want===key) return this.ready; this.want=key;
    return this.ready=(async()=>{ let m=null; try{ m=await this.model(card.pl); }catch(e){} if(this.want!==key) return;
      const old=this.mats.front.map; this.mats.front.map=this.tex(c=>front(c,card,mode)); this.mats.front.needsUpdate=true; if(old) old.dispose();
      this.slot.clear(); const G=new this.T.Group(); if(m){ const way=THEME.playlists[card.pl].ways[card.way]; m.traverse(o=>{ if(o.isMesh){ const i='ABC'.indexOf(o.material.name); if(i>=0&&o.material.name.length===1) o.material.color.set(way[i]); } }); G.add(m); }
      const a=ANG[card.ang]; G.rotation.set(rad(a[1]),rad(a[0]),rad(-a[2])); G.rotation.order='ZXY'; this.slot.add(G);
      const hit=base(mode)==='hitster', L=this.L=isClip(mode)?CLIP[base(mode)]:null; this.noClip(); this.sz=L?.66:hit?.62:.86; this.slot.position.set(0,(.5-(L?L.v[1]+L.v[3]/2:hit?800:590)/H)*3.5,.42); this.slot.scale.set(0,0,0); this.cur=card; this.vis(); })();
  }
  toBack(){ this.noClip(); this.want=null; this.cur=null; g.killTweensOf([this.spin.rotation,this.slot.scale]); this.slot.visible=false; this.spin.rotation.y=PI; }
  deal(){ this.toBack(); if(calm()) return; g.killTweensOf([this.spin.position,this.spin.rotation]); g.fromTo(this.spin.position,{x:3.6,y:2.4,z:-3},{x:0,y:0,z:0,duration:.75,ease:'power3.out'}); g.fromTo(this.spin.rotation,{z:-1.6},{z:0,duration:.75,ease:'power3.out'}); }
  listen(on){ this.listening=on; }
  pop(d=0){ if(!this.cur) return; const s=this.sz; this.slot.visible=true; if(calm()){ this.slot.scale.set(s,s,s*.7); return; } g.fromTo(this.slot.scale,{x:.02,y:.02,z:.02},{x:s,y:s,z:s*.7,duration:.75,delay:d,ease:'elastic.out(1,.55)',onStart:()=>{this.slot.visible=true}}); }
  async reveal(){ this.listening=false; await this.ready; if(!this.cur) return; g.killTweensOf([this.spin.rotation,this.spin.position]); this.spin.position.set(0,0,0);
    if(calm()){ this.spin.rotation.set(0,0,0); this.pop(); this.play(); return; }
    g.fromTo(this.spin.rotation,{y:PI,z:0},{y:2*PI,duration:.85,ease:'back.inOut(1.3)',onComplete:()=>{this.spin.rotation.y=0}}); g.fromTo(this.spin.position,{z:0},{z:1.3,duration:.42,yoyo:true,repeat:1,ease:'sine.inOut'}); this.pop(.55); this.play(1.3); }
  async face(card,mode){ await this.prepare(card,mode); if(this.cur!==card) return; g.killTweensOf(this.spin.rotation); this.spin.rotation.set(0,0,0); this.spin.position.set(0,0,0); this.pop(); }
  /* L'emblème se range, l'écran de la carte s'allume */
  play(d=0){ const L=this.L; if(!L) return; const [x,y,s]=L.e,P={x:(x/W-.5)*2.5,y:(.5-y/H)*3.5,z:.3};
    if(calm()){ Object.assign(this.slot.position,P); this.slot.scale.set(s,s,s*.7); this.clip.k=1; return; }
    g.to(this.slot.position,{...P,duration:.55,delay:d,ease:'power3.inOut'}); g.to(this.slot.scale,{x:s,y:s,z:s*.7,duration:.55,delay:d,ease:'back.inOut(1.4)',overwrite:true}); g.to(this.clip,{k:1,duration:.4,delay:d+.3,ease:'power2.out'}); }
  shake(){ if(calm()) return; g.fromTo(this.spin.rotation,{z:0},{keyframes:[{z:.09},{z:-.08},{z:.06},{z:-.03},{z:0}],duration:.5,ease:'none'}); }
}

class Hero2D{          // même interface, avec les rendus Blender et une rotation CSS
  init(){ this.cv=document.createElement('div'); this.cv.className='hero-2d'; this.in=document.createElement('div'); this.in.className='in'; this.b=backCard(); this.in.append(this.b); this.cv.append(this.in); return this; }
  mount(el){ if(this.el!==el){ this.el=el; el.append(this.cv); } } unmount(){ this.cv.remove(); this.el=null; this.listen(false); }
  async prepare(c,m){ if(this.want===c.id+m) return; this.want=c.id+m; this.f&&this.f.remove(); this.f=mini(c,m); this.f.classList.add('f'); this.k=0; this.f.querySelectorAll('img').forEach(i=>{ i.loading='eager'; }); chauffe(this.f.style.backgroundImage); this.in.append(this.f); }
  quad(){ const v=this.k&&this.f&&this.f.querySelector('.mc-v'); if(!v) return null; const b=v.getBoundingClientRect(); return {k:1,p:[[b.left,b.top],[b.right,b.top],[b.right,b.bottom],[b.left,b.bottom]]}; }
  toBack(){ clearTimeout(this.to); this.k=0; this.want=null; this.in.classList.remove('up'); } deal(){ this.toBack(); } listen(v){ this.cv.classList.toggle('beat',v); }
  async reveal(){ this.listen(false); this.in.classList.add('up'); clearTimeout(this.to); this.to=setTimeout(()=>{ this.k=1; this.f&&this.f.classList.add('on'); /* la carte ne bouge plus : le lecteur n'est replacé que de temps en temps */ const t0=performance.now(), f=()=>{ if(!this.k||!this.el) return; this.onframe&&this.onframe(); performance.now()-t0<900?requestAnimationFrame(f):setTimeout(f,400); }; f(); },calm()?50:1300); } async face(c,m){ await this.prepare(c,m); this.in.classList.add('up'); } shake(){} size(){}
}
const forced=new URLSearchParams(location.search).has('2d');
let inst=null; const load=(async()=>{ if(!forced) try{ return await new Hero3D().init(); }catch(e){ console.warn('3D indisponible, repli en images',e); } return new Hero2D().init(); })().then(h=>inst=h);
/* File d'appels : tout ce qui est demandé avant la fin du chargement est rejoué dans l'ordre */
const call=(m,...a)=>inst?inst[m](...a):load.then(h=>h[m](...a));
export const hero=Object.fromEntries(['mount','unmount','prepare','toBack','deal','listen','reveal','face','shake'].map(m=>[m,(...a)=>call(m,...a)]));
hero.ready=load;
/* Écran de la carte : position à chaque image, pour y poser le lecteur */
hero.quad=()=>inst&&inst.el?inst.quad():null; hero.onframe=f=>load.then(h=>{h.onframe=f});
