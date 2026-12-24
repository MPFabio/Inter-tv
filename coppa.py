"""Tableau de la Coppa Italia : l'ordre des huit têtes de série, d'où découlent les adversaires possibles des quarts et des demi-finales.
Le tenant de la coupe est premier, puis viennent les clubs dans l'ordre du dernier championnat ; 1-8, 4-5, 2-7, 3-6. Écrit coppa.json. Usage : python3 coppa.py [année de début]"""
import json, sys, urllib.request
from datetime import datetime, timezone

B = "https://site.api.espn.com/apis/"
def ouvrir(u): return json.loads(urllib.request.urlopen(urllib.request.Request(B + u, headers={"User-Agent": "tutto-calcio/1.0 (https://github.com/MPFabio/tutto-calcio; usage personnel)"}), timeout=40).read())

def partite(anno):
    """Matchs de la coupe d'une saison, par tour : [(domicile, extérieur, vainqueur ou None)]."""
    t = {}
    for m in [f"{anno}{x}" for x in ("12",)] + [f"{anno + 1}{x}" for x in ("01", "02", "03", "04", "05", "06")]:
        for e in ouvrir(f"site/v2/sports/soccer/ita.coppa_italia/scoreboard?dates={m}").get("events", []):
            c = {x["homeAway"]: x for x in e["competitions"][0]["competitors"]}
            t.setdefault({"finals": "final"}.get(e["season"]["slug"], e["season"]["slug"]), []).append((c["home"]["team"]["id"], c["away"]["team"]["id"], next((x["team"]["id"] for x in c.values() if x.get("winner")), None)))
    return t

def teste(anno):
    """Têtes de série d'une saison, ou une liste vide si le tableau connu ne correspond pas."""
    finale = partite(anno - 1).get("final", []); detentore = finale[-1][2] if finale else None
    classifica = [(next((int(s["value"]) for s in e["stats"] if s["name"] == "rank"), 99), e["team"]["id"]) for g in ouvrir(f"v2/sports/soccer/ita.1/standings?season={anno - 1}")["children"] for e in g["standings"]["entries"]]
    if not detentore or len(classifica) != 20: raise ValueError("saison précédente incomplète")
    l = ([detentore] + [i for _, i in sorted(classifica) if i != detentore])[:8]; t = partite(anno); ottavi, quarti = t.get("round-of-16", []), t.get("quarterfinals", [])
    # Contrôle : une seule tête de série par huitième, et des quarts déjà connus conformes au tableau.
    posto = {s: l.index(x) for h, a, _ in ottavi for x in (h, a) if x in l for s in (h, a)}
    if ottavi and (len(ottavi) != 8 or sorted(posto[h] for h, a, _ in ottavi if h in posto) != list(range(8))): print(anno, "huitièmes inattendus"); return []
    noti = [(posto[h], posto[a]) for h, a, _ in quarti if h in posto and a in posto]
    if any(x + y != 7 for x, y in noti): print(anno, "quarts inattendus", noti); return []
    print(anno, "tableau confirmé par", len(noti), "quart(s) sur", len(quarti), l); return l

if __name__ == "__main__":
    if len(sys.argv) > 1: print(teste(int(sys.argv[1]))); sys.exit()
    d = datetime.now(timezone.utc); anno = d.year - (d.month < 7)
    json.dump({"S": anno, "T": teste(anno)}, open("coppa.json", "w", encoding="utf-8"))
