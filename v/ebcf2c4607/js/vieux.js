/* Télés au navigateur ancien (Chromecast restés à Chrome 90) : ce que le site utilise et qu'elles ne connaissent pas.
   Les cartes se mesurent en --cq, un centième de leur largeur. Un navigateur récent le calcule seul (1cqw) ; ici on le mesure. */
const P=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;
if(P&&!P.roundRect) P.roundRect=function(x,y,w,h,r){ r=Math.min(+r||0,w/2,h/2); this.moveTo(x+r,y); this.arcTo(x+w,y,x+w,y+h,r); this.arcTo(x+w,y+h,x,y+h,r); this.arcTo(x,y+h,x,y,r); this.arcTo(x,y,x+w,y,r); this.closePath(); };
/* Contour peint par-dessus les chiffres avant Chrome 123 : tele.css le dessine alors à part, derrière */
const V=+(/Chrome\/(\d+)/.exec(navigator.userAgent)||[])[1]; if(V&&V<123) document.documentElement.classList.add('vieux');
if(!(window.CSS&&CSS.supports('width','1cqw'))){
  const S='.mc,.gc,.thl,.roue>div,.hero-2d', vus=new WeakSet();
  const ro=new ResizeObserver(L=>L.forEach(({target:e,contentRect:r})=>{ if(!r.width) return; e.style.setProperty('--cq',(r.width/100).toFixed(3)+'px'); if(e.matches('.hero-2d')) e.style.setProperty('--cqh',(r.height/100).toFixed(3)+'px'); }));
  const suit=e=>{ if(!vus.has(e)){ vus.add(e); ro.observe(e); } }, cherche=n=>{ if(n.nodeType!==1) return; n.matches(S)&&suit(n); n.querySelectorAll(S).forEach(suit); };
  new MutationObserver(L=>L.forEach(m=>m.addedNodes.forEach(cherche))).observe(document.documentElement,{childList:true,subtree:true}); cherche(document.documentElement);
}
