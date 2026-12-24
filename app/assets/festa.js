'use strict';
/** Animations de match à la manière du manga : lignes de vitesse, image d'impact, filet qui vibre, lettres géantes, coupure au sabre. */
const Festa=(()=>{
 const TAU=Math.PI*2,lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
 const seg=(t,a,b)=>lim((t-a)/(b-a)),out=t=>1-(1-t)**4,inn=t=>t*t*t,back=t=>1+2.7*(t-1)**3+1.7*(t-1)**2;
 const caso=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const rgb=h=>{const n=parseInt(h.slice(1).replace(/^(.)(.)(.)$/,'$1$1$2$2$3$3'),16);return[n>>16,n>>8&255,n&255]},misto=(a,b,t)=>{const x=rgb(a),y=rgb(b);return`rgb(${x.map((v,i)=>Math.round(mix(v,y[i],t))).join()})`};
 const F='Dela,"Dela Gothic One",sans-serif';
 let c,W,H,U,O,emb,q; // contexte, taille, unité, données, emblème, numéro d'image (12 par seconde)

 // --- outils de dessin ---
 const tutto=col=>{c.fillStyle=col;c.fillRect(-W,-H,W*3,H*3)};
 /** Lignes de concentration : des coins d'encre qui pointent vers le centre. */
 function raggi(cx,cy,r0,n,col,seme=0,spess=1){const r=caso(seme*97+q*13+5),R=Math.hypot(W,H);c.fillStyle=col;c.beginPath();for(let i=0;i<n;i++){const a=(i+r()*.9)/n*TAU,w=(.35+r()*1.1)*spess/n*2.2,d=r0*(.82+r()*.55);c.moveTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d);c.lineTo(cx+Math.cos(a-w/2)*R,cy+Math.sin(a-w/2)*R);c.lineTo(cx+Math.cos(a+w/2)*R,cy+Math.sin(a+w/2)*R)}c.fill()}
 /** Lignes de vitesse, dans le sens du mouvement. */
 function scie(x0,y0,w,h,n,col,seme,vel){const r=caso(seme*31+q*7);c.fillStyle=col;c.beginPath();for(let i=0;i<n;i++){const y=y0+r()*h,l=w*(.25+r()*.7),x=x0+((r()*w*1.6+q*vel)%(w*1.6)+w*1.6)%(w*1.6)-w*.4,s=h*(.004+r()*.022);c.moveTo(x,y);c.lineTo(x+l,y-s);c.lineTo(x+l*.96,y+s)}c.fill()}
 /** Trame de points : grosse d'un côté, elle s'éteint de l'autre. */
 function retino(col,pas,f){c.fillStyle=col;c.beginPath();const R=Math.hypot(W,H)/2;c.save();c.translate(W/2,H/2);c.rotate(-.35);for(let y=-R,k=0;y<R;y+=pas*.86,k++)for(let x=-R+(k%2)*pas/2;x<R;x+=pas){const s=f(x/R,y/R)*pas*.62;if(s>.4){c.moveTo(x+s,y);c.arc(x,y,s,0,TAU)}}c.fill();c.restore()}
 const misura=(s,px)=>{c.font=`${px}px ${F}`;return c.measureText(s).width},entra=(s,px,w)=>Math.min(px,px*w/misura(s,px));
 /** Lettre d'affiche : relief d'encre, contour blanc, remplissage. */
 function scritta(s,x,y,px,o={}){c.save();c.translate(x,y);c.rotate(o.rot||0);c.transform(1,0,o.skew??-.16,1,0,0);c.scale(o.s||1,(o.s||1)*(o.sy||1));c.font=`${px}px ${F}`;c.textAlign=o.align||'center';c.textBaseline='middle';c.lineJoin='round';
  const e=px*(o.rilievo??.09);if(e){c.fillStyle=c.strokeStyle=o.ink||'#07080d';c.lineWidth=px*(o.bordo??.13)*1.7;for(let i=6;i>0;i--){c.strokeText(s,e*i/6,e*i/6)}}
  if(o.bordo!==0){c.strokeStyle=o.ink||'#07080d';c.lineWidth=px*(o.bordo??.13)*1.7;c.strokeText(s,0,0);if(o.filo){c.strokeStyle=o.filo;c.lineWidth=px*(o.bordo??.13)*.95;c.strokeText(s,0,0)}}
  c.fillStyle=o.col||'#fff';c.fillText(s,0,0);c.restore()}
 function palla(x,y,r,a,neg){const B=neg?'#07080d':'#fff',N=neg?'#fff':'#07080d';c.save();c.translate(x,y);c.rotate(a);c.fillStyle=B;c.strokeStyle=N;c.lineWidth=r*.1;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.stroke();c.save();c.clip();c.fillStyle=N;
  const pent=(x,y,s,rot,k=1)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(k,1);c.beginPath();for(let i=0;i<5;i++){const b=i/5*TAU+Math.PI;c.lineTo(Math.cos(b)*s,Math.sin(b)*s)}c.fill();c.restore()};pent(0,0,r*.34,Math.PI/2);c.lineWidth=r*.065;c.lineCap='round';
  for(let i=0;i<5;i++){const b=-Math.PI/2+i/5*TAU,P=(ang,d)=>[Math.cos(ang)*r*d,Math.sin(ang)*r*d];c.beginPath();c.moveTo(...P(b,.33));c.lineTo(...P(b,.62));c.lineTo(...P(b+.33,.8));c.moveTo(...P(b,.62));c.lineTo(...P(b-.33,.8));c.stroke();pent(...P(b+TAU/10,.93),r*.36,b+TAU/10,.55)}
  c.restore();c.save();c.beginPath();c.arc(0,0,r,0,TAU);c.clip();c.rotate(-a);c.fillStyle=neg?'rgba(255,255,255,.2)':'rgba(7,8,13,.2)';c.beginPath();c.rect(-r*2,-r*2,r*4,r*4);c.arc(-r*.2,-r*.24,r*1.02,0,TAU,true);c.fill('evenodd');c.restore();c.restore()}
 /** Éclaboussure d'encre anguleuse. */
 function scoppio(x,y,r,col,seme,n=22){const k=caso(seme);c.fillStyle=col;c.beginPath();for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU,d=i%2?r*(.62+k()*.16):r*(1+k()*.75);c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}c.fill()}
 function scossa(t,t0,forza,durata=260){const k=1-seg(t,t0,t0+durata);if(t<t0||k<=0)return;const r=caso(Math.floor(t/33)+9);c.translate((r()-.5)*forza*k*2,(r()-.5)*forza*k*2);c.rotate((r()-.5)*.03*k)}
 const fascia=(y,h,ang)=>{const d=Math.tan(ang)*W;c.beginPath();c.moveTo(-W*.1-h*.7,y+d*(.6+h*.7/W));c.lineTo(W*1.1+h*1.1,y-d*(.6+h*1.1/W));c.lineTo(W*1.1,y+h-d*.6);c.lineTo(-W*.1-h*1.8,y+h+d*(.6+h*1.8/W));c.closePath()};

 /** Bandeau en biais où un mot défile. */
 function nastro(y,h,x,testo,col,ink,filo){fascia(y,h,.2);c.fillStyle=ink;c.fill();c.lineWidth=U*.014;c.strokeStyle=filo;c.stroke();c.save();c.clip();c.translate(W*.5,y+h*.5);c.rotate(-Math.atan(Math.tan(.2)*1.2));scritta(testo,x,U*.004,h*.62,{sy:1.25,skew:-.2,col,bordo:0,rilievo:0});c.restore()}
 /** Le ballon s'écrase dans le filet, vu de derrière le but : les mailles s'écartent et vibrent. */
 function rete(t,A,B){const x=seg(t,610,1430),cx=W*.5,cy=H*.47,m=1-Math.exp(-7*x)*Math.cos(x*21),e=out(seg(t,610,760));sfondo(B,misto(A,'#05060a',.8));raggi(cx,cy,U*.42,60,misto(A,'#fff',.2),8,1);raggi(cx,cy,U*.6,30,'#07080d',9,1);
  c.save();scossa(t,610,U*.04,300);const z=mix(1.12,1.2,x);c.translate(cx,cy);c.scale(z,z);const r=U*mix(.2,.33,m);palla(0,0,r,7.6+x*.5);
  // mailles : chaque point est repoussé autour du ballon
  const p=U*.135,R=U*.44,f=.62*m,N=9,sp=(a,b)=>{const X=a*p,Y=b*p*1.02,d=Math.hypot(X,Y),q=1+f*Math.exp(-(d*d)/(R*R))*1.35,v=Math.sin(d/U*17-x*30)*U*.012*(1-x)*Math.min(1,d/(U*.3));return[X*q+v,Y*q+v*.6+Math.max(0,1-d/(U*1.1))*U*.02*m]};
  const maglie=(col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.beginPath();for(let k=-N;k<=N;k++)for(const o of[0,1]){for(let g=-N*4;g<=N*4;g++){const[a,b]=o?sp(k+.5,g/4):sp(g/4,k+.5);g===-N*4?c.moveTo(a,b):c.lineTo(a,b)}}c.stroke()};
  c.rotate(-.13);maglie('#07080d',U*.034);maglie('#fff',U*.016);c.restore();
  retino('#07080d',U*.05,(X,Y)=>lim((X*.5+Y)*1.15-.42));
  c.save();c.translate(-W*1.3*(1-e),0);nastro(H*.1,U*.23,mix(W*.35,-W*.45,x),'GOL! GOL! GOL! GOL! GOL!','#fff','#07080d',O.oro);c.restore();c.save();c.translate(W*1.3*(1-e),0);nastro(H*.76,U*.23,mix(-W*.35,W*.45,x),'GOL! GOL! GOL! GOL! GOL!','#07080d',O.oro,'#07080d');c.restore()}
 function disegnaEmblema(x,y,s,col,ink,rot=0){const v=emb;c.save();c.translate(x,y);c.rotate(rot);c.scale(s/512,s/512);c.translate(-256,-256);c.lineJoin='round';if(ink){c.strokeStyle=ink;c.lineWidth=44;for(const p of v.p)c.stroke(p)}c.fillStyle=col;for(const p of v.p)c.fill(p);if(v.buchi){c.fillStyle=ink||O.noir;c.fill(v.buchi);c.fillStyle=col;c.fill(v.denti)}c.restore()}

 const sfondo=(a,b)=>{tutto(a);if(O.k==='r'){c.save();c.translate(W/2,H/2);c.rotate(-.21);c.fillStyle=b;const p=W*.26,R=Math.hypot(W,H);for(let x=-R;x<R;x+=p)c.fillRect(x,-R,p/2,R*2);c.restore()}};
 const lampo=(t,a,b,col='#fff')=>{if(t>=a&&t<b)tutto(col)};

 // --- scènes : chacune dure `ms` et se dessine pour n'importe quel instant ---
 const S={
 gol:{ms:3500,taglio:3200,f(t){const cx=W*.5,cy=H*.46,A=O.a,B=O.k==='r'?misto(O.a,'#05060a',.62):misto(O.a,'#05060a',.3);
  if(t<90){tutto('#fff');raggi(cx,cy,U*.1,70,'#07080d',1,1.5);scoppio(cx,cy,U*.05,'#07080d',4)}
  else if(t<470){const k=inn(seg(t,90,470));sfondo(A,B);raggi(cx,cy,mix(U*.55,U*.16,k),64,'#07080d',2,1.25);raggi(cx,cy,mix(U*.7,U*.3,k),26,'#fff',3,.7);const r=mix(U*.03,U*.62,k);palla(cx+Math.sin(k*5)*U*.05*(1-k),cy,r,k*7)}
  else if(t<610){scossa(t,470,U*.05,140);const n=t<540;tutto(n?'#07080d':'#fff');raggi(cx,cy,U*.62,46,n?'#fff':'#07080d',5,1.7);scoppio(cx,cy,U*.72,n?'#fff':'#07080d',7,26);palla(cx,cy,U*.6,7.1,n)}
  else if(t<1430)rete(t,A,B);
  else{lampo(t,1430,1475);if(t<1475)return;const k=seg(t,1475,3200);c.save();scossa(t,1475,U*.03,160);scossa(t,1475+375,U*.045,220);scossa(t,2130,U*.03,160);const z=mix(1,1.05,k);c.translate(cx,cy);c.scale(z,z);c.translate(-cx,-cy);
   sfondo(A,B);raggi(cx,cy,U*.62,58,misto(A,'#05060a',.72),14,1);retino('rgba(255,255,255,.5)',U*.05,(x,y)=>lim((-x*.5-y)*1.1-.32));retino('#07080d',U*.05,(x,y)=>lim((x*.5+y)*1.15-.3));
   const L=[...'GOL!'],px=U*.42,ws=L.map(l=>misura(l,px)*.93),tot=ws.reduce((a,b)=>a+b,0),sc=Math.min(1,W*.87/tot);let x=cx-tot*sc/2-U*.03;c.save();c.translate(0,-U*.3);c.translate(cx,cy);c.rotate(-.13);c.translate(-cx,-cy);
   L.forEach((l,i)=>{const e=seg(t,1475+i*75,1475+i*75+130),s=mix(3.4,1,out(e));if(e>0)scritta(l,x+ws[i]*sc/2,cy+(i%2?-1:1)*U*.018,px*sc,{s,sy:2.05,col:'#fff',bordo:.15,rilievo:.12,skew:-.1});x+=ws[i]*sc});c.restore();
   // « SEGNA », puis le nom du buteur sur toute la largeur
   const g=out(seg(t,1860,1980)),e=out(seg(t,1960,2150));if(g>0)scritta(O.csc?'AUTOGOL':'SEGNA',W*(O.csc?.345:.325)-W*(1-g),cy+U*.163,O.csc?U*.092:U*.126,{rot:-.13,sy:1.35,col:O.oro,bordo:.2,rilievo:.1});
   if(O.min&&e>0){const mp=U*.12,mw=misura(O.min,mp)+U*.1;c.save();c.translate(W*.81+W*(1-e),cy+U*.055);c.rotate(-.13);c.save();c.transform(1,0,-.2,1,0,0);c.fillStyle='#07080d';c.fillRect(-mw/2+U*.02,-U*.08+U*.02,mw,U*.17);c.fillStyle=O.oro;c.fillRect(-mw/2,-U*.085,mw,U*.17);c.restore();scritta(O.min,0,U*.004,mp,{col:'#07080d',bordo:0,rilievo:0});c.restore()}
   if(e>0){c.save();c.translate(-W*1.3*(1-e),0);const y=cy+U*.3;fascia(y,U*.36,.13);c.fillStyle='#07080d';c.fill();c.lineWidth=U*.014;c.strokeStyle=O.oro;c.stroke();const n=(O.nome||O.squadra).toUpperCase()+'!';c.save();c.translate(cx,y+U*.18);c.rotate(-.155);scritta(n,0,U*.008,entra(n,U*.21,W*.88),{sy:1.65,col:'#fff',bordo:0,rilievo:0,skew:-.16});c.restore();c.restore()}
   c.restore();lampo(t,1475+375,1475+395)}}},
 subito:{ms:1900,taglio:1650,f(t){const cx=W/2,cy=H*.45,A=misto(O.a,'#05060a',.35);if(t<70){tutto('#07080d');raggi(cx,cy,U*.2,40,'#fff',1,1.3);return}
  c.save();scossa(t,70,U*.045,240);tutto(misto(O.a,'#05060a',.78));const r=caso(5+q);c.fillStyle=A;c.beginPath();for(let i=0;i<26;i++){const x=r()*W,w=W*(.004+r()*.03),l=H*(.3+r()*.7),y=-H*.2+r()*H*.6;c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w*.5,y+l)}c.fill();
  retino('#07080d',U*.05,(x,y)=>lim(y*1.3-.05));const e=out(seg(t,70,200)),chi=O.squadra.toUpperCase(),chiaro=misto(O.a,'#ffffff',.3);scritta('GOL',cx,H*.23,entra('GOL',U*.42,W*.8),{sy:1.8,s:mix(2.4,1,e),rot:-.13,col:'#fff',bordo:.15,rilievo:.1});
  const k=out(seg(t,230,360));if(k>0)scritta(chi,mix(-W*1.2,cx,k),H*.23+U*.47,entra(chi,U*.24,W*.86),{sy:1.7,rot:-.13,col:chiaro,bordo:.16,rilievo:.1});
  const j=out(seg(t,340,470));if(j>0&&O.nome){c.save();c.translate(W*1.3*(1-j),0);const y=H*.23+U*.78;fascia(y,U*.19,.13);c.fillStyle='#07080d';c.fill();c.lineWidth=U*.01;c.strokeStyle=chiaro;c.stroke();const n=((O.csc?'AUTOGOL ':'SEGNA ')+O.nome+' '+(O.min||'')).trim().toUpperCase();c.save();c.translate(cx,y+U*.095);c.rotate(-.155);scritta(n,0,U*.005,entra(n,U*.13,W*.88),{col:'#fff',bordo:0,rilievo:0});c.restore();c.restore()}c.restore()}},
 rosso:{ms:2500,taglio:2250,f:t=>carta(t,'#f0142f','ROSSO!','ESPULSO')},
 giallo:{ms:1900,taglio:1650,f:t=>carta(t,'#ffd21f','GIALLO!','AMMONITO')},
 annullato:{ms:2400,taglio:2150,f(t){const cx=W/2,cy=H*.44;
  if(t<430){sfondo(O.a,misto(O.a,'#05060a',.5));raggi(cx,cy,U*.6,54,'#07080d',3,1);c.save();c.translate(cx,cy);c.rotate(-.13);scritta('GOL!',0,0,entra('GOL!',U*.42,W*.9),{sy:1.9,s:mix(1.5,1,out(seg(t,0,120))),bordo:.15,rilievo:.12});c.restore();return}
  if(t<520){tutto('#07080d');c.save();c.translate(cx,cy);c.rotate(-.62);c.fillStyle='#fff';const w=U*.05*(1-seg(t,430,520))+U*.008;c.beginPath();c.moveTo(-W*1.4,0);c.lineTo(0,-w);c.lineTo(W*1.4,0);c.lineTo(0,w);c.fill();c.restore();return}
  tutto('#dfe2e8');retino('#9aa0ad',U*.045,(x,y)=>lim(.55+y*.6));raggi(cx,cy,U*.75,40,'#b9bec9',4,.9);const k=seg(t,520,1500),d=out(seg(t,520,760))*U*.05+inn(k)*H*.5;
  for(const s of[-1,1]){c.save();c.beginPath();c.translate(cx,cy);c.rotate(-.62);c.rect(-W*2,s<0?-H*2:0,W*4,H*2);c.clip();c.rotate(.62);c.translate(s*d*.75,s<0?d*.18:d);c.rotate(s*k*.35-.13);scritta('GOL!',0,0,entra('GOL!',U*.42,W*.9),{sy:1.9,col:'#8b909c',ink:'#3a3e48',bordo:.15,rilievo:.12});c.restore()}
  const e=seg(t,860,960);if(e>0){c.save();scossa(t,940,U*.04,200);c.translate(cx,cy);c.rotate(-.13);c.scale(mix(2.4,1,out(e)),mix(2.4,1,out(e)));const n='ANNULLATO',p=entra(n,U*.2,W*.8),w=misura(n,p)+U*.1;c.lineWidth=U*.022;c.strokeStyle='#d4142f';c.fillStyle='rgba(255,255,255,.93)';c.fillRect(-w/2,-U*.15,w,U*.3);c.strokeRect(-w/2,-U*.15,w,U*.3);scritta(n,0,U*.01,p,{col:'#d4142f',bordo:0,rilievo:0,skew:0});c.restore();c.save();c.globalAlpha=seg(t,1000,1080);scritta('NON VALE!',cx,cy+U*.4,entra('NON VALE!',U*.15,W*.82),{sy:1.4,col:'#07080d',bordo:0,rilievo:0,rot:-.13});c.restore()}}},
 vittoria:{ms:4200,taglio:3900,f(t){const cx=W/2,cy=H*.37,A=O.a,D=misto(O.a,'#05060a',.6);
  if(t<100){tutto('#07080d');raggi(cx,cy,U*.05,60,O.oro,1,1.4);return}
  c.save();scossa(t,430,U*.05,260);tutto(D);const rot=t*.00012;c.save();c.translate(cx,cy);c.rotate(rot);const R=Math.hypot(W,H);{const k=caso(21);let g=0;while(g<TAU){const w=.06+k()*.34;c.fillStyle=A;c.beginPath();c.moveTo(0,0);c.arc(0,0,R,g,g+w);c.fill();g+=w+.05+k()*.2}}c.restore();
  retino('rgba(7,8,13,.6)',U*.05,(x,y)=>lim(y*1.4-.25));raggi(cx,cy,U*.66,34,'rgba(255,255,255,.75)',6,.45);
  const e=seg(t,100,430),s=t<430?mix(.1,1,inn(e)):1+Math.sin((t-430)/70)*.05*(1-seg(t,430,800));c.save();if(t<430)c.globalAlpha=lim(e*3);scoppio(cx,cy,U*.4*s,'#07080d',12,30);disegnaEmblema(cx,cy,U*.62*s,O.oro,'#07080d');c.restore();
  if(t>=430&&t<475)tutto('#fff');
  const k=out(seg(t,620,780));if(k>0&&O.vince)scritta(O.vince,cx,H*.115,entra(O.vince,U*.2,W*.86),{sy:1.9,s:mix(3,1,k),rot:-.1,col:'#fff',bordo:.17,rilievo:.12});
  const v=out(seg(t,900,1080));if(v>0){c.save();c.translate(W*1.3*(1-v),0);const y=H*.61;fascia(y,U*.25,.13);c.fillStyle='#07080d';c.fill();c.lineWidth=U*.014;c.strokeStyle=O.oro;c.stroke();c.save();c.translate(cx,y+U*.125);c.rotate(-.155);scritta('VITTORIA!',0,U*.006,entra('VITTORIA!',U*.2,W*.86),{col:'#fff',bordo:0,rilievo:0});c.restore();c.restore()}
  const p=seg(t,1120,1220);if(p>0&&O.punti)scritta(O.punti,cx,H*.79,entra(O.punti,U*.3,W*.84),{s:mix(2.6,1,out(p)),rot:-.13,col:O.oro,bordo:.14,rilievo:.1});
  // pétales aux couleurs du club
  const g=caso(77);for(let i=0;i<46;i++){const x0=g()*1.4-.2,v0=.1+g()*.17,f=g()*9,z=.6+g()*1.1,y=((g()*1.2+t*.001*v0*1.6)%1.25)-.12,x=x0+Math.sin(t*.0016+f)*.05-t*.00003*z*2;c.save();c.translate(((x%1.3)+1.3)%1.3*W-W*.12,y*H);c.rotate(f+t*.0022*(i%2?1:-1));c.scale(1,.55+.45*Math.sin(t*.005+f));c.fillStyle=[O.a,'#fff',O.oro,O.b][i%4];const s=U*.026*z;c.beginPath();c.moveTo(0,-s);c.bezierCurveTo(s*1.1,-s*.8,s*.9,s*.7,0,s);c.bezierCurveTo(-s*.9,s*.7,-s*1.1,-s*.8,0,-s);c.fill();c.restore()}c.restore()}}};
 function carta(t,col,titolo,parola){const cx=W*.5,cy=H*.42,scuro=col==='#ffd21f';
  if(t<260){tutto('#07080d');const k=out(seg(t,0,240));scie(0,0,W,H,30,'rgba(255,255,255,.16)',4,W*.3);c.save();c.translate(cx,mix(H*1.3,cy,k));c.rotate(mix(-2.2,.14,k));c.scale(Math.max(.04,Math.abs(Math.cos((1-k)*7))),1);rett(U*.46,U*.66,col);c.restore();return}
  if(t<340){tutto('#fff');raggi(cx,cy,U*.5,50,'#07080d',2,1.6);c.save();c.translate(cx,cy);c.rotate(.14);rett(U*.5,U*.72,'#07080d');c.restore();return}
  c.save();scossa(t,340,U*.055,280);const k=seg(t,340,2300),z=mix(1,1.06,k);c.translate(W/2,H/2);c.scale(z,z);c.translate(-W/2,-H/2);tutto('#07080d');
  c.fillStyle=misto(col,'#05060a',scuro?.12:.18);c.beginPath();c.moveTo(-W,-H);c.lineTo(W*2,-H);c.lineTo(W*2,H*.3);c.lineTo(-W,H*.98);c.fill();raggi(cx,cy,U*.52,52,'#07080d',3,1.1);retino('#07080d',U*.052,(x,y)=>lim((x*.7+y)*1.2-.12));
  c.save();c.translate(cx,cy);c.rotate(.14);c.fillStyle='rgba(7,8,13,.85)';c.translate(U*.035,U*.045);rett(U*.5,U*.72,'#07080d');c.translate(-U*.035,-U*.045);rett(U*.5,U*.72,col,1);c.restore();
  const e=out(seg(t,430,560));if(e>0)scritta(titolo,W*.5,H*.14,entra(titolo,U*.27,W*.84),{sy:1.35,s:mix(3,1,e),rot:-.13,col:'#fff',bordo:.16,rilievo:.12});
  const v=out(seg(t,680,850));if(v>0){c.save();c.translate(-W*1.3*(1-v),0);const y=H*.66;fascia(y,U*.21,.13);c.fillStyle='#fff';c.fill();c.lineWidth=U*.016;c.strokeStyle='#07080d';c.stroke();c.save();c.translate(W/2,y+U*.105);c.rotate(-.155);scritta(parola,0,U*.006,entra(parola,U*.17,W*.84),{col:'#07080d',bordo:0,rilievo:0});c.restore();c.restore()}
  const g=out(seg(t,820,980));if(g>0&&O.nome){const n=(O.nome+' '+(O.min||'')).toUpperCase();c.save();c.translate(W/2+W*1.2*(1-g),H*.66+U*.36);c.rotate(-.155);scritta(n,0,0,entra(n,U*.115,W*.8),{col:'#fff',bordo:.14,rilievo:.05});c.restore()}c.restore()}
 function rett(w,h,col,luce){const r=w*.09;c.fillStyle=col;c.beginPath();c.roundRect(-w/2,-h/2,w,h,r);c.fill();if(luce){c.save();c.clip();c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.moveTo(-w/2,-h/2);c.lineTo(w*.12,-h/2);c.lineTo(-w*.28,h/2);c.lineTo(-w/2,h/2);c.fill();c.restore();c.lineWidth=w*.035;c.strokeStyle='#fff';c.beginPath();c.roundRect(-w/2,-h/2,w,h,r);c.stroke()}}

 // --- rigore : le ballon posé, le but au loin, puis la suite ---
 /** Le but vu du point de penalty, filet compris. */
 function porta(cx,y,w,h,col,ink){const d=h*.3;c.save();c.lineCap='square';c.strokeStyle=ink;c.globalAlpha*=.55;c.lineWidth=U*.004;c.beginPath();for(let i=1;i<16;i++){const x=cx-w/2+w*i/16;c.moveTo(x,y-h);c.lineTo(mix(cx,x,.86),y-h+d);c.lineTo(mix(cx,x,.86),y)}for(let i=0;i<7;i++){const k=y-h+d+(h-d)*i/7;c.moveTo(cx-w*.43,k);c.lineTo(cx+w*.43,k)}c.stroke();c.globalAlpha=1;for(const[l,k]of[[U*.062,'#07080d'],[U*.034,col]]){c.lineWidth=l;c.strokeStyle=k;c.beginPath();c.moveTo(cx-w/2,y);c.lineTo(cx-w/2,y-h);c.lineTo(cx+w/2,y-h);c.lineTo(cx+w/2,y);c.stroke()}c.restore()}
 function dischetto(t,titolo){const P=O;if(O.tiro)O={...O,...O.tiro};try{puntoRigore(t,titolo)}finally{O=P}}
 function puntoRigore(t,titolo){const cx=W*.5,oy=H*.53,A=O.a,B=misto(O.a,'#05060a',O.k==='r'?.62:.34);if(t<80){tutto('#07080d');raggi(cx,oy,U*.12,50,'#fff',1,1.3);return}
  const k=seg(t,80,2000),batt=Math.max(0,1-seg(t%520,0,150));c.save();scossa(t,80,U*.04,220);const z=mix(1,1.09,k)+batt*.012;c.translate(cx,oy);c.scale(z,z);c.translate(-cx,-oy);sfondo(A,B);raggi(cx,oy-U*.2,U*.62,54,misto(A,'#05060a',.72),3,1);
  c.fillStyle='#07080d';c.fillRect(-W,oy,W*3,H*2);c.fillStyle=misto(A,'#05060a',.8);const r=caso(3);c.save();c.beginPath();c.rect(-W,oy+U*.004,W*3,H*2);c.clip();c.beginPath();for(let i=0;i<30;i++){const a=(i/29-.5)*2.7,w=.01+r()*.022;c.moveTo(cx,oy-U*.12);c.lineTo(cx+Math.tan(a-w)*H,oy+H);c.lineTo(cx+Math.tan(a+w)*H,oy+H)}c.fill();c.restore();
  porta(cx,oy+U*.01,U*.8,U*.31,'#fff','#fff');c.strokeStyle='#fff';c.lineWidth=U*.012;c.beginPath();c.moveTo(cx-U*.52,oy+U*.02);c.lineTo(cx+U*.52,oy+U*.02);c.stroke();
  const by=H*.8,br=U*.19;c.fillStyle='#fff';c.beginPath();c.ellipse(cx,by+br*.93,br*1.5,br*.34,0,0,TAU);c.fill();c.fillStyle='rgba(7,8,13,.55)';c.beginPath();c.ellipse(cx+br*.2,by+br*.95,br*.95,br*.2,0,0,TAU);c.fill();palla(cx,by,br*(1+batt*.03),.35);
  retino('#07080d',U*.05,(x,y)=>lim((Math.abs(x)*1.5+Math.abs(y)*.5)*1.2-.95));
  if(titolo){const e=out(seg(t,150,290));if(e>0)scritta('RIGORE!',cx,H*.155,entra('RIGORE!',U*.32,W*.86),{sy:1.9,s:mix(3.2,1,e),rot:-.13,col:'#fff',bordo:.15,rilievo:.12});}
  c.restore()}
 /** Un gant de gardien, doigts écartés. */
 function guanto(x,y,s,rot,col){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.lineJoin='round';const p=new Path2D(),d=(a,l,w,ox,oy)=>{const q=new Path2D();q.roundRect(-w/2,-l,w,l+.25,w/2);p.addPath(q,new DOMMatrix().translate(ox,oy).rotate(a))};d(-17,.62,.24,-.31,-.2);d(-5,.74,.25,-.1,-.26);d(6,.7,.25,.13,-.25);d(18,.56,.23,.33,-.17);d(-62,.52,.26,-.3,.2);const b=new Path2D();b.roundRect(-.44,-.38,.88,.8,.24);p.addPath(b);const m=new Path2D();m.roundRect(-.36,.44,.72,.5,.08);
  c.strokeStyle=c.fillStyle='#07080d';c.lineWidth=.17;for(const v of[p,m]){c.save();c.translate(.06,.07);c.stroke(v);c.fill(v);c.restore();c.stroke(v)}c.fillStyle='#fff';c.fill(p);c.fillStyle=col;c.fill(m);c.save();c.clip(p);c.fillStyle=col;c.fillRect(-1,-.1,2,.62);c.fillStyle='rgba(7,8,13,.22)';c.fillRect(.2,-1.2,1,2);c.restore();c.lineWidth=.035;c.beginPath();for(const X of[-.21,.02,.24]){c.moveTo(X,-.36);c.lineTo(X,-.1)}c.stroke();c.restore()}
 const RIG=1050;
 S.assegnato={ms:2300,taglio:2050,f(t){dischetto(t,1);const v=out(seg(t,520,690));if(v>0){c.save();c.translate(-W*1.3*(1-v),0);const y=H*.24+U*.18;fascia(y,U*.17,.13);c.fillStyle='#07080d';c.fill();c.lineWidth=U*.012;c.strokeStyle=O.oro;c.stroke();const n=(O.squadra+' dal dischetto').toUpperCase();c.save();c.translate(W/2,y+U*.085);c.rotate(-.155);scritta(n,0,U*.005,entra(n,U*.125,W*.86),{col:O.oro,bordo:0,rilievo:0});c.restore();c.restore()}}};
 S.rigore={ms:S.gol.ms+RIG-470,taglio:S.gol.taglio+RIG-470,f:t=>t<RIG?dischetto(t,1):S.gol.f(t-RIG+470)};
 S.rigoreSubito={ms:S.subito.ms+RIG,taglio:S.subito.taglio+RIG,f:t=>t<RIG?dischetto(t,1):S.subito.f(t-RIG)};
 /** Penalty raté : arrêté par un gant, ou envoyé dehors. `bene` quand c'est l'adversaire qui le rate. */
 S.sbagliato={ms:RIG+2700,taglio:RIG+2450,f(t){if(t<RIG)return dischetto(t,1);t-=RIG;const cx=W/2,cy=H*.45,A=O.bene?O.a:'#8d94a3',D=misto(A,'#05060a',.66),par=!O.fuori;
  if(t<200){const k=inn(seg(t,0,200));tutto('#07080d');raggi(cx,cy,mix(U*.5,U*.2,k),60,'#fff',2,1.1);palla(cx,mix(H*.8,cy,k),mix(U*.19,U*.36,k),k*5);return}
  if(t<290){const n=t<245;tutto(n?'#fff':'#07080d');raggi(cx,cy,U*.5,48,n?'#07080d':'#fff',5,1.6);scoppio(cx,cy,U*.62,n?'#07080d':'#fff',7,26);if(par)guanto(cx,cy+U*.05,U*.62,-.12,n?'#fff':'#07080d');return}
  c.save();scossa(t,290,U*.06,320);const k=seg(t,290,2450),z=mix(1,1.05,k);c.translate(cx,cy);c.scale(z,z);c.translate(-cx,-cy);
  if(O.bene)sfondo(A,D);else tutto(misto(A,'#05060a',.35));raggi(cx,cy-U*.05,U*.6,56,misto(A,'#05060a',.78),6,1.05);retino('rgba(255,255,255,.45)',U*.05,(x,y)=>lim((-x*.5-y)*1.1-.36));retino('#07080d',U*.05,(x,y)=>lim((x*.5+y)*1.15-.2));
  if(par){const f=out(seg(t,290,1500));scoppio(cx-U*.02,cy-U*.02,U*.42,'#07080d',12,24);scoppio(cx-U*.02,cy-U*.02,U*.36,O.bene?O.oro:'#fff',12,24);palla(cx+U*mix(.12,.31,f),cy-U*mix(.12,.3,f),U*.15,3+f*4);guanto(cx-U*.06,cy+U*.05,U*.44,-.16+Math.sin(t/40)*.03*(1-seg(t,290,700)),O.bene?O.a:'#5b6270')}
  else{const f=seg(t,290,1300);porta(cx,cy+U*.36,U*.86,U*.42,'#fff','#fff');const x=cx+U*mix(-.1,.3,f),y=cy+U*mix(.06,-.32,out(f)),rr=U*mix(.2,.1,f);c.save();c.globalAlpha=.8;scie(x-U*.55,y+U*.02,U*.5,rr*1.4,9,'#fff',4,0);c.restore();palla(x,y,rr,f*9)}
  const T=par?'PARATO!':'FUORI!',e=out(seg(t,430,570));if(e>0)scritta(T,cx,H*.15,entra(T,U*.32,W*.86),{sy:1.8,s:mix(3,1,e),rot:-.13,col:O.bene?O.oro:'#fff',bordo:.15,rilievo:.12});
  const v=out(seg(t,700,870));if(v>0){const n=(par?O.portiere?O.portiere+'!':'RIGORE SBAGLIATO':O.nome?'SBAGLIA '+O.nome:'RIGORE SBAGLIATO').toUpperCase();c.save();c.translate(-W*1.3*(1-v),0);const y=H*.7;fascia(y,U*.23,.13);c.fillStyle='#07080d';c.fill();c.lineWidth=U*.014;c.strokeStyle=O.bene?O.oro:'#fff';c.stroke();c.save();c.translate(cx,y+U*.115);c.rotate(-.155);scritta(n,0,U*.006,entra(n,U*.18,W*.86),{sy:1.2,col:'#fff',bordo:0,rilievo:0});c.restore();c.restore()}
  const g=out(seg(t,860,1020));if(g>0&&O.nome){const n=((par?'NO A '+O.nome:'RIGORE FALLITO')+' '+(O.min||'')).trim().toUpperCase();c.save();c.translate(cx+W*1.2*(1-g),H*.7+U*.36);c.rotate(-.155);scritta(n,0,0,entra(n,U*.11,W*.84),{col:'#fff',bordo:.14,rilievo:.05});c.restore()}c.restore()}};

 // --- cambio : le tableau lumineux du quatrième arbitre ---
 const LED={0:'01110100011000110001100011000101110',1:'00100011000010000100001000010001110',2:'01110100010000100010001000100011111',3:'11111000100010000010000011000101110',4:'00010001100101010010111110001000010',5:'11111100001111000001000011000101110',6:'00110010001000011110100011000101110',7:'11111000010001000100010000100001000',8:'01110100011000101110100011000101110',9:'01110100011000101111000010001001100'};
 function led(n,x,y,p,col,k=1){const s=String(n),w=s.length*6-1;s.split('').forEach((z,i)=>{const m=LED[z];if(!m)return;for(let j=0;j<35;j++){const X=x+(i*6+j%5-(w-1)/2)*p,Y=y+((j/5|0)-3)*p;c.fillStyle=m[j]==='1'&&j/35<k?col:'rgba(255,255,255,.07)';c.beginPath();c.arc(X,Y,p*.44,0,TAU);c.fill()}})}
 function freccia(x,y,s,su,col){c.save();c.translate(x,y);if(!su)c.rotate(Math.PI);c.beginPath();for(const[a,b]of[[0,-1],[.92,0],[.38,0],[.38,.9],[-.38,.9],[-.38,0],[-.92,0]])c.lineTo(a*s,b*s);c.closePath();c.lineJoin='round';c.lineWidth=s*.5;c.strokeStyle='#07080d';c.stroke();c.fillStyle=col;c.fill();c.restore()}
 const VERDE='#2fe07c',ROSSO='#ff3247';
 /** Une bande de joueur : flèche, puis le nom. */
 function giocatore(y,h,su,nome,col,ink,e,lato){if(e<=0)return;c.save();c.translate(lato*W*1.3*(1-e),0);fascia(y,h,.13);c.fillStyle=col;c.fill();c.lineWidth=U*.014;c.strokeStyle='#07080d';c.stroke();c.save();c.translate(W/2,y+h/2);c.rotate(-.155);freccia(-W*.38,0,h*.25,su,su?VERDE:ROSSO);scritta(nome.toUpperCase(),W*.065,U*.006,entra(nome.toUpperCase(),h*.6,W*.72),{sy:1.35,col:ink,bordo:0,rilievo:0});c.restore();c.restore()}
 S.cambio={ms:2700,taglio:2450,f(t){const cx=W/2,L=O.cambi||[],uno=L.length===1,cy=H*(uno?.37:.3);if(t<70){tutto('#07080d');raggi(cx,cy,U*.2,40,'#fff',1,1.3);return}
  c.save();const k=seg(t,70,2450);scossa(t,330,U*.035,200);sfondo(O.a,misto(O.a,'#05060a',O.k==='r'?.62:.34));raggi(cx,cy,U*.6,50,misto(O.a,'#05060a',.72),3,1);retino('rgba(255,255,255,.4)',U*.05,(x,y)=>lim((-x*.5-y)*1.1-.42));retino('#07080d',U*.05,(x,y)=>lim((x*.4+y)*1.1-.1));
  const T=uno?'CAMBIO!':L.length===2?'DOPPIO CAMBIO!':L.length===3?'TRIPLO CAMBIO!':L.length+' CAMBI!',e=out(seg(t,120,260));scritta(T,cx,H*.13,entra(T,U*.3,W*.86),{sy:uno?1.6:2.1,s:mix(3,1,e),rot:-.13,col:'#fff',bordo:.15,rilievo:.12});
  const tab=L.length<3,righe=L.length;
  if(tab&&righe){const b=back(seg(t,200,430)),y=mix(H*1.2,H*(uno?.385:.37),b),w=U*.86,h=U*(uno?.46:.6);c.save();c.translate(cx,y);c.rotate(-.05+Math.sin(t/300)*.008);for(const s of[-1,1]){c.fillStyle='#07080d';c.beginPath();c.moveTo(s*w*.3-U*.055,h*.4);c.lineTo(s*w*.3+U*.055,h*.4);c.lineTo(s*w*.36+U*.1,H);c.lineTo(s*w*.36-U*.1,H);c.fill()}
   c.fillStyle='rgba(7,8,13,.75)';c.beginPath();c.roundRect(-w/2+U*.03,-h/2+U*.04,w,h,U*.05);c.fill();c.fillStyle='#07080d';c.strokeStyle='#fff';c.lineWidth=U*.022;c.beginPath();c.roundRect(-w/2,-h/2,w,h,U*.05);c.fill();c.stroke();c.lineWidth=U*.008;c.strokeStyle='rgba(255,255,255,.25)';c.beginPath();c.moveTo(0,-h*.42);c.lineTo(0,h*.42);if(!uno){c.moveTo(-w*.45,0);c.lineTo(w*.45,0)}c.stroke();
   const on=t>470&&!(t>560&&t<610),p=U*(uno?.034:.0285);if(on)L.forEach((x,i)=>{const Y=uno?0:(i?1:-1)*h*.245,d=i*200;if(t<470+d)return;if(x.nu&&x.ne){led(x.nu,-w*.25,Y,p,ROSSO,seg(t,470+d,760+d));led(x.ne,w*.25,Y,p,VERDE,seg(t,620+d,910+d))}else{const f=h*(uno?.26:.15);freccia(-w*.25,Y,f,0,ROSSO);freccia(w*.25,Y,f,1,VERDE)}});c.restore()}
  if(uno){const x=L[0];giocatore(H*.575,U*.24,1,x.e||O.squadra,'#fff','#07080d',out(seg(t,820,990)),-1);giocatore(H*.575+U*.275,U*.2,0,x.u||'','#07080d','#fff',out(seg(t,960,1130)),1)}
  else{const n=L.length,su=tab?.545:.27,sp=tab?.415:.68,p=Math.min(U*.42,H*sp/n),y0=H*su+(H*sp-p*n)/2;L.forEach((x,i)=>{const a=(tab?820:430)+i*230;giocatore(y0+i*p,p*.47,1,x.e||'','#fff','#07080d',out(seg(t,a,a+160)),i%2?1:-1);giocatore(y0+i*p+p*.5,p*.36,0,x.u||'','#07080d','#fff',out(seg(t,a+110,a+270)),i%2?1:-1)})}
  c.restore()}};

 /** Une scène et ses durées : plus il y a de changements, plus on laisse le temps de les lire. */
 const scena=o=>{const s=S[o.tipo],x=o.tipo==='cambio'?Math.max(0,(o.cambi||[]).length-1)*420:0;return{f:s.f,ms:s.ms+x,taglio:s.taglio+x}};
 /** Dessine l'instant t (ms) d'une scène. */
 function quadro(cv,o,t,bozza){c=cv.getContext('2d');W=cv.width;H=cv.height;U=Math.min(W,H*.62);O=o;q=Math.floor(t/83);emb=o.emblema;const s=scena(o),ts=Math.floor(t/33.4)*33.4;
  if(t<s.taglio){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.save();s.f(ts);c.restore();return}
  // Sortie : un coup de sabre, l'image s'ouvre en deux.
  const b=bozza||(quadro.b||=document.createElement('canvas'));if(b.width!==W||b.height!==H||b.di!==o){b.width=W;b.height=H;b.di=o;c=b.getContext('2d');c.save();s.f(s.taglio-1);c.restore()}c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
  const k=seg(t,s.taglio,s.ms),d=inn(lim((k-.22)/.78))*W*1.25;for(const g of[-1,1]){c.save();c.translate(g*d,-g*d*.3+g*d*.0);c.beginPath();if(g<0){c.moveTo(-W,-H);c.lineTo(W*.86,0);c.lineTo(W*.14,H);c.lineTo(-W,H*2)}else{c.moveTo(W*2,-H);c.lineTo(W*.86,0);c.lineTo(W*.14,H);c.lineTo(W*2,H*2)}c.clip();c.drawImage(b,0,0);c.restore()}
  const l=1-seg(k,.0,.55);if(l>0){c.save();c.fillStyle='#fff';const w=U*.05*l;c.beginPath();c.moveTo(W*.9,-H*.06);c.lineTo(W*.5+w,H*.5);c.lineTo(W*.1,H*1.06);c.lineTo(W*.5-w,H*.5);c.fill();c.restore()}}
 /** Joue une scène par-dessus la page ; un toucher la passe. */
 function gioca(o,{dove=document.body,ritmo=1}={}){return new Promise(ok=>{const cv=document.createElement('canvas'),r=dove===document.body?{width:innerWidth,height:innerHeight}:dove.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);cv.className='festa';cv.style.cssText=`position:${dove===document.body?'fixed':'absolute'};inset:0;width:100%;height:100%;z-index:9`;dove.append(cv);let via=0,prima=0,scorso=0;
  const fine=()=>{if(via)return;via=1;cv.remove();ok()},giro=x=>{if(via)return;const v=typeof ritmo==='function'?ritmo():ritmo;const t=scorso+=(x-(prima||x))*v;prima=x;if(t>=scena(o).ms)return fine();quadro(cv,o,t);requestAnimationFrame(giro)};cv.addEventListener('pointerdown',e=>{e.preventDefault();fine()});requestAnimationFrame(giro)})}
 return{gioca,quadro,durata:o=>scena(o).ms}})();
