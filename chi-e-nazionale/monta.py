import json,base64,re
import os
A=os.environ.get('APP','../app/');b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
f=''.join(f'@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{b(A+"assets/"+p)})}}' for n,w,p in(('Barlow',500,'barlow-500.woff2'),('Barlow',600,'barlow-600.woff2'),('Dela',400,'dela.woff2')))
h=f'''<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Chi è?</title><style>{f}
:root{{--ink:#07080d;--oro:#e0b85c;--club:#86cdf5}}html,body{{margin:0;height:100%;background:#07080d;overscroll-behavior:none}}body{{display:flex;flex-direction:column;height:100dvh;max-width:520px;margin:auto}}#g{{flex:1;min-height:0}}
.app{{display:flex;gap:1px;background:#07080d;font:600 15px Barlow}}.app button{{flex:1;min-height:44px;border:0;background:#191d29;color:#b9c1d0;font:inherit}}.app [aria-pressed=true]{{background:#e0b85c;color:#07080d}}
{open('chi.css').read()}</style></head><body><div id="g"></div><nav class="app" aria-label="App"><button data-c="Inter" data-k="#0a5bd3">Tutto Inter</button><button data-c="Lazio" data-k="#86cdf5">Tutto Lazio</button><button data-c="Milan" data-k="#d8102a">Tutto Milan</button></nav>
<script>{open('chi.js').read()}
{open('gioco.js').read()}
const U_={open('formazioni.json').read()};const DATI=[{open('fiches.json').read()},{{...{open('eventi.json').read()},U:U_}},{{Inter:{open('sfide-Inter.json').read()},Lazio:{open('sfide-Lazio.json').read()},Milan:{open('sfide-Milan.json').read()}}}];
const B=[...document.querySelectorAll('.app button')],apri=b=>{{B.forEach(x=>x.setAttribute('aria-pressed',x===b));document.documentElement.style.setProperty('--club',b.dataset.k);document.documentElement.style.setProperty('--sur-club',b.dataset.c==='Lazio'?'#07080d':'#fff');Gioco.apri(document.getElementById('g'),{{club:b.dataset.c,dati:Chi.tutti.length?null:DATI,chiudi(){{}}}})}};
B.forEach(b=>b.onclick=()=>apri(b));apri(B.find(b=>b.dataset.c==={{}}[0])||B[1]);</script></body></html>'''
open('index.html','w').write(h.replace("B.find(b=>b.dataset.c==={}[0])||",''));print(len(h)//1024,'Ko')
