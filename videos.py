"""Résumés vidéo officiels : lit les flux publics des chaînes YouTube de chaque club et de la Serie A et complète les videos.json."""
import html, json, re, sys, urllib.request

SERIE_A = "UCBJeMCIeLQos7wacox4hmLQ"
CLUBS = [("", "inter", {"Inter": "UCvXzEblUa0cfny4HAJ_ZOWw", "Serie A": SERIE_A}), ("lazio/", "lazio", {"S.S. Lazio": "UCVtDCsB0UlIkDn2kjsva3WA", "Serie A": SERIE_A}),
 ("milan/", "(?<!inter )milan", {"AC Milan": "UCKcx1uK38H4AOkmfv4ywlrg", "Serie A": SERIE_A})]
VOULU = re.compile(r"highlight|sintesi|\bgol\b|\bgoals?\b|\d+\s?[-–]\s?\d+", re.I)
EXCLU = re.compile(r"women|femminile|primavera|\bunder\b|\bu\d\d\b|youth|classic|press conference|conferenza|\blive\b|pre.?match|penalty shot|futuro|serie [cd]\b", re.I)

def ancienne(t, annee):
    """Vrai si le titre porte une autre saison que celle de la publication (archives : « 1987/88 », « 2009/10 »)."""
    for a, b in re.findall(r"\b((?:19|20)?\d\d)/(\d\d)\b", t):
        a = int(a) + (2000 if len(a) == 2 else 0)
        if (a + 1) % 100 == int(b) and annee - a not in (0, 1): return True
    return False

def lire(chaine, ident, club):
    q = urllib.request.Request("https://www.youtube.com/feeds/videos.xml?channel_id=" + ident, headers={"User-Agent": "inter-tv (usage personnel)"})
    x = urllib.request.urlopen(q, timeout=30).read().decode("utf-8")
    for e in re.findall(r"<entry>(.*?)</entry>", x, re.S):
        g = lambda b: html.unescape(re.search(rf"<{b}>(.*?)</{b}>", e, re.S)[1])
        t = g("title")
        if "/shorts/" not in e and re.search(rf"\b{club}\b", t, re.I) and VOULU.search(t) and not EXCLU.search(t) and not ancienne(t, int(g("published")[:4])):
            yield {"id": g("yt:videoId"), "t": t, "d": g("published")[:16] + "Z", "s": chaine}

def completer(dossier, club, chaines):
    p = dossier + "videos.json"; v = {x["id"]: x for x in json.load(open(p, encoding="utf-8"))}; ok = 0
    for chaine, ident in chaines.items():
        try:
            for x in lire(chaine, ident, club): v[x["id"]] = {**x, "d": v.get(x["id"], x)["d"]}
            ok += 1
        except Exception as ex: print(chaine, "indisponible :", ex)
    l = sorted(v.values(), key=lambda x: x["d"], reverse=True)[:160]
    open(p, "w", encoding="utf-8").write("[\n" + ",\n".join(" " + json.dumps(x, ensure_ascii=False) for x in l) + "\n]\n"); print(dossier or "inter/", len(l), "vidéos")
    return ok

if __name__ == "__main__":
    if not sum(completer(*c) for c in CLUBS): sys.exit("Aucune chaîne lisible.")
