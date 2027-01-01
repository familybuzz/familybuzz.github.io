/* RECHERCHE DE TÉLÉ (Google Cast)
   Chrome affiche lui-même la liste des télés : un site ne peut ni la lire, ni la dessiner.
   La télé choisie lance DashCast, une application Cast gratuite qui ouvre l'adresse qu'on lui envoie : notre page, en mode télé.
   Pour passer un jour à une application Cast à nous, il suffit de changer APP et NS. */
const APP='84912283', NS='urn:x-cast:com.madmod.dashcast', SDK='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';
let ctx=null, charge=null, etat='charge', dire=()=>{};
const change=e=>{ if(e!==etat){ etat=e; dire(e); } };
const attendre=ms=>new Promise(r=>setTimeout(r,ms));
/* non : navigateur sans Cast · charge : préparation · rien : aucune télé vue pour l'instant · pret · connexion · oui */
export const lire=()=>etat;
export const surEtat=f=>{ dire=f; };
export const actif=()=>etat==='oui';
export const nom=()=>{ try{ return ctx.getCurrentSession().getCastDevice().friendlyName||'la télé'; }catch(e){ return 'la télé'; } };
function suivre(){ const S=cast.framework.CastState, c=ctx.getCastState(); change(c===S.CONNECTED?'oui':c===S.CONNECTING?'connexion':c===S.NO_DEVICES_AVAILABLE?'rien':'pret'); }
/* Chargé à l'ouverture de la fenêtre seulement : rien n'est demandé à Google tant qu'on ne cherche pas de télé */
export function preparer(){
  if(!navigator.presentation) change('non');
  return charge=charge||new Promise(fini=>{
    if(!navigator.presentation) return fini(false);
    const non=()=>{ if(!ctx){ change('non'); charge=null; } fini(false); }, t=setTimeout(non,10000);
    window.__onGCastApiAvailable=ok=>{ clearTimeout(t); if(!ok) return non(); if(ctx) return fini(true);
      try{ ctx=cast.framework.CastContext.getInstance(); ctx.setOptions({receiverApplicationId:APP,autoJoinPolicy:chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED}); ctx.addEventListener(cast.framework.CastContextEventType.CAST_STATE_CHANGED,suivre); suivre(); fini(true); }catch(e){ ctx=null; non(); } };
    const s=document.createElement('script'); s.src=SDK; s.onerror=()=>{ clearTimeout(t); non(); }; document.head.append(s);
  });
}
/* Ouvre la liste des télés. À appeler directement depuis un appui. Rend 'ok', 'annule' ou 'echec' */
export async function choisir(){
  try{ const e=await ctx.requestSession(); if(e) throw e; suivre(); return 'ok'; }
  catch(e){ suivre(); return (e&&e.code||e)==='cancel'?'annule':'echec'; }
}
/* L'application de la télé met un instant à écouter : on insiste */
export async function montrer(url){
  for(let i=0;i<8&&ctx;i++){ const s=ctx.getCurrentSession(); if(!s) return false; try{ if(!await s.sendMessage(NS,{url,force:false,reload:false,reload_time:0})) return true; }catch(e){} await attendre(1000); }
  return false;
}
export const arreter=()=>{ try{ ctx.endCurrentSession(true); }catch(e){} };
