import asyncio,sys
from playwright.async_api import async_playwright
# La vraie version web, les vraies données, sur le moteur de Safari.
async def m():
    async with async_playwright() as p:
        b=await p.webkit.launch()
        for c in('milan','lazio','inter'):
            x=await b.new_context(**p.devices['iPhone 13'],timezone_id='Europe/Paris',locale='it-IT');g=await x.new_page();js=[];g.on('pageerror',lambda e:js.append(str(e)));g.on('console',lambda z:js.append(z.text[:200]) if z.type=='error' else None)
            await g.goto(f'http://127.0.0.1:8340/{c}/');await g.wait_for_timeout(14000);print(c,(await g.inner_text('#etat')),'news',await g.evaluate('D.news?.v.length'),'match',await g.evaluate('M().length'));await g.screenshot(path=f'foto/reale-{c}.png')
            await g.evaluate("document.querySelector('.installa')?.remove();aller('news')");await g.wait_for_timeout(3000);await g.screenshot(path=f'foto/reale-{c}-news.png')
            await g.evaluate("()=>{const m=M().filter(m=>m.etat==='post').at(-1);aller('matchs');E.detail=m.id;E.resume=null;rendre();chargerResume()}");await g.wait_for_timeout(5000);print(' fiche',len(await g.inner_text('#vue')),'rivivi',bool(await g.query_selector('[data-rivivi]')));await g.screenshot(path=f'foto/reale-{c}-fiche.png',full_page=True)
            if c=='milan':
                v=await g.evaluate("D.videos?.v?.[0]?.id||[...document.querySelectorAll('[data-video]')][0]?.dataset.video");print(' video',v)
                if v: await g.evaluate("v=>Pont.video(v)",v);await g.wait_for_timeout(7000);await g.screenshot(path='foto/reale-video.png')
            print(' erreurs',js[:6]);await x.close()
        await b.close()
asyncio.run(m())
