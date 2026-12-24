'use strict';
// Sources, lecture et mise en forme des données. Rien ici ne touche à l'affichage.
const ESPN='https://site.api.espn.com/apis/site/v2/sports/soccer/',ESPN2='https://site.api.espn.com/apis/v2/sports/soccer/',BRUT='https://raw.githubusercontent.com/'+NOM_DEPOT,DEPOT=BRUT+'/main/';
const COMP={'ita.1':'Serie A','uefa.champions':'Ligue des champions','uefa.europa':'Ligue Europa','uefa.europa.conf':'Ligue Conférence','uefa.champions_qual':'Ligue des champions','uefa.europa_qual':'Ligue Europa','uefa.europa.conf_qual':'Ligue Conférence','ita.coppa_italia':'Coppa Italia','ita.super_cup':"Supercoupe d'Italie"};
const PAYS=['France','Italie','Russie','Norvège','Danemark','Suède','Suisse','Roumanie','Pays-Bas','Pologne','Allemagne','Espagne','Portugal'];
const SITES=[...CLUB.sites].sort((a,b)=>a[0].localeCompare(b[0],'it',{sensitivity:'base',numeric:true}));
const COURTS={'AFC Bournemouth':'Bournemouth','RB Salzburg':'Salzburg',Internazionale:'Inter','AC Milan':'Milan','AS Roma':'Roma','Paris Saint-Germain':'Paris SG','Borussia Dortmund':'Dortmund','Feyenoord Rotterdam':'Feyenoord','Bayern Munich':'Bayern','Manchester United':'Man. United','Manchester City':'Man. City','Slovan Bratislava':'Slovan','FC Porto':'Porto','VfB Stuttgart':'Stuttgart','LASK Linz':'LASK','Shakhtar Donetsk':'Shakhtar','Hellas Verona':'Verona','TBD Home':'Da definire','TBD Away':'Da definire'};
// Affichage en italien ; les clés françaises restent celles du guide TV.
const COMP_IT={'ita.1':'Serie A','uefa.champions':'Champions League','uefa.europa':'Europa League','uefa.europa.conf':'Conference League','uefa.champions_qual':'Champions League, preliminari','uefa.europa_qual':'Europa League, preliminari','uefa.europa.conf_qual':'Conference League, preliminari','ita.coppa_italia':'Coppa Italia','ita.super_cup':'Supercoppa Italiana'};
const PAYS_IT={France:'Francia',Italie:'Italia',Russie:'Russia','Norvège':'Norvegia',Danemark:'Danimarca','Suède':'Svezia',Suisse:'Svizzera',Roumanie:'Romania','Pays-Bas':'Paesi Bassi',Pologne:'Polonia',Allemagne:'Germania',Espagne:'Spagna',Portugal:'Portogallo'};
// Couleurs des maillots : [principale, seconde, motif] ; r = rayures, m = moitiés, c = cerceaux, u = uni avec col et manches.
const MAILLOTS={Bournemouth:['#da020e','#000','r'],Ferencvaros:['#0a8a4a','#fff','r'],'NEC Nijmegen':['#c8102e','#0a7a3c','u'],'Union St.-Gilloise':['#ffdd00','#0a3ea0','u'],'AZ Alkmaar':['#d8102a','#fff','u'],Olympiacos:['#d8102a','#fff','r'],'TSG Hoffenheim':['#1961b5','#fff','u'],Besiktas:['#fff','#000','u'],Salzburg:['#fff','#e0102a','u'],
 'Crystal Palace':['#1b458f','#c4122e','r'],Anderlecht:['#fff','#5a2d8c','u'],'Viktoria Plzen':['#d8102a','#0a3ea0','r'],'Stade Rennais':['#d8102a','#000','u'],Lyon:['#fff','#d8102a','u'],Celtic:['#fff','#0a8a4a','c'],'Real Sociedad':['#0a5bb5','#fff','r'],'Levski Sofia':['#0a4fa3','#fff','u'],Sunderland:['#e0102a','#fff','r'],
 'Dinamo Zagreb':['#0a4fa3','#fff','u'],'NK Celje':['#ffd800','#0a4fa3','u'],'Omonia Nicosia':['#0a8a4a','#fff','u'],'OFI Crete':['#000','#fff','u'],'Jagiellonia Bialystok':['#ffd800','#e0102a','r'],'Lech Poznan':['#0a4fa3','#fff','u'],'Sparta Prague':['#7d1722','#fff','u'],'Celta Vigo':['#8ac3ee','#fff','u'],'SK Sturm Graz':['#000','#fff','u'],Lillestrom:['#ffd800','#000','u'],"Hapoel Be'er":['#e0102a','#fff','u'],
 Inter:['#0a5bd3','#000','r'],Milan:['#d8102a','#000','r'],Juventus:['#fff','#000','r'],Lazio:['#86cdf5','#fff','u'],Roma:['#8c1d2f','#f3b43f','u'],Napoli:['#12a0e0','#fff','u'],Atalanta:['#1c6cc4','#000','r'],
 Fiorentina:['#5b2a91','#fff','u'],Bologna:['#a81e2d','#152c55','r'],Torino:['#7d1722','#fff','u'],Genoa:['#b3122a','#0e2350','m'],Udinese:['#fff','#000','r'],Cagliari:['#b3122a','#0e2350','m'],Como:['#1c4fa3','#fff','u'],Lecce:['#ffdd00','#d5121e','r'],
 Parma:['#fff','#000','u'],Sassuolo:['#00a34f','#000','r'],Monza:['#e0102a','#fff','u'],Venezia:['#101010','#f08023','u'],Frosinone:['#ffd800','#0a4fa3','u'],Cremonese:['#c8102e','#a9abb0','r'],Palermo:['#f5b3cc','#000','u'],Verona:['#0b3b8c','#ffd400','u'],Pisa:['#0b3b8c','#000','r'],
 Sampdoria:['#1555a8','#fff','c'],Empoli:['#0a5bb5','#fff','u'],Bari:['#fff','#d5121e','u'],Mantova:['#fff','#d8102a','u'],
 'Real Madrid':['#fff','#d9b14a','u'],Barcelona:['#a50044','#0b4ea2','r'],'Atlético Madrid':['#d5202f','#fff','r'],'Real Betis':['#0a9b4b','#fff','r'],Villarreal:['#ffe14d','#0b4ea2','u'],'Athletic Club':['#e0102a','#fff','r'],'Paris SG':['#0b2a5b','#d8102a','u'],Lille:['#d8102a','#14264f','u'],Lens:['#ffd400','#d8102a','u'],Marseille:['#fff','#2faee0','u'],Monaco:['#e0102a','#fff','m'],
 Liverpool:['#c8102e','#fff','u'],Arsenal:['#e0102a','#fff','u'],'Man. City':['#7fbfea','#fff','u'],'Man. United':['#d8202c','#000','u'],Chelsea:['#0a44a8','#fff','u'],'Aston Villa':['#701c3c','#a3c8ee','u'],'Tottenham Hotspur':['#fff','#14214d','u'],'Newcastle United':['#fff','#000','r'],
 Bayern:['#dc0a2d','#fff','u'],Dortmund:['#ffe000','#000','u'],Stuttgart:['#fff','#e0102a','c'],'RB Leipzig':['#fff','#dc0a3c','u'],'Bayer Leverkusen':['#e0102a','#000','u'],Sporting:['#0a8a4a','#fff','c'],'Sporting CP':['#0a8a4a','#fff','c'],Porto:['#1555b5','#fff','r'],Benfica:['#e0102a','#fff','u'],
 'Club Brugge':['#0a62b5','#000','r'],Feyenoord:['#e0102a','#fff','m'],'PSV Eindhoven':['#e0102a','#fff','r'],Ajax:['#fff','#d2122e','u'],Galatasaray:['#fdb912','#a32638','m'],Fenerbahce:['#ffed00','#14264f','r'],'AEK Athens':['#ffd800','#000','u'],Shakhtar:['#f58220','#000','r'],Slovan:['#6cc0ee','#fff','u'],
 'Slavia Prague':['#e0102a','#fff','m'],LASK:['#000','#fff','r'],'Bodo/Glimt':['#ffe000','#000','u'],'Viking FK':['#14264f','#fff','u']};
/** Un score venu d'une source : quelques caractères sans balise possible. */
const cifra=s=>s==null?s:String(s).replace(/[^\w+\-., ]/g,'').slice(0,8);
const court=n=>COURTS[n]||n||'?';

// --- réseau : le téléphone télécharge, puis rappelle __recu ---
const attente={};let numero=0;
window.__recu=(id,texte)=>{const f=attente[id];delete attente[id];if(f)f(texte)};
const lire=url=>new Promise((ok,ko)=>{const id=++numero;const t=setTimeout(()=>{delete attente[id];ko(Error('délai dépassé'))},35000);
 attente[id]=x=>{clearTimeout(t);x===null?ko(Error('injoignable')):ok(x)};window.Pont.lire(id,url)});
const json=async u=>JSON.parse(await lire(u));

// --- mémoire : la dernière version connue s'affiche tout de suite, même hors connexion ---
const D={};
// Coupes d'Europe : aucune n'est fixée d'avance, l'app regarde chaque jour où le club est engagé.
const EUROPE=['uefa.champions','uefa.europa','uefa.europa.conf'],QUALIF=EUROPE.map(l=>l+'_qual');
const CLES=['matchs','sa','sonde','europe',...EUROPE,'coppa','stats','news','guide','hab','videos','rosa','stagione','voti','teste','arbitri','probabili'];
for(const k of CLES)try{const v=JSON.parse(localStorage.getItem('d_'+k));if(v)D[k]=v}catch(e){}
// Si la liste des sites a changé (mise à jour de l'app), les news en mémoire sont à recharger tout de suite.
try{const s=SITES.join()+' 2';if(localStorage.getItem('sites')!==s){if(D.news){D.news.t=0;(D.news.v||[]).forEach(a=>delete a.c)}localStorage.setItem('sites',s)}}catch(e){}
function garder(k,v){D[k]={t:Date.now(),v};try{localStorage.setItem('d_'+k,JSON.stringify(D[k]))}catch(e){}}
const age=k=>D[k]?Date.now()-D[k].t:Infinity;

// --- matchs ---
function match(e,lg){const c=e.competitions[0],st=(c.status||e.status||{}),ty=st.type||{};
 const eq=q=>{const x=c.competitors.find(y=>y.homeAway===q)||{},s=x.score;return{id:x.team?.id,n:court(x.team?.displayName),ab:x.team?.abbreviation||'',c:x.team?.color,s:cifra(s&&typeof s==='object'?s.displayValue:s),p:cifra(x.shootoutScore)}};
 const m={id:e.id,lg,date:e.date,sur:c.timeValid!==false,h:eq('home'),a:eq('away'),etat:ty.state||'pre',st:ty.name||'',min:st.displayClock||'',lieu:c.venue?.fullName||'',tour:(e.season?.slug||'').replace(/^finals$/,'final')};
 if(c.details)m.faits=c.details.filter(d=>(d.scoringPlay||d.redCard||d.yellowCard)&&!d.shootout).map(d=>({m:d.clock?.displayValue||'',eq:d.team?.id,j:d.athletesInvolved?.[0]?.shortName||'',g:!!d.scoringPlay,y:!d.scoringPlay&&!d.redCard,p:!!d.penaltyKick,csc:!!d.ownGoal}));
 return m}
const parDate=(x,y)=>x.date<y.date?-1:x.date>y.date?1:0;
/** Saison d'une date : de juillet à juin, désignée par son année de départ. */
const saison=d=>{const x=new Date(d);return x.getFullYear()-(x.getMonth()<6?1:0)};
/** Dès que les matchs de la nouvelle saison sont connus et qu'elle a commencé, l'ancienne disparaît. */
const garderSaison=l=>{const s=saison(Date.now());return l.some(m=>saison(m.date)>=s)?l.filter(m=>saison(m.date)>=s):l};
const joue=l=>(D.matchs?.v||[]).some(m=>m.lg===l);
/** Coupes d'Europe disputées cette saison, et toutes les compétitions du club. */
const europe=()=>EUROPE.filter(joue),comps=()=>['ita.1',...QUALIF.filter(joue),...europe(),'ita.coppa_italia','ita.super_cup'];
function fusion(nouveaux){const t=new Map((D.matchs?.v||[]).map(m=>[m.id,m]));for(const m of nouveaux){const v=t.get(m.id);t.set(m.id,{...m,faits:m.faits||v?.faits,h:{...m.h,c:m.h.c||v?.h.c},a:{...m.a,c:m.a.c||v?.a.c}})}return garderSaison([...t.values()].sort(parDate))}
async function chargerMatchs(){const sonder=age('sonde')>864e5,r=await Promise.allSettled((sonder?['ita.1',...QUALIF,...EUROPE,'ita.coppa_italia','ita.super_cup']:comps()).flatMap(l=>['','?fixture=true'].map(async s=>(await json(ESPN+l+'/teams/'+CLUB.id+'/schedule'+s)).events.map(e=>match(e,l)))));
 const ok=r.filter(x=>x.status==='fulfilled');if(!ok.length)throw r[0].reason;garder('matchs',fusion(ok.flatMap(x=>x.value)));if(sonder&&ok.length===r.length)garder('sonde',1);const m=enCours();if(m)try{await chargerDirect(m)}catch(e){}}
const jourUS=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(new Date(d)).replace(/-/g,'');
async function chargerDirect(m){const e=(await json(ESPN+m.lg+'/scoreboard?dates='+jourUS(m.date))).events.find(x=>x.id===m.id);if(e)garder('matchs',fusion([match(e,m.lg)]))}
/** Le match en cours, ou celui qui va commencer ou vient de finir sans que l'on ait son résultat. */
const enCours=()=>(D.matchs?.v||[]).find(m=>m.etat==='in'||(m.etat==='pre'&&m.sur&&!/POSTPONED|CANCEL/.test(m.st)&&Date.now()>Date.parse(m.date)-6e5&&Date.now()<Date.parse(m.date)+4*36e5));

// --- classements et buteurs ---
async function chargerTable(k,l){const en=(await json(ESPN2+l+'/standings')).children[0].standings.entries;
 garder(k,en.map(x=>{const s=Object.fromEntries(x.stats.map(y=>[y.name,y.displayValue]));return{id:x.team.id,n:court(x.team.displayName),r:+s.rank,j:cifra(s.gamesPlayed),v:cifra(s.wins),nu:cifra(s.ties),d:cifra(s.losses),df:s.pointDifferential,gf:s.pointsFor,gs:s.pointsAgainst,pt:cifra(s.points),z:x.note?.description||''}}).sort((a,b)=>a.r-b.r))}
async function chargerEurope(){const l=europe(),r=await Promise.allSettled(l.map(x=>chargerTable(x,x)));if(l.length&&r.every(x=>x.status==='rejected'))throw r[0].reason;garder('europe',l)}
async function chargerStats(){const r={};await Promise.all(['ita.1',...europe(),'ita.coppa_italia'].map(async l=>{let S;try{S=(await json(ESPN+l+'/statistics')).stats||[]}catch(e){if(l==='ita.coppa_italia')return;throw e}for(const c of S){
 const t=c.leaders.map(x=>({j:x.athlete.displayName,e:court(x.athlete.team?.displayName),i:x.athlete.team?.id===CLUB.id,v:x.value}));r[l+(c.name==='goalsLeaders'?'_b':'_p')]={top:t.slice(0,15),inter:t.filter(x=>x.i)}}}));garder('stats',r)}
function moisCoppa(){const s=D.matchs?.v?.find(m=>m.lg==='ita.1')?.date.slice(0,4)||new Date().getFullYear();const tutti=[...['08','09','10','11','12'].map(m=>s+m),...['01','02','03','04','05'].map(m=>+s+1+m)];
 // Les premiers tours, une fois connus et joués, ne changent plus : on ne redemande que le mois passé et les suivants.
 const v=D.coppa?.v||[],noti=v.some(m=>m.tour==='preliminary-round')&&v.some(m=>m.tour==='second-round'),da=new Date(Date.now()-20*864e5).toISOString().slice(0,7).replace('-','');return noti?tutti.filter(m=>m>=da):tutti}
async function chargerCoppa(){try{garder('teste',JSON.parse(await lire(DEPOT+'coppa.json')))}catch(e){}const r=await Promise.allSettled(moisCoppa().map(async m=>(await json(ESPN+'ita.coppa_italia/scoreboard?dates='+m)).events.map(e=>match(e,'ita.coppa_italia'))));
 const ok=r.filter(x=>x.status==='fulfilled');if(!ok.length)throw r[0].reason;const t=new Map((D.coppa?.v||[]).map(m=>[m.id,m]));ok.flatMap(x=>x.value).forEach(m=>t.set(m.id,m));garder('coppa',garderSaison([...t.values()].sort(parDate)))}

// --- guide TV ---
async function chargerGuide(){garder('guide',JSON.parse(await lire(DEPOT+CLUB.dossier+'guide.json')));try{garder('hab',JSON.parse(await lire(DEPOT+'habituels.json')))}catch(e){if(!D.hab)garder('hab',await(await fetch('habituels.json')).json())}}
/** Chaînes d'un match dans un pays : {sur:[noms], hab:'nom', redif:[...]} */
function chaines(m,p){const l=D.guide?.v?.matchs?.[m.date]?.pays?.[p]||[];return{sur:[...new Set(l.filter(x=>x.direct).map(x=>x.chaine))],redif:l.filter(x=>!x.direct),hab:D.hab?.v?.[p]?.[COMP[m.lg]]||''}}

// --- vidéos officielles (chaînes YouTube du club, de la Serie A et, en Europe, de l'adversaire) ---
// a : numéro de l'adversaire dont vient la vidéo ; y : 1 si elle ne se lit que sur YouTube.
const YT=CLUB.yt;
const VOULU=/highlight|sintesi|\bgol\b|\bgoals?\b|\d+\s?[-–]\s?\d+/i,EXCLU=/women|femminile|primavera|\bunder\b|\bu\d\d\b|youth|classic|press conference|conferenza|\blive\b|pre.?match|penalty shot|futuro|serie [cd]\b/i;
/** Archives republiées : la saison écrite dans le titre n'est pas celle de la publication. */
const ancienne=v=>[...v.t.matchAll(/\b((?:19|20)?\d\d)\/(\d\d)\b/g)].some(([,a,b])=>{const n=+a+(a.length===2?2000:0),e=new Date(v.d).getFullYear()-n;return(n+1)%100===+b&&e!==0&&e!==1});
if(D.rosa&&!D.rosa.v.p)D.rosa.t=0;
async function chargerRosa(){const r=JSON.parse(await lire(DEPOT+CLUB.dossier+'rosa.json'));if(!r.g?.length)throw Error('vide');garder('rosa',r)}
async function chargerArbitri(){const r=JSON.parse(await lire(DEPOT+'arbitri.json'));if(!r.M)throw Error('vide');garder('arbitri',r.M)}
async function chargerProbabili(){const r=JSON.parse(await lire(DEPOT+'formazioni.json'));if(!r.M)throw Error('vide');garder('probabili',Object.fromEntries(Object.entries(r.M).map(([i,p])=>[i,{h:p.home,a:p.away}])))}
async function chargerVoti(){const r=JSON.parse(await lire(DEPOT+CLUB.dossier+'voti.json'));if(!r.P)throw Error('vide');garder('voti',r)}
async function chargerStagione(){const r=JSON.parse(await lire(DEPOT+CLUB.dossier+'stagione.json'));if(!r.Q)throw Error('vide');garder('stagione',r)}
async function chargerVideos(){const t=new Map((D.videos?.v||[]).map(v=>[v.id,v]));const r=await Promise.allSettled([(async()=>JSON.parse(await lire(DEPOT+CLUB.dossier+'videos.json')))(),
 ...Object.entries(YT).map(async([s,c])=>[...new DOMParser().parseFromString(await lire('https://www.youtube.com/feeds/videos.xml?channel_id='+c),'text/xml').getElementsByTagName('entry')].map(e=>{const g=n=>e.getElementsByTagName(n)[0];return{id:g('yt:videoId')?.textContent,t:g('title')?.textContent||'',d:g('published')?.textContent,s,court:/shorts/.test(g('link')?.getAttribute('href')||'')}}).filter(v=>!v.court&&CLUB.cite.test(v.t)&&VOULU.test(v.t)&&!EXCLU.test(v.t)&&!ancienne(v)).map(({court,...v})=>v))]);
 if(r.every(x=>x.status==='rejected'))throw r[0].reason;for(const x of r.reverse())if(x.status==='fulfilled')for(const v of x.value)if(/^[\w-]{11}$/.test(v.id||''))t.set(v.id,v);garder('videos',[...t.values()].sort((a,b)=>Date.parse(b.d)-Date.parse(a.d)).slice(0,200))}
// --- vidéos lisibles ici : chaque chaîne réserve certaines vidéos à certains pays ---
/** id → [1 lisible ou 0 bloquée, date de la réponse]. Une vidéo bloquée peut s'ouvrir plus tard : on redemande. */
let VIS={};try{VIS=JSON.parse(localStorage.getItem('visibili'))||{}}catch(e){}
const provate=new Set(),mute=new Set();let coda=[],inCorso=0;
const bloccata=v=>VIS[v.id]?.[0]===0,nota=v=>!!v.y||!!VIS[v.id]||mute.has(v.id);
const scaduta=v=>{const x=VIS[v.id];return!x||(x[0]?Date.now()-x[1]>30*864e5:Date.now()-x[1]>(Date.now()-Date.parse(v.d)<10*864e5?6:72)*36e5)};
function verifica(l){for(const v of l)if(!v.y&&!provate.has(v.id)&&scaduta(v)){provate.add(v.id);coda.push(v)}avanti()}
function avanti(){while(inCorso<3&&coda.length){const v=coda.shift();inCorso++;let fatto=0;const id=++numero,fine=x=>{if(fatto)return;fatto=1;delete attente[id];inCorso--;
  if(x==='OK'||x==='UNPLAYABLE'){VIS[v.id]=[x==='OK'?1:0,Date.now()];const k=Object.entries(VIS).sort((a,b)=>b[1][1]-a[1][1]).slice(0,400);VIS=Object.fromEntries(k);try{localStorage.setItem('visibili',JSON.stringify(VIS))}catch(e){}}
  else{mute.add(v.id);setTimeout(()=>provate.delete(v.id),6e5)}
  avanti();rendre()};attente[id]=fine;setTimeout(()=>fine(''),25e3);try{window.Pont.lettore(id,v.id)}catch(e){setTimeout(()=>fine(''))}}}
const maj_=s=>s.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),EN_IT={SALZBURG:'SALISBURGO',FERENCVAROS:'FERENCVAROSI',OLYMPIACOS:'OLYMPIAKOS',STUTTGART:'STOCCARDA',BAYERN:'BAYERN MONACO',MARSEILLE:'MARSIGLIA',LILLE:'LILLA','PARIS SG':'PSG|PARIS',BARCELONA:'BARCELLONA','MAN. CITY':'MANCHESTER CITY','MAN. UNITED':'MANCHESTER UNITED','SPORTING CP':'SPORTING','CLUB BRUGGE':'BRUGES'};
/** Vidéos d'un match : les deux équipes dans l'ordre du titre, publiées dans les dix jours, la plus complète d'abord. */
function videosDe(m,tutti){if(m.etat!=='post')return[];const eq=t=>t.n==='Inter'?'INTER':(q=>'(?:'+[q.replace('.','\\.'),EN_IT[q]].filter(Boolean).join('|')+')')(maj_(t.n)),h=eq(m.h),a=eq(m.a);
 const re=new RegExp('\\b'+h+'[A-Z ]*?\\s?(?:(\\d+)\\s?[-–]\\s?(\\d+)|[-–])\\s?[A-Z ]*?'+a+'\\b(?: (\\d+)[-–](\\d+))?'),t0=Date.parse(m.date);
 return(D.videos?.v||[]).filter(v=>{const d=Date.parse(v.d)-t0;if((!tutti&&bloccata(v))||d<0||d>10*864e5)return false;if(v.a)return/^uefa/.test(m.lg)&&(v.a===m.h.id||v.a===m.a.id);if((/serie a\b/i.test(v.t)&&m.lg!=='ita.1')||(/coppa italia/i.test(v.t)&&m.lg!=='ita.coppa_italia')||!/highlight|sintesi|(champions|europa|conference) league/i.test(v.t))return false;const x=maj_(v.t).match(re);if(!x)return false;const s=[x[1]??x[3],x[2]??x[4]];return s[0]===undefined||(s[0]===String(m.h.s)&&s[1]===String(m.a.s))}).sort((x,y)=>rang(x)-rang(y))}
/** Vrai quand au moins une vidéo du match se lit ici. On vérifie une vidéo à la fois, la meilleure d'abord, et on s'arrête à la première lisible. */
function haVideo(m){const l=videosDe(m);if(l.some(v=>v.y||VIS[v.id]?.[0]===1||mute.has(v.id)))return true;const v=l.find(v=>!nota(v));if(v)verifica([v]);return false}
const rang=v=>v.a?v.y?7:6:/cinematic/i.test(v.t)?5:v.s!=='Serie A'&&/extended/i.test(v.t)?0:/sintesi/i.test(v.t)?1:v.s!=='Serie A'?2:/extended/i.test(v.t)?3:4;
const genreVideo=v=>v.a?'Highlights':/cinematic/i.test(v.t)?'A bordo campo':/sintesi/i.test(v.t)||(v.s==='Serie A'&&/extended/i.test(v.t))?'Maxi sintesi':/extended/i.test(v.t)?'Sintesi estesa':/highlight|(champions|europa|conference) league/i.test(v.t)?'Highlights':'Video';

// --- news ---
/** Retire les codes de mise en page laissés par certains sites ([caption …]…[/caption], [gallery …]) sans toucher aux crochets du texte ([ndr], […]). */
const sansCodes=h=>(h||'').replace(/\[(caption|embed|video|audio)\b[^\]]*\](?:(?!\[\1\b)[\s\S]){0,1500}?\[\/\1\]/gi,' ').replace(/\[\/?[a-z][\w-]*\s+[\w-]+\s*=[^\]]*\]|\[\/[a-z][\w-]*\]|\[[a-z]+(?:_[a-z]+)+\]|\[(?:caption|gallery|embed|video|audio|playlist|nextpage|more|toc)\]/gi,' ');
const texte=h=>(new DOMParser().parseFromString(sansCodes(h),'text/html').body.textContent||'').replace(/\s+/g,' ').trim();
const https=u=>/^https:\/\//.test(u||'')?u:'';
/** Texte de l'article quand le flux du site le fournit en entier : une suite de [type, texte]. Sinon rien, et l'app ouvre la page. */
function corpsArticle(h){if(!h)return;const d=new DOMParser().parseFromString(sansCodes(h),'text/html');d.querySelectorAll('script,style,figure,iframe,table,.wp-block-embed').forEach(x=>x.remove());
 const b=[...d.body.querySelectorAll('p,h2,h3,h4,li,blockquote')].filter(x=>!x.parentElement.closest('p,li,blockquote')).flatMap(x=>{const k=/^H/.test(x.tagName)?'h':x.tagName==='LI'?'l':x.tagName==='BLOCKQUOTE'?'q':'p';x.querySelectorAll('br+br').forEach(y=>y.replaceWith('\n\n'));return x.textContent.split(/\n\s*\n/).map(t=>[k,t.replace(/\s+/g,' ').trim()])}).filter(([,t])=>t&&!/^(leggi anche|l.articolo .* proviene da|segui .* su (google|whatsapp|telegram))/i.test(t));
 return b.reduce((n,x)=>n+x[1].length,0)>=120?b.slice(0,80):undefined}
/** Mode lecture : le texte de la page, sauf si le site la réserve à ses abonnés. Rend une suite de [type, texte], ou rien. */
function extraire(h,min=120,images){const d=new DOMParser().parseFromString(sansCodes(h),'text/html');
 const reserve=[...d.querySelectorAll('script[type="application/ld+json"]')].some(x=>{try{const j=JSON.parse(x.textContent);return(Array.isArray(j)?j:j['@graph']||[j]).some(y=>/Article/.test(y['@type'])&&String(y.isAccessibleForFree).toLowerCase()==='false')}catch(e){return false}});if(reserve)return;
 d.querySelectorAll('#article-content article,.dm-player-container').forEach(x=>x.remove());
 const photos=images?[...d.querySelectorAll('#article-content img,[itemprop=articleBody] img,div.entry-content img')].map(x=>https(x.getAttribute('src'))).filter(Boolean):[];
 d.querySelectorAll('script,style,noscript,figure,iframe,table,form,ul,aside,nav,header,footer').forEach(x=>x.remove());
 const poids=x=>x.textContent.replace(/\s+/g,' ').length-2*[...x.querySelectorAll('a')].reduce((n,a)=>n+a.textContent.length,0);
 const c=[...d.querySelectorAll('#article-content,[itemprop=articleBody],div.text,span.text,div.testo,div.entry-content')].map(x=>[poids(x),x]).sort((a,b)=>b[0]-a[0])[0];if(!c||c[0]<min)return photos.length?photos.map(u=>['i',u]):undefined;
 c[1].querySelectorAll('br').forEach(x=>x.replaceWith('\n'));c[1].querySelectorAll('p,div,h2,h3,h4,li,blockquote').forEach(x=>{if(/^H/.test(x.tagName))x.textContent='\u0001'+x.textContent.replace(/\s+/g,' ').trim();x.before('\n');x.after('\n')});
 let l=c[1].textContent.split(/\n+/).map(t=>t.replace(/\s+/g,' ').trim());const deb=l.findIndex(t=>/^vedi letture$/i.test(t)),fin=l.findIndex(t=>/^autore$/i.test(t));l=l.slice(deb+1,fin>deb?fin:undefined);
 return l.filter(t=>t.length>1&&!/^(©|foto di|autore:|leggi anche|vedi anche|segui |clicca qui|condividi|fonte:|visualizza questo post|un post condiviso|tweet$)/i.test(t)).slice(0,120).map(t=>t[0]==='\u0001'?['h',t.slice(1).trim()]:['p',t]).filter(x=>x[1]).concat(photos.map(u=>['i',u]))}
/** Article découpé en fiches (adresse/2/, adresse/3/…) : leur nombre, ou 1. */
function nbFiches(h,u){const b=new URL(u).pathname.replace(/\/*$/,'/'),d=new DOMParser().parseFromString(h,'text/html');let n=1;
 d.querySelectorAll('a[href]').forEach(a=>{let p;try{p=new URL(a.getAttribute('href'),u)}catch(e){return}const m=p.host===new URL(u).host&&p.pathname.startsWith(b)&&p.pathname.slice(b.length).match(/^(\d{1,2})\/?$/);if(m)n=Math.max(n,+m[1])});
 if(n>1)d.querySelectorAll('nav p,nav span').forEach(x=>{const m=x.textContent.trim().match(/^\d+ di (\d{1,2})$/);if(m)n=Math.max(n,+m[1])});return Math.min(n,60)}
/** Lit l'article en entier. Les fiches sont réunies à la suite ; vu(texte, lues, total) suit l'avancement. */
async function lireTout(a,vu){const h=await lire(a.u),n=nbFiches(h,a.u);if(n<2)return{c:extraire(h)};
 const p=[extraire(h,1,1)],b=a.u.replace(/[?#].*$/,'').replace(/\/*$/,'/');let k=2,lues=1,manque=0;
 const nom=x=>x.split('/').pop().replace(/(-\d+x\d+)?\.\w+$/,''),suite=fin=>{const l=[];for(let i=0;i<n&&(fin||p[i]!==undefined);i++)l.push(...(p[i]||[]));
  const nb={};l.forEach(([t,x])=>{if(t==='i')nb[nom(x)]=(nb[nom(x)]||0)+1});return l.filter(([t,x])=>t!=='i'||(nb[nom(x)]===1&&nom(x)!==nom(a.i||'')))};
 vu(suite(),1,n);
 await Promise.all([1,2,3].map(async()=>{while(k<=n){const i=k++;try{p[i-1]=extraire(await lire(b+i+'/'),1,1)||[]}catch(e){p[i-1]=null;manque++}lues++;vu(suite(),lues,n)}}));
 return{c:suite(1),manque}}
const senzaEmoji=u=>/s\.w\.org|\/emoji\//.test(u||'')?'':u;
function articles(site,xml){const d=new DOMParser().parseFromString(xml.trim(),'text/xml');if(d.querySelector('parsererror'))throw Error('flux illisible');
 return[...d.getElementsByTagName('item')].map(i=>{const g=n=>i.getElementsByTagName(n)[0],t=n=>g(n)?.textContent||'';
  const corps=t('description')+t('content:encoded'),img=senzaEmoji(https(g('media:thumbnail')?.getAttribute('url'))||https([...i.getElementsByTagName('media:content')].find(x=>/image|jpg|jpeg|png|webp/i.test((x.getAttribute('medium')||'')+(x.getAttribute('type')||'')+x.getAttribute('url')))?.getAttribute('url'))||https(g('enclosure')?.getAttribute('url'))||https(corps.match(/<img[^>]+src="(?!https?:\/\/s\.w\.org)([^"]+)"/)?.[1]));
  return{s:site,t:texte(t('title')),u:https(t('link').trim()),d:Date.parse(t('pubDate'))||0,i:img,c:corpsArticle(t('content:encoded')),r:texte(t('description')).slice(0,300)}}).filter(a=>a.t&&a.u&&a.d&&a.d<Date.now()+36e5)}
const VIDES=new Set('della delle dello degli dell nella sulla sono come dopo prima anche contro alla alle dalla live video foto news ultime questo quando perche cosa '.concat(CLUB.vides).split(' '));
const mots=t=>new Set(t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(w=>w.length>3&&!VIDES.has(w)));
/** Regroupe les articles de sites différents qui racontent la même chose à moins de 8 heures d'écart. */
function regrouper(l){const g=[];for(const a of l){const m=mots(a.t);let x=null;for(let i=g.length-1;i>=0&&g[i].d-a.d<288e5&&!x;i--){const y=g[i];if(y.s!==a.s&&!y.plus.some(p=>p.s===a.s)&&(()=>{let c=0;for(const w of m)if(y.m.has(w))c++;return c>=3&&c/Math.min(m.size,y.m.size)>=.55})())x=y}
 if(x){x.plus.push({s:a.s,u:a.u});if(!x.i)x.i=a.i}else g.push({...a,m,plus:[]})}return g.map(({m,...a})=>a)}
const ARCHIVE=BRUT+'/donnees/'+CLUB.nom.toLowerCase()+'/',propre=a=>({...a,u:https(a.u),d:a.d*1000,i:senzaEmoji(https(a.i))});
// --- sujets et joueurs des articles ---
/** Le sujet d'un article, d'après son titre et la rubrique que le site met dans l'adresse. Un article peut avoir deux sujets. */
const TEMI=[['mercato','Mercato',/calciomercat|mercato\b|trattativ|\bofferta\b|\bofferte\b|cession|acquist|\bprestito\b|rinnov|riscatt|clausola|\bin uscita\b|\bin entrata\b|\bobiettivo\b.*\b(difesa|attacco|gennaio)|pretendent|svincolat|visite mediche|sessione invernale|nel mirino|parametro zero|(chiest|chiesto).{0,3} informazioni|blindare|a caccia d(i|el) (un |una )?(sostitut|difensor|attaccant|centrocampist|portier|terzin)|caccia al(l'|l’| )?(centrale|difensore|attaccante|centrocampista|portiere|terzino|bomber)|scambio|sondaggio|\bpiace\b|sul piede di partenza|valuta(zione)? .*milion/i,/\/(calcio)?mercato|calciomercato-/],
 ['partite','Partite',/pagell|\bformazion|moviola|arbitr[oa]\b|arbitrer|highlight|tabellin|convocat|diretta|dove veder|precedent|ballottagg|\btitolar[ei]\b|rifinitura|sintesi|biglietti|\bVAR\b|cronaca|\b\d-\d\b/i,/\/(pagelle|partite|match|moviola|le-partite)/],
 ['infortuni','Infortuni',/infortun|lesion|infermeri|affaticament|\bstiramento|risonanza|esami strumentali|distorsion|rientr[oa] in gruppo|torna in gruppo|\bin gruppo\b|lavoro (a parte|differenziato|personalizzato)|\bstop per\b|tempi di recupero|out per|ai box|forfait|\bcrociato|operazione al|frattura|problem[ai] (muscolar|al |alla )|prossimo al rientro|rientro anticipato|in dubbio per|tempi di recupero|in ansia per|contusion|le condizioni di|(?<!non )si ferma (di nuovo|ancora)?(per|in allenamento)/i,/^\/infortun/],
 ['interviste','Interviste',/^[^:«“"]{2,70}: ?[«“"‘]|conferenza|intervist|esclusiva|\bai microfoni\b|parole di/i,/\/(interviste|esclusiv|hanno-detto|le-interviste)|intervista|esclusiva/],
 ['giovani','Giovani e donne',/primavera|under ?-?\d\d|\bu ?(15|16|17|18|19|20|21|23)\b|giovanil|futuro\b.*serie d|\bwomen\b|femminil/i,/\/(primavera|giovanili|settore-giovanile|femminile|women|inter-women|lazio-women|under)/]];
const parte=a=>{try{return new URL(a.u).pathname.toLowerCase()}catch(e){return''}},temaDi=(a,k)=>{if(/partners-commerciali|scommesse/.test(parte(a)))return false;const x=TEMI.find(t=>t[0]===k);return!!x&&(x[2].test(a.t)||x[3].test(parte(a)))};
/** Les articles qui parlent d'un joueur : son nom de famille dans le titre. S'il est partagé, il revient au plus utilisé, les autres ont besoin de leur prénom ; un autre prénom devant le nom écarte l'article (« Sebastiano Esposito »). */
const semplice=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/ø/g,'o').replace(/đ/g,'d').replace(/ı/g,'i'),parti=n=>semplice(n).split(/[ -]+/).filter(x=>x.length>2);
const PRIMI=new Set('Sebastiano Seba Salvatore Khephren Lorenzo Marco Andrea Alessandro Matteo Luca Simone Federico Francesco Giovanni Giuseppe Antonio Roberto Paolo Davide Daniele Stefano Riccardo Filippo Nicola Mario Carlo Luigi Fabio Mattia Tommaso Diego Pedro Juan Jose Luis Carlos David Thomas Lucas Kevin Daniel'.split(' '));
function parlaDi(g,rosa){const io=parti(g.nome),cog=io.at(-1),pres=x=>Object.values(x.s||{}).reduce((n,s)=>n+(s.p||0),0),omonimi=rosa.filter(x=>x!==g&&parti(x.nome).at(-1)===cog),primo=omonimi.every(x=>pres(x)<pres(g)),tuoi=new Set(omonimi.flatMap(x=>parti(x.nome).slice(0,-1)));
 const suo=omonimi.length?new RegExp(`(?<!\\p{L})(${io.slice(0,-1).join('|')||cog})(?!\\p{L})`,'u'):null,q=new RegExp(`(?:(\\p{Lu}\\p{Ll}+) )?(?<![\\p{L}-])${cog}(?!\\p{L})`,'gu');
 return a=>{const t=semplice(a.t);if(suo?.test(t))return true;if(omonimi.length&&!primo)return false;for(const m of t.matchAll(q))if(!m[1]||io.includes(m[1])||!PRIMI.has(m[1])&&!tuoi.has(m[1]))return true;return false}}
/** Le mot à chercher pour retrouver tous ses articles. */
const chiaveDi=(g,rosa)=>{const io=parti(g.nome);return rosa.some(x=>x!==g&&parti(x.nome).at(-1)===io.at(-1))?io[0]:io.at(-1)};
const pannes=new Set(),SEMAINE=7*864e5;let archive=0;
async function chargerNews(){// Un navigateur ne peut pas lire les flux des sites : la version web se contente de l'archive.
 const r=window.WEB?[]:await Promise.allSettled(SITES.map(async([s,u])=>articles(s,await lire(u))));pannes.clear();
 const noms=SITES.map(s=>s[0]),vieux=(D.news?.v||[]).filter(a=>noms.includes(a.s));const l=r.flatMap((x,i)=>{if(x.status==='fulfilled')return x.value;pannes.add(noms[i]);return[]}).concat(vieux);
 // Archive de la semaine, relue au plus deux fois par heure : elle comble les heures où l'app était fermée.
 let passe=[];if(Date.now()-archive>(window.WEB?2e5:18e5))try{passe=JSON.parse(await lire(ARCHIVE+'semaine.json')).map(propre).filter(a=>noms.includes(a.s)&&a.u);archive=Date.now()}catch(e){}
 if((pannes.size===SITES.length||window.WEB&&!vieux.length)&&!passe.length)throw Error('injoignable');
 const foto={};for(const a of passe.concat(l))if(senzaEmoji(a.i))foto[a.u]=a.i;for(const a of l)a.i=senzaEmoji(a.i)||foto[a.u]||'';
 const vus=new Set();const limite=Date.now()-SEMAINE;
 // Le texte complet n'est gardé que deux jours, pour ne pas remplir la mémoire ; ensuite il est relu à la demande.
 garder('news',l.concat(passe).filter(a=>a.d>limite&&!vus.has(a.u)&&vus.add(a.u)).sort((a,b)=>b.d-a.d).slice(0,4000).map(({plus,c,r,...a})=>Date.now()-a.d<2*864e5?{...a,c,r}:a));cercaFoto()}
/** Certains flux n'ont pas d'images : pour les derniers articles, on prend celle que la page déclare pour les partages. */
const fotoCercate=new Set(),rifiuti=new Set();
async function cercaFoto(){const l=D.news.v.slice(0,60).filter(a=>!a.i&&(CLUB.senzaFoto||[]).includes(a.s)&&!rifiuti.has(a.s)&&!fotoCercate.has(a.u)).slice(0,10);if(!l.length)return;l.forEach(a=>fotoCercate.add(a.u));
 const f={};await Promise.all([0,1].map(async k=>{for(const a of l.filter((x,i)=>i%2===k&&!rifiuti.has(x.s)))try{const u=https(new DOMParser().parseFromString(await lire(a.u),'text/html').querySelector('meta[property="og:image"]')?.content);if(u)f[a.u]=u}catch(e){rifiuti.add(a.s)/* le site ne veut pas : on n'insiste pas */}}));
 if(Object.keys(f).length){garder('news',D.news.v.map(a=>f[a.u]?{...a,i:f[a.u]}:a),D.news.t);rendre()}}
/** Article sans image : on emprunte celle d'un autre site sur la même personne, sinon sur le même sujet. Le même cliché n'est pas repris sans cesse. */
let prestiti={};
function prestito(a){if(!(CLUB.senzaFoto||[]).includes(a.s))return'';const base=tous(),k=base.length+'|'+D.news?.t+'|'+D.rosa?.t;if(prestiti.k!==k){const l=base.filter(x=>x.i&&!CLUB.senzaFoto.includes(x.s)).map(x=>[x,mots(x.t),mots(x.r||'')]),df={};l.forEach(([,m])=>m.forEach(w=>df[w]=(df[w]||0)+1));
  const g=D.rosa?.v||{},via=Object.fromEntries(Object.entries(prestiti.u||{}).filter(([,i])=>i)),usi={};Object.values(via).forEach(i=>usi[i]=(usi[i]||0)+1);
  prestiti={k,l,df,u:via,usi,nomi:new Set([...(CLUB.volti||[]),...[...(g.g||[]),...(g.p||[])].flatMap(j=>[...mots(j.nome.split(' ').slice(-1)[0])])])}}
 if(!(a.u in prestiti.u)){const m=mots(a.t),n=prestiti.l.length,N=w=>prestiti.nomi.has(w),chi=[...m].filter(N);let mx=-1e9,img='';
  for(const[x,y,z]of prestiti.l){const h=Math.abs(x.d-a.d)/36e5;let p=0,nome=0;for(const w of m)if(y.has(w)){p+=Math.log(1+n/prestiti.df[w]);if(N(w))nome=1}else if(z.has(w))p+=.6;
   // Un visage reconnu passe avant tout ; une photo d'un autre joueur que celui du titre vient en dernier.
   if(!p&&h>72)continue;p+=(nome?12:0)-(chi.length&&!nome&&[...y].some(N)?6:0)-Math.min(h,336)/40-(prestiti.usi[x.i]||0)*1.5;if(p>mx){mx=p;img=x.i}}
  prestiti.u[a.u]=img;if(img)prestiti.usi[img]=(prestiti.usi[img]||0)+1}
 return prestiti.u[a.u]}
// --- archive longue : un fichier par mois, lu seulement quand on en a besoin ---
const ARCH={mois:null,l:{},err:false};
async function listeMois(){if(!ARCH.mois)try{ARCH.mois=Object.keys(JSON.parse(await lire(ARCHIVE+'mois.json'))).filter(m=>/^\d{4}-\d\d$/.test(m)).sort().reverse();ARCH.err=false}catch(e){ARCH.err=true}return ARCH.mois||[]}
async function chargerMois(m){if(!ARCH.l[m])try{ARCH.l[m]=JSON.parse(await lire(ARCHIVE+m+'.json')).map(propre).filter(a=>a.u&&SITES.some(s=>s[0]===a.s));ARCH.err=false}catch(e){ARCH.err=true}}
let ens=null;
/** Tous les articles connus de l'app : la semaine, plus les mois d'archive déjà lus. */
function tous(){const k=D.news?.t+'|'+Object.keys(ARCH.l).join();if(ens?.k!==k){const vus=new Set();ens={k,v:[...(D.news?.v||[]),...Object.values(ARCH.l).flat()].filter(a=>!vus.has(a.u)&&vus.add(a.u)).sort((a,b)=>b.d-a.d)}}return ens.v}
const plat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’`]/g,"'"),PLAT=new WeakMap();
function chercher(l,q,t){const w=plat(q).split(/\s+/).filter(Boolean);return l.filter(a=>{let p=PLAT.get(a);if(!p)PLAT.set(a,p=plat(t(a)));return w.every(x=>p.includes(x))})}
let une=null;const groupes=()=>une?.t===D.news.t?une.g:(une={t:D.news.t,g:regrouper(D.news.v)}).g;
