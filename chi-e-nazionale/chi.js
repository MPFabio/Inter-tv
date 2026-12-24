// Chi è? — una descrizione, cinque nomi della stessa epoca, uno solo è quello giusto
const Chi=(()=>{
const GRANDI=['Inter','Milan','Lazio','Juventus','Roma','Napoli'];
let Z=[],sett=0,G=[],E=[],M=[],U=[],caso=Math.random,voglio=null; // voglio: chi manca ancora all'album, ha la precedenza
const prima=(B,x=z=>z)=>{if(!voglio)return B;const V=B.filter(z=>voglio.has(x(z).i));return V.length?V:B};
const seme=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(),16777619);return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const uno=a=>a[caso()*a.length|0],mischia=a=>{a=[...a];for(let i=a.length;i>1;){const j=caso()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const carica=F=>{Z=F.map((f,i)=>{const[n,y,luogo,naz,r,ruolo,k,P,nz,pr,att,cm,esce=0]=f;const azz=!!nz&&nz[0].includes('Italia')&&nz[1]>0,club=[...new Set(P.map(p=>p[0]))],grandi=GRANDI.filter(c=>club.includes(c));
  const peso={};for(const p of P)if(GRANDI.includes(p[0]))peso[p[0]]=(peso[p[0]]||0)+(p[3]||20*Math.max(1,(p[2]||p[1])-p[1]));
  const ita=nz?nz[0].includes('Italia'):naz.some(z=>/Italia/.test(z))&&naz.every(z=>/Italia/.test(z));
  return{azz,esce,i,n,y,luogo,naz,r,ruolo,k,P,nz,pr,att,cm,club,grandi,ita,casa:Object.keys(peso).sort((a,b)=>peso[b]-peso[a])[0]||grandi[0]}});G=Z.filter(x=>x.esce<=sett);return G};

// articoli davanti alle squadre
const FEM=/^(Fiorentina|Sampdoria|Reggina|Cremonese|Salernitana|Ternana|Triestina|SPAL|Pro |Reggiana|Sambenedettese|Lucchese|Pistoiese|Juve|Juventus|Lazio|Roma|Stella|Dinamo|Lokomotiv|Portuguesa|Nocerina|Casertana|Carrarese|Massese|Viterbese|Cavese|Virtus|Universidad|Juventude|Real Sociedad|Fidelis|Vis |Lupa|Nuova|Sanremese|Steaua)/;
const g=(c,p)=>{const T={a:['al ','allo ',"all'",'alla '],di:['del ','dello ',"dell'",'della '],da:['dal ','dallo ',"dall'",'dalla '],in:['nel ','nello ',"nell'",'nella '],con:['con il ','con lo ',"con l'",'con la '],su:['il ','lo ',"l'",'la ']}[p];
  return(/^[AEIOUÀÈÉÌÓÖØÚHÅ]/.test(c)?T[2]:FEM.test(c)?T[3]:/^(S[^aeiouàèéìòùáíóúäöü]|Z|Ps|Gn|Y)/.test(c)?T[1]:T[0])+c};
const elenco=a=>a.length<2?a[0]:a.slice(0,-1).join(', ')+' e '+a.at(-1);
const NOMI={P:'Portiere',D:'Difensore',C:'Centrocampista',A:'Attaccante'};
const fa=(x,c)=>c==='Italia'?x.azz:x.club.includes(c); // l'Italia vale come una squadra
const mestiere=x=>x.ruolo&&['terzino','mediano','regista','trequartista','ala','libero','centravanti'].includes(x.ruolo)?x.ruolo:NOMI[x.r].toLowerCase();
const inizio=x=>x.P.find(p=>p[1]&&p[1]-x.y>=15)?.[1]||x.y+18;
const epoca=x=>{const c=Math.floor((x.y+26)/10)*10;return c>=2000?`degli anni ${c}`:`degli anni '${String(c).slice(2)}`};
const DERBY=[['Inter','Milan','due sponde dei Navigli'],['Roma','Lazio','due sponde del Tevere']];
const presenze=n=>n===1?'una presenza':n+' presenze',reti=n=>n===1?'un gol':n+' gol',partite=n=>n===1?'una sola partita':n+' partite';

// ogni indizio: testo, forza (quanto dice), e una prova: vale anche per un altro?
function indizi(x){const I=[],m=(t,s,ok,tipo,q=9000,cl=[])=>I.push({t,s,ok,tipo,q,cl}),P=x.P,ha=(o,c)=>o.club.includes(c);
  for(const[a,b,dove]of DERBY){const pa=P.find(p=>p[0]===a),pb=P.find(p=>p[0]===b);if(pa?.[1]&&pb?.[1]&&!pa[5]&&!pb[5]){const[u,v]=pa[1]<=pb[1]?[a,b]:[b,a];
    m(uno([`Ha conosciuto le ${dove}: prima ${g(u,'su')}, poi ${g(v,'su')}.`,`Ha giocato il derby con tutte e due le maglie: ${u} e ${v}.`]),9,o=>ha(o,a)&&ha(o,b),'club',pa[1],[a,b])}}
  if(x.club.length===1){const p=P[0];m(`In carriera una maglia sola: quella ${g(p[0],'di')}.`,10,o=>o.club.length===1&&ha(o,p[0]),'club',p[1],[p[0]])}
  for(let i=0;i<P.length;i++){const p=P[i],[c,i0_,f_,pt,gol,inc]=p,i0=inc?0:i0_,f=inc?0:f_,gr=GRANDI.includes(c),dur=(f||0)-(i0||9999);
    if(gr&&i0&&f&&dur>=9&&x.club.length>1)m(uno([`${dur} anni ${g(c,'a')}, dal ${i0} al ${f}.`,`Per ${dur} anni è rimasto ${g(c,'a')}.`]),8,o=>o.P.some(q=>q[0]===c&&(q[2]||2026)-q[1]>=dur-2),'club',i0,[c]);
    if(P.slice(i+1).some(q=>q[0]===c&&q[1]>=(f||9999)+2)&&gr&&f)m(uno([`${g(c,'a').replace(/^a/,'A')} è stato due volte.`,`Ha lasciato ${g(c,'su')}, poi ci è tornato.`]),7,o=>o.P.filter(q=>q[0]===c).length>1,'club',f,[c]);
    const n=P[i+1];if(n&&f&&!n[5]&&n[1]===f&&n[0]!==c&&(gr||GRANDI.includes(n[0])))m(uno([`Nel ${f} passa ${g(c,'da')} ${g(n[0],'a')}.`,`Nel ${f} lascia ${g(c,'su')} per ${g(n[0],'su')}.`]),7,o=>ha(o,c)&&ha(o,n[0]),'mossa',f,[c,n[0]]);
    if(gr&&f&&x.r==='A'&&gol>=30&&pt)m(uno([`${reti(gol)} in ${pt} partite di campionato ${g(c,'con')}.`,`${g(c,'con').replace(/^c/,'C')} ha segnato ${reti(gol)} in campionato.`]),7,o=>o.P.some(q=>q[0]===c&&Math.abs(q[4]-gol)<8),'club',i0+1,[c]);
    if(gr&&f&&x.r!=='A'&&x.r!=='P'&&gol>=25)m(`${reti(gol)} in campionato ${g(c,'con')}, e non era un attaccante.`,8,o=>o.P.some(q=>q[0]===c&&Math.abs(q[4]-gol)<8),'club',i0+1,[c]);
    if(gr&&f&&pt>=150&&!(x.r==='A'&&gol>=30))m(`${presenze(pt)} in campionato ${g(c,'con')}.`,6,o=>o.P.some(q=>q[0]===c&&Math.abs(q[3]-pt)<25),'club',i0+1,[c]);
    if(gr&&pt>0&&pt<=12&&dur>=0&&f&&x.k>25)m(`${g(c,'con').replace(/^c/,'C')} ${pt===1?'una sola partita':`soltanto ${pt} partite`} di campionato.`,6,o=>o.P.some(q=>q[0]===c&&q[3]<=15),'club',i0,[c])}
  const u=P.some(p=>!p[2]||p[5])?[0,0,0,0]:P.reduce((a,p)=>p[2]>=a[2]?p:a),e=P[0];
  if(x.club.length>=11)m(`Un giramondo: ${x.club.length} squadre in carriera.`,5,o=>o.club.length>=9,'viaggio');
  if(x.y<1986&&u[2]&&u[2]-x.y>=33&&!GRANDI.includes(u[0])&&x.club.length>2)m(uno([`Ha chiuso la carriera ${g(u[0],'con')}, nel ${u[2]}.`,`L'ultima maglia, nel ${u[2]}, è quella ${g(u[0],'di')}.`]),5,o=>o.P.some(q=>q[0]===u[0]),'fine',9999,[u[0]]);
  if(u[2]&&u[2]-x.y>=39&&u[3]>2)m(`Ha giocato fino a ${u[2]-x.y} anni.`,6,o=>(o.P.at(-1)[2]||0)-o.y>=38,'eta');
  if(e[1]&&!e[5]&&e[1]-x.y>=15&&!GRANDI.includes(e[0])&&x.ita&&e[3]>4)m(uno([`Comincia ${g(e[0],'in')}, nel ${e[1]}.`,`I primi passi li fa ${g(e[0],'con')}.`]),5,o=>o.club.includes(e[0]),'inizio',e[1],[e[0]]);
  const altre=x.club.filter(c=>!GRANDI.includes(c)&&FAMOSE.has(c));
  if(altre.length>=2){const tre=mischia(altre).slice(0,3);m(uno([`Nel suo giro anche ${elenco(tre)}.`,`Ha girato anche tra ${elenco(tre)}.`]),6,o=>tre.filter(c=>ha(o,c)).length>=2,'viaggio',8000,tre)}
  if(x.grandi.length>=3)m(`Ha vestito le maglie di ${elenco(x.grandi)}.`,9,o=>x.grandi.every(c=>ha(o,c)),'club',7000,x.grandi);
  if(x.nz&&x.nz[1]>=30){const[,q,r]=x.nz,giu=n=>Math.floor(n/10)*10;m(x.y>=1986?`Più di ${giu(q-1)} presenze in nazionale.`:x.r==='P'||r<5?`${presenze(q)} in nazionale.`:`${presenze(q)} e ${reti(r)} in nazionale.`,5,o=>o.nz&&Math.abs(o.nz[1]-q)<12,'naz')}
  if(x.nz&&x.nz[1]===1&&x.y<1986&&x.k>22)m('In nazionale una sola presenza.',5,o=>!o.nz||o.nz[1]<3,'naz');
  if(x.pr.includes("Pallone d'oro"))m("In bacheca ha un Pallone d'oro.",9,o=>o.pr.includes("Pallone d'oro"),'premio');else if(x.pr.includes("Scarpa d'oro"))m("Ha vinto la Scarpa d'oro.",9,o=>o.pr.includes("Scarpa d'oro"),'premio');
  if(x.cm>=194)m(`Un gigante: ${(x.cm/100).toFixed(2).replace('.',',')} metri.`,4,o=>!o.cm||o.cm>=190,'fisico');
  if(x.cm&&x.cm<=169)m(`Piccolo di statura: ${(x.cm/100).toFixed(2).replace('.',',')} metri.`,4,o=>!o.cm||o.cm<=172,'fisico');
  if(x.ita&&x.luogo)m(`È nato ${/^A/.test(x.luogo)?'ad':'a'} ${x.luogo}.`,3,o=>o.luogo===x.luogo,'luogo',0);
  const parole=x.n.split(/[ -]/).filter(p=>p.length>3);return I.filter(i=>!parole.some(p=>i.t.includes(p)))}
const FAMOSE=new Set('Real Madrid,Barcellona,Atlético Madrid,Valencia,Siviglia,Sevilla,Manchester United,Manchester City,Chelsea,Arsenal,Liverpool,Tottenham,Newcastle,Everton,West Ham,Aston Villa,Bayern Monaco,Borussia Dortmund,Bayer Leverkusen,Amburgo,Paris Saint-Germain,Marsiglia,Lione,Monaco,Lilla,Ajax,PSV,Feyenoord,Porto,Benfica,Sporting Lisbona,River Plate,Boca Juniors,Independiente,San Lorenzo,Flamengo,San Paolo,São Paulo,Santos,Palmeiras,Corinthians,Cruzeiro,Grêmio,Vasco da Gama,Fluminense,Botafogo,Internacional,Galatasaray,Fenerbahçe,Besiktas,Celtic,Olympiakos,Panathinaikos,Fiorentina,Parma,Sampdoria,Genoa,Torino,Atalanta,Bologna,Udinese,Cagliari,Palermo,Verona,Bari,Brescia,Perugia,Empoli,Chievo,Lecce,Sassuolo,Livorno,Catania,Siena,Reggina,Vicenza,Venezia,Cesena,Pescara,LA Galaxy'.split(','));

// scelta dei quattro altri: stessa epoca, stesso ruolo, stesse maglie se possibile
function domanda(livello,club,visti=new Set()){
  const L=[{k:62,y:1968},{k:44,y:1962},{k:32,y:1950},{k:25,y:1935},{k:0,y:0}][Math.min(4,livello)];
  let B=G.filter(x=>x.k>=L.k&&x.y>=L.y&&!visti.has(x.i)&&(!club||fa(x,club)));
  if(B.length<12)B=G.filter(x=>!visti.has(x.i)&&(!club||fa(x,club))).slice(0,40+livello*40);
  if(!B.length)B=G.filter(x=>!club||fa(x,club));
  if(voglio){let V=B.filter(x=>voglio.has(x.i));if(!V.length)V=G.filter(x=>voglio.has(x.i)&&!visti.has(x.i)&&(!club||fa(x,club))).slice(0,25);if(V.length)B=V}
  for(let giro=0;giro<80;giro++){const x=uno(B),I=mischia(indizi(x)).sort((a,b)=>b.s-a.s+(caso()-.5)*5);
    const S=[],tipi={};for(const i of I){if((tipi[i.tipo]||0)>=(i.tipo==='club'?2:1))continue;if(S.some(s=>s.cl.some(c=>i.cl.includes(c))))continue;const c=(i.t.match(/\d{4}/)||[])[0];if(c&&S.some(s=>s.t.includes(c)))continue;tipi[i.tipo]=(tipi[i.tipo]||0)+1;S.push(i);if(S.length===3)break}
    if(S.length<2||!S.some(i=>i.tipo==='club'||i.tipo==='mossa')||S.reduce((a,i)=>a+i.s,0)<11)continue;
    const min=Math.max(18,L.k*.5),simile=o=>{let s=caso()*3;for(const c of x.grandi)if(o.club.includes(c))s+=2.2;s+=S.filter(i=>i.ok(o)).length*2.5;s-=Math.abs(o.y-x.y)*.35;if(o.naz.some(z=>x.naz.includes(z)))s+=1.2;if(club&&fa(o,club))s+=9;return s};
    const cand=raggio=>G.filter(o=>o!==x&&o.n!==x.n&&o.k>=min&&o.r===x.r&&o.ita===x.ita&&Math.abs(o.y-x.y)<=raggio&&S.filter(i=>!i.ok(o)).length>=(S.length>2?2:1)&&S.some(i=>(i.tipo==='club'||i.tipo==='mossa')&&!i.ok(o)));
    let C=cand(4);if(!club&&C.length<4&&giro<79)continue;if(C.length<8||club&&C.filter(o=>fa(o,club)).length<4)C=cand(7);if(C.length<4)continue;
    const punti=new Map(C.map(o=>[o,simile(o)])),D=[];for(const o of C.sort((a,b)=>punti.get(b)-punti.get(a)))if(!D.some(d=>d.n===o.n)&&D.push(o)===4)break;if(D.length<4)continue;
    S.sort((a,b)=>a.q-b.q);
    const capo=`${mestiere(x)[0].toUpperCase()+mestiere(x).slice(1)} ${epoca(x)}.`;
    return{tipo:'descr',ind:S.map(i=>i.tipo+i.q+i.cl.join()),x,capo,righe:S.map(i=>i.t[0].toUpperCase()+i.t.slice(1)),scelte:mischia([x,...D])}}
  return null}

// ---- altri tipi di domanda ----
const LIV=[{k:62,y:1968},{k:44,y:1962},{k:32,y:1950},{k:25,y:1935},{k:0,y:0}];
const base=(l,club,visti,ok=()=>true)=>{if(voglio){const V=G.filter(x=>voglio.has(x.i)&&!visti.has(x.i)&&(!club||fa(x,club))&&ok(x));if(V.length)return V.filter(x=>x.k>=LIV[l].k&&x.y>=LIV[l].y).length?V.filter(x=>x.k>=LIV[l].k&&x.y>=LIV[l].y):V.slice(0,25)}for(let q=l;q<5;q++){const B=G.filter(x=>x.k>=LIV[q].k&&x.y>=LIV[q].y&&!visti.has(x.i)&&(!club||fa(x,club))&&ok(x));if(B.length>9||q===4)return B}return[]};
const vicini=(x,club,ok,n=4,min=22)=>{let C=[];for(const w of[4,7,11]){C=G.filter(o=>o!==x&&o.n!==x.n&&o.r===x.r&&o.k>=min&&Math.abs(o.y-x.y)<=w&&ok(o));if(C.length>=n+4)break}
  return C.map(o=>[o,caso()*4+(club&&fa(o,club)?5:0)+(o.ita===x.ita?3:0)+x.grandi.filter(c=>o.club.includes(c)).length*1.5]).sort((a,b)=>b[1]-a[1]).slice(0,n).map(z=>z[0])};
const MESI='gennaio,febbraio,marzo,aprile,maggio,giugno,luglio,agosto,settembre,ottobre,novembre,dicembre'.split(',');
const data=(d,giorno)=>{const[a,m,g]=d.split('-');return`${giorno?+g+' ':''}${MESI[m-1]} ${a}`};
const il=(n,naz)=>naz?(/^(Stati|Emirati)/.test(n)?'gli ':/^Isole/.test(n)?'le ':/^[AEIOU]/.test(n)?"l'":/^(Brasile|Portogallo|Belgio|Paraguay|Uruguay|Cile|Perù|Messico|Giappone|Camerun|Ghana|Senegal|Marocco|Galles|Montenegro|Kosovo|Lussemburgo|Liechtenstein|Sudafrica|Togo|Qatar|Canada|Honduras|Kuwait|Mali|Gabon|Venezuela|Trinidad|Bahrein)/.test(n)?'il ':/^(San Marino|Malta|Cipro|Israele|Panama|Haiti|Andorra)/.test(n)?'':'la ')+n:g(n,'su');
const ai=m=>m.filter(Boolean).map(t=>(/^(8|11)(\D|$)|^8\d/.test(t)?"all'":'al ')+t+"'"),eLista=a=>a.length<2?a[0]:a.slice(0,-1).join(', ')+' e '+a.at(-1);
const nazionale=m=>!/^(Serie A|Champions)/.test(m[1]);
function gol(l,club,visti){let B=[];for(let q=l;q<5&&B.length<10;q++)B=E.map((e,j)=>j).filter(j=>{const e=E[j],x=Z[e[0]];return(e[6]||0)<=sett&&x.esce<=sett&&!visti.has('e'+j)&&x.k>=LIV[q].k*.8&&(q>1||M[e[1]][0]>'1986')&&(!club||fa(x,club))});
  if(club==='Italia')B=B.filter(j=>M[E[j][1]][2+E[j][2]]==='Italia');
  B=prima(B,j=>Z[E[j][0]]);if(!B.length)return null;const mia=j=>club&&M[E[j][1]].slice(2,4).includes(club),V=B.filter(mia);const j=V.length>3&&caso()<.7?uno(V):uno(B),[i,mi,s,min,dec,C]=E[j],x=Z[i],m=M[mi],sq=m[2+s],n=min.length,naz=nazionale(m);
  const D=C.map(c=>[Z[c],Z[c].k/14+caso()*4]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(z=>z[0]);if(D.length<4)return null;
  const quando=min.every(Boolean)?eLista(ai(min)):'',per=`per ${il(sq,naz)}`,riga=n===1?(dec?`Il gol che decide la partita, ${per}${quando?`, arriva ${quando}`:''}.`:`Un gol ${per}${quando?', '+quando:''}.`):`${['','','Doppietta','Tripletta','Quattro gol','Cinque gol','Sei gol'][n]} ${per}${quando?': '+quando:''}.`;
  return{tipo:'gol',id:'e'+j,x,m,lato:s,capo:m[1],quando:data(m[0],1),righe:[riga],scelte:mischia([x,...D])}}
function maglie(l,club,visti){const B=base(l,club,visti,x=>x.P.length>=4&&x.P.length<=8&&x.P.filter(p=>GRANDI.includes(p[0])||FAMOSE.has(p[0])).length>=x.P.length*.6&&!x.P.some(p=>/ (II|B)$/.test(p[0]))&&x.P.every(p=>p[1]&&!p[5])&&x.grandi.length&&new Set(x.P.map(p=>p[0])).size>3);if(!B.length)return null;const x=uno(B),D=vicini(x,club,o=>x.club.filter(c=>o.club.includes(c)).length<=x.club.length-2);
  return D.length<4?null:{tipo:'maglie',x,capo:'La carriera in maglie',righe:[],scelte:mischia([x,...D])}}
const paese=x=>{const z=(x.nz?x.nz[0].replace(/^(della |dell'|dello |degli |dei |delle |del |di |d')/,''):x.naz.at(-1)).replace("Regno d'Italia",'Italia').replace('Regno dei Paesi Bassi','Paesi Bassi').replace('Regno di Danimarca','Danimarca');return z};
function coperta(l,club,visti){const B=base(l,club,visti,x=>x.P.length>1);if(!B.length)return null;const x=uno(B),D=vicini(x,club,o=>paese(o)!==paese(x)||o.y!==x.y);if(D.length<4)return null;
  const per=x.P.filter(p=>p[3]).sort((a,b)=>b[3]-a[3]),ult=x.P.filter(p=>p[0]!==club&&p[0]!==per[0]?.[0]),A=[['Nato nel',x.y],club==='Italia'&&x.luogo?['Nato a',x.luogo]:['Nazionale',paese(x)[0].toUpperCase()+paese(x).slice(1)]];
  if(ult.length)A.push(['Ha giocato anche',uno([g(uno(ult)[0],'con')]) ]);if(per.length&&per[0][3]>30)A.push(['Più partite',per[0][3]+' '+g(per[0][0],'con')]);
  A.push(['Iniziali',x.n.split(/[ -]/).filter(Boolean).map(t=>t[0].toUpperCase()+'.').join(' ')]);return{tipo:'coperta',x,capo:'Figurina coperta',righe:[],aiuti:A,scelte:mischia([x,...D])}}
// mai convocati in campo con la Nazionale maggiore
const MAI=new Set('Paolo Di Canio,Cesare Prandelli,Massimiliano Allegri,Claudio Ranieri,Gian Piero Gasperini,Enzo Maresca,Igor Protti,Carlo Cudicini,Sebastiano Rossi,Agostino Di Bartolomei,Sergio Brio,Filippo Galli,Nicola Amoruso,Paolo Cannavaro,Roberto De Zerbi,Fabio Pecchia,Nicola Ventola,Stefano Sorrentino,Simone Padoin,Eugenio Corini,Massimo Donati,Rolando Bianchi,Marco Ballotta,Michelangelo Rampulla,Francesco Antonioli,Bruno Cirillo'.split(','));
function intruso(l,club){const c=club||uno(GRANDI),k=[44,38,30,24,20][l],fam=o=>o.k>=k&&o.y>=LIV[l].y;const x=c==='Italia'?uno(G.filter(o=>MAI.has(o.n)&&!o.azz)):uno(G.filter(o=>fam(o)&&!o.club.includes(c)&&!o.P.some(p=>p[5])&&o.P.length>2));
  const D=mischia(G.filter(o=>o.k>=k*.75&&fa(o,c)&&Math.abs(o.y-x.y)<=9&&(c==='Italia'?o.azz&&o.nz[1]>2:o.P.some(p=>p[0]===c&&p[3]>8)))).slice(0,4);if(D.length<4)return null;
  return{tipo:'intruso',x,club:c,capo:"L'intruso",righe:[`Quattro di loro hanno giocato ${c==='Italia'?'in Nazionale':g(c,'in')}. Uno no, mai. Chi?`],scelte:mischia([x,...D])}}
function primato(l,club){const c=club||uno(GRANDI),segna=caso()<.6,naz=c==='Italia',v=o=>naz?o.nz[segna?2:1]:o.P.filter(p=>p[0]===c).reduce((a,p)=>a+p[segna?4:3],0),k=[48,38,30,24,18][l];
  const B=G.filter(o=>o.k>=k*.8&&(!segna||o.r!=='P')&&o.y>=LIV[l].y-6&&(naz?o.azz&&o.y<=1985:o.P.some(p=>p[0]===c)&&o.P.every(p=>p[0]!==c||p[2]&&p[3]&&!p[5]))&&v(o)>=(naz?(segna?3:10):segna?12:50));if(B.length<8)return null;
  for(let t=0;t<40;t++){const x=uno(B),C=mischia(B.filter(o=>o!==x&&v(o)<v(x)*.82&&v(o)>v(x)*.25&&Math.abs(o.y-x.y)<16));if(C.length<4)continue;const S=mischia([x,...C.slice(0,4)]);
    return{tipo:'primato',x,club:c,capo:segna?'Chi ha segnato di più?':'Chi ha giocato di più?',righe:[naz?`${segna?'Gol':'Presenze'} in Nazionale.`:`${segna?'Gol':'Partite'} in campionato ${g(c,'con')}.`],scelte:S,valori:S.map(v),unita:segna?'gol':'partite'}}return null}
function partita(l,club,visti){const B=M.map((m,i)=>i).filter(i=>{const m=M[i],n=m[4]+m[5];return m[7]&&(m[8]||0)<=sett&&!visti.has('m'+i)&&n>=3&&n<=8&&(club==='Italia')===nazionale(m)&&(club?m[2]===club||m[3]===club:GRANDI.includes(m[2])||GRANDI.includes(m[3]))&&(l>2||club==='Italia'||m[0]>(l?'1996':'2000'))});if(B.length<6)return null;
  // stesso lato (casa o trasferta) per tutte, e in anni in cui i marcatori erano davvero lì: niente risposte che si escludono da sole
  const i=uno(B),m=M[i],nome=z=>`${z[2]}-${z[3]}, ${data(z[0])}`,sq=club||uno([m[2],m[3]].filter(c=>GRANDI.includes(c))),l0=m[2]===sq?2:3,anno=z=>+z[0].slice(0,4)+(+z[0].slice(5,7))/12;
  const eroi=m[6].filter(z=>z[1]===l0-2&&!z[0].includes('autogol')).map(z=>Z.find(x=>x.n===z[0]&&x.club.includes(sq))).filter(Boolean);
  const cera=z=>eroi.every(x=>x.P.some(p=>p[0]===sq&&p[1]&&anno(z)>=p[1]+.6&&anno(z)<=(p[2]||2027)+.45));
  const pari=M.filter(z=>(z[8]||0)<=sett&&z!==m&&z[7]!==undefined&&(sq==='Italia')===nazionale(z)&&z[l0]===sq&&nome(z)!==nome(m)&&z[l0===2?3:2]!==m[l0===2?3:2]&&z[4]+z[5]>1);
  let C=pari.filter(z=>eroi.length&&cera(z)&&Math.abs(anno(z)-anno(m))<=5);if(new Set(C.map(nome)).size<4)C=pari.filter(z=>Math.abs(anno(z)-anno(m))<=(sq==='Italia'?4:1.6));
  const vista=new Set;C=mischia(C).filter(z=>{const o=z[l0===2?3:2];return!vista.has(o)&&vista.add(o)}).slice(0,4);if(C.length<4)return null;
  const O=mischia([m,...C]);return{tipo:'partita',id:'m'+i,m,capo:'Che partita è?',righe:['Questi sono i marcatori.'],scelte:O.map(z=>({n:nome(z),m:z})),giusta:O.indexOf(m)}}
function formazione(l,club,visti){const V=[];U.forEach((u,j)=>{if(club&&u[0]!==club&&u[0]!=='Italia'||l<2&&club!=='Italia'&&u[2]<'1988')return;u[4].forEach((r,a)=>r.forEach((p,b)=>{const x=typeof p[1]==='number'?Z[p[1]]:null;if((p[2]||0)>sett||visti.has(`f${j}`)||x&&visti.has(x.i)||club&&club!=='Italia'&&u[0]==='Italia'&&!(x&&fa(x,club))||!x&&a===0)return;V.push([j,a,b,x,p])}))});
  if(voglio){const W=V.filter(v=>v[3]&&voglio.has(v[3].i));if(W.length)V.splice(0,V.length,...W)}if(!V.length)return null;for(let t=0;t<12;t++){const mie=V.filter(v=>club&&U[v[0]][0]===club),[j,a,b,x,p]=uno(mie.length&&caso()<.75?mie:V),u=U[j],y=+u[2].slice(0,4),testi=u[5].filter(z=>typeof z==='string');
    let C=u[5].filter(z=>typeof z==='number').map(i=>Z[i]).filter(o=>o.esce<=sett);if(a===0){C=G.filter(o=>o.r==='P'&&o!==x&&Math.abs(o.y-x.y)<=9&&(u[0]==='Italia'?o.ita:o.club.includes(u[0])));if(C.length<4)C=G.filter(o=>o.r==='P'&&o!==x&&Math.abs(o.y-x.y)<=7&&o.ita)}else C=C.filter(o=>o.r!=='P');
    const ruolo=x?x.r:a===1?'D':a===u[4].length-1?'A':'C';C=C.map(o=>[o,(o.r===ruolo?7:0)+(o.r==='C'?2:0)+caso()*4+o.k/40]).concat(a?testi.map(n=>[{n},4+caso()*5]):[]).sort((q,w)=>w[1]-q[1]).slice(0,4).map(z=>z[0]);if(C.length<4)continue;
    const g0=x||{n:p[1]},S=mischia([g0,...C]);return{tipo:'formazione',id:'f'+j,x:x||undefined,u,buco:[a,b],capo:u[1],quando:u[3]+(u[3][0]==='S'||u[3][0]==='L'?'':', '+y),righe:[],scelte:S,giusta:S.indexOf(g0)}}return null}
const TIPI={formazione,descr:domanda,gol,maglie,coperta,intruso,primato,partita},PESI={formazione:13,gol:30,descr:24,maglie:12,coperta:12,primato:9,partita:8,intruso:7};
// Impronte: una domanda già vista non torna mai. La descrizione conta i suoi indizi uno per uno.
const hash=t=>{let h=5381;for(const c of t)h=h*33+c.codePointAt()>>>0;return h};
const base36=t=>hash(t).toString(36),nomeDi=d=>d.tipo+'|'+(d.x?d.x.n+d.x.y:'')+'|'+(d.m?d.m[0]+d.m[2]:d.u?d.u[2]+d.u[3]+d.scelte[d.giusta].n:d.club||'')+(d.tipo==='primato'?d.unita:'');
const chiavi=d=>d.ind?d.ind.map(i=>base36(nomeDi(d)+i)):[base36(nomeDi(d))];
const nuova=(d,viste)=>{const K=chiavi(d),n=K.filter(k=>!viste.has(k)).length;return d.ind?n>=Math.min(2,K.length)&&n*2>K.length:n>0};
// una parte delle domande è riservata alla sfida del giorno, così non si incrociano mai
const riservata=d=>hash('sfida'+nomeDi(d))%100<36;
const completa=d=>{if(d&&new Set(d.scelte.map(o=>o.n)).size===5){d.giusta??=d.scelte.indexOf(d.x);return d}return null};
const grezza=(t,l,club)=>completa(TIPI[t](l,club,new Set));
function crea(l,club,visti=new Set,ultimo,tipo,manca,viste=new Set){for(let t=0;t<400;t++){voglio=t<60&&manca&&manca.size?manca:null;const q=t<40?l:caso()*5|0;let d;try{d=crea_(q,club,t<200?visti:new Set,t<120?ultimo:null,tipo)}finally{voglio=null}
  if(d&&!riservata(d)&&nuova(d,viste)){if(d.x)visti.add(d.x.i);if(d.id)visti.add(d.id);return d}}return null}
function crea_(l,club,visti,prima,tipo){for(let t=0;t<30;t++){let k=tipo&&t<8?tipo:null;if(!k){const L=Object.entries(PESI).filter(([a])=>a!==prima),T=L.reduce((a,b)=>a+b[1],0);let z=caso()*T;k=L.find(([,p])=>(z-=p)<0)?.[0]||'descr'}
  const d=completa(TIPI[k](Math.min(4,l),club,visti));if(d)return d}return null}
const conta=(x,c)=>x.P.filter(p=>p[0]===c).reduce((a,p)=>[a[0]+p[3],a[1]+p[4]],[0,0]);
return{fa,mischia,chiavi,nuova,riservata,grezza,hash,TIPI,settimana(w){sett=w;G=Z.filter(x=>x.esce<=sett)},carica(F,ev){carica(F);if(ev){E=ev.E;M=ev.M;U=ev.U||[]}},crea,domanda,conta,data,GRANDI,NOMI,g,epoca,conSeme(t,f){const v=caso;caso=seme(t);try{return f()}finally{caso=v}},get tutti(){return G}}})();
if(typeof module!=='undefined')module.exports=Chi;
