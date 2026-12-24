// Prepara le sfide del giorno: cinque domande riservate, mai ripetute da un giorno all'altro
const fs=require('fs'),C=require('./chi.js'),R=f=>JSON.parse(fs.readFileSync(f));C.carica(R('fiches.json'),{...R('eventi.json'),U:R('formazioni.json')});
const TI=Object.keys(C.TIPI),PIANO=['gol','descr','gol','coperta','partita','formazione','maglie','gol','primato','intruso','descr','gol','partita','coperta'],LIV=[0,1,1,2,3],out={};
const club=process.argv[2];{const V=new Set,giorni=[];let rec=[],seme=1,pos=0,tip=null,vuoti=0;
fuori:for(let g=0;g<330;g++){C.settimana(Math.floor((g+3)/7));const G=[],usati=new Set;for(let i=0;i<5;i++){let ok=0;for(let t=0;t<9000&&!ok;t++){const a=t<700?PIANO[(pos+(t/120|0))%PIANO.length]:TI[t%TI.length];if(t<2500&&usati.has(a)&&a!=='gol'||a===tip&&t<4000)continue;const s=seme++,l=t<1500?LIV[i]:t%5,d=C.conSeme('s'+s,()=>C.grezza(a,l,club));
 if(!d||!C.riservata(d)||!C.nuova(d,V)||d.x&&rec.includes(d.x.i))continue;C.chiavi(d).forEach(k=>V.add(k));if(d.x){rec.push(d.x.i);rec=rec.slice(-70)}G.push([s,TI.indexOf(a),l]);usati.add(a);tip=a;ok=1;pos++}if(!ok)break fuori}giorni.push(G.flat())}
fs.writeFileSync('sfide-'+club+'.json',JSON.stringify(giorni));console.log(club,'giorni',giorni.length)}
