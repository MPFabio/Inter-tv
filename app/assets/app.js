'use strict';
const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ONGLETS=[['accueil','Home','M4 11l8-7 8 7v9h-5v-6H9v6H4z'],['news','Notizie','M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7'],['tv','TV','M3 6h18v12H3zM8 21h8'],['matchs','Partite','M4 6h16v14H4zM4 10h16M8 3v4M16 3v4'],['classements','Classifiche','M5 20V11M12 20V4M19 20v-6'],['rosa','Rosa','M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.4c2.200.8 3.5 2.800 3.5 5.600']];
const reg=(k,d)=>{try{return localStorage.getItem(k)||d}catch(e){return d}},noter=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const E={vue:'accueil',pays:reg('pays','France'),comp:'',mois:null,table:'sa',turno:'',lega:'',site:'',q:'',arc:false,am:'',as:'',ag:'',tv:null,detail:null,resume:null,art:null,nb:40,ordine:'r',gio:'',avvisi:false,av:null,apri:'',maj:null,etatMaj:''};
if(!PAYS.includes(E.pays))E.pays='France';
const f=(d,o)=>new Intl.DateTimeFormat('it-IT',o).format(new Date(d));
const heure=d=>f(d,{hour:'2-digit',minute:'2-digit'}),cle=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')},maj1=s=>s[0].toUpperCase()+s.slice(1);
const M=()=>D.matchs?.v||[],reporte=m=>/POSTPONED|CANCEL/.test(m.st);
const quand=m=>maj1(f(m.date,{weekday:'long',day:'numeric',month:'long'}))+(reporte(m)?', rinviata':m.sur?' alle '+heure(m.date):', orario da confermare');
const ilya=t=>{const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?'adesso':m<60?m+' min fa':m<1440?Math.floor(m/60)+(m<120?' ora fa':' ore fa'):f(t,{day:'numeric',month:'short'})};
function dans(d){let s=Date.parse(d)-Date.now();if(s<=0)return'Sta per iniziare';const j=Math.floor(s/864e5),g=Math.round((new Date(d).setHours(0,0,0,0)-new Date().setHours(0,0,0,0))/864e5),h=Math.floor(s/36e5)%24,m=Math.floor(s/6e4)%60;return'Tra '+(j>1?g+' giorni':j?'1 giorno'+(h?' e '+h+' h':''):h?h+' h '+m+' min':Math.max(1,m)+' min')}
const score=m=>m.h.s+' - '+m.a.s,tab=m=>m.h.p!=null&&m.a.p!=null?`${m.h.p} - ${m.a.p} d.c.r.`:'';
function resultat(m){if(m.etat!=='post'||reporte(m)||(m.h.id!==CLUB.id&&m.a.id!==CLUB.id))return'';const nous=m.h.id===CLUB.id?m.h:m.a,eux=nous===m.h?m.a:m.h,d=(+nous.s-+eux.s)||((+nous.p||0)-(+eux.p||0));return d>0?'V':d<0?'P':'N'}
function phase(m){return m.st==='STATUS_HALFTIME'?'Intervallo':m.st==='STATUS_SHOOTOUT'?'Rigori':m.min}
let nm=0;
function couleurs(t){return MAILLOTS[t.n]||(/^[0-9a-f]{6}$/i.test(t.c||'')?['#'+t.c,'#fff','u']:['#56617a','#fff','u'])}
/** Couleur en trois nombres, écart entre deux couleurs tel que l'œil le perçoit. */
const rvb=h=>{const n=parseInt(h.slice(1).replace(/^(.)(.)(.)$/,'$1$1$2$2$3$3'),16);return[n>>16,n>>8&255,n&255]};
const ecart=(x,y)=>{const[a,b,c]=rvb(x),[d,e,f]=rvb(y),m=(a+d)/2;return Math.sqrt((2+m/256)*(a-d)**2+4*(b-e)**2+(2+(255-m)/256)*(c-f)**2)};
const chiaro=h=>{const[a,b,c]=rvb(h);return a*.3+b*.59+c*.11>150};
/** Maillots d'un match : si les deux se ressemblent, l'équipe à l'extérieur met le second, blanc (ou sombre contre une équipe en blanc). */
function divise(m){const h=couleurs(m.h),a=couleurs(m.a);if(ecart(h[0],a[0])>=160)return{h,a};const blanc=ecart(h[0],'#ffffff')>=160;return{h,a:blanc?['#fff',ecart(a[0],'#ffffff')<160?a[1]:a[0],'u']:['#1b2130',ecart(a[1],'#1b2130')<160?'#fff':a[1],'u'],cambio:1}}
/** Petit maillot aux couleurs du club. */
function maglia(t,cl,div){if(cl==='g')return Tavola.maglia(div||couleurs(t));const[a,b,k]=div||couleurs(t),i='mg'+(++nm%5000),F='M16 4 6 9 1.5 19.5 9.5 23.5 11 20.500 11 44H37V20.500L38.500 23.5 46.5 19.500 42 9 32 4Q24 11 16 4Z';
 const mo=k==='r'?[14.7,22.1,29.5].map(x=>`<path fill="${b}" d="M${x} 0h3.700v48h-3.700z"/>`).join('')+`<path fill="${b}" d="M0 0h11v48H0zM37 0h11v48H37z"/>`:k==='m'?`<path fill="${b}" d="M24 0h24v48H24z"/>`:k==='c'?[14,25,36].map(y=>`<path fill="${b}" d="M0 ${y}h48v5.500H0z"/>`).join(''):`<path fill="none" stroke="${b}" stroke-width="3.5" d="M16 4Q24 11 32 4M1.500 19.500 9.500 23.5M46.5 19.500 38.500 23.5M11 43H37"/>`;
 return`<svg class="maglia ${cl}" viewBox="0 0 48 48" aria-hidden="true"><clipPath id="${i}"><path d="${F}"/></clipPath><g clip-path="url(#${i})"><path fill="${a}" d="M0 0h48v48H0z"/>${mo}</g><path stroke="rgba(255,255,255,.45)" stroke-width="1.200" d="${F}"/></svg>`}
/** Buteurs regroupés par joueur (« Isaksen 29', 56' »), puis expulsés. */
function fatti(m,q,gol){const t=new Map();for(const x of m.faits||[])if(x.eq===m[q].id&&!x.y&&!!x.g===gol){const k=x.j||'';t.set(k,[...(t.get(k)||[]),esc(x.m)+(x.p?' (rig.)':x.csc?' (aut.)':'')])}return[...t].map(([n,l])=>`<div><b>${esc(cognome(n))}</b> ${l.join(', ')}</div>`).join('')}
const riga=(m,gol,icona)=>{const h=fatti(m,'h',gol),a=fatti(m,'a',gol);return h||a?`<div>${h}</div><div class="ico">${icona}</div><div>${a}</div>`:''};
function tele(m,p){const c=chaines(m,p);return c.sur.length?`<span class="or">${esc(c.sur.join(', '))}</span><span class="tampon sur">Confermato</span>`:c.hab?`<span>${esc(c.hab)}</span><span class="tampon hab">Abituale</span>`:`<span class="dim">${Date.parse(m.date)-Date.now()<864e5?'Non trovato':'Non ancora annunciato'}</span>`}
const nomeG=t=>`<b${t.id===CLUB.id?' class="mio"':''}>${esc(t.n)}</b>`;
/** Couleurs de fond d'une équipe : celles du club, même quand elle joue avec le second maillot. */
const identita=t=>(IDENTITA[t.n]||couleurs(t)).join(',');
/** L'affiche d'un match : deux couleurs, deux maillots, l'heure ou le score en grand, puis le jour, le stade et les buteurs. */
function affiche(m){const prima=m.etat==='pre'||reporte(m),d=divise(m),ora=prima?(m.sur&&!reporte(m)?heure(m.date):'VS'):`${esc(m.h.s)}–${esc(m.a.s)}`,luogo=[COMP_IT[m.lg],m.lieu].filter(Boolean).map(esc),gol=['h','a'].map(q=>fatti(m,q,true)+fatti(m,q,false).replace(/<div>/g,'<div><i class="carta rossa"></i> '));
 return`<button class="affiche" data-match="${m.id}" aria-label="${esc(m.h.n)} contro ${esc(m.a.n)}, ${prima?esc(quand(m)):esc(score(m))}"><span class="quadro"><canvas data-scontro="${esc(identita(m.h)+'|'+identita(m.a))}" aria-hidden="true"></canvas><span class="maglie">${maglia(m.h,'g',d.h)}${maglia(m.a,'g',d.a)}</span><span class="ora${ora.length>5?' lunga':''}">${ora}</span></span>
 <span class="nomi">${nomeG(m.h)}${nomeG(m.a)}${prima?`<span>${esc(maj1(f(m.date,{weekday:'long',day:'numeric',month:'long'})))}<br>${reporte(m)?'Rinviata':m.sur?dans(m.date).replace(/^T/,'t'):'Orario da confermare'}</span><span>${luogo.join('<br>')}</span>`:`<span>${gol[0]}</span><span>${gol[1]}</span>`}</span>
 ${prima?'':`<span class="sotto">${tab(m)?`<b>${esc(tab(m))}</b><br>`:''}${m.etat==='in'?'':'Finita, '+esc((f(m.date,{weekday:'long',day:'numeric',month:'long'})))+'<br>'}${luogo.join(', ')}</span>`}</button>`}
const batte=(t,o)=>+t.s>+o.s||(+t.s===+o.s&&+t.p>+o.p);
// --- tabellone della Coppa Italia : les adversaires possibles, déduits de l'ordre des têtes de série (coppa.py) ---
const IGNOTA=t=>t.n==='Da definire',insieme=l=>l.length>1?l.slice(0,-1).join(', ')+' o '+l.at(-1):l[0];
function tabellone(m){const T=D.teste?.v.T,l=(D.coppa?.v||[]).filter(x=>saison(x.date)===saison(m.date)&&saison(m.date)===D.teste?.v.S),di=s=>l.filter(x=>x.tour===s);if(T?.length!==8)return null;
 const ottavo=i=>di('round-of-16').find(x=>[x.h.id,x.a.id].includes(T[i])),vince=x=>x?.etat==='post'?batte(x.h,x.a)?x.h:batte(x.a,x.h)?x.a:null:null;
 // Les équipes encore possibles à une place du tableau : une seule si le huitième est joué.
 const posto=i=>{const x=ottavo(i);if(!x)return[];const v=vince(x);return v?[v]:[x.h,x.a]},quarto=i=>{const s=[...posto(i),...posto(7-i)],q=di('quarterfinals').find(x=>s.some(t=>t.id===x.h.id||t.id===x.a.id)),v=vince(q);return v?[v]:s};
 return{posto,quarto,dove:id=>[0,1,2,3,4,5,6,7].find(i=>posto(i).some(t=>t.id===id))}}
/** Nom d'une équipe dans une liste ; si elle n'est pas encore connue, « Milan o Monza ». */
function nomeSq(m,t){if(!IGNOTA(t)||m.lg!=='ita.coppa_italia'||m.tour!=='quarterfinals')return t.n;const o=t===m.h?m.a:m.h,b=tabellone(m),i=IGNOTA(o)?null:b?.dove(o.id),l=i==null?[]:b.posto(7-i);return l.length?insieme(l.map(x=>x.n)):t.n}
/** Sous les demi-finales pas encore connues : qui peut rencontrer qui. */
function incroci(l){const m=l.find(x=>IGNOTA(x.h)||IGNOTA(x.a)),b=m&&tabellone(m);if(!b)return'';const r=[[0,3],[1,2]].map(c=>c.map(i=>b.quarto(i)));if(r.flat().some(x=>!x.length))return'';
 return'<h3>Possibili incroci</h3>'+r.map(([x,y])=>`<div class="incrocio"><span>${esc(insieme(x.map(t=>t.n)))}</span><i>contro</i><span>${esc(insieme(y.map(t=>t.n)))}</span></div>`).join('')}
const ligne=m=>{const dv=divise(m),x=m.etat!=='pre'&&!reporte(m),eq=(t,o)=>`<span class="${!x||m.etat!=='post'?'':batte(o,t)?'perd':batte(t,o)?'vin':''}"><span>${maglia(t,'p',t===m.h?dv.h:dv.a)}${esc(nomeSq(m,t))}</span>${x?`<b>${esc(t.s)}</b>`:''}</span>`;
 return`<button class="ligne" data-match="${m.id}"><span class="j">${esc(f(m.date,{day:'numeric',month:'short'}))}<br>${m.etat==='pre'?(m.sur?heure(m.date):'da conf.'):m.etat==='in'?`<span class="live">${esc(phase(m))}</span>`:''}</span><span class="m">${eq(m.h,m.a)}${eq(m.a,m.h)}<small class="dim">${esc(COMP_IT[m.lg])}${tab(m)?', '+esc(tab(m)):''}${reporte(m)?', rinviata':''}${haVideo(m)?' <span class="or">▶ Video</span>':''}</small></span></button>`};
/** En Coupe : seuls les matchs du club s'ouvrent, les autres n'ont pas de fiche. */
const ligneCoppa=m=>{const h=ligne(m).replace(/<small class="dim">Coppa Italia(?:, )?/,'<small class="dim">');return M().some(x=>x.id===m.id)?h.replace('class="ligne"','class="ligne nous"'):h.replace('<button class="ligne" data-match="'+m.id+'"','<div class="ligne"').replace(/<\/button>$/,'</div>')};
const choix=(l,actif,att)=>`<div class="puces">${l.map(([k,n])=>`<button class="puce" data-${att}="${esc(k)}" aria-pressed="${k===actif}">${esc(n)}</button>`).join('')}</div>`;
const lien=(a,cl,corps)=>`<button class="${cl}" data-art="${esc(a.u)}">${corps}</button>`,image=a=>a.i?`<img src="${esc(a.i)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'';
const toccaVideo=v=>v.y?`data-page="https://www.youtube.com/watch?v=${esc(v.id)}"`:`data-video="${esc(v.id)}"`,partitaDi=v=>v.a&&M().find(m=>videosDe(m,1).some(x=>x.id===v.id));
const video=(v,m)=>`<button class="art" ${toccaVideo(v)}><span class="mini"><img src="https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg" alt="" loading="lazy"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></span><div><b>${m?genreVideo(v):v.a&&partitaDi(v)?esc((z=>`Highlights, ${z.h.n} – ${z.a.n}`)(partitaDi(v))):esc(v.t.replace(/[\p{Extended_Pictographic}\uFE0F]/gu,'').replace(/\s+/g,' ').trim())}</b><span class="dim petit">${m?`Canale ufficiale ${esc(v.s)}${v.y?', su YouTube':''}`:`${esc(v.s)}, ${ilya(Date.parse(v.d))}`}</span></div></button>`;
const jourDe=d=>{const j=Math.round((new Date().setHours(0,0,0,0)-new Date(d).setHours(0,0,0,0))/864e5);return j<=0?'Oggi':j===1?'Ieri':maj1(f(d,{weekday:'long',day:'numeric',month:'long'}))};
const signature=a=>`<span class="dim petit">${esc(a.s)}, ${ilya(a.d)}</span>`;
const senza=()=>`<span class="senza"><img src="medaglia.webp" alt=""></span>`;
/** Image absente ou refusée par le site : la médaille du club prend sa place. */
document.addEventListener('error',e=>{if(e.target.matches?.('.art>img'))e.target.outerHTML=senza()},true);
const article=a=>lien(a,'art',(image(a.i?a:{i:prestito(a)})||senza())+`<div><b lang="it">${esc(a.t)}</b>${signature(a)}</div>`)+(a.plus?.length?`<div class="aussi">Anche su ${a.plus.map(p=>lien(p,'',esc(p.s))).join(', ')}</div>`:'');
const vide=(k,t)=>`<p class="dim">${D[k]?t:erreurs.has(k)&&!occupe[k]?'La fonte non risponde. Riprovo tra pochi secondi…':navigator.onLine===false?'Nessuna connessione. Riprova quando sei online.':'Caricamento…'}</p>`;

const minuit=d=>new Date(d).setHours(0,0,0,0),lundi=d=>{const x=new Date(minuit(d));x.setDate(x.getDate()-(x.getDay()+6)%7);return x.getTime()},finMois=m=>{const[a,b]=m.split('-').map(Number);return new Date(a,b,0,12).getTime()};
const periode=(a,b)=>(minuit(a)===minuit(b)?'':f(a,{day:'numeric'})+'–')+f(b,{day:'numeric',month:'short'});
let vus_=null,enRecherche=0;
/** Articles à montrer selon le site, la période de l'archive et la recherche. */
function articlesVus(){const base=tous(),k=[base.length,D.news?.t,E.site,E.arc&&E.am,E.arc&&E.as,E.arc&&E.ag,E.q].join('|');if(vus_?.k===k)return vus_.l;
 let l=E.arc||E.q?base:D.news?.v||[];if(E.site)l=l.filter(a=>temaDi(a,E.site));if(E.arc&&E.am)l=l.filter(a=>cle(a.d)===E.am&&(!E.as||lundi(a.d)===+E.as)&&(!E.ag||minuit(a.d)===+E.ag));if(E.q)l=chercher(l,E.q,a=>a.t+' '+a.s);
 l=regrouper(l);vus_={k,l};return l}
async function choisirMois(m){E.am=m;E.as=E.ag='';rendre();await chargerMois(m);rendre()}
async function ouvrirArchive(){rendre();const l=await listeMois();if(E.arc&&!E.am&&l.length)await choisirMois(l[0]);rendre()}
/** La recherche commence dans la semaine, puis s'étend mois par mois à toute l'archive. */
async function chercherPartout(){if(enRecherche||E.arc&&E.am)return;enRecherche=1;for(const m of await listeMois()){if(!E.q)break;if(!ARCH.l[m]){await chargerMois(m);rendre()}}enRecherche=0;rendre()}

// --- effectif ---
const RUOLI=[['G','Portieri'],['D','Difensori'],['M','Centrocampisti'],['F','Attaccanti']],POSTI={'Goalkeeper':'Portiere','Centre-Back':'Difensore centrale','Left-Back':'Terzino sinistro','Right-Back':'Terzino destro','Defensive Midfield':'Mediano','Central Midfield':'Centrocampista','Attacking Midfield':'Trequartista','Left Midfield':'Esterno sinistro','Right Midfield':'Esterno destro','Left Winger':'Ala sinistra','Right Winger':'Ala destra','Second Striker':'Seconda punta','Centre-Forward':'Centravanti'},PIEDI={right:'destro',left:'sinistro',both:'ambidestro'};
const euro=v=>v>=1e6?(v/1e6).toLocaleString('it-IT',{maximumFractionDigits:1})+' mln €':Math.round(v/1e3)+' mila €',anni=n=>{if(!n)return null;const o=new Date(),d=new Date(n);let a=o.getFullYear()-d.getFullYear();if(o.getMonth()<d.getMonth()||(o.getMonth()===d.getMonth()&&o.getDate()<d.getDate()))a--;return a},somma=(g,k)=>Object.values(g.s).reduce((n,s)=>n+(s[k]||0),0),uno=(n,a,b)=>n+' '+(n===1?a:b),giorno=d=>new Date(d+'T12:00Z').toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'});
const CLUB_IT={'Inter Milan':'Inter','AC Milan':'Milan',Lyon:'Lione',Toulouse:'Tolosa',Sevilla:'Siviglia','RB Leipzig':'Lipsia',Nice:'Nizza',Marseille:'Marsiglia',Barcelona:'Barcellona','Bayern Munich':'Bayern Monaco','VfB Stuttgart':'Stoccarda',Stuttgart:'Stoccarda','Real Betis':'Betis','Club Brugge':'Bruges',Copenhagen:'Copenaghen',Basel:'Basilea',Lille:'Lilla'},clubIt=n=>CLUB_IT[n]||n;
/** Variation depuis la révision précédente, seulement si le joueur a la valeur la plus récente de l'effectif. */
let ultV={};const ultimaV=()=>{const t=D.rosa?.t;if(ultV.t!==t)ultV={t,m:[...(D.rosa?.v.g||[]),...(D.rosa?.v.p||[])].map(g=>g.vd||'').sort().at(-1)||''};return ultV.m};
const variazione=g=>{const l=(g.vs||[]).filter(x=>x[0]<g.vd);return g.v&&l.length&&g.vd===ultimaV()?g.v-l.at(-1)[1]:null};
const freccia=g=>{const d=variazione(g);return d?`<small class="${d>0?'su':'giu'}">${d>0?'▲':'▼'} ${euro(Math.abs(d)).replace(' €','')}</small>`:''};
/** Courbe des valeurs successives, à l'échelle du temps. */
function curva(g){const l=g.vs||[];if(l.length<2)return'';const t=l.map(x=>Date.parse(x[0]+'-15')),v=l.map(x=>x[1]),W=300,H=64,mx=Math.max(...v),x=i=>8+(t[i]-t[0])/(t.at(-1)-t[0]||1)*(W-16),y=i=>H-8-v[i]/mx*(H-20),pt=l.map((_,i)=>x(i).toFixed(1)+' '+y(i).toFixed(1)),k=v.indexOf(mx);
 return`<figure class="curva"><figcaption>Andamento del valore</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Da ${euro(v[0])} a ${euro(v.at(-1))}"><path class="area" d="M${x(0).toFixed(1)} ${H} L${pt.join(' L')} L${x(l.length-1).toFixed(1)} ${H}Z"/><path d="M${pt.join(' L')}"/>${[...new Set([k,l.length-1])].map(i=>`<circle cx="${x(i).toFixed(1)}" cy="${y(i).toFixed(1)}" r="3.5"/>`).join('')}</svg><div><span>${meseAnno(l[0][0])}<b>${euro(v[0])}</b></span>${k>0&&k<l.length-1?`<span>${meseAnno(l[k][0])}<b>${euro(mx)}</b></span>`:''}<span>${meseAnno(l.at(-1)[0])}<b>${euro(v.at(-1))}</b></span></div></figure>`}
// --- suspensions ---
/** Suspendus et joueurs à un jaune pour ce match, s'il est le prochain de sa compétition et si les cartons du précédent sont déjà connus. */
function disciplina(m){const d=D.rosa?.v.disc?.[m.lg];if(!d||m.etat!=='pre'||reporte(m)||M().find(x=>x.lg===m.lg&&x.etat==='pre'&&!reporte(x)&&Date.parse(x.date)>Date.now()-36e5)!==m)return null;
 if(M().some(x=>x.lg===m.lg&&(x.etat==='in'||x.etat==='post'&&!reporte(x)&&x.date>d.dopo)))return{attesa:1};const g=i=>D.rosa.v.g.find(x=>x.id===i);return{sq:d.sq.map(([i,t])=>[g(i),t]).filter(x=>x[0]),dif:d.dif.map(g).filter(Boolean)}}
const provv=g=>Object.entries(D.rosa?.v.disc||{}).flatMap(([c,d])=>{const m=M().find(x=>x.lg===c&&x.etat==='pre'&&!reporte(x)),k=m&&disciplina(m);return!k||k.attesa?[]:k.sq.some(x=>x[0]===g)?[`<span class="petit squal">Squalificato, ${esc(COMP_IT[c])}</span>`]:k.dif.includes(g)?[`<span class="petit diff">Diffidato, ${esc(COMP_IT[c])}</span>`]:[]}).join('');
const nomi=l=>l.map(g=>esc(g.nome)).join(', ');
function assenti(m,breve){const d=disciplina(m);if(!d)return'';if(d.attesa)return breve?'':'<h2>Squalificati e diffidati</h2><p class="dim">In aggiornamento: i cartellini dell\'ultima partita non sono ancora stati conteggiati.</p>';
 if(breve)return d.sq.length||d.dif.length?`<p class="petit assenti">${d.sq.length?`<span class="squal">Squalificati:</span> ${nomi(d.sq.map(x=>x[0]))}. `:''}${d.dif.length?`<span class="diff">Diffidati:</span> ${nomi(d.dif)}.`:''}</p>`:'';
 return`<h2>Squalificati e diffidati</h2>`+(d.sq.length||d.dif.length?d.sq.map(([g,t])=>`<div class="tv"><span>${esc(g.nome)}</span><span class="squal">Squalificato (${t==='e'?'espulsione':'somma di ammonizioni'})</span></div>`).join('')+d.dif.map(g=>`<div class="tv"><span>${esc(g.nome)}</span><span class="diff">Diffidato</span></div>`).join(''):`<p>Nessuno squalificato né diffidato nel${CLUB.nom==='Inter'||CLUB.nom==='Lazio'?'la '+CLUB.nom:' '+CLUB.nom}.</p>`)
  +`<p class="dim petit">Calcolato dai cartellini in ${esc(COMP_IT[m.lg])}. Un diffidato salta la partita successiva se viene ammonito. Dopo un'espulsione il giudice sportivo può dare più giornate.</p>`}
// --- pagelle : nos notes sur dix, calculées par voti.py ---
const TUTTO='Tutto '+CLUB.nom,uno1=x=>x.toLocaleString('it-IT',{minimumFractionDigits:1,maximumFractionDigits:1}),mediaVoto=g=>D.voti?.v.G[g.id]?.v;
const voto=v=>v==null?'<span class="voto sv">s.v.</span>':`<span class="voto${v>=7.5?' oro':v<5.5?' giu':''}">${uno1(v)}</span>`;
const pagella=id=>D.voti?.v.P.find(p=>p.i===id);
/** L'arbitre : annoncé quelques jours avant le match. */
const arbitro=m=>{const a=D.arbitri?.v[m.id];return a?`<div class="tv"><span>Arbitro</span><span>${esc(a)}</span></div>`:m.etat==='pre'&&!reporte(m)&&Date.parse(m.date)-Date.now()<7*864e5?'<div class="tv"><span>Arbitro</span><span class="dim">da designare</span></div>':''};
/** Les derniers articles sur un joueur, dans sa fiche. */
let nuoveDi={};
function notizieDi(g){const base=tous(),k=[g.id,base.length,D.news?.t].join();if(nuoveDi.k!==k)nuoveDi={k,l:regrouper(base.filter(parlaDi(g,D.rosa.v.g)).sort((a,b)=>b.d-a.d))};const l=nuoveDi.l;
 return l.length?`<h4>Ultime notizie</h4>${l.slice(0,4).map(article).join('')}${l.length>4?`<button class="lien" data-parla="${esc(chiaveDi(g,D.rosa.v.g))}">Tutte le notizie</button>`:''}`:''}
const durataDetta=s=>s<55?`circa ${Math.round(s/10)*10} secondi`:s<75?'circa un minuto':s<105?'un minuto e mezzo':`circa ${Math.round(s/60)} minuti`;
/** Le mieux noté du club dans un match. */
const migliore=m=>{const p=pagella(m.id),x=p&&[...p.x].sort((a,b)=>(b[1]??0)-(a[1]??0)||b[4]-a[4]||b[5]-a[5])[0];return x?.[1]!=null?{n:D.voti.v.N[x[0]][0],v:x[1]}:null};
/** Les notes de l'équipe pour un match : le meilleur, les titulaires, les remplaçants. */
function pagelle(m){const p=pagella(m.id);if(!p)return m.etat==='post'&&!reporte(m)&&Date.now()-Date.parse(m.date)<864e5?`<h2 class="pag">Pagelle ${TUTTO}</h2><p class="dim">In arrivo dopo la partita.</p>`:'';
 const N=D.voti.v.N,l=p.x.map(([i,v,min,tit,g,a])=>({n:N[i][0],num:N[i][1],r:'GDMF'.indexOf(N[i][2]),v,min,tit,g,a})).sort((a,b)=>b.tit-a.tit||(a.tit?a.r-b.r:0)||(b.v??0)-(a.v??0)),top=[...l].sort((a,b)=>(b.v??0)-(a.v??0)||b.g-a.g||b.a-a.a)[0];
 const riga=x=>`<div class="pagella"><span class="mag">${esc(x.num||'–')}</span><span class="chi"><b>${esc(x.n)}</b><span class="dim petit">${[x.g?uno(x.g,'gol','gol'):'',x.a?uno(x.a,'assist','assist'):'',uno(x.min,'minuto','minuti')].filter(Boolean).join(', ')}</span></span>${voto(x.v)}</div>`;
 return`<h2 class="pag">Pagelle ${TUTTO}</h2><div class="migliore"><b>${uno1(top.v)}</b><span><small>Migliore in campo</small>${esc(top.n)}</span></div>`+l.filter(x=>x.tit).map(riga).join('')+(l.some(x=>!x.tit)?'<h3>Subentrati</h3>'+l.filter(x=>!x.tit).map(riga).join(''):'')+`<p class="dim petit">Metodo ${TUTTO}: si parte da 6 e ogni azione conta, dal gol al pallone recuperato.${p.z?' Per questa partita alcune statistiche non sono disponibili: voti meno precisi.':''}</p>`}
/** Dans la fiche d'un joueur : ses sept dernières notes, puis ses statistiques de la saison et son rang dans l'effectif. */
const REPARTI=[['Attacco',[[0,'Gol attesi (xG)'],[1,'Passaggi chiave'],[2,'Grandi occasioni create'],[3,'Tocchi in area avversaria']]],['Costruzione',[[4,'Passaggi riusciti'],[5,'Palle portate in area'],[6,'Avanzate palla al piede']]],['Difesa',[[7,'Palloni recuperati'],[8,'Contrasti vinti'],[9,'Duelli vinti']]]],PORTA_ST=[['In porta',[[10,'Parate'],[11,'Gol evitati'],[12,'Uscite alte'],[4,'Passaggi riusciti']]]];
function votiDi(g){const d=D.voti?.v,s=d?.G[g.id];if(!s)return'';const l=d.P.flatMap(p=>{const x=p.x.find(x=>x[0]===g.id);return x&&x[1]!=null?[{v:x[1],a:p.a,r:p.r.join('-')}]:[]}).slice(-7),por=g.r==='G';
 return(l.length?`<h4>Ultimi voti ${TUTTO}</h4><div class="barre7">${l.map(x=>`<span class="${x.v>=7.5?'oro':x.v<5.5?'giu':''}"><b>${uno1(x.v)}</b><i style="height:${Math.max(5,Math.round((x.v-4)/6*100))}px"></i><em>${esc(x.a)}</em><small>${x.r}</small></span>`).join('')}</div>`:'')
  +(por?PORTA_ST:REPARTI).map(([t,v])=>`<h4>${t}</h4>`+v.map(([k,n])=>{const p=s.p?.[k],alto=p&&p[0]<=3;return`<div class="voce3${alto?' alto':''}"><span>${n}</span><b>${k===0||k===11?uno1(s.s[k]):mila(Math.round(s.s[k]))}</b>${p?`<small>${p[0]}º in rosa</small><u><i style="width:${Math.max(0,p[1])}%"></i></u>`:''}</div>`}).join('')).join('')
  +(s.p?'<p class="dim petit nota9">Posizione in rosa calcolata ogni 90 minuti, tra i giocatori di movimento.</p>':'')}
/** À droite : ce que l'on trie. Buts, passes ou matchs joués ; la valeur marchande sinon. */
const CONTA={g:['gol','gol'],a:['assist','assist'],p:['presenza','presenze']};
/** À égalité : pour les présences, le plus de minutes ; pour les buts et les passes, l'autre statistique puis le moins de minutes. */
const pari=(k,a,b)=>{const m=g=>minutiDi(g)||0;return k==='p'||k==='v'||k==='voto'?m(b)-m(a):somma(b,k==='g'?'a':'g')-somma(a,k==='g'?'a':'g')||m(a)-m(b)};
const minutiDi=g=>Object.values(g.s).some(s=>s.min!=null)?somma(g,'min'):null,mila=n=>n.toLocaleString('it-IT');
const destra=g=>{if(E.ordine==='voto')return mediaVoto(g)?voto(Math.round(mediaVoto(g)*10)/10):'';const c=CONTA[E.ordine];if(c){const n=somma(g,E.ordine);const m=E.ordine==='p'?minutiDi(g):null;return`<b class="conta">${n}</b><small class="dim">${c[n===1?0:1]}</small>${m!=null?`<small class="min">${mila(m)} min</small>`:''}`}return(g.v?euro(g.v):'<span class="dim">n.d.</span>')+freccia(g)};
function giocatore(g){const p=somma(g,'p'),aperto=E.gio===g.id,r=p?[uno(p,'presenza','presenze'),g.r==='G'?(somma(g,'gs')+' subiti'):somma(g,'g')?uno(somma(g,'g'),'gol','gol'):'',somma(g,'a')?uno(somma(g,'a'),'assist','assist'):''].filter(Boolean).join(', '):g.club&&!g.lega?'Statistiche non disponibili':'Nessuna presenza';
 let h=`<button class="gioc" data-gio="${esc(g.id)}" aria-expanded="${aperto}"><span class="mag">${esc(g.n||'–')}</span><span class="chi"><b>${esc(g.nome)}</b><span class="dim petit">${g.flag?`<img src="${esc(https(g.flag))}" alt="${esc(g.naz)}">`:''}${[POSTI[g.pos]||'',anni(g.nato)!=null?anni(g.nato)+' anni':''].filter(Boolean).join(', ')}</span>${g.club?`<span class="petit pr">In prestito: ${esc(clubIt(g.club))}</span>`:g.da?`<span class="petit pr">In prestito, proprietà ${esc(clubIt(g.da))}</span>`:''}${g.club?'':provv(g)}<span class="petit">${r}</span></span><span class="val">${destra(g)}</span></button>`;
 if(aperto){const c=Object.entries(g.s),por=g.r==='G';const vista=E.ordine==='voto'&&votiDi(g)?'voto':E.ordine==='v'?'v':'';h+=vista==='voto'?`<div class="scheda">${votiDi(g)}</div>`:`<div class="scheda">${!vista&&c.length?`<table><tr><th>Competizione</th><th>Pres.</th><th>${por?'Subiti':'Gol'}</th><th>${por?'Parate':'Assist'}</th>${minutiDi(g)!=null?'<th>Min.</th>':''}<th aria-label="Gialli"><i class="carta"></i></th><th aria-label="Rossi"><i class="carta rossa"></i></th></tr>${c.concat(c.length>1?[['',null]]:[]).map(([k,s])=>{const v=x=>s?s[x]||0:somma(g,x);return`<tr${s?'':' class="tot"'}><td>${s?esc(COMP_IT[k]||g.lega||k):'Totale'}</td><td>${v('p')}</td><td>${v(por?'gs':'g')}</td><td>${v(por?'par':'a')}</td>${minutiDi(g)!=null?`<td>${s&&s.min==null?'–':mila(v('min'))}</td>`:''}<td>${v('gi')}</td><td>${v('ro')}</td></tr>`}).join('')}</table>`:''}
  ${vista?curva(g):''}<dl>${(vista?[['Valore',g.v&&euro(g.v)+(g.vd?`, ${meseAnno(g.vd)}`:'')],['Rispetto a prima',variazione(g)?`${variazione(g)>0?'+':'−'} ${euro(Math.abs(variazione(g)))}`:variazione(g)===0?'invariato':''],['Valore massimo',g.vmax&&euro(g.vmax)+(g.vmd?`, ${meseAnno(g.vmd)}`:'')],['Contratto fino al',g.fine&&giorno(g.fine)]]:[['In prestito a',g.club&&clubIt(g.club)],['Rientro',g.club&&g.fino&&giorno(g.fino)],['Nato il',g.nato&&giorno(g.nato)],['Altezza',g.cm&&(g.cm/100).toLocaleString('it-IT',{minimumFractionDigits:2})+' m'],['Piede',PIEDI[g.piede]],['Minuti a partita',minutiDi(g)!=null&&p?String(Math.round(minutiDi(g)/Object.values(g.s).reduce((n,s)=>n+(s.min!=null?s.p||0:0),0))):''],['Un gol ogni',!por&&minutiDi(g)&&somma(g,'g')?mila(Math.round(minutiDi(g)/somma(g,'g')))+' minuti':''],['Da subentrato',somma(g,'sub')||''],['Tiri (in porta)',!por&&somma(g,'t')?`${somma(g,'t')} (${somma(g,'tp')})`:'']]).filter(x=>x[1]).map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>${vista?'':notizieDi(g)}</div>`}return h}
const meseAnno=m=>new Date(m+'-15T12:00Z').toLocaleDateString('it-IT',{month:'long',year:'numeric'});
// --- animations : elles montrent ce qui vient de changer, et se rejouent en touchant un fait du match ---
const datiFesta=o=>`data-festa="${esc(JSON.stringify(o))}"`,calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let fila=[],inScena=0,emblema=null;
/** Met une scène en file ; elles se jouent l'une après l'autre, plein écran, et un toucher passe la suivante. */
function festa(o){if(calmo()||document.hidden)return;fila.push(o);if(!inScena){inScena=1;setTimeout(scena,40)}}
/** Ce que le moteur de scènes doit savoir pour un fait : couleurs, noms, score au moment du fait. */
function opzioni(m,o){const t=m[o.q],mio=t.id===CLUB.id,altra=m[o.q==='h'?'a':'h'],tinte=x=>x.id===CLUB.id?couleurs(x):divise(m)[x===m.h?'h':'a'],bene=o.tipo==='sbagliato'&&!mio,[a,b,k]=tinte(bene?altra:t),tiro=tinte(t),tipo=o.tipo==='autogol'?'gol':o.tipo,scenaT=mio?tipo:{gol:'subito',rigore:'rigoreSubito'}[tipo]||tipo;
 emblema||={p:EMBLEMA.p.map(x=>new Path2D(x)),buchi:EMBLEMA.buchi&&new Path2D(EMBLEMA.buchi),denti:EMBLEMA.denti&&new Path2D(EMBLEMA.denti)};
 return{tipo:scenaT,a,b,k,bene,csc:o.tipo==='autogol',tiro:{a:tiro[0],b:tiro[1],k:tiro[2]},cambi:o.cambi,portiere:o.portiere,fuori:o.fuori,oro:'#d9b45f',noir:'#07080d',nome:o.nome||'',min:o.min||'',squadra:t.n,punti:o.punti||(tab(m)?`${m.h.p}–${m.a.p} d.c.r.`:`${m.h.s}–${m.a.s}`),vince:CLUB.vince,emblema}}
async function scena(){for(let o;o=fila.shift();){const m=M().find(x=>x.id===o.m);if(!m||document.hidden)continue;
  try{await Promise.race([document.fonts.load('40px Dela','GOL'),new Promise(r=>setTimeout(r,600))]);await Festa.gioca(opzioni(m,o))}catch(e){document.querySelector('.festa')?.remove()}}
 inScena=0;svela()}
/** Quand l'écran se rouvre : le score change de taille un instant, les faits nouveaux se posent. */
function svela(){if(cambiato){cambiato=0;document.querySelector('.arena .ora')?.classList.add('scatta')}if(fresco){[...document.querySelectorAll('.fatti .mossa')].slice(0,fresco).forEach(x=>x.classList.add('nuovo'));fresco=0}}
/** Compare le match en cours à ce qu'on en savait : but, but annulé, expulsion, victoire. */
const visti={};let fresco=0;
const rigoreDa={};
/** La fiche du match apporte ce que le score ne dit pas : penalty accordé ou raté, et nos changements. */
function nuoveAzioni(m,l){const p=schede[m.id],pt=schede[m.id+'t']||0;schede[m.id]=l;schede[m.id+'t']=Date.now();if(!p||m.etat!=='in'||Date.now()-pt>18e4||E.art||E.avvisi||(E.detail?E.detail!==m.id:E.vue!=='accueil'))return;
 for(const q of['h','a']){const v=(z,k)=>z.filter(x=>x.k===k&&x.q===q);
  if(v(l,'assegnato').length>v(p,'assegnato').length){rigoreDa[m.id+q]=Date.now();festa({tipo:'assegnato',m:m.id,q})}
  if(v(l,'sbagliato').length>v(p,'sbagliato').length){const x=v(l,'sbagliato').at(-1);festa({tipo:'sbagliato',m:m.id,q,nome:x.nome,min:x.m,portiere:x.portiere,fuori:x.fuori})}
  if(m[q].id===CLUB.id){const gia=new Set(v(p,'cambio').flatMap(x=>x.cambi.map(c=>c.e))),n=v(l,'cambio').flatMap(x=>x.cambi).filter(c=>c.e&&!gia.has(c.e));if(n.length)festa({tipo:'cambio',m:m.id,q,cambi:n})}}}
function osserva(m){if(!m)return;const conta=(q,y)=>(m.faits||[]).filter(x=>!x.g&&!!x.y===y&&x.eq===m[q].id).length,o={t:Date.now(),h:+m.h.s||0,a:+m.a.s||0,rh:conta('h',false),ra:conta('a',false),gh:conta('h',true),ga:conta('a',true),n:(m.faits||[]).length,etat:m.etat},p=visti[m.id];visti[m.id]=o;
 // Après une longue absence, on montre le score sans rejouer ce qui a été manqué.
 if(!p||o.t-p.t>18e4||p.etat==='pre')return;if(E.art||E.avvisi||(E.detail?E.detail!==m.id:E.vue!=='accueil'))return;
 for(const q of['h','a']){const l=(m.faits||[]).filter(x=>x.eq===m[q].id);
  if(o[q]>p[q]){const x=l.filter(x=>x.g&&!x.csc).at(-1),sa=l.filter(x=>x.g).length>=o[q];const u=l.filter(x=>x.g).at(-1),au=sa&&u?.csc,z=au?u:x,ri=!au&&sa&&x?.p&&Date.now()-(rigoreDa[m.id+q]||0)>6e5;festa({tipo:au?'autogol':ri?'rigore':'gol',m:m.id,q,nome:sa&&z?iniziale(z.j):'',min:sa&&z?z.m:''})}else if(o[q]<p[q])festa({tipo:'annullato',m:m.id,q,nome:m[q].n});
  for(const[k,tipo,y]of[['g','giallo',false],['r','rosso',true]])if(o[k+q]>p[k+q]){const x=l.filter(x=>!x.g&&!x.y===y).at(-1);festa({tipo,m:m.id,q,nome:iniziale(x?.j),min:x?.m||''})}}
 if(o.n>p.n)fresco=o.n-p.n;if(p.etat==='in'&&o.etat==='post'&&resultat(m)==='V')festa({tipo:'vittoria',m:m.id,q:m.h.id===CLUB.id?'h':'a'});
 if(o.h!==p.h||o.a!==p.a)cambiato=1}
let cambiato=0,compoVista='';
/** Entrée des joueurs : une lame par ligne, puis chacun claque à sa place. Une fois par ouverture du match, quand le terrain arrive à l'écran. */
function anima(v){if(v!=='detail'){compoVista='';return}if(calmo())return;const c=document.querySelector('.campo');if(!c||compoVista===E.detail)return;
 [...c.querySelectorAll('.meta')].forEach((mt,i)=>{const l=[...mt.querySelectorAll('.linea')];(i?l.reverse():l).forEach((y,k)=>{const s=(k+i)%2;y.style.setProperty('--l',k*2+i);y.style.setProperty('--v',s?-1:1);[...y.children].forEach((g,n)=>g.style.setProperty('--n',s?y.children.length-1-n:n))})});
 if(c.closest('.prob'))return;c.insertAdjacentHTML('beforeend','<i class="cartello" aria-hidden="true">IN<br>CAMPO!</i>');c.classList.add('attesa');
 new IntersectionObserver((l,o)=>{if(!l.some(x=>x.isIntersecting))return;o.disconnect();if(!c.isConnected)return;compoVista=E.detail;c.classList.replace('attesa','entrano');setTimeout(()=>c.classList.remove('entrano'),3600)},{threshold:.3}).observe(c)}
// --- les cases de l'accueil ---
const casella=(t,h,cl,att)=>`<button class="casella ${cl||''}" ${att||''}><span class="tit">${t}</span>${h}</button>`;
/** Nom court pour les petites cases ; les Brésiliens gardent leurs deux prénoms, deux homonymes leur initiale. */
const breve=g=>{const p=g.nome.split(' ');if(p.length<2||g.naz==='Brazil')return g.nome;const c=p.slice(1).join(' ');return(D.rosa?.v.g||[]).some(x=>x!==g&&x.nome.split(' ').slice(1).join(' ')===c)?p[0][0]+'. '+c:c};
function casellaTv(m,larga){const c=chaines(m,E.pays),n=c.sur.join(', ')||c.hab,s=c.sur.length?'confermato':c.hab?'canale abituale':'';
 return casella('In TV, '+PAYS_IT[E.pays]+(larga&&s?`<small>${s}</small>`:''),n?`<b class="canale${n.length>16?' xs':n.length>8?' s':''}">${esc(n)}</b>${larga?'':`<small>${s}</small>`}`:`<b class="testo">${Date.parse(m.date)-Date.now()<864e5?'Non trovato':'Da annunciare'}</b>`,larga?'riga':'mezza','data-aller="tv"')}
/** Suspendus puis joueurs à un jaune : une petite case jusqu'à deux noms, toute la largeur au-delà. */
function caselleAssenti(m){const d=disciplina(m);if(!d)return null;const att=`data-match="${m.id}"`;if(d.attesa)return{html:casella('Squalificati e diffidati','<b class="testo">In aggiornamento</b>','mezza',att)};
 const sq=d.sq.map(x=>breve(x[0])),di=d.dif.map(breve),n=sq.length+di.length,ic=r=>`<i class="carta${r?' rossa':''}"></i>`;
 if(!n)return{html:casella('Squalificati','<b class="testo">Nessuno</b><small>e nessun diffidato</small>','mezza',att)};
 if(n<3)return{html:casella(sq.length&&di.length?'Squalificati e diffidati':sq.length?(sq.length>1?'Squalificati':'Squalificato'):di.length>1?'Diffidati':'Diffidato',[...sq.map(x=>[x,1]),...di.map(x=>[x,0])].map(([x,r])=>`<b class="testo">${ic(r)}${esc(x)}</b>`).join(''),'mezza',att)};
 const gruppo=(t,l,r)=>l.length?`<span class="gruppo"><span class="tit">${ic(r)}${t}<b class="${r?'squal':'diff'}">${l.length}</b></span><b class="testo">${esc(l.join(', '))}</b></span>`:'';
 return{larga:1,html:`<button class="casella gruppi" ${att}>${gruppo(sq.length>1?'Squalificati':'Squalificato',sq,1)}${gruppo(di.length>1?'Diffidati':'Diffidato',di,0)}</button>`}}
/** Les trois premiers, ou le club entre ses deux voisins. */
function podio(){const v=D.sa?.v;if(!v?.length)return'';const i=v.findIndex(x=>x.id===CLUB.id),k=i<3?0:Math.min(i-1,v.length-3);
 return`<button class="casella podio" data-aller="classements" aria-label="Classifica di Serie A">${v.slice(k,k+3).map(x=>`<span class="${x.id===CLUB.id?'io':''}"><i>${x.r}</i><span>${esc(x.n)}</span><small>${esc(x.df)}</small><b>${esc(x.pt)}</b></span>`).join('')}</button>`}
/** Classement si le match s'arrêtait là, seulement quand la table ne compte pas encore ce match. */
function provvisoria(m){const v=D.sa?.v,io=v?.find(x=>x.id===CLUB.id);if(m.lg!=='ita.1'||m.etat!=='in'||!io)return'';const giocate=M().filter(x=>x.lg==='ita.1'&&x.etat==='post'&&!reporte(x)).length,dentro=+io.j>giocate,d=+m.h.s-+m.a.s;
 const t=v.map(x=>{const q=x.id===m.h.id?1:x.id===m.a.id?-1:0;return{id:x.id,pt:+x.pt+(q&&!dentro?(d*q>0?3:d?0:1):0),dr:+String(x.df).replace('+','')+(dentro?0:d*q)}}).sort((a,b)=>b.pt-a.pt||b.dr-a.dr),i=t.findIndex(x=>x.id===CLUB.id);
 return casella('Classifica provvisoria',`<b class="canale">${i+1}ª</b><small>${t[i].pt} punti</small>`,'mezza','data-aller="classements"')}
function cronaca(m){const s=schede[m.id],l=s?s.filter(x=>x.k!=='cambio'):daDiretta(m);return`<section class="casella fatti"><span class="tit">Fatti della partita</span>${l.length?cronologia(m,l):'<b class="testo">Ancora nessun gol né cartellino</b>'}</section>`}
/** La sfida « Chi è? » : cinq questions par jour, ouvertes par-dessus l'app. */
const cartaGioco=()=>{const o=Gioco.oggi(CLUB.nom);return`<button class="casella gioca" data-gioca><b>CHI<br>È?</b><strong>Sfida del giorno</strong><span>${o.fatta?`La prossima tra ${o.tra}`:o.esiti.length?`Riprendi dalla domanda ${o.esiti.length+1}`:'Cinque domande, indovina chi è'}</span><i aria-hidden="true">${[0,1,2,3,4].map(n=>`<u class="${o.esiti[n]===undefined?'':o.esiti[n]?'si':'no'}"></u>`).join('')}</i></button>`};
let domande,palco;
async function gioca(){const q=$('#gioco');try{domande??=await(await fetch('domande.json')).json()}catch(e){domande=undefined;return}
 // Un arbre à part : les styles du jeu et ceux de l'app ne se mélangent pas.
 if(!palco){const r=q.attachShadow({mode:'open'});r.innerHTML='<link rel="stylesheet" href="gioco.css"><div></div>';palco=r.lastChild;await new Promise(f=>{r.firstChild.onload=r.firstChild.onerror=f;setTimeout(f,1500)})}
 q.hidden=false;document.documentElement.style.overflow='hidden';Gioco.apri(palco,{club:CLUB.nom,dati:domande,stagione:D.stagione?.v,chiudi:fermaGioco})}
function fermaGioco(){$('#gioco').hidden=true;palco.innerHTML='';document.documentElement.style.overflow='';rendre()}
const filmato=(v,m)=>`<button class="casella film" ${toccaVideo(v)}><img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg><span><b>${genreVideo(v)}, ${esc(m.h.n)} – ${esc(m.a.n)}</b><span class="or">Guarda</span></span></button>`;
const V={
 rosa(){const l=D.rosa?.v.g;if(!l?.length)return'<p class="dim">'+(erreurs.has('rosa')?'La rosa non è disponibile. Riprova più tardi.':'Caricamento della rosa…')+'</p>';
  const con=l.filter(g=>g.v),eta=l.map(g=>anni(g.nato)).filter(x=>x!=null),ult=con.map(g=>g.vd||'').sort().at(-1),k=E.ordine==='d'?'r':E.ordine;
  let h=`<div class="riass"><div><b>${l.length}</b><span>giocatori</span></div><div><b>${(eta.reduce((a,b)=>a+b,0)/eta.length).toLocaleString('it-IT',{maximumFractionDigits:1})}</b><span>età media</span></div><div><b>${euro(con.reduce((n,g)=>n+g.v,0)).replace(' €','')}</b><span>€ di valore</span></div></div>`;
  h+=choix([['r','Ruolo'],...D.voti?[['voto','Voto']]:[],['v','Valutazione'],['g','Gol'],['a','Assist'],['p','Presenze']],k,'ordine');
  const num=g=>+g.n||999;if(k==='r')for(const[r,n]of RUOLI){const q=l.filter(g=>g.r===r).sort((a,b)=>num(a)-num(b));if(q.length)h+=`<h3>${n}</h3>`+q.map(giocatore).join('')}
  else{if(k==='voto')h+=`<p class="dim petit">Media dei voti ${TUTTO}, da almeno tre partite. Tocca un giocatore per i dettagli.</p>`;const f=k==='voto'?g=>mediaVoto(g)||0:k==='v'?g=>g.v||0:g=>somma(g,k);h+=[...l].filter(g=>f(g)>0).sort((a,b)=>f(b)-f(a)||pari(k,a,b)).map(giocatore).join('')}
  const via=D.rosa.v.p||[],ord=k==='r'?(a,b)=>RUOLI.findIndex(x=>x[0]===a.r)-RUOLI.findIndex(x=>x[0]===b.r)||(b.v||0)-(a.v||0):k==='v'?(a,b)=>(b.v||0)-(a.v||0):(a,b)=>somma(b,k)-somma(a,k)||pari(k,a,b);
  if(via.length&&k!=='voto')h+=`<h3>In prestito ad altri club</h3>`+[...via].sort(ord).map(giocatore).join('');
  return h+`<p class="dim petit">Statistiche della stagione in tutte le competizioni.${ult?` Valori di mercato: Transfermarkt, ultimo dato di ${meseAnno(ult)}.`:''}${via.length?' I giocatori in prestito altrove non contano nei totali in alto; le loro statistiche sono quelle di campionato nel club attuale.':''}</p>`},
accueil(){const l=M(),vif=enCours(),fini=l.filter(m=>m.etat==='post'&&!reporte(m)),der=fini.at(-1),av=l.filter(m=>m.etat==='pre'&&m!==vif&&!reporte(m)&&Date.parse(m.date)>Date.now()),recent=der&&Date.now()-Date.parse(der.date)<18*36e5,h=vif||(recent?der:av[0]);
 if(!h)return bandeau()+vide('matchs','Nessuna partita in programma.');const suite=av.filter(m=>m!==h).slice(0,3),passate=fini.filter(m=>m!==h).slice(-4).reverse(),rec=fini.slice(-3).reverse(),mv=rec.find(x=>videosDe(x).length),pre=h.etat==='pre',ass=pre?caselleAssenti(h):null,g=D.news?groupes().slice(0,5):[];
 for(const x of rec)verifica(videosDe(x,1));const fv=mv?videosDe(mv).filter(nota):[];
 const daFare=h.etat!=='in'&&!Gioco.oggi(CLUB.nom).fatta; // da giocare: in cima; già giocata: sotto il blocco della partita
 return(daFare?cartaGioco():'')+`<div class="arena">${affiche(h)}</div>`+bandeau()+invito()+'<div class="mosaico">'
 +(h.etat!=='post'?casellaTv(h,pre?!ass||ass.larga:!provvisoria(h)):'')+(ass?ass.html:'')+(h.etat==='in'?(provvisoria(h)||'')+cronaca(h):'')
 +(h.etat!=='pre'?`<button class="casella invita" data-match="${h.id}">Formazioni e statistiche</button>`:'')+(daFare?'':cartaGioco())+(h.etat==='in'?'':podio())
 +(fv.length?filmato(fv[0],mv)+fv.slice(1,2).map(v=>`<div class="casella stretta">${video(v,mv)}</div>`).join(''):'')
 +(suite.length?`<section class="casella"><h2>Prossime partite</h2>${suite.map(ligne).join('')}</section>`:'')+(passate.length?`<section class="casella"><h2>Ultimi risultati</h2>${passate.map(ligne).join('')}</section>`:'')
 +(g.length?(g[0].i?lien(g[0],'casella une',image(g[0])+`<span><b>${esc(g[0].t)}</b>${signature(g[0])}</span>`):'')+`<section class="casella stretta">${g.slice(g[0].i?1:0).map(article).join('')}<button class="lien" data-aller="news">Tutte le notizie</button></section>`:`<section class="casella">${vide('news','')}</section>`)+'</div>'},
matchs(){const t=M();if(!t.length)return vide('matchs','Nessuna partita.');const mois=[...new Set(t.map(m=>cle(m.date)))].sort(),ici=cle(Date.now());if(!mois.includes(E.mois))E.mois=mois.includes(ici)?ici:mois.find(x=>x>ici)||mois.at(-1);
 const i=mois.indexOf(E.mois),[a,mo]=E.mois.split('-').map(Number),l=t.filter(m=>cle(m.date)===E.mois&&(!E.comp||m.lg===E.comp)),dec=(new Date(a,mo-1,1).getDay()+6)%7,nb=new Date(a,mo,0).getDate();
 let g='LMMGVSD'.split('').map(c=>`<span class="t">${c}</span>`).join('')+'<span class="t"></span>'.repeat(dec);
 for(let d=1;d<=nb;d++){const m=l.find(x=>new Date(x.date).getDate()===d),auj=new Date().toDateString()===new Date(a,mo-1,d).toDateString();g+=m?`<button data-match="${m.id}" class="${m.h.id===CLUB.id?'':'ext'}" aria-label="${esc(m.h.n+' contro '+m.a.n)}">${d}<small>${esc(m.h.id===CLUB.id?m.a.ab:m.h.ab)}</small></button>`:`<span${auj?' class="auj"':''}>${d}</span>`}
 return choix([['','Tutte'],...comps().map(c=>[c,COMP_IT[c]])],E.comp,'comp')+`<div class="mois"><button data-mois="${mois[i-1]||''}" aria-label="Mese precedente"${i?'':' disabled'}>‹</button><h3>${esc(maj1(f(new Date(a,mo-1,1),{month:'long',year:'numeric'})))}</h3><button data-mois="${mois[i+1]||''}" aria-label="Mese successivo"${mois[i+1]?'':' disabled'}>›</button></div><div class="grille">${g}</div><p class="dim petit">Pieno: in casa. Solo bordo: in trasferta.</p>`+(l.map(ligne).join('')||'<p class="dim">Nessuna partita di questa competizione nel mese.</p>')},
tv(){const av=M().filter(m=>m.etat!=='post'&&!reporte(m)&&(m===enCours()||m.etat==='in'||Date.parse(m.date)>Date.now())).slice(0,6);if(!av.length)return vide('matchs','Nessuna partita in arrivo.');const m=av.find(x=>x.id===E.tv)||av[0];
 const ordre=[E.pays,...PAYS.filter(p=>p!==E.pays).sort((a,b)=>(chaines(m,b).sur.length>0)-(chaines(m,a).sur.length>0)||a.localeCompare(b,'fr'))],proche=Date.parse(m.date)-Date.now()<4*864e5;
 return choix(av.map(x=>[x.id,(x.h.id===CLUB.id?x.a.n:x.h.n)+' '+f(x.date,{day:'numeric',month:'numeric'})]),m.id,'tv')+`<h2>${esc(m.h.n)} – ${esc(m.a.n)}</h2><div class="dim">${esc(COMP_IT[m.lg])}. ${esc(quand(m))}</div>`
 +(proche?'':`<div class="info petit">I palinsesti escono pochi giorni prima della partita. Nel frattempo, ecco le emittenti abituali.</div>`)+ordre.map(p=>`<div class="tv"><span>${PAYS_IT[p]}</span><span>${tele(m,p)}</span></div>`).join('')
 +`<h3>Il mio paese</h3>${paese()}<p class="dim petit">«Confermato»: la partita è nel palinsesto del canale. «Abituale»: il canale ha i diritti, ma la partita non è ancora nel suo palinsesto.${D.guide?' Guida aggiornata: '+ilya(Date.parse(D.guide.v.maj))+'.':''}</p>`},
classements(){const T=[['sa','Serie A'],...europe().map(l=>[l,COMP_IT[l]]),['coppa','Coppa Italia'],['stats','Marcatori']];if(!T.some(x=>x[0]===E.table))E.table='sa';const k=E.table;let h=choix(T,k,'table');if(!D[k])return h+vide(k,'');const v=D[k].v;
 if(k==='sa'||EUROPE.includes(k)){const z=n=>/^Champions|round of 16/.test(n)?'z1':/^Europa|playoffs/.test(n)?'z2':/Conference/.test(n)?'z3':/Releg/.test(n)?'zr':'';
  h+=`<table><tr><th></th><th>Squadra</th><th>G</th><th>V</th><th>N</th><th>P</th><th>Gol</th><th class="dr">DR</th><th>Pt</th></tr>${v.map(x=>`<tr class="${x.id===CLUB.id?'nous ':''}${z(x.z)}"><td>${x.r}</td><td>${maglia(x,'p')}${esc(x.n)}</td><td>${esc(x.j)}</td><td>${esc(x.v)}</td><td>${esc(x.nu)}</td><td>${esc(x.d)}</td><td class="gfs">${x.gf!=null?esc(x.gf)+':'+esc(x.gs):''}</td><td class="dr">${esc(x.df)}</td><td><b>${esc(x.pt)}</b></td></tr>`).join('')}</table>`;
  const L=k==='sa'?[['or','Champions League'],['ciel','Europa League'],['vert','Conference League'],['rouge','Retrocessione']]:[['or','Ottavi di finale'],['ciel','Spareggi']];return h+`<p class="legende">${L.map(([c,n])=>`<span><i style="background:var(--${c})"></i>${n}</span>`).join(' ')}</p>`}
 if(k==='coppa'){const T=[['preliminary-round','Preliminare'],['first-round','Primo turno'],['second-round','Secondo turno'],['round-of-16','Ottavi'],['quarterfinals','Quarti'],['semifinals','Semifinali'],['final','Finale']].map(([s,n])=>[s,n,v.filter(m=>m.tour===s)]).filter(x=>x[2].length);if(!T.length)return h+vide('coppa','Nessuna partita.');
  // D'office, le tour en cours : le premier où il reste un match à jouer.
  const qui=T.find(x=>x[0]===E.turno)||T.find(x=>x[2].some(m=>m.etat!=='post'))||T.at(-1);return h+choix(T.map(([s,n])=>[s,n]),qui[0],'turno')+qui[2].map(ligneCoppa).join('')+(qui[0]==='semifinals'?incroci(qui[2]):'')}
 // Les classements internes au club sont dans l'onglet Rosa ; ici, ceux de chaque compétition.
 const liste=(t,l)=>l?.length?`<h3>${t}</h3>`+l.map(x=>`<div class="tv${x.i?' nous':''}"><span>${esc(x.j)}<br><span class="dim petit">${esc(x.e)}</span></span><b>${x.v}</b></div>`).join(''):'';
 const C=['ita.1',...europe(),'ita.coppa_italia'].map(l=>[l,liste('Marcatori',v[l+'_b']?.top)+liste('Assist',v[l+'_p']?.top)]).filter(x=>x[1]);if(!C.length)return h+'<p class="dim">Nessuno per ora.</p>';
 const qua=C.find(x=>x[0]===E.lega)||C[0];return h+choix(C.map(([l])=>[l,COMP_IT[l]]),qua[0],'lega')+qua[1]},
news(){let h='';if(E.site&&E.site!=='+'&&!TEMI.some(t=>t[0]===E.site))E.site='';const M1=m=>maj1(f(m+'-15T12:00',{month:'long',year:'numeric'})),J=E.as?+E.as:0;
 if(E.arc){if(!ARCH.mois)h+=`<p class="dim petit">${ARCH.err?"L'archivio non risponde. Riprova tra poco.":'Caricamento…'}</p>`;else{h+=choix(ARCH.mois.map(m=>[m,M1(m)]),E.am,'am');
  if(E.am&&ARCH.l[E.am]){const du=tous().filter(a=>cle(a.d)===E.am&&(!E.site||temaDi(a,E.site))),sem=[...new Set(du.map(a=>lundi(a.d)))];
   h+=choix(sem.map(s=>[String(s),periode(Math.max(s,Date.parse(E.am+'-01T00:00')),Math.min(s+6.5*864e5,finMois(E.am)))]),E.as,'as');
   if(E.as){const js=[...new Set(du.filter(a=>lundi(a.d)===J).map(a=>minuit(a.d)))];h+=choix(js.map(x=>[String(x),maj1(f(x,{weekday:'short',day:'numeric'}))]),E.ag,'ag')}}}}
 h+=choix([['','Tutte'],['+','Video'],...TEMI.map(([k,n])=>[k,n])],E.site,'site');
 if(E.site==='+'){let v=D.videos?.v||[];if(E.q)v=chercher(v,E.q,x=>x.t);verifica(v.filter(x=>!bloccata(x)||scaduta(x)).slice(0,Math.min(E.nb,40)));v=v.filter(x=>!bloccata(x));return h+(v.length?v.slice(0,E.nb).map(x=>video(x)).join('')+(v.length>E.nb?'<button class="lien" data-plus>Mostra altri video</button>':''):vide('videos','Nessun video trovato.'))}
 if(!D.news&&!Object.keys(ARCH.l).length)return h+vide('news','');
 if(E.arc&&E.am&&!ARCH.l[E.am])return h+`<p class="dim">${ARCH.err?"L'archivio non risponde. Riprova tra poco.":'Caricamento…'}</p>`;
 const l=articlesVus();if(E.q)h+=`<p class="dim petit">${l.length} ${l.length===1?'risultato':'risultati'}${E.arc&&E.am?'':', '+(enRecherche?'ricerca in corso…':ARCH.mois?.length?'da '+M1(ARCH.mois.at(-1)).toLowerCase()+' a oggi':'negli ultimi giorni')}</p>`;
 if(pannes.size&&!E.q&&!E.arc)h+=`<div class="info petit">Al momento non rispondono: ${esc([...pannes].join(', '))}.</div>`;if(!l.length)return h+`<p class="dim">${E.q?'Nessuna notizia con queste parole.':'Nessun articolo.'}</p>`;
 const u=!E.site&&!E.q&&!E.arc&&l[0].i?l[0]:null;if(u)h+=lien(u,'une',image(u)+`<b>${esc(u.t)}</b>${signature(u)}`)+(u.plus.length?`<div class="aussi" style="margin-top:4px">Anche su ${u.plus.map(p=>lien(p,'',esc(p.s))).join(', ')}</div>`:'');
 let jour=u?jourDe(u.d):'';return h+l.slice(u?1:0,E.nb).map(a=>{const j=jourDe(a.d);return(j!==jour?`<h3>${esc(jour=j)}</h3>`:'')+article(a)}).join('')+(l.length>E.nb?'<button class="lien" data-plus>Mostra altri articoli</button>':'')},
article(){const a=E.art;return`<button class="retour" data-retour>‹ Indietro</button><article class="lettura"><h1>${esc(a.t)}</h1>${signature(a)}${image(a)}${(a.c||[['p',a.r||'']]).map(([k,t])=>k==='h'?`<h3>${esc(t)}</h3>`:k==='q'?`<blockquote>${esc(t)}</blockquote>`:k==='l'?`<li>${esc(t)}</li>`:k==='i'?`<img class="foto" src="${esc(t)}" alt="" loading="lazy">`:`<p>${esc(t)}</p>`).join('')}${a.att?`<p class="dim">Caricamento dell'articolo…${a.tot?` ${a.lues} di ${a.tot}`:''}</p>`:''}${a.manque?'<p class="dim">Una parte dell\'articolo non è stata caricata.</p>':''}<button class="apri" data-page="${esc(a.u)}">Apri su ${esc(a.s)}</button></article>`},
detail(){const m=M().find(x=>x.id===E.detail);if(!m)return'';const r=E.resume?.id===m.id?E.resume:null;let h=`<button class="retour" data-retour>‹ Indietro</button><div class="arena">${affiche(m)}</div>`;verifica(videosDe(m,1));
 const ou=m.etat==='post'?'':'<h2>Dove vederla</h2>'+[E.pays,...PAYS.filter(p=>p!==E.pays)].map(p=>`<div class="tv"><span>${PAYS_IT[p]}</span><span>${tele(m,p)}</span></div>`).join('');
 const vd=videosDe(m).filter(nota);if(vd.length)h+='<h2>Video</h2>'+vd.map(v=>video(v,m)).join('');if(m.etat==='pre')return h+`<div class="tv"><span>${PAYS_IT[E.pays]}</span><span>${tele(m,E.pays)}</span></div>`+arbitro(m)+(r?.compo?.length?'<h2>Formazioni ufficiali</h2>'+formazioni(r.compo,m):'')+probabili(m)+assenti(m)+prepartita(r,m)+'<h2>In TV negli altri paesi</h2>'+PAYS.filter(p=>p!==E.pays).map(p=>`<div class="tv"><span>${PAYS_IT[p]}</span><span>${tele(m,p)}</span></div>`).join('');if(!r)return h+'<p class="dim">Caricamento…</p>'+ou;if(r.err)return h+'<p class="dim">Il dettaglio della partita non risponde. Trascina la pagina verso il basso per riprovare.</p>'+ou;
 if(r.faits.length)h+='<h2>Cronaca</h2>'+(m.etat==='post'&&!calmo()?`<button class="rivedila" data-rivivi><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.500 20 12 6 20.500z"/></svg><span><b>Rivivi la partita</b><small>Tutte le azioni in ${durataDetta(Rivivi.durata(m,r.faits))}</small></span></button>`:'')+'<p class="dim petit" style="margin:0 0 10px">Tocca un\'azione per rivederla.</p>'+cronologia(m,r.faits);h+=pagelle(m);
 if(r.stats.length)h+=`<h2>Statistiche</h2><div class="stat"><div class="or"><span>${esc(m.h.n)}</span><span>${esc(m.a.n)}</span></div></div>`+r.stats.map(([n,a,b])=>`<div class="stat"><div><b>${esc(a)}</b><span class="dim">${n}</span><b>${esc(b)}</b></div><div class="barre"><i style="width:${(+a+ +b)?+a/(+a+ +b)*100:50}%"></i></div></div>`).join('');
 if(r.compo.length)h+='<h2>Formazioni</h2>'+formazioni(r.compo,m);return h+(arbitro(m)&&'<h2>Direzione di gara</h2>'+arbitro(m))+ou}};

const formazioni=(compo,m)=>campo(compo,m)+'<div class="deux">'+compo.map(c=>`<div><h3>${esc(c.n)} ${esc(c.f)}</h3><ul>${c.j.map(j=>`<li>${calciatore(j)}</li>`).join('')}</ul>${c.altri.length?`<p class="dim petit">Subentrati</p><ul>${c.altri.map(j=>`<li>${calciatore(j)}</li>`).join('')}</ul>`:''}${c.panca.length?`<p class="dim petit panca">In panchina: ${esc(c.panca.join(', '))}</p>`:''}</div>`).join('')+'</div>';
/** Avant les compositions officielles : celles de la presse ou, à défaut, notre calcul. Disparaît dès que les vraies sont connues. */
function probabili(m){const p=D.probabili?.v[m.id];if(!p||m.etat!=='pre'||reporte(m)||E.resume?.id===m.id&&E.resume.compo?.length)return'';
 const corto=n=>n.includes(' ')?n.replace(/^\S+\s+/,''):n,sq=q=>({q,n:m[q].n,f:p[q].f,righe:p[q].l.map(r=>r.map(([n,nom])=>({n,nom:corto(nom)})))}),C=['h','a'].map(sq);C.forEach(c=>c.j=c.righe.flatMap((r,i)=>r.map(x=>({...x,pos:i?'Midfielder':'Goalkeeper'}))));
 const riga=(t,q)=>{const l=p[q][t[0]]||[];return l.length?`<p class="avviso"><b>${t[1]}</b> ${esc(l.map(corto).join(', '))}</p>`:''},siti=[...new Map(['h','a'].flatMap(q=>p[q].da).map(x=>[x[1],x])).values()],calcolo=['h','a'].filter(q=>!p[q].da.length);
 return`<h2 class="pag stretto">Probabili formazioni</h2><div class="prob">${campo(C,m)}</div>${['h','a'].map(q=>{const t=[['no','Indisponibili:'],['db','In dubbio:'],['b','In ballottaggio:']].map(t=>riga(t,q)).join('');return t?`<h3>${esc(m[q].n)}</h3>${t}`:''}).join('')}<p class="dim petit">${siti.length?`Secondo ${siti.map(s=>`<button class="fonte" data-page="${esc(https(s[1]))}">${esc(s[0])}</button>`).join(', ')}. `:''}${calcolo.length?`${calcolo.length===2?'Entrambe':esc(m[calcolo[0]].n)}: calcolo ${TUTTO} sulle ultime dieci partite, in media 8 titolari giusti su 11.`:''}</p>`}
/** Avant le match : forme des deux équipes, dernières confrontations, meilleurs buteurs. */
function prepartita(r,m){if(!r)return'<p class="dim">Caricamento…</p>';if(r.err)return'<p class="dim">La scheda della partita non risponde. Trascina la pagina verso il basso per riprovare.</p>';const p=r.pre||{},pos=q=>D.sa?.v.find(x=>x.id===m[q].id),stato=e=>`<span class="res ${e}">${e}</span>`;let h='';
 const forma=['h','a'].map(q=>[q,p.forma?.[q]||[]]);
 if(forma.some(x=>x[1].length))h+='<h2>Stato di forma</h2><div class="deux">'+forma.map(([q,l])=>`<div><h3>${esc(m[q].n)}</h3>${pos(q)?`<p class="dim petit">${pos(q).r}ª in Serie A, ${pos(q).pt} punti</p>`:''}<p class="serie">${l.map(x=>stato(x.r)).join('')}</p><ul class="petit">${l.map(x=>`<li><b>${esc(x.s)}</b> ${esc(x.n)} <span class="dim">(${x.c?'C':'T'})</span><br><span class="dim">${esc(f(x.d,{day:'numeric',month:'short'}))}, ${esc(x.l)}</span></li>`).join('')}</ul></div>`).join('')+'</div><p class="dim petit">Dalla più recente. C: in casa, T: in trasferta. I gol della squadra sono indicati per primi.</p>';
 if(p.testa?.length){const chi=(n,a,b)=>a>b?`<b class="vinc">${esc(n)}</b>`:a<b?`<span class="perd">${esc(n)}</span>`:esc(n),gol=(a,b)=>`<span class="${a>b?'vin':a<b?'perd':''}">${a}</span>`,v=p.testa.reduce((n,x)=>{const d=(x.hi===m.h.id?1:-1)*(x.hs-x.as);n[d>0?0:d<0?2:1]++;return n},[0,0,0]);
  h+=`<h2>Precedenti</h2><div class="riass"><div><b>${v[0]}</b><span>${esc(m.h.n)}</span></div><div><b>${v[1]}</b><span>${v[1]===1?'pareggio':'pareggi'}</span></div><div><b>${v[2]}</b><span>${esc(m.a.n)}</span></div></div>`+p.testa.map(x=>`<div class="tv"><span>${chi(x.h,x.hs,x.as)} – ${chi(x.a,x.as,x.hs)}<br><span class="dim petit">${esc(f(x.d,{day:'numeric',month:'long',year:'numeric'}))}, ${esc(x.l)}</span></span><b class="ris">${gol(x.hs,x.as)}<i>–</i>${gol(x.as,x.hs)}</b></div>`).join('')}
 if(p.bomber&&(p.bomber.h.length||p.bomber.a.length))h+=`<h2>Marcatori, ${esc(COMP_IT[m.lg])}</h2><div class="deux">`+['h','a'].map(q=>`<div><h3>${esc(m[q].n)}</h3><ul>${p.bomber[q].map(x=>`<li>${esc(x.n)} <b>${esc(x.v)}</b></li>`).join('')||'<li class="dim">Nessuno per ora</li>'}</ul></div>`).join('')+'</div>';
 return h||'<p class="dim">La scheda si riempie nei giorni prima della partita.</p>'}
/** Un joueur de la compo : buts, cartons, minute de sortie, puis celui qui est entré à sa place. */
const calciatore=j=>`<span class="dim">${esc(j.n)}</span> ${esc(j.nom)}${j.gol?` <span title="Gol">${'⚽'.repeat(j.gol)}</span>`:''}${j.aut?' <span class="dim petit">⚽ aut.</span>':''}${j.g?' <i class="carta" title="Ammonito"></i>':''}${j.r?' <i class="carta rossa" title="Espulso"></i>':''}${j.esce!=null?` <span class="esce">▼ ${esc(j.esce)}</span>`:''}${j.per?`<div class="cambio"><span class="entra">▲</span> ${calciatore(j.per)}</div>`:''}`;
// --- terrain ---
/** Profondeur d'un poste, du gardien (0) à l'avant-centre (6), et côté vu par le joueur (-2 à gauche, 2 à droite). */
const PROF=[[/goalkeeper/i,0],[/wing.?back/i,2.5],[/sweeper/i,1.5],[/defender|back/i,1],[/defensive mid/i,2],[/attacking mid/i,4],[/midfielder/i,3],[/rear|second/i,5],[/center (left|right) forward/i,5.5],[/forward|striker/i,6]];
const prof=p=>(PROF.find(([r])=>r.test(p))||[0,3])[1],lato=p=>{const c=/center (left|right)/i.test(p)?1:2;return/left/i.test(p)?-c:/right/i.test(p)?c:0};
/** Range les titulaires par lignes, selon le schéma annoncé (4-3-3…) ; s'il ne tombe pas juste, selon leurs postes. */
function linee(c){if(c.righe)return c.righe.map((r,i)=>r.map(x=>({...x,p:i})).reverse());const j=c.j.map(x=>({...x,p:prof(x.pos),l:lato(x.pos)})).sort((a,b)=>a.p-b.p),por=j.filter(x=>x.p===0),mov=j.filter(x=>x.p>0),n=c.f.split('-').map(Number);let r=[];
 if(n.every(Boolean)&&n.reduce((a,b)=>a+b,0)===mov.length){let k=0;r=n.map(x=>mov.slice(k,k+=x))}else for(const x of mov)(r.at(-1)&&Math.floor(r.at(-1)[0].p)===Math.floor(x.p)?r.at(-1):r[r.push([])-1]).push(x);
 return[por,...r].map(x=>x.sort((a,b)=>a.l-b.l))}
const cognome=n=>n.replace(/^\p{Lu}\.\s*/u,'');
/** « Gustav Isaksen » devient « G.Isaksen » : l'initiale puis le nom. */
const iniziale=n=>(n||'').trim().replace(/^(\p{L})[^\s.]*(?:\.\s*|\s+)(?=\S)/u,(_,a)=>a.toUpperCase()+'.');
function campo(compo,m){if(compo.length<2||compo.some(c=>c.j.length<7||!c.j.some(j=>prof(j.pos)===0)))return'';
 const gio=(j,c)=>{const por=j.p===0,[a,b]=por?['#39415a','#9aa7c0']:divise(m)[c.q];let su='';for(let x=j;x.per;x=x.per)su+=`<small><span class="entra">▲</span>${esc(x.esce)} ${esc(cognome(x.per.nom))}${x.per.gol?' '+'⚽'.repeat(x.per.gol):''}${x.per.r?' <i class="carta rossa"></i>':x.per.g?' <i class="carta"></i>':''}</small>`;
  return`<div class="gio"><span class="num" style="background:${a};border-color:${b};color:${chiaro(a)?'#05070d':'#fff'}">${esc(j.n)}${j.g||j.r?`<i class="carta${j.r?' rossa':''}"></i>`:''}${j.gol?`<em>${j.gol>1?j.gol:''}⚽</em>`:''}</span><b${j.esce!=null?' class="uscito"':''}>${esc(cognome(j.nom))}</b>${su}</div>`};
 // En haut l'équipe à domicile, qui descend : sa gauche est à droite de l'écran.
 const meta=(c,su)=>{let r=linee(c);if(su)r=r.map(x=>[...x].reverse());else r=[...r].reverse();return`<div class="meta">${r.map(x=>`<div class="linea">${x.map(j=>gio(j,c)).join('')}</div>`).join('')}</div>`},nome=c=>`<p class="squadra"><b>${esc(c.n)}</b> <span class="or">${esc(c.f)}</span></p>`;
 return nome(compo[0])+`<div class="campo">${meta(compo[0],1)}${meta(compo[1],0)}</div>`+nome(compo[1])}

const lus={};
async function lireArticle(a){if(lus[a.u]&&Date.now()-lus[a.u].t<3e5){E.art={...a,c:lus[a.u].c};return rendre()}E.art={...a,att:1};rendre();let c,manque=0;try{({c,manque}=await lireTout(a,(c,lues,tot)=>{if(E.art?.u===a.u){E.art={...a,c,att:1,lues,tot};rendre()}}))}catch(e){}if(c&&!c.length)c=undefined;const poids=l=>(l||[]).reduce((n,x)=>n+(x[0]==='i'?0:x[1].length),0);if(a.c&&poids(c)<poids(a.c)*.6)c=a.c;if(c&&!manque)lus[a.u]={t:Date.now(),c};if(E.art?.u===a.u){E.art={...a,c,manque};rendre()}}
const LEGHE_IT=n=>(n||'').replace(/^\d{4}(-\d\d)? /,'').replace(/^Italian |^UEFA /,'').replace('Super Cup','Supercoppa').replace(/^Men's International Friendly$|^Club Friendly$/,'Amichevole');
function dossier(d,m){const q2=id=>m.h.id===id?'h':m.a.id===id?'a':'',forma={h:[],a:[]},bomber={h:[],a:[]};
 for(const t of d.lastFiveGames||[]){const q=q2(t.team?.id);if(q)forma[q]=(t.events||[]).map(e=>{const c=e.homeTeamId===t.team.id;return{d:e.gameDate,r:{W:'V',L:'P',D:'N'}[e.gameResult]||'N',c,n:court(e.opponent?.displayName),s:c?e.homeTeamScore+'-'+e.awayTeamScore:e.awayTeamScore+'-'+e.homeTeamScore,l:LEGHE_IT(e.competitionName||e.leagueName)}}).sort((a,b)=>Date.parse(b.d)-Date.parse(a.d))}
 for(const t of d.leaders||[]){const q=q2(t.team?.id),g=t.leaders?.find(x=>x.name==='goalsLeaders');if(q&&g)bomber[q]=g.leaders.map(x=>({n:x.athlete?.displayName,v:x.mainStat?.value??''})).filter(x=>x.n&&+x.v>0).slice(0,3)}
 const testa=(d.seasonseries?.find(x=>x.type==='head-to-head')?.events||[]).filter(e=>e.statusType?.completed).map(e=>{const k=x=>e.competitors.find(y=>y.homeAway===x);const h=k('home'),a=k('away');return h&&a?{d:e.date,hi:h.team.id,h:court(h.team.displayName),a:court(a.team.displayName),hs:+h.score,as:+a.score,l:LEGHE_IT(e.competitionName)}:null}).filter(Boolean).sort((a,b)=>Date.parse(b.d)-Date.parse(a.d));
 return{forma,testa,bomber}}
/** Les faits d'un match, dans l'ordre : buts, penalties, buts annulés, cartons et changements (ceux d'une même minute sont réunis). */
function azioni(d,m){const G={},lato=n=>court(n)===m.h.n?'h':court(n)===m.a.n?'a':'',squadra=t=>t?.id===m.h.id?'h':t?.id===m.a.id?'a':lato(t?.displayName);for(const r of d.rosters||[])for(const j of r.roster||[])if(j.athlete?.id)G[j.athlete.id]={n:j.jersey||'',nome:iniziale(j.athlete.shortName||j.athlete.displayName)};
 const chi=p=>p?.athlete?G[p.athlete.id]||{n:'',nome:iniziale(p.athlete.displayName)}:{n:'',nome:''},T={'yellow-card':'giallo','red-card':'rosso',substitution:'cambio','own-goal':'autogol','penalty---scored':'rigore','penalty---missed':'sbagliato','penalty---saved':'sbagliato'};
 const quando=(k,t)=>{const v=k.clock?.displayValue||t?.displayValue||'',[a,b]=v.replace(/'/g,'').split('+');return{m:v,p:k.period?.number||(+a>45?2:1),o:(k.period?.number||(+a>45?2:1))*1e5+(+a||0)*100+(+b||0)}},l=[];
 for(const k of d.keyEvents||[]){const t=k.type?.type||'',g=T[t]||(/^goal/.test(t)?'gol':''),q=squadra(k.team);if(!g||!q||k.shootout)continue;const[a,b]=(k.participants||[]).map(chi),x={k:g,q,...quando(k),nome:a?.nome||''};
  if(g==='cambio'){const c={e:a?.nome||'',u:b?.nome||'',ne:a?.n||'',nu:b?.n||''},s=l.find(y=>y.k==='cambio'&&y.q===q&&y.m===x.m&&y.p===x.p);if(s)s.cambi.push(c);else l.push({...x,cambi:[c]});continue}
  if(g==='gol'&&b)x.assist=b.nome;if(g==='sbagliato'){x.fuori=/missed/.test(t);x.portiere=iniziale((k.text||'').match(/ by ([^(]+?) \(/)?.[1])}l.push(x)}
 for(const c of d.commentary||[]){const k=c.play||{},t=c.text||'',v=t.match(/^GOAL OVERTURNED BY VAR: (.+?) \(/);
  if(v||k.type?.type==='deleted-after-review'){const q=lato(k.team?.displayName);if(q)l.push({k:'annullato',q,...quando(k,c.time),nome:iniziale(v?.[1]||k.participants?.[0]?.athlete?.displayName)})}
  else{const p=t.match(/^Penalty (?!saved|missed|conceded|shootout)(.+?)\. /i);if(p){const f=lato(k.team?.displayName),q=/^Penalty conceded/.test(k.text||'')&&f?(f==='h'?'a':'h'):lato(p[1]);if(q)l.push({k:'assegnato',q,...quando(k,c.time),nome:''})}}}
 l.forEach((x,i)=>x.i=i);l.sort((a,b)=>a.o-b.o||a.i-b.i);let h=0,a=0;for(const x of l){if(/^(gol|rigore|autogol)$/.test(x.k)){x.q==='h'?h++:a++;x.r=h+'–'+a}}
 // Un penalty accordé ne reste dans la liste que tant qu'on n'en connaît pas l'issue.
 return l.filter(x=>x.k!=='assegnato'||!l.some(y=>(y.k==='rigore'||y.k==='sbagliato')&&y.q===x.q&&y.o>=x.o&&y.o-x.o<1200))}
/** Sans la fiche du match, les faits du direct suffisent pour les buts et les cartons. */
const daDiretta=m=>{let h=0,a=0;return(m.faits||[]).map(x=>{const q=x.eq===m.h.id?'h':'a',k=x.g?(x.csc?'autogol':x.p?'rigore':'gol'):x.y?'giallo':'rosso',y={k,q,m:x.m,nome:iniziale(x.j),p:parseInt(x.m)>45?2:1};if(x.g){q==='h'?h++:a++;y.r=h+'–'+a}return y})};
const PALLA='<circle cx="12" cy="12" r="9.2" fill="#fff" stroke="#07080d" stroke-width="1.2"/><path fill="#07080d" d="m12 7.900 3.900 2.850-1.500 4.600H9.600L8.100 10.750zM12 2.800l2.400 1.700L12 6.200 9.600 4.500zM21.200 11.500l-1.100 3-2-2.200.9-2.800zM2.800 11.500l1.100 3 2-2.200L5 9.500zM17.700 19.300l-3 .1.7-2.900 2.900-.6zM6.300 19.300l3 .1-.7-2.900-2.900-.6z"/>',PORTA='<path fill="none" stroke="#fff" stroke-width="2.200" d="M2.500 19V5h19v14"/><path fill="none" stroke="rgba(255,255,255,.4)" stroke-width=".9" d="M7 6v7M12 6v3M17 6v7M4 9.500h16M4 13.500h3M17 13.500h3"/>',CROCE='<path fill="none" stroke="#07080d" stroke-width="6" stroke-linecap="round" d="m4 4 16 16M20 4 4 20"/><path fill="none" stroke="#ff4356" stroke-width="3" stroke-linecap="round" d="m4 4 16 16M20 4 4 20"/>',DISCO=c=>`<g transform="translate(6.300 9.600) scale(.475)">${PALLA}</g>${c||''}`;
const ICONE={gol:PALLA,autogol:PALLA.replace('fill="#fff"','fill="#ff5263"'),rigore:PORTA+DISCO(),assegnato:PORTA+DISCO(),annullato:PALLA+CROCE,sbagliato:PORTA+DISCO()+CROCE,giallo:'<rect x="6" y="3" width="12" height="18" rx="1.800" fill="#ffd23f" transform="rotate(8 12 12)"/>',rosso:'<rect x="6" y="3" width="12" height="18" rx="1.800" fill="#ff3b4e" transform="rotate(8 12 12)"/>',cambio:'<path fill="#2fe07c" d="M7.500 2.500 13 9H9.700v11H5.300V9H2z"/><path fill="#ff4356" d="M16.500 21.500 11 15h3.300V4h4.400v11H22z"/>'};
const VOCE={gol:x=>x.assist?'assist '+x.assist:'Gol',autogol:()=>'Autogol',rigore:()=>'Gol su rigore',assegnato:()=>'Rigore assegnato',annullato:()=>'Gol annullato',sbagliato:x=>x.fuori?'Rigore fuori':x.portiere?'Rigore parato da '+x.portiere:'Rigore sbagliato',giallo:()=>'Ammonito',rosso:()=>'Espulso'};
/** Chronologie : l'équipe à domicile à gauche, l'autre à droite, la minute au milieu ; nos actions ressortent dans la couleur du club. */
function cronologia(m,l,titolo){const d=divise(m),testa=q=>`<span>${maglia(m[q],'p',d[q])}<b>${esc(m[q].n)}</b></span>`;let p=0;
 return`<div class="crono"><div class="testa">${testa('h')}${testa('a')}</div>`+[...l].reverse().map(x=>{const mio=m[x.q].id===CLUB.id,cambi=x.k==='cambio',B=n=>`<b${n.length>12?' class="s xs"':n.length>11?' class="s"':''}>${esc(n)}</b>`,min=cambi&&x.p===2&&x.m==="45'"?'Int.':x.m,nome=x.nome||m[x.q].n,t=VOCE[x.k]?.(x)||'',festa=datiFesta({tipo:x.k,m:m.id,q:x.q,nome:x.nome,min:x.m,cambi:x.cambi,portiere:x.portiere,fuori:x.fuori,punti:x.r}),prima=p&&x.p===1&&p>1;p=x.p;
  return(prima?'<div class="tempo"><span>Primo tempo</span></div>':'')+`<button class="mossa ${x.q} k-${x.k}${mio?' mia':''}" ${festa} aria-label="${esc(x.m+', '+m[x.q].n+', '+(cambi?x.cambi.map(c=>'entra '+c.e+', esce '+c.u).join('; '):t+' '+nome))}"><span class="min${x.m.length>5?' xl':''}">${esc(min)}${x.r?`<b>${x.r}</b>`:''}</span><span class="fatto"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONE[x.k]}</svg><span>${cambi?x.cambi.map(c=>`${B(c.e)}<small class="esce">${esc(c.u)}</small>`).join(''):`${B(nome)}<small>${esc(t)}</small>`}</span></span></button>`}).join('')+'</div>'}
const schede={};
async function chargerResume(id=E.detail){const m=M().find(x=>x.id===id);if(!m)return;try{const d=await json(ESPN+m.lg+'/summary?event='+m.id);
 const genre=k=>/^goal|penalty---scored/.test(k)?'Gol':/^own-goal/.test(k)?'Autogol':'',faits=azioni(d,m);nuoveAzioni(m,faits);
 const bt=q=>Object.fromEntries((d.boxscore?.teams?.find(t=>t.homeAway===q||t.team?.id===m[q==='home'?'h':'a'].id)?.statistics||[]).map(s=>[s.name,s.displayValue])),A=bt('home'),B=bt('away');
 const stats=[['possessionPct','Possesso palla (%)'],['totalShots','Tiri'],['shotsOnTarget','Tiri in porta'],['wonCorners','Calci d\'angolo'],['foulsCommitted','Falli'],['offsides','Fuorigioco'],['saves','Parate']].filter(([k])=>A[k]!=null&&B[k]!=null).map(([k,n])=>[n,A[k],B[k]]);
 const compo=['h','a'].map(q=>[q,(d.rosters||[]).find(r=>r.team?.id===m[q].id)]).filter(([,r])=>r?.roster?.length).map(([q,r])=>{const L=r.roster,ev=(d.keyEvents||[]).map(k=>[k.type?.type||'',k.participants?.map(p=>p.athlete?.id)||[],k.clock?.displayValue||'']),nm=j=>j.athlete?.shortName||j.athlete?.displayName||'',vus=new Set();
  const fiche=j=>{const id=j.athlete?.id,gol=ev.filter(([t,p])=>p[0]===id&&genre(t)==='Gol').length,cb=ev.find(([t,p])=>t==='substitution'&&p[1]===id),sort=j.subbedOut||!!cb;vus.add(j);
   const x=sort&&(cb?L.find(y=>y.athlete?.id===cb[1][0]):L.find(y=>y.subbedIn&&y.athlete?.displayName===j.subbedOutFor?.athlete?.displayName));
   return{n:j.jersey||'',nom:nm(j),pos:j.position?.displayName||'',gol,aut:ev.some(([t,p])=>p[0]===id&&genre(t)==='Autogol'),g:j.plays?.some(p=>p.yellowCard),r:j.plays?.some(p=>p.redCard),esce:sort?cb?.[2]||j.plays?.filter(p=>p.substitution).at(-1)?.clock?.displayValue||'':null,per:x&&!vus.has(x)?fiche(x):null}};
  const titolari=L.filter(j=>j.starter).map(fiche),altri=L.filter(j=>!j.starter&&j.subbedIn&&!vus.has(j)).map(fiche);
  return{q,n:court(r.team.displayName),f:r.formation||'',j:titolari,altri,panca:L.filter(j=>!j.starter&&!vus.has(j)).map(nm)}});
 E.resume={id:m.id,faits,stats,compo,pre:m.etat==='pre'?dossier(d,m):null}}catch(e){if(E.detail===m.id&&E.resume?.id!==m.id)E.resume={id:m.id,err:1}}if(E.detail===m.id||E.vue==='accueil')rendre()}

// --- avis et widget : réglés ici, exécutés par le téléphone même quand l'app est fermée ---
const leggiAvvisi=()=>{try{E.av=JSON.parse(window.Pont.avvisi())}catch(e){E.av=null}};
window.__avvisi=()=>{leggiAvvisi();rendre()};
const imposta=o=>{window.Pont.imposta(JSON.stringify(o));setTimeout(window.__avvisi,250)};
const invito=()=>E.av&&!E.av.on&&reg('avvisiNo','')!=='1'?`<div class="info maj"><span>Vuoi un avviso prima delle partite e a ogni gol?</span><span class="due"><button data-attiva>Attiva</button><button class="no" data-rifiuta>No</button></span></div>`:'';
const VOCI=[['prima','Promemoria della partita','Orario e canale TV nel tuo paese'],['formazioni','Formazioni ufficiali','Appena escono, circa un\'ora prima'],['gol','Gol e cartellini rossi','In diretta, delle due squadre'],['finale','Risultato finale','Al fischio finale, con i marcatori'],['gioco','Chi è? La sfida del giorno','Ogni mattina alle 8, cinque nuove domande']];
V.avvisi=()=>{const a=E.av;let h='<button class="retour" data-retour>‹ Indietro</button><h2 style="margin-top:14px">Avvisi</h2>';if(!a)return h+'<p class="dim">Gli avvisi non sono disponibili.</p>';
 const att=a.on&&a.permesso,sw=(k,t,d,v,dis)=>`<label class="tv voce${dis?' spento':''}"><span>${t}${d?`<br><span class="dim petit">${d}</span>`:''}</span><input type="checkbox" role="switch" data-voce="${k}"${v?' checked':''}${dis?' disabled':''}></label>`;
 h+=sw('on','<b>Ricevi gli avvisi</b>','',att);if(a.on&&!a.permesso)h+=`<div class="info maj"><span>Android blocca le notifiche di questa app.</span><button data-permesso>Consenti</button></div>`;
 h+=VOCI.filter(([k])=>k in a).map(([k,t,d])=>sw(k,t,d,a[k],!att)+(k==='prima'&&att&&a.prima?'<div class="quando"><span class="dim petit">Ricordamelo</span>'+choix([['15','15 min prima'],['30','30 min prima'],['60','1 ora prima'],['180','3 ore prima'],['1440','1 giorno prima']],String(a.anticipo),'anticipo')+'</div>':'')).join('');
 if(att){
  if(!a.batteria)h+=`<div class="info maj"><span>Per ricevere i gol in tempo, permetti all'app di lavorare in background: alcuni telefoni la bloccano.</span><button data-batteria>Permetti</button></div>`;
  h+='<p class="dim petit">Durante la partita il punteggio resta nella barra delle notifiche. È il telefono che controlla la partita: un gol può arrivare con un minuto di ritardo.</p><button class="lien" data-prova>Invia un avviso di prova</button>'}
 return h+`<h3>Canale TV mostrato</h3>${paese()}<h2>Widget</h2><p>Prossima partita, orario, canale e punteggio sulla schermata del telefono.</p>`+(a.widget?'<button class="apri" data-widget>Aggiungi il widget</button>':'<p class="dim petit">Tieni premuto sulla schermata del telefono, scegli Widget, poi '+esc('Tutto '+CLUB.nom)+'.</p>')};
const paese=()=>`<select id="pays" aria-label="Il mio paese">${PAYS.map(p=>`<option value="${p}"${p===E.pays?' selected':''}>${PAYS_IT[p]}</option>`).join('')}</select>`;
/** Donne au téléphone de quoi écrire les avis : pays, chaînes habituelles, noms et maillots. */
let trasmesso='';
function trasmetti(){if(!D.matchs)return;const squadre={},cambi={};for(const m of M()){const v=divise(m);if(v.cambio&&m.etat!=='post')cambi[m.id]={a:v.a[0],b:v.a[1],k:v.a[2]}}for(const m of M())for(const t of[m.h,m.a])if(t.id&&!squadre[t.id]){const[a,b,k]=couleurs(t);squadre[t.id]={n:t.n,a,b,k}}
 const hab={};for(const l in COMP){const c=D.hab?.v?.[E.pays]?.[COMP[l]];if(c)hab[l]=c}const j=JSON.stringify({pays:E.pays,hab,squadre,cambi});if(j!==trasmesso){trasmesso=j;try{window.Pont.salva(j)}catch(e){}}}
/** Match demandé par un avis ou par le widget. */
window.__partita=()=>{try{E.apri=window.Pont.partita()||E.apri}catch(e){}apriPartita()};
function apriPartita(){if(E.apri==='gioco'){E.apri='';E.art=E.detail=null;E.avvisi=false;E.vue='accueil';rendre();return gioca()}if(!E.apri||!M().some(m=>m.id===E.apri))return;E.art=null;E.avvisi=false;E.y=0;E.detail=E.apri;E.apri='';film=Date.now();rendre();scrollTo(0,0);chargerResume()}

const bandeau=()=>E.maj?`<div class="info maj"><span>${E.scarica?'Il download parte nel browser. Alla fine apri il file e tocca «Installa».':'È uscita una nuova versione dell\'app, da installare una volta.'}</span><button data-maj>${E.scarica?'Riprova':'Scarica'}</button></div>`:'';
const scelti={};
function rendre(){osserva(enCours()||M().find(x=>visti[x.id]?.etat==='in'));const v=E.art?'article':E.detail?'detail':E.avvisi?'avvisi':E.vue,html=(E.art||E.detail||E.avvisi||E.vue==='accueil'?'':bandeau())+V[v]();if(rendre.dernier?.replace(/mg\d+/g,'')!==html.replace(/mg\d+/g,'')){const px=[...document.querySelectorAll('.puces')].map(x=>[x.innerHTML.length,x.scrollLeft]);$('#vue').innerHTML=rendre.dernier=html;Tavola.dipingi();document.querySelectorAll('.puces').forEach((x,i)=>{const p=px.find((y,j)=>y[0]===x.innerHTML.length)||px[i];if(p)x.scrollLeft=p[1];
  // Le choix actif reste visible quand il change ou quand la rangée apparaît.
  const at=x.querySelector('[aria-pressed=true]'),k=x.textContent;if(at&&scelti[k]!==at.textContent){scelti[k]=at.textContent;const l=at.offsetLeft-x.offsetLeft;if(l<x.scrollLeft+16||l+at.offsetWidth>x.scrollLeft+x.clientWidth-16)x.scrollLeft=l-(x.clientWidth-at.offsetWidth)/2}});anima(v)}
 const camp=$('#campana').classList,att=!!(E.av?.on&&E.av.permesso);camp.toggle('attiva',att);camp.toggle('spenta',!!E.av&&!att);
 $('#cerca').hidden=v!=='news';$('#arc').setAttribute('aria-pressed',E.arc);
 $('#onglets').innerHTML=ONGLETS.map(([k,n,d])=>`<button data-aller="${k}"${k===E.vue?' aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}</button>`).join('');
 const t=D.matchs?.t,m=v==='detail'?M().find(x=>x.id===E.detail):v==='accueil'?enCours():null,vivo=m?.etat==='in'&&!erreurs.has('matchs');
 // L'en-tête porte toujours le nom de l'app ; c'est la barre du bas, en doré, qui dit où l'on est. Pendant un match, la minute remplace l'état.
 const e=$('#diretta'),tx=vivo?(/^\d/.test(phase(m))?'In diretta, '+phase(m):phase(m)):'';e.hidden=!vivo;if(e.textContent!==tx)e.textContent=tx;
 $('#etat').hidden=vivo;$('#etat').textContent=charge?'Aggiornamento…':erreurs.size&&t?(navigator.onLine===false?'Offline, dati: ':'Dati parziali, ')+ilya(t):t?'Aggiornato '+ilya(t):''}

// --- rythme : direct 30 s, classements 5 min les soirs de match, le reste plus rarement ---
/** Tirer la page vers le bas l'actualise : la pastille descend avec le doigt, puis tourne jusqu'à la fin de la mise à jour. */
const TIRO=64;let tiro=null,giroDa=0,fineGiro=0;
const pastiglia=(y,c)=>{const t=$('#tira');t.className=c||'';t.style.setProperty('--y',y+'px');t.style.setProperty('--g',Math.round(y*3.6)+'deg');t.style.opacity=Math.min(1,y/34)};
function sincro(){if(!giroDa)return;clearTimeout(fineGiro);const t=Date.now()-giroDa;
 if((charge>0&&t<15e3)||t<700){fineGiro=setTimeout(sincro,charge>0?500:700-t);return}giroDa=0;pastiglia(0,'torna')}
function aggiorna(){giroDa=Date.now();pastiglia(112,'gira');direct=0;actualiser(true);battement();if(E.detail)chargerResume();sincro()}
addEventListener('touchstart',e=>{tiro=e.touches.length===1&&scrollY<=0&&!giroDa&&$('#gioco').hidden?{x:e.touches[0].clientX,y:e.touches[0].clientY,d:0,si:false}:null},{passive:true});
addEventListener('touchmove',e=>{if(!tiro)return;const x=e.touches[0].clientX-tiro.x,y=e.touches[0].clientY-tiro.y;
 // Le premier mouvement décide : vers le bas on tire ; vers le haut ou de côté, la page défile comme d'habitude.
 if(!tiro.si){if(Math.abs(x)<6&&Math.abs(y)<6)return;if(y<=0||Math.abs(x)>y||scrollY>0||e.touches.length>1){tiro=null;return}tiro.si=true}
 if(e.cancelable)e.preventDefault();tiro.d=Math.max(0,Math.min(118,(y-6)*.5));pastiglia(tiro.d,tiro.d>=TIRO?'pronta':'')},{passive:false});
const lascia=e=>{if(!tiro)return;const t=tiro;tiro=null;if(!t.si)return;if(e.type==='touchend'&&t.d>=TIRO)aggiorna();else pastiglia(0,'torna')};
addEventListener('touchend',lascia);addEventListener('touchcancel',lascia);
const erreurs=new Set(),dernier={};let charge=0,occupe={};
const min=6e4,TACHES={matchs:[chargerMatchs,20,20],sa:[()=>chargerTable('sa','ita.1'),30,5],europe:[chargerEurope,60,5],stats:[chargerStats,120,10],coppa:[chargerCoppa,360,60],guide:[chargerGuide,60,30],news:[chargerNews,10,10],videos:[chargerVideos,30,15],rosa:[chargerRosa,60,30],voti:[chargerVoti,30,30],arbitri:[chargerArbitri,60,60],probabili:[chargerProbabili,30,30],stagione:[chargerStagione,360,360]};
async function tache(k){if(occupe[k])return;const avant=europe().join();occupe[k]=1;charge++;dernier[k]=Date.now();rendre();try{await TACHES[k][0]();erreurs.delete(k);}catch(e){erreurs.add(k)}occupe[k]=0;charge--;
 // Le club a changé de coupe d'Europe : classement et buteurs suivent tout de suite.
 if((k==='matchs'&&europe().join()!==(D.europe?.v||[]).join())||(k==='europe'&&europe().join()!==avant)){tache('europe');tache('stats')}
 sincro();if(k==='matchs'||k==='guide')trasmetti();if(k==='matchs')apriPartita();rendre()}
function actualiser(force){if(document.hidden)return;const vif=!!enCours();for(const k in TACHES){const d=TACHES[k][vif?2:1]*min;if(force||(age(k)>d&&Date.now()-(dernier[k]||0)>(D[k]?Math.min(d,2*min):1e4)))tache(k)}sincro()}
let direct=0,film=0;
async function battement(){if(document.hidden)return;const m=enCours();if(m&&Date.now()-direct>28e3){direct=Date.now();try{await chargerDirect(m);const n=M().find(x=>x.id===m.id);if(n?.etat==='post')for(const k of['sa','europe','stats','coppa'])tache(k)}catch(e){}}
 const x=E.detail&&M().find(y=>y.id===E.detail);if((x?.etat==='in'||x?.etat==='pre'&&Date.parse(x.date)-Date.now()<54e5)&&Date.now()-film>58e3){film=Date.now();chargerResume()}else if(!E.detail&&m&&E.vue==='accueil'&&Date.now()-film>58e3){film=Date.now();chargerResume(m.id)}rendre()}
addEventListener('online',()=>{direct=0;actualiser()});setInterval(()=>{if([...erreurs].some(k=>!D[k]))actualiser()},12e3);setInterval(battement,1e4);setInterval(()=>actualiser(),min);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){direct=0;actualiser();battement();nouvelleVersion()}});

function aller(v){E.vue=v;E.avvisi=false;E.detail=E.art=null;E.nb=40;rendre();scrollTo(0,0)}
window.retour=()=>{if(Rivivi.chiudi())return true;if(!$('#gioco').hidden){Gioco.indietro();return true}if(E.art){E.art=null;rendre();scrollTo(0,E.ya||0);return true}if(E.detail){E.detail=null;rendre();scrollTo(0,E.y||0);return true}if(E.avvisi){E.avvisi=false;rendre();scrollTo(0,0);return true}if(E.vue==='news'&&(E.q||E.arc)){E.q=$('#q').value='';E.arc=false;E.nb=40;rendre();return true}if(E.vue!=='accueil'){aller('accueil');return true}return false};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.festa){festa(JSON.parse(d.festa))}else if('attiva'in d||'permesso'in d)imposta({on:true});else if('rifiuta'in d){noter('avvisiNo','1');rendre()}else if('batteria'in d)window.Pont.batteria();else if('prova'in d)window.Pont.prova();else if('widget'in d)window.Pont.widget();else if(d.anticipo)imposta({anticipo:+d.anticipo});else if(b.id==='campana'){leggiAvvisi();E.art=E.detail=null;E.avvisi=!E.avvisi;rendre();scrollTo(0,0)}
 else if('maj'in d){E.scarica=1;window.Pont.mettreAJour(NOM_DEPOT,CLUB.apk);rendre()}else if('gioca'in d)gioca();else if('rivivi'in d){const m=M().find(m=>m.id===E.detail);if(m&&E.resume?.id===m.id)Rivivi.apri(m,E.resume.faits)}else if(d.aller)aller(d.aller);else if(d.video)window.Pont.video(d.video);else if(d.page)window.Pont.ouvrir(d.page);else if(d.art){const a=tous().find(x=>x.u===d.art);if(a){E.ya=scrollY;E.art=a;rendre();scrollTo(0,0);if(!a.c||a.c.length<4)lireArticle(a)}}else if(d.match){if(E.detail===d.match)return;E.y=scrollY;E.detail=d.match;film=Date.now();rendre();scrollTo(0,0);chargerResume()}else if('retour'in d)retour();
 else if(d.ordine){E.ordine=d.ordine;rendre()}else if(d.gio){E.gio=E.gio===d.gio?'':d.gio;rendre();if(E.gio&&!ARCH.mois)listeMois().then(l=>l[0]&&chargerMois(l[0])).then(()=>E.vue==='rosa'&&rendre())}else if(d.parla){E.arc=false;E.site='';E.q=$('#q').value=d.parla;E.nb=40;aller('news');chercherPartout()}else if(d.comp!==undefined){E.comp=d.comp;rendre()}else if(d.mois!==undefined){if(d.mois){E.mois=d.mois;rendre()}}else if(d.tv){E.tv=d.tv;rendre()}else if(d.table){E.table=d.table;rendre()}else if(d.lega){E.lega=d.lega;rendre()}else if(d.turno){E.turno=d.turno;rendre()}else if(b.id==='arc'){E.arc=!E.arc;E.am=E.as=E.ag='';E.nb=40;if(E.arc)ouvrirArchive();else rendre()}else if(d.am!==undefined){E.nb=40;choisirMois(d.am)}else if(d.as!==undefined){E.as=E.as===d.as?'':d.as;E.ag='';E.nb=40;rendre()}else if(d.ag!==undefined){E.ag=E.ag===d.ag?'':d.ag;E.nb=40;rendre()}else if(d.site!==undefined){E.site=d.site;E.nb=40;rendre()}else if('plus'in d){E.nb+=40;rendre()}
 else if(b.id==='casa')aller('accueil')});
let att=0;$('#q').addEventListener('input',e=>{clearTimeout(att);att=setTimeout(()=>{E.q=e.target.value.trim();E.nb=40;rendre();if(E.q.length>1&&E.site!=='+')chercherPartout()},250)});$('#cerca').addEventListener('submit',e=>{e.preventDefault();$('#q').blur()});
document.addEventListener('change',e=>{if(e.target.id==='pays'){E.pays=e.target.value;noter('pays',E.pays);trasmetti();rendre()}else if(e.target.dataset?.voce)imposta({[e.target.dataset.voce]:e.target.checked})});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.remove()},true);
let derniereVersion=0;
/** Cherche une nouvelle version, au plus une fois toutes les 2 minutes. */
async function nouvelleVersion(){if(Date.now()-derniereVersion<12e4)return;derniereVersion=Date.now();try{const v=window.Pont.version(),r=await json('https://github.com/'+NOM_DEPOT+'/releases/latest/download/version.json'),n=+r.version;if(!v||!(n>v))return;
 // Mêmes besoins qu'aujourd'hui : on prend juste les nouvelles pages. Sinon il faut réinstaller l'app, et le bandeau le propose.
 if(r.livello&&r.livello===window.Pont.livello?.())window.Pont.prendiPagine();else{E.maj=n;rendre()}}catch(e){}}
/** Nouvelles pages prêtes : on les montre dès que personne ne touche l'écran, sans quitter ce qui est affiché. Jamais pendant un match ou une animation. */
let tocco=Date.now(),attesaPagine=0;for(const e of['touchstart','scroll','input'])addEventListener(e,()=>{tocco=Date.now()},{passive:true,capture:true});
window.__pagine=()=>{clearInterval(attesaPagine);attesaPagine=setInterval(()=>{if(document.hidden||Date.now()-tocco<8e3||enCours()||inScena||giroDa||E.art||E.q||!$('#gioco').hidden)return;clearInterval(attesaPagine);
 try{sessionStorage.setItem('ripresa',JSON.stringify({t:Date.now(),y:scrollY,e:{vue:E.vue,detail:E.detail,avvisi:E.avvisi,table:E.table,turno:E.turno,lega:E.lega,comp:E.comp,mois:E.mois,ordine:E.ordine,site:E.site,tv:E.tv}}))}catch(e){}window.Pont.mostraPagine()},1e3)};
let ripresa=null;try{const r=JSON.parse(sessionStorage.getItem('ripresa'));sessionStorage.removeItem('ripresa');if(r&&Date.now()-r.t<2e4){Object.assign(E,r.e);ripresa=r}}catch(e){}
document.title='Tutto '+CLUB.nom;$('#club').innerHTML='<small>Tutto</small> '+CLUB.nom;
// Après une mise à jour de l'app, les données gardées en mémoire peuvent être d'un ancien format : on relit tout.
// GitHub sert parfois l'ancien fichier pendant cinq minutes : on relit donc l'effectif une seconde fois un peu plus tard.
try{const v=String(window.Pont.version());if(reg('versione','')!==v){for(const k in D)D[k].t=0;noter('versione',v);setTimeout(()=>tache('rosa'),36e4)}}catch(e){}
Tavola.fondo();addEventListener('resize',()=>{Tavola.fondo();Tavola.stringi()});document.fonts.load('20px Dela','A').then(Tavola.stringi);
leggiAvvisi();window.__partita();rendre();trasmetti();if(ripresa){scrollTo(0,ripresa.y);if(E.detail)chargerResume()}actualiser();battement();try{window.Pont.avviata()}catch(e){}nouvelleVersion();setInterval(nouvelleVersion,18e5);
