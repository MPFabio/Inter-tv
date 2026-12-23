import asyncio,random,sys
from playwright.async_api import async_playwright
from PIL import Image
W,H=(int(x) for x in (sys.argv[1:3] if len(sys.argv)>2 else (390,780)));C=sys.argv[3] if len(sys.argv)>3 else 'Inter'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();g=await b.new_page(viewport={'width':W,'height':H});err=[];g.on('pageerror',lambda e:err.append(str(e)[:200]));F=[];N={}
        async def foto(k,m=1):
            if F.count(k)<m:F.append(k);await g.screenshot(path=f'/tmp/k{len(F)-1}.png')
        await g.goto('http://localhost:8766/gioco/index.html');await g.wait_for_timeout(600);await g.click(f'[data-club={C}]');await g.wait_for_timeout(300);await g.click('#gioca');T0=asyncio.get_event_loop().time();lp=0
        while asyncio.get_event_loop().time()-T0<330:
            z=await g.evaluate("""()=>{if(!foglio.hidden)return{f:foglio.innerText};if(document.querySelector('.festa'))return{festa:1};const s=Partita.stato(),G=s.G,q=s.scena;if(s.modo==='campo'){const m=G.casa&&G.chi?G.noi.filter(p=>p!==G.chi&&!p.portiere).map(p=>{const z=Campo.px(p.x,p.y,1.8),d=Math.min(...G.loro.filter(o=>!o.portiere).map(o=>Math.hypot(o.x-p.x,o.y-p.y)));return{x:z[0],y:z[1],d,av:G.chi.y-p.y}}).filter(p=>p.y>90&&p.y<innerHeight*.78):[];return{m:'campo',casa:G.casa,chi:G.chi&&{y:G.chi.y,num:G.chi.n},ms:m,t:s.P.t,pr:G.casa&&G.chi?Math.min(...G.loro.filter(o=>!o.portiere&&o.stordito<=0).map(o=>Math.hypot(o.x-G.chi.x,o.y-G.chi.y))):9,gr:s.P.gr}}if(s.modo==='duello')return{m:'duello',noi:q.noi,pp:q.posaP,pd:q.posaD};if(s.modo==='porta')return q.nostro?{m:'tiro',T:q.T,px:q.px}:{m:'para',x:q.x,y:q.y,tuffo:!!q.tuffo,via:q.via-performance.now()};return{m:s.modo}}""")
            t=asyncio.get_event_loop().time()-T0;k=z.get('m') or ('festa' if z.get('festa') else 'x');N[k]=N.get(k,0)+1
            if 'f' in z:print('durata reale',round(t),'s',z['f'].replace('\n',' ')[:150]);await g.wait_for_timeout(400);await foto('ris');break
            if z.get('festa'):await g.wait_for_timeout(400);await g.mouse.click(W/2,H*.3);await g.wait_for_timeout(60);continue
            if k=='campo':
                if random.random()<.03:await foto('campo',3)
                if z['casa'] and z['chi'] and t-lp>.9:
                    if z['chi']['y']<17:
                        await foto('zona tiro');await g.click('[data-k="1"]' if z['gr']>=60 else '[data-k="0"]',timeout=800);lp=t;continue
                    v=[q for q in z['ms'] if q['d']>3 and q['av']>-3]
                    if v and (z['pr']<6 or random.random()<.3):
                        q=max(v,key=lambda q:q['av']+q['d']);await g.mouse.click(q['x'],q['y']);lp=t
                await g.wait_for_timeout(90)
            elif k=='duello':
                await g.wait_for_timeout(600);await foto('duello noi' if z['noi'] else 'duello loro',1)
                try:
                    i={'attesa':0,'pronto':1,'carica2':2}[z['pd']] if z['noi'] else {'corsa4':2,'finta':0,'stop':1}[z['pp']];await g.click(f'[data-k="{i}"]',timeout=700)
                except Exception as e:pass
            elif k=='tiro':
                T=z['T'];await g.wait_for_timeout(500);x=T['x']+T['w']*(.2 if z['px']>0 else .8);await g.mouse.move(x,T['y']+T['h']*.35);await g.mouse.down();await g.wait_for_timeout(350);await foto('tiro',2);await g.wait_for_timeout(60);await g.mouse.up()
            elif k=='para':
                if z['via']<-330 and not z['tuffo']:await g.mouse.click(z['x']+random.uniform(-30,30),z['y']);await g.wait_for_timeout(150);await foto('para')
                await g.wait_for_timeout(40)
            else:
                if random.random()<.1:await foto('cine',2)
                if random.random()<.3:await g.mouse.click(W/2,H*.3)
                await g.wait_for_timeout(80)
        print(err[:4],N,F);await b.close();m=min(12,len(F));q=Image.new('RGB',(6*(W+6),(m+5)//6*(H+6)),'#777')
        for i in range(m):q.paste(Image.open(f'/tmp/k{i}.png').convert('RGB'),(i%6*(W+6),i//6*(H+6)))
        q.save('/tmp/g.png')
asyncio.run(main())
