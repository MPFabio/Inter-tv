'use strict';
/** Version web : ce que l'app Android fait pour les pages, fait ici par le navigateur. Ni notifications ni widget. */
window.WEB=true;
(()=>{
 const FONTI=['site.api.espn.com','raw.githubusercontent.com'],INSTALLATA=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true,niente=()=>{};
 const apri=u=>{if(/^https:\/\//.test(u||''))window.open(u,'_blank','noopener')};
 async function leggi(u){try{const x=new URL(u);if(x.protocol!=='https:'||!FONTI.includes(x.host))return null;const c=new AbortController,t=setTimeout(()=>c.abort(),2e4);try{const r=await fetch(u,{signal:c.signal,cache:'no-cache',referrerPolicy:'no-referrer',credentials:'omit'});return r.ok?await r.text():null}finally{clearTimeout(t)}}catch(e){return null}}
 /** Lecteur YouTube par-dessus la page. */
 let lettore=null;const chiudi=()=>{if(!lettore)return false;lettore.remove();lettore=null;document.documentElement.style.overflow='';return true};
 function video(id){if(!/^[\w-]{11}$/.test(id))return;chiudi();lettore=document.createElement('div');lettore.className='lettore';lettore.innerHTML=`<div class="barra"><button data-via>‹ Indietro</button><button data-yt>YouTube</button></div><div class="schermo"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&hl=it" title="Video" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
  lettore.querySelector('[data-via]').onclick=chiudi;lettore.querySelector('[data-yt]').onclick=()=>{apri('https://www.youtube.com/watch?v='+id);chiudi()};document.body.append(lettore);document.documentElement.style.overflow='hidden'}
 window.Pont={version:()=>0,livello:()=>0,partita:()=>'',avvisi:()=>'null',lire:(id,u)=>leggi(u).then(t=>window.__recu(id,t)),lettore:id=>setTimeout(()=>window.__recu(id,''),0),ouvrir:apri,video,salva:niente,imposta:niente,batteria:niente,widget:niente,prova:niente,mettreAJour:niente,avviata:niente,prendiPagine:niente,mostraPagine:niente};
 // Les sites ne se laissent pas lire par une autre page : l'article s'ouvre chez lui.
 document.addEventListener('click',e=>{const b=e.target.closest?.('[data-art]');if(b){e.stopImmediatePropagation();e.preventDefault();apri(b.dataset.art)}},true);
 // Le bouton ou le geste « retour » referme ce qui est ouvert avant de quitter l'app.
 addEventListener('load',()=>{history.replaceState({n:0},'');history.pushState({n:1},'');addEventListener('popstate',()=>{if(chiudi()||window.retour?.())history.pushState({n:1},'');else history.back()})});
 // Au premier passage, comment la mettre sur l'écran d'accueil.
 let pronta=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();pronta=e;invita()});
 function invita(){let visto;try{visto=localStorage.getItem('installaNo')}catch(e){}if(INSTALLATA||visto||document.querySelector('.installa')||!document.body)return;const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;if(!ios&&!pronta)return;
  const d=document.createElement('div');d.className='installa';d.innerHTML=`<img src="icona-180.png" alt=""><p><b>Mettila sulla schermata Home</b>${ios?'Tocca Condividi <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.500M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg> e poi «Aggiungi alla schermata Home».':'Si apre a tutto schermo, come un\'app.'}</p>${ios?'':'<button data-si>Aggiungi</button>'}<button data-no aria-label="Chiudi">✕</button>`;
  d.querySelector('[data-no]').onclick=()=>{try{localStorage.setItem('installaNo','1')}catch(e){}d.remove()};d.querySelector('[data-si]')?.addEventListener('click',()=>{pronta.prompt();d.remove()});document.body.append(d)}
 addEventListener('load',()=>setTimeout(invita,2500));
 if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(niente));
})();
