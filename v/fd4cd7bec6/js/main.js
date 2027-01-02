/* FAMILY BUZZ : logique de jeu et rendu des écrans.
   L'hôte arbitre la partie ; tous les joueurs réagissent aux mises à jour Firebase. */
import {FIREBASE_CONFIG} from './config.js';
import {PLAYLISTS,HITSTER_DECK} from './data.js';
import {THEME} from './theme.js';
import {CARDS,cardOf,deckCard,mini,backCard} from './cards.js';
import {RAYS} from './cardart.js';
import {icon} from './icons.js';
import {hero,calm} from './hero.js';
import {go,enter,fly,count,confetti,open,close,isOpen,current} from './fx.js';
import {answerIsCorrect} from './answers.js';
import {GAMES,cfg as setting,categories} from './games/liste.js';
import {C,reset as resetView,gameCard,list,blason,bandeau,poseBandeau} from './games/socle.js';
import {EQ,REGLE,possible,voulu,nbEq,eqDe,nomEq,membres,repartir,alterner,tailles,releve,cleLigne,ligne,classement} from './games/equipes.js';
import {fan} from './games/eventail.js';
import {AVATARS,NOMS,avUrl,podUrl,secours,tirer} from './visuels.js';
import {propositions,bonne,points as ptsChoix} from './games/choix.js';
import {son,couper,estCoupe,taire,regler,leVolume,ambiance} from './son.js';
import * as tv from './tele.js';
import './vieux.js';
import * as ecran from './cast.js';
import {propre,texte,codeSalon} from './propre.js';
import {masque} from './discret.js';
import * as palma from './palmares.js';
import {quiz} from './games/quiz.js';
import {LEVELS} from './games/quiz-data.js';
import {BAC} from './games/mots.js';
import {intrus} from './games/intrus.js';
import {bombe} from './games/bombe.js';
import {bac} from './games/bac.js';
import {skyjo} from './games/skyjo.js';
import {cine,AVANCE,titreEcrit} from './games/cine.js';
import {CHANSONS,AUTRES,MIX,lirePl,basculePl,titresPl,courtPl,enLettresPl} from './games/playlists.js';
import {GENRES,FILTRES,TOUS,lire,bascule,combien,enLettres} from './games/cine-categories.js';
const PLAY={quiz,cine,intrus,bombe,bac,skyjo};      // jeux du socle commun ; Blind Test et Hitster ont leurs propres écrans
const gsap=window.gsap;
document.querySelectorAll('[data-ic]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.ic)));


/* ════════ 3. ÉTAT GLOBAL ════════ */
const $ = s => document.querySelector(s);
const tete=n=>`<img src="${avUrl(n)}" alt="" width="384" height="384" draggable="false">`;
const SOCLE={1:631,2:559,3:508};      // hauteur des images de socle, pour réserver leur place
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
// Mémoire locale tolérante : certains navigateurs la refusent en navigation privée
const store={ get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} } };
let db=null, auth=null, roomRef=null, roomCode=null, room=null;
let myUid=null;
// Un appareil = un joueur, avec ou sans compte : l'identité ne change jamais en cours de partie
function getGuestId(){
  let g = store.get("fb_guest_id");
  if(!g){ g = "p_" + Math.random().toString(36).slice(2,10); store.set("fb_guest_id", g); }
  return g;
}
const playerId = getGuestId();
let myPseudo = "", isHost = false;
const recu=codeSalon(new URLSearchParams(location.search).get("ecran"));      // page ouverte sur la télé par la recherche de télé
let tele = false;             // cet appareil est l'écran télé du salon : il regarde et joue la musique, sans être joueur
let ytPlayer=null, ytReady=false, audioUnlocked=false;
let ansCountdown = null;
const PRELOAD_MS = 1300;   // durée minimale du pré-chargement (le temps que la carte arrive)
/* Le chrono suit la musique : on attend que chaque appareil qui joue le son ait chargé le titre, puis qu'il l'ait vraiment lancé.
   Un appareil trop lent ne bloque pas les autres : délai après le premier prêt, et délai maximal. */
const CHARGE_MS=[2500,8000], SON_MS=[1200,4000];
/* Pub YouTube avant un titre : on attend sa fin. Moins longtemps si un autre appareil a déjà la musique. */
const PUB_MS=[35000,90000];
let lastRoundPrepared = -1;

/* ════════ 4. OUTILS ════════ */

function toast(msg, ms=2600){
  const t=$("#toast"); t.textContent=msg; t.classList.add("show"); msg===NET?son.erreur():son.bulle();
  clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("show"), ms);
}
function genCode(){ let c=""; for(let i=0;i<5;i++) c+=LETTERS[Math.floor(Math.random()*LETTERS.length)]; return c; }
function escapeHtml(s){ return String(s||"").replace(/[<>&"]/g, m=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[m])); }

/* Les comptes "pseudo + mot de passe" utilisent Firebase Auth (email/mot de passe) en coulisses :
   on dérive un faux email à partir du pseudo (normalisé), invisible pour l'utilisateur. */
function pseudoToEmail(pseudo){
  const slug = String(pseudo||"").trim().toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/[^a-z0-9]/g,"");
  return slug.length>=2 ? slug+"@familybuzz.local" : null;
}

/* Heure commune à tous les téléphones : celle du serveur Firebase, même si l'horloge de l'appareil est fausse */
let skew=0; const now=()=>Date.now()+skew;
/* Réseau : une demande sans réponse après 8 s devient un message, jamais une attente muette */
const NET="Connexion impossible. Vérifie ton réseau et réessaie.";
const net=(p,ms=8000)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error("réseau")),ms))]);
/* Bouton qui attend le réseau : un double appui ne compte qu'une fois */
function busy(sel,fn){ const b=$(sel); b.onclick=async()=>{ if(b._busy) return; b._busy=true; b.classList.add("busy"); b.setAttribute("aria-busy","true"); try{ await fn(); }catch(e){ toast(NET,4000); } b._busy=false; b.classList.remove("busy"); b.removeAttribute("aria-busy"); }; }

/* ════════ 5. INITIALISATION ════════ */
function boot(){
  initSettingsUI(); initGameSettings();
  if(!FIREBASE_CONFIG.databaseURL || FIREBASE_CONFIG.apiKey.includes("COLLE_TA_CLE") || !window.firebase){ go("#screen-config"); return; }
  try{ firebase.initializeApp(FIREBASE_CONFIG); db=firebase.database(); auth=firebase.auth(); }
  catch(e){ go("#screen-config"); return; }
  const urlCode=new URLSearchParams(location.search).get("salon");
  if(urlCode){ $("#inp-code").value=codeSalon(urlCode); }
  const savedName=store.get("fb_pseudo"); if(savedName) $("#inp-pseudo").value=savedName;
  if(!recu&&/\/ecran(\.html)?$/.test(location.pathname)) return void location.replace("./");      // page réservée à la télé
  if(recu) document.documentElement.classList.add("recu");
  drawCells(); drawMe(); showHome();
  db.ref(".info/serverTimeOffset").on("value",x=>{ skew=x.val()||0; });
  db.ref(".info/connected").on("value",x=>{ online=x.val()===true; trusted=false; if(online) declare(); netStatus(); });
  if(recu) return void recevoir();
  resume(); if(ecranGarde.get()) ecran.preparer();
  if(new URLSearchParams(location.search).has("tele")) setTimeout(()=>{ if(!roomRef) ouvreTele(); },700);
  auth.onAuthStateChanged(user=>{
    $("#auth-out").hidden=!!user; $("#auth-in").hidden=!user;
    if(user){
      myUid=user.uid; $("#auth-err").textContent="";
      const name=p=>{ $("#auth-name").textContent=p; };
      db.ref(`users/${user.uid}/pseudo`).get().then(snap=>{
        const pseudo=signPseudo||(snap.exists()?snap.val():(user.displayName||$("#inp-pseudo").value||"Joueur").slice(0,14));
        name(pseudo); if(!$("#inp-pseudo").value) $("#inp-pseudo").value=pseudo; drawMe();
        if(!snap.exists()||signPseudo) db.ref(`users/${user.uid}/pseudo`).set(pseudo); signPseudo="";
      }).catch(()=>name(user.displayName||"Joueur"));
      db.ref(`users/${user.uid}/avatar`).get().then(s=>{ if(AVATARS[s.val()]) choisir(s.val()); else if(store.get("fb_avatar_ok")) sauverAvatar(); }).catch(()=>{});
      palma.compte(db.ref(`users/${user.uid}/parties`)).then(drawPalm);
      if(isOpen("#ov-account")){ close("#ov-account"); toast("Tu es connecté"); }
    } else { myUid=null; palma.compte(null); drawPalm(); }
  });
}
/* Le pseudo vit dans la feuille « Toi » ; demandé seulement au moment de jouer s'il manque */
let afterPseudo=null; const tactile=matchMedia("(pointer: coarse)").matches;      // au doigt, le clavier cacherait les avatars : il ne s'ouvre qu'en touchant le champ
function drawMe(){ const p=$("#inp-pseudo").value.trim(); $("#me-name").textContent=p||"Ton pseudo"; }
/* Avatar : tiré au hasard à la première visite, puis choisi dans la feuille « Toi ». fb_avatar_ok : choisi par le joueur */
let myAvatar=store.get("fb_avatar"); if(!AVATARS[myAvatar]) store.set("fb_avatar",myAvatar=tirer());
function drawAvatar(){ $("#me-av").innerHTML=tete(myAvatar); $("#moi").src=avUrl(myAvatar); const r=$(`#avatars [value="${myAvatar}"]`); if(r) r.checked=true; }
function choisir(n,anime){ myAvatar=n; store.set("fb_avatar",n); store.set("fb_avatar_ok","1"); drawAvatar(); if(anime&&!calm()) gsap.fromTo("#moi",{scale:.6,y:40,rotation:-8},{scale:1,y:0,rotation:0,duration:.6,ease:"elastic.out(1,.6)",overwrite:true}); }
const sauverAvatar=()=>{ if(myUid) db.ref(`users/${myUid}/avatar`).set(myAvatar).catch(()=>{}); };
/* Avatar pas encore choisi et déjà pris dans le salon : on en tire un autre */
function avatarLibre(players){ if(store.get("fb_avatar_ok")) return; const pris=Object.entries(players||{}).filter(([id,p])=>id!==playerId&&p&&!p.left).map(([id,p])=>p.avatar||secours(id)); if(pris.includes(myAvatar)){ myAvatar=tirer(pris); store.set("fb_avatar",myAvatar); drawAvatar(); } }
$("#avatars").innerHTML=NOMS.map(n=>`<label><input type="radio" name="avatar" value="${n}" class="sr"><span><img src="${avUrl(n)}" alt="${AVATARS[n]}" width="384" height="384" loading="lazy" draggable="false"></span><i>${icon("check")}</i></label>`).join("");
$("#avatars").onchange=e=>{ choisir(e.target.value,true); son.carte(); sauverAvatar(); };
drawAvatar();
function askPseudo(next){ afterPseudo=next||null; $("#t-acc").textContent=next?"Comment tu t'appelles ?":"Toi"; $("#acc-box").hidden=!!next; $("#btn-pseudo span").textContent=next?"C'est parti":"Enregistrer"; open("#ov-account",(next||!$("#inp-pseudo").value)&&!tactile?"#inp-pseudo":undefined); $("#ov-account .sheet-in").scrollTop=0; }
$("#btn-account").onclick=()=>askPseudo();
$("#inp-pseudo").addEventListener("input",drawMe);
$("#inp-pseudo").addEventListener("keydown",e=>{ if(e.key==="Enter") $("#btn-pseudo").click(); });
$("#btn-pseudo").onclick=()=>{ const p=$("#inp-pseudo").value.trim(); if(!p){ toast("Choisis un pseudo d'abord"); return $("#inp-pseudo").focus(); } store.set("fb_pseudo",p); drawMe(); const f=afterPseudo; afterPseudo=null; close("#ov-account"); f&&f(); };
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>{ const o=b.closest(".sheet,.full"); if(o.id==="ov-view") closeView(); else close("#"+o.id); });
document.querySelectorAll("#ov-account,#ov-join,#ov-board,#ov-rules,#ov-cats,#ov-prive,#ov-legal,#ov-del,#ov-palm,#ov-tele,#ov-palm-x").forEach(o=>o.addEventListener("click",e=>{ if(e.target===o){ o.id==="ov-board"?closeBoard():close("#"+o.id); } }));

$("#btn-google").onclick = ()=>{
  $("#auth-err").textContent="";
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider).catch(e=>{
    $("#auth-err").textContent = e.code==="auth/popup-blocked" ? "Le popup Google a été bloqué : autorise les popups pour ce site."
      : (e.code==="auth/operation-not-allowed"||e.code==="auth/configuration-not-found") ? "Connexion Google non activée côté Firebase."
      : e.code==="auth/unauthorized-domain" ? "Ce domaine n'est pas autorisé pour la connexion Google."
      : e.code==="auth/network-request-failed" ? NET
      : e.code==="auth/popup-closed-by-user"||e.code==="auth/cancelled-popup-request" ? "" : "Connexion Google impossible.";
  });
};

/* Bruitages des jeux : choix gardé sur le téléphone (la musique du Blind Test et du Hitster n'est pas concernée) */
const drawSon=()=>{ const c=estCoupe(), v=c?0:Math.round(leVolume()*100); document.querySelectorAll(".b-son").forEach(b=>{ b.innerHTML=icon(c?"muet":"speaker"); b.setAttribute("aria-pressed",c); b.setAttribute("aria-label",c?"Remettre les bruitages":"Couper les bruitages"); }); const r=$("#vol"); r.value=v; r.style.setProperty("--v",v+"%"); $("#vol-v").textContent=v?v+" %":"Coupés"; };
document.querySelectorAll(".b-son").forEach(b=>b.onclick=()=>{ estCoupe()&&!leVolume()?regler(.8):couper(!estCoupe()); drawSon(); son.valide(); if(b.id!=="btn-son-moi") toast(estCoupe()?"Bruitages coupés":"Bruitages activés"); }); drawSon();
$("#vol").oninput=e=>{ regler(e.target.value/100); drawSon(); }; $("#vol").onchange=()=>son.tour();

/* Installation : le navigateur la propose sur Android et ordinateur ; sur iPhone et iPad, elle passe par le menu Partager */
let invite=null; const posee=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); invite=e; $("#install").hidden=posee; });
addEventListener("appinstalled",()=>{ invite=null; $("#install").hidden=true; toast("Family Buzz est sur ton écran d'accueil"); });
$("#btn-install").onclick=async()=>{ if(!invite) return; const e=invite; invite=null; e.prompt(); const r=await e.userChoice.catch(()=>({})); $("#install").hidden=true; if(r.outcome!=="accepted") toast("Tu pourras le faire plus tard depuis le menu du navigateur",3500); };
if(ios&&!posee){ $("#install").hidden=false; $("#btn-install").hidden=true; $("#install-t").innerHTML="Touche le bouton <b>Partager</b> du navigateur, puis <b>Sur l'écran d'accueil</b>."; }

/* Le pseudo est visible dans les salons : un mot de passe qui le contient, une suite ou un grand classique se devine vite */
function facile(pass,pseudo){ const p=pass.toLowerCase(), n=pseudo.toLowerCase().trim(); return p.includes(n)&&n.length>2||/^(.{1,3})\1+$/.test(p)||"01234567890123456789 abcdefghijklmnopqrstuvwxyz azertyuiopqsdfghjklmwxcvbn qwertyuiopasdfghjklzxcvbnm".includes(p)||/^(motdepasse|password|azerty|qwerty|bonjour|soleil|doudou|loulou|familybuzz|jetaime|iloveyou|chouchou|football)[0-9!.]*$/.test(p); }
let signPseudo="";      // pseudo choisi à l'inscription : passe avant celui de l'accueil
$("#btn-signup").onclick = ()=>{
  const pseudo = $("#auth-pseudo").value.trim();
  const pass = $("#auth-pass").value;
  const email = pseudoToEmail(pseudo);
  $("#auth-err").textContent="";
  if(!email) return $("#auth-err").textContent="Pseudo trop court (2 caractères lettres/chiffres minimum).";
  if(pass.length<8) return $("#auth-err").textContent="Mot de passe : 8 caractères minimum.";
  if(facile(pass,pseudo)) return $("#auth-err").textContent="Ce mot de passe se devine trop facilement. Choisis-en un autre, sans ton pseudo.";
  signPseudo=pseudo.slice(0,14);
  auth.createUserWithEmailAndPassword(email, pass).catch(e=>{
    signPseudo="";
    $("#auth-err").textContent = e.code==="auth/email-already-in-use" ? "Ce pseudo est déjà pris, connecte-toi à la place."
      : e.code==="auth/weak-password" ? "Mot de passe trop faible. Choisis-en un plus long."
      : e.code==="auth/operation-not-allowed" ? "Comptes pseudo/mot de passe non activés côté Firebase."
      : e.code==="auth/network-request-failed" ? NET : "Impossible de créer ce compte.";
  });
};

$("#btn-login").onclick = ()=>{
  const pseudo = $("#auth-pseudo").value.trim();
  const pass = $("#auth-pass").value;
  const email = pseudoToEmail(pseudo);
  $("#auth-err").textContent="";
  if(!email || !pass) return $("#auth-err").textContent="Renseigne ton pseudo et ton mot de passe.";
  auth.signInWithEmailAndPassword(email, pass).catch(e=>{
    $("#auth-err").textContent = e.code==="auth/network-request-failed" ? NET
      : e.code==="auth/too-many-requests" ? "Trop d'essais. Attends quelques minutes puis réessaie." : "Pseudo ou mot de passe incorrect.";
  });
};

$("#auth-pseudo").onkeydown=e=>{ if(e.key==="Enter") $("#auth-pass").focus(); };
$("#auth-pass").onkeydown=e=>{ if(e.key==="Enter") $("#btn-login").click(); };

$("#btn-logout").onclick = ()=>{ auth.signOut(); };

/* Suppression du compte : l'identité est redemandée, puis le pseudo enregistré et le compte sont effacés */
const parGoogle=()=>!!auth.currentUser&&auth.currentUser.providerData.some(p=>p.providerId==="google.com");
$("#btn-del").onclick=()=>{ $("#del-err").textContent=""; $("#del-pass").value=""; $("#del-pass-f").hidden=parGoogle(); $("#del-google").hidden=!parGoogle(); open("#ov-del"); };
$("#del-pass").onkeydown=e=>{ if(e.key==="Enter") $("#btn-del-ok").click(); };
$("#btn-del-ok").onclick=async()=>{
  const b=$("#btn-del-ok"), u=auth.currentUser, err=$("#del-err"); if(b._busy) return; if(!u) return close("#ov-del"); err.textContent="";
  if(!parGoogle()&&!$("#del-pass").value) return err.textContent="Entre ton mot de passe.";
  b._busy=true; b.classList.add("busy");
  try{
    if(parGoogle()) await u.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider());
    else await net(u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,$("#del-pass").value)));
    await net(db.ref("users/"+u.uid).remove()); await net(u.delete());
    close("#ov-del"); close("#ov-account"); toast("Ton compte est supprimé");
  }catch(e){ err.textContent=/wrong-password|invalid-credential|invalid-login/.test(e.code||"")?"Mot de passe incorrect.":/popup-closed|cancelled-popup/.test(e.code||"")?"":e.code==="auth/popup-blocked"?"Le popup Google a été bloqué : autorise les popups pour ce site.":e.code==="auth/too-many-requests"?"Trop d'essais. Attends quelques minutes puis réessaie.":NET; }
  b._busy=false; b.classList.remove("busy");
};
$("#btn-prive").onclick=()=>open("#ov-prive");
$("#btn-legal").onclick=()=>open("#ov-legal"); $("#btn-legal-prive").onclick=()=>{ close("#ov-legal"); open("#ov-prive"); };

let ytFail=false;
function loadYT(){ const t=document.createElement("script"); t.src="https://www.youtube.com/iframe_api"; t.onerror=()=>{ ytFail=true; ytWarn(); }; document.head.appendChild(t); setTimeout(()=>{ if(!ytReady){ ytFail=true; ytWarn(); } },12000); }
/* Lecteur absent (bloqueur de pub, réseau) : le dire, plutôt que jouer en silence */
function ytWarn(){ const bad=ytFail&&!ytReady; $("#unlock-yt").hidden=!bad; if(tele) return declare(); if(bad&&room&&!isOpen("#audio-unlock")) toast("YouTube ne se charge pas sur ce téléphone : pas de musique ici. Vérifie ton réseau ou ton bloqueur de pub.",6000); }
/* Player YouTube (API IFrame) */
/* Chargé seulement quand un jeu musical est choisi : pas de contact avec YouTube pour les autres jeux */
let ytVu=false; function besoinYT(){ if(!ytVu){ ytVu=true; loadYT(); } }
window.onYouTubeIframeAPIReady = function(){
  ytPlayer = new YT.Player("yt-player",{
    host:"https://www.youtube-nocookie.com",      // mode de confidentialité renforcée de YouTube : à autoriser dans tools/politique.txt
    width:"320", height:"180", videoId:"",
    playerVars:{ playsinline:1, controls:0, disablekb:1, rel:0, modestbranding:1 },
    events:{
      onReady: ()=>{ ytReady=true; ytFail=false; ytWarn(); syncPlayback(); if(testPending){ const t=testPending; testPending=null; playTestTrack(t, testActiveBtn); } },
      onStateChange: ()=>{ fermePub(); syncPlayback(); },      // le lecteur ne change d'état qu'à la fin de la pub
      onError: e=>{ if(!room||!room.state) return; const p=room.state.phase;
        if(enCine(room.state)){ if(tele||isHost||p==="x_load"&&[2,100,101,150].includes(e&&e.data)) roomRef.child("state/err").set(room.state.videoId); return; }      // l'hôte met un autre extrait
        if(tele&&["playing","preload","h_preload","h_play"].includes(p)) return void roomRef.child("state/err").set(room.state.videoId);      // la télé prévient l'hôte
        if(!isHost) return;
        if(p==="playing"||p==="preload") hostEndRound({error:true}); else if(p==="h_preload"||p==="h_play") hostHitsterSkip("error"); }
    }
  });
};


/* ════════ 6. ACCUEIL : créer / rejoindre ════════ */
async function creeSalon(){
  const pseudo = $("#inp-pseudo").value.trim();
  myPseudo = pseudo; store.set("fb_pseudo", pseudo);
  let code; do code=genCode(); while((await net(db.ref("rooms/"+code+"/createdAt").get())).exists());
  const ref=db.ref("rooms/"+code);
  try{ await net(ref.set({
    createdAt: now(), hostId: playerId,
    config:{ playlist:Object.keys(PLAYLISTS)[0], tracks:10, clip:15, mode:"libre", game:homeFan.get(), hitsterTarget:10 },
    state:{ phase:"lobby" },
    players:{ [playerId]:{ pseudo, avatar:myAvatar, score:0, connected:true } }
  })); }catch(e){ ref.remove().catch(()=>{}); throw e; }
  enterRoom(code); setTimeout(menage,6000,code);
}
busy("#btn-create", ()=>$("#inp-pseudo").value.trim()?creeSalon():askPseudo(()=>$("#btn-create").click()));
/* Ménage : chaque salon créé est noté au registre du jour. Une fois par jour et par appareil, on relit les registres de plus de 3 jours
   (les seuls lisibles) et on efface les salons où plus personne n'est connecté. Sans les règles de firebase/regles.json, rien ne se passe. */
const JOUR=864e5;
async function menage(code){
  const j=Math.floor(now()/JOUR), n=x=>db.ref("menage/"+x);
  try{
    await net(n(j).update({at:j*JOUR,["salons/"+code]:true}));
    if(store.get("fb_menage")===String(j)) return; store.set("fb_menage",String(j));
    await Promise.all(Array.from({length:27},(_,i)=>j-4-i).map(async d=>{
      const v=(await net(n(d).get())).val(); if(!v) return; let reste=false;
      for(const c of Object.keys(v.salons||{})){
        const r=(await net(db.ref("rooms/"+c).get())).val(), pris=r&&Object.values(r.players||{}).some(p=>p&&p.connected);
        if(r&&r.createdAt<now()-3*JOUR){ if(pris) reste=true; else await db.ref("rooms/"+c).remove(); }
      }
      if(!reste) await n(d).remove();
    }));
  }catch(e){}
}

/* Même pseudo déjà au salon : « Zoé » devient « Zoé 2 » */
function freePseudo(pseudo, players){
  const same=x=>texte(x).trim().toLowerCase(), used=new Set(Object.entries(players||{}).filter(([id,p])=>id!==playerId&&p&&p.pseudo&&!p.left).map(([,p])=>same(p.pseudo)));
  if(!used.has(same(pseudo))) return pseudo;
  let n=2; const v=()=>[...pseudo].slice(0,11).join("").trim()+" "+n; while(used.has(same(v()))) n++; return v();
}
busy("#btn-join", async ()=>{
  const pseudo = $("#inp-pseudo").value.trim();
  const code = codeSalon($("#inp-code").value);
  if(!pseudo) return askPseudo(()=>$("#btn-join").click());
  if(code.length<5) return toast("Entre le code du salon (5 caractères)");
  store.set("fb_pseudo", pseudo);
  const snap = await net(db.ref("rooms/"+code).get());
  const r = propre(snap.val());
  if(!r||!r.state) return toast("Salon introuvable, vérifie le code");
  const mine=(r.players||{})[playerId], back=!!mine||!!(r.hitster&&(list(r.hitster.order).includes(playerId)||(r.hitster.names||{})[playerId]))||list(r.g&&r.g.order).includes(playerId);
  if(!OVER.includes(r.state.phase) && !back)
    return toast("La partie a déjà commencé dans ce salon");
  myPseudo = freePseudo(pseudo, r.players); avatarLibre(r.players);
  await net(db.ref(`rooms/${code}/players/${playerId}`).set({ pseudo:myPseudo, avatar:myAvatar, score:(mine&&mine.score)||0, connected:true }));
  close("#ov-join"); enterRoom(code);
  if(myPseudo!==pseudo) toast(`« ${pseudo} » est déjà pris : tu es « ${myPseudo} »`,4000);
});

/* Salon en cours, gardé par l'onglet : recharger la page ramène dans la partie */
const tab={ get(){ try{ return JSON.parse(sessionStorage.getItem("fb_room")); }catch(e){ return null; } }, set(v){ try{ v?sessionStorage.setItem("fb_room",JSON.stringify(v)):sessionStorage.removeItem("fb_room"); }catch(e){} } };
async function resume(){
  const t=tabTele.get(); if(t&&!new URLSearchParams(location.search).get("salon")){ try{ if((await net(db.ref("rooms/"+t+"/createdAt").get())).exists()&&!roomRef) return enterTele(t); }catch(e){ toast(NET,4000); } tabTele.set(null); return; }
  const code=tab.get(), url=codeSalon(new URLSearchParams(location.search).get("salon"));
  if(!code||(url&&url!==code)) return;
  try{
    const r=propre((await net(db.ref("rooms/"+code).get())).val()), me=r&&(r.players||{})[playerId];
    if(!me||!me.pseudo||me.left||!r.state||roomRef) return tab.set(null);
    myPseudo=me.pseudo; enterRoom(code); toast("Te revoilà !");
  }catch(e){ $("#inp-code").value=code; drawCells(); toast(NET,4000); }
}

/* Présence : redéclarée après chaque coupure (veille, réseau…) */
let online=false, offT=null;
function declare(){
  if(!roomRef) return;
  if(tele){ const t=roomRef.child("tele/"+teleId); t.onDisconnect().remove(); return void t.set({ at:now(), pret:audioUnlocked, muet:(ytFail&&!ytReady)||sourd }); }
  const c=roomRef.child(`players/${playerId}`);
  c.child("connected").onDisconnect().set(false); c.update({ connected:true, pseudo:myPseudo, avatar:myAvatar });
}
function netStatus(){
  if(online){ clearTimeout(offT); offT=null; if($("#net").classList.contains("show")){ $("#net").classList.remove("show"); } return; }
  if(roomRef&&!offT) offT=setTimeout(()=>{ if(roomRef&&!online) $("#net").classList.add("show"); },2000);
}
const OVER=["lobby","finished","h_end","x_end"];      // hors partie : on peut entrer dans le salon
const inGame=()=>!!(room&&room.state)&&!OVER.includes(room.state.phase||"lobby");

function enterRoom(code){
  roomCode=code; tab.set(code);
  const ref=roomRef=db.ref("rooms/"+code); trusted=false; hostGone=0; away.clear(); declare();
  let neuf=!tele;
  history.pushState({salon:1},"",location.href);      // le bouton Retour du téléphone demande confirmation
  ref.on("value", snap=>{
    if(ref!==roomRef) return;
    const before=room&&room.hostId; room=propre(snap.val());
    if(!room||!room.state){ if(room) ref.child((tele?"tele/"+teleId:`players/${playerId}`)).remove().catch(()=>{}); resetRoom(); toast("Le salon a été fermé"); return; }
    for(const [id,p] of Object.entries(room.players||{})) if(!p||!p.pseudo) delete room.players[id];   // restes d'un joueur parti
    isHost = (room.hostId===playerId);
    if(before&&before!==room.hostId&&!tele) toast(isHost?"Tu es maintenant l'hôte":`${pseudoOf(room.hostId)} est maintenant l'hôte`,3500);
    if(["blindtest","hitster","cine"].includes((room.config||{}).game||"blindtest")) besoinYT();
    render(); tick(); if(neuf){ neuf=false; if(!surTele()) versTele(); }      // télé déjà choisie : elle suit dans le nouveau salon
  });
}
/* ════════ MODE TÉLÉ ════════
   La télé s'inscrit dans rooms/CODE/tele/ID, jamais dans les joueurs. Un salon ouvert depuis la télé n'a pas encore de joueur :
   son hostId est celui de la télé, et le premier téléphone qui entre prend le rôle (watchHost). */
const teleId=store.get("fb_tele_id")||"t_"+Math.random().toString(36).slice(2,10); store.set("fb_tele_id",teleId);
const teles=r=>Object.values((r&&r.tele)||{}).filter(Boolean);
const lien=code=>location.origin+location.pathname+"?salon="+code;
/* Ce téléphone se tait-il ? Oui si une télé joue la musique, sauf choix contraire du joueur (il joue de loin) */
let sonIci=""; try{ sonIci=sessionStorage.getItem("fb_son_ici")||""; }catch(e){}
const muet=()=>!tele&&!!room&&sonIci!==roomCode&&teles(room).some(t=>!t.muet);
const clip=mode=>muet()?mode:mode+" clip";
const tabTele={ get(){ try{ return sessionStorage.getItem("fb_tele"); }catch(e){ return null; } }, set(v){ try{ v?sessionStorage.setItem("fb_tele",v):sessionStorage.removeItem("fb_tele"); }catch(e){} } };
const plein=on=>{ try{ const d=document, p=on?d.documentElement.requestFullscreen&&d.documentElement.requestFullscreen():d.fullscreenElement&&d.exitFullscreen(); p&&p.catch&&p.catch(()=>{}); }catch(e){} };
function enterTele(code){
  tele=true; tv.fluidite(true); tabTele.set(code); document.documentElement.classList.add("tv"); $("#tv-top").hidden=false; $("#t-snd-h").textContent="Le navigateur bloque le son tant que tu n'as pas appuyé sur ce bouton.";
  close("#ov-tele"); keepAwake(); enterRoom(code); tab.set(null);
}
function finTele(){ tele=false; tv.fluidite(false); tabTele.set(null); document.documentElement.classList.remove("tv","calme"); $("#tv-top").hidden=true; tv.effacer(); plein(false); }
function renderTele(st){
  /* Le buzz d'un joueur s'affiche dès qu'il arrive, sans attendre que le téléphone de l'hôte l'ait confirmé */
  if(st.phase==="playing"&&st.buzzer) st={...st,phase:"buzzed",answerDeadline:st.buzzer.at+ANSWER_MS};
  const p=st.phase||"lobby", fin=p==="finished"||p==="x_end"||p==="h_end", sk=p.startsWith("x_")&&!fin&&st.game==="skyjo"; tv.haut(roomCode);
  if(!["reveal","h_reveal"].includes(p)&&!enCine(st)) detachVideo();
  if(p==="h_end") renderHitsterEnd(); else if(fin) renderEnd(); else if(sk) renderPlay(st);
  else { endKey=""; go("#screen-tele"); if(p.startsWith("x_")||p==="lobby"||st.game==="cine"){ hero.unmount(); heroKey=""; if(st.game!=="cine") loadedKey=""; } tv.rendre(st,{ mystery, unveil, clip:attachClip, clipGrand:clipTele, ecran:ecranCine, code:roomCode, lien:lien(roomCode) }); }
  if(fin||sk) tv.effacer();
  if(!audioUnlocked&&!isOpen("#audio-unlock")&&!isOpen("#ov-quit")){ open("#audio-unlock","#btn-unlock"); $("#btn-unlock").hidden=false; $("#unlock-wait").hidden=true; $("#unlock-status").textContent=""; $("#unlock-dots").innerHTML=""; }
  syncPlayback();
}
/* Ouvrir le mode : l'appui débloque le son et le plein écran, avant toute attente du réseau */
const allume=()=>{ unlockAudio(); plein(true); };
busy("#btn-tele-go", async ()=>{
  allume(); let code;
  try{
    do code=genCode(); while((await net(db.ref("rooms/"+code+"/createdAt").get())).exists());
    await net(db.ref("rooms/"+code).set({ createdAt:now(), hostId:teleId, config:{ playlist:Object.keys(PLAYLISTS)[0], tracks:10, clip:15, mode:"libre", game:homeFan.get(), hitsterTarget:10 }, state:{ phase:"lobby" } }));
  }catch(e){ plein(false); throw e; }
  enterTele(code); setTimeout(menage,6000,code);
});
busy("#btn-tele-code", async ()=>{
  const code=codeSalon($("#inp-tele").value), err=$("#tele-err"); err.textContent=""; if(code.length<5) return err.textContent="Le code a 5 caractères.";
  allume(); let r; try{ r=(await net(db.ref("rooms/"+code).get())).val(); }catch(e){ plein(false); throw e; }
  if(!r||!r.state){ plein(false); return err.textContent="Salon introuvable, vérifie le code."; }
  enterTele(code);
});
/* ── Page ouverte sur la télé par la recherche de télé (?ecran=CODE) : aucun bouton, aucun appui possible, tout part seul ── */
let sourd=false;       // la télé refuse de lancer la musique seule : les téléphones la gardent
async function recevoir(){
  const dit=t=>{ $("#recu-t").textContent=t; }; audioUnlocked=true;
  for(;;){
    try{
      const r=(await net(db.ref("rooms/"+recu).get())).val();
      if(!r||!r.state) return dit("Crée un salon sur ton téléphone, il s'affichera ici.");
      dit("Crée un salon sur ton téléphone, il s'affichera ici."); enterTele(recu); break;
    }catch(e){ dit("Connexion au salon…"); await new Promise(f=>setTimeout(f,3000)); }
  }
  let n=0; setInterval(()=>{ const p=room&&room.state&&room.state.phase; let s=-9; try{ s=ytReady?ytPlayer.getPlayerState():-9; }catch(e){}
    if(!["playing","h_play","x_c"].includes(p)||s===-9){ n=0; return; }
    if(s===1){ n=0; if(sourd){ sourd=false; declare(); } } else if(s!==3&&++n===6&&!sourd){ sourd=true; declare(); } },1000);
}
/* ── Côté téléphone : chercher la télé, puis lui envoyer le salon ── */
const ecranGarde={ get(){ try{ return sessionStorage.getItem("fb_cast"); }catch(e){ return null; } }, set(v){ try{ v?sessionStorage.setItem("fb_cast","1"):sessionStorage.removeItem("fb_cast"); }catch(e){} } };
const surTele=()=>teles(room).length>0;
let envoi=0;
async function versTele(){
  if(!ecran.actif()||!roomCode) return; const n=++envoi, code=roomCode, moi=()=>n===envoi&&roomCode===code&&ecran.actif();
  for(let i=0;i<2;i++){
    if(!await ecran.montrer(new URL("ecran.html?2d&ecran="+code,location.href).href)) break;
    for(let k=0;k<30;k++){ if(!moi()||surTele()) return; await new Promise(f=>setTimeout(f,500)); }
  }
  if(moi()) toast("La télé n'affiche pas le salon. Touche l'icône télé, puis « Arrêter », et réessaie.",6000);
}
const CAST={ charge:["cherche","On prépare la recherche…"], rien:["cherche","On cherche une télé sur ton Wi-Fi…"], pret:["trouve","Une télé est disponible"], connexion:["cherche","Connexion à la télé…"], oui:["trouve",""] };
function drawCast(){
  const e=ecran.lire(), non=e==="non", oui=e==="oui", c=CAST[e];
  $("#cast-non").hidden=!non; $("#cast-etat").hidden=non; $("#btn-cast").hidden=non||oui; $("#btn-cast-stop").hidden=!oui;
  if(c){ $("#cast-etat").className=c[0]; $("#cast-txt").textContent=oui?"Connecté à "+ecran.nom():c[1]; }
  $("#btn-cast").disabled=e==="charge"||e==="connexion"; if(non) $("#tele-plus").open=true;
}
ecran.surEtat(e=>{ if(e==="oui"){ ecranGarde.set(true); if(roomRef&&!surTele()) versTele(); } else if(["pret","rien"].includes(e)) ecranGarde.set(false); drawCast(); $("#btn-l-tele").classList.toggle("on",ecran.actif()||surTele()); });
/* L'appui ouvre tout de suite la liste des télés : Chrome la refuse si on attend le réseau avant */
busy("#btn-cast", async ()=>{
  $("#cast-err").textContent="";
  if(!roomRef&&!$("#inp-pseudo").value.trim()){ close("#ov-tele"); return askPseudo(()=>$("#btn-cast").click()); }
  const r=await ecran.choisir();
  if(r==="annule") return; if(r==="echec"){ if(!isOpen("#ov-tele")) ouvreTele(); return void($("#cast-err").textContent="Aucune télé trouvée. Vérifie que la télé est allumée et sur le même Wi-Fi que ton téléphone."); }
  if(!roomRef){ await creeSalon(); close("#ov-tele"); }
  toast("Ton salon arrive sur la télé",3500);
});
$("#btn-cast-stop").onclick=()=>{ ecran.arreter(); close("#ov-tele"); toast("Télé arrêtée"); };
$("#inp-tele").oninput=e=>{ e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,""); $("#tele-err").textContent=""; };
$("#inp-tele").onkeydown=e=>{ if(e.key==="Enter") $("#btn-tele-code").click(); };
/* La fenêtre cherche la télé ; en dessous, le code en secours. La même feuille explique le mode depuis le salon, et le lance depuis l'accueil */
function ouvreTele(){ const s=!!roomRef; $("#cast-err").textContent=""; $("#tele-plus").open=!tactile; ecran.preparer(); drawCast(); $("#tele-ici").hidden=s; $("#tele-aide").hidden=!s; $("#tele-tel").hidden=!(tactile&&innerWidth<900); if(s){ $("#tele-site").textContent=(location.host+location.pathname).replace(/\/$/,""); $("#tele-code").textContent=roomCode; } $("#tele-err").textContent=""; open("#ov-tele",undefined); }
$("#btn-tele").onclick=$("#btn-l-tele").onclick=ouvreTele;
document.querySelectorAll("#tele-son button").forEach(b=>b.onclick=()=>{ sonIci=b.dataset.v==="ici"?roomCode:""; try{ sessionStorage.setItem("fb_son_ici",sonIci); }catch(e){} render(); });
function drawTele(){ const on=teles(room).length>0, w=$("#lobby-tele"); $("#btn-l-tele").classList.toggle("on",on||ecran.actif()); if(on&&w.hidden){ if(!calm()) gsap.fromTo(w,{y:-14,opacity:0},{y:0,opacity:1,duration:.4,ease:"back.out(1.8)",clearProps:"transform,opacity"}); if(isOpen("#ov-tele")){ close("#ov-tele"); toast("La télé est connectée"); } } w.hidden=!on;
  document.querySelectorAll("#tele-son button").forEach(b=>{ const o=(b.dataset.v==="ici")===(sonIci===roomCode); b.classList.toggle("on",o); b.setAttribute("aria-pressed",o); }); }
$("#btn-tv-plein").onclick=()=>plein(!document.fullscreenElement); $("#btn-tv-exit").onclick=askQuit;
/* Boutons et curseur s'effacent quand personne ne touche à la télé */
{ let t=0; const bouge=()=>{ if(!tele) return; document.documentElement.classList.remove("calme"); clearTimeout(t); t=setTimeout(()=>tele&&document.documentElement.classList.add("calme"),4000); }; ["pointermove","pointerdown","keydown"].forEach(e=>addEventListener(e,bouge,{passive:true})); }

/* ════════ PALMARÈS ════════ */
/* Une partie finie, et jouée jusqu'au bout, entre au palmarès ; l'écran de fin fête un record ou une première victoire */
function feter(sel,st,e){
  const b=$(sel); if(b._fin!==st.fin){ b._fin=st.fin; b.hidden=true; } if(tele||!e||st.short||!st.fin) return;
  const q=palma.noter(roomCode+"-"+st.fin,{ ...e, t:st.fin }); if(!q) return;
  b.innerHTML=icon(q==="record"?"medal":"trophy")+`<span>${q==="record"?"Nouveau record !":"Ta première victoire à ce jeu !"}</span>`; b.hidden=false; if(!calm()) gsap.fromTo(b,{scale:0,rotation:-12},{scale:1,rotation:-2,duration:.8,delay:2.4,ease:"elastic.out(1,.5)"});
}
function drawPalm(){
  if(!isOpen("#ov-palm")) return; const L=palma.parties(), T=palma.bilan(null,L), n=(v,s)=>`<div><b>${v}</b><span>${s}${v>1&&s!=="de suite"?"s":""}</span></div>`;
  $("#palm-av").src=avUrl(myAvatar); $("#palm-nom").textContent=$("#inp-pseudo").value.trim()||"Toi"; $("#palm-tot").innerHTML=n(T.n,"partie")+n(T.v,"victoire")+n(T.serie,"de suite");
  $("#palm-vide").hidden=!!L.length; $("#palm-dern").hidden=$("#btn-palm-x").hidden=!L.length;
  $("#palm-jeux").innerHTML=Object.keys(GAMES).map(g=>{ const b=palma.bilan(g,L); return `<div class="pj${b.n?"":" non"}" style="--c:${GAMES[g].c}">${gameCard(g)}<div><b>${GAMES[g].nom}</b><small>${b.n?`${b.v} victoire${b.v>1?"s":""} sur ${b.n}`:"Pas encore joué"}</small></div>${b.n&&b.rec!=null?`<p><b>${String(b.rec).replace("-","−")}</b><small>${Math.abs(b.rec)>1?b.u:b.u.replace(/^(\S+)s\b/,"$1")}</small></p>`:""}</div>`; }).join("");
  $("#palm-list").innerHTML=L.slice(0,10).map(e=>`<li><i style="--c:${GAMES[e.g].c}">${icon(palma.gagnee(e)?"trophy":"cards")}</i><div><b>${GAMES[e.g].nom}</b><small>${palma.jour(e.t)}</small></div><span class="${palma.gagnee(e)?"g":""}">${palma.rang(e)}</span></li>`).join("");
}
$("#btn-palm").onclick=()=>{ open("#ov-palm"); $("#ov-palm .sheet-in").scrollTop=0; drawPalm(); enter("#palm-jeux .pj,#palm-tot>div",{to:{delay:.15,stagger:.04}}); };
$("#btn-palm-x").onclick=()=>open("#ov-palm-x");
busy("#btn-palm-ok", async ()=>{ await net(palma.effacer()); close("#ov-palm-x"); drawPalm(); toast("Palmarès effacé"); });

/* Quitter : le rôle d'hôte passe à un autre joueur, la partie continue */
function leaveRoom(){
  if(roomRef){
    const ref=roomRef, me=`players/${playerId}`, r=room; ref.off();
    if(tele){ const t=ref.child("tele/"+teleId); t.onDisconnect().cancel(); r&&Object.keys(r.players||{}).length?t.remove().catch(()=>{}):ref.remove().catch(()=>{}); return resetRoom(); }
    ref.child(me+"/connected").onDisconnect().cancel();
    const others=Object.entries((r&&r.players)||{}).filter(([id,p])=>id!==playerId&&!p.left);
    if(r&&!others.length) teles(r).length?ref.update({ players:null, g:null, hitster:null, night:null, done:null, levels:null, tracks:null, state:{phase:"lobby"} }):ref.remove().catch(()=>{});      // la télé reste ouverte pour les prochains
    else if(r){
      const u={}; if(r.state.phase==="lobby") u[me]=null; else { u[me+"/connected"]=false; u[me+"/left"]=true; }   // son score reste au classement
      if(r.hostId===playerId) u.hostId=(others.filter(([,p])=>p.connected!==false).sort()[0]||others.sort()[0])[0];
      ref.update(u);
    }
  }
  resetRoom();
}
function resetRoom(){
  if(roomRef) roomRef.off();
  detachVideo(); try{ if(ytReady) ytPlayer.stopVideo(); }catch(e){}
  roomRef=null; room=null; roomCode=null; isHost=false; tab.set(null); if(tele) finTele(); taire(false); netStatus(); $("#net").classList.remove("show"); clearTimeout(offT); offT=null;
  armReadySent=0; loadedKey="";
  heroKey=""; endKey=""; revealKey=""; hCardKey=""; lobbyCode=""; resetView(); viewing=false; $("#inp-code").value=""; drawCells();
  ["#ov-reveal","#ov-hreveal","#ov-answer","#ov-board","#ov-view","#ov-quit","#ov-rules","#ov-cats","#audio-unlock"].forEach(close);
  history.replaceState(null,"",location.pathname+(recu?location.search:""));
  showHome();
}

/* Demande de confirmation avant de quitter */
function askQuit(){
  if(!roomRef||!room) return; const play=inGame(), n=connectedEntries().length;
  if(tele){ $("#t-quit").textContent="Quitter le mode télé ?"; $("#quit-hint").textContent=n?"La partie continue sur les téléphones.":"Le salon sera fermé."; $("#btn-quit-stop").hidden=true; return void open("#ov-quit"); }
  $("#t-quit").textContent=play?"Quitter la partie ?":"Quitter le salon ?";
  $("#quit-hint").textContent=n<2?(play?"La partie s'arrêtera.":"Le salon sera fermé."):isHost?"Les autres continuent sans toi : un autre joueur devient l'hôte.":play?"Tu pourras revenir avec le code "+roomCode+".":"Tu pourras revenir avec le même code.";
  $("#btn-quit-stop").hidden=!(isHost&&play); open("#ov-quit");
}
document.querySelectorAll("[data-quit]").forEach(b=>b.onclick=askQuit);
$("#btn-quit-go").onclick=()=>leaveRoom();
$("#btn-quit-stop").onclick=()=>{ close("#ov-quit"); if(isHost&&room) hostStop(); };
$("#btn-leave").onclick = $("#btn-home-end").onclick = $("#btn-h-home-end").onclick = ()=>leaveRoom();
addEventListener("popstate",()=>{
  if(!roomRef) return; history.pushState({salon:1},"",location.href);
  if(isOpen("#ov-quit")) return close("#ov-quit"); if(viewing) return closeView(); if(pubVue) return fermePub(); if(isOpen("#ov-board")) return closeBoard(); if(isOpen("#ov-rules")) return close("#ov-rules"); if(isOpen("#ov-cats")) return close("#ov-cats"); askQuit();
});

$("#btn-share").onclick = async ()=>{
  const url = location.origin + location.pathname + "?salon=" + roomCode;
  const text = `Rejoins notre partie FAMILY BUZZ ! Code : ${roomCode}\n${url}`;
  if(navigator.share){ try{ await navigator.share({title:"Family Buzz", text, url}); return; }catch(e){ if(e.name==="AbortError") return; } }
  try{ await navigator.clipboard.writeText(text); toast("Lien copié"); }
  catch(e){ prompt("Copie ce lien :", url); }
};


/* ════════ ACCUEIL : éventail des jeux ════════ */
const homeFan=fan($("#home-fan"),{onchange:g=>{ store.set("fb_game",g); homeInfo(true); }});
if(GAMES[store.get("fb_game")]) homeFan.set(store.get("fb_game"),true);
const meta=g=>`<span>${icon("users")}${GAMES[g].de}<b class="sr"> joueurs</b></span><span>${icon("timer")}${GAMES[g].duree}</span>`;
function homeInfo(anim){
  const g=homeFan.get(), G=GAMES[g]; $("#home-acc").textContent=G.acc; $("#home-meta").innerHTML=meta(g); $("#btn-create span").textContent="Jouer "+G.a;
  $("#home-dots").innerHTML=Object.keys(GAMES).map(k=>`<s class="${k===g?"on":""}" style="--c:${G.c}"></s>`).join("");
  if(anim&&!calm()) gsap.fromTo(["#home-acc","#home-meta"],{y:10,opacity:0},{y:0,opacity:1,duration:.3,stagger:.05,ease:"power2.out"});
}
function showHome(){
  const code=$("#inp-code").value; $("#btn-join-open").lastChild.textContent=code.length===5?`Rejoindre ${code}`:"Rejoindre un salon";
  homeInfo(); hero.unmount(); heroKey="";
  go("#screen-home",()=>{ homeFan.intro(); enter("#screen-home .home-form>*",{from:{y:50}}); if(!calm()) gsap.fromTo("#logo",{scale:.4,rotation:-12},{scale:1,rotation:0,duration:.9,delay:.15,ease:"elastic.out(1,.6)"}); });
}
/* Règles : une fiche courte par jeu, ouverte seulement sur demande */
function rules(g){ const G=GAMES[g]; $("#t-rules").textContent=G.nom; $("#rules-card").innerHTML=gameCard(g); $("#rules-meta").innerHTML=meta(g); $("#rules-list").innerHTML=G.regles.map(([i,x])=>`<li><i style="--c:${G.c}">${icon(i)}</i><span>${escapeHtml(x)}</span></li>`).join(""); open("#ov-rules"); if(!calm()) gsap.fromTo("#rules-card .gc",{rotationY:180,scale:.5},{rotationY:0,scale:1,duration:.7,ease:"back.out(1.5)"}); }
$("#btn-rules").onclick=()=>rules(homeFan.get()); $("#btn-l-rules").onclick=()=>room&&rules(room.config.game);
/* Cellules du code */
function drawCells(){ const v=$("#inp-code").value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,5); $("#inp-code").value=v; $("#code-cells").innerHTML=[0,1,2,3,4].map(i=>`<b class="${v[i]?"on":""} ${i===Math.min(v.length,4)?"cur":""}" style="--c:${RAYS[i]}">${escapeHtml(v[i]||"")}</b>`).join(""); }
$("#inp-code").oninput=()=>{ drawCells(); const n=$("#inp-code").value.length, b=$("#code-cells").children[n-1]; if(b&&!calm()) gsap.fromTo(b,{rotationX:-90},{rotationX:0,duration:.35,ease:"back.out(2)"}); };
$("#inp-code").onkeydown=e=>{ if(e.key==="Enter") $("#btn-join").click(); };
$("#btn-join-open").onclick=()=>{ if(!$("#inp-pseudo").value.trim()) return askPseudo(()=>$("#btn-join-open").click()); if($("#inp-code").value.length===5&&new URLSearchParams(location.search).get("salon")) return $("#btn-join").click(); open("#ov-join","#inp-code"); };

/* ════════ CARTE EN GRAND ════════ */
let viewing=false;
function viewCard(c,mode){ viewing=true; const t=THEME.playlists[c.pl]; $("#ov-view").style.setProperty("--fc",t.color); $("#ov-view").style.setProperty("--fd",t.deep); $("#view-text").textContent=`${c.t}, ${c.a}, ${c.y}`; open("#ov-view"); hero.listen(false); hero.toBack(); hero.mount($("#view-stage")); hero.prepare(c,mode); hero.reveal(); }
function closeView(){ if(!viewing) return; viewing=false; close("#ov-view"); heroKey=""; hero.unmount(); if(room) render(); }
/* Carte mystère : dos visible, face prête mais cachée. key = une manche */
let heroKey="";
function mystery(stage,key,card,mode){ if(viewing) return; hero.mount(stage); if(heroKey===key) return; const again=heroKey===""; heroKey=key; if(again&&!key.startsWith("wait")) hero.toBack(); else { hero.deal(); son.carte(); } if(card) hero.prepare(card,mode); }
function unveil(stage,key,card,mode){ if(viewing){ viewing=false; close("#ov-view"); } if(heroKey==="R"+key) return false; heroKey="R"+key; hero.listen(false); hero.mount(stage); hero.prepare(card,mode); hero.reveal(); son.retourne(); return true; }
function sound(pre,on){ hero.listen(on); $(pre+"-rings").classList.toggle("on",on); $(pre+"-eq").classList.toggle("on",on); }
["#g-eq","#h-eq"].forEach(s=>{ $(s).innerHTML=[0,1,2,"g",3,4,5].map(i=>i==="g"?'<s class="gap"></s>':`<s style="--c:${RAYS[i]};--d:-${(i*.37)%1}s;--t:${(.5+(i*.23)%.5).toFixed(2)}s"></s>`).join(""); });

/* ════════ 7. SALON : réglages (hôte) ════════ */
const lobbyFan=fan($("#lobby-fan"),{can:()=>isHost,onchange:g=>isHost&&roomRef&&roomRef.child("config/game").set(g)});
/* Réglages des jeux du socle, décrits dans games/liste.js */
function initGameSettings(){
  for(const [g,G] of Object.entries(GAMES)) if(G.reglages){
    const d=document.createElement("div"); d.dataset.gameRow=g; d.hidden=true;
    d.innerHTML=(g==="cine"?`<h2 class="sec">${icon("film")}Catégories <span id="cat-count"></span></h2><button class="kf" id="btn-cats" aria-haspopup="dialog"></button>`:g==="quiz"?`<h2 class="sec">${icon("user")}Ton niveau</h2><div class="seg lv" role="group" aria-label="Ton niveau">${LEVELS.map(([k,n,a])=>`<button data-lv="${k}">${n}<small>${a}</small></button>`).join("")}</div>`:"")+
      `<div class="panel rows">${G.reglages.map(r=>r.opts?`<div class="row col"><span class="lbl">${r.label}</span><div class="seg${r.opts.length>3?" quatre":""}" role="group" aria-label="${r.label}">${r.opts.map(([v,n])=>`<button data-cfg="${r.k}" data-v="${v}">${n}</button>`).join("")}</div>${r.opts[0][2]?`<p class="hint" data-desc="${r.k}"></p>`:""}${r.k==="bacM"?`<div class="bacc" id="bac-cats">${BAC.map((n,i)=>`<button data-c="${i}">${n}</button>`).join("")}</div>`:""}</div>`
        :`<div class="row"><span class="lbl">${r.label}</span><div class="stepper"><button data-num="${r.k}" data-dir="-1" aria-label="${r.label} : moins">${icon("minus")}</button><output data-out="${r.k}">${r.def}</output><button data-num="${r.k}" data-dir="1" aria-label="${r.label} : plus">${icon("plus")}</button></div></div>`).join("")}</div>`;
    $("#lobby-settings").append(d);
    if(g==="cine") initChoix("cine");
    if(g==="blindtest"){ const a=$("#set-mode").closest(".row"); d.querySelectorAll(".row").forEach((r,i)=>{ if(i) r.dataset.bt="choix"; a.before(r); }); d.remove(); a.closest(".panel").querySelectorAll("[data-cfg]").forEach(b=>b.onclick=()=>isHost&&roomRef.child("config/"+b.dataset.cfg).set(b.dataset.v)); continue; }      // ses réglages rejoignent ceux qui existent déjà
    d.querySelectorAll("[data-cfg]").forEach(b=>b.onclick=()=>isHost&&roomRef.child("config/"+b.dataset.cfg).set(b.dataset.v));
    d.querySelectorAll("[data-num]").forEach(b=>b.onclick=()=>{ if(!isHost) return; const r=G.reglages.find(x=>x.k===b.dataset.num); roomRef.child("config/"+r.k).set(Math.max(r.min,Math.min(r.max,reglage(r.k)+r.pas*+b.dataset.dir))); });
    d.querySelectorAll("[data-lv]").forEach(b=>b.onclick=()=>{ store.set("fb_level",b.dataset.lv); roomRef.child("levels/"+playerId).set(b.dataset.lv); });
    d.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ if(!isHost) return; const i=+b.dataset.c, s=categories(room.config.bacC), k=s.includes(i)?s.filter(x=>x!==i):[...s,i]; if(k.length>5) return toast("Cinq catégories maximum : retires-en une"); roomRef.child("config/bacC").set(k.join()); });
  }
}
/* Score de la soirée : 50, 30, 20 points aux trois premiers, 10 aux autres. Ex æquo : même somme. */
function awards(L){
  const now=room.night||{}, up={}, gain={}; if(!L.some(([,s])=>s>0)) return up;
  const camp=pid=>{ const k=eqDe(room,pid); return k==null?pid:k; };      // en équipes, chacun reçoit les points de son équipe
  for(const [pid,s] of L){ if(!(room.players||{})[pid]||room.players[pid].left) continue; const r=new Set(L.filter(([,o])=>o>s).map(([p])=>camp(p))).size; gain[pid]=s>0?[50,30,20][r]||10:10; up["night/"+pid]=(now[pid]||0)+gain[pid]; }
  const g=room.config.game; up["done/"+g]=((room.done||{})[g]||0)+1; up["state/night"]=gain; return up;
}
$("#btn-night0").onclick=()=>{ if(isHost){ roomRef.update({night:null,done:null}); toast("Score de la soirée remis à zéro"); } };
/* Scores pour la soirée : en équipes, chaque joueur compte pour le total de son équipe */
const parEquipe=(L,o={})=>{ if(!nbEq(room)) return L; const T=classement(room,o), b=GAMES[room.config.game].bas; return T.flatMap(t=>t.m.map(p=>[p,b?10000-t.s:t.v])); };
/* Choix multiple du salon : playlists du Blind Test, catégories du Ciné Quiz. Un champ dans le salon, un panneau pour cocher. Chaque appui est partagé tout de suite avec les invités.
   corps : cases du panneau. coches(v) : clés des cases cochées. L(v) : cases à montrer dans le champ, et mix(v) celle qui les remplace toutes */
const emb=(n,l)=>`<img src="assets/emblems/${n}.webp" alt="" width="440" height="440"${l===true?' loading="lazy"':""}>`;
const tuile=x=>`<button class="kt${Array.isArray(x.em)?" kt0":""}${x.large?" large":""}" data-k="${x.k||""}" aria-pressed="false" style="--c:${x.c}"><span class="im">${[].concat(x.em).map(n=>emb(n,true)).join("")}</span><b>${x.nom}${x.sous?`<small>${x.sous}</small>`:""}</b><i>${icon("check")}</i></button>`;
const cases=(T,nom,sous)=>`${sous!=null?`<h3 class="sec">${nom}${sous?` <span>${sous}</span>`:""}</h3>`:""}<div class="kg" role="group" aria-label="${nom}, un ou plusieurs choix">${T.map(tuile).join("")}</div>`;
const CHOIX={
  cine:{champ:"cineG",b:"#btn-cats",n:"#cat-count",titre:"Catégories",corps:()=>cases([TOUS,...GENRES],"Genres")+cases(FILTRES,"Affiner","pays et époque"),
    coches:v=>{ const {g,f}=lire(v); return [...(g.length?g:[{k:""}]),...f].map(x=>x.k); }, bascule, nombre:v=>combien(v,setting(room,"cineT")), lettres:enLettres, L:v=>{ const {g,f}=lire(v); return [...g,...f]; }, mix:()=>TOUS},
  blindtest:{champ:"playlist",b:"#btn-pls",n:"#pl-count",titre:"Playlists",corps:()=>`<div class="kg deux" role="group" aria-label="Tout mélanger">${MIX.map(tuile).join("")}</div>`+cases(CHANSONS,"Chansons","une ou plusieurs")+cases(AUTRES,"Écran et classiques",""),
    coches:v=>{ const {mix,L}=lirePl(v); return mix?[mix.k]:L.map(x=>x.k); }, bascule:basculePl, nombre:v=>titresPl(v).length, lettres:enLettresPl, L:v=>lirePl(v).L, mix:v=>lirePl(v).mix}
};
const choisi=S=>S.champ==="playlist"?room.config.playlist:setting(room,S.champ);
function initChoix(g){ const S=CHOIX[g]; $(S.b).onclick=()=>{ if(!isHost) return; monteChoix(g); open("#ov-cats"); $("#ov-cats .sheet-in").scrollTop=0; }; }
/* Le panneau sert aux deux jeux : ses cases changent avec le jeu du salon. Ses dessins ne sont chargés que chez l'hôte */
function monteChoix(g){
  const o=$("#ov-cats"), S=CHOIX[g]; if(o._g===g) return; o._g=g; $("#t-cats").textContent=S.titre; $("#cats-corps").innerHTML=S.corps(); o.querySelectorAll("img").forEach(e=>e.loading="eager");
  o.querySelectorAll(".kt").forEach(b=>b.onclick=()=>{ if(!isHost||!room) return; if(b.classList.contains("vide")) return toast("Aucun titre avec ces choix"); const v=choisi(S), n=S.bascule(v,b.dataset.k); if(n!==v) roomRef.child("config/"+S.champ).set(n); });
  peintChoix(S);
}
function peintChoix(S){
  const v=choisi(S), n=S.nombre(v), ok=S.coches(v); $("#cats-ok span").textContent=n?`Valider, ${n} titre${n>1?"s":""}`:"Aucun titre"; $("#cats-ok").classList.toggle("off",!n);
  document.querySelectorAll("#ov-cats .kt").forEach(e=>{ const k=e.dataset.k, on=ok.includes(k), vide=!on&&!S.nombre(S.bascule(v,k)); e.setAttribute("aria-pressed",on); e.classList.toggle("vide",vide); e.setAttribute("aria-disabled",vide); });
}
function renderChoixSalon(g,fresh){
  const S=CHOIX[g], v=choisi(S), n=S.nombre(v), b=$(S.b); $(S.n).textContent=n>1?n+" titres":n?"1 titre":"aucun titre";
  if(isHost){ monteChoix(g); peintChoix(S); }
  if(b._k===v+isHost) return; b._k=v+isHost; const r=S.lettres(v), L=S.L(v), M=L.length>4?L.slice(0,3):L, X=S.mix(v);
  b.innerHTML=`<span class="km">${L.length?M.map(x=>`<i style="--c:${x.c}">${emb(x.em)}</i>`).join("")+(L.length>4?`<i class="plus">+${L.length-3}</i>`:""):`<i class="tous" style="--c:${X.c}">${X.em.map(emb).join("")}</i>`}</span><span class="kn"><b>${r.t}</b>${r.f?`<small>${r.f}</small>`:""}</span>${isHost?`<span class="kc">${icon("down")}</span>`:""}`;
  b.disabled=!isHost; if(!fresh&&!calm()) gsap.fromTo(b.querySelectorAll(".km i"),{scale:.6},{scale:1,duration:.4,stagger:.04,ease:"back.out(2.2)",clearProps:"transform"});
}
/* Nombre d'extraits : jamais plus que de titres dans la catégorie choisie */
const reglage=k=>k==="cineN"?Math.min(setting(room,k),combien(setting(room,"cineG"),setting(room,"cineT"))):setting(room,k);
function initSettingsUI(){
  initChoix("blindtest");
  document.querySelectorAll("#set-mode button").forEach(b=>b.onclick=()=>isHost&&roomRef.child("config/mode").set(b.dataset.v));
  $("#h-deck-count").textContent=HITSTER_DECK.filter(c=>!c.bis).length+" cartes";
  document.querySelectorAll(".stepper button").forEach(b=>b.onclick=()=>{
    if(!isHost||!room) return; const dir=+b.dataset.dir,cfg=room.config;
    if(b.dataset.step==="tracks"){ const max=titresPl(cfg.playlist).length; roomRef.child("config/tracks").set(Math.max(3,Math.min(max,Math.min(max,cfg.tracks||10)+dir))); }
    else if(b.dataset.step==="clip") roomRef.child("config/clip").set(Math.max(10,Math.min(30,(cfg.clip||15)+dir*5)));
    else roomRef.child("config/hitsterTarget").set(Math.max(6,Math.min(15,(cfg.hitsterTarget||10)+dir)));
  });
}

$("#btn-start").onclick = ()=>{
  if(!isHost||!room||!room.state||room.state.phase!=="lobby") return;      // un second appui ne relance rien
  const cfg = room.config, startedWith = connectedEntries().length, miss=(GAMES[cfg.game]||{}).min-startedWith;
  if(miss>0) return toast(`${GAMES[cfg.game].nom} se joue à ${GAMES[cfg.game].min} au moins : il manque ${miss} joueur${miss>1?"s":""}`,3500);
  const vides=Array.from({length:nbEq(room)},(_,k)=>k).filter(k=>!membres(room,k).some(p=>!isAway(p))); if(vides.length) return toast(`L'équipe ${nomEq(room,vides[0])} est vide : il lui faut un joueur`,3500);
  if(PLAY[cfg.game]){ if(cfg.game==="bac"&&setting(room,"bacM")==="choix"&&categories(cfg.bacC).length!==5) return toast("Choisis cinq catégories"); if(cfg.game==="cine"&&!combien(setting(room,"cineG"),setting(room,"cineT"))) return toast("Aucun titre avec ces catégories : change ton choix"); return PLAY[cfg.game].start(); }

  if(cfg.game==="hitster"){
    const tous = alterner(room,connectedEntries().map(([pid])=>pid)), order = nbEq(room)?tous.slice(0,nbEq(room)):tous;      // en équipes : un représentant par équipe, remplacé après chaque tour
    if(order.length===0) return;
    let idxs = HITSTER_DECK.map((_,i)=>i).filter(i=>!HITSTER_DECK[i].bis);      // bis : même chanson déjà dans le paquet
    for(let i=idxs.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [idxs[i],idxs[j]]=[idxs[j],idxs[i]]; }
    idxs=idxs.slice(0,400);      // tirage de la partie : largement assez, et le salon reste léger pour les télés
    const timelines={}; let pos=0;
    order.forEach(pid=>{
      const cards=[idxs[pos],idxs[pos+1]]; pos+=2;
      cards.sort((a,b)=>HITSTER_DECK[a].y-HITSTER_DECK[b].y);
      timelines[cleLigne(room,pid)]=cards;
    });
    const current = idxs[pos];
    const target = Math.max(6, Math.min(15, cfg.hitsterTarget||10));
    const names={}; tous.forEach(pid=>names[pid]=pseudoOf(pid));      // gardés même si un joueur part
    roomRef.update({ startedWith, ...tailles(room,tous), hitster:{ deckIds:idxs, deckPos:pos, order, names, turnIdx:0, timelines, discard:[], current, winner:null, target },
      state:{ phase:"armed", armedAt:now(), videoId:HITSTER_DECK[current].id } });
    return;
  }

  const all = [...titresPl(cfg.playlist)];
  for(let i=all.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [all[i],all[j]]=[all[j],all[i]]; }
  const tracks = all.slice(0, Math.min(cfg.tracks, all.length));
  // Phase de préparation : tout le monde active son son AVANT le 1er titre
  const updates = { tracks, startedWith, ...tailles(room,connectedEntries().map(([id])=>id)), state:{ phase:"armed", armedAt:now(), videoId:tracks[0].id } };
  Object.keys(room.players||{}).forEach(pid=>updates[`players/${pid}/score`]=0);
  roomRef.update(updates);
};

$("#btn-replay").onclick = $("#btn-h-replay-game").onclick = ()=>{
  if(!isHost||!room) return; const u={ state:{phase:"lobby"}, g:null };
  Object.entries(room.players||{}).forEach(([id,p])=>{ if(p.left) u["players/"+id]=null; });
  roomRef.update(u);
};

/* ════════ 8. LOGIQUE HÔTE (arbitre de la partie) ════════ */
let armReadySent=0;

/* Maintien de l'écran allumé pendant la partie (évite les fausses déconnexions) */
let wakeLock=null;
async function keepAwake(){ try{ if(navigator.wakeLock) wakeLock=await navigator.wakeLock.request("screen"); }catch(e){} }
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible"){ keepAwake(); syncPlayback(); tick(); } });

function connectedEntries(){
  return Object.entries(room.players||{}).filter(([id,p])=>p.connected!==false);
}
function allConnectedOut(st){
  const conn = connectedEntries();
  return conn.length>0 && conn.every(([id])=>(st.blocked||{})[id]||(st.passed||{})[id]);
}

/* L'arbitre ne garde aucun minuteur : tout se déduit de l'état du salon et de l'heure du serveur.
   N'importe quel téléphone peut donc reprendre ce rôle au milieu d'une manche. */
const ARM_MS=45000, ANSWER_MS=20000, REVEAL_MS=10000, H_ANNOUNCE_MS=2200, H_REVEAL_MS=8000, H_SKIP_MS=3000, ALONE_MS=30000;
let trusted=false, checking=false, ticking=false, lastTick=0, hostGone=0, aloneSince=0;
const away=new Map();        // joueur → moment où l'absence a été vue
function awayFor(pid){
  const p=(room.players||{})[pid]; if(!p||p.left) return Infinity;
  if(p.connected!==false){ away.delete(pid); return 0; }
  if(!away.has(pid)) away.set(pid,Date.now()); return Date.now()-away.get(pid);
}
function tick(){
  if(tele||!roomRef||!room||!room.state) return;
  // Page gelée (veille) ou réseau perdu : un autre a pu devenir l'hôte entre-temps. Avant d'arbitrer à nouveau,
  // on attend un accusé du serveur, qui arrive toujours après l'état à jour du salon.
  const gap=Date.now()-lastTick; lastTick=Date.now(); if(gap>2500) trusted=false;
  if(!online) return;
  if(!trusted){
    if(checking) return; checking=true; const ref=roomRef, end=()=>{ checking=false; };
    ref.child(`players/${playerId}/connected`).set(true).then(()=>{ end(); if(ref===roomRef&&online&&Date.now()-lastTick<2500) trusted=true; },end); return;
  }
  if(!isHost) return watchHost();
  if(ticking) return; ticking=true; try{ referee(room.state); } finally{ ticking=false; }
}
setInterval(tick,200);

/* L'hôte a disparu : le premier joueur encore connecté prend le relais */
function watchHost(){
  const h=(room.players||{})[room.hostId]; if(h&&!h.left&&h.connected!==false){ hostGone=0; return; }
  if(!hostGone) hostGone=Date.now();
  const k=connectedEntries().map(([id])=>id).sort().indexOf(playerId); if(k<0) return;
  if(Date.now()-hostGone < (!h||h.left?0:inGame()?4000:8000)+k*1500) return;
  const gone=room.hostId; hostGone=Date.now();
  roomRef.child("hostId").transaction(c=>c===gone?playerId:undefined);
}

function referee(st){
  // Plus qu'un joueur : on laisse 30 s aux autres pour revenir, puis on affiche le classement
  if(inGame() && (room.startedWith||1)>=2 && connectedEntries().length<2){
    if(!aloneSince){ aloneSince=Date.now(); toast("Les autres ont perdu la connexion : on les attend 30 s",4000); }
    if(Object.entries(room.players||{}).every(([id,p])=>id===playerId||p.left) || Date.now()-aloneSince>ALONE_MS){ aloneSince=0; return hostStop(); }
  } else aloneSince=0;

  const t=now();
  if(st.err&&st.err===st.videoId){ if(["playing","preload"].includes(st.phase)) return hostEndRound({error:true}); if(["h_preload","h_play"].includes(st.phase)) return hostHitsterSkip("error"); }      // clip illisible sur la télé
  if(st.phase.startsWith("x_")){ if(st.phase!=="x_end"&&PLAY[st.game]) PLAY[st.game].referee(st,t); return; }
  if(st.phase==="armed"){
    const conn=connectedEntries();
    if((conn.length && conn.every(([id])=>(st.ready||{})[id]) && teles(room).every(x=>x.pret||x.muet)) || t-st.armedAt>ARM_MS) st.game==="cine" ? cine.pret() : room.config.game==="hitster" ? hostHitsterAnnounce() : hostStartRound(0);
  }
  else if(st.phase==="preload"){ if(pubTrop(st)) return hostEndRound({error:true}); if(t-(st.preloadAt||0)>=PRELOAD_MS&&sontPrets(st,"pret",CHARGE_MS)) roomRef.child("state").update({ phase:"playing", musAt:now(), segAt:now()+SON_MS[1] }); }      // chrono plein : il partira avec la musique
  else if(st.phase==="playing"){
    if(!st.parti&&!st.buzzer){
      const pub=enPubSalon(st);
      if(pub&&pubTrop(st)) return hostEndRound({error:true});
      if(pub&&attendPub(st)&&!sonores().some(id=>(st.son||{})[id]===st.preloadAt)) return;      // pub repérée trop tard : le chrono ne part pas sans musique
      if(t>=st.segAt||sontPrets(st,"son",SON_MS)) return void roomRef.child("state").update({ parti:true, segAt:now(), ...(t>st.segAt+1500?{ musAt:now() }:{}) });
    }
    const played=(st.playedMs||0)+Math.max(0,t-st.segAt);
    if(st.choix){ const on=connectedEntries(); if(played>st.clipMs+600||(on.length&&on.every(([id])=>(st.reps||{})[id]))) hostEndRound({}); return; }
    if(st.buzzer) roomRef.child("state").update({ phase:"buzzed", parti:true, playedMs:Math.max(0,Math.min(st.clipMs,played)), answerDeadline:now()+ANSWER_MS });
    // fin anticipée : uniquement si TOUS les joueurs CONNECTÉS ont passé ou sont bloqués
    else if(played>st.clipMs+600 || allConnectedOut(st)) hostEndRound({});
  }
  else if(st.phase==="buzzed"){
    if(!st.buzzer) return hostResume(null);
    const pid=st.buzzer.pid;
    if(st.answer){
      if(!answerIsCorrect(st.answer.text, room.tracks[st.round], st.requiredField)) return hostResume(pid);
      if((room.players||{})[pid]) roomRef.child(`players/${pid}/score`).transaction(s=>(s||0)+10);
      hostEndRound({ winner: st.buzzer });
    }
    else if(t>st.answerDeadline+1800 || awayFor(pid)>3000) hostResume(pid);
  }
  else if(st.phase==="reveal"){ if(t-(st.revealAt||0)>REVEAL_MS) hostNext(); }
  else if(st.phase==="h_announce"){ if(t-(st.announceAt||0)>H_ANNOUNCE_MS) hostHitsterPlay(); }
  else if(st.phase==="h_preload"){ if(pubTrop(st)) return hostHitsterSkip("error"); if(t-(st.preloadAt||0)>=PRELOAD_MS&&sontPrets(st,"pret",CHARGE_MS)) roomRef.child("state").update({ phase:"h_play", segAt:now() }); }
  else if(st.phase==="h_play"||st.phase==="h_placing"){
    if(st.phase==="h_placing"&&st.placement!=null&&st.placedAt) hostHitsterReveal(st.placement);
    else if(awayFor(hitsterActivePid())>8000){
      const h=room.hitster, p=hitsterActivePid(), q=nbEq(room)?releve(room,p,x=>!isAway(x)):p;      // un équipier présent reprend le tour
      if(q!==p) roomRef.update({ ["hitster/order/"+h.turnIdx]:q, "state/phase":"h_play" }); else hostHitsterSkip("away");
    }
  }
  else if(st.phase==="h_reveal"){ if(t-(st.revealAt||0)>((st.reveal||{}).skipped?H_SKIP_MS:H_REVEAL_MS)) hostNext(); }
}

/* Les appareils qui jouent le son (la télé seule si elle est là, sinon les téléphones) ont-ils tous répondu pour ce titre ?
   Chacun écrit dans state/pret puis state/son : l'instant du titre (preloadAt) si c'est bon, -1 s'il n'a pas de son. */
let premier={};
function sonores(){ const tv=Object.entries(room.tele||{}).filter(([,x])=>x&&!x.muet).map(([id])=>id); return tv.length?tv:connectedEntries().map(([id])=>id); }
/* Un appareil qui passe une pub écrit l'instant du titre en négatif dans state/pret ; il écrit l'instant normal quand la musique est là. */
const dansPret=(st,v)=>!!st.preloadAt&&sonores().some(id=>(st.pret||{})[id]===v);
const enPubSalon=st=>dansPret(st,-st.preloadAt);
const attendPub=st=>enPubSalon(st)&&now()-st.preloadAt<PUB_MS[dansPret(st,st.preloadAt)?0:1];
const pubTrop=st=>enPubSalon(st)&&!dansPret(st,st.preloadAt)&&now()-st.preloadAt>=PUB_MS[1];      // personne n'a la musique : on change de titre
function sontPrets(st,quoi,[grace,max]){
  const ids=sonores().filter(id=>quoi==="pret"||(st.pret||{})[id]!==-st.preloadAt), dit=st[quoi]||{}, k=quoi+st.preloadAt, t=Date.now();
  if(ids.length&&ids.every(id=>dit[id]===st.preloadAt||dit[id]===-1)) return true;
  if(quoi==="pret"&&attendPub(st)) return false;
  if(ids.some(id=>dit[id]===st.preloadAt)&&premier.k!==k) premier={k,t};
  return (premier.k===k&&t-premier.t>grace) || (quoi==="pret"&&now()-st.preloadAt>max);
}

/* Suite d'une révélation : automatique, ou tout de suite avec le bouton « Suivant » de l'hôte */
function hostNext(){
  if(!isHost||!room||!room.state) return; const st=room.state;
  if(st.phase==="reveal"){ if(st.round+1<room.tracks.length) hostStartRound(st.round+1); else roomRef.update({ "state/phase":"finished", "state/fin":now(), "state/played":room.tracks.length, ...awards(btScores()) }); }
  else if(st.phase==="h_reveal") hostHitsterNext();
  else if(PLAY[st.game]) PLAY[st.game].next(st);
}
const btScores=()=>parEquipe(Object.entries(room.players||{}).map(([id,p])=>[id,p.score||0]));
const hScores=w=>{ const h=room.hitster; if(nbEq(room)) return parEquipe([],{gagnant:w}); return h.order.map(p=>[p,((h.timelines||{})[p]||[]).length+(p===w?.5:0)]); };

/* Arrêt avant la fin : on garde les scores et le classement */
function hostStop(){
  if(!room||!room.state) return; const st=room.state, hit=(st.phase||"").startsWith("h_");
  if(st.phase==="armed") roomRef.child("state").set({ phase:"lobby" });
  else if(hit){ const h=room.hitster, len=p=>ligne(room,p).length, best=Math.max(...h.order.map(len)), top=h.order.filter(p=>len(p)===best);
    roomRef.update({ "hitster/winner":top.length===1?top[0]:null, "state/phase":"h_end", "state/short":true, ...awards(hScores()) }); }
  else if(st.phase.startsWith("x_")) C.end({},true);
  else if(inGame()) roomRef.update({ "state/phase":"finished", "state/short":true, "state/played":Math.max(1,(st.round||0)+(st.phase==="reveal"?1:0)), ...awards(btScores()) });
}

/* ════════ 8a. BLIND TEST ════════ */
function hostStartRound(i){
  const cfg=room.config, t=room.tracks[i];
  // point de départ aléatoire (jamais pile au début) ; adapté aux titres courts et aux départs forcés
  // 💡 Pour un titre dont l'intro est trop longue avant la partie « reconnaissable », ajoute un champ
  //    s:<secondes> sur ce titre dans PLAYLISTS/HITSTER_DECK : le départ sera alors s + 0-30s aléatoire
  //    au Blind Test, et exactement s au Hitster (cf. Boléro, Thriller).
  const court = courtPl(cfg.playlist,t);
  let startSeconds;
  if(typeof t.s === "number")  startSeconds = t.s + Math.floor(Math.random()*30);   // départ forcé (intro longue : Boléro, Thriller…)
  else if(court===2||t.court) startSeconds = Math.floor(Math.random()*4);          // génériques TV et vidéos très courtes : parfois moins de 20 s
  else if(court)               startSeconds = 5 + Math.floor(Math.random()*20);     // hymnes, dessins animés, séries…
  else                         startSeconds = 15 + Math.floor(Math.random()*60);
  // Phase de pré-chargement : la vidéo est mise en mémoire tampon (sans son) chez tous les clients
  // avant que le compte à rebours et la lecture ne démarrent réellement, pour rester synchronisés.
  roomRef.child("state").set({
    phase:"preload", preloadAt:now(), round:i, videoId:t.id, startSeconds,
    ...(setting(room,"btM")==="choix"?{ choix:propositions(t,cfg.playlist,setting(room,"btD")) }:{}),
    requiredField: cfg.mode==="impose"&&setting(room,"btM")!=="choix" ? (Math.random()<.5?"titre":"artiste") : null,
    clipMs:(cfg.clip||15)*1000, playedMs:0
  });
}

/* Mauvaise réponse, temps écoulé ou joueur déconnecté : il est bloqué et le chrono repart (la musique, elle, n'a pas cessé) */
function hostResume(pid){
  const st=room.state, blocked={...(st.blocked||{}), ...(pid?{[pid]:true}:{})}, passed=st.passed||{};
  const stillIn=connectedEntries().some(([id])=>!blocked[id]&&!passed[id]);
  if(!stillIn || st.clipMs-(st.playedMs||0)<1500) return hostEndRound({ blocked });
  roomRef.child("state").update({ phase:"playing", segAt:now(), buzzer:null, answer:null, blocked });
}

function hostEndRound(opts){
  if(!room || !room.state || !["preload","playing","buzzed"].includes(room.state.phase)) return;
  const st=room.state, t=room.tracks[st.round], gain={}, up={};
  /* 4 choix : points et révélation partent dans la même écriture, pour ne jamais être comptés deux fois */
  if(st.choix&&!opts.error) for(const [pid,rep] of Object.entries(st.reps||{})){ const n=ptsChoix(st,t,rep), p=(room.players||{})[pid]; if(n&&p){ gain[pid]=n; up[`players/${pid}/score`]=(p.score||0)+n; } }
  roomRef.update({ ...up,
    "state/phase":"reveal", "state/revealAt":now(), "state/buzzer":null, "state/answer":null, ...(opts.blocked?{"state/blocked":opts.blocked}:{}),
    "state/reveal":{ t:t.t, a:t.a, winner:opts.winner||null, error:!!opts.error, ...(st.choix?{gain}:{}) }
  });
}

$("#btn-skip").onclick = ()=>{ if(isHost && room && ["playing","preload"].includes(room.state.phase)) hostEndRound({}); };

/* ════════ 8b. HITSTER ════════
   Un tour : h_announce (2,2 s) → h_preload → h_play (le joueur actif écoute) → h_placing (il choisit
   un emplacement) → h_reveal (8 s, le temps de voir le clip) → h_announce du joueur suivant, ou h_end. */
function hostHitsterAnnounce(updates={}){ roomRef.update({ ...updates, state:{ phase:"h_announce", announceAt:now() } }); }

function hostHitsterPlay(){
  const card=HITSTER_DECK[room.hitster.current];
  roomRef.child("state").set({ phase:"h_preload", preloadAt:now(), videoId:card.id, startSeconds:card.s||0, playedMs:0 });
}

function hostHitsterReveal(slot){
  const h=room.hitster, activePid=hitsterActivePid(), card=HITSTER_DECK[h.current];
  const tl=ligne(room,activePid).slice();
  const lower = slot>0 ? HITSTER_DECK[tl[slot-1]].y : -Infinity;
  const upper = slot<tl.length ? HITSTER_DECK[tl[slot]].y : Infinity;
  const correct = card.y>=lower && card.y<=upper;
  const updates = {};
  if(correct){ tl.splice(slot,0,h.current); updates[`hitster/timelines/${cleLigne(room,activePid)}`]=tl; }
  else updates["hitster/discard"]=[...(h.discard||[]), h.current];
  roomRef.update({ ...updates, "state/phase":"h_reveal", "state/revealAt":now(),
    "state/reveal":{ correct, t:card.t, a:card.a, y:card.y, pid:activePid, newLen:tl.length } });
}

/* Carte abandonnée. why : "host" (bouton), "away" (joueur parti), "error" (vidéo indisponible : même joueur, autre carte) */
function hostHitsterSkip(why){
  if(!room||!room.hitster||!["h_announce","h_preload","h_play","h_placing"].includes(room.state.phase)) return;
  const h=room.hitster, card=HITSTER_DECK[h.current], pid=hitsterActivePid();
  roomRef.update({ "hitster/discard":[...(h.discard||[]), h.current], "state/phase":"h_reveal", "state/revealAt":now(),
    "state/reveal":{ correct:false, skipped:true, why, t:card.t, a:card.a, y:card.y, pid, newLen:ligne(room,pid).length } });
}

/* Détermine le vainqueur en fin de partie : le plus de cartes gagne, et en cas d'égalité,
   priorité au joueur qui a déclenché le dernier tour (premier à avoir atteint l'objectif). */
function hitsterPickWinner(h, finalRound){
  const len=pid=>ligne(room,pid).length, best=Math.max(...h.order.map(len));
  const first=finalRound&&h.order[finalRound.triggerIdx];
  return first&&len(first)===best ? first : h.order.find(pid=>len(pid)===best);
}

function hostHitsterNext(){
  const h=room.hitster, r=room.state.reveal; if(!h||!r) return;
  const updates={}; let finalRound=h.finalRound||null;
  // Dès qu'un joueur atteint l'objectif pour la première fois : on ne termine pas tout de suite,
  // on laisse chaque autre joueur jouer un dernier tour pour égaliser les chances.
  if(r.correct && r.newLen>=(h.target||10) && !finalRound) updates["hitster/finalRound"]=finalRound={ triggerIdx:h.turnIdx };

  // Équipes : celui qui vient de jouer laisse sa place au suivant de son équipe ; une place tenue par un absent passe à un équipier
  const order=h.order.slice(); if(nbEq(room)) order.forEach((p,k)=>{ if(k===h.turnIdx?r.why!=="error":isAway(p)) order[k]=releve(room,p,q=>!isAway(q)); });
  // Joueur suivant, en sautant ceux qui ne sont plus connectés
  const n=order.length; let turnIdx=h.turnIdx, over=false;
  if(r.why!=="error") for(let i=1;i<=n;i++){
    const k=(h.turnIdx+i)%n; if(finalRound&&k===finalRound.triggerIdx){ over=true; break; }
    if(i===n||!isAway(order[k])){ turnIdx=k; break; }
  }
  const deckPos=h.deckPos+1;
  if(over || deckPos>=h.deckIds.length)
    { const w=hitsterPickWinner(h, finalRound); return roomRef.update({ ...updates, "hitster/winner":w, "state/phase":"h_end", "state/fin":now(), ...awards(hScores(w)) }); }
  // Carte et phase changent dans la même écriture : sinon la carte suivante apparaît un instant,
  // déjà révélée, chez tous les joueurs.
  hostHitsterAnnounce({ ...updates, ...(nbEq(room)?{ "hitster/order":order }:{}), "hitster/deckPos":deckPos, "hitster/turnIdx":turnIdx, "hitster/current":h.deckIds[deckPos] });
}

/* ════════ 9. ACTIONS JOUEUR ════════ */
$("#btn-buzz").onpointerdown = buzz;   // au contact du doigt ; le clic reste pour le clavier
$("#btn-buzz").onclick = buzz;
function buzz(){
  const st=room && room.state; if(!st || st.phase!=="playing") return;
  if((st.blocked||{})[playerId] || (st.passed||{})[playerId] || st.buzzer) return;
  roomRef.child("state/buzzer").transaction(cur=>{
    if(cur) return;                       // quelqu'un a buzzé avant
    return { pid:playerId, pseudo:myPseudo, at:now() };
  });
  $("#btn-buzz").classList.add("hit"); son.buzz();
  if(navigator.vibrate) navigator.vibrate(60);
}

$("#btn-idk").onclick = ()=>{
  const st=room && room.state; if(!st || st.phase!=="playing") return;
  roomRef.child(`state/passed/${playerId}`).set(true);
};

let answerSentFor = 0;
$("#btn-send-answer").onclick = sendAnswer;
$("#inp-answer").addEventListener("keydown", e=>{ if(e.key==="Enter") sendAnswer(); });
function sendAnswer(){
  const st=room && room.state;
  if(!st || st.phase!=="buzzed" || !st.buzzer || st.buzzer.pid!==playerId) return;
  const text = $("#inp-answer").value.trim().slice(0,100);
  if(!text) return toast("Écris ou dicte ta réponse !");
  if(answerSentFor===st.buzzer.at) return;
  answerSentFor = st.buzzer.at;
  roomRef.child("state/answer").set({ pid:playerId, text, at:now() });
  close("#ov-answer");
}

const volume=v=>{ try{ if(ytReady) ytPlayer.setVolume(v); }catch(e){} };
/* Dictée vocale (Web Speech API) */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec=null, recB=null;
$("#btn-mic").onclick = ()=>SR?dicte($("#btn-mic"),$("#inp-answer")):toast("La dictée vocale n'est pas disponible sur ce navigateur");
function dicte(b,champ){
  if(rec){ rec.stop(); return; }
  rec = new SR(); rec.lang="fr-FR"; rec.interimResults=false; rec.maxAlternatives=1;
  recB=b; b.classList.add("rec");
  rec.onresult = e=>{ champ.value = e.results[0][0].transcript; };
  rec.onend = ()=>{ b.classList.remove("rec"); rec=null; volume(100); syncPlayback(); };
  rec.onerror = e=>{ if(e.error!=="aborted") toast("Micro non autorisé ou indisponible"); };
  volume(15); rec.start();      // musique plus basse sur ce téléphone pendant la dictée, sinon le micro l'écoute
}

/* ════════ 9bis. ACTIONS JOUEUR — HITSTER ════════ */
function hitsterActivePid(){ return room && room.hitster ? room.hitster.order[room.hitster.turnIdx] : null; }

$("#btn-h-replay").onclick = ()=>{
  const st=room && room.state;
  if(!st || st.phase!=="h_play" || hitsterActivePid()!==playerId) return;
  roomRef.child("state").update({ playedMs:0, segAt:now() });
  if(navigator.vibrate) navigator.vibrate(40);
};

$("#btn-h-place").onclick = ()=>{
  const st=room && room.state;
  if(!st || hitsterActivePid()!==playerId) return;
  if(st.phase==="h_placing") return openBoard(true);
  if(st.phase==="h_play") roomRef.child("state/phase").set("h_placing");
};

let selectedSlot = null;
$("#btn-h-board").onclick = ()=>openBoard(false);
$("#btn-board-close").onclick = closeBoard;
$("#btn-board-confirm").onclick = ()=>{
  const st=room && room.state;
  if(selectedSlot==null || !st || st.phase!=="h_placing" || hitsterActivePid()!==playerId) return;
  const slot=selectedSlot; closeBoard();
  roomRef.child("state").update({ placement:slot, placedAt:now() });
};

$("#btn-h-skip").onclick = ()=>{ if(isHost) hostHitsterSkip("host"); };
$("#btn-next").onclick = $("#btn-h-next").onclick = hostNext;

/* ════════ 10. RENDU (réagit à chaque mise à jour Firebase) ════════ */
let loadedKey="", shownAnswerFor=0, lastVideoW=0, lastVideoH=0, revealKey="";
const colorOf=pid=>eqDe(room,pid)!=null?EQ[eqDe(room,pid)].c:RAYS[Math.max(0,Object.keys(room.players||{}).sort().indexOf(pid))%6];
const pseudoOf=pid=>((room.players||{})[pid]||{}).pseudo||((room.g||{}).names||{})[pid]||((room.hitster||{}).names||{})[pid]||"?";
const isAway=pid=>{ const p=(room.players||{})[pid]; return !p||p.connected===false; };
/* Dernier avatar vu, gardé même si le joueur quitte le salon */
const vus={}; const avatarOf=pid=>{ const a=((room.players||{})[pid]||{}).avatar; return vus[pid]=AVATARS[a]?a:vus[pid]||secours(pid); };
const avatar=(pid,badge="")=>`<span class="av" style="--c:${colorOf(pid)}" aria-hidden="true">${tete(avatarOf(pid))}${badge?`<span class="badge">${icon(badge)}</span>`:""}</span>`;
const say=(el,ic,html,key)=>{ const e=$(el), h=(ic?icon(ic):"")+`<span>${html}</span>`; if(e._h===h) return; e._h=h; e.innerHTML=h; if(!calm()) gsap.fromTo(e,{y:10,opacity:0},{y:0,opacity:1,duration:.3,ease:"power2.out"}); };
function closePlay(){ ["#ov-reveal","#ov-hreveal","#ov-answer","#ov-board"].forEach(close); }

/* Ce que les modules de jeu ont le droit d'utiliser */
Object.defineProperties(C,{ room:{get:()=>room}, roomRef:{get:()=>roomRef}, isHost:{get:()=>isHost}, me:{value:playerId} });
Object.assign(C,{ muet, ecran:(s,a)=>ecranCine(s,a), sontPrets, pubTrop, enPub:()=>!!(room&&room.state)&&attenteSon(room.state)&&enPubSalon(room.state), dicte:SR&&dicte, now, toast, esc:escapeHtml, avatar, pseudoOf, isAway, awayFor, say, next:()=>hostNext(), color:pid=>colorOf(pid), tete:pid=>tete(avatarOf(pid)), connected:()=>connectedEntries().map(([id])=>id),
  /* Fin d'un jeu du socle : classement, points de soirée et écran de fin dans une seule écriture */
  end(up={},short){ const g=room.g||{}, s={...(g.scores||{})}; for(const k in up) if(k.startsWith("g/scores/")) s[k.slice(9)]=up[k]; const bas=GAMES[room.config.game].bas, pl=room.players||{};
    // Jeu où le plus petit total gagne : ceux qui sont partis ne comptent pas, et rien n'est donné avant la fin d'une manche
    const a=awards(nbEq(room)?(bas&&!g.fini?[]:parEquipe([],{scores:s})):bas?list(g.order).filter(p=>g.fini&&pl[p]&&!pl[p].left).map(p=>[p,10000-(s[p]||0)]):list(g.order).map(p=>[p,s[p]||0])), night=a["state/night"]||null; delete a["state/night"]; return roomRef.update({ ...up, ...a, state:{ phase:"x_end", game:room.config.game, short:!!short, night, fin:now() } }); } });
function renderPlay(st){
  const cq=st.game==="cine"; closePlay(); if(!cq){ close("#audio-unlock"); detachVideo(); } else if(st.phase!=="armed") needSound(); revealKey=""; endKey="";
  if(go("#screen-x")){ hero.unmount(); heroKey=""; keepAwake(); $("#screen-x").style.setProperty("--g",GAMES[st.game].c); $("#screen-x").dataset.g=st.game; }
  if(PLAY[st.game]) PLAY[st.game].render(st); const n=$("#x-next"); if(n) n.hidden=!isHost;
}

function render(){
  const st=room.state||{phase:"lobby"}; bandeauPub();
  if(st.phase!=="lobby"&&viewing&&!OVER.includes(st.phase)&&st.phase.endsWith("reveal")) { viewing=false; close("#ov-view"); }
  if(!(st.phase||"").startsWith("x_")&&!enCine(st)||st.phase==="x_end") resetView();
  taire(muet()); ambiance(st.phase==="buzzed"?0:["playing","h_play","h_placing","x_c"].includes(st.phase)?.5:1); if(tele) return renderTele(st);
  if(st.phase==="lobby") renderLobby();
  else if(st.phase==="armed") renderArmed(st);
  else if(["playing","buzzed","preload"].includes(st.phase)) renderGame(st);
  else if(st.phase==="reveal") renderReveal(st);
  else if(st.phase==="finished"||st.phase==="x_end") renderEnd();
  else if(st.phase&&st.phase.startsWith("x_")) renderPlay(st);
  else if(st.phase==="h_end") renderHitsterEnd();
  else if(st.phase&&st.phase.indexOf("h_")===0) renderHitster(st);
  syncPlayback();
}

/* Salon en équipes : une carte par équipe. Chacun rejoint celle qu'il veut ; l'hôte déplace un joueur en le touchant */
function salonEquipes(E,ps,fresh){
  const box=$("#eq-box"), L=$("#lobby-eq"), W=$("#lobby-players"), g=(room.config||{}).game||"blindtest", nj=Object.keys(ps).length, v=voulu(room);
  box.hidden=!(isHost?nj>1&&possible(g):v); $("#eq-n").hidden=!isHost; $("#eq-n").querySelectorAll("button").forEach(b=>{ const x=+b.dataset.v; b.classList.toggle("on",x===v); b.setAttribute("aria-pressed",x===v); b.disabled=x>nj&&x!==v; });
  const T=E?String(Array.from({length:E},(_,k)=>membres(room,k).length)).split(",").map(Number):[], inegal=E&&Math.min(...T)>0&&Math.min(...T)!==Math.max(...T)&&!["hitster","bombe"].includes(g);
  $("#eq-hint").textContent=E?REGLE[g]+(inegal?" Équipes inégales : le score est équilibré.":"")+(isHost?" Touche un joueur pour le changer d'équipe.":""):v?"L'Intrus se joue chacun pour soi.":""; $("#eq-hint").hidden=!$("#eq-hint").textContent;
  L.hidden=!E; W.hidden=!!E; if(!E){ L.querySelectorAll(".seat").forEach(e=>W.append(e)); L.innerHTML=""; return; }
  if(L.children.length!==E){ L.querySelectorAll(".seat").forEach(e=>W.append(e)); L.innerHTML=Array.from({length:E},(_,k)=>`<section class="eqk" data-k="${k}" style="--c:${EQ[k].c}"><header>${blason(k)}<button class="eqn"></button></header><div class="eqj"></div><button class="eqr"></button></section>`).join("");
    L.querySelectorAll(".eqk").forEach(e=>{ const k=+e.dataset.k; e.querySelector(".eqr").onclick=()=>{ if(room&&room.state.phase==="lobby"){ son.pose(); roomRef.child("config/eq_"+playerId).set(k); } }; e.querySelector(".eqn").onclick=()=>nommeEquipe(e,k); });
    if(!calm()) gsap.fromTo(L.children,{scale:.8,opacity:0},{scale:1,opacity:1,duration:.45,stagger:.06,ease:"back.out(1.7)",clearProps:"transform,opacity"}); }
  const moi=eqDe(room,playerId);
  L.querySelectorAll(".eqk").forEach(e=>{ const k=+e.dataset.k, b=e.querySelector(".eqn"), r=e.querySelector(".eqr"), peut=isHost||k===moi, h=`<b>${escapeHtml(nomEq(room,k))}</b>${peut?icon("pencil"):""}`; if(b._h!==h){ b._h=h; b.innerHTML=h; } b.classList.toggle("lg",nomEq(room,k).length>8); b.disabled=!peut; b.setAttribute("aria-label",peut?`Renommer l'équipe ${nomEq(room,k)}`:`Équipe ${nomEq(room,k)}`);
    e.classList.toggle("mien",k===moi); const t=k===moi?icon("check")+"Ton équipe":"Rejoindre"; if(r._h!==t){ r._h=t; r.innerHTML=t; } r.disabled=k===moi; r.setAttribute("aria-label",k===moi?"Ton équipe":`Rejoindre l'équipe ${nomEq(room,k)}`); });
}
function nommeEquipe(e,k){
  if(e.querySelector("input")) return; const b=e.querySelector(".eqn"), i=document.createElement("input"); i.maxLength=14; i.value=nomEq(room,k); i.setAttribute("aria-label","Nom de l'équipe"); i.autocomplete="off"; i.enterKeyHint="done"; b.hidden=true; b.after(i); i.focus(); i.select(); let fini=false;
  const fin=ok=>{ if(fini) return; fini=true; const v=i.value.trim().slice(0,14); i.remove(); b.hidden=false; if(ok&&room&&v!==nomEq(room,k)) roomRef.child("config/eqn"+k).set(v&&v!==EQ[k].nom?v:null); };
  i.onblur=()=>fin(true); i.onkeydown=v=>{ if(v.key==="Enter") fin(true); else if(v.key==="Escape") fin(false); };
}
$("#eq-n").querySelectorAll("button").forEach(b=>b.onclick=()=>{ if(!isHost||!room) return; const v=+b.dataset.v, u={"config/eq":v||null}; if(v){ const r={...room,config:{...room.config,eq:v}}; Object.assign(u,repartir(r,!nbEq(room)||v!==nbEq(room))); } roomRef.update(u); });
$("#btn-eq-mix").onclick=()=>{ if(!isHost||!nbEq(room)) return; son.carte(); roomRef.update(repartir(room,true)); };
{ const change=ev=>{ const e=ev.target.closest&&ev.target.closest("#lobby-eq .seat"); if(!e||!isHost||!nbEq(room)||room.state.phase!=="lobby") return; if(ev.type==="keydown"){ if(ev.key!=="Enter"&&ev.key!==" ") return; ev.preventDefault(); } son.pose(); const p=e.dataset.p; roomRef.child("config/eq_"+p).set(((eqDe(room,p)??-1)+1)%nbEq(room)); }; $("#lobby-eq").addEventListener("click",change); $("#lobby-eq").addEventListener("keydown",change); }

/* Salon */
let lobbyCode="";
function renderLobby(){
  closePlay(); close("#audio-unlock"); detachVideo(); lastRoundPrepared=-1; loadedKey=""; heroKey=""; revealKey=""; hCardKey="";
  const fresh=go("#screen-lobby",()=>{ enter("#screen-lobby>:not(.code):not(.dock)",{to:{stagger:.04}}); if(!calm()) gsap.fromTo("#lobby-code b",{rotationY:180,y:-60,opacity:0},{rotationY:0,y:0,opacity:1,duration:.6,stagger:.08,delay:.3,ease:"back.out(1.6)",clearProps:"transform,opacity"}); });
  if(fresh&&!viewing) hero.unmount();
  if(lobbyCode!==roomCode){ lobbyCode=roomCode; $("#lobby-code").innerHTML=[...roomCode].map((c,i)=>`<b style="--c:${RAYS[i%6]}">${c}</b>`).join(""); $("#lobby-code").setAttribute("aria-label","Code du salon : "+[...roomCode].join(" ")); }
  const E=nbEq(room); if(isHost&&E){ const u=repartir(room), k=Object.keys(u).sort().join(); if(k&&(repartir._k!==k||Date.now()-repartir._t>3000)){ repartir._k=k; repartir._t=Date.now(); roomRef.update(u); } }
  const night=room.night||{}, hasNight=Object.keys(night).length>0, top=Math.max(1,...Object.values(night)), lvl=(room.config||{}).game==="quiz";
  $("#lobby-title").textContent=E?"Équipes":hasNight?"Score de la soirée":"Joueurs"; $("#btn-eq-mix").hidden=!E||!isHost; $("#lobby-n").hidden=hasNight; $("#btn-night0").hidden=!hasNight||!isHost||!!E; $("#lobby-players").classList.toggle("scored",hasNight);
  drawTele();
  const wrap=$("#lobby-players"), ps=Object.fromEntries(Object.entries(room.players||{}).filter(([,p])=>!p.left)), have=new Set();
  const sieges=()=>[...document.querySelectorAll("#screen-lobby .seat")];
  salonEquipes(E,ps,fresh);
  Object.entries(ps).forEach(([pid,p])=>{ have.add(pid); let e=sieges().find(x=>x.dataset.p===pid); const ou=E?$(`#lobby-eq .eqk[data-k="${eqDe(room,pid)}"] .eqj`)||wrap:wrap, bouge=e&&e.parentElement!==ou; const off=p.connected===false, isNew=!e; if(isNew){ e=document.createElement("div"); e.dataset.p=pid; ou.append(e); fresh||son.arrive(); } else if(bouge){ ou.append(e); if(!fresh&&!calm()) gsap.fromTo(e,{scale:.3,y:-24},{scale:1,y:0,duration:.5,ease:"back.out(1.8)",clearProps:"transform"}); }
    e.className="seat"+(off?" off":""); e.innerHTML=avatar(pid,off?"wifi":pid===room.hostId?"crown":"")+`<span>${escapeHtml(p.pseudo)}${pid===room.hostId?'<span class="sr"> (hôte)</span>':""}${off?'<span class="sr"> (déconnecté)</span>':""}</span>${lvl?`<small>${LEVELS.find(l=>l[0]===((room.levels||{})[pid]||"g"))[1]}</small>`:""}${hasNight?`<b class="nt${(night[pid]||0)===top?" top":""}">${night[pid]||0}</b>`:""}`;
    if(isNew&&!calm()) gsap.fromTo(e,{scale:0,rotation:-30},{scale:1,rotation:0,duration:.6,ease:"elastic.out(1,.6)",delay:fresh?.5:0}); });
  sieges().forEach(e=>{ if(!have.has(e.dataset.p)){ e.remove(); fresh||son.part(); } const bt=E&&isHost; e.toggleAttribute("data-bouge",!!bt); if(bt){ e.setAttribute("role","button"); e.tabIndex=0; e.setAttribute("aria-label",`Changer ${pseudoOf(e.dataset.p)} d'équipe`); } else ['role','tabindex','aria-label'].forEach(a=>e.removeAttribute(a)); });
  const n=Object.values(ps).filter(p=>p.connected!==false).length; $("#lobby-n").textContent=n;
  const cfg=room.config||{}, game=cfg.game||"blindtest", hit=game==="hitster";
  lobbyFan.set(game,fresh); $("#lobby-acc").textContent=GAMES[game].acc; $("#lobby-meta").innerHTML=meta(game); if(fresh) lobbyFan.intro();
  const my=(room.levels||{})[playerId]||"g"; document.querySelectorAll("[data-lv]").forEach(b=>{ const on=b.dataset.lv===my; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
  if(fresh&&!(room.levels||{})[playerId]&&["e","j"].includes(store.get("fb_level"))) roomRef.child("levels/"+playerId).set(store.get("fb_level"));
  document.querySelectorAll("[data-desc]").forEach(e=>{ const r=(GAMES[cfg.game].reglages||[]).find(x=>x.k===e.dataset.desc), o=r&&r.opts.find(x=>x[0]===setting(room,r.k)); if(o&&e.textContent!==o[2]) e.textContent=o[2]; });
  document.querySelectorAll("[data-cfg]").forEach(b=>{ const on=setting(room,b.dataset.cfg)===b.dataset.v; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
  document.querySelectorAll("[data-bt]").forEach(r=>r.hidden=r.dataset.bt!==setting(room,"btM"));
  $("#bac-cats").hidden=setting(room,"bacM")!=="choix"; const bc=categories(cfg.bacC); document.querySelectorAll("#bac-cats button").forEach(b=>{ const on=bc.includes(+b.dataset.c); b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
  const done=Object.keys(room.done||{}).filter(g=>GAMES[g]); $("#lobby-done").hidden=!done.length; if($("#done-cards")._k!==done.join()){ $("#done-cards")._k=done.join(); $("#done-cards").innerHTML=done.map(g=>gameCard(g)).join(""); }
  document.querySelectorAll("[data-game-row]").forEach(el=>{ const on=el.dataset.gameRow===game; if(on&&el.hidden&&!calm()) gsap.fromTo(el,{y:24,opacity:0},{y:0,opacity:1,duration:.35,ease:"power3.out",clearProps:"transform,opacity"}); el.hidden=!on; });
  if(CHOIX[game]) renderChoixSalon(game,fresh); if(!CHOIX[game]||!isHost) close("#ov-cats");
  document.querySelectorAll("#set-mode button").forEach(b=>{ const on=b.dataset.v===(cfg.mode||"libre"); b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); });
  const out=(id,v)=>{ const e=typeof id==="string"?$(id):id; if(e.textContent===v) return; e.textContent=v; if(!fresh&&!calm()) gsap.fromTo(e,{scale:1.5},{scale:1,duration:.4,ease:"back.out(2)"}); };
  out("#val-tracks",String(Math.min(cfg.tracks||10,titresPl(cfg.playlist).length))); out("#val-clip",(cfg.clip||15)+" s"); out("#val-hcards",String(cfg.hitsterTarget||10)); document.querySelectorAll("[data-out]").forEach(e=>out(e,String(reglage(e.dataset.out))));
  const miss=GAMES[game].min-n; $("#btn-start span").textContent=miss>0?`Encore ${miss} joueur${miss>1?"s":""} pour lancer`:"Lancer "+GAMES[game].le; $("#btn-start").classList.toggle("off",miss>0); $("#btn-start").hidden=!isHost; $("#lobby-wait").hidden=isHost; $("#screen-lobby").classList.toggle("guest",!isHost);
}

/* Préparation : la partie démarre quand tout le monde a activé son son */
function renderArmed(st){
  const hit=room.config&&room.config.game==="hitster", cq=st.game==="cine"; closePlay(); detachVideo(); lastRoundPrepared=-1; revealKey=""; endKey="";
  if(cq) renderPlay(st); else { go(hit?"#screen-hitster":"#screen-game"); mystery($(hit?"#h-stage":"#g-stage"),"wait"+st.armedAt); }
  if(cq); else if(hit){ say("#h-state","cards","Préparation de la partie"); $("#h-turn").innerHTML="Hitster"; $("#h-actions-active").hidden=true; $("#h-finalround").hidden=true; $("#h-host-tools").hidden=true; renderChipsH(); renderMine(); }
  else { $("#g-round").textContent=1; $("#g-total").textContent=(room.tracks||[]).length; $("#g-badge").hidden=true; renderChoix({}); say("#g-state","cards","Préparation de la partie"); lockBuzz(true); renderChips({}); const s=$("#g-myscore"); s.dataset.v=0; s.textContent=0; $("#btn-skip").hidden=!isHost; }
  const conn=connectedEntries(), n=conn.filter(([id])=>(st.ready||{})[id]).length;
  $("#unlock-status").textContent=`${n} sur ${conn.length} prêt${n>1?"s":""}`; $("#unlock-dots").innerHTML=conn.map(([id])=>`<s class="${(st.ready||{})[id]?"on":""}"></s>`).join("");
  const me=(st.ready||{})[playerId];
  if((audioUnlocked||muet())&&!me&&armReadySent!==st.armedAt){ armReadySent=st.armedAt; roomRef.child(`state/ready/${playerId}`).set(true); }
  if(muet()){ close("#audio-unlock"); if(teles(room).some(x=>!x.pret)) say(cq?"#x-state":hit?"#h-state":"#g-state","tv","Active le son sur la télé"); return; }
  open("#audio-unlock","#btn-unlock"); $("#btn-unlock").hidden=!!me; $("#unlock-wait").hidden=!me; ytWarn();
}
function needSound(){ if(audioUnlocked||muet()) close("#audio-unlock"); else { open("#audio-unlock","#btn-unlock"); $("#btn-unlock").hidden=false; $("#unlock-wait").hidden=true; $("#unlock-status").textContent=""; $("#unlock-dots").innerHTML=""; } }

/* Blind test */
function lockBuzz(l){ const b=$("#btn-buzz"); b.classList.toggle("locked",l); b.classList.toggle("live",!l); b.setAttribute("aria-disabled",l); if(!l) b.classList.remove("hit"); $("#btn-idk").disabled=l; }
/* Les quatre propositions : une seule réponse, envoyée tout de suite */
const COL4=["var(--pink)","var(--yellow)","var(--cyan)","var(--green)"];
function renderChoix(st){
  const b=$("#g-choix"), on=setting(room,"btM")==="choix"; $("#screen-game").classList.toggle("a4",on); b.hidden=!on; if(!on) return;
  const k=st.choix?roomCode+st.preloadAt:"", va=st.phase==="playing", mine=(st.reps||{})[playerId];
  if(b._k!==k){ b._k=k; b.innerHTML=list(st.choix).map((x,i)=>`<button class="btn ans cho" data-i="${i}" style="--c:${COL4[i]}"><span>${escapeHtml(x.t)}${x.a?`<small>${escapeHtml(x.a)}</small>`:""}</span></button>`).join(""); b._va=false;
    b.querySelectorAll("button").forEach(e=>e.onclick=()=>{ const s=room&&room.state; if(!s||s.phase!=="playing"||(s.reps||{})[playerId]) return; if(navigator.vibrate) navigator.vibrate(30); son.pose(); roomRef.child(`state/reps/${playerId}`).set({ i:+e.dataset.i, at:now() }); }); }
  b.classList.toggle("attend",!va); if(va&&!b._va&&!calm()) gsap.fromTo(b.children,{y:24,opacity:0,scale:.94},{y:0,opacity:1,scale:1,duration:.35,stagger:.05,ease:"back.out(1.8)",clearProps:"transform,opacity"}); b._va=va;
  b.querySelectorAll("button").forEach((e,i)=>{ e.disabled=!va||!!mine; e.classList.toggle("sel",!!mine&&mine.i===i); });
}
function renderChips(st){
  if(nbEq(room)){ const g=(st.phase==="reveal"||room.state.phase==="reveal")&&room.state.reveal||{}; return void poseBandeau($("#g-players"),bandeau(p=>({hot:!!(st.buzzer&&st.buzzer.pid===p||(g.gain||{})[p]||g.winner&&g.winner.pid===p),out:(st.blocked||{})[p]||(st.passed||{})[p],st:(st.blocked||{})[p]?"x":(st.passed||{})[p]?"question":(st.reps||{})[p]?"check":""}))); }
  const wrap=$("#g-players"), seen=new Set(); let hot=null; if(wrap.classList.contains("eqs")){ wrap.classList.remove("eqs"); wrap._h=""; wrap.innerHTML=""; }
  Object.entries(room.players||{}).forEach(([pid,p])=>{ if(p.connected===false) return; seen.add(pid); let d=[...wrap.children].find(x=>x.dataset.p===pid);
    if(!d){ d=document.createElement("div"); d.dataset.p=pid; d.innerHTML=avatar(pid)+`<span class="nm">${escapeHtml(p.pseudo)}</span><i class="st"></i><span class="sc" data-v="${p.score||0}">${p.score||0}</span>`; wrap.append(d); }
    const bl=(st.blocked||{})[pid], pa=(st.passed||{})[pid], rp=(st.reps||{})[pid], hz=st.buzzer&&st.buzzer.pid===pid; d.className="sp"+(bl||pa?" out":"")+(hz?" hot":""); if(hz) hot=d;
    d.querySelector(".st").innerHTML=bl?icon("x")+'<span class="sr">bloqué</span>':pa?icon("question")+'<span class="sr">passe</span>':rp?icon("check")+'<span class="sr">a répondu</span>':""; const sc=d.querySelector(".sc"); if(+sc.dataset.v!==(p.score||0)) count(sc,p.score||0); });
  [...wrap.children].forEach(e=>{ if(!seen.has(e.dataset.p)) e.remove(); });
  if(hot&&wrap._hot!==st.buzzer.at){ wrap._hot=st.buzzer.at; wrap.scrollTo({left:hot.offsetLeft-wrap.clientWidth/2+hot.clientWidth/2,behavior:calm()?"auto":"smooth"}); }
}
let timebarRAF=null;
function renderGame(st){
  closeReveal(); detachVideo(); go("#screen-game");
  if(st.round!==lastRoundPrepared){ lastRoundPrepared=st.round; shownAnswerFor=0; answerSentFor=0; $("#inp-answer").value=""; $("#g-round").textContent=st.round+1; if(!calm()) gsap.fromTo("#g-round",{scale:2},{scale:1,duration:.5,ease:"back.out(2)"}); }
  const tr=room.tracks[st.round]; mystery($("#g-stage"),"g"+st.round,cardOf(tr),clip("classic")); sound("#g",st.phase!=="preload"); needSound();
  $("#g-total").textContent=room.tracks.length; count($("#g-myscore"),((room.players||{})[playerId]||{}).score||0);
  const badge=$("#g-badge"); badge.hidden=!st.requiredField; if(st.requiredField) badge.innerHTML=icon("target")+(st.requiredField==="titre"?"Titre exigé":"Artiste exigé");
  const blocked=(st.blocked||{})[playerId], passed=(st.passed||{})[playerId], buzzed=st.phase==="buzzed", pre=st.phase==="preload", mine=buzzed&&st.buzzer&&st.buzzer.pid===playerId;
  lockBuzz(!!(buzzed||pre||blocked||passed));
  renderChoix(st); const rep=st.choix&&(st.reps||{})[playerId];
  if(pre) say("#g-state","cards","Nouvelle carte");
  else if(st.choix) rep?say("#g-state","check","Réponse envoyée, on attend les autres"):say("#g-state","note","Écoute bien et choisis !");
  else if(buzzed&&st.buzzer) mine?say("#g-state","bell","À toi de jouer !"):say("#g-state","bell",`${escapeHtml(st.buzzer.pseudo)} a buzzé`);
  else if(blocked) say("#g-state","x","Raté, tu es bloqué sur ce titre");
  else if(passed) say("#g-state","question","Tu passes ce titre");
  else say("#g-state","note","Écoute bien et buzze !");
  if(mine&&shownAnswerFor!==st.buzzer.at){ shownAnswerFor=st.buzzer.at; $("#inp-answer").value="";
    $("#ans-hint").innerHTML=st.requiredField?(st.requiredField==="titre"?"Donne le <b>titre</b> de la chanson.":"Donne le <b>nom de l'artiste</b>."):"Donne le <b>titre</b> ou le <b>nom de l'artiste</b>."; open("#ov-answer","#inp-answer"); }
  if(!mine) close("#ov-answer");
  clearInterval(ansCountdown);
  if(buzzed&&st.answerDeadline){ const tick=()=>{ const ms=Math.max(0,st.answerDeadline-now()), s=Math.ceil(ms/1000); if(!ms&&mine&&$("#inp-answer").value.trim()) sendAnswer();   // temps écoulé : ce qui est écrit part quand même
    $("#ans-timer").textContent=s; $("#ans-ring").style.strokeDashoffset=1-Math.min(1,ms/20000); $(".ring").classList.toggle("low",s<=5); }; tick(); ansCountdown=setInterval(tick,250); }
  renderChips(st); $("#btn-skip").hidden=!isHost; $("#btn-skip").disabled=buzzed;
  cancelAnimationFrame(timebarRAF); const bar=$("#g-timebar");
  const loop=()=>{ if(!room||!room.state) return; const s=room.state; let el=s.playedMs||0; if(s.phase==="playing") el+=Math.max(0,now()-s.segAt); const k=Math.max(0,Math.min(1,1-el/(s.clipMs||1))); bar.style.transform=`scaleX(${k})`; bar.className=k<.25?"low":k<.55?"mid":""; if(s.phase==="playing") timebarRAF=requestAnimationFrame(loop); }; loop();
}
function closeReveal(){ if(close("#ov-reveal")) gsap.killTweensOf("#rev-bar"); close("#ov-hreveal"); }
function paint(ov,c){ const t=THEME.playlists[c.pl]; $(ov).style.setProperty("--fc",t.color); $(ov).style.setProperty("--fd",t.deep); return t; }
function renderReveal(st){
  go("#screen-game"); close("#ov-answer"); clearInterval(ansCountdown); sound("#g",false); $("#btn-next").hidden=!isHost; needSound(); renderChips({});
  const tr=room.tracks[st.round], c=cardOf(tr), r=st.reveal||{}; if(revealKey==="g"+st.round) return; revealKey="g"+st.round;
  count($("#g-myscore"),((room.players||{})[playerId]||{}).score||0); const t=paint("#ov-reveal",c), v=$("#rev-verdict");
  const moi=(r.gain||{})[playerId], ma=(st.reps||{})[playerId], oui=Object.entries(r.gain||{}).filter(([p])=>(room.players||{})[p]).sort((a,b)=>b[1]-a[1]), q=$("#rev-qui"); q.hidden=!st.choix||!oui.length;
  q.innerHTML=oui.map(([p,n])=>`<span>${avatar(p)}<b>${escapeHtml(pseudoOf(p))}</b><i>+${n}</i></span>`).join("");
  if(r.error){ v.innerHTML=icon("warning")+"Vidéo indisponible, on passe"; v.className="verdict none"; }
  else if(st.choix){ const x=ma&&list(st.choix)[ma.i]; v.innerHTML=moi?icon("check")+`<span>Bravo, tu as trouvé ! +${moi}</span>`:x&&bonne(st.choix,tr)!==ma.i?icon("x")+`<span>Raté, tu as choisi « ${escapeHtml(x.t)} »</span>`:icon("timer")+"Trop tard"; v.className="verdict "+(moi?"good":x?"bad":"none"); }
  else if(r.winner){ v.innerHTML=icon("check")+`<span>${r.winner.pid===playerId?"Bravo, tu as trouvé !":escapeHtml(r.winner.pseudo)+" a trouvé !"} +10</span>`; v.className="verdict good"; }
  else { v.innerHTML=icon("timer")+"Personne n'a trouvé"; v.className="verdict none"; }
  $("#rev-text").textContent=`${c.t}, ${c.a}, ${c.y}`; $("#rev-next").textContent=st.round+1<room.tracks.length?"Titre suivant":"Classement final";
  open("#ov-reveal"); unveil($("#rev-stage"),"g"+st.round,c,r.error?"classic":clip("classic")); if(!r.error) setTimeout(()=>current()==="#screen-game"&&(r.winner||moi?son.bon():son.rate()),620); if(!r.error&&!muet()) attachClip();
  if(!calm()) gsap.fromTo(v,{y:-80,scale:.6},{y:0,scale:1,duration:.7,delay:.15,ease:"back.out(1.7)"});
  const left=Math.max(0,Math.min(1,1-(now()-(st.revealAt||now()))/REVEAL_MS)); gsap.fromTo("#rev-bar",{scaleX:left},{scaleX:0,duration:left*REVEAL_MS/1000,ease:"none"});
  if(r.winner||moi){ const c1=moi||r.winner.pid===playerId; setTimeout(()=>confetti(c1?100:50,[t.deep,"#FFF4DF",...THEME.playlists[c.pl].ways[c.way]]),700); if(c1&&navigator.vibrate) navigator.vibrate([40,60,120]); }
}

let endKey="";
/* Podium commun à tous les jeux. players : triés, avec pid, pseudo et rank ; val(p) : texte sous le nom. Ex æquo : même socle */
function podium(box,players,val){
  const P=players.slice(0,3), egal=P.filter(p=>p.rank===1).length>1; box.classList.toggle("egal",egal);
  box.innerHTML=`<i class="spot" aria-hidden="true"></i>`+[1,0,2].map(k=>{ const p=P[k]; return p?`<div class="pod r${p.rank}" data-k="${k}">${p.rank===1?`<img class="tro" src="${podUrl("trophee")}" alt="" width="384" height="384">`:""}${p.eq!=null?`<div class="fig grp" style="--n:${Math.min(4,p.m.length)}">${p.m.slice(0,4).map(x=>tete(avatarOf(x))).join("")}</div>`:`<div class="fig">${tete(avatarOf(p.pid))}</div>`}<div class="step"><img src="${podUrl("marche"+p.rank)}" alt="" width="392" height="${SOCLE[p.rank]}"><b class="sr">${p.rank}</b>${p.eq!=null?blason(p.eq):""}<p><b class="pn${[...p.pseudo].length>10?" lg":""}">${escapeHtml(p.pseudo)}</b><span>${val(p)}</span></p></div></div>`:egal?"":"<div></div>"; }).join("");
}
/* Les socles montent 3, 2, 1 ; chaque tête saute dessus ; le trophée tombe en dernier */
function monterPodium(box){
  const la=[2,1,0].map((k,i)=>[k,.55+i*.45]).filter(([k])=>box.querySelector(`[data-k="${k}"]`)).map(([k,at])=>[k+1,at]); son.podium(la,!calm()); if(calm()) return; [2,1,0].forEach((k,i)=>{ const d=box.querySelector(`[data-k="${k}"]`); if(!d) return; const at=.4+i*.45, f=d.querySelector(".fig");
    gsap.fromTo(d.querySelector(".step"),{yPercent:108},{yPercent:0,duration:.6,delay:at,ease:"back.out(1.2)"});
    gsap.fromTo(f,{opacity:0},{opacity:1,duration:.1,delay:at+.3}); gsap.fromTo(f,{y:150,scale:.5},{keyframes:[{y:-46,scale:1.06,duration:.32,ease:"power2.out"},{y:0,scaleX:1.12,scaleY:.86,duration:.22,ease:"power2.in"},{scaleX:1,scaleY:1,duration:.4,ease:"elastic.out(1,.5)"}],delay:at+.3}); });
  gsap.fromTo(box.querySelector(".spot"),{opacity:0},{opacity:1,duration:.5,delay:1.75}); gsap.fromTo(box.querySelectorAll(".tro"),{y:-240,rotation:-25,opacity:0},{y:0,rotation:0,opacity:1,duration:.75,delay:1.8,ease:"bounce.out"});
}
function renderEnd(){
  closePlay(); close("#audio-unlock"); detachVideo(); sound("#g",false); if(ytReady) try{ ytPlayer.stopVideo(); }catch(e){}
  $("#btn-replay").hidden=!isHost;
  const st=room.state, X=st.phase==="x_end", g=room.g||{}, gain=st.night||{};
  const players=(X?list(g.order).map(pid=>({pid,pseudo:pseudoOf(pid),score:(g.scores||{})[pid]||0})):Object.entries(room.players||{}).map(([pid,p])=>({pid,...p}))); const bas=X&&GAMES[st.game].bas, val=p=>bas?(p.pid in (room.players||{})&&!room.players[p.pid].left?0:-1e6)-(p.score||0):(p.score||0); players.sort((a,b)=>val(b)-val(a)); const key="e"+JSON.stringify([st.fin,nbEq(room),players.map(p=>[p.pid,p.score])]);
  const T=nbEq(room)?classement(room):null;
  players.forEach(p=>p.rank=1+players.filter(o=>val(o)>val(p)).length);      // ex æquo : même place
  if(endKey===key&&current()==="#screen-end") return; endKey=key;
  if(!viewing){ hero.unmount(); heroKey=""; }
  $("#end-wait").hidden=isHost; $("#end-cards-h").hidden=$("#end-cards").hidden=X;
  const n=Math.min((room.tracks||[]).length,st.played||99), tie=T?T.filter(t=>t.rang===1).length>1:players.filter(p=>p.rank===1).length>1; $("#end-sub").textContent=(X?GAMES[st.game].nom+(st.short?", partie arrêtée":""):(st.short?"Partie arrêtée après ":"")+`${n} titre${n>1?"s":""}`)+(T?`, ${T.length} équipes`:"")+`, ${players.length} joueur${players.length>1?"s":""}`+(tie?", égalité !":"");
  podium($("#end-podium"),T?T.map(socleEq):players,p=>`${(T?p.s:p.score)||0} pts`);
  $("#end-ranking").dataset.n=T?T.length:""; $("#end-ranking").innerHTML=T?T.map(t=>`<div class="rk req${t.k===eqDe(room,playerId)?" me":""}" style="--c:${EQ[t.k].c}"><span class="ps">${t.rang}</span>${blason(t.k)}<span class="nm">${escapeHtml(t.nom)}</span><span class="pts">${t.s}</span>${gainEq(t)}<div class="rj">${t.m.map(p=>`<span>${avatar(p)}<b>${escapeHtml(pseudoOf(p))}</b>${st.game==="bombe"?"":`<i>${(players.find(x=>x.pid===p)||{}).score||0}</i>`}</span>`).join("")}</div></div>`).join(""):players.map(p=>`<div class="rk${p.pid===playerId?" me":""}"><span class="ps">${p.rank}</span>${avatar(p.pid)}<span class="nm">${escapeHtml(p.pseudo)}${p.pid===playerId?" (toi)":""}</span><span class="pts">${p.score||0}</span>${gain[p.pid]?`<span class="ng">${icon("trophy")}+${gain[p.pid]}</span>`:""}</div>`).join("");
  const hand=$("#end-cards"); hand.innerHTML=""; (X?[]:room.tracks||[]).slice(0,n).forEach(t=>{ const c=cardOf(t), e=mini(c,"classic","button"); e.onclick=()=>viewCard(c,"classic"); hand.append(e); });
  const moi=players.find(p=>p.pid===playerId), mE=T&&T.find(t=>t.k===eqDe(room,playerId)); feter("#end-bravo",st,moi&&{ g:X?st.game:"blindtest", s:moi.score||0, r:mE?mE.rang:moi.rank, n:mE?T.length:players.length, ...(mE?{e:1}:{}), ...(X&&(g.best||{})[playerId]!=null?{b:g.best[playerId]}:{}) });
  const isNew=go("#screen-end",()=>{ monterPodium($("#end-podium")); if(calm()) return;
    enter("#end-ranking .rk",{to:{delay:1.9}}); enter("#end-cards .mc",{from:{x:120,rotation:12},to:{x:0,delay:2.1}}); });
  if(isNew) setTimeout(()=>current()==="#screen-end"&&confetti(140),2100);
}

/* ════════ 10bis. RENDU : HITSTER ════════ */
function renderChipsH(){
  const h=room.hitster||{}, wrap=$("#h-players"), act=(h.order||[])[h.turnIdx], key=JSON.stringify([h.order,h.turnIdx,h.timelines,h.target,(h.order||[]).map(p=>[pseudoOf(p),isAway(p)]),nbEq(room)&&Object.entries(room.players||{}).map(([p,x])=>[p,x.pseudo,x.connected,x.left])]);
  if(nbEq(room)){ if(wrap._k!==key&&poseBandeau(wrap,bandeau(p=>({hot:p===act})))) wrap.querySelectorAll(".eqp").forEach(e=>{ const k=+e.dataset.k, p=membres(room,k)[0]; e.setAttribute("role","button"); e.tabIndex=0; e.setAttribute("aria-label",`Voir le plateau de l'équipe ${nomEq(room,k)}, ${ligne(room,p).length} cartes`); e.onclick=()=>openBoard(false,p); e.onkeydown=v=>{ if(v.key==="Enter"||v.key===" "){ v.preventDefault(); openBoard(false,p); } }; }); wrap._k=key; return; }
  wrap.classList.remove("eqs"); wrap._h=""; if(wrap._k===key) return; wrap._k=key; wrap.innerHTML="";
  (h.order||[]).forEach(pid=>{ const len=ligne(room,pid).length, d=document.createElement("button"); d.className="sp"+(pid===act?" hot":"")+(isAway(pid)?" out":""); d.setAttribute("aria-label",`Voir le plateau de ${pseudoOf(pid)}, ${len} cartes${isAway(pid)?", déconnecté":""}`); d.innerHTML=avatar(pid,isAway(pid)?"wifi":"")+`<span class="nm">${pid===playerId?"Toi":escapeHtml(pseudoOf(pid))}</span><span class="sc">${len}/${h.target||10}</span>`; d.onclick=()=>openBoard(false,pid); wrap.append(d); if(pid===act) requestAnimationFrame(()=>wrap.scrollTo({left:d.offsetLeft-wrap.clientWidth/2+d.clientWidth/2})); });
}
function fillTl(box,tl,{small,view,hot}={}){ box.innerHTML=""; tl.forEach(i=>{ const c=deckCard(i), e=mini(c,"hitster",view?"button":"div"); if(view) e.onclick=()=>viewCard(c,"hitster"); if(i===hot) e.dataset.hot=1; box.append(e); }); }
function renderMine(){ const h=room.hitster||{}, tl=ligne(room,playerId), b=$("#h-mine"), k=tl.join()+!!nbEq(room); if(b._k===k) return; b._k=k; fillTl(b,tl,{small:true}); $(".mine").hidden=!(h.order||[]).includes(playerId)&&eqDe(room,playerId)==null; $("#h-ligne").textContent=nbEq(room)?"La ligne de ton équipe":"Ma ligne du temps"; }

let placeKey="", hCard=null, hCardKey="";
function renderHitster(st){
  go("#screen-hitster"); close("#ov-answer"); needSound(); const h=room.hitster||{}, act=(h.order||[])[h.turnIdx], isMe=act===playerId, key="h"+h.deckPos;
  if(st.phase!=="h_reveal"){ closeReveal(); detachVideo(); }
  if(hCardKey!==key){ hCardKey=key; hCard=deckCard(h.current); }
  $("#h-deckleft").textContent=Math.max(0,(h.deckIds||[]).length-(h.deckPos||0)); $("#h-target").textContent=h.target||10;
  const tn=$("#h-turn"), th=avatar(act)+(isMe?"À toi de jouer !":`Au tour de ${escapeHtml(pseudoOf(act))}`); if(tn._h!==th+key){ tn._h=th+key; tn.innerHTML=th; if(isMe&&st.phase!=="h_reveal") setTimeout(()=>son.tour(),450); if(!calm()) gsap.fromTo(tn,{scale:.5,opacity:0},{scale:1,opacity:1,duration:.55,ease:"back.out(2)"}); }
  const fr=$("#h-finalround"); fr.hidden=!h.finalRound; if(h.finalRound) fr.innerHTML=icon("flag")+`<span>Dernier tour : ${nbEq(room)?"l'équipe "+escapeHtml(nomEq(room,eqDe(room,h.order[h.finalRound.triggerIdx]))):escapeHtml(pseudoOf(h.order[h.finalRound.triggerIdx]))} a atteint l'objectif</span>`;
  $("#h-host-tools").hidden=!isHost||st.phase==="h_reveal"; renderChipsH(); if(st.phase!=="h_reveal") renderMine();
  if(st.phase!=="h_reveal") mystery($("#h-stage"),key,hCard,clip("hitster")); sound("#h",st.phase==="h_play");
  const acts=$("#h-actions-active"); acts.hidden=!(isMe&&(st.phase==="h_play"||st.phase==="h_placing")); $("#btn-h-replay").hidden=st.phase!=="h_play";
  if(st.phase==="h_announce"||st.phase==="h_preload"){ say("#h-state","cards","Nouvelle carte"); if(isOpen("#ov-board")&&boardPlacing) closeBoard(); placeKey=""; }
  else if(!isMe&&isAway(act)&&st.phase!=="h_reveal") say("#h-state","wifi",`${escapeHtml(pseudoOf(act))} n'est plus connecté, on passe son tour`);
  else if(st.phase==="h_play") isMe?say("#h-state","note","De quelle année est ce titre ?"):say("#h-state","note",`${escapeHtml(pseudoOf(act))} écoute et réfléchit`);
  else if(st.phase==="h_placing"){ if(isMe){ say("#h-state","pin","Place ta carte"); if(placeKey!==key){ placeKey=key; openBoard(true); } } else say("#h-state","pin",`${escapeHtml(pseudoOf(act))} place sa carte`); }
  else if(st.phase==="h_reveal") renderHReveal(st,h,key);
}
function renderHReveal(st,h,key){
  $("#btn-h-next").hidden=!isHost; if(revealKey===key) return; revealKey=key; const r=st.reveal||{}, v=$("#hrev-verdict"), mine=r.pid===playerId, t=paint("#ov-hreveal",hCard); close("#ov-board");
  if(r.skipped){ v.innerHTML=r.why==="error"?icon("warning")+"Vidéo indisponible, nouvelle carte":r.why==="away"?icon("wifi")+`<span>${escapeHtml(pseudoOf(r.pid))} est parti, on passe</span>`:icon("skip")+"Carte passée par l'hôte"; v.className="verdict none"; }
  else if(r.correct){ v.innerHTML=icon("check")+`<span>${mine?"Bien placé !":escapeHtml(pseudoOf(r.pid))+" a bien placé !"}</span>`; v.className="verdict good"; }
  else { v.innerHTML=icon("x")+`<span>${mine?"Raté":escapeHtml(pseudoOf(r.pid))+" s'est trompé"}, carte défaussée</span>`; v.className="verdict bad"; }
  $("#hrev-text").textContent=`${r.t}, ${r.a}, ${r.y}`; open("#ov-hreveal"); unveil($("#hrev-stage"),key,hCard,r.skipped?"hitster":clip("hitster")); if(!r.skipped&&!muet()) attachClip();
  const box=$("#hrev-tl"); fillTl(box,ligne(room,r.pid),{small:true,hot:r.correct?h.current:-1});
  if(!calm()) gsap.fromTo(v,{y:-80,scale:.6},{y:0,scale:1,duration:.7,delay:.95,ease:"back.out(1.7)",immediateRender:true});
  const hot=box.querySelector("[data-hot]"); if(!r.skipped) setTimeout(()=>current()==="#screen-hitster"&&(r.correct?son.bon():son.rate()),1000); if(hot){ box.scrollLeft=hot.offsetLeft-box.clientWidth/2+31; if(!calm()) gsap.fromTo(hot,{width:0,scale:0,rotation:-40},{width:62,scale:1,rotation:0,duration:.7,delay:1.25,ease:"back.out(1.8)",onComplete(){ renderMine(); }}); setTimeout(()=>confetti(mine?90:40,[t.deep,"#FFF4DF",...t.ways[hCard.way]]),1000); if(mine&&navigator.vibrate) navigator.vibrate([40,60,120]); }
  else if(!r.skipped) setTimeout(()=>hero.shake(),1050);
}

/* Plateau : consultation, ou placement par glisser-déposer / toucher */
let boardPlacing=false, slots=[];
function openBoard(placing,pid){
  const h=room.hitster||{}; boardPlacing=!!placing; pid=placing?playerId:(pid||playerId); const E=nbEq(room)?eqDe(room,pid):null, own=E!=null?E===eqDe(room,playerId):pid===playerId, tl=ligne(room,pid), box=$("#board-track");
  $("#board-title").textContent=placing?"Place ta carte":own?(E!=null?"La ligne de ton équipe":"Ma ligne du temps"):E!=null?`Équipe ${nomEq(room,E)}`:`Plateau de ${pseudoOf(pid)}`;
  $("#board-hint").textContent=placing?"Glisse la carte entre deux années, ou touche un emplacement.":tl.length?`${tl.length} cartes, de la plus ancienne à la plus récente. Touche une carte pour la voir en grand.`:"Aucune carte pour le moment.";
  $("#dragzone").hidden=!placing; $("#dragzone").classList.remove("done"); const ok=$("#btn-board-confirm"); ok.hidden=!placing; ok.disabled=true; ok.querySelector("span").textContent="Choisis un emplacement"; selectedSlot=null; slots=[];
  if(!placing) fillTl(box,tl,{view:true});
  else { box.innerHTML=""; const ys=tl.map(i=>HITSTER_DECK[i].y); const add=i=>{ const s=document.createElement("button"); s.className="slot"; s.innerHTML=`<i>${icon("plus")}</i>`; s.append(backCard()); s.dataset.t=i===0?`avant ${ys[0]}`:i===ys.length?`après ${ys[i-1]}`:`entre ${ys[i-1]} et ${ys[i]}`; s.setAttribute("aria-label","Placer "+s.dataset.t); s.onclick=()=>pickSlot(i); slots.push(s); box.append(s); };
    if(!tl.length){ const s=document.createElement("button"); s.className="slot"; s.innerHTML=`<i>${icon("plus")}</i>`; s.append(backCard()); s.dataset.t="ici"; s.setAttribute("aria-label","Placer ici"); s.onclick=()=>pickSlot(0); slots.push(s); box.append(s); }
    else { add(0); tl.forEach((d,i)=>{ box.append(mini(deckCard(d),"hitster")); add(i+1); }); } }
  open("#ov-board"); gsap.set("#drag-card",{x:0,y:0,rotation:0,scale:1});
  requestAnimationFrame(()=>{ box.scrollLeft=placing?(box.scrollWidth-box.clientWidth)/2:0; if(!calm()){ enter(box.children,{from:{y:60,rotation:8},to:{delay:.12,stagger:.035}}); if(placing) gsap.fromTo("#drag-card",{y:-160,rotation:-25,scale:.6},{y:0,rotation:0,scale:1,duration:.7,delay:.15,ease:"back.out(1.6)"}); } });
}
function closeBoard(){ close("#ov-board"); selectedSlot=null; }
function pickSlot(i){
  selectedSlot=i; slots.forEach((s,k)=>{ s.classList.toggle("sel",k===i); s.classList.remove("near"); s.setAttribute("aria-pressed",k===i); }); const ok=$("#btn-board-confirm"); ok.disabled=false; ok.querySelector("span").textContent="Valider : "+slots[i].dataset.t; $("#dragzone").classList.add("done"); if(navigator.vibrate) navigator.vibrate(25); son.pose();
  setTimeout(()=>{ const b=$("#board-track"), s=slots[i]; if(s) b.scrollTo({left:s.offsetLeft-b.clientWidth/2+s.offsetWidth/2,behavior:calm()?"auto":"smooth"}); },290);
}
{ const d=$("#drag-card"), box=$("#board-track"); let s=null, near=-1, raf=0, px=0, py=0;
  const track=()=>{ if(!s) return; const b=box.getBoundingClientRect(); if(py>b.top-70){ const e=56; if(px<b.left+e) box.scrollLeft-=(b.left+e-px)*.22; else if(px>b.right-e) box.scrollLeft+=(px-b.right+e)*.22; }
    let n=-1, best=1e9; if(py>b.top-60&&py<b.bottom+50) slots.forEach((x,i)=>{ const r=x.getBoundingClientRect(), q=Math.abs(px-r.left-r.width/2); if(q<best){ best=q; n=i; } });
    if(n!==near){ near=n; slots.forEach((x,i)=>x.classList.toggle("near",i===n)); if(n>=0){ son.cale(); if(navigator.vibrate) navigator.vibrate(8); } } raf=requestAnimationFrame(track); };
  d.addEventListener("pointerdown",e=>{ if(!boardPlacing) return; e.preventDefault(); d.setPointerCapture(e.pointerId); gsap.killTweensOf(d); s={x:e.clientX,y:e.clientY}; px=e.clientX; py=e.clientY; near=-1; $("#dragzone").classList.remove("done"); slots.forEach(x=>x.classList.remove("sel")); selectedSlot=null; $("#btn-board-confirm").disabled=true; $("#btn-board-confirm span").textContent="Choisis un emplacement"; gsap.to(d,{scale:.86,rotation:-5,duration:.2}); raf=requestAnimationFrame(track); });
  d.addEventListener("pointermove",e=>{ if(!s) return; px=e.clientX; py=e.clientY; gsap.set(d,{x:px-s.x,y:py-s.y,rotation:Math.max(-14,Math.min(14,e.movementX*1.4))}); });
  const up=()=>{ if(!s) return; s=null; cancelAnimationFrame(raf); const n=near; near=-1; slots.forEach(x=>x.classList.remove("near")); if(n>=0){ gsap.set(d,{x:0,y:0,rotation:0,scale:1}); pickSlot(n); } else gsap.to(d,{x:0,y:0,rotation:0,scale:1,duration:.5,ease:"back.out(1.6)"}); };
  d.addEventListener("pointerup",up); d.addEventListener("pointercancel",()=>{ near=-1; up(); }); }

/* Équipes : podium et classement. Un camp par socle, avec les têtes de ses joueurs */
const socleEq=t=>({eq:t.k,m:t.m,pid:t.m[0],pseudo:t.nom,rank:t.rang,s:t.s});
const gainEq=t=>{ const g=(room.state.night||{}), p=t.m.find(x=>g[x]); return p?`<span class="ng">${icon("trophy")}+${g[p]}<span class="sr"> pour chaque joueur</span></span>`:""; };
function finEquipes(h){
  const T=classement(room,{gagnant:h.winner}), w=h.winner&&!room.state.short?T.find(t=>t.m.includes(h.winner)):null, moi=eqDe(room,playerId), list=$("#hend-list"); list.innerHTML="";
  $("#hend-title").textContent=w?(w.k===moi?"Ton équipe a gagné !":`L'équipe ${w.nom} gagne !`):"Partie terminée"; $("#hend-sub").textContent=w?`${w.s} cartes sur la ligne du temps`:room.state.short?"Partie arrêtée avant l'objectif":"Le paquet est épuisé";
  podium($("#hend-podium"),T.map(socleEq),t=>`${t.s} carte${t.s>1?"s":""}`);
  T.forEach(t=>{ const d=document.createElement("div"); d.className="hp heq"+(t===w?" win":""); d.style.setProperty("--c",EQ[t.k].c); d.innerHTML=`<div class="hp-h">${blason(t.k)}<span>${escapeHtml(t.nom)}</span><span class="eqa">${t.m.map(p=>avatar(p)).join("")}</span><span class="num">${t.s}</span>${gainEq(t)}</div><div class="tl"></div>`; fillTl(d.lastChild,ligne(room,t.m[0]),{view:true}); list.append(d); });
  const a=T.find(t=>t.k===moi); feter("#hend-bravo",room.state,a&&{ g:"hitster", s:a.s, r:a.rang, n:T.length, e:1 });
}
function renderHitsterEnd(){
  closePlay(); close("#audio-unlock"); detachVideo(); sound("#h",false); if(ytReady) try{ ytPlayer.stopVideo(); }catch(e){}
  $("#btn-h-replay-game").hidden=!isHost; $("#hend-wait").hidden=isHost; const h=room.hitster||{}, key="h"+JSON.stringify([h.winner,h.timelines]); if(endKey===key&&current()==="#screen-hend") return; endKey=key; if(!viewing){ hero.unmount(); heroKey=""; }
  if(nbEq(room)) finEquipes(h); else {
  const len=p=>ligne(room,p).length; $("#hend-title").textContent=h.winner&&!(room.state.short)?(h.winner===playerId?"Tu as gagné !":`${pseudoOf(h.winner)} gagne !`):"Partie terminée"; $("#hend-sub").textContent=h.winner&&!room.state.short?`${len(h.winner)} cartes sur la ligne du temps`:room.state.short?"Partie arrêtée avant l'objectif":"Le paquet est épuisé";
  const list=$("#hend-list"), rang=(h.order||[]).slice().sort((a,b)=>(b===h.winner)-(a===h.winner)||len(b)-len(a)), note=p=>(p===h.winner?1e3:0)+len(p); list.innerHTML="";
  podium($("#hend-podium"),rang.map(pid=>({pid,pseudo:pseudoOf(pid),rank:1+rang.filter(o=>note(o)>note(pid)).length})),p=>`${len(p.pid)} carte${len(p.pid)>1?"s":""}`);
  rang.forEach(pid=>{ const d=document.createElement("div"); d.className="hp"+(pid===h.winner?" win":""); d.innerHTML=`<div class="hp-h">${avatar(pid,pid===h.winner?"crown":"")}<span>${escapeHtml(pseudoOf(pid))}${pid===playerId?" (toi)":""}</span><span class="num">${len(pid)}</span>${(room.state.night||{})[pid]?`<span class="ng">${icon("trophy")}+${room.state.night[pid]}</span>`:""}</div><div class="tl"></div>`; fillTl(d.lastChild,(h.timelines||{})[pid]||[],{view:true}); list.append(d); });
  const ma=(h.order||[]).includes(playerId)&&note(playerId); feter("#hend-bravo",room.state,ma!==false&&{ g:"hitster", s:len(playerId), r:1+rang.filter(o=>note(o)>ma).length, n:rang.length });
  }
  if(go("#screen-hend",()=>{ monterPodium($("#hend-podium")); enter("#hend-list .hp",{to:{delay:1.9}}); enter("#hend-list .hp:first-child .mc",{from:{y:90,rotation:14},to:{delay:2.2}}); })) setTimeout(()=>current()==="#screen-hend"&&confetti(140),2100);
}

/* ════════ 11. SYNCHRO DU PLAYER YOUTUBE ════════ */
/* Le player n'est JAMAIS déplacé dans le DOM (sinon l'iframe se recharge et le son meurt).
   On le superpose en CSS au-dessus de l'emplacement vidéo de la modale de révélation. */
function attachVideo(slotSel){
  const h=$("#yt-holder");
  h.dataset.slot = slotSel; h.style.transform="none";
  h.classList.add("visible");
  const until=performance.now()+900; const follow=()=>{ placeVideo(); if(performance.now()<until) requestAnimationFrame(follow); }; requestAnimationFrame(follow);
}
function placeVideo(){
  const h = $("#yt-holder");
  if(!h.classList.contains("visible") || !h.dataset.slot || h._glisse) return;
  const el = $(h.dataset.slot);
  if(!el) return;
  const r = el.getBoundingClientRect();
  if(r.width < 10) return;   // modale pas encore affichée
  const w = Math.round(r.width), ht = Math.round(r.height);
  const cq=h.classList.contains("cine"), bord=cq?Math.max(80,Math.round(ht*.16)):0;      // Ciné Quiz : bandes du lecteur coupées par le cadre
  Object.assign(h.style, {left:r.left+"px", top:r.top+"px", width:w+"px", height:ht+"px", opacity:cq&&!h._vu?"0":"1", pointerEvents:cq?"none":"auto"}); if(cq) h.style.setProperty("--bord",bord+"px");
  // ⚠️ Redimensionner l'iframe en CSS ne suffit pas : le lecteur YouTube garde son rendu interne
  // à la taille initiale (320x180) tant qu'on n'appelle pas setSize() — d'où la vidéo "minuscule
  // et centrée" dans le grand encart. setSize() redimensionne réellement le contenu du lecteur.
  if(ytReady && (w!==lastVideoW || ht+bord!==lastVideoH)){
    lastVideoW=w; lastVideoH=ht+bord;
    try{ ytPlayer.setSize(w, ht+2*bord); }catch(e){}
  }
}
/* Clip dans la carte : le lecteur est projeté sur l'écran de la carte 3D et suit son inclinaison. */
function attachClip(){ const h=$("#yt-holder"); h.dataset.slot=""; h.classList.add("visible"); clipW=0; }
/* Télé, Blind Test : le clip en grand dans son cadre. Il prend sa taille tout de suite, caché, pour que l'image soit nette quand il apparaît */
function clipTele(sel,d){ const h=$("#yt-holder"); h.dataset.slot=sel; h.classList.add("visible"); h.style.transform="none"; h.style.transformOrigin="50% 50%"; placeVideo(); if(!calm()) gsap.fromTo([h,$(sel).parentElement],{scale:.35,opacity:0},{scale:1,opacity:1,duration:.6,delay:d,ease:"back.out(1.3)"}); }
let clipW=0, clipH=0;
hero.onframe(()=>{
  const h=$("#yt-holder"); if(!h.classList.contains("visible") || h.dataset.slot) return;
  const q=hero.quad(); if(!q){ h.style.opacity="0"; return; }
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q.p, w=Math.hypot(x1-x0,y1-y0);
  if(!clipW || Math.abs(w-clipW)>clipW*.12){         // taille réelle du lecteur : seulement si la carte change vraiment de taille
    clipW=Math.round(w); clipH=Math.round(clipW*9/16); lastVideoW=clipW; lastVideoH=clipH;
    Object.assign(h.style,{left:"0px",top:"0px",width:clipW+"px",height:clipH+"px"}); try{ ytReady&&ytPlayer.setSize(clipW,clipH); }catch(e){}
  }
  // homographie : rectangle du lecteur vers les 4 coins de l'écran
  const ax=x1-x2, bx=x3-x2, sx=x0-x1+x2-x3, ay=y1-y2, by=y3-y2, sy=y0-y1+y2-y3, d=ax*by-bx*ay; if(Math.abs(d)<1) return;
  const g=(sx*by-bx*sy)/d, k=(ax*sy-sx*ay)/d, W=clipW, H=clipH;
  h.style.transform=`matrix3d(${[(x1-x0+g*x1)/W,(y1-y0+g*y1)/W,0,g/W,(x3-x0+k*x3)/H,(y3-y0+k*y3)/H,0,k/H,0,0,1,0,x0,y0,0,1].map(v=>v.toFixed(7)).join()})`;
  h.style.opacity=q.k; h.style.pointerEvents=q.k>.9?"auto":"none";
});
window.addEventListener("resize", placeVideo);
document.addEventListener("scroll", placeVideo, {capture:true, passive:true});
function detachVideo(){
  if(pubVue) return;
  const h = $("#yt-holder");
  h.classList.remove("visible","cine"); h._el=null; h._vu=h._glisse=false; if(h.dataset.slot){ gsap.killTweensOf(h); h.style.transformOrigin=""; h.dataset.slot=""; }
  Object.assign(h.style, {left:"-9999px", top:"0px", width:"320px", height:"180px", opacity:"0", pointerEvents:"none", transform:"none"});
}

/* Déverrouillage audio : lecture muette éclair depuis un geste utilisateur (exigence mobile) */
function unlockAudio(vid){
  audioUnlocked = true;
  keepAwake(); masque(true);
  try{
    ytPlayer.mute();
    if(vid){ loadedKey="unlock"; ytPlayer.loadVideoById({videoId:vid, startSeconds:5}); }
    ytPlayer.playVideo();
    setTimeout(()=>{ try{ if(loadedKey==="unlock"&&ytPlayer.getPlayerState()===YT.PlayerState.PLAYING){ ytPlayer.pauseVideo(); ytPlayer.unMute(); } ytPlayer.setVolume(100); syncPlayback(); }catch(e){} }, 700);
  }catch(e){}
}

/* Prévient l'hôte : ce titre est chargé ici (pret), ou s'entend ici (son). Une seule fois par titre. */
let signal="";
function signale(quoi,st,bon){ const k=quoi+st.preloadAt; if(signal===k||!st.preloadAt) return; signal=k; roomRef.child(`state/${quoi}/${tele?teleId:playerId}`).set(bon?st.preloadAt:-1).catch(()=>{}); }

/* ── Pubs YouTube ── YouTube choisit s'il en passe, et ne prévient pas. Mais pendant une pub, l'état du lecteur ne passe pas à « lecture »
   alors que la position avance : trois avancées de suite suffisent pour le savoir. Le jeu attend alors la fin, sans toucher au lecteur. */
let pub={k:"",t:-1,at:0,n:0,oui:false,vue:false}, pubT=0, pubVue=false;
function enPub(k){
  if(pub.k!==k) pub={k,t:-1,at:0,n:0,oui:false,vue:false};
  if(ytPlayer.getPlayerState()===YT.PlayerState.PLAYING){ pub.n=0; pub.t=-1; return pub.oui=false; }
  const m=Date.now(); if(m-pub.at<300) return pub.oui;
  const t=ytPlayer.getCurrentTime()||0, d=t-pub.t; if(pub.t>=0) pub.n=d>.12&&d<4?pub.n+1:0; pub.t=t; pub.at=m; if(pub.n>=3) pub.oui=pub.vue=true;
  return pub.oui;
}
function signalePub(st){ const k="pub"+st.preloadAt; if(signal===k||!st.preloadAt||!/^(preload|h_preload|x_load)$|^playing$/.test(st.phase)) return; signal=k; roomRef.child(`state/pret/${tele?teleId:playerId}`).set(-st.preloadAt).catch(()=>{}); }
/* Bandeau des téléphones. Celui qui passe la pub peut l'ouvrir, pour toucher le bouton « Ignorer » de YouTube */
const attenteSon=st=>["preload","h_preload","x_load"].includes(st.phase)||st.phase==="playing"&&!st.parti;
function bandeauPub(){
  const st=room&&room.state, b=$("#pub"), moi=!!st&&!tele&&!muet()&&pub.oui&&/^(preload|playing|buzzed|h_preload|h_play|x_load|x_c)$/.test(st.phase), la=!!st&&!tele&&(moi||attenteSon(st)&&enPubSalon(st));
  if(!moi) fermePub();
  if(b.hidden===!la&&(!la||b._moi===moi)) return;
  b.hidden=!la; b._moi=moi; if(!la) return;
  const qui=teles(room).length?"sur la télé":(p=>p?"chez "+escapeHtml(pseudoOf(p)):"")(sonores().find(id=>(st.pret||{})[id]===-st.preloadAt));
  $("#pub-t").innerHTML=`<b>Pub YouTube${moi||!qui?"":" "+qui}</b><small>${st.game==="cine"?"L'extrait":"La musique"} arrive</small>`; $("#btn-pub").hidden=!moi; placePub();
  if(!calm()) gsap.fromTo(b,{scale:.7,opacity:0},{scale:1,opacity:1,duration:.4,ease:"back.out(1.6)"});
}
/* Posé sur la ligne de texte sous la carte : les boutons « Passer » et « Carte suivante » restent libres */
function placePub(){ const b=$("#pub"), l=document.querySelector(".screen.active .state"); if(b.hidden||!l) return; const r=l.getBoundingClientRect(); b.style.top=Math.max(8,Math.min(innerHeight-b.offsetHeight-12,r.bottom+8-b.offsetHeight))+"px"; }
addEventListener("resize",placePub);
function ouvrePub(){ if(!pub.oui||pubVue) return; detachVideo(); pubVue=true; open("#ov-pub"); attachVideo("#pub-slot"); }
function fermePub(){ if(!pubVue) return; pubVue=false; detachVideo(); close("#ov-pub"); if(room&&room.state&&enCine(room.state)) render(); }
$("#btn-pub").onclick=ouvrePub;
new MutationObserver(()=>{ if(pubVue&&!isOpen("#ov-pub")) fermePub(); }).observe($("#ov-pub"),{attributes:true,attributeFilter:["class"]});      // fermée par la croix, le fond ou le bouton retour

function syncPlayback(){
  try{ lecture(); }finally{ bandeauPub(); }
}
function lecture(){
  const essai=$("#screen-test").classList.contains("active"), st=room&&room.state, p=(st&&st.phase)||"";   // essai : écran de test des musiques, lecture manuelle
  const cq=!!st&&enCine(st)&&p!=="armed", pre=p==="preload"||p==="h_preload", ecoute=p==="playing"||p==="buzzed", fin=p==="reveal"||p==="h_reveal";
  masque(!essai&&audioUnlocked&&!muet()&&(pre||ecoute||fin||p==="armed"||cq||p.startsWith("h_")&&p!=="h_end"));
  if(rec&&p!=="buzzed"&&!(p==="x_c"&&recB.isConnected)){ const r=rec; rec=null; recB.classList.remove("rec"); volume(100); try{ r.abort(); }catch(e){} }      // réponse partie ou temps écoulé : micro coupé, volume remis
  if(essai||!st) return;
  if((ytFail&&!ytReady||!audioUnlocked)&&!muet()&&(pre||p==="playing"||p==="x_load")) signale(p==="playing"?"son":"pret",st,false);      // pas de son ici : ne pas faire attendre les autres
  if(!ytReady) return;
  if(muet()){ if(loadedKey){ loadedKey=""; try{ ytPlayer.stopVideo(); }catch(e){} } return; }      // la télé joue la musique pour tout le monde
  if(cq){ try{ suitCine(st,p); }catch(e){} return; }
  try{
    // Même clé du chargement à la révélation : le titre n'est chargé qu'une fois
    if(st.videoId&&(pre||ecoute||fin||p==="h_play"||p==="h_placing")){
      const key=(p.startsWith("h_")?"h_":st.round+"_")+st.videoId, v={ videoId:st.videoId, startSeconds:st.startSeconds||0 };
      if(loadedKey!==key){
        loadedKey=key;
        if(!pre) ytPlayer.loadVideoById(v);
        else if(audioUnlocked){ ytPlayer.mute(); ytPlayer.loadVideoById(v); }      // lancé sans le son : mis en pause dès que l'image arrive, il repartira aussitôt
        else ytPlayer.cueVideoById(v);
      }
    }
    const ps=ytPlayer.getPlayerState(), joue=ps===YT.PlayerState.PLAYING, annonce=audioUnlocked&&(pre||ecoute||fin||p==="h_play")&&enPub(loadedKey);
    clearTimeout(pubT); if(audioUnlocked&&!joue&&(pre||ecoute||p==="h_play")) pubT=setTimeout(syncPlayback,400);
    if(annonce){ signalePub(st); if(!fin) return; }      // pub en cours : ni pause, ni saut, ni son
    if(pre){ if(audioUnlocked&&(joue||signal==="pret"+st.preloadAt)){ if(joue) ytPlayer.pauseVideo(); signale("pret",st,true); } return; }
    if(ecoute||p==="h_play"){
      // Le buzzer n'arrête pas la musique : sa position ne dépend que de l'instant où elle est partie (musAt), pas du chrono
      const from=st.startSeconds||0, len=ytPlayer.getDuration?ytPlayer.getDuration():0;
      let target=Math.max(0,from+(st.musAt&&p!=="h_play"?now()-st.musAt:(st.playedMs||0)+now()-st.segAt)/1000);
      if(len>10&&target>len-1){ const a=from<len-10?from:0; target=a+(target-a)%(len-1-a); }      // fin de la vidéo : on boucle
      const suit=p==="playing"&&!st.parti&&pub.vue;      // après une pub tardive, l'hôte recale tout le monde sur la musique quand le chrono part
      if(ps!==YT.PlayerState.UNSTARTED&&!suit&&Math.abs((ytPlayer.getCurrentTime()||0)-target)>4) ytPlayer.seekTo(target,true);
    }
    if(ecoute||fin||p==="h_play"){
      if(ytPlayer.isMuted()) ytPlayer.unMute();
      if(!joue&&!pub.n&&audioUnlocked&&!rec) ytPlayer.playVideo();      // pendant la dictée, le téléphone peut couper le son lui-même
      if(joue&&p==="playing"&&!st.parti) signale("son",st,true);
    }
    else if(p==="h_placing"&&joue) ytPlayer.pauseVideo();
  }catch(e){}
}
/* ── Ciné Quiz ── L'extrait est lancé sans le son, derrière un cache. Il se découvre une fois parti depuis quelques secondes :
   le bandeau de YouTube, où le titre est écrit, a alors disparu. En plus, le haut et le bas du lecteur dépassent du cadre, où ils sont coupés.
   La télé ne saute jamais dans la vidéo ; un téléphone seulement s'il a plus de 4 s d'écart. */
const enCine=st=>st.game==="cine"&&["armed","x_load","x_c","x_cr"].includes(st.phase), CACHE_S=3.8;
let cineVu="", cineDe=0, cineT=0, cineSaut=0;
function suitCine(st,p){
  const key="c"+st.round+"_"+st.videoId, de=st.startSeconds||0, debut=p==="x_cr"?st.q:st.at, cible=p==="x_load"?de:de+AVANCE+Math.max(0,now()-debut)/1000;
  clearTimeout(cineT); cineT=setTimeout(syncPlayback,300); placeVideo();
  if(!audioUnlocked||loadedKey==="unlock"&&p==="x_load"&&now()-st.preloadAt<900) return;
  const len=ytPlayer.getDuration?ytPlayer.getDuration():0, ps=ytPlayer.getPlayerState(), joue=ps===YT.PlayerState.PLAYING;
  if(loadedKey!==key){ loadedKey=key; cineVu=""; cineDe=p==="x_load"?de:cible-AVANCE; montre(false); ytPlayer.mute(); $("#yt-holder").dataset.ecrit=titreEcrit(st.videoId); return void ytPlayer.loadVideoById({ videoId:st.videoId, startSeconds:cineDe }); }
  const t=ytPlayer.getCurrentTime()||0;
  if(enPub(key)) return signalePub(st);
  if(!joue&&!pub.n&&ps!==YT.PlayerState.BUFFERING&&!rec) ytPlayer.playVideo();
  if(cineVu!==key){ if(!joue||t<cineDe+CACHE_S||t>cineDe+120) return; cineVu=key; }
  signale("pret",st,true); if(p==="x_load") return;
  if(ytPlayer.isMuted()) ytPlayer.unMute(); montre(true);
  if(len>20&&t>len-2.5) return void ytPlayer.seekTo(de+AVANCE,true);      // avant la fin : YouTube y affiche d'autres vidéos
  if(!tele&&p==="x_c"&&Math.abs(t-cible)>4&&now()-cineSaut>8000&&cible<(len||1e9)-5){ cineSaut=now(); ytPlayer.seekTo(cible,true); }
}
/* Pose le lecteur sur son cadre. Le cadre change de taille à la réponse : sur la télé, l'image glisse de l'un à l'autre */
function ecranCine(sel,anime){
  if(pubVue) return;
  const h=$("#yt-holder"); if(!sel){ if(h.dataset.slot||h.classList.contains("visible")) detachVideo(); return; }
  const el=$(sel); if(!el) return; if(h._el===el&&h.dataset.slot===sel) return placeVideo(); const av=tele&&h._el&&h._vu&&!calm()?h.getBoundingClientRect():null;
  const c=el.parentElement; gsap.killTweensOf(h); h._glisse=false; if(av){ gsap.killTweensOf(c); gsap.set(c,{clearProps:"transform,opacity"}); }
  h._el=el; h.classList.add("visible","cine"); h.style.transformOrigin="0 0"; attachVideo(sel); placeVideo(); montre(h._vu);
  if(av&&anime){ const r=h.getBoundingClientRect(); if(r.width){ const k=c.getBoundingClientRect(); h._glisse=true; gsap.set(c,{transformOrigin:`${r.left-k.left}px ${r.top-k.top}px`});      // même point d'appui : le cadre et l'image bougent ensemble
    gsap.fromTo([h,c],{x:av.left-r.left,y:av.top-r.top,scale:av.width/r.width},{x:0,y:0,scale:1,duration:.7,ease:"power3.inOut",onComplete(){ h._glisse=false; gsap.set(c,{clearProps:"transform,transformOrigin"}); placeVideo(); }}); } }
}
function montre(oui){ const h=$("#yt-holder"); h._vu=!!oui; if(!h.classList.contains("cine")) return; h.style.opacity=oui?"1":"0"; if(h._el) h._el.classList.toggle("vu",!!oui); }
setInterval(syncPlayback, 1500);   // rattrapage autoplay / dérive

$("#btn-unlock").onclick = ()=>{
  const st = room && room.state;
  if(!ytReady && ytFail){ ytFail=false; loadYT(); }      // nouvel essai de chargement
  unlockAudio(st && st.videoId);
  if(tele){ close("#audio-unlock"); return declare(); }
  if(st && st.phase==="armed"){
    roomRef.child(`state/ready/${playerId}`).set(true);   // la modale reste : "en attente des autres"
  } else {
    close("#audio-unlock");
    setTimeout(syncPlayback, 800);
  }
};

/* ════════ ÉCRAN TEST DES MUSIQUES (admin) ════════ */
let testActiveBtn = null, testPending = null;

function renderTestList(){
  const wrap = $("#test-list"); wrap.innerHTML = "";
  // Toutes les cartes du paquet Hitster existent déjà dans les playlists classiques
  // (catalogue commun) : on n'en fait pas une catégorie séparée, on les repère juste
  // par un badge 🎴 + leur année sur leur entrée d'origine, pour éviter les doublons.
  const HITSTER_BY_ID = new Map(HITSTER_DECK.map(c=>[c.id, c]));
  const addCategory = (name, tracks)=>{
    const det = document.createElement("details"); det.className = "test-cat";
    const sum = document.createElement("summary"); sum.textContent = `${name} (${tracks.length})`;
    det.appendChild(sum);
    const list = document.createElement("div"); list.className = "test-tracks";
    tracks.forEach(t=>{
      const b = document.createElement("button"); b.type = "button"; b.className = "test-track";
      const left = document.createElement("span"); left.textContent = `${t.t} — ${t.a}`;
      b.appendChild(left);
      const hCard = HITSTER_BY_ID.get(t.id);
      const tags = [];
      const year = typeof t.y === "number" ? t.y : (hCard ? hCard.y : null);
      if(year !== null) tags.push(String(year));
      const skip = typeof t.s === "number" ? t.s : (hCard && typeof hCard.s === "number" ? hCard.s : null);
      if(skip !== null) tags.push(`départ ${skip} s`);
      if(hCard) tags.push("Hitster");
      if(tags.length){
        const right = document.createElement("span"); right.className = "ty";
        right.textContent = tags.join(" · ");
        b.appendChild(right);
      }
      b.onclick = ()=>playTestTrack(Object.assign({}, t, hCard ? {y:year, s:skip} : {}), b);
      list.appendChild(b);
    });
    det.appendChild(list);
    wrap.appendChild(det);
  };
  Object.entries(PLAYLISTS).forEach(([key, pl])=>{
    if(key === "grandMix") return;   // doublon de toutes les autres playlists musicales
    addCategory(pl.name, pl.tracks);
  });
  applyTestFilter();
}

function playTestTrack(t, btnEl){
  if(testActiveBtn) testActiveBtn.classList.remove("active");
  testActiveBtn = btnEl||null;
  if(btnEl) btnEl.classList.add("active");
  const parts = [`<b>${escapeHtml(t.t)}</b> — ${escapeHtml(t.a)}`];
  if(typeof t.y === "number") parts.push(`(${t.y})`);
  if(typeof t.s === "number") parts.push(`· départ forcé : ${t.s}s+`);
  $("#test-now").innerHTML = parts.join(" ");
  attachVideo("#yt-slot-test");
  audioUnlocked = true; keepAwake(); besoinYT();
  if(!ytReady){ testPending = t; $("#test-now").innerHTML += " <span class=\"hint\">(chargement du lecteur…)</span>"; return; }
  testPending = null;
  loadedKey = "test_"+t.id;
  try{
    ytPlayer.loadVideoById({ videoId:t.id, startSeconds: t.s||0 });
    ytPlayer.unMute(); ytPlayer.setVolume(100);
  }catch(e){}
}

function applyTestFilter(){
  const norm = s=>(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const q = norm($("#inp-test-filter").value.trim());
  document.querySelectorAll("#test-list .test-cat").forEach(det=>{
    let any = false;
    det.querySelectorAll(".test-track").forEach(b=>{
      const match = !q || norm(b.textContent).includes(q);
      b.style.display = match ? "" : "none";
      if(match) any = true;
    });
    det.style.display = any ? "" : "none";
    det.open = q ? any : false;
  });
}
$("#inp-test-filter").oninput = applyTestFilter;

/* Entrée cachée : 5 touches rapides sur le logo */
let logoTaps=[];
$("#logo").onclick = ()=>{
  const n=Date.now(); logoTaps=logoTaps.filter(t=>n-t<2500).concat(n);
  if(!calm()) gsap.fromTo("#logo",{scale:.92},{scale:1,duration:.5,ease:"elastic.out(1,.4)"});
  if(logoTaps.length<5) return; logoTaps=[]; hero.unmount();
  renderTestList();
  $("#test-now").textContent = "Touche un titre pour l'écouter.";
  go("#screen-test");
};
$("#btn-test-back").onclick = ()=>{
  try{ ytPlayer.pauseVideo(); }catch(e){}
  if(testActiveBtn){ testActiveBtn.classList.remove("active"); testActiveBtn=null; }
  testPending = null;
  detachVideo();
  showHome();
};

boot();
