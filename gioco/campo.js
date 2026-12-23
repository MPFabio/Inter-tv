'use strict';
/** Le terrain vu d'en haut, avec ses petits joueurs : la vue où l'on choisit. Unités : x de -18 à 18, y = distance au but adverse. */
const Campo=(()=>{
 const TAU=Math.PI*2,lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
 const INK='#07080d',ORO='#e0b85c',F='Dela,"Dela Gothic One",sans-serif',GW=6.6,GH=4.6;
 const rgb=h=>{const n=parseInt(h.slice(1).replace(/^(.)(.)(.)$/,'$1$1$2$2$3$3'),16);return[n>>16,n>>8&255,n&255]},misto=(a,b,t)=>{const x=rgb(a),y=rgb(b);return`rgb(${x.map((v,i)=>Math.round(mix(v,y[i],t))).join()})`};
 let cv,c,W,H,D,S,O,st={},cam=0,tribuna,trama;const LUNGO=72;

 // ---------- projection ----------
 function misura(){const r=cv.parentElement.getBoundingClientRect();D=Pixel.D;W=r.width;H=r.height;cv.width=Math.round(W*D);cv.height=Math.round(H*D);const s0=W/36,s1=W/23,T=Math.max(118,H*.2)+GH*s0*.55,B=H*.8;S={s0,s1,T,K:(B-T)/(s1-s0),A:1/s0,b:(1/s0-1/s1)/34};if(O)prepara()}
 const sc=y=>1/Math.max(.004,S.A-S.b*y),px=(x,y,z=0)=>{const s=sc(y-cam);return[W/2+x*s,S.T+S.K*(s-S.s0)-z*s,s]};
 const mondo=(X,Y)=>{const s=Math.max(S.s0*.7,(Y-S.T)/S.K+S.s0),y=(S.A-1/s)/S.b+cam;return{x:(X-W/2)/s,y}};

 // ---------- décor ----------
 const punti=(k,x0,y0,w,h,pas,col,f)=>{k.fillStyle=col;k.beginPath();for(let y=0,q=0;y<h+pas;y+=pas*.86,q++)for(let x=(q%2)*pas/2;x<w+pas;x+=pas){const s=f(x/w,y/h)*pas*.6;if(s>.4){k.moveTo(x0+x+s,y0+y);k.arc(x0+x,y0+y,s,0,TAU)}}k.fill()};
 /** Tribune et trames, peintes une fois pour toutes. */
 function prepara(){const crea=(h,f)=>{const q=document.createElement('canvas');q.width=cv.width;q.height=Math.round(h*D);const k=q.getContext('2d');k.scale(D,D);f(k,h);return q},[a,,t]=O.noi.kit,ht=S.T+30;
  tribuna=crea(ht,(k,h)=>{k.fillStyle=a;k.fillRect(0,0,W,h);k.save();k.transform(1,0,-.2,1,0,0);k.fillStyle=misto(a,t==='r'?'#000000':'#ffffff',t==='r'?.5:.7);for(let x=-W*.1;x<W*1.6;x+=W*.2)k.fillRect(x,0,W*.1,h);k.restore();punti(k,0,h*.2,W,h*.8,11,INK,(x,y)=>.28+.62*y);punti(k,0,h*.3,W,h*.7,11,misto(a,'#ffffff',.55),(x,y)=>(Math.sin(x*91)+Math.sin(x*37+y*19)>.5?.42:.08));k.fillStyle=INK;k.fillRect(0,h-20,W,20);k.font='16px Silkscreen';k.textBaseline='middle';for(let x=8,i=0;x<W;i++){const s=(i%2?'FORZA ':'TUTTO ')+O.noi.nome.toUpperCase();k.fillStyle=i%2?'#fff':ORO;k.fillText(s,x,h-10);x+=k.measureText(s).width+16}});
  trama=crea(H,k=>{punti(k,0,0,W,H*.82,11,'rgba(7,40,24,.3)',(x,y)=>Math.max(0,(x*.45+y)*1.05-.8));punti(k,0,0,W,H*.4,11,'rgba(255,255,255,.16)',(x,y)=>Math.max(0,.5-y*1.1-x*.6))})}
 function prato(){c.fillStyle='#3bb266';c.fillRect(0,0,W,H);for(let i=-3;i<22;i+=2){const a=px(0,i*4)[1],b=px(0,i*4+4)[1];if(b<-4||a>H)continue;c.fillStyle='#2f9e57';c.fillRect(0,a,W,b-a+.6)}
  const poli=(P,w,col)=>{c.beginPath();P.forEach(([x,y],i)=>{const q=px(x,y);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.strokeStyle=col;c.lineWidth=w;c.lineJoin=c.lineCap='round';c.stroke()},giro=[];for(let i=0;i<=28;i++)giro.push([Math.cos(i/28*TAU)*6.6,36+Math.sin(i/28*TAU)*6.6]);
  for(const[w,col]of[[7,'rgba(7,8,13,.42)'],[3.2,'#fff']]){poli([[-17,0],[17,0],[17,72],[-17,72],[-17,0]],w,col);poli([[-17,36],[17,36]],w,col);poli(giro,w,col);for(const f of[y=>y,y=>72-y]){poli([[-11.5,f(0)],[-11.5,f(15)],[11.5,f(15)],[11.5,f(0)]],w,col);poli([[-8.4,f(0)],[-8.4,f(6)],[8.4,f(6)],[8.4,f(0)]],w,col)}}
  c.drawImage(trama,0,0,W,H);const t=px(0,0)[1];if(t>-10){const h=tribuna.height/D;c.fillStyle=INK;c.fillRect(0,-2,W,Math.max(0,t-h+4));c.drawImage(tribuna,0,t-h,W,h)}}
 function porta(){const g=px(0,0),s=g[2],x0=W/2-GW*s,x1=W/2+GW*s,y1=g[1],y0=y1-GH*s,u=st.rete||0,o=st.reteX||0;
  c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();c.fillStyle='rgba(7,8,13,.5)';c.fillRect(x0,y0,x1-x0,y1-y0);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.1;c.beginPath();
  const on=(x,y)=>{const dx=(x-(W/2+o*s))/(s*2.4),dy=(y-(y1-(st.reteZ||2)*s))/(s*2.4),e=Math.exp(-(dx*dx+dy*dy))*u;return[x+dx*e*9,y+dy*e*9-e*5]};
  for(let x=x0;x<=x1+1;x+=s*.72){for(let y=y0,i=0;y<=y1+1;y+=5,i++){const q=on(x+(y-y0)*.0,y);i?c.lineTo(...q):c.moveTo(...q)}}for(let y=y0;y<=y1+1;y+=s*.66){for(let x=x0,i=0;x<=x1+1;x+=6,i++){const q=on(x,y);i?c.lineTo(...q):c.moveTo(...q)}}c.stroke();c.restore();
  for(const[w,col]of[[9.5,INK],[5,'#fff']]){c.strokeStyle=col;c.lineWidth=w;c.lineJoin='miter';c.lineCap='butt';c.beginPath();c.moveTo(x0,y1+2);c.lineTo(x0,y0);c.lineTo(x1,y0);c.lineTo(x1,y1+2);c.stroke()}}

 // ---------- personnages ----------
 /** Un joueur : ombre et anneau au sol, puis le sprite. */
 function omino(p,kit,o={}){const q=px(p.x,p.y),L=q[2]*1.5;c.fillStyle='rgba(7,8,13,.42)';c.beginPath();c.ellipse(q[0]+2,q[1],L*.8,L*.28,0,0,TAU);c.fill();if(o.anello){c.strokeStyle=INK;c.lineWidth=8;c.beginPath();c.ellipse(q[0],q[1],L*1.15,L*.46,0,0,TAU);c.stroke();c.strokeStyle=o.anello;c.lineWidth=4;c.stroke()}Pixel.mini(c,p,kit,q,{...o,steso:o.tuffo&&!o.portiere})}
 function pallone(x,y,r,a){c.save();c.translate(x,y);c.fillStyle=INK;c.beginPath();c.arc(0,0,r*1.24,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.clip();c.rotate(a);c.fillStyle=INK;for(let i=0;i<6;i++){const u=i/5*TAU,d=i<5?r*.92:0;c.beginPath();c.arc(Math.cos(u)*d,Math.sin(u)*d,r*.32,0,TAU);c.fill()}c.restore()}
 function scritta(s,x,y,p,col,o={}){c.save();c.translate(x,y);c.rotate(o.rot??-.09);c.transform(1,0,-.16,1,0,0);c.scale(o.s||1,o.s||1);c.font=`${p}px ${F}`;const m=c.measureText(s).width,w=o.w||W*.9;if(m>w)c.scale(w/m,w/m);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=c.fillStyle=INK;c.lineWidth=p*.26;for(let i=5;i>=0;i--)c.strokeText(s,p*.09*i/5,p*.1*i/5);c.fillStyle=col;c.fillText(s,0,0);c.restore()}
 function raggi(cx,cy,r0,n,col,seme){let r=seme*7919%233280;const z=()=>(r=(r*9301+49297)%233280)/233280,R=Math.hypot(W,H);c.fillStyle=col;c.beginPath();for(let i=0;i<n;i++){const a=(i+z()*.9)/n*TAU,w=(.35+z())/n*2.2,d=r0*(.85+z()*.5);c.moveTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d);c.lineTo(cx+Math.cos(a-w/2)*R,cy+Math.sin(a-w/2)*R);c.lineTo(cx+Math.cos(a+w/2)*R,cy+Math.sin(a+w/2)*R)}c.fill()}

 /** Notre but, vu de derrière, au bas du terrain. */
 function portaNostra(){const g=px(0,LUNGO),s=g[2],x0=W/2-GW*s,x1=W/2+GW*s,y1=g[1],y0=y1-GH*s;if(y0>H)return;c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1.1;c.beginPath();for(let x=x0;x<=x1;x+=s*.72){c.moveTo(x,y0);c.lineTo(x,y1)}for(let y=y0;y<=y1;y+=s*.66){c.moveTo(x0,y);c.lineTo(x1,y)}c.stroke();for(const[w,col]of[[11,INK],[6,'#fff']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x0,y1+2);c.lineTo(x0,y0);c.lineTo(x1,y0);c.lineTo(x1,y1+2);c.stroke()}}
 function monta(tela,opz){cv=tela;c=cv.getContext('2d',{willReadFrequently:true});O=opz;misura()}
 /** Peint l'instant : g = {noi, loro, palla, chi, casa(nos possession), cam}. */
 function dipingi(g,t){cam=g.cam;c.setTransform(D,0,0,D,0,0);c.globalAlpha=1;prato();if(px(0,0)[1]>0)porta();const L=[],vis=p=>{const y=px(0,p.y)[1];return y>-20&&y<H+70},tuo=g.casa&&!g.volo;
  g.noi.forEach((p,i)=>{if(vis(p))L.push({y:p.y,f:()=>omino(p,O.noi.kit,p.portiere?{portiere:1,dietro:1}:{dietro:(p.vy||0)<1.5,num:p.num,anello:g.chi===p?ORO:tuo?'rgba(255,255,255,.85)':g.preme===p?ORO:'',tuffo:p.stordito>0?1.2*(p.x>0?1:-1):0})})});
  g.loro.forEach(p=>{if(vis(p))L.push({y:p.y,f:()=>omino(p,p.portiere?['#ff8a2b','#07080d','u']:O.loro.kit,{portiere:p.portiere,loro:1,dietro:(p.vy||0)<-1.5,anello:g.chi===p?'#ff5a66':'',tuffo:p.stordito>0?1.2*(p.x>0?1:-1):0})})});
  const B=g.palla;L.push({y:B.y+.03,f:()=>{const q=px(B.x,B.y,(B.z||0)+.35),o=px(B.x,B.y);c.fillStyle='rgba(7,8,13,.45)';c.beginPath();c.ellipse(o[0],o[1],o[2]*.5,o[2]*.2,0,0,TAU);c.fill();if(g.scia?.length>2)for(const[w,k]of[[.7,INK],[.4,'#fff']])for(let i=1;i<g.scia.length;i++){const a=px(g.scia[i-1].x,g.scia[i-1].y,g.scia[i-1].z+.35),b=px(g.scia[i].x,g.scia[i].y,g.scia[i].z+.35);c.strokeStyle=k;c.lineCap='round';c.lineWidth=b[2]*w*i/g.scia.length;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}pallone(q[0],q[1],q[2]*.5,B.a||0)}});
  L.sort((a,b)=>a.y-b.y).forEach(o=>o.f());portaNostra();
  if(g.meta&&tuo){const q=px(g.meta.x,g.meta.y),r=9+Math.sin(t/120)*2;c.strokeStyle=INK;c.lineWidth=6;c.beginPath();c.ellipse(q[0],q[1],r*1.5,r*.7,0,0,TAU);c.stroke();c.strokeStyle=ORO;c.lineWidth=3;c.stroke()}
  if(tuo)g.noi.forEach(p=>{if(p===g.chi||p.portiere||!vis(p))return;const q=px(p.x,p.y,-.9);c.font='16px Silkscreen';c.textAlign='center';c.textBaseline='top';c.lineJoin='round';{const m=c.measureText(p.nome).width/2+4;q[0]=lim(q[0],m,W-m)}c.lineWidth=5;c.strokeStyle=INK;c.strokeText(p.nome,q[0],q[1]);c.fillStyle='#fff';c.fillText(p.nome,q[0],q[1])});
  const P=g.chi;if(P&&vis(P)){const q=px(P.x,P.y,7.2),y=q[1]+Math.sin(t/160)*3;c.fillStyle=INK;c.beginPath();c.moveTo(q[0]-10,y-10);c.lineTo(q[0]+10,y-10);c.lineTo(q[0],y+5);c.fill();c.fillStyle=g.casa?ORO:'#ff5a66';c.beginPath();c.moveTo(q[0]-5.5,y-7.5);c.lineTo(q[0]+5.5,y-7.5);c.lineTo(q[0],y+.5);c.fill()}Pixel.rifinisci(cv,c)}
 return{monta,misura,dipingi,px:(x,y,z)=>px(x,y,z),mondo,strumenti:{punti,omino,misto,pallone},LUNGO}})();
