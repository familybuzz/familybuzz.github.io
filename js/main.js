/* Ancienne page : charger la version à jour */
try{ const t=Date.now(); if(t-(+sessionStorage.getItem('fb_maj')||0)>60000){ sessionStorage.setItem('fb_maj',t); location.reload(); } }catch(e){}
