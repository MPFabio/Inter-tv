"""Arbitre de chaque match : ESPN quand il le donne, sinon la presse italienne dès la désignation. Écrit arbitri.json.
La presse n'est crue que si le nom est celui d'un arbitre déjà vu cette saison et si le titre cite les deux équipes. Usage : python3 arbitri.py"""
import json, os, re, unicodedata, urllib.request
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

B = "https://site.api.espn.com/apis/site/v2/sports/soccer/"
STAMPA = "https://raw.githubusercontent.com/" + os.environ.get("GITHUB_REPOSITORY", "MPFabio/tutto-calcio") + "/donnees/"
CLUBS = {"110": "inter", "112": "lazio", "103": "milan"}
COPPE = ["uefa.champions", "uefa.europa", "uefa.europa.conf", "ita.coppa_italia", "ita.super_cup"]
NOMI = {"Internazionale": "Inter", "AC Milan": "Milan", "AS Roma": "Roma", "Hellas Verona": "Verona"}

def ouvrir(u): return json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "tutto-calcio/1.0 (https://github.com/MPFabio/tutto-calcio; usage personnel)"}), timeout=40).read())
plat = lambda t: "".join(c for c in unicodedata.normalize("NFD", t) if not unicodedata.combining(c))
quando = lambda e: datetime.fromisoformat(e["date"].replace("Z", "+00:00"))
finita = lambda e: e["competitions"][0]["status"]["type"].get("completed")
squadre = lambda e: [NOMI.get(c["team"]["displayName"], c["team"]["displayName"]) for c in e["competitions"][0]["competitors"]]

def leggi(lega, i):
    return next((x["displayName"] for x in (ouvrir(f"{B}{lega}/summary?event={i}").get("gameInfo") or {}).get("officials") or [] if (x.get("position") or {}).get("displayName") == "Referee"), "")

def designato(e, arbitri, titoli):
    """Arbitre annoncé par la presse dans les huit jours avant le match : le plus cité, sans égalité."""
    d, sq, voti = quando(e).timestamp(), [plat(x) for x in squadre(e)], Counter()
    for t, u in titoli:
        if not d - 8 * 86400 < u < d or not re.search(r"arbitr|designa|dirig|fischietto|sestetto", t, re.I) or re.search(r"verso la designazione|favorit|ex arbitro|moviola|potrebbe|primavera|women|femminile|under", t, re.I): continue
        if not all(re.search(rf"\b{re.escape(x)}\b", plat(t)) for x in sq): continue
        voti.update({a for a in arbitri if re.search(rf"\b{re.escape(plat(a).split(' ')[-1])}\b", plat(t))})
    l = voti.most_common(2)
    return l[0][0] if l and (len(l) < 2 or l[0][1] > l[1][1]) else None

def main():
    ora = datetime.now(timezone.utc); st = ora.year - (ora.month < 7)
    d = json.load(open("arbitri.json", encoding="utf-8")) if os.path.exists("arbitri.json") else {}
    if d.get("S") != st: d = {"S": st, "P": {}}
    mesi = [f"{st}{m:02}" for m in range(8, 13)] + [f"{st + 1}{m:02}" for m in range(1, 7)]; tutte, nostre = {}, {}
    for m in mesi:
        if m > ora.strftime("%Y%m"): break
        for e in ouvrir(f"{B}ita.1/scoreboard?dates={m}&limit=200").get("events", []): tutte[e["id"]] = ("ita.1", e)
    for n in CLUBS:
        for lega in ["ita.1"] + COPPE:
            for q in ("", "?fixture=true"):
                try: l = ouvrir(f"{B}{lega}/teams/{n}/schedule{q}").get("events", [])
                except Exception as x: print(CLUBS[n], lega, x); continue
                for e in l:
                    if quando(e) > datetime(st, 7, 1, tzinfo=timezone.utc): nostre[e["id"]] = (lega, e)
    # P : arbitre de chaque match lu chez ESPN, vide s'il ne le donne pas ; relu pendant dix jours pour nos clubs.
    da = [(i, lega) for i, (lega, e) in {**nostre, **tutte}.items() if finita(e) and (i not in d["P"] or i in nostre and not d["P"][i] and ora - quando(e) < timedelta(days=10))]
    def prova(x):
        try: return x[0], leggi(x[1], x[0])
        except Exception as ex: print("match", x[0], ex); return x[0], None
    with ThreadPoolExecutor(5) as p: d["P"].update({i: r for i, r in p.map(prova, da) if r is not None})
    arbitri = {a for i, a in d["P"].items() if a and i in tutte}; titoli = set()
    for c in CLUBS.values():
        for f in ("semaine", ora.strftime("%Y-%m")):
            try: titoli |= {(a["t"], a["d"]) for a in ouvrir(f"{STAMPA}{c}/{f}.json")}
            except Exception as x: print("presse", c, f, x)
    # M : ce que l'app affiche. Un nom trouvé reste acquis, sauf si ESPN ou une nouvelle désignation le remplace.
    M = d.setdefault("M", {})
    for i, (lega, e) in sorted(nostre.items(), key=lambda z: z[1][1]["date"]):
        if quando(e) - ora > timedelta(days=9): continue
        a = d["P"].get(i)
        if not finita(e):
            try: a = leggi(lega, i)
            except Exception: a = ""
        if a := a or designato(e, arbitri, titoli): M[i] = a
        if ora - quando(e) < timedelta(days=9): print(e["date"][:10], "-".join(squadre(e)), ":", M.get(i, "inconnu"))
    json.dump(d, open("arbitri.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(len(tutte), "matchs de Serie A,", len(da), "lus,", len(arbitri), "arbitres connus,", len(M), "matchs des trois clubs avec arbitre")

if __name__ == "__main__": main()
