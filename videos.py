"""Résumés vidéo officiels de l'Inter : lit les flux publics des chaînes YouTube Inter et Serie A et complète videos.json."""
import html, json, re, sys, urllib.request

CHAINES = {"Inter": "UCvXzEblUa0cfny4HAJ_ZOWw", "Serie A": "UCBJeMCIeLQos7wacox4hmLQ"}
VOULU = re.compile(r"highlight|sintesi|\bgol\b|\bgoals?\b|\d+\s?[-–]\s?\d+", re.I)
EXCLU = re.compile(r"women|femminile|primavera|\bunder\b|\bu\d\d\b|youth|classic|press conference|conferenza|\blive\b|pre.?match|penalty shot", re.I)

def lire(chaine, ident):
    q = urllib.request.Request("https://www.youtube.com/feeds/videos.xml?channel_id=" + ident, headers={"User-Agent": "inter-tv (usage personnel)"})
    x = urllib.request.urlopen(q, timeout=30).read().decode("utf-8")
    for e in re.findall(r"<entry>(.*?)</entry>", x, re.S):
        g = lambda b: html.unescape(re.search(rf"<{b}>(.*?)</{b}>", e, re.S)[1])
        t = g("title")
        if "/shorts/" not in e and re.search(r"\binter\b", t, re.I) and VOULU.search(t) and not EXCLU.search(t):
            yield {"id": g("yt:videoId"), "t": t, "d": g("published")[:16] + "Z", "s": chaine}

def main():
    v = {x["id"]: x for x in json.load(open("videos.json", encoding="utf-8"))}; ok = 0
    for chaine, ident in CHAINES.items():
        try:
            for x in lire(chaine, ident): v[x["id"]] = {**x, "d": v.get(x["id"], x)["d"]}
            ok += 1
        except Exception as ex: print(chaine, "indisponible :", ex)
    if not ok: sys.exit("Aucune chaîne lisible.")
    l = sorted(v.values(), key=lambda x: x["d"], reverse=True)[:160]
    open("videos.json", "w", encoding="utf-8").write("[\n" + ",\n".join(" " + json.dumps(x, ensure_ascii=False) for x in l) + "\n]\n"); print(len(l), "vidéos")
if __name__ == "__main__": main()
