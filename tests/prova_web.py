"""Contrôles de la version web : la construit, l'ouvre et la parcourt avec des données figées. Usage : python3 tests/prova_web.py [chromium|webkit] [dossier des captures]"""
import asyncio, functools, gzip, http.server, json, os, re, subprocess, sys, tempfile, threading
from playwright.async_api import async_playwright

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"; MOTORE = sys.argv[1] if len(sys.argv) > 1 else "chromium"; FOTO = sys.argv[2] if len(sys.argv) > 2 else ""
ORA = "2026-12-23T12:00:00Z"; PARTITE = json.loads(gzip.open(R + "tests/partite.json.gz").read()); errori, fatti = [], 0
apri = lambda f: open(R + f, encoding="utf-8").read()

def verifica(vero, dove, cosa):
    global fatti
    fatti += 1
    if not vero: errori.append(cosa); print("  NON", dove, ":", cosa)

async def prova(p, b, club, porta):
    nome = club.capitalize(); k = "" if club == "inter" else club + "/"; dove = f"{nome} web {MOTORE}"; js, fuori, spento, chiesti = [], [], [False], []
    siti = [n for _, n in re.findall(r"""\[(['"])(.+?)\1,'https://""", apri(f"app/clubs/{club}/club.js"))]
    settimana = json.dumps([{"s": siti[i % len(siti)], "t": f"{chr(65 + i % 26) * 6} {chr(66 + i % 24) * 7} {i}", "u": f"https://prova.it/{i}", "d": 1798016400 - i * 600} for i in range(30)])
    x = await b.new_context(**{**p.devices["iPhone 13"], "timezone_id": "Europe/Paris", "locale": "it-IT", "service_workers": "block"}); g = await x.new_page(); g.set_default_timeout(10000)
    g.on("pageerror", lambda e: js.append(str(e))); g.on("console", lambda m: js.append(m.text) if "Content Security Policy" in m.text else None)

    async def rete(r):
        u = r.request.url
        if "127.0.0.1" in u: return await r.continue_()
        chiesti.append(u); t = None
        if spento[0]: return await r.abort()
        if u.endswith("/semaine.json"): t = settimana
        for f in ("rosa.json", "guide.json", "videos.json", "stagione.json", "voti.json"):
            if u.endswith(f): t = apri(k + f)
        if u.endswith("/habituels.json"): t = apri("habituels.json")
        if u.endswith("/coppa.json"): t = '{"S":2026,"T":["110","114","104","2572","103","111","105","107"]}'
        m = PARTITE.get(u.replace("https://site.api.espn.com/apis/", ""))
        if t is None and m is not None: t = json.dumps(m)
        if t is None: fuori.append(u); return await r.abort()
        await r.fulfill(body=t, content_type="text/plain", headers={"access-control-allow-origin": "*"})
    await x.route("**/*", rete); await g.clock.install(time=ORA)
    await g.add_init_script("window.APERTI=[];window.open=u=>{APERTI.push(u);return null}")
    async def foto(n):
        if FOTO: await g.screenshot(path=f"{FOTO}/{club}-{n}.png")
    async def attendi(cosa):
        for _ in range(100):
            if await g.evaluate(cosa): return
            await g.wait_for_timeout(80)
        raise TimeoutError(cosa)

    await g.goto(f"http://127.0.0.1:{porta}/{club}/"); await g.wait_for_selector(".affiche", timeout=15000); await g.wait_for_timeout(3500); await foto("home")
    verifica(nome.upper() in (await g.inner_text(".affiche")).upper(), dove, "affiche du match")
    verifica(await g.evaluate("getComputedStyle(document.querySelector('#campana')).visibility") == "hidden", dove, "cloche visible")
    verifica(not await g.query_selector("[data-attiva],[data-maj]"), dove, "invitation aux avis ou à la mise à jour")
    verifica(bool(await g.query_selector(".installa")), dove, "conseil pour l'écran d'accueil")
    await g.click(".installa [data-no]"); verifica(not await g.query_selector(".installa"), dove, "conseil refermé")
    for q, dentro, almeno in (("accueil", ".mosaico .casella", 3), ("news", "#vue .art", 10), ("tv", "#vue div.tv", 8), ("matchs", "#vue [data-match]", 5), ("classements", "#vue tbody tr, #vue table tr", 18), ("rosa", "#vue .gioc", 15)):
        await g.evaluate("q=>{E.detail=null;aller(q)}", q); await g.wait_for_timeout(400); n = await g.evaluate("s=>document.querySelectorAll(s).length", dentro); verifica(n >= almeno, dove, f"rubrique {q} : {n} éléments")
        l = await g.evaluate("document.documentElement.scrollWidth-innerWidth"); verifica(l <= 0, dove, f"{q} déborde de {l} px"); await foto(q)
        if q == "news":
            verifica("Al momento non rispondono" not in await g.inner_text("#vue"), dove, "sites annoncés en panne"); await g.click("#vue .art"); verifica((await g.evaluate("APERTI.at(-1)") or "").startswith("https://prova.it/") and not await g.evaluate("!!E.art"), dove, "l'article s'ouvre sur son site")
    # Vidéo : lecteur dans la page, refermé par le bouton puis par le geste « retour ».
    for via in ("bottone", "gesto"):
        await g.evaluate("Pont.video('dQw4w9WgXcQ')"); verifica(await g.evaluate("document.querySelector('.lettore iframe')?.src.startsWith('https://www.youtube-nocookie.com/embed/')"), dove, "lecteur vidéo")
        if via == "bottone": await g.click(".lettore [data-via]")
        else: await g.evaluate("window.dispatchEvent(new PopStateEvent('popstate'))")
        verifica(not await g.query_selector(".lettore"), dove, f"lecteur refermé ({via})")
    # Un match joué : fiche, notes, puis « Rivivi ».
    await g.evaluate("()=>{const m=M().filter(m=>m.etat==='post'&&!reporte(m)).at(-1);aller('matchs');E.detail=m.id;E.resume=null;rendre();chargerResume()}"); await g.wait_for_timeout(900); await foto("partita")
    verifica(len(await g.inner_text("#vue")) > 150, dove, "fiche d'un match joué")
    await g.evaluate("""()=>{const m=M().find(m=>m.id===E.detail),x=(k,q,m,p,r)=>({k,q,m,p,r,nome:'M.Rossi'});E.resume={id:m.id,stats:[],compo:[],faits:[x('gol','h',"12'",1,'1–0'),x('giallo','a',"40'",1)]};rendre()}""")
    if await g.query_selector("[data-rivivi]"):
        await g.click("[data-rivivi]"); await g.wait_for_timeout(1500); verifica(bool(await g.query_selector(".rivivi")), dove, "Rivivi la partita"); await foto("rivivi"); await g.evaluate("history.back()"); await g.wait_for_timeout(500); verifica(not await g.query_selector(".rivivi"), dove, "retour depuis Rivivi")
    else: verifica(False, dove, "bouton Rivivi absent")
    await g.evaluate("window.retour();aller('accueil')"); await g.evaluate("gioca()"); await attendi("!document.querySelector('#gioco').hidden&&!!document.querySelector('#gioco').shadowRoot?.querySelector('[data-m=sfida]')"); await g.wait_for_timeout(500); await foto("gioco"); await g.evaluate("window.retour();window.retour()")
    # Une animation de but se joue jusqu'au bout.
    await g.evaluate("()=>{const m=M().filter(m=>m.etat==='post').at(-1);festa({tipo:'gol',m:m.id,q:m.h.id===CLUB.id?'h':'a',nome:'Rossi',min:\"12'\"})}".replace('\"', '"')); await attendi("!!document.querySelector('canvas.festa')"); await g.wait_for_timeout(1100); await foto("gol"); await attendi("!document.querySelector('canvas.festa')")
    # Sans réseau, les dernières données restent.
    spento[0] = True; await g.reload(); await g.wait_for_timeout(1500); verifica(bool(await g.query_selector(".affiche")), dove, "Home sans réseau")
    verifica(not js, dove, f"erreurs : {js[:3]}"); strani = [u for u in chiesti if not re.match(r"https://(site\.api\.espn\.com|raw\.githubusercontent\.com|www\.youtube-nocookie\.com)/", u) and not re.search(r"\.(png|jpe?g|webp|svg)|espncdn|ytimg|image|wikimedia", u)]
    verifica(not strani, dove, f"adresses inattendues : {strani[:3]}"); await x.close(); print(dove, "controllato")

async def tutto():
    d = tempfile.mkdtemp() + "/sito"; subprocess.run([sys.executable, R + "web/costruisci.py", d, "1"], check=True)
    muto = type("Q", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None}); s = http.server.ThreadingHTTPServer(("127.0.0.1", 8330), functools.partial(muto, directory=d)); threading.Thread(target=s.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await getattr(p, MOTORE).launch()
        for club in ("inter", "lazio", "milan"):
            try: await prova(p, b, club, 8330)
            except Exception as e: verifica(False, club, f"contrôle interrompu : {type(e).__name__} {str(e)[:400]}")
        # Le service worker : la page s'ouvre même serveur éteint.
        x = await b.new_context(**p.devices["iPhone 13"]); g = await x.new_page(); await g.goto("http://127.0.0.1:8330/"); verifica(await g.evaluate("document.querySelectorAll('a').length") == 3, "scelta", "trois équipes")
        if FOTO: await g.wait_for_timeout(500); await g.screenshot(path=f"{FOTO}/scelta.png")
        await g.goto("http://127.0.0.1:8330/milan/")
        try:
            await g.evaluate("Promise.race([navigator.serviceWorker.ready.then(()=>1),new Promise((_,k)=>setTimeout(()=>k(Error('service worker absent')),15000))])"); await g.wait_for_timeout(1500); s.shutdown(); s.server_close(); await g.goto("http://127.0.0.1:8330/milan/"); verifica(await g.evaluate("!!window.__partita&&!!document.querySelector('#onglets button')"), "hors ligne", "la page démarre serveur éteint")
        except Exception as e: verifica(False, "hors ligne", f"{type(e).__name__} {str(e)[:200]}")
        await b.close()
    print(f"{fatti - len(errori)} contrôles réussis sur {fatti} (version web, {MOTORE})"); sys.exit(1 if errori else 0)

asyncio.run(tutto())
