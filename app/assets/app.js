'use strict';
const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ONGLETS=[['accueil','Accueil','M4 11l8-7 8 7v9h-5v-6H9v6H4z'],['matchs','Matchs','M4 6h16v14H4zM4 10h16M8 3v4M16 3v4'],['tv','TV','M3 6h18v12H3zM8 21h8'],['classements','Classements','M5 20V11M12 20V4M19 20v-6'],['news','News','M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7']];
const reg=(k,d)=>{try{return localStorage.getItem(k)||d}catch(e){return d}},noter=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const E={vue:'accueil',pays:reg('pays','France'),comp:'',mois:null,table:'sa',site:'',tv:null,detail:null,resume:null,nb:30,maj:null};
if(!PAYS.includes(E.pays))E.pays='France';
const f=(d,o)=>new Intl.DateTimeFormat('fr-FR',o).format(new Date(d));
const heure=d=>f(d,{hour:'2-digit',minute:'2-digit'}),cle=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')},maj1=s=>s[0].toUpperCase()+s.slice(1);
const M=()=>D.matchs?.v||[],reporte=m=>/POSTPONED|CANCEL/.test(m.st);
const quand=m=>maj1(f(m.date,{weekday:'long',day:'numeric',month:'long'}))+(reporte(m)?', reporté':m.sur?' à '+heure(m.date):', horaire à confirmer');
const ilya=t=>{const m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<1?"à l'instant":m<60?'il y a '+m+' min':m<1440?'il y a '+Math.floor(m/60)+' h':'le '+f(t,{day:'numeric',month:'short'})};
function dans(d){let s=Date.parse(d)-Date.now();if(s<=0)return"Coup d'envoi imminent";const j=Math.floor(s/864e5),h=Math.floor(s/36e5)%24,m=Math.floor(s/6e4)%60;return'Dans '+(j?j+' j '+h+' h':h?h+' h '+m+' min':Math.max(1,m)+' min')}
const score=m=>m.h.s+' - '+m.a.s,tab=m=>m.h.p!=null&&m.a.p!=null?`${m.h.p} - ${m.a.p} t.a.b.`:'';
function resultat(m){if(m.etat!=='post'||reporte(m))return'';const nous=m.h.id==='110'?m.h:m.a,eux=nous===m.h?m.a:m.h,d=(+nous.s-+eux.s)||((+nous.p||0)-(+eux.p||0));return d>0?'V':d<0?'D':'N'}
function phase(m){return m.st==='STATUS_HALFTIME'?'Mi-temps':m.st==='STATUS_SHOOTOUT'?'Tirs au but':m.min}
function ecu(t){let c=/^[0-9a-f]{6}$/i.test(t.c||'')?t.c:t.id==='110'?'0057b8':'2b3650';const[r,g,b]=[0,2,4].map(i=>parseInt(c.substr(i,2),16));return`<span class="ecu" style="background:#${c};color:${r*.3+g*.59+b*.11>150?'#05070d':'#fff'}">${esc(t.ab)}</span>`}
const buts=(m,q)=>(m.faits||[]).filter(x=>x.eq===m[q].id).map(x=>`<div>${esc(x.j)} ${esc(x.m)}${x.g?(x.p?' (pen.)':x.csc?' (csc)':''):' (rouge)'}</div>`).join('');
function tele(m,p){const c=chaines(m,p);return c.sur.length?`<span class="or">${esc(c.sur.join(', '))}</span><span class="tampon sur">Confirmé</span>`:c.hab?`<span>${esc(c.hab)}</span><span class="tampon hab">Habituel</span>`:`<span class="dim">${Date.parse(m.date)-Date.now()<864e5?'Non trouvé':'Pas encore annoncé'}</span>`}
function affiche(m){const vif=m.etat==='in';return`<button class="affiche${vif?' direct':''}" data-match="${m.id}"><div class="dim petit">${esc(COMP[m.lg])}${m.lieu?', '+esc(m.lieu):''}</div>
 <div class="duel"><div>${ecu(m.h)}<div class="nom">${esc(m.h.n)}</div></div><div>${m.etat==='pre'||reporte(m)?`<div class="heure">${m.sur?heure(m.date):'– –'}</div>`:`<div class="score">${esc(score(m))}</div>`}${vif?`<div class="live">${esc(phase(m))}</div>`:''}${tab(m)?`<div class="petit">${esc(tab(m))}</div>`:''}</div><div>${ecu(m.a)}<div class="nom">${esc(m.a.n)}</div></div></div>
 ${m.faits?.length?`<div class="buts"><div>${buts(m,'h')}</div><div>${buts(m,'a')}</div></div>`:''}${m.etat==='pre'?`<div>${esc(quand(m))}</div>${m.sur&&!reporte(m)?`<div class="compte">${esc(dans(m.date))}</div>`:''}`:m.etat==='post'?`<div class="dim">Terminé, ${esc(f(m.date,{weekday:'long',day:'numeric',month:'long'}))}</div>`:''}</button>`}
const ligne=m=>`<button class="ligne" data-match="${m.id}"><span class="j">${esc(f(m.date,{day:'numeric',month:'short'}))}<br>${m.etat==='pre'?(m.sur?heure(m.date):'à conf.'):''}</span><span class="m">${esc(m.h.n)} – ${esc(m.a.n)}<br><span class="dim petit">${esc(COMP[m.lg])}${reporte(m)?', reporté':''}</span></span><span class="r">${m.etat==='pre'||reporte(m)?'':esc(score(m))}${m.etat==='in'?`<span class="live petit"> ${esc(phase(m))}</span>`:''}${resultat(m)?`<span class="res ${resultat(m)}">${resultat(m)}</span>`:''}</span></button>`;
const choix=(l,actif,att)=>`<div class="puces">${l.map(([k,n])=>`<button class="puce" data-${att}="${esc(k)}" aria-pressed="${k===actif}">${esc(n)}</button>`).join('')}</div>`;
const lien=(a,cl,corps)=>`<a class="${cl}" href="${esc(a.u)}">${corps}</a>`,image=a=>a.i?`<img src="${esc(a.i)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:'';
const signature=a=>`<span class="dim petit">${esc(a.s)}, ${ilya(a.d)}</span>`;
const article=a=>lien(a,'art',image(a)+`<div><b lang="it">${esc(a.t)}</b>${signature(a)}</div>`)+(a.plus?.length?`<div class="aussi">Aussi sur ${a.plus.map(p=>lien(p,'',esc(p.s))).join(', ')}</div>`:'');
const vide=(k,t)=>`<p class="dim">${D[k]?t:navigator.onLine===false?'Pas de connexion. Réessaie une fois en ligne.':'Chargement…'}</p>`;

const V={
accueil(){const l=M(),vif=enCours(),fini=l.filter(m=>m.etat==='post'&&!reporte(m)),der=fini.at(-1),av=l.filter(m=>m.etat==='pre'&&m!==vif&&!reporte(m)&&Date.parse(m.date)>Date.now()),recent=der&&Date.now()-Date.parse(der.date)<18*36e5,h=vif||(recent?der:av[0]);
 if(!h)return vide('matchs','Aucun match programmé.');const suite=av.filter(m=>m!==h);
 return(E.maj?`<div class="info">Une nouvelle version de l'app est disponible. <a href="${esc(E.maj)}">Télécharger</a></div>`:'')+affiche(h)+(h.etat!=='post'?`<div class="tv"><span>${esc(E.pays)}</span><span>${tele(h,E.pays)}</span></div>`:'')
 +`<h2>À suivre</h2>`+suite.slice(0,3).map(ligne).join('')+`<h2>Derniers résultats</h2>`+fini.filter(m=>m!==h).slice(-4).reverse().map(ligne).join('')
 +`<h2>À la une</h2>`+(D.news?regrouper(D.news.v).slice(0,5).map(article).join('')+'<button class="lien" data-aller="news">Toutes les news</button>':vide('news',''))},
matchs(){const t=M();if(!t.length)return vide('matchs','Aucun match.');const mois=[...new Set(t.map(m=>cle(m.date)))].sort(),ici=cle(Date.now());if(!mois.includes(E.mois))E.mois=mois.includes(ici)?ici:mois.find(x=>x>ici)||mois.at(-1);
 const i=mois.indexOf(E.mois),[a,mo]=E.mois.split('-').map(Number),l=t.filter(m=>cle(m.date)===E.mois&&(!E.comp||m.lg===E.comp)),dec=(new Date(a,mo-1,1).getDay()+6)%7,nb=new Date(a,mo,0).getDate();
 let g='LMMJVSD'.split('').map(c=>`<span class="t">${c}</span>`).join('')+'<span class="t"></span>'.repeat(dec);
 for(let d=1;d<=nb;d++){const m=l.find(x=>new Date(x.date).getDate()===d),auj=new Date().toDateString()===new Date(a,mo-1,d).toDateString();g+=m?`<button data-match="${m.id}" class="${m.h.id==='110'?'':'ext'}" aria-label="${esc(m.h.n+' contre '+m.a.n)}">${d}<small>${esc(m.h.id==='110'?m.a.ab:m.h.ab)}</small></button>`:`<span${auj?' class="auj"':''}>${d}</span>`}
 return choix([['','Tout'],...Object.entries(COMP)],E.comp,'comp')+`<div class="mois"><button data-mois="${mois[i-1]||''}" aria-label="Mois précédent"${i?'':' disabled'}>‹</button><h3>${esc(maj1(f(new Date(a,mo-1,1),{month:'long',year:'numeric'})))}</h3><button data-mois="${mois[i+1]||''}" aria-label="Mois suivant"${mois[i+1]?'':' disabled'}>›</button></div><div class="grille">${g}</div><p class="dim petit">Fond bleu : à San Siro. Contour bleu : à l'extérieur.</p>`+(l.map(ligne).join('')||'<p class="dim">Aucun match ce mois-ci dans cette compétition.</p>')},
tv(){const av=M().filter(m=>m.etat!=='post'&&!reporte(m)&&(m===enCours()||m.etat==='in'||Date.parse(m.date)>Date.now())).slice(0,6);if(!av.length)return vide('matchs','Aucun match à venir.');const m=av.find(x=>x.id===E.tv)||av[0];
 const ordre=[E.pays,...PAYS.filter(p=>p!==E.pays).sort((a,b)=>(chaines(m,b).sur.length>0)-(chaines(m,a).sur.length>0)||a.localeCompare(b,'fr'))],proche=Date.parse(m.date)-Date.now()<4*864e5;
 return choix(av.map(x=>[x.id,(x.h.id==='110'?x.a.n:x.h.n)+' '+f(x.date,{day:'numeric',month:'numeric'})]),m.id,'tv')+`<h2>${esc(m.h.n)} – ${esc(m.a.n)}</h2><div class="dim">${esc(COMP[m.lg])}. ${esc(quand(m))}</div>`
 +(proche?'':`<div class="info petit">Les programmes TV sortent quelques jours avant le match. En attendant, voici les diffuseurs habituels.</div>`)+ordre.map(p=>`<div class="tv"><span>${esc(p)}</span><span>${tele(m,p)}</span></div>`).join('')
 +`<h3>Mon pays</h3><select id="pays" aria-label="Mon pays">${PAYS.map(p=>`<option${p===E.pays?' selected':''}>${p}</option>`).join('')}</select><p class="dim petit">« Confirmé » : le match est dans la grille de la chaîne. « Habituel » : la chaîne a les droits, mais le match n'est pas encore dans sa grille.${D.guide?' Guide actualisé '+ilya(Date.parse(D.guide.v.maj))+'.':''}</p>`},
classements(){const T=[['sa','Serie A'],['ucl','Ligue des champions'],['coppa','Coppa Italia'],['stats','Buteurs']],k=E.table;let h=choix(T,k,'table');if(!D[k])return h+vide(k,'');const v=D[k].v;
 if(k==='sa'||k==='ucl'){const z=n=>/^Champions|round of 16/.test(n)?'z1':/^Europa|playoffs/.test(n)?'z2':/Conference/.test(n)?'z3':/Releg/.test(n)?'zr':'';
  h+=`<table><tr><th></th><th>Équipe</th><th>J</th><th>V</th><th>N</th><th>D</th><th>Diff</th><th>Pts</th></tr>${v.map(x=>`<tr class="${x.id==='110'?'nous ':''}${z(x.z)}"><td>${x.r}</td><td>${esc(x.n)}</td><td>${x.j}</td><td>${x.v}</td><td>${x.nu}</td><td>${x.d}</td><td>${esc(x.df)}</td><td><b>${x.pt}</b></td></tr>`).join('')}</table>`;
  const L=k==='sa'?[['or','Ligue des champions'],['ciel','Ligue Europa'],['vert','Conference League'],['rouge','Relégation']]:[['or','Huitièmes de finale'],['ciel','Barrages']];return h+`<p class="legende">${L.map(([c,n])=>`<span><i style="background:var(--${c})"></i>${n}</span>`).join(' ')}</p>`}
 if(k==='coppa'){const N={'round-of-16':'Huitièmes de finale',quarterfinals:'Quarts de finale',semifinals:'Demi-finales',final:'Finale'};
  for(const[s,n]of Object.entries(N)){const l=v.filter(m=>m.tour===s);if(l.length)h+=`<h3>${n}</h3>`+l.map(m=>`<div class="ligne${m.h.id==='110'||m.a.id==='110'?' nous':''}"><span class="j">${esc(f(m.date,{day:'numeric',month:'short'}))}</span><span class="m">${esc(m.h.n)} – ${esc(m.a.n)}${tab(m)?`<br><span class="dim petit">${esc(tab(m))}</span>`:''}</span><span class="r">${m.etat==='pre'?'':esc(score(m))}</span></div>`).join('')}
  return h+'<p class="dim petit">Les tours suivants apparaissent dès que les affiches sont connues.</p>'}
 const liste=(t,l,eq)=>`<h3>${t}</h3>`+(l?.length?l.map(x=>`<div class="tv${x.i&&eq?' nous':''}"><span>${esc(x.j)}${eq?`<br><span class="dim petit">${esc(x.e)}</span>`:''}</span><b>${x.v}</b></div>`).join(''):'<p class="dim">Aucun pour le moment.</p>');
 return h+'<h2>Inter</h2>'+liste('Buteurs, Serie A',v['ita.1_b']?.inter)+liste('Passeurs, Serie A',v['ita.1_p']?.inter)+liste('Buteurs, Ligue des champions',v['uefa.champions_b']?.inter)+'<p class="dim petit">Joueurs présents dans les 50 premiers de chaque compétition.</p><h2>Serie A</h2>'+liste('Meilleurs buteurs',v['ita.1_b']?.top,1)+liste('Meilleurs passeurs',v['ita.1_p']?.top,1)},
news(){let h=choix([['','Tout'],['+','Infermeria'],...SITES.map(([s])=>[s,s])],E.site,'site');if(!D.news)return h+vide('news','');let l=D.news.v;
 if(E.site==='+')l=regrouper(l.filter(a=>SANTE.test(a.t)||/infortun/i.test(a.k)));else if(E.site)l=l.filter(a=>a.s===E.site);else l=regrouper(l);
 if(E.site==='+')h+='<p class="dim petit">Articles sur les blessés, les suspendus et les retours.</p>';if(pannes.size)h+=`<div class="info petit">Pas de réponse pour l'instant : ${esc([...pannes].join(', '))}.</div>`;if(!l.length)return h+'<p class="dim">Aucun article récent ici.</p>';
 const u=l.find(a=>a.i)&&!E.site&&l[0].i?l[0]:null;if(u)h+=lien(u,'une',image(u)+`<b lang="it">${esc(u.t)}</b>${signature(u)}`)+(u.plus.length?`<div class="aussi" style="margin-top:4px">Aussi sur ${u.plus.map(p=>lien(p,'',esc(p.s))).join(', ')}</div>`:'');
 return h+l.slice(u?1:0,E.nb).map(article).join('')+(l.length>E.nb?'<button class="lien" data-plus>Voir plus d\'articles</button>':'')},
detail(){const m=M().find(x=>x.id===E.detail);if(!m)return'';const r=E.resume?.id===m.id?E.resume:null;let h=`<button class="retour" data-retour>‹ Retour</button>`+affiche(m);
 const ou=m.etat==='post'?'':'<h2>Où regarder</h2>'+[E.pays,...PAYS.filter(p=>p!==E.pays)].map(p=>`<div class="tv"><span>${esc(p)}</span><span>${tele(m,p)}</span></div>`).join('');
 if(m.etat==='pre')return h+ou;if(!r)return h+'<p class="dim">Chargement du détail…</p>'+ou;if(r.err)return h+'<p class="dim">Le détail du match ne répond pas. Appuie sur Actualiser.</p>'+ou;
 if(r.faits.length)h+='<h2>Le film du match</h2>'+r.faits.map(x=>`<div class="fait"><span>${esc(x.m)}</span><span>${esc(x.t)}<br><span class="dim petit">${esc(x.e)}</span></span></div>`).join('');
 if(r.stats.length)h+=`<h2>Statistiques</h2><div class="stat"><div class="or"><span>${esc(m.h.n)}</span><span>${esc(m.a.n)}</span></div></div>`+r.stats.map(([n,a,b])=>`<div class="stat"><div><b>${esc(a)}</b><span class="dim">${n}</span><b>${esc(b)}</b></div><div class="barre"><i style="width:${(+a+ +b)?+a/(+a+ +b)*100:50}%"></i></div></div>`).join('');
 if(r.compo.length)h+='<h2>Compositions</h2><div class="deux">'+r.compo.map(c=>`<div><h3>${esc(c.n)} ${esc(c.f)}</h3><ul>${c.j.map(j=>`<li><span class="dim">${esc(j[0])}</span> ${esc(j[1])}</li>`).join('')}</ul></div>`).join('')+'</div>';return h+ou}};

async function chargerResume(){const m=M().find(x=>x.id===E.detail);if(!m||m.etat==='pre')return;try{const d=await json(ESPN+m.lg+'/summary?event='+m.id);
 const T={goal:'But','yellow-card':'Carton jaune','red-card':'Carton rouge',substitution:'Changement'},genre=k=>/^goal|penalty---scored/.test(k)?'But':/^own-goal/.test(k)?'But contre son camp':/penalty.*(missed|saved)/.test(k)?'Penalty manqué':T[k];
 const nom=k=>k.participants?.map(p=>p.athlete?.displayName).filter(Boolean)||[];
 const faits=(d.keyEvents||[]).filter(k=>genre(k.type?.type||'')).map(k=>{const g=genre(k.type.type),n=nom(k);return{m:k.clock?.displayValue||'',t:g+(n.length?' : '+(g==='Changement'&&n[1]?n[0]+' remplace '+n[1]:n[0]+(g==='But'&&n[1]?' (passe de '+n[1]+')':'')):''),e:court(k.team?.displayName)}}).reverse();
 const bt=q=>Object.fromEntries((d.boxscore?.teams?.find(t=>t.homeAway===q||t.team?.id===m[q==='home'?'h':'a'].id)?.statistics||[]).map(s=>[s.name,s.displayValue])),A=bt('home'),B=bt('away');
 const stats=[['possessionPct','Possession (%)'],['totalShots','Tirs'],['shotsOnTarget','Tirs cadrés'],['wonCorners','Corners'],['foulsCommitted','Fautes'],['offsides','Hors-jeu'],['saves','Arrêts']].filter(([k])=>A[k]!=null&&B[k]!=null).map(([k,n])=>[n,A[k],B[k]]);
 const compo=['h','a'].map(q=>(d.rosters||[]).find(r=>r.team?.id===m[q].id)).filter(r=>r?.roster?.length).map(r=>({n:court(r.team.displayName),f:r.formation||'',j:r.roster.filter(j=>j.starter).map(j=>[j.jersey||'',j.athlete?.shortName||j.athlete?.displayName])}));
 E.resume={id:m.id,faits,stats,compo}}catch(e){if(E.resume?.id!==m.id)E.resume={id:m.id,err:1}}if(E.detail===m.id)rendre()}

function rendre(){const v=E.detail?'detail':E.vue,html=V[v]();if(rendre.dernier!==html){const px=$('.puces')?.scrollLeft;$('#vue').innerHTML=rendre.dernier=html;if(px&&$('.puces'))$('.puces').scrollLeft=px}
 $('#onglets').innerHTML=ONGLETS.map(([k,n,d])=>`<button data-aller="${k}"${k===E.vue?' aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}</button>`).join('');
 const t=D.matchs?.t;$('#etat').textContent=charge?'Actualisation…':erreurs.size&&t?'Hors ligne ou source en panne. Données '+ilya(t):t?'Actualisé '+ilya(t):''}

// --- rythme : direct 30 s, classements 5 min les soirs de match, le reste plus rarement ---
const erreurs=new Set(),dernier={};let charge=0,occupe={};
const min=6e4,TACHES={matchs:[chargerMatchs,20,20],sa:[()=>chargerTable('sa','ita.1'),30,5],ucl:[()=>chargerTable('ucl','uefa.champions'),60,5],stats:[chargerStats,120,10],coppa:[chargerCoppa,360,60],guide:[chargerGuide,60,30],news:[chargerNews,10,10]};
async function tache(k){if(occupe[k])return;occupe[k]=1;charge++;dernier[k]=Date.now();rendre();try{await TACHES[k][0]();erreurs.delete(k)}catch(e){erreurs.add(k)}occupe[k]=0;charge--;$('#rafraichir').classList.toggle('charge',charge>0);rendre()}
function actualiser(force){if(document.hidden)return;const vif=!!enCours();for(const k in TACHES){const d=TACHES[k][vif?2:1]*min;if(force||(age(k)>d&&Date.now()-(dernier[k]||0)>Math.min(d,2*min)))tache(k)}$('#rafraichir').classList.toggle('charge',charge>0)}
let direct=0,film=0;
async function battement(){if(document.hidden)return;const m=enCours();if(m&&Date.now()-direct>28e3){direct=Date.now();try{await chargerDirect(m);const n=M().find(x=>x.id===m.id);if(n?.etat==='post')for(const k of['sa','ucl','stats','coppa'])tache(k)}catch(e){}}
 const x=E.detail&&M().find(y=>y.id===E.detail);if(x?.etat==='in'&&Date.now()-film>58e3){film=Date.now();chargerResume()}rendre()}
setInterval(battement,1e4);setInterval(()=>actualiser(),min);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){direct=0;actualiser();battement()}});

function aller(v){E.vue=v;E.detail=null;E.nb=30;rendre();scrollTo(0,0)}
window.retour=()=>{if(E.detail){E.detail=null;rendre();scrollTo(0,E.y||0);return true}if(E.vue!=='accueil'){aller('accueil');return true}return false};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.aller)aller(d.aller);else if(d.match){if(E.detail===d.match)return;E.y=scrollY;E.detail=d.match;film=Date.now();rendre();scrollTo(0,0);chargerResume()}else if('retour'in d)retour();
 else if(d.comp!==undefined){E.comp=d.comp;rendre()}else if(d.mois!==undefined){if(d.mois){E.mois=d.mois;rendre()}}else if(d.tv){E.tv=d.tv;rendre()}else if(d.table){E.table=d.table;rendre()}else if(d.site!==undefined){E.site=d.site;E.nb=30;rendre()}else if('plus'in d){E.nb+=30;rendre()}
 else if(b.id==='rafraichir'){direct=0;actualiser(true);battement();if(E.detail)chargerResume()}});
document.addEventListener('change',e=>{if(e.target.id==='pays'){E.pays=e.target.value;noter('pays',E.pays);rendre()}});
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.remove()},true);
async function nouvelleVersion(){try{const v=window.Pont.version(),r=await json('https://api.github.com/repos/MPFabio/Inter-tv/releases/latest'),n=+(r.tag_name||'').replace(/\D/g,'');if(v&&n>v){E.maj='https://github.com/MPFabio/Inter-tv/releases/latest/download/Inter-tv.apk';rendre()}}catch(e){}}
rendre();actualiser();battement();nouvelleVersion();
