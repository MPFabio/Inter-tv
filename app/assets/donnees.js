'use strict';
// Sources, lecture et mise en forme des données. Rien ici ne touche à l'affichage.
const ESPN='https://site.api.espn.com/apis/site/v2/sports/soccer/',ESPN2='https://site.api.espn.com/apis/v2/sports/soccer/',DEPOT='https://raw.githubusercontent.com/MPFabio/Inter-tv/main/';
const COMP={'ita.1':'Serie A','uefa.champions':'Ligue des champions','ita.coppa_italia':'Coppa Italia','ita.super_cup':"Supercoupe d'Italie"};
const PAYS=['France','Italie','Russie','Norvège','Danemark','Suède','Suisse','Roumanie','Pays-Bas','Pologne','Allemagne','Espagne','Portugal'];
const SITES=[['FCInter1908','https://www.fcinter1908.it/feed/'],['FcInterNews','https://www.fcinternews.it/rss/'],['Passione Inter','https://www.passioneinter.com/feed/'],['InterNews24','https://www.internews24.com/feed/'],
 ["L'Interista",'https://www.linterista.it/rss/'],['SpazioInter','https://www.spaziointer.it/feed/'],['Tuttosport','https://www.tuttosport.com/rss/calcio/serie-a/inter'],['Corriere dello Sport','https://www.corrieredellosport.it/rss/calcio/serie-a/inter']];
const COURTS={Internazionale:'Inter','AC Milan':'Milan','AS Roma':'Roma','Paris Saint-Germain':'Paris SG','Borussia Dortmund':'Dortmund','Feyenoord Rotterdam':'Feyenoord','Bayern Munich':'Bayern','Manchester United':'Man. United','Manchester City':'Man. City','Slovan Bratislava':'Slovan','FC Porto':'Porto','VfB Stuttgart':'Stuttgart','LASK Linz':'LASK','Shakhtar Donetsk':'Shakhtar','Hellas Verona':'Verona'};
const court=n=>COURTS[n]||n||'?';

// --- réseau : le téléphone télécharge, puis rappelle __recu ---
const attente={};let numero=0;
window.__recu=(id,texte)=>{const f=attente[id];delete attente[id];if(f)f(texte)};
const lire=url=>new Promise((ok,ko)=>{const id=++numero;const t=setTimeout(()=>{delete attente[id];ko(Error('délai dépassé'))},35000);
 attente[id]=x=>{clearTimeout(t);x===null?ko(Error('injoignable')):ok(x)};window.Pont.lire(id,url)});
const json=async u=>JSON.parse(await lire(u));

// --- mémoire : la dernière version connue s'affiche tout de suite, même hors connexion ---
const D={};
const CLES=['matchs','sa','ucl','coppa','stats','news','guide','hab'];
for(const k of CLES)try{const v=JSON.parse(localStorage.getItem('d_'+k));if(v)D[k]=v}catch(e){}
function garder(k,v){D[k]={t:Date.now(),v};try{localStorage.setItem('d_'+k,JSON.stringify(D[k]))}catch(e){}}
const age=k=>D[k]?Date.now()-D[k].t:Infinity;

// --- matchs ---
function match(e,lg){const c=e.competitions[0],st=(c.status||e.status||{}),ty=st.type||{};
 const eq=q=>{const x=c.competitors.find(y=>y.homeAway===q)||{},s=x.score;return{id:x.team?.id,n:court(x.team?.displayName),ab:x.team?.abbreviation||'',c:x.team?.color,s:s&&typeof s==='object'?s.displayValue:s,p:x.shootoutScore}};
 const m={id:e.id,lg,date:e.date,sur:c.timeValid!==false,h:eq('home'),a:eq('away'),etat:ty.state||'pre',st:ty.name||'',min:st.displayClock||'',lieu:c.venue?.fullName||'',tour:e.season?.slug||''};
 if(c.details)m.faits=c.details.filter(d=>(d.scoringPlay||d.redCard)&&!d.shootout).map(d=>({m:d.clock?.displayValue||'',eq:d.team?.id,j:d.athletesInvolved?.[0]?.shortName||'',g:!!d.scoringPlay,p:!!d.penaltyKick,csc:!!d.ownGoal}));
 return m}
const parDate=(x,y)=>x.date<y.date?-1:x.date>y.date?1:0;
function fusion(nouveaux){const t=new Map((D.matchs?.v||[]).map(m=>[m.id,m]));for(const m of nouveaux){const v=t.get(m.id);t.set(m.id,{...m,faits:m.faits||v?.faits,h:{...m.h,c:m.h.c||v?.h.c},a:{...m.a,c:m.a.c||v?.a.c}})}return[...t.values()].sort(parDate)}
async function chargerMatchs(){const r=await Promise.allSettled(Object.keys(COMP).flatMap(l=>['','?fixture=true'].map(async s=>(await json(ESPN+l+'/teams/110/schedule'+s)).events.map(e=>match(e,l)))));
 const ok=r.filter(x=>x.status==='fulfilled');if(!ok.length)throw r[0].reason;garder('matchs',fusion(ok.flatMap(x=>x.value)));const m=enCours();if(m)try{await chargerDirect(m)}catch(e){}}
const jourUS=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York'}).format(new Date(d)).replace(/-/g,'');
async function chargerDirect(m){const e=(await json(ESPN+m.lg+'/scoreboard?dates='+jourUS(m.date))).events.find(x=>x.id===m.id);if(e)garder('matchs',fusion([match(e,m.lg)]))}
/** Le match en cours, ou celui qui va commencer ou vient de finir sans que l'on ait son résultat. */
const enCours=()=>(D.matchs?.v||[]).find(m=>m.etat==='in'||(m.etat==='pre'&&m.sur&&!/POSTPONED|CANCEL/.test(m.st)&&Date.now()>Date.parse(m.date)-6e5&&Date.now()<Date.parse(m.date)+4*36e5));

// --- classements et buteurs ---
async function chargerTable(k,l){const en=(await json(ESPN2+l+'/standings')).children[0].standings.entries;
 garder(k,en.map(x=>{const s=Object.fromEntries(x.stats.map(y=>[y.name,y.displayValue]));return{id:x.team.id,n:court(x.team.displayName),r:+s.rank,j:s.gamesPlayed,v:s.wins,nu:s.ties,d:s.losses,df:s.pointDifferential,pt:s.points,z:x.note?.description||''}}).sort((a,b)=>a.r-b.r))}
async function chargerStats(){const r={};await Promise.all(['ita.1','uefa.champions'].map(async l=>{for(const c of (await json(ESPN+l+'/statistics')).stats){
 const t=c.leaders.map(x=>({j:x.athlete.displayName,e:court(x.athlete.team?.displayName),i:x.athlete.team?.id==='110',v:x.value}));r[l+(c.name==='goalsLeaders'?'_b':'_p')]={top:t.slice(0,15),inter:t.filter(x=>x.i)}}}));garder('stats',r)}
function moisCoppa(){const s=D.matchs?.v?.find(m=>m.lg==='ita.1')?.date.slice(0,4)||new Date().getFullYear();return[s+'12',...['01','02','03','04','05'].map(m=>+s+1+m)]}
async function chargerCoppa(){const r=await Promise.allSettled(moisCoppa().map(async m=>(await json(ESPN+'ita.coppa_italia/scoreboard?dates='+m)).events.map(e=>match(e,'ita.coppa_italia'))));
 const ok=r.filter(x=>x.status==='fulfilled');if(!ok.length)throw r[0].reason;const t=new Map((D.coppa?.v||[]).map(m=>[m.id,m]));ok.flatMap(x=>x.value).forEach(m=>t.set(m.id,m));garder('coppa',[...t.values()].sort(parDate))}

// --- guide TV ---
async function chargerGuide(){garder('guide',JSON.parse(await lire(DEPOT+'guide.json')));try{garder('hab',JSON.parse(await lire(DEPOT+'habituels.json')))}catch(e){if(!D.hab)garder('hab',await(await fetch('habituels.json')).json())}}
/** Chaînes d'un match dans un pays : {sur:[noms], hab:'nom', redif:[...]} */
function chaines(m,p){const l=D.guide?.v?.matchs?.[m.date]?.pays?.[p]||[];return{sur:[...new Set(l.filter(x=>x.direct).map(x=>x.chaine))],redif:l.filter(x=>!x.direct),hab:D.hab?.v?.[p]?.[COMP[m.lg]]||''}}

// --- news ---
const texte=h=>(new DOMParser().parseFromString(h||'','text/html').body.textContent||'').replace(/\s+/g,' ').trim();
const https=u=>/^https:\/\//.test(u||'')?u:'';
function articles(site,xml){const d=new DOMParser().parseFromString(xml.trim(),'text/xml');if(d.querySelector('parsererror'))throw Error('flux illisible');
 return[...d.getElementsByTagName('item')].map(i=>{const g=n=>i.getElementsByTagName(n)[0],t=n=>g(n)?.textContent||'';
  const corps=t('description')+t('content:encoded'),img=https(g('media:thumbnail')?.getAttribute('url'))||https([...i.getElementsByTagName('media:content')].find(x=>/image|jpg|jpeg|png|webp/i.test((x.getAttribute('medium')||'')+(x.getAttribute('type')||'')+x.getAttribute('url')))?.getAttribute('url'))||https(g('enclosure')?.getAttribute('url'))||https(corps.match(/<img[^>]+src="([^"]+)"/)?.[1]);
  return{s:site,t:texte(t('title')),u:https(t('link').trim()),d:Date.parse(t('pubDate'))||0,i:img,k:[...i.getElementsByTagName('category')].map(x=>x.textContent).join(' ').slice(0,120)}}).filter(a=>a.t&&a.u&&a.d&&a.d<Date.now()+36e5)}
const VIDES=new Set('della delle dello degli dell nella sulla sono come dopo prima anche contro alla alle dalla inter nerazzurri nerazzurro live video foto news ultime questo quando perche cosa'.split(' '));
const mots=t=>new Set(t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(w=>w.length>3&&!VIDES.has(w)));
/** Regroupe les articles de sites différents qui racontent la même chose à moins de 8 heures d'écart. */
function regrouper(l){const g=[];for(const a of l){const m=mots(a.t);const x=g.find(y=>y.d-a.d<288e5&&y.s!==a.s&&!y.plus.some(p=>p.s===a.s)&&(()=>{let c=0;for(const w of m)if(y.m.has(w))c++;return c>=3&&c/Math.min(m.size,y.m.size)>=.55})());
 if(x){x.plus.push({s:a.s,u:a.u});if(!x.i)x.i=a.i}else g.push({...a,m,plus:[]})}return g.map(({m,...a})=>a)}
const pannes=new Set();
async function chargerNews(){const r=await Promise.allSettled(SITES.map(async([s,u])=>articles(s,await lire(u))));pannes.clear();
 const vieux=D.news?.v||[];const l=r.flatMap((x,i)=>{if(x.status==='fulfilled')return x.value;pannes.add(SITES[i][0]);return vieux.filter(a=>a.s===SITES[i][0])});if(pannes.size===SITES.length)throw Error('injoignable');
 const vus=new Set();garder('news',l.filter(a=>!vus.has(a.u)&&vus.add(a.u)).sort((a,b)=>b.d-a.d).slice(0,220).map(({plus,...a})=>a))}
const SANTE=/infortun|infermeria|indisponibil|squalific|diffidat|lesion|affaticamento|risentimento|distorsion|stirament|\bai box\b|\bout\b|tempi di recupero|rientr[oai]\b|\bko\b|si ferma|guai fisic|problema (fisico|muscolare)/i;
