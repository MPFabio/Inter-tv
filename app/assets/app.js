'use strict';
const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ONGLETS=[['accueil','Home','M4 11l8-7 8 7v9h-5v-6H9v6H4z'],['matchs','Partite','M4 6h16v14H4zM4 10h16M8 3v4M16 3v4'],['tv','TV','M3 6h18v12H3zM8 21h8'],['classements','Classifiche','M5 20V11M12 20V4M19 20v-6'],['rosa','Rosa','M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.4c2.200.8 3.5 2.800 3.5 5.600'],['news','Notizie','M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7']];
const reg=(k,d)=>{try{return localStorage.getItem(k)||d}catch(e){return d}},noter=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const E={vue:'accueil',pays:reg('pays','France'),comp:'',mois:null,table:'sa',site:'',q:'',arc:false,am:'',as:'',ag:'',tv:null,detail:null,resume:null,art:null,nb:40,ordine:'r',gio:'',maj:null,etatMaj:''};
if(!PAYS.includes(E.pays))E.pays='France';
const f=(d,o)=>new Intl.DateTimeFormat('it-IT',o).format(new Date(d));
const heure=d=>f(d,{hour:'2-digit',minute:'2-digit'}),cle=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')},maj1=s=>s[0].toUpperCase()+s.slice(1);
const M=()=>D.matchs?.v||[],reporte=m=>/POSTPONED|CANCEL/.test(m.st);
const quand=m=>maj1(f(m.date,{weekday:'long',day:'numeric',month:'long'}))+(reporte(m)?', rinviata':m.sur?' alle '+heure(m.date):', orario da confermare');
const ilya=t=>{const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?'adesso':m<60?m+' min fa':m<1440?Math.floor(m/60)+(m<120?' ora fa':' ore fa'):f(t,{day:'numeric',month:'short'})};
function dans(d){let s=Date.parse(d)-Date.now();if(s<=0)return'Sta per iniziare';const j=Math.floor(s/864e5),h=Math.floor(s/36e5)%24,m=Math.floor(s/6e4)%60;return'Tra '+(j>1?j+' giorni':j?'1 giorno'+(h?' e '+h+' h':''):h?h+' h '+m+' min':Math.max(1,m)+' min')}
const score=m=>m.h.s+' - '+m.a.s,tab=m=>m.h.p!=null&&m.a.p!=null?`${m.h.p} - ${m.a.p} d.c.r.`:'';
function resultat(m){if(m.etat!=='post'||reporte(m)||(m.h.id!==CLUB.id&&m.a.id!==CLUB.id))return'';const nous=m.h.id===CLUB.id?m.h:m.a,eux=nous===m.h?m.a:m.h,d=(+nous.s-+eux.s)||((+nous.p||0)-(+eux.p||0));return d>0?'V':d<0?'P':'N'}
function phase(m){return m.st==='STATUS_HALFTIME'?'Intervallo':m.st==='STATUS_SHOOTOUT'?'Rigori':m.min}
let nm=0;
function couleurs(t){return MAILLOTS[t.n]||(/^[0-9a-f]{6}$/i.test(t.c||'')?['#'+t.c,'#fff','u']:['#56617a','#fff','u'])}
/** Petit maillot aux couleurs du club. */
function maglia(t,cl){const[a,b,k]=couleurs(t),i='mg'+(++nm%5000),F='M16 4 6 9 1.5 19.5 9.5 23.5 11 20.500 11 44H37V20.500L38.500 23.5 46.5 19.500 42 9 32 4Q24 11 16 4Z';
 const mo=k==='r'?[14.7,22.1,29.5].map(x=>`<path fill="${b}" d="M${x} 0h3.700v48h-3.700z"/>`).join('')+`<path fill="${b}" d="M0 0h11v48H0zM37 0h11v48H37z"/>`:k==='m'?`<path fill="${b}" d="M24 0h24v48H24z"/>`:k==='c'?[14,25,36].map(y=>`<path fill="${b}" d="M0 ${y}h48v5.500H0z"/>`).join(''):`<path fill="none" stroke="${b}" stroke-width="3.5" d="M16 4Q24 11 32 4M1.500 19.500 9.500 23.5M46.5 19.500 38.500 23.5M11 43H37"/>`;
 return`<svg class="maglia ${cl}" viewBox="0 0 48 48" aria-hidden="true"><clipPath id="${i}"><path d="${F}"/></clipPath><g clip-path="url(#${i})"><path fill="${a}" d="M0 0h48v48H0z"/>${mo}</g><path stroke="rgba(255,255,255,.45)" stroke-width="1.200" d="${F}"/></svg>`}
/** Buteurs regroupés par joueur (« Isaksen 29', 56' »), puis expulsés. */
function fatti(m,q,gol){const t=new Map();for(const x of m.faits||[])if(x.eq===m[q].id&&!!x.g===gol){const k=x.j||'';t.set(k,[...(t.get(k)||[]),esc(x.m)+(x.p?' (rig.)':x.csc?' (aut.)':'')])}return[...t].map(([n,l])=>`<div><b>${esc(cognome(n))}</b> ${l.join(', ')}</div>`).join('')}
const riga=(m,gol,icona)=>{const h=fatti(m,'h',gol),a=fatti(m,'a',gol);return h||a?`<div>${h}</div><div class="ico">${icona}</div><div>${a}</div>`:''};
function tele(m,p){const c=chaines(m,p);return c.sur.length?`<span class="or">${esc(c.sur.join(', '))}</span><span class="tampon sur">Confermato</span>`:c.hab?`<span>${esc(c.hab)}</span><span class="tampon hab">Abituale</span>`:`<span class="dim">${Date.parse(m.date)-Date.now()<864e5?'Non trovato':'Non ancora annunciato'}</span>`}
/** La carte d'un match, de haut en bas : compétition, jour, stade, équipes avec l'heure ou le score, puis les buteurs. */
function affiche(m){const vif=m.etat==='in',prima=m.etat==='pre'||reporte(m),gol=riga(m,true,'⚽')+riga(m,false,'<i class="carta rossa"></i>');
 return`<button class="affiche${vif?' direct':''}" data-match="${m.id}"><div class="bordo">${[m.h,m.a].map(t=>couleurs(t)).map(([a,b])=>`<i style="background:${a}"></i><i style="background:${b}"></i>`).join('')}</div>
 <div class="or">${esc(COMP_IT[m.lg])}</div><div class="giorno">${esc(maj1(f(m.date,{weekday:'long',day:'numeric',month:'long'})))}</div>${m.lieu?`<div class="dim petit">${esc(m.lieu)}</div>`:''}
 <div class="duel"><div>${maglia(m.h,'g')}<div class="nom">${esc(m.h.n)}</div></div><div>${prima?`<div class="heure">${m.sur&&!reporte(m)?heure(m.date):'– –'}</div>`:`<div class="score">${esc(score(m))}</div>`}<div class="stato${vif?' live':''}">${esc(reporte(m)?'Rinviata':prima?(m.sur?dans(m.date):'Orario da confermare'):vif?phase(m):'Finita')}</div>${tab(m)?`<div class="dim petit">${esc(tab(m))}</div>`:''}</div><div>${maglia(m.a,'g')}<div class="nom">${esc(m.a.n)}</div></div></div>
 ${gol?`<div class="buts">${gol}</div>`:''}</button>`}
const ligne=m=>{const r=resultat(m),x=m.etat!=='pre'&&!reporte(m),eq=(t,o)=>`<span class="${x&&m.etat==='post'&&(+t.s<+o.s||(t.s===o.s&&+t.p<+o.p))?'perd':''}"><span>${maglia(t,'p')}${esc(t.n)}</span>${x?`<b>${esc(t.s)}</b>`:''}</span>`;
 return`<button class="ligne" data-match="${m.id}"><span class="j">${esc(f(m.date,{day:'numeric',month:'short'}))}<br>${m.etat==='pre'?(m.sur?heure(m.date):'da conf.'):m.etat==='in'?`<span class="live">${esc(phase(m))}</span>`:''}</span><span class="m">${eq(m.h,m.a)}${eq(m.a,m.h)}<small class="dim">${esc(COMP_IT[m.lg])}${tab(m)?', '+esc(tab(m)):''}${reporte(m)?', rinviata':''}${videosDe(m).length?' <span class="or">▶ Video</span>':''}</small></span>${x&&r?`<span class="r"><span class="res ${r}">${r}</span></span>`:''}</button>`};
const ligneCoppa=m=>ligne(m).replace('<button class="ligne" data-match="'+m.id+'"','<div class="ligne'+(m.h.id===CLUB.id||m.a.id===CLUB.id?' nous':'')+'"').replace(/<\/button>$/,'</div>');
const choix=(l,actif,att)=>`<div class="puces">${l.map(([k,n])=>`<button class="puce" data-${att}="${esc(k)}" aria-pressed="${k===actif}">${esc(n)}</button>`).join('')}</div>`;
const lien=(a,cl,corps)=>`<button class="${cl}" data-art="${esc(a.u)}">${corps}</button>`,image=a=>a.i?`<img src="${esc(a.i)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'';
const video=(v,m)=>`<button class="art" data-video="${esc(v.id)}"><span class="mini"><img src="https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg" alt="" loading="lazy"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></span><div><b>${m?genreVideo(v):esc(v.t.replace(/[\p{Extended_Pictographic}\uFE0F]/gu,'').replace(/\s+/g,' ').trim())}</b><span class="dim petit">${m?`Canale ufficiale ${esc(v.s)}`:`${esc(v.s)}, ${ilya(Date.parse(v.d))}`}</span></div></button>`;
const jourDe=d=>{const j=Math.round((new Date().setHours(0,0,0,0)-new Date(d).setHours(0,0,0,0))/864e5);return j<=0?'Oggi':j===1?'Ieri':maj1(f(d,{weekday:'long',day:'numeric',month:'long'}))};
const signature=a=>`<span class="dim petit">${esc(a.s)}, ${ilya(a.d)}</span>`;
const senza=()=>`<span class="senza">${maglia({n:CLUB.nom},'m')}</span>`;
/** Image absente ou refusée par le site : le maillot du club prend sa place. */
document.addEventListener('error',e=>{if(e.target.matches?.('.art img'))e.target.outerHTML=senza()},true);
const article=a=>lien(a,'art',(image(a.i?a:{i:prestito(a)})||senza())+`<div><b lang="it">${esc(a.t)}</b>${signature(a)}</div>`)+(a.plus?.length?`<div class="aussi">Anche su ${a.plus.map(p=>lien(p,'',esc(p.s))).join(', ')}</div>`:'');
const vide=(k,t)=>`<p class="dim">${D[k]?t:navigator.onLine===false?'Nessuna connessione. Riprova quando sei online.':'Caricamento…'}</p>`;

const minuit=d=>new Date(d).setHours(0,0,0,0),lundi=d=>{const x=new Date(minuit(d));x.setDate(x.getDate()-(x.getDay()+6)%7);return x.getTime()},finMois=m=>{const[a,b]=m.split('-').map(Number);return new Date(a,b,0,12).getTime()};
const periode=(a,b)=>(minuit(a)===minuit(b)?'':f(a,{day:'numeric'})+'–')+f(b,{day:'numeric',month:'short'});
let vus_=null,enRecherche=0;
/** Articles à montrer selon le site, la période de l'archive et la recherche. */
function articlesVus(){const base=tous(),k=[base.length,D.news?.t,E.site,E.arc&&E.am,E.arc&&E.as,E.arc&&E.ag,E.q].join('|');if(vus_?.k===k)return vus_.l;
 let l=E.arc||E.q?base:D.news?.v||[];if(E.site)l=l.filter(a=>a.s===E.site);if(E.arc&&E.am)l=l.filter(a=>cle(a.d)===E.am&&(!E.as||lundi(a.d)===+E.as)&&(!E.ag||minuit(a.d)===+E.ag));if(E.q)l=chercher(l,E.q,a=>a.t+' '+a.s);
 if(!E.site)l=regrouper(l);vus_={k,l};return l}
async function choisirMois(m){E.am=m;E.as=E.ag='';rendre();await chargerMois(m);rendre()}
async function ouvrirArchive(){rendre();const l=await listeMois();if(E.arc&&!E.am&&l.length)await choisirMois(l[0]);rendre()}
/** La recherche commence dans la semaine, puis s'étend mois par mois à toute l'archive. */
async function chercherPartout(){if(enRecherche||E.arc&&E.am)return;enRecherche=1;for(const m of await listeMois()){if(!E.q)break;if(!ARCH.l[m]){await chargerMois(m);rendre()}}enRecherche=0;rendre()}

const MAJ={scarico:'Scarico l\'aggiornamento…',installo:'Installo… L\'app si chiuderà da sola: riaprila tra qualche secondo.',permesso:'Attiva «Consenti da questa origine» nella schermata che si apre, poi torna qui. Serve solo la prima volta.',annullato:'Aggiornamento annullato.',errore:'Aggiornamento non riuscito. Controlla la connessione.'};
window.__maj=e=>{E.etatMaj=e;rendre()};
// --- effectif ---
const RUOLI=[['G','Portieri'],['D','Difensori'],['M','Centrocampisti'],['F','Attaccanti']],POSTI={'Goalkeeper':'Portiere','Centre-Back':'Difensore centrale','Left-Back':'Terzino sinistro','Right-Back':'Terzino destro','Defensive Midfield':'Mediano','Central Midfield':'Centrocampista','Attacking Midfield':'Trequartista','Left Midfield':'Esterno sinistro','Right Midfield':'Esterno destro','Left Winger':'Ala sinistra','Right Winger':'Ala destra','Second Striker':'Seconda punta','Centre-Forward':'Centravanti'},PIEDI={right:'destro',left:'sinistro',both:'ambidestro'};
const euro=v=>v>=1e6?(v/1e6).toLocaleString('it-IT',{maximumFractionDigits:1})+' mln €':Math.round(v/1e3)+' mila €',anni=n=>{if(!n)return null;const o=new Date(),d=new Date(n);let a=o.getFullYear()-d.getFullYear();if(o.getMonth()<d.getMonth()||(o.getMonth()===d.getMonth()&&o.getDate()<d.getDate()))a--;return a},somma=(g,k)=>Object.values(g.s).reduce((n,s)=>n+(s[k]||0),0),uno=(n,a,b)=>n+' '+(n===1?a:b),giorno=d=>new Date(d+'T12:00Z').toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'});
const CLUB_IT={'Inter Milan':'Inter','AC Milan':'Milan',Lyon:'Lione',Toulouse:'Tolosa',Sevilla:'Siviglia','RB Leipzig':'Lipsia',Nice:'Nizza',Marseille:'Marsiglia',Barcelona:'Barcellona','Bayern Munich':'Bayern Monaco','VfB Stuttgart':'Stoccarda',Stuttgart:'Stoccarda','Real Betis':'Betis','Club Brugge':'Bruges',Copenhagen:'Copenaghen',Basel:'Basilea',Lille:'Lilla'},clubIt=n=>CLUB_IT[n]||n;
function giocatore(g){const p=somma(g,'p'),aperto=E.gio===g.id,r=p?[uno(p,'presenza','presenze'),g.r==='G'?(somma(g,'gs')+' subiti'):somma(g,'g')?uno(somma(g,'g'),'gol','gol'):'',somma(g,'a')?uno(somma(g,'a'),'assist','assist'):''].filter(Boolean).join(', '):g.club&&!g.lega?'Statistiche non disponibili':'Nessuna presenza';
 let h=`<button class="gioc" data-gio="${esc(g.id)}" aria-expanded="${aperto}"><span class="mag">${esc(g.n||'–')}</span><span class="chi"><b>${esc(g.nome)}</b><span class="dim petit">${g.flag?`<img src="${esc(https(g.flag))}" alt="${esc(g.naz)}">`:''}${[POSTI[g.pos]||'',anni(g.nato)!=null?anni(g.nato)+' anni':''].filter(Boolean).join(', ')}</span>${g.club?`<span class="petit pr">In prestito: ${esc(clubIt(g.club))}</span>`:g.da?`<span class="petit pr">In prestito, proprietà ${esc(clubIt(g.da))}</span>`:''}<span class="petit">${r}</span></span><span class="val">${g.v?euro(g.v):'<span class="dim">n.d.</span>'}</span></button>`;
 if(aperto){const c=Object.entries(g.s),por=g.r==='G';h+=`<div class="scheda">${c.length?`<table><tr><th>Competizione</th><th>Pres.</th><th>${por?'Subiti':'Gol'}</th><th>${por?'Parate':'Assist'}</th><th>Gialli</th><th>Rossi</th></tr>${c.concat(c.length>1?[['',null]]:[]).map(([k,s])=>{const v=x=>s?s[x]||0:somma(g,x);return`<tr${s?'':' class="tot"'}><td>${s?esc(COMP_IT[k]||g.lega||k):'Totale'}</td><td>${v('p')}</td><td>${v(por?'gs':'g')}</td><td>${v(por?'par':'a')}</td><td>${v('gi')}</td><td>${v('ro')}</td></tr>`}).join('')}</table>`:''}
  <dl>${[['In prestito a',g.club&&clubIt(g.club)],['Rientro',g.club&&g.fino&&giorno(g.fino)],['Nato il',g.nato&&giorno(g.nato)],['Altezza',g.cm&&(g.cm/100).toLocaleString('it-IT',{minimumFractionDigits:2})+' m'],['Piede',PIEDI[g.piede]],['Da subentrato',somma(g,'sub')||''],['Tiri (in porta)',!por&&somma(g,'t')?`${somma(g,'t')} (${somma(g,'tp')})`:''],['Valore',g.v&&euro(g.v)+(g.vd?`, ${meseAnno(g.vd)}`:'')],['Valore massimo',g.vmax&&euro(g.vmax)],['Contratto fino al',g.fine&&giorno(g.fine)]].filter(x=>x[1]).map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div>`}return h}
const meseAnno=m=>new Date(m+'-15T12:00Z').toLocaleDateString('it-IT',{month:'long',year:'numeric'});
const V={
 rosa(){const l=D.rosa?.v.g;if(!l?.length)return'<h2>Rosa</h2><p class="dim">'+(erreurs.has('rosa')?'La rosa non è disponibile. Riprova più tardi.':'Caricamento della rosa…')+'</p>';
  const con=l.filter(g=>g.v),eta=l.map(g=>anni(g.nato)).filter(x=>x!=null),ult=con.map(g=>g.vd||'').sort().at(-1),k=E.ordine;
  let h=`<h2>Rosa</h2><div class="riass"><div><b>${l.length}</b><span>giocatori</span></div><div><b>${(eta.reduce((a,b)=>a+b,0)/eta.length).toLocaleString('it-IT',{maximumFractionDigits:1})}</b><span>età media</span></div><div><b>${euro(con.reduce((n,g)=>n+g.v,0)).replace(' €','')}</b><span>€ di valore</span></div></div>`;
  h+=choix([['r','Ruolo'],['v','Valore'],['g','Gol'],['a','Assist'],['p','Presenze']],k,'ordine');
  const num=g=>+g.n||999;if(k==='r')for(const[r,n]of RUOLI){const q=l.filter(g=>g.r===r).sort((a,b)=>num(a)-num(b));if(q.length)h+=`<h3>${n}</h3>`+q.map(giocatore).join('')}
  else{const f=k==='v'?g=>g.v||0:g=>somma(g,k);h+=[...l].filter(g=>f(g)>0).sort((a,b)=>f(b)-f(a)||somma(b,'p')-somma(a,'p')).map(giocatore).join('')}
  const via=D.rosa.v.p||[],ord=k==='r'?(a,b)=>RUOLI.findIndex(x=>x[0]===a.r)-RUOLI.findIndex(x=>x[0]===b.r)||(b.v||0)-(a.v||0):k==='v'?(a,b)=>(b.v||0)-(a.v||0):(a,b)=>somma(b,k)-somma(a,k);
  if(via.length)h+=`<h3>In prestito ad altri club</h3>`+[...via].sort(ord).map(giocatore).join('');
  return h+`<p class="dim petit">Statistiche della stagione in tutte le competizioni.${ult?` Valori di mercato: Transfermarkt, ultimo dato di ${meseAnno(ult)}.`:''}${via.length?' I giocatori in prestito altrove non contano nei totali in alto; le loro statistiche sono quelle di campionato nel club attuale.':''}</p>`},
accueil(){const l=M(),vif=enCours(),fini=l.filter(m=>m.etat==='post'&&!reporte(m)),der=fini.at(-1),av=l.filter(m=>m.etat==='pre'&&m!==vif&&!reporte(m)&&Date.parse(m.date)>Date.now()),recent=der&&Date.now()-Date.parse(der.date)<18*36e5,h=vif||(recent?der:av[0]);
 if(!h)return vide('matchs','Nessuna partita in programma.');const suite=av.filter(m=>m!==h);
 return affiche(h)+(h.etat!=='post'?`<div class="tv"><span>${PAYS_IT[E.pays]}</span><span>${tele(h,E.pays)}</span></div>`:'')
 +(()=>{const m=fini.slice(-3).reverse().find(x=>videosDe(x).length);return m?`<h2>Highlights</h2><p class="dim petit" style="margin:0">${esc(m.h.n)} – ${esc(m.a.n)}, ${esc(f(m.date,{day:'numeric',month:'long'}))}</p>`+videosDe(m).slice(0,2).map(v=>video(v,m)).join(''):''})()+`<h2>Prossime partite</h2>`+suite.slice(0,3).map(ligne).join('')+`<h2>Ultimi risultati</h2>`+fini.filter(m=>m!==h).slice(-4).reverse().map(ligne).join('')
 +`<h2>In primo piano</h2>`+(D.news?groupes().slice(0,5).map(article).join('')+'<button class="lien" data-aller="news">Tutte le notizie</button>':vide('news',''))},
matchs(){const t=M();if(!t.length)return vide('matchs','Nessuna partita.');const mois=[...new Set(t.map(m=>cle(m.date)))].sort(),ici=cle(Date.now());if(!mois.includes(E.mois))E.mois=mois.includes(ici)?ici:mois.find(x=>x>ici)||mois.at(-1);
 const i=mois.indexOf(E.mois),[a,mo]=E.mois.split('-').map(Number),l=t.filter(m=>cle(m.date)===E.mois&&(!E.comp||m.lg===E.comp)),dec=(new Date(a,mo-1,1).getDay()+6)%7,nb=new Date(a,mo,0).getDate();
 let g='LMMJVSD'.split('').map(c=>`<span class="t">${c}</span>`).join('')+'<span class="t"></span>'.repeat(dec);
 for(let d=1;d<=nb;d++){const m=l.find(x=>new Date(x.date).getDate()===d),auj=new Date().toDateString()===new Date(a,mo-1,d).toDateString();g+=m?`<button data-match="${m.id}" class="${m.h.id===CLUB.id?'':'ext'}" aria-label="${esc(m.h.n+' contro '+m.a.n)}">${d}<small>${esc(m.h.id===CLUB.id?m.a.ab:m.h.ab)}</small></button>`:`<span${auj?' class="auj"':''}>${d}</span>`}
 return choix([['','Tutte'],...comps().map(c=>[c,COMP_IT[c]])],E.comp,'comp')+`<div class="mois"><button data-mois="${mois[i-1]||''}" aria-label="Mese precedente"${i?'':' disabled'}>‹</button><h3>${esc(maj1(f(new Date(a,mo-1,1),{month:'long',year:'numeric'})))}</h3><button data-mois="${mois[i+1]||''}" aria-label="Mese successivo"${mois[i+1]?'':' disabled'}>›</button></div><div class="grille">${g}</div><p class="dim petit">Pieno: in casa. Solo bordo: in trasferta.</p>`+(l.map(ligne).join('')||'<p class="dim">Nessuna partita di questa competizione nel mese.</p>')},
tv(){const av=M().filter(m=>m.etat!=='post'&&!reporte(m)&&(m===enCours()||m.etat==='in'||Date.parse(m.date)>Date.now())).slice(0,6);if(!av.length)return vide('matchs','Nessuna partita in arrivo.');const m=av.find(x=>x.id===E.tv)||av[0];
 const ordre=[E.pays,...PAYS.filter(p=>p!==E.pays).sort((a,b)=>(chaines(m,b).sur.length>0)-(chaines(m,a).sur.length>0)||a.localeCompare(b,'fr'))],proche=Date.parse(m.date)-Date.now()<4*864e5;
 return choix(av.map(x=>[x.id,(x.h.id===CLUB.id?x.a.n:x.h.n)+' '+f(x.date,{day:'numeric',month:'numeric'})]),m.id,'tv')+`<h2>${esc(m.h.n)} – ${esc(m.a.n)}</h2><div class="dim">${esc(COMP_IT[m.lg])}. ${esc(quand(m))}</div>`
 +(proche?'':`<div class="info petit">I palinsesti escono pochi giorni prima della partita. Nel frattempo, ecco le emittenti abituali.</div>`)+ordre.map(p=>`<div class="tv"><span>${PAYS_IT[p]}</span><span>${tele(m,p)}</span></div>`).join('')
 +`<h3>Il mio paese</h3><select id="pays" aria-label="Il mio paese">${PAYS.map(p=>`<option value="${p}"${p===E.pays?' selected':''}>${PAYS_IT[p]}</option>`).join('')}</select><p class="dim petit">«Confermato»: la partita è nel palinsesto del canale. «Abituale»: il canale ha i diritti, ma la partita non è ancora nel suo palinsesto.${D.guide?' Guida aggiornata: '+ilya(Date.parse(D.guide.v.maj))+'.':''}</p>`},
classements(){const T=[['sa','Serie A'],...europe().map(l=>[l,COMP_IT[l]]),['coppa','Coppa Italia'],['stats','Marcatori']];if(!T.some(x=>x[0]===E.table))E.table='sa';const k=E.table;let h=choix(T,k,'table');if(!D[k])return h+vide(k,'');const v=D[k].v;
 if(k==='sa'||EUROPE.includes(k)){const z=n=>/^Champions|round of 16/.test(n)?'z1':/^Europa|playoffs/.test(n)?'z2':/Conference/.test(n)?'z3':/Releg/.test(n)?'zr':'';
  h+=`<table><tr><th></th><th>Squadra</th><th>G</th><th>V</th><th>N</th><th>P</th><th>DR</th><th>Pt</th></tr>${v.map(x=>`<tr class="${x.id===CLUB.id?'nous ':''}${z(x.z)}"><td>${x.r}</td><td>${maglia(x,'p')}${esc(x.n)}</td><td>${x.j}</td><td>${x.v}</td><td>${x.nu}</td><td>${x.d}</td><td>${esc(x.df)}</td><td><b>${x.pt}</b></td></tr>`).join('')}</table>`;
  const L=k==='sa'?[['or','Champions League'],['ciel','Europa League'],['vert','Conference League'],['rouge','Retrocessione']]:[['or','Ottavi di finale'],['ciel','Spareggi']];return h+`<p class="legende">${L.map(([c,n])=>`<span><i style="background:var(--${c})"></i>${n}</span>`).join(' ')}</p>`}
 if(k==='coppa'){const N={'round-of-16':'Ottavi di finale',quarterfinals:'Quarti di finale',semifinals:'Semifinali',final:'Finale'};
  for(const[s,n]of Object.entries(N)){const l=v.filter(m=>m.tour===s);if(l.length)h+=`<h3>${n}</h3>`+l.map(ligneCoppa).join('')}
  return h+'<p class="dim petit">I turni successivi compaiono appena si conoscono gli accoppiamenti.</p>'}
 const liste=(t,l,eq)=>`<h3>${t}</h3>`+(l?.length?l.map(x=>`<div class="tv${x.i&&eq?' nous':''}"><span>${esc(x.j)}${eq?`<br><span class="dim petit">${esc(x.e)}</span>`:''}</span><b>${x.v}</b></div>`).join(''):'<p class="dim">Nessuno per ora.</p>');
 return h+'<h2>'+CLUB.nom+'</h2>'+liste('Marcatori, Serie A',v['ita.1_b']?.inter)+liste('Assist, Serie A',v['ita.1_p']?.inter)+europe().map(l=>liste('Marcatori, '+COMP_IT[l],v[l+'_b']?.inter)).join('')+'<p class="dim petit">Giocatori tra i primi 50 di ogni competizione.</p><h2>Serie A</h2>'+liste('Migliori marcatori',v['ita.1_b']?.top,1)+liste('Migliori assistman',v['ita.1_p']?.top,1)},
news(){let h='';const M1=m=>maj1(f(m+'-15T12:00',{month:'long',year:'numeric'})),J=E.as?+E.as:0;
 if(E.arc){if(!ARCH.mois)h+=`<p class="dim petit">${ARCH.err?"L'archivio non risponde. Riprova tra poco.":'Caricamento…'}</p>`;else{h+=choix(ARCH.mois.map(m=>[m,M1(m)]),E.am,'am');
  if(E.am&&ARCH.l[E.am]){const du=tous().filter(a=>cle(a.d)===E.am&&(!E.site||a.s===E.site)),sem=[...new Set(du.map(a=>lundi(a.d)))];
   h+=choix(sem.map(s=>[String(s),periode(Math.max(s,Date.parse(E.am+'-01T00:00')),Math.min(s+6.5*864e5,finMois(E.am)))]),E.as,'as');
   if(E.as){const js=[...new Set(du.filter(a=>lundi(a.d)===J).map(a=>minuit(a.d)))];h+=choix(js.map(x=>[String(x),maj1(f(x,{weekday:'short',day:'numeric'}))]),E.ag,'ag')}}}}
 h+=choix([['','Tutte'],['+','Video'],...SITES.map(([s])=>[s,s])],E.site,'site');
 if(E.site==='+'){let v=D.videos?.v||[];if(E.q)v=chercher(v,E.q,x=>x.t);return h+(v.length?v.slice(0,E.nb).map(x=>video(x)).join('')+(v.length>E.nb?'<button class="lien" data-plus>Mostra altri video</button>':''):vide('videos','Nessun video trovato.'))}
 if(!D.news&&!Object.keys(ARCH.l).length)return h+vide('news','');
 if(E.arc&&E.am&&!ARCH.l[E.am])return h+`<p class="dim">${ARCH.err?"L'archivio non risponde. Riprova tra poco.":'Caricamento…'}</p>`;
 const l=articlesVus();if(E.q)h+=`<p class="dim petit">${l.length} ${l.length===1?'risultato':'risultati'}${E.arc&&E.am?'':', '+(enRecherche?'ricerca in corso…':ARCH.mois?.length?'da '+M1(ARCH.mois.at(-1)).toLowerCase()+' a oggi':'negli ultimi giorni')}</p>`;
 if(pannes.size&&!E.q&&!E.arc)h+=`<div class="info petit">Al momento non rispondono: ${esc([...pannes].join(', '))}.</div>`;if(!l.length)return h+`<p class="dim">${E.q?'Nessuna notizia con queste parole.':'Nessun articolo.'}</p>`;
 const u=!E.site&&!E.q&&!E.arc&&l[0].i?l[0]:null;if(u)h+=lien(u,'une',image(u)+`<b>${esc(u.t)}</b>${signature(u)}`)+(u.plus.length?`<div class="aussi" style="margin-top:4px">Anche su ${u.plus.map(p=>lien(p,'',esc(p.s))).join(', ')}</div>`:'');
 let jour=u?jourDe(u.d):'';return h+l.slice(u?1:0,E.nb).map(a=>{const j=jourDe(a.d);return(j!==jour?`<h3>${esc(jour=j)}</h3>`:'')+article(a)}).join('')+(l.length>E.nb?'<button class="lien" data-plus>Mostra altri articoli</button>':'')},
article(){const a=E.art;return`<button class="retour" data-retour>‹ Indietro</button><article class="lettura"><h1>${esc(a.t)}</h1>${signature(a)}${image(a)}${(a.c||[['p',a.r||'']]).map(([k,t])=>k==='h'?`<h3>${esc(t)}</h3>`:k==='q'?`<blockquote>${esc(t)}</blockquote>`:k==='l'?`<li>${esc(t)}</li>`:k==='i'?`<img class="foto" src="${esc(t)}" alt="" loading="lazy">`:`<p>${esc(t)}</p>`).join('')}${a.att?`<p class="dim">Caricamento dell'articolo…${a.tot?` ${a.lues} di ${a.tot}`:''}</p>`:''}${a.manque?'<p class="dim">Una parte dell\'articolo non è stata caricata.</p>':''}<button class="apri" data-page="${esc(a.u)}">Apri su ${esc(a.s)}</button></article>`},
detail(){const m=M().find(x=>x.id===E.detail);if(!m)return'';const r=E.resume?.id===m.id?E.resume:null;let h=`<button class="retour" data-retour>‹ Indietro</button>`+affiche(m);
 const ou=m.etat==='post'?'':'<h2>Dove vederla</h2>'+[E.pays,...PAYS.filter(p=>p!==E.pays)].map(p=>`<div class="tv"><span>${PAYS_IT[p]}</span><span>${tele(m,p)}</span></div>`).join('');
 const vd=videosDe(m);if(vd.length)h+='<h2>Video</h2>'+vd.map(v=>video(v,m)).join('');if(m.etat==='pre')return h+ou;if(!r)return h+'<p class="dim">Caricamento…</p>'+ou;if(r.err)return h+'<p class="dim">Il dettaglio della partita non risponde. Tocca Aggiorna.</p>'+ou;
 if(r.faits.length)h+='<h2>Cronaca</h2>'+r.faits.map(x=>`<div class="fait"><span>${esc(x.m)}</span><span>${esc(x.t)}<br><span class="dim petit">${esc(x.e)}</span></span></div>`).join('');
 if(r.stats.length)h+=`<h2>Statistiche</h2><div class="stat"><div class="or"><span>${esc(m.h.n)}</span><span>${esc(m.a.n)}</span></div></div>`+r.stats.map(([n,a,b])=>`<div class="stat"><div><b>${esc(a)}</b><span class="dim">${n}</span><b>${esc(b)}</b></div><div class="barre"><i style="width:${(+a+ +b)?+a/(+a+ +b)*100:50}%"></i></div></div>`).join('');
 if(r.compo.length)h+='<h2>Formazioni</h2>'+campo(r.compo,m)+'<div class="deux">'+r.compo.map(c=>`<div><h3>${esc(c.n)} ${esc(c.f)}</h3><ul>${c.j.map(j=>`<li>${calciatore(j)}</li>`).join('')}</ul>${c.altri.length?`<p class="dim petit">Subentrati</p><ul>${c.altri.map(j=>`<li>${calciatore(j)}</li>`).join('')}</ul>`:''}${c.panca.length?`<p class="dim petit panca">In panchina: ${esc(c.panca.join(', '))}</p>`:''}</div>`).join('')+'</div>';return h+ou}};

/** Un joueur de la compo : buts, cartons, minute de sortie, puis celui qui est entré à sa place. */
const calciatore=j=>`<span class="dim">${esc(j.n)}</span> ${esc(j.nom)}${j.gol?` <span title="Gol">${'⚽'.repeat(j.gol)}</span>`:''}${j.aut?' <span class="dim petit">⚽ aut.</span>':''}${j.g?' <i class="carta" title="Ammonito"></i>':''}${j.r?' <i class="carta rossa" title="Espulso"></i>':''}${j.esce!=null?` <span class="esce">▼ ${esc(j.esce)}</span>`:''}${j.per?`<div class="cambio"><span class="entra">▲</span> ${calciatore(j.per)}</div>`:''}`;
// --- terrain ---
/** Profondeur d'un poste, du gardien (0) à l'avant-centre (6), et côté vu par le joueur (-2 à gauche, 2 à droite). */
const PROF=[[/goalkeeper/i,0],[/wing.?back/i,2.5],[/sweeper/i,1.5],[/defender|back/i,1],[/defensive mid/i,2],[/attacking mid/i,4],[/midfielder/i,3],[/rear|second/i,5],[/center (left|right) forward/i,5.5],[/forward|striker/i,6]];
const prof=p=>(PROF.find(([r])=>r.test(p))||[0,3])[1],lato=p=>{const c=/center (left|right)/i.test(p)?1:2;return/left/i.test(p)?-c:/right/i.test(p)?c:0};
/** Range les titulaires par lignes, selon le schéma annoncé (4-3-3…) ; s'il ne tombe pas juste, selon leurs postes. */
function linee(c){const j=c.j.map(x=>({...x,p:prof(x.pos),l:lato(x.pos)})).sort((a,b)=>a.p-b.p),por=j.filter(x=>x.p===0),mov=j.filter(x=>x.p>0),n=c.f.split('-').map(Number);let r=[];
 if(n.every(Boolean)&&n.reduce((a,b)=>a+b,0)===mov.length){let k=0;r=n.map(x=>mov.slice(k,k+=x))}else for(const x of mov)(r.at(-1)&&Math.floor(r.at(-1)[0].p)===Math.floor(x.p)?r.at(-1):r[r.push([])-1]).push(x);
 return[por,...r].map(x=>x.sort((a,b)=>a.l-b.l))}
const chiaro=h=>{const n=parseInt(h.slice(1).replace(/^(.)(.)(.)$/,'$1$1$2$2$3$3'),16);return(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11>150};
const cognome=n=>n.replace(/^\p{Lu}\.\s*/u,'');
function campo(compo,m){if(compo.length<2||compo.some(c=>c.j.length<7||!c.j.some(j=>prof(j.pos)===0)))return'';
 const gio=(j,c)=>{const por=j.p===0,[a,b]=por?['#39415a','#9aa7c0']:couleurs(m[c.q]);let su='';for(let x=j;x.per;x=x.per)su+=`<small><span class="entra">▲</span>${esc(x.esce)} ${esc(cognome(x.per.nom))}${x.per.gol?' '+'⚽'.repeat(x.per.gol):''}${x.per.r?' <i class="carta rossa"></i>':x.per.g?' <i class="carta"></i>':''}</small>`;
  return`<div class="gio"><span class="num" style="background:${a};border-color:${b};color:${chiaro(a)?'#05070d':'#fff'}">${esc(j.n)}${j.g||j.r?`<i class="carta${j.r?' rossa':''}"></i>`:''}${j.gol?`<em>${j.gol>1?j.gol:''}⚽</em>`:''}</span><b${j.esce!=null?' class="uscito"':''}>${esc(cognome(j.nom))}</b>${su}</div>`};
 // En haut l'équipe à domicile, qui descend : sa gauche est à droite de l'écran.
 const meta=(c,su)=>{let r=linee(c);if(su)r=r.map(x=>[...x].reverse());else r=[...r].reverse();return`<div class="meta">${r.map(x=>`<div class="linea">${x.map(j=>gio(j,c)).join('')}</div>`).join('')}</div>`},nome=c=>`<p class="squadra"><b>${esc(c.n)}</b> <span class="or">${esc(c.f)}</span></p>`;
 return nome(compo[0])+`<div class="campo">${meta(compo[0],1)}${meta(compo[1],0)}</div>`+nome(compo[1])}

const lus={};
async function lireArticle(a){if(lus[a.u]&&Date.now()-lus[a.u].t<3e5){E.art={...a,c:lus[a.u].c};return rendre()}E.art={...a,att:1};rendre();let c,manque=0;try{({c,manque}=await lireTout(a,(c,lues,tot)=>{if(E.art?.u===a.u){E.art={...a,c,att:1,lues,tot};rendre()}}))}catch(e){}if(c&&!c.length)c=undefined;const poids=l=>(l||[]).reduce((n,x)=>n+(x[0]==='i'?0:x[1].length),0);if(a.c&&poids(c)<poids(a.c)*.6)c=a.c;if(c&&!manque)lus[a.u]={t:Date.now(),c};if(E.art?.u===a.u){E.art={...a,c,manque};rendre()}}
async function chargerResume(){const m=M().find(x=>x.id===E.detail);if(!m||m.etat==='pre')return;try{const d=await json(ESPN+m.lg+'/summary?event='+m.id);
 const T={'yellow-card':'Ammonizione','red-card':'Espulsione',substitution:'Cambio'},genre=k=>/^goal|penalty---scored/.test(k)?'Gol':/^own-goal/.test(k)?'Autogol':/penalty.*(missed|saved)/.test(k)?'Rigore sbagliato':T[k];
 const nom=k=>k.participants?.map(p=>p.athlete?.displayName).filter(Boolean)||[];
 const faits=(d.keyEvents||[]).filter(k=>genre(k.type?.type||'')).map(k=>{const g=genre(k.type.type),n=nom(k);return{m:k.clock?.displayValue||'',t:g+(n.length?': '+(g==='Cambio'&&n[1]?n[0]+' per '+n[1]:n[0]+(g==='Gol'&&n[1]?' (assist di '+n[1]+')':'')):''),e:court(k.team?.displayName)}}).reverse();
 const bt=q=>Object.fromEntries((d.boxscore?.teams?.find(t=>t.homeAway===q||t.team?.id===m[q==='home'?'h':'a'].id)?.statistics||[]).map(s=>[s.name,s.displayValue])),A=bt('home'),B=bt('away');
 const stats=[['possessionPct','Possesso palla (%)'],['totalShots','Tiri'],['shotsOnTarget','Tiri in porta'],['wonCorners','Calci d\'angolo'],['foulsCommitted','Falli'],['offsides','Fuorigioco'],['saves','Parate']].filter(([k])=>A[k]!=null&&B[k]!=null).map(([k,n])=>[n,A[k],B[k]]);
 const compo=['h','a'].map(q=>[q,(d.rosters||[]).find(r=>r.team?.id===m[q].id)]).filter(([,r])=>r?.roster?.length).map(([q,r])=>{const L=r.roster,ev=(d.keyEvents||[]).map(k=>[k.type?.type||'',k.participants?.map(p=>p.athlete?.id)||[],k.clock?.displayValue||'']),nm=j=>j.athlete?.shortName||j.athlete?.displayName||'',vus=new Set();
  const fiche=j=>{const id=j.athlete?.id,gol=ev.filter(([t,p])=>p[0]===id&&genre(t)==='Gol').length,cb=ev.find(([t,p])=>t==='substitution'&&p[1]===id),sort=j.subbedOut||!!cb;vus.add(j);
   const x=sort&&(cb?L.find(y=>y.athlete?.id===cb[1][0]):L.find(y=>y.subbedIn&&y.athlete?.displayName===j.subbedOutFor?.athlete?.displayName));
   return{n:j.jersey||'',nom:nm(j),pos:j.position?.displayName||'',gol,aut:ev.some(([t,p])=>p[0]===id&&genre(t)==='Autogol'),g:j.plays?.some(p=>p.yellowCard),r:j.plays?.some(p=>p.redCard),esce:sort?cb?.[2]||j.plays?.filter(p=>p.substitution).at(-1)?.clock?.displayValue||'':null,per:x&&!vus.has(x)?fiche(x):null}};
  const titolari=L.filter(j=>j.starter).map(fiche),altri=L.filter(j=>!j.starter&&j.subbedIn&&!vus.has(j)).map(fiche);
  return{q,n:court(r.team.displayName),f:r.formation||'',j:titolari,altri,panca:L.filter(j=>!j.starter&&!vus.has(j)).map(nm)}});
 E.resume={id:m.id,faits,stats,compo}}catch(e){if(E.resume?.id!==m.id)E.resume={id:m.id,err:1}}if(E.detail===m.id)rendre()}

const bandeau=()=>E.maj?`<div class="info maj"><span>${MAJ[E.etatMaj]||`È disponibile la versione ${E.maj} dell'app.`}</span>${/scarico|installo/.test(E.etatMaj)?'':`<button data-maj>${E.etatMaj==='permesso'?'Continua':E.etatMaj==='errore'?'Riprova':'Aggiorna'}</button>`}</div>`:'';
function rendre(){const v=E.art?'article':E.detail?'detail':E.vue,html=(E.art||E.detail?'':bandeau())+V[v]();if(rendre.dernier?.replace(/mg\d+/g,'')!==html.replace(/mg\d+/g,'')){const px=[...document.querySelectorAll('.puces')].map(x=>[x.innerHTML.length,x.scrollLeft]);$('#vue').innerHTML=rendre.dernier=html;document.querySelectorAll('.puces').forEach((x,i)=>{const p=px.find((y,j)=>y[0]===x.innerHTML.length)||px[i];if(p)x.scrollLeft=p[1]})}
 $('#cerca').hidden=v!=='news';$('#arc').setAttribute('aria-pressed',E.arc);
 $('#onglets').innerHTML=ONGLETS.map(([k,n,d])=>`<button data-aller="${k}"${k===E.vue?' aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}</button>`).join('');
 const t=D.matchs?.t;$('#etat').textContent=charge?'Aggiornamento…':erreurs.size&&t?'Offline o fonte non raggiungibile. Dati: '+ilya(t):t?'Aggiornato '+ilya(t):''}

// --- rythme : direct 30 s, classements 5 min les soirs de match, le reste plus rarement ---
const erreurs=new Set(),dernier={};let charge=0,occupe={};
const min=6e4,TACHES={matchs:[chargerMatchs,20,20],sa:[()=>chargerTable('sa','ita.1'),30,5],europe:[chargerEurope,60,5],stats:[chargerStats,120,10],coppa:[chargerCoppa,360,60],guide:[chargerGuide,60,30],news:[chargerNews,10,10],videos:[chargerVideos,30,15],rosa:[chargerRosa,180,60]};
async function tache(k){if(occupe[k])return;const avant=europe().join();occupe[k]=1;charge++;dernier[k]=Date.now();rendre();try{await TACHES[k][0]();erreurs.delete(k);}catch(e){erreurs.add(k)}occupe[k]=0;charge--;
 // Le club a changé de coupe d'Europe : classement et buteurs suivent tout de suite.
 if((k==='matchs'&&europe().join()!==(D.europe?.v||[]).join())||(k==='europe'&&europe().join()!==avant)){tache('europe');tache('stats')}
 $('#rafraichir').classList.toggle('charge',charge>0);rendre()}
function actualiser(force){if(document.hidden)return;const vif=!!enCours();for(const k in TACHES){const d=TACHES[k][vif?2:1]*min;if(force||(age(k)>d&&Date.now()-(dernier[k]||0)>Math.min(d,2*min)))tache(k)}$('#rafraichir').classList.toggle('charge',charge>0)}
let direct=0,film=0;
async function battement(){if(document.hidden)return;const m=enCours();if(m&&Date.now()-direct>28e3){direct=Date.now();try{await chargerDirect(m);const n=M().find(x=>x.id===m.id);if(n?.etat==='post')for(const k of['sa','europe','stats','coppa'])tache(k)}catch(e){}}
 const x=E.detail&&M().find(y=>y.id===E.detail);if(x?.etat==='in'&&Date.now()-film>58e3){film=Date.now();chargerResume()}rendre()}
setInterval(battement,1e4);setInterval(()=>actualiser(),min);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){direct=0;actualiser();battement();nouvelleVersion()}});

function aller(v){E.vue=v;E.detail=E.art=null;E.nb=40;rendre();scrollTo(0,0)}
window.retour=()=>{if(E.art){E.art=null;rendre();scrollTo(0,E.ya||0);return true}if(E.detail){E.detail=null;rendre();scrollTo(0,E.y||0);return true}if(E.vue==='news'&&(E.q||E.arc)){E.q=$('#q').value='';E.arc=false;E.nb=40;rendre();return true}if(E.vue!=='accueil'){aller('accueil');return true}return false};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('maj'in d)window.Pont.mettreAJour(NOM_DEPOT,CLUB.apk);else if(d.aller)aller(d.aller);else if(d.video)window.Pont.video(d.video);else if(d.page)window.Pont.ouvrir(d.page);else if(d.art){const a=tous().find(x=>x.u===d.art);if(a){E.ya=scrollY;E.art=a;rendre();scrollTo(0,0);if(!a.c||a.c.length<4)lireArticle(a)}}else if(d.match){if(E.detail===d.match)return;E.y=scrollY;E.detail=d.match;film=Date.now();rendre();scrollTo(0,0);chargerResume()}else if('retour'in d)retour();
 else if(d.ordine){E.ordine=d.ordine;rendre()}else if(d.gio){E.gio=E.gio===d.gio?'':d.gio;rendre()}else if(d.comp!==undefined){E.comp=d.comp;rendre()}else if(d.mois!==undefined){if(d.mois){E.mois=d.mois;rendre()}}else if(d.tv){E.tv=d.tv;rendre()}else if(d.table){E.table=d.table;rendre()}else if(b.id==='arc'){E.arc=!E.arc;E.am=E.as=E.ag='';E.nb=40;if(E.arc)ouvrirArchive();else rendre()}else if(d.am!==undefined){E.nb=40;choisirMois(d.am)}else if(d.as!==undefined){E.as=E.as===d.as?'':d.as;E.ag='';E.nb=40;rendre()}else if(d.ag!==undefined){E.ag=E.ag===d.ag?'':d.ag;E.nb=40;rendre()}else if(d.site!==undefined){E.site=d.site;E.nb=40;rendre()}else if('plus'in d){E.nb+=40;rendre()}
 else if(b.id==='rafraichir'){direct=0;actualiser(true);battement();if(E.detail)chargerResume()}});
let att=0;$('#q').addEventListener('input',e=>{clearTimeout(att);att=setTimeout(()=>{E.q=e.target.value.trim();E.nb=40;rendre();if(E.q.length>1&&E.site!=='+')chercherPartout()},250)});$('#cerca').addEventListener('submit',e=>{e.preventDefault();$('#q').blur()});
document.addEventListener('change',e=>{if(e.target.id==='pays'){E.pays=e.target.value;noter('pays',E.pays);rendre()}});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.remove()},true);
let derniereVersion=0;
/** Cherche une nouvelle version, au plus une fois toutes les 2 minutes. */
async function nouvelleVersion(){if(Date.now()-derniereVersion<12e4)return;derniereVersion=Date.now();try{const v=window.Pont.version(),n=+(await json('https://github.com/'+NOM_DEPOT+'/releases/latest/download/version.json')).version;if(v&&n>v){E.maj=n;rendre()}}catch(e){}}
$('#club').textContent=CLUB.nom;
rendre();actualiser();battement();nouvelleVersion();setInterval(nouvelleVersion,18e5);
