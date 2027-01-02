/* Images 3D des avatars, du podium et des catégories du Bac. Tous les chemins sont ici. */
export const AVATARS={chat:'Chat',renard:'Renard',panda:'Panda',grenouille:'Grenouille',lapin:'Lapin',lion:'Lion',pingouin:'Pingouin',pieuvre:'Pieuvre',robot:'Robot',fantome:'Fantôme',licorne:'Licorne',dino:'Dino'};
export const NOMS=Object.keys(AVATARS);
export const avUrl=n=>`assets/avatars/${n}.webp`;
export const eqUrl=n=>`assets/emblems/e_${n}.webp`;
export const podUrl=n=>`assets/podium/${n}.webp`;
/* Avatar de secours, toujours le même pour un joueur donné */
export const secours=pid=>NOMS[[...String(pid)].reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,7)%NOMS.length];
export const tirer=(pris=[])=>{ const l=NOMS.filter(n=>!pris.includes(n)), a=l.length?l:NOMS; return a[Math.random()*a.length|0]; };
/* Le Bac : nom court et image de chaque catégorie, dans l'ordre de BAC (mots.js) */
const CAT=[['Prénom','bac/prenom'],['Animal','emblems/t_nature'],['Ville','bac/ville'],['Pays','emblems/t_geo'],['Métier','bac/metier'],['Fruit','bac/fruit'],['Objet','bac/objet'],['Vêtement','bac/vetement'],['Sport','emblems/t_vie'],['Plat','bac/plat'],['Marque','bac/marque'],['Célébrité','bac/celebrite'],
  ['Film','emblems/clap_00'],['Chanson','emblems/mic_00'],['Couleur','emblems/t_culture'],['Corps','bac/corps'],['Fleur','bac/fleur'],['Héros','emblems/wand_00'],['Cuisine','bac/cuisine'],['Valise','bac/valise'],['École','bac/ecole'],['Peur','avatars/fantome'],['Bruit','bac/bruit'],['Adjectif','bac/adjectif']];
export const catCourt=i=>CAT[i][0];
export const catUrl=i=>`assets/${CAT[i][1]}.webp`;
