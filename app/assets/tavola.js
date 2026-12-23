'use strict';
/** Le trait de l'app : maillots à l'encre, fonds de planche, trames de points et lignes de vitesse. */
const INK='#07080d',ORO='#e0b85c';
/** Couleurs du club quand elles ne sont pas celles du maillot. */
const IDENTITA={Parma:['#ffd400','#123a8c','u']};
const Tavola=(()=>{
 const luce=c=>{const v=rvb(c);return v.every(t=>t>225)?'#fff':v.every(t=>t<16)?'#15171f':c},misto=(a,b,t)=>{const x=rvb(a),y=rvb(b);return`rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join()})`};
 const caso=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 /** Trame : la taille des points suit f(x, y), de 0 à 1. */
 const punti=(c,W,H,pas,col,f)=>{c.fillStyle=col;c.beginPath();for(let y=0,k=0;y<H+pas;y+=pas*.86,k++)for(let x=(k%2)*pas/2;x<W+pas;x+=pas){const s=f(x/W,y/H)*pas*.6;if(s>.5){c.moveTo(x+s,y);c.arc(x,y,s,0,7)}}c.fill()};
 /** Coins d'encre qui pointent vers un centre. */
 const raggi=(c,cx,cy,r0,n,col,seme,sp)=>{const r=caso(seme),R=3200;c.fillStyle=col;c.beginPath();for(let i=0;i<n;i++){const a=(i+r()*.9)/n*6.2832,w=(.3+r()*1.1)*sp/n*2.4,d=r0*(.85+r()*.6);c.moveTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d);c.lineTo(cx+Math.cos(a-w/2)*R,cy+Math.sin(a-w/2)*R);c.lineTo(cx+Math.cos(a+w/2)*R,cy+Math.sin(a+w/2)*R)}c.fill()};

 // --- le maillot ---
 const D='M75 19C58 25 45 31 33 39C20 51 10 74 4 93L39 109C43 101 47 93 51 86C53 118 52 152 48 187Q100 197 152 187C148 152 147 118 149 86C153 93 157 101 161 109L196 93C190 74 180 51 167 39C155 31 142 25 125 19Q100 41 75 19Z',SL='M33 39C20 51 10 74 4 93L39 109C44 99 50 88 55 77C55 60 54 44 57 27Z',SR='M167 39C180 51 190 74 196 93L161 109C156 99 150 88 145 77C145 60 146 44 143 27Z',Q='M0 0h200v200H0z';
 /** L'ombre en points, la même pour tous les maillots : dessinée une fois, réutilisée partout. */
 const ombra=()=>{if(document.getElementById('ombra-maglia'))return;let p='';for(let y=20,q=0;y<200;y+=5.2,q++)for(let x=96+(q%2)*3;x<200;x+=6){const s=Math.min(3,Math.max(0,(x-112)/78)*2.7);if(s>.4)p+=`M${(x-s).toFixed(1)} ${y.toFixed(1)}a${s.toFixed(1)} ${s.toFixed(1)} 0 1 0 ${(2*s).toFixed(1)} 0a${s.toFixed(1)} ${s.toFixed(1)} 0 1 0-${(2*s).toFixed(1)} 0`}
  document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><path id="ombra-maglia" d="${p}"/><clipPath id="taglio-m"><path d="${D}"/></clipPath><clipPath id="taglio-l"><path d="${SL}"/></clipPath><clipPath id="taglio-r"><path d="${SR}"/></clipPath></defs></svg>`)};
 function maglia([a,b,k]){ombra();a=luce(a);b=luce(b);const righe=(x,n,w)=>Array.from({length:n},(_,j)=>`<path fill="${j%2?a:b}" d="M${x+j*w} 0h${w+.4}v200h-${w+.4}z"/>`).join('');
  const corpo=k==='r'?righe(48,8,13):k==='m'?`<path fill="${a}" d="${Q}"/><path fill="${b}" d="M100 0h100v200H100z"/>`:`<path fill="${a}" d="${Q}"/>`+(k==='c'?[70,100,130,160].map(y=>`<path fill="${b}" d="M0 ${y}h200v14H0z"/>`).join(''):'');
  const manica=(l,c)=>`<g clip-path="url(#taglio-${l})"><path fill="${c}" d="${Q}"/>${k==='r'?`<g transform="rotate(${l==='l'?24:-24} ${l==='l'?20:180} 60)">${righe((l==='l'?20:180)-39,7,13)}</g>`:''}<path fill="none" stroke="${b}" stroke-width="13" d="${l==='l'?'M1 91L43 110':'M199 91L157 110'}"/><path fill="none" stroke="${INK}" stroke-width="3.5" d="${l==='l'?'M8 84L50 101':'M192 84L150 101'}"/></g>`;
  return`<svg class="maglia g" viewBox="-6 0 212 204" aria-hidden="true"><path fill="none" stroke="${INK}" stroke-width="13" stroke-linejoin="round" d="${D}M74 19Q100 6 126 19"/><path fill="${INK}" d="M74 19Q100 5 126 19Q100 42 74 19Z"/><g clip-path="url(#taglio-m)">${corpo}${manica('l',k==='r'?b:a)}${manica('r',k==='r'||k==='m'?b:a)}<path fill="${INK}" fill-opacity=".26" d="M200 0V200H128C140 160 138 120 134 84C140 60 138 40 132 0Z"/><use href="#ombra-maglia" fill="${INK}" fill-opacity=".5"/><path fill="#fff" fill-opacity=".34" d="M60 36C58 60 60 78 66 96C64 124 62 150 60 176L70 178C72 150 74 124 74 98C69 78 68 58 70 34Z"/><path fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" d="M57 27C54 44 55 60 55 77L51 88M143 27C146 44 145 60 145 77L149 88M55 90C63 96 70 104 74 116M145 90C137 96 130 104 126 116M64 187C65 176 68 168 74 160M134 188C134 176 130 166 124 158M112 191C111 182 112 176 114 170"/></g><path fill="none" stroke="${INK}" stroke-width="13" d="M75 21Q100 45 125 21"/><path fill="none" stroke="${b}" stroke-width="6.5" d="M75 21Q100 45 125 21"/></svg>`}

 // --- le fond de l'app, aux couleurs du club ---
 let largo=0;
 function fondo(){if(innerWidth===largo)return;largo=innerWidth;const cv=document.getElementById('fondo'),d=Math.min(2,devicePixelRatio||1),W=cv.width=Math.round(innerWidth*d),H=cv.height=Math.round(Math.max(innerHeight,screen.height||0)*d),c=cv.getContext('2d'),[a,,k]=MAILLOTS[CLUB.nom],r=k==='r',p=W/390*11;
  c.fillStyle=a;c.fillRect(0,0,W,H);c.save();c.transform(1,0,-.2,1,0,0);c.fillStyle=misto(a,r?'#000000':'#ffffff',r?.45:.78);for(let x=-W*.1;x<W*1.7;x+=W*.23)c.fillRect(x,0,W*.115,H);c.restore();
  raggi(c,W*.5,H*.42,W*.62,44,r?'rgba(7,8,13,.5)':'rgba(7,8,13,.2)',4,.7);punti(c,W,H,p,r?INK:misto(a,'#0a4a78',.42),(x,y)=>Math.max(0,(y-.38)*1.15+Math.abs(x-.5)*.3));punti(c,W,H*.3,p*.9,'rgba(255,255,255,.42)',(x,y)=>Math.max(0,.62-y*1.1-x*.7))}

 // --- le fond d'une affiche : les deux clubs, de part et d'autre d'un trait d'encre ---
 const pronti={};
 function scontro(h,a){const chi=h+'|'+a;if(pronti[chi])return pronti[chi];const q=document.createElement('canvas'),W=q.width=720,H=q.height=600,c=q.getContext('2d'),J=W*.6;
  [h,a].forEach((t,n)=>{const[x,y,k]=t.split(','),A=luce(x),B=luce(y);c.save();c.beginPath();if(n){c.moveTo(J,0);c.lineTo(W,0);c.lineTo(W,H);c.lineTo(W*.42,H)}else{c.moveTo(0,0);c.lineTo(J,0);c.lineTo(W*.42,H);c.lineTo(0,H)}c.clip();c.fillStyle=A;c.fillRect(0,0,W,H);
   c.save();c.transform(1,0,-.18*W/H,1,0,0);c.fillStyle=B;if(k==='r')for(let i=0;i<6;i++)c.fillRect(n?J+W*.1*(2*i+1):J-W*.1*(2*i+2)+W*.1,0,W*.1,H);else if(k==='m')c.fillRect(n?J+W*.24:-W*.4,0,W*.6+(n?0:-W*.02),H);else c.fillRect(n?J+W*.3:J-W*.45,0,W*.12,H);c.restore();
   raggi(c,n?W*.76:W*.24,H*.4,W*.24,40,'rgba(7,8,13,.62)',7+n,.9);punti(c,W,H,16,INK,(u,v)=>Math.max(0,(v-.5)*1.5));punti(c,W,H,16,'rgba(255,255,255,.55)',(u,v)=>Math.max(0,.55-v*1.5-(n?1-u:u)*.9));c.restore()});
  c.beginPath();c.moveTo(J,-9);c.lineTo(W*.42,H+9);c.strokeStyle=INK;c.lineWidth=15;c.stroke();c.strokeStyle=ORO;c.lineWidth=5.5;c.stroke();return pronti[chi]=q}
 /** Après chaque rendu : on peint les affiches et on serre les noms trop longs. */
 function dipingi(){for(const q of document.querySelectorAll('canvas[data-scontro]')){const[h,a]=q.dataset.scontro.split('|');q.width=720;q.height=600;q.getContext('2d').drawImage(scontro(h,a),0,0)}stringi()}
 function stringi(){const m=document.createRange();for(const b of document.querySelectorAll('.nomi>b,.crono .testa b,.mossa .fatto b')){b.style.fontSize='';const g=b.parentElement.className==='nomi',st=g?28:b.closest('.testa')?-2:b.closest('.k-cambio')?17:0;m.selectNodeContents(b);let z=parseFloat(getComputedStyle(b).fontSize);while(m.getBoundingClientRect().width>b.getBoundingClientRect().width-st-1&&z>9)b.style.fontSize=(z-=.5)+'px'}}
 return{maglia,fondo,dipingi,stringi}})();
