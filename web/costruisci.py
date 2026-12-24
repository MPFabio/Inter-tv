"""Construit la version web des trois apps à partir des mêmes pages. Usage : python3 web/costruisci.py DOSSIER NUMERO"""
import json, os, re, shutil, sys

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"; OUT, N = sys.argv[1].rstrip("/") + "/", sys.argv[2] if len(sys.argv) > 2 else "0"
DEPOT = os.environ.get("GITHUB_REPOSITORY", "MPFabio/tutto-calcio"); COLORI = {"inter": "#0a5bd3", "lazio": "#86cdf5", "milan": "#d8102a"}
leggi = lambda f: open(R + f, encoding="utf-8").read()
def scrivi(f, t): open(OUT + f, "w", encoding="utf-8").write(t)
def cambia(t, a, b):
    if t.count(a) != 1: sys.exit(f"« {a[:60]} » introuvable ou répété dans les pages")
    return t.replace(a, b)

shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
for club, colore in COLORI.items():
    d = f"{club}/"; nome = "Tutto " + club.capitalize()
    # Les polices .ttf et la liste de blocage ne servent qu'à la partie Android.
    shutil.copytree(R + "app/assets", OUT + d, ignore=shutil.ignore_patterns("*.ttf", "rifiuta.js"))
    for f in ("club.js", "theme.css", "medaglia.webp", "domande.json"): shutil.copy(f"{R}app/clubs/{club}/{f}", OUT + d)
    shutil.copy(R + "habituels.json", OUT + d); shutil.copy(R + "web/web.js", OUT + d); shutil.copy(R + "web/web.css", OUT + d)
    for m in (180, 512): shutil.copy(f"{R}web/icone/{club}-{m}.png", f"{OUT}{d}icona-{m}.png")
    scrivi(d + "depot.js", f"const NOM_DEPOT='{DEPOT}';")
    scrivi(d + "vecchio.js", re.sub(r"<p>.*?</p>", "<p>Il browser è troppo vecchio. Su iPhone serve iOS 16.4 o più recente: aggiorna il telefono, poi riapri la pagina.</p>", leggi("app/assets/vecchio.js")))
    h = leggi("app/assets/index.html")
    h = cambia(h, "width=device-width,initial-scale=1", "width=device-width,initial-scale=1,viewport-fit=cover")
    h = cambia(h, "connect-src 'self';", "connect-src 'self' https://site.api.espn.com https://raw.githubusercontent.com; frame-src https://www.youtube-nocookie.com; manifest-src 'self'; worker-src 'self';")
    h = cambia(h, "<title>Tutto</title>", f'<title>{nome}</title><meta name="robots" content="noindex"><meta name="theme-color" content="#07080d"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="{nome}"><link rel="manifest" href="app.webmanifest"><link rel="icon" href="icona-180.png"><link rel="apple-touch-icon" href="icona-180.png">')
    h = cambia(h, '<link rel="stylesheet" href="theme.css">', '<link rel="stylesheet" href="theme.css"><link rel="stylesheet" href="web.css">')
    h = cambia(h, '<script src="depot.js"></script>', '<script src="web.js"></script><script src="depot.js"></script>'); scrivi(d + "index.html", h)
    scrivi(d + "app.webmanifest", json.dumps({"name": nome, "short_name": nome, "lang": "it", "id": "./", "start_url": "./", "scope": "./", "display": "standalone", "background_color": "#07080d", "theme_color": "#07080d", "icons": [{"src": f"icona-{m}.png", "sizes": f"{m}x{m}", "type": "image/png"} for m in (180, 512)]}, ensure_ascii=False))
    file = ["./"] + sorted(f for f in os.listdir(OUT + d) if f not in ("index.html", "POLICES-LICENCE.txt"))
    scrivi(d + "sw.js", cambia(cambia(leggi("web/sw.js"), "tutto-VERSIONE", f"tutto-{N}-{club}"), "/*FILES*/", ",".join(json.dumps(f) for f in file)))
shutil.copy(R + "web/scelta.html", OUT + "index.html"); print("version web", N, ":", ", ".join(COLORI))
