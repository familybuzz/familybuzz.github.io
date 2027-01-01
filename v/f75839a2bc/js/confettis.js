/* Confettis : petites cartes et disques. Le même calcul sert à la page (téléphones) et au fil séparé de la télé. */
export const grains=[];
export function seme(W,H,n,colors,y){ for(let i=0;i<n;i++){ const s=i%2?-1:1,a=Math.random()*1.1+.35,v=H*(.7+Math.random()*.85); grains.push({x:s>0?-10:W+10,y:H*(y+.35),vx:s*Math.cos(a)*v*.75,vy:-Math.sin(a)*v,r:Math.random()*6,w:Math.random()*9-4.5,f:Math.random()*6,c:i%7===6?'#FFF4DF':colors[i%colors.length],k:i%3,s:8+Math.random()*8,l:2.6}); } }
/* Une image. Rend faux quand tout est retombé */
export function avance(x,W,H,d,dt){ x.setTransform(d,0,0,d,0,0); x.clearRect(0,0,W,H); let n=0;
  for(const p of grains){ if(p.l<=0||p.y>=H+40) continue; grains[n++]=p; p.l-=dt; p.vy+=H*1.15*dt; p.vx*=1-1.1*dt; p.vy*=1-.9*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.r+=p.w*dt; p.f+=9*dt;
    const c=Math.cos(p.r), s=Math.sin(p.r), e=Math.cos(p.f); x.setTransform(d*c,d*s,-d*s*e,d*c*e,d*p.x,d*p.y); x.globalAlpha=Math.max(0,Math.min(1,p.l)); x.fillStyle=p.c; x.beginPath(); if(p.k===0) x.arc(0,0,p.s*.55,0,7); else if(x.roundRect) x.roundRect(-p.s*.5,-p.s*.7,p.s,p.s*1.4,2); else x.rect(-p.s*.5,-p.s*.7,p.s,p.s*1.4); x.fill(); }
  grains.length=n; x.globalAlpha=1; if(!n){ x.setTransform(d,0,0,d,0,0); x.clearRect(0,0,W,H); } return n>0; }
/* Dans le fil séparé : la toile arrive avec le premier message */
if(typeof document==='undefined'){ let cv,x,W,H,tourne=false,av=0;
  const pas=t=>{ const dt=Math.min(.04,(t-av)/1000); av=t; if(avance(x,W,H,1,dt)) requestAnimationFrame(pas); else tourne=false; };
  onmessage=({data:m})=>{ if(m.toile){ cv=m.toile; x=cv.getContext('2d'); return; } if(m.stop){ grains.length=0; x.clearRect(0,0,cv.width,cv.height); return; } if(cv.width!==m.W||cv.height!==m.H){ cv.width=m.W; cv.height=m.H; } W=m.W; H=m.H; seme(W,H,m.n,m.c,m.y); if(!tourne){ tourne=true; av=performance.now(); requestAnimationFrame(pas); } };
  postMessage('pret'); }
