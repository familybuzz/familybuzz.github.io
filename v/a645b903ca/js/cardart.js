/* Dessin des faces de cartes sur canvas. Sert à la carte 3D et aux rendus Blender. */
import {THEME} from './theme.js';
import {ICONS} from './icons.js';
export const W=1000,H=1400,INSET=62;
const INK=THEME.ink,CREAM=THEME.cream;
export const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const PATTERNS=6;
export function pattern(c,id,theme){
  const x0=INSET,y0=INSET,w=W-2*INSET,h=H-2*INSET;
  c.save();rr(c,x0,y0,w,h,58);c.clip();c.fillStyle=theme.color;c.fillRect(x0,y0,w,h);
  c.fillStyle=c.strokeStyle=theme.deep;c.globalAlpha=.42;const cx=W/2,cy=H*.42;
  if(id===0){for(let i=0;i<18;i+=2){const a=i*Math.PI/9+.1,b=a+Math.PI/9;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+1600*Math.cos(a),cy+1600*Math.sin(a));c.lineTo(cx+1600*Math.cos(b),cy+1600*Math.sin(b));c.fill()}}
  if(id===1){for(let r=0;r<24;r++)for(let k=0;k<16;k++){const x=x0+k*62+(r%2)*31,y=y0+r*58,d=Math.hypot(x-cx,y-cy)/900;c.beginPath();c.arc(x,y,5+22*d,0,7);c.fill()}}
  if(id===2){c.lineWidth=34;for(let y=-40;y<H+80;y+=96){c.beginPath();for(let x=0;x<=W;x+=10){const v=y+34*Math.sin(x/W*Math.PI*5);x?c.lineTo(x,v):c.moveTo(x,v)}c.stroke()}}
  if(id===3){const s=110;for(let r=-1;r<16;r++)for(let k=-1;k<11;k++){if((r+k)%2)continue;const x=k*s,y=r*s;c.beginPath();c.moveTo(x,y-s);c.lineTo(x+s*.72,y);c.lineTo(x,y+s);c.lineTo(x-s*.72,y);c.fill()}}
  if(id===4){c.lineWidth=40;for(let r=60;r<1300;r+=92){c.beginPath();c.arc(cx,cy,r,0,7);c.stroke()}}
  if(id===5){const R=rng(77);for(let i=0;i<95;i++){const x=R()*W,y=R()*H,a=R()*6.3,s=26+R()*26;c.save();c.translate(x,y);c.rotate(a);if(i%3===0){c.beginPath();c.arc(0,0,s*.55,0,7);c.fill()}else if(i%3===1){c.beginPath();c.moveTo(0,-s);c.lineTo(s,s*.7);c.lineTo(-s,s*.7);c.fill()}else c.fillRect(-s*1.1,-s*.32,s*2.2,s*.64);c.restore()}}
  c.restore();
}
export function blank(c,theme,pat){c.fillStyle=CREAM;c.fillRect(0,0,W,H);pattern(c,pat,theme)}
export function drawIcon(c,name,x,y,s,fill){c.save();c.translate(x-s/2,y-s/2);c.scale(s/256,s/256);c.fillStyle=fill;c.fill(new Path2D(ICONS[name]));c.restore()}
export function sticker(c,t,x,y,size,stroke,fill=CREAM){c.font=`${size}px "Lilita One"`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=stroke;c.strokeText(t,x,y);c.fillStyle=fill;c.fillText(t,x,y)}
/* Coupe un texte en 1 ou 2 lignes et trouve la plus grande taille qui tient */
export function fit(c,t,maxW,max,min,font,lines=2){
  const words=t.split(' ');
  for(let s=max;s>=min;s-=4){c.font=font(s);if(c.measureText(t).width<=maxW)return{s,l:[t]};
    if(lines>1&&s<=max*.86)for(let i=1;i<words.length;i++){const a=words.slice(0,i).join(' '),b=words.slice(i).join(' ');if(c.measureText(a).width<=maxW&&c.measureText(b).width<=maxW){let best=[a,b],d=1e9;for(let j=1;j<words.length;j++){const p=words.slice(0,j).join(' '),q=words.slice(j).join(' '),m=Math.max(c.measureText(p).width,c.measureText(q).width);if(m<d&&m<=maxW){d=m;best=[p,q]}}return{s,l:best}}}}
  c.font=font(min);let u=t;while(c.measureText(u+'…').width>maxW&&u.length>3)u=u.slice(0,-1);return{s:min,l:[u.trim()+'…']};
}
/* Disposition « clip » : l'écran occupe toute la largeur intérieure, l'emblème se range à côté.
   v = écran 16:9 [x,y,l,h], e = emblème rangé [x,y,échelle 3D], y = année [x,y,corps,contour], p = plaque [y,h] */
export const CLIP={
  classic:{v:[INSET,432,876,493],e:[246,250,.38],y:[676,250,206,32],p:[953,357]},
  hitster:{v:[INSET,512,876,493],e:[226,1172,.23],y:[W/2,292,385,44],p:[1033,277]}};
export const isClip=mode=>mode.endsWith(' clip'), base=mode=>mode.split(' ')[0];
function frontClip(c,card,mode){
  const th=THEME.playlists[card.pl],hit=mode==='hitster',L=CLIP[mode],[vx,vy,vw,vh]=L.v,[py,ph]=L.p,px=INSET+28,pw=W-2*px;blank(c,th,card.pat);
  c.fillStyle=INK;c.fillRect(vx,vy-14,vw,vh+28);
  sticker(c,String(card.y),...L.y);
  c.fillStyle=CREAM;rr(c,px,py,pw,ph,44);c.fill();
  const x0=hit?px+252:px+35,tw=pw-(x0-px)-35,cx=x0+tw/2;c.fillStyle=INK;c.textAlign='center';c.textBaseline='middle';
  const t=fit(c,card.t,tw,hit?96:136,48,s=>`${s}px "Lilita One"`),a=fit(c,card.a,tw,hit?52:66,34,s=>`600 ${s}px "Outfit"`,1),lh=t.s*.98,tot=t.l.length*lh+a.s*1.35;let y=py+ph/2-tot/2+lh/2+4;
  c.font=`${t.s}px "Lilita One"`;for(const l of t.l){c.fillText(l,cx,y);y+=lh}
  c.font=`600 ${a.s}px "Outfit"`;c.fillStyle='#5B5168';c.fillText(a.l[0],cx,y-lh/2+a.s*.8);
}
export function front(c,card,mode){
  if(isClip(mode))return frontClip(c,card,base(mode));
  const th=THEME.playlists[card.pl];blank(c,th,card.pat);
  const hit=mode==='hitster',cy=hit?800:590,R=hit?255:345;
  c.save();c.globalAlpha=.9;c.fillStyle=th.deep;c.beginPath();c.arc(W/2,cy,R,0,7);c.fill();c.restore();
  if(!hit){c.fillStyle=CREAM;c.beginPath();c.arc(INSET+95,INSET+95,62,0,7);c.fill();drawIcon(c,th.icon,INSET+95,INSET+95,86,INK)}
  if(hit)sticker(c,String(card.y),W/2,INSET+305,card.y>999?385:400,44);
  else{c.save();sticker(c,String(card.y),W-INSET-178,INSET+100,150,24);c.restore()}
  const px=INSET+28,pw=W-2*px,ph=hit?232:318,py=H-INSET-28-ph;
  c.fillStyle=CREAM;rr(c,px,py,pw,ph,44);c.fill();
  c.fillStyle=INK;c.textAlign='center';c.textBaseline='middle';
  const t=fit(c,card.t,pw-70,hit?92:128,50,s=>`${s}px "Lilita One"`),a=fit(c,card.a,pw-80,hit?50:62,34,s=>`600 ${s}px "Outfit"`,1);
  const lh=t.s*.98,tot=t.l.length*lh+a.s*1.35;let y=py+ph/2-tot/2+lh/2+4;
  c.font=`${t.s}px "Lilita One"`;for(const l of t.l){c.fillText(l,W/2,y);y+=lh}
  c.font=`600 ${a.s}px "Outfit"`;c.fillStyle='#5B5168';c.fillText(a.l[0],W/2,y-lh/2+a.s*.8);
}
export const RAYS=['#FF3D7F','#FF7A1A','#FFC91F','#2FDB77','#22C8F5','#8A5BFF'];
export function back(c){
  c.fillStyle=CREAM;c.fillRect(0,0,W,H);c.save();rr(c,INSET,INSET,W-2*INSET,H-2*INSET,58);c.clip();c.fillStyle=INK;c.fillRect(0,0,W,H);
  const n=24,cx=W/2,cy=H/2;for(let i=0;i<n;i++){const a=i*2*Math.PI/n-Math.PI/n,b=a+2*Math.PI/n;c.fillStyle=RAYS[i%6];c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+1500*Math.cos(a),cy+1500*Math.sin(a));c.lineTo(cx+1500*Math.cos(b),cy+1500*Math.sin(b));c.fill()}
  c.restore();
  c.fillStyle=CREAM;c.beginPath();c.arc(cx,cy,372,0,7);c.fill();c.fillStyle=INK;c.beginPath();c.arc(cx,cy,344,0,7);c.fill();
  for(const r of[0,Math.PI]){c.save();c.translate(cx,cy);c.rotate(r);c.fillStyle=INK;rr(c,-190,-H/2+INSET+54,380,150,75);c.fill();c.font='104px "Lilita One"';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#FFC91F';c.fillText('BUZZ',0,-H/2+INSET+135);c.restore()}
}
