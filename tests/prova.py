"""Contrôles avant publication : ouvre les trois apps avec des données figées et les parcourt comme sur un téléphone.
Une seule erreur bloque la mise en ligne. Usage : python3 tests/prova.py [club]   (demande playwright et chromium)"""
import asyncio, functools, glob, gzip, http.server, json, os, re, shutil, sys, tempfile, threading
from playwright.async_api import async_playwright

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"
CLUB = sys.argv[1:] or ["inter", "lazio", "milan"]
ORA = "2026-12-23T12:00:00Z"
PARTITE = json.loads(gzip.open(RADICE + "tests/partite.json.gz").read())
apri = lambda f: open(RADICE + f, encoding="utf-8").read()
errori, fatti = [], 0

def verifica(vero, dove, cosa):
    global fatti
    fatti += 1
    if not vero: errori.append(f"{dove} : {cosa}"); print("  NON", dove, ":", cosa)

def domande(club, nome):
    """Les questions du jeu : cinq types différents par jour, une bonne réponse parmi cinq, jamais deux fois la même."""
    d = json.loads(apri(f"app/clubs/{club}/domande.json")); viste = set(); rotte = doppie = giorni = 0
    for g in d["G"]:
        giorni += len(g) != 5 or len({q["t"] for q in g}) != 5
        for q in g:
            rotte += len(set(q["s"])) != 5 or not 0 <= q["k"] < 5 or ("x" in q and q["s"][q["k"]] != d["F"][q["x"]][0])
            k = json.dumps([q["t"], q["s"][q["k"]], q.get("m"), q.get("u"), q.get("r") if q["t"] == "descr" else q["c"] if q["t"] == "primato" else ""]); doppie += k in viste; viste.add(k)
    verifica(len(d["G"]) > 300, nome, f"{len(d['G'])} journées de jeu"); verifica(not (rotte or doppie or giorni), nome, f"questions : {rotte} cassées, {doppie} en double, {giorni} journées mal composées")

def stagione(club, nome):
    """Les questions de la saison, écrites par stagione.py."""
    d = json.loads(apri(("" if club == "inter" else club + "/") + "stagione.json")); rotte = 0
    for q in d["Q"]:
        buco = d["U"][q["u"]][4][q["b"][0]][q["b"][1]][0] if "u" in q else ""
        rotte += len(set(q["s"])) != 5 or not 0 <= q["k"] < 5 or ("x" in q and q["s"][q["k"]] != d["F"][q["x"]][0]) or buco not in q["s"][q["k"]] or ("m" in q and len(d["M"][q["m"]]) != 7)
    verifica(not rotte and len({q["i"] for q in d["Q"]}) == len(d["Q"]), nome, f"questions de la saison : {rotte} cassées"); return {q["i"]: q["t"] for q in d["Q"]}

def sito(nome):
    """Un flux de news inventé."""
    return "<rss><channel>" + "".join(f"<item><title>{nome}, titolo di prova numero {i} con parole piuttosto lunghe</title><link>https://prova.it/{nome.replace(' ', '')}/{i}</link><pubDate>Wed, 23 Dec 2026 {9 - i % 9:02}:{i % 60:02}:00 +0000</pubDate></item>" for i in range(12)) + "</channel></rss>"

PONTE = """window.LOG=[];window.FUORI=false;const AV={on:false,anticipo:60,permesso:true,batteria:false,widget:true,prima:true,formazioni:true,gol:true,finale:true,gioco:true};
window.Pont={version:()=>1,lire:(i,u)=>__leggi(u).then(t=>window.__recu(i,FUORI?null:t)),lettore:(i,v)=>setTimeout(()=>window.__recu(i,'OK'),40),ouvrir:u=>LOG.push('apri '+u),video:v=>LOG.push('video '+v),mettreAJour(){},
 avvisi:()=>JSON.stringify(AV),imposta:j=>{Object.assign(AV,JSON.parse(j));LOG.push(j)},salva:j=>{window.SALVATO=j},partita:()=>'',batteria(){},widget(){},prova:()=>LOG.push('prova')}"""

AZIONI = """async()=>{const m=M().find(m=>m.etat==='pre'&&Date.parse(m.date)>Date.now());m.etat='in';m.st='STATUS_SECOND_HALF';m.min="70'";m.date=new Date(Date.now()-85*6e4).toISOString();m.h.s='0';m.a.s='0';m.faits=[];rendre();
 const viste=[],vera=Festa.gioca;Festa.gioca=async o=>{viste.push(o.tipo)};const q=m.h.id===CLUB.id?'h':'a',z=q==='h'?'a':'h',poi=()=>new Promise(r=>setTimeout(r,250));
 const passo=async(l,n,j,p)=>{m[l].s=n;m.faits=[...m.faits,{m:"81'",eq:m[l].id,j,g:true,...p}];rendre();await poi()};
 await passo(q,'1','M. Rossi',{});await passo(z,'1','L. Bianchi',{p:true});await passo(q,'2','A. Neri',{csc:true});
 const centro=document.querySelector('.affiche .ora')?.textContent;Festa.gioca=vera;return{viste,centro,testo:document.querySelector('.affiche').innerText}}"""

async def prova(p, club, porta):
    d = tempfile.mkdtemp(); nome = club.capitalize(); k = "" if club == "inter" else club + "/"
    shutil.copytree(RADICE + "app/assets", d, dirs_exist_ok=True)
    for f in ("club.js", "theme.css", "medaglia.webp", "domande.json"): shutil.copy(f"{RADICE}app/clubs/{club}/{f}", d)
    shutil.copy(RADICE + "habituels.json", d); open(d + "/depot.js", "w").write("const NOM_DEPOT='x/y';")
    muto = type("Q", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
    s = http.server.ThreadingHTTPServer(("127.0.0.1", porta), functools.partial(muto, directory=d)); threading.Thread(target=s.serve_forever, daemon=True).start()
    siti = {u: n for n, u in re.findall(r"\['([^']+)','(https://[^']+)'\]", apri(f"app/clubs/{club}/club.js"))}
    siti.update({u: n for _, n, u in re.findall(r"""\[(['"])(.+?)\1,'(https://[^']+)'\]""", apri(f"app/clubs/{club}/club.js"))})

    def leggi(u):
        for f in ("rosa.json", "guide.json", "videos.json", "habituels.json", "stagione.json", "voti.json"):
            if u.endswith(f): return apri(f if f == "habituels.json" else k + f)
        if u.endswith("/coppa.json"): return '{"S":2026,"T":["110","114","104","2572","103","111","105","107"]}'
        if u in siti: return sito(siti[u])
        r = PARTITE.get(u.replace("https://site.api.espn.com/apis/", ""))
        return None if r is None else json.dumps(r)

    b = await p.chromium.launch(); domande(club, nome); nuove = stagione(club, nome)
    for largo in (390, 340):
        dove = f"{nome} {largo}"; x = await b.new_context(viewport={"width": largo, "height": 780}, timezone_id="Europe/Paris", locale="it-IT"); g = await x.new_page(); g.set_default_timeout(10000); js = []
        g.on("pageerror", lambda e: js.append(str(e)))
        await x.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
        await g.clock.install(time=ORA); await g.expose_function("__leggi", leggi); await g.add_init_script(PONTE)
        pagina = lambda: g.goto(f"http://127.0.0.1:{porta}/index.html")
        async def attendi(cosa):
            # Pas de wait_for_function : la page interdit, à raison, le code écrit en texte.
            for _ in range(100):
                if await g.evaluate(cosa): return
                await g.wait_for_timeout(80)
            raise TimeoutError(cosa)
        async def stretta(q):
            l = await g.evaluate("document.documentElement.scrollWidth"); verifica(l <= largo, dove, f"{q} déborde ({l} px)")
        await pagina(); await g.wait_for_selector(".affiche", timeout=15000); await g.wait_for_timeout(1200)
        verifica(nome.upper() in (await g.inner_text(".affiche")).upper(), dove, "affiche du match sur la Home")
        verifica(await g.evaluate("!!window.SALVATO&&JSON.parse(SALVATO)!==null"), dove, "matchs transmis au widget et aux avis")
        # Chaque rubrique s'affiche et tient dans la largeur.
        for q, dentro_, almeno in (("accueil", ".mosaico .casella", 3), ("news", "#vue .art", 10), ("tv", "#vue div.tv", 8), ("matchs", "#vue [data-match]", 5), ("classements", "#vue tbody tr, #vue table tr", 18), ("rosa", "#vue .gioc", 15)):
            await g.evaluate("q=>{E.detail=null;aller(q)}", q); await g.wait_for_timeout(200)
            n = await g.evaluate("s=>document.querySelectorAll(s).length", dentro_)
            verifica(n >= almeno and len(await g.inner_text("#vue")) > 80, dove, f"rubrique {q} : {n} éléments"); await stretta(q)
        # Le tableau de la coupe : adversaires possibles, puis le vainqueur une fois le huitième joué.
        await g.evaluate("E.table='coppa';E.turno='quarterfinals';aller('classements')"); t = await g.inner_text("#vue"); verifica("Milan o Monza" in t and "Roma o Verona" in t and "Da definire" not in t, dove, f"quarts de la coupe : {t[-300:]!r}"); await stretta("quarts")
        await g.evaluate("E.turno='semifinals';rendre()"); t = await g.inner_text("#vue"); verifica("Inter o Bologna" in t and "Cremonese, Milan o Monza" in t, dove, f"demi-finales : {t[-300:]!r}"); await stretta("demi-finales")
        t = await g.evaluate("()=>{const x=D.coppa.v.find(x=>x.h.id==='103'&&x.tour==='round-of-16'),v={e:x.etat,h:x.h.s,a:x.a.s};x.etat='post';x.h.s='2';x.a.s='0';E.turno='quarterfinals';rendre();const t=document.querySelector('#vue').innerText;x.etat=v.e;x.h.s=v.h;x.a.s=v.a;E.table='sa';E.turno='';return t}"); verifica("Milan" in t and "Monza" not in t, dove, "vainqueur reporté dans le quart")
        # La fiche d'un match à venir et celle d'un match joué.
        for e in ("pre", "post"):
            i = await g.evaluate("e=>{const l=M().filter(m=>m.etat===e&&!reporte(m)),m=e==='pre'?l[0]:l.at(-1);if(m){aller('matchs');E.detail=m.id;E.resume=null;rendre();chargerResume()}return m?.id}", e); await g.wait_for_timeout(400)
            verifica(i and len(await g.inner_text("#vue")) > 80, dove, f"fiche d'un match ({e})"); await stretta("fiche " + e)
        verifica(await g.evaluate("window.retour()===true&&!E.detail"), dove, "retour depuis une fiche")
        # Les notes : fiche du match, tri de l'effectif, fiche d'un joueur de champ et du gardien.
        i = await g.evaluate("()=>{const p=[...D.voti.v.P].reverse().find(p=>M().some(m=>m.id===p.i));aller('matchs');E.detail=p.i;E.resume={id:p.i,faits:[],stats:[],compo:[]};rendre();return[p.i,p.x.length]}")
        verifica(await g.evaluate("document.querySelectorAll('.pagella').length") == i[1] and f"pagelle tutto {club}" in (await g.inner_text("#vue")).lower(), dove, "pagelle du match"); await stretta("pagelle"); await g.evaluate("window.retour()")
        await g.evaluate("E.ordine='voto';E.gio='';aller('rosa')"); l = await g.evaluate("[...document.querySelectorAll('.gioc .voto')].map(e=>+e.textContent.replace(',','.'))")
        verifica(len(l) > 10 and l == sorted(l, reverse=True) and all(3 <= v <= 10 for v in l), dove, f"moyennes : {l}")
        for r in "MG":
            await g.evaluate("r=>{E.gio=D.rosa.v.g.filter(g=>g.r===r&&mediaVoto(g))[0].id;rendre()}", r); verifica(await g.evaluate("document.querySelectorAll('.barre7 span').length>2&&document.querySelectorAll('.voce3').length>3"), dove, f"fiche avec notes ({r})"); await stretta("fiche avec notes")
        # Chaque tri a sa propre fiche : notes, valeur ou saison.
        for o, c, no in (("voto", ".barre7", ".curva,table"), ("v", ".curva", ".barre7,table"), ("g", "table", ".barre7,.curva")):
            await g.evaluate("o=>{E.ordine=o;E.gio=D.rosa.v.g.find(g=>g.r!=='G'&&mediaVoto(g)&&g.vs?.length>2&&somma(g,'g')).id;rendre()}", o); q = await g.evaluate("([a,b])=>[document.querySelectorAll('.scheda '+a).length,document.querySelectorAll(b.split(',').map(x=>'.scheda '+x).join()).length]", [c, no]); verifica(q[0] > 0 and not q[1], dove, f"fiche du tri {o} : {q}"); await stretta("fiche " + o)
        await g.evaluate("E.ordine='p';E.gio='';rendre()"); l = await g.evaluate("(()=>{const h3=[...document.querySelectorAll('#vue h3')].find(h=>/prestito/i.test(h.textContent));return[...document.querySelectorAll('#vue .gioc')].filter(b=>!h3||b.compareDocumentPosition(h3)&4).map(b=>{const g=D.rosa.v.g.find(g=>g.id===b.dataset.gio);return[somma(g,'p'),minutiDi(g)||0]})})()")
        verifica(len(l) > 10 and l == sorted(l, key=lambda x: (-x[0], -x[1])), dove, f"présences puis minutes : {l[:8]}")
        verifica("Variazione" not in await g.inner_text("#vue") and "Valutazione" in await g.inner_text("#vue"), dove, "onglets de l'effectif")
        await g.evaluate("E.ordine='r';E.gio=''")
        # Notizie par sujet : chaque titre va dans la bonne rubrique, et l'onglet ne montre que les siens.
        casi = [["Calciomercato, chieste informazioni per il centrale", "mercato"], ["Rinnovo in vista: la firma si avvicina", "mercato"], ["Le pagelle della partita: super Rossi", "partite"], ["Rossi arbitrerà la sfida: i precedenti", "partite"],
                ["Infortunio Rossi, i tempi di recupero", "infortuni"], ["Rossi: “Siamo un grande gruppo”", "interviste"], ["Primavera, vittoria nel derby", "giovani"], ["Rossi non si ferma più: destino incrociato con il capitano", ""], ["Calendario, date e guida tv", ""]]
        temi = await g.evaluate("l=>l.map(([t])=>TEMI.filter(x=>temaDi({t,u:'https://esempio.it/news/a/'},x[0])).map(x=>x[0]).join())", casi); verifica(temi == [c[1] for c in casi], dove, f"sujets : {temi}")
        await g.evaluate("l=>{window.__n=D.news.v;D.news.v=l.map(([t],i)=>({s:SITES[i%SITES.length][0],t,u:'https://esempio.it/news/'+i,d:Date.now()-i*36e5,i:''}));D.news.t++;E.site='';aller('news')}", casi)
        verifica(await g.evaluate("(()=>{const b=[...document.querySelectorAll('[data-site]')].map(x=>x.dataset.site);return TEMI.every(t=>b.includes(t[0]))&&!SITES.some(s=>b.includes(s[0]))})()"), dove, "filtres par sujet, plus par site"); await stretta("news par sujet")
        for q in ("mercato", "partite", "infortuni", "interviste", "giovani"):
            await g.evaluate("k=>{E.site=k;rendre()}", q); n = await g.evaluate("[...document.querySelectorAll('#vue .art b')].map(b=>b.textContent)"); verifica(sorted(n) == sorted(c[0] for c in casi if c[1] == q), dove, f"rubrique {q} : {n}")
        await g.evaluate("E.site='VecchioSito';rendre()"); verifica(await g.evaluate("E.site===''"), dove, "ancien filtre par site oublié")
        # Notizie d'un joueur : le bon Rossi seulement, et le lien vers la recherche.
        rosa = [{"nome": "Mario Rossi", "s": {"a": {"p": 9}}}, {"nome": "Luca Rossi", "s": {}}, {"nome": "Çağlar Bìanchi", "s": {}}]
        chi = await g.evaluate("([r,l])=>r.map(g=>{const q=parlaDi(g,r);return l.map(t=>q({t})?1:0).join('')})", [rosa, ["Rossi decisivo", "Luca Rossi in prestito", "Sebastiano Bianchi segna", "Caglar Bianchi segna", "Bianchini in gol", "Infortunio Bianchi"]]); verifica(chi == ["100000", "010000", "000101"], dove, f"articles par joueur : {chi}")
        await g.evaluate("()=>{const x=D.rosa.v.g.find(g=>g.r==='M'&&g.v);D.news.v=[1,2,3,4,5,6].map(i=>({s:SITES[0][0],t:chiaveDi(x,D.rosa.v.g)+' numero '+i+' '+'abcdef'[i]+'zzz',u:'https://esempio.it/g/'+i,d:Date.now()-i*36e6,i:''}));D.news.t++;E.ordine='r';E.gio=x.id;aller('rosa')}")
        verifica(await g.evaluate("document.querySelectorAll('.scheda .art').length") == 4, dove, "quatre articles dans la fiche"); await stretta("news d'un joueur")
        await g.evaluate("document.querySelector('.scheda .art').click()"); verifica(await g.evaluate("!!E.art&&window.retour()&&E.vue==='rosa'&&!!E.gio"), dove, "retour de l'article à la fiche")
        await g.evaluate("document.querySelector('[data-parla]').click()"); verifica(await g.evaluate("E.vue==='news'&&document.querySelectorAll('#vue .art').length===6"), dove, "toutes les news du joueur")
        await g.evaluate("()=>{D.news.v=window.__n;D.news.t++;E.q=document.querySelector('#q').value='';E.gio='';E.site='';aller('accueil')}")
        # Rivivi la partita : le score avance fait par fait, le retour ferme, la fin montre le bilan.
        await g.evaluate("""()=>{const m=M().filter(m=>m.etat==='post').at(-1);m.h.s='1';m.a.s='1';aller('matchs');E.detail=m.id;const x=(k,q,m,p,r,y={})=>({k,q,m,p,r,nome:'M.Rossi',...y});E.resume={id:m.id,stats:[],compo:[],faits:[x('gol','h',"12'",1,'1–0'),x('giallo','a',"45'+2'",1),x('cambio','h',"45'",2,0,{cambi:[{e:'A.Neri',u:'B.Verdi',ne:'9',nu:'7'}]}),x('rigore','a',"90'+3'",2,'1–1')]};rendre();window.__g=Festa.gioca;window.__s=[];Festa.gioca=async o=>{__s.push([o.tipo,o.punti,document.querySelector('.rivivi strong').textContent])};document.querySelector('[data-rivivi]').click()}""")
        await g.evaluate("document.querySelector('.rivivi .piu').click()"); await attendi("!!document.querySelector('.rivivi .ancora')")
        n = await g.evaluate("[__s,document.querySelector('.rivivi strong').textContent,document.querySelectorAll('.rivivi .visto').length,document.documentElement.scrollWidth<=innerWidth]")
        verifica([x[2] for x in n[0]] == ["0–0", "1–0", "1–0", "1–0"] and n[0][0][1] == "1–0" and n[0][3][1] == "1–1" and n[1:] == ["1–1", 4, True], dove, f"rivivi la partita : {n}")
        await g.evaluate("document.querySelector('.rivivi .ancora').click()"); verifica(await g.evaluate("window.retour()&&!document.querySelector('.rivivi')&&!!E.detail"), dove, "le retour ferme le replay"); await g.evaluate("Festa.gioca=__g;E.detail=E.resume=null")
        # Probabili formazioni : les deux équipes sur le terrain, la source, puis plus rien quand les compositions officielles sont là.
        riga = lambda k: [[["1", f"Por Tiere{k}"]], [[str(i), f"Di Fensore{k}{i}"] for i in range(2, 6)], [[str(i), f"Mario Medio{k}{i}"] for i in range(6, 9)], [[str(i), f"Attaccante{k}{i}"] for i in range(9, 12)]]
        finta = {"h": {"f": "4-3-3", "l": riga("H"), "da": [["Sito Prova", "https://esempio.it/a", 0]], "b": ["Luca Riserva"], "no": [], "db": []}, "a": {"f": "4-3-3", "l": riga("A"), "da": [], "b": [], "no": ["Mario Fermo"], "db": ["Ugo Forse"]}}
        n = await g.evaluate("p=>{const m=M().filter(m=>m.etat==='pre')[0];D.probabili={t:Date.now(),v:{[m.id]:p}};aller('matchs');E.detail=m.id;E.resume={id:m.id,faits:[],stats:[],compo:[],pre:{}};rendre();return[document.querySelectorAll('.prob .gio').length,document.querySelectorAll('.prob .cartello').length,document.querySelector('#vue').innerText]}", finta)
        verifica(n[0] == 22 and n[1] == 0 and all(x in n[2] for x in ("FensoreH2", "AttaccanteA11", "Riserva", "Fermo", "Forse", "Sito Prova", "8 titolari")), dove, f"probabili formazioni : {n[:2]}"); await stretta("probabili formazioni")
        ordine = await g.evaluate("[...document.querySelectorAll('.prob .meta')].map(m=>[...m.querySelectorAll('.linea')].map(l=>l.textContent))"); verifica(ordine[0][0].endswith("TiereH") and ordine[1][-1].endswith("TiereA") and ordine[0][1].index("H2") < ordine[0][1].index("H5") and ordine[1][2].index("A5") < ordine[1][2].index("A2"), dove, f"places sur le terrain : {ordine}")
        verifica(await g.evaluate("probabili({...M().find(m=>m.id===E.detail),etat:'in'})===''&&(E.resume.compo=[1],probabili(M().find(m=>m.id===E.detail)))===''"), dove, "probabili formazioni retirées une fois les vraies connues"); await g.evaluate("E.detail=null;E.resume=null")
        # L'arbitre dans la fiche du match, avant et après.
        for stato in ("pre", "post"):
            n = await g.evaluate("s=>{const m=M().filter(m=>m.etat===s).at(s==='pre'?0:-1);D.arbitri={t:Date.now(),v:{[m.id]:'Mario <b>Rossi'}};E.detail=m.id;E.resume={id:m.id,faits:[],stats:[],compo:[]};rendre();const t=document.querySelector('#vue').innerText;E.detail=null;return t}", stato); verifica("Arbitro" in n and "Mario <b>Rossi" in n, dove, f"arbitre ({stato})")
        # Un texte piégé venu d'une source reste du texte, dans chaque rubrique.
        sporchi = await g.evaluate("""()=>{const v='<img src=x class=trappola onerror=alert(1)>',copia=JSON.stringify([D.matchs.v,D.news?.v,D.sa?.v,D.rosa.v]),sporca=o=>{for(const k in o)if(o[k]&&typeof o[k]==='object')sporca(o[k]);else if(['n','t','nome','lieu','j','tv','club'].includes(k)&&typeof o[k]==='string')o[k]=v};
          [D.matchs.v,D.news?.v,D.sa?.v,D.rosa.v.g].forEach(o=>o&&sporca(o));const l=[];for(const x of ['accueil','news','tv','matchs','classements','rosa'])try{aller(x);if(document.querySelector('.trappola'))l.push(x)}catch(e){l.push(x+' '+e.message)}
          const [a,b,c,d]=JSON.parse(copia);D.matchs.v=a;if(b)D.news.v=b;if(c)D.sa.v=c;D.rosa.v=d;aller('accueil');return l}""")
        verifica(not sporchi, dove, f"texte d'une source pris pour du code : {sporchi}"); verifica(await g.evaluate("cifra('2<b>')==='2b'"), dove, "scores nettoyés")
        # Les avis se règlent.
        await g.evaluate("aller('accueil')"); await g.click("[data-attiva]"); await g.wait_for_timeout(300); verifica('"on":true' in "".join(await g.evaluate("LOG")).replace(" ", ""), dove, "avis activés")
        await g.click("#campana"); await g.wait_for_timeout(300); await g.click("[data-prova]"); verifica("prova" in await g.evaluate("LOG"), dove, "avis d'essai"); await stretta("avis"); await g.evaluate("window.retour()")
        # Un direct : but pour nous, penalty contre, but contre son camp en notre faveur.
        await g.evaluate("window.chargerDirect=async()=>{};aller('accueil')"); a = await g.evaluate(AZIONI)
        verifica(a["viste"] == ["gol", "rigoreSubito", "gol"], dove, f"animations du direct : {a['viste']}")
        verifica(re.search(r"2\s?[–-]\s?1|1\s?[–-]\s?2", a["testo"]), dove, f"score du direct : {a['testo'][:60]!r}"); await stretta("direct")
        # Le jeu : une journée entière, puis le lendemain.
        await pagina(); await g.wait_for_selector("[data-gioca]", timeout=15000); await g.wait_for_timeout(500); await g.click("[data-gioca]");
        dentro = "document.querySelector('#gioco').shadowRoot"
        await attendi(f"!!{dentro}?.querySelector('[data-m=sfida]')"); await g.evaluate(f"{dentro}.querySelector('[data-m=sfida]').click()"); tipi = []
        for n in range(5):
            tipi.append(await g.evaluate("Gioco.stato.d.tipo"))
            verifica(await g.evaluate(f"[...{dentro}.querySelectorAll('.testa,.scheda,.testo,.nome')].every(e=>e.getBoundingClientRect().right<=innerWidth+1&&(!e.matches('.nome')||e.scrollWidth<=e.clientWidth+1))"), dove, f"question {tipi[-1]} trop large")
            await g.evaluate(f"{dentro}.querySelectorAll('.nome')[Gioco.stato.d.giusta].click()"); await attendi(f"!!{dentro}.querySelector('.foglio .avanti')"); await g.evaluate(f"{dentro}.querySelector('.foglio .avanti').click()")
        verifica(len(set(tipi)) == 5, dove, f"types du jour : {tipi}")
        verifica("5/5" in await g.evaluate(f"{dentro}.querySelector('.fine').innerText"), dove, "résultat de la sfida")
        verifica(await g.evaluate("window.retour();window.retour();document.querySelector('#gioco').hidden"), dove, "retour depuis le jeu")
        verifica(await g.evaluate("Gioco.oggi(CLUB.nom).fatta"), dove, "sfida notée comme jouée")
        await g.clock.set_system_time("2026-12-24T12:00:00Z"); verifica(not await g.evaluate("Gioco.oggi(CLUB.nom).fatta"), dove, "nouvelle sfida le lendemain")
        # La journée de jeu change à 8 heures, heure de Paris, été comme hiver.
        giorni = []
        for q in ("2026-12-30T06:59:00Z", "2026-12-30T07:00:00Z", "2026-12-31T06:30:00Z", "2027-07-10T05:59:00Z", "2027-07-10T06:01:00Z", "2027-01-01T03:00:00Z"): await g.clock.set_system_time(q); giorni.append(await g.evaluate("Gioco.giorno"))
        verifica(giorni == ["2026-12-29", "2026-12-30", "2026-12-30", "2027-07-09", "2027-07-10", "2026-12-31"], dove, f"journée de jeu : {giorni}")
        await g.clock.set_system_time("2026-12-30T20:00:00Z"); verifica(await g.evaluate("Gioco.oggi(CLUB.nom).tra") == "11 ore", dove, "temps avant la prochaine sfida")
        await g.evaluate("()=>{const p=window.Pont.partita;window.Pont.partita=()=>'gioco';window.__partita();window.Pont.partita=p}"); await attendi(f"!!{dentro}?.querySelector('[data-m=sfida]')"); verifica(await g.evaluate("!document.querySelector('#gioco').hidden"), dove, "l'avis ouvre le jeu"); await g.evaluate("window.retour()")
        await g.clock.set_system_time("2026-12-30T12:00:00Z")
        # Figurine cachée : ni nationalité ni initiales, et rien ne déborde une fois tout découvert.
        await g.evaluate("gioca()"); await attendi(f"!!{dentro}?.querySelector('[data-m=sfida]')")
        await g.evaluate("()=>{window.__m=localStorage.getItem('chie');const l=Gioco.dati.G,k=l.findIndex(q=>q.some(z=>z.t==='coperta'&&z.a.length===5)),q=l[k].find(z=>z.t==='coperta'&&z.a.length===5);Gioco.dati.G=l.map(()=>[q,...l[k].filter(z=>z!==q)]);Gioco.dati.sta=[]}")
        await g.evaluate(f"{dentro}.querySelector('[data-m=sfida]').click()")
        while await g.evaluate(f"!!{dentro}.querySelector('.scopri')"): await g.evaluate(f"{dentro}.querySelector('.scopri').click()")
        indizi = await g.evaluate(f"[...{dentro}.querySelectorAll('.aiuti small')].map(e=>e.textContent)"); verifica(indizi[0] == "Nato nel" and indizi[1].startswith(("Con ", "In carriera")) and indizi[2:] == ["Ha giocato anche", "Più partite"], dove, f"ordre des indices : {indizi}")
        await g.wait_for_timeout(1200)
        verifica(await g.evaluate(f"(()=>{{const c={dentro}.querySelector('.carta').getBoundingClientRect();return[...{dentro}.querySelectorAll('.aiuti b')].every(b=>{{const r=document.createRange();r.selectNodeContents(b);const q=r.getBoundingClientRect();return q.right<=innerWidth-12&&(q.bottom<=c.top+6||q.right<=c.left+6)}})}})()"), dove, "indices sous la figurine")
        await g.evaluate("window.retour();window.retour();window.__m===null?localStorage.removeItem('chie'):localStorage.setItem('chie',window.__m)")
        # La phrase de fin suit le score, aussi quand on rouvre une sfida déjà jouée.
        frasi = await g.evaluate("""()=>{const m=localStorage.getItem('chie'),n=CLUB.nom,d=new Date,o=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),l=[];
          for(let k=0;k<6;k++){localStorage.setItem('chie',JSON.stringify({[n]:{n:1,g:o,giuste:k,pt:0,perfette:0,rec:0,album:{},u:[0,1,2,3,4].map(i=>i<k),up:0}}));gioca();rendre();const r=document.querySelector('#gioco').shadowRoot;r.querySelector('[data-m=sfida]').click();rendre();l.push(r.querySelector('.numero').textContent+' '+r.querySelector('.cosa').textContent);window.retour();window.retour()}
          m===null?localStorage.removeItem('chie'):localStorage.setItem('chie',m);return l}""")
        verifica(frasi == ["0/5 Domani andrà meglio", "1/5 Si può fare di più", "2/5 Così così", "3/5 Bene!", "4/5 Bravissimo!", "5/5 Perfetta!"], dove, f"phrases de fin : {frasi}")
        # Chaque jour, une question de la saison tant qu'il en reste, jamais deux fois la même.
        if nuove:
            viste = []
            for giorno in range(24, 28):
                await g.clock.set_system_time(f"2026-12-{giorno}T12:00:00Z"); await g.evaluate("gioca()"); await attendi(f"!!{dentro}?.querySelector('[data-m=sfida]')")
                await g.evaluate(f"{dentro}.querySelector('[data-m=sfida]').click()"); tipi = []; quante = 0; c = await g.evaluate("JSON.parse(localStorage.getItem('chie'))[CLUB.nom].corso.s"); viste.append(c)
                for n in range(5):
                    await g.evaluate("rendre()")  # l'accueil se met à jour derrière le jeu
                    d = await g.evaluate("({t:Gioco.stato.d.tipo,s:Gioco.dati.sta.includes(Gioco.stato.Q[Gioco.stato.n])?Gioco.stato.Q[Gioco.stato.n].i:'',x:!Gioco.stato.d.x||!!Gioco.stato.d.x.n})"); tipi.append(d["t"]); quante += bool(d["s"])
                    if d["s"]: verifica(d["s"] == c and nuove.get(c) == d["t"] and d["x"], dove, f"question de la saison {c} : {d}")
                    verifica(await g.evaluate(f"[...{dentro}.querySelectorAll('.testa,.scheda,.testo,.nome,.prato')].every(e=>e.getBoundingClientRect().right<=innerWidth+1)"), dove, f"question {d['s'] or d['t']} déborde")
                    await g.evaluate(f"{dentro}.querySelectorAll('.nome')[Gioco.stato.d.giusta].click()"); await attendi(f"!!{dentro}.querySelector('.foglio .avanti')"); await g.evaluate(f"{dentro}.querySelector('.foglio .avanti').click()")
                verifica(await g.evaluate(f"{dentro}.querySelector('.numero').textContent+{dentro}.querySelectorAll('.fine .caselle .si').length") == "5/55", dove, "résultat compté malgré les rafraîchissements : " + await g.evaluate(f"{dentro}.querySelector('.numero').textContent"))
                verifica(await g.evaluate(f"{dentro}.querySelector('.cosa').textContent") == "Perfetta!", dove, "phrase d'un 5/5 : " + await g.evaluate(f"{dentro}.querySelector('.cosa').textContent"))
                verifica(len(set(tipi)) == 5 and quante == 1, dove, f"types du jour avec la saison : {tipi}, {quante} de la saison"); await g.evaluate("window.retour();window.retour()")
            verifica(len({v for v in viste if v}) == min(4, len(nuove) - 1), dove, f"questions de la saison : {viste}")
        # Sans réseau, l'app garde ses dernières données.
        await g.add_init_script("window.FUORI=true"); await pagina(); await g.wait_for_timeout(1200); verifica(await g.query_selector(".affiche"), dove, "Home sans réseau")
        verifica(not js, dove, f"erreurs dans la page : {js[:3]}"); await x.close(); print(dove, "controllato")
    await b.close(); s.shutdown()

async def tutto():
    for f in glob.glob(RADICE + "**/*.json", recursive=True):
        if "/sortie/" not in f:
            try: json.load(open(f, encoding="utf-8"))
            except ValueError as e: verifica(False, os.path.relpath(f, RADICE), e)
    async with async_playwright() as p:
        for n, c in enumerate(CLUB):
            try: await prova(p, c, 8310 + n)
            except Exception as e: verifica(False, c.capitalize(), f"contrôle interrompu : {type(e).__name__} {str(e)[:400]}")
    print(f"{fatti - len(errori)} contrôles réussis sur {fatti}"); sys.exit(1 if errori else 0)

asyncio.run(tutto())
