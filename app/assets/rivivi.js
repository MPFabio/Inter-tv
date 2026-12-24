'use strict';
/** « Rivivi la partita » : toute la chronique d'un match terminé, jouée d'une traite avec nos scènes. Un toucher passe à la suite. */
const Rivivi=(()=>{
 let el=null,giro=0,veloce=1,salta=null;
 // Les moments mineurs passent plus vite que les buts.
 const RITMO={giallo:1.45,cambio:1.35,annullato:1.1,sbagliato:1.1,rosso:1.1},FASI={h:"Calcio d'inizio",i:'Intervallo',s:'Tempi supplementari',f:'Finale'};
 const minuto=x=>{const[a,b]=x.m.replace(/'/g,'').split('+');return{a:+a||0,b:+b||0}},q=s=>el?.querySelector(s);
 const scenaDi=(m,x)=>{const o=opzioni(m,{tipo:x.k,m:m.id,q:x.q,nome:x.nome,min:x.m,cambi:x.cambi,portiere:x.portiere,fuori:x.fuori,punti:x.r});return[o,RITMO[x.k]||1]};
 /** Durée approximative, en secondes. */
 const durata=(m,l)=>Math.round(l.reduce((n,x)=>{const[o,r]=scenaDi(m,x);return n+Festa.durata(o)/r+520},5200)/1000);
 const pausa=ms=>new Promise(ok=>{const t=setTimeout(()=>{salta=null;ok()},ms/veloce);salta=()=>{clearTimeout(t);salta=null;ok()}});
 function chiudi(){if(!el)return false;giro++;el.querySelectorAll('.festa').forEach(c=>c.dispatchEvent(new Event('pointerdown')));salta?.();el.remove();el=null;document.documentElement.style.overflow='';return true}
 async function apri(m,faits){chiudi();const io=++giro,fine=()=>io!==giro,l=faits.filter(x=>Festa.durata),lungo=l.some(x=>x.p>2)?120:90,d=divise(m),pos=t=>Math.min(100,t/lungo*100);veloce=1;
  el=document.createElement('div');el.className='rivivi';el.innerHTML=`<div class="testata"><button class="esci" aria-label="Chiudi">✕</button><span>${maglia(m.h,'p',d.h)}<b${(m.h.ab||m.h.n).length>3?' class="l"':''}>${esc(m.h.ab||m.h.n)}</b></span><strong>0–0</strong><span class="osp"><b${(m.a.ab||m.a.n).length>3?' class="l"':''}>${esc(m.a.ab||m.a.n)}</b>${maglia(m.a,'p',d.a)}</span><button class="piu" aria-label="Velocità doppia" aria-pressed="false">2×</button></div><div class="palco"><div class="attimo"></div></div><div class="piede"><div class="linea"><i class="fatta"></i>${l.map((x,i)=>{const t=minuto(x),mio=m[x.q].id===CLUB.id;return`<u class="${x.q}${mio?' mio':''} k-${x.k}" data-n="${i}" style="left:${pos(t.a)}%"></u>`}).join('')}<svg class="palla" viewBox="0 0 24 24" aria-hidden="true">${ICONE.gol}</svg></div><div class="ore"><span>0'</span><span>45'</span><span>${lungo}'</span></div></div>`;
  document.body.append(el);document.documentElement.style.overflow='hidden';
  const palco=q('.palco'),att=q('.attimo'),punti=q('.testata strong'),palla=q('.palla'),fatta=q('.fatta');let ora=0;
  q('.esci').onclick=chiudi;q('.piu').onclick=e=>{veloce=veloce===1?2:1;e.currentTarget.setAttribute('aria-pressed',veloce===2)};palco.onclick=()=>salta?.();
  const segna=t=>{ora=t;palla.style.left=fatta.style.width=pos(t)+'%';palla.style.transform=`translate(-50%,-50%) rotate(${t*24}deg)`};
  const scritta=(a,b='')=>{att.innerHTML=`<b class="${a.length>5?'l':''}">${esc(a)}</b>${b}`};
  /** Le chrono défile jusqu'à la minute du prochain fait. */
  const corri=(a,b)=>new Promise(ok=>{const da=ora,ms=Math.min(950,280+Math.abs(a-da)*22)/veloce;let t0=0,via=0;salta=()=>{via=1};const passo=x=>{if(fine())return ok();t0||=x;const k=via?1:Math.min(1,(x-t0)/ms),e=1-(1-k)**2;segna(da+(a-da)*e);scritta(Math.round(ora)+(k===1&&b?'+'+b:'')+"'");if(k<1)return requestAnimationFrame(passo);salta=null;ok()};requestAnimationFrame(passo)});
  const cartello=async(t,b,ms)=>{scritta(t,b);await pausa(ms)};
  await document.fonts.load('40px Dela','GOL').catch(()=>{});segna(0);
  await cartello(FASI.h,`<span>${esc(COMP_IT[m.lg]||'')}</span><span>${esc(f(m.date,{day:'numeric',month:'long',year:'numeric'}))}</span>`,1500);let p=1;
  for(const x of l){if(fine())return;
   if(x.p>1&&p===1){await corri(45);if(fine())return;await cartello(FASI.i,`<span class="n">${punti.textContent}</span>`,1100);p=2}
   if(x.p>2&&p===2){await corri(90);if(fine())return;await cartello(FASI.s,`<span class="n">${punti.textContent}</span>`,1100);p=3}
   if(fine())return;const t=minuto(x);if(x.k==='cambio'&&x.p===2&&t.a===45)scritta("45'");else await corri(t.a,t.b);if(fine())return;
   const[o,r]=scenaDi(m,x);await Festa.gioca(o,{dove:palco,ritmo:()=>r*veloce});if(fine())return;
   q(`[data-n="${l.indexOf(x)}"]`).classList.add('visto');if(x.r&&x.r!==punti.textContent){punti.textContent=x.r;punti.classList.remove('batte');void punti.offsetWidth;punti.classList.add('batte')}}
  if(p===1){await corri(45);if(fine())return;await cartello(FASI.i,`<span class="n">${punti.textContent}</span>`,1100);if(fine())return}
  await corri(lungo);if(fine())return;punti.textContent=m.h.s+'–'+m.a.s;
  if(resultat(m)==='V')await Festa.gioca(opzioni(m,{tipo:'vittoria',m:m.id,q:m.h.id===CLUB.id?'h':'a'}),{dove:palco,ritmo:()=>veloce});if(fine())return;
  const top=migliore(m);scritta(FASI.f,`<span class="n">${esc(m.h.s)}–${esc(m.a.s)}</span>${tab(m)?`<span>${esc(tab(m))}</span>`:''}${top?`<span class="top">Migliore in campo<em>${esc(top.n)} ${uno1(top.v)}</em></span>`:''}<button class="ancora">Rivedi</button>`);
  q('.ancora').onclick=e=>{e.stopPropagation();apri(m,faits)}}
 return{apri,chiudi,durata,get aperto(){return!!el}}})();
