"""Pagelle : une note sur dix pour chaque joueur du club à chaque match, calculée avec les statistiques détaillées d'ESPN.
On part de 6 ; chaque action ajoute ou retire des points selon son importance et le rôle du joueur. Complète voti.json, lazio/voti.json et milan/voti.json.
Usage : python3 voti.py"""
import json, os, sys, time, urllib.request
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

SITO, DATI = "https://site.api.espn.com/apis/site/v2/sports/soccer/", "https://sports.core.api.espn.com/v2/sports/soccer/leagues/"
CLUBS = {"": "110", "lazio/": "112", "milan/": "103"}
LEGHE = ["ita.1", "uefa.champions", "uefa.europa", "uefa.europa.conf", "ita.coppa_italia", "ita.super_cup"]
METODO = 1        # à augmenter si la formule change : tous les matchs sont alors recalculés
MINIMO = 10       # minutes jouées pour avoir une note, « s.v. » en dessous
# Statistiques additionnées dans la fiche du joueur, dans l'ordre du fichier.
VOCI = ["expectedGoals", "shotAssists", "bigChanceCreated", "touchesInOppBox", "accuratePasses", "penAreaEntries", "progressiveCarries", "ballRecovery", "effectiveTackles", "duelsWon", "saves", "goalsPrevented", "goodHighClaim"]
# Selon la compétition, la source ne donne pas tout. Une statistique absente pour toute l'équipe vaut la contribution moyenne du rôle (gardien, défenseur, milieu, attaquant), pour 90 minutes.
MEDIE = {"ballRecovery": (.21, .09, .12, .08), "progressiveCarries": (0, .10, .11, .08), "successfulFinalThirdPasses": (0, .08, .14, .09), "penAreaEntries": (0, .07, .10, .08), "interceptions": (0, .10, .06, .03), "shotAssists": (0, .08, .15, .14), "effectiveClearance": (.02, .09, .02, .02)}

def ouvrir(u):
    """Une panne passagère (5xx, réseau) a droit à deux nouvelles tentatives."""
    for pausa in (3, 12, None):
        try: return json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "tutto-calcio/1.0 (https://github.com/MPFabio/tutto-calcio; usage personnel)"}), timeout=40).read())
        except OSError as e:
            if pausa is None or getattr(e, "code", 500) < 500: raise
            time.sleep(pausa)

def voto(s, ruolo, esito, minuti, assenti=()):
    g = lambda k: s.get(k, 0); por = ruolo == "G"; dif = {"G": 0, "D": 1, "M": .45, "F": 0}[ruolo]; rig = g("penaltyKickGoals"); x = 6
    # Attaque
    x += (g("totalGoals") - rig) + rig * .6 + g("goalAssists") * .7 - g("penaltyKicksMissed") * .6
    x += max(0, g("shotsOnTarget") - g("totalGoals")) * .12 - g("shotsOffTarget") * .05 - g("bigChanceMissed") * .2
    x += (g("shotAssists") - g("goalAssists")) * .1 * ("shotAssists" not in assenti) + g("bigChanceCreated") * .15 + g("secondAssists") * .2
    # Ballon
    if not por: x += (g("accuratePasses") - .8 * g("totalPasses")) * .02 + g("successfulFinalThirdPasses") * .01 + g("penAreaEntries") * .03 + g("progressiveCarries") * .015 + g("accurateCrosses") * .05 + g("accurateThroughBalls") * .12
    x += g("wonContest") * .09 - (g("totalContest") - g("wonContest")) * .05 - g("turnover") * .03 - g("offsides") * .03
    # Défense, duels, discipline
    x += g("effectiveTackles") * .08 + g("interceptions") * .08 + g("ballRecovery") * .025 + g("outfielderBlock") * .08 + g("effectiveClearance") * .025 + (g("duelsWon") - g("duelsLost")) * .035
    x += g("foulsSuffered") * .03 - g("foulsCommitted") * .05 - g("yellowCards") * .25 - (1.5 if g("redCards") else 0) - g("ownGoals") * .9 - g("penaltyKickConceded") * .5
    # Buts encaissés
    if minuti >= 60 and not g("goalsConceded"): x += .5 if por else .5 * dif
    x -= g("goalsConceded") * (.2 if por else .15 * dif)
    if por: x += g("saves") * .13 + g("penaltyKicksSaved") * .6 + max(-1, min(1.2, g("goalsPrevented") * .35))
    x += esito * .15 * min(1, minuti / 90) + sum(MEDIE[k]["GDMF".index(ruolo)] for k in assenti) * minuti / 90
    return round(max(3, min(10, x)), 1)

def partita(lega, e, num, ruoli, nomi):
    """Une ligne par joueur utilisé : [numéro ESPN, note ou null, minutes, titulaire, buts, passes décisives, [VOCI…]]."""
    c = e["competitions"][0]; noi, loro = (next(x for x in c["competitors"] if (x["team"]["id"] == num) == q) for q in (True, False)); gol = lambda x: int(float(x["score"]["value"] if isinstance(x["score"], dict) else x["score"]))
    base = f"{DATI}{lega}/events/{e['id']}/competitions/{e['id']}/competitors/{num}/roster"
    lista = [str(x["playerId"]) for x in ouvrir(base)["entries"] if x.get("starter") or (x.get("subbedIn") or {}).get("didSub")]
    squadra = next(r for r in ouvrir(f"{SITO}{lega}/summary?event={e['id']}")["rosters"] if r["team"]["id"] == num); schede = {j["athlete"]["id"]: j for j in squadra["roster"]}
    if len(lista) < 11: raise ValueError(f"{len(lista)} joueurs seulement")
    leggi = lambda i: {x["name"]: x["value"] for k in ouvrir(f"{base}/{i}/statistics/0")["splits"]["categories"] for x in k["stats"] if x.get("value")}
    with ThreadPoolExecutor(5) as p: stat = dict(zip(lista, p.map(leggi, lista)))
    somma = lambda k: sum(s.get(k, 0) for s in stat.values())
    if somma("totalPasses") < 80 or somma("minutes") < 800: raise ValueError("statistiques pas encore complètes")
    assenti = [k for k in MEDIE if not somma(k)]; esito = (gol(noi) > gol(loro)) - (gol(noi) < gol(loro)); righe = []
    for i in lista:
        s, j = stat[i], schede.get(i, {}); pos = (j.get("position") or {}).get("abbreviation", "")
        r = ruoli.get(i) or ("G" if pos == "G" else "D" if pos.startswith(("CD", "LB", "RB", "SW")) else "F" if pos.startswith(("CF", "F", "S", "RF", "LF")) and pos != "SUB" else "M"); m = int(s.get("minutes", 0))
        nomi[i] = [j.get("athlete", {}).get("displayName", ""), j.get("jersey", ""), r]
        righe.append([i, voto(s, r, esito, m, assenti) if m >= MINIMO else None, m, int(i in {k for k, v in schede.items() if v.get("starter")}), int(s.get("totalGoals", 0)), int(s.get("goalAssists", 0)), [None if not somma(k) and k in MEDIE | {"expectedGoals": 0, "touchesInOppBox": 0, "duelsWon": 0} else round(s.get(k, 0), 2) for k in VOCI]])
    return {"i": e["id"], "d": e["date"], "l": lega, "a": loro["team"].get("abbreviation", ""), "r": [gol(noi), gol(loro)], **({"z": 1} if len(assenti) > 3 else {}), "x": righe}

def riassunto(P, nomi):
    """Par joueur : moyenne pondérée par les minutes, totaux de la saison et rang dans l'effectif, ramené à 90 minutes."""
    tot = defaultdict(lambda: {"v": 0, "mv": 0, "n": 0, "m": 0, "s": [0] * len(VOCI), "ms": [0] * len(VOCI)})
    for p in P:
        for i, v, m, _, _, _, st in p["x"]:
            t = tot[i]; t["m"] += m
            if v is not None: t["v"] += v * m; t["mv"] += m; t["n"] += 1
            for k, x in enumerate(st):
                if x is not None: t["s"][k] += x; t["ms"][k] += m
    soglia = max((t["m"] for t in tot.values()), default=0) / 4; out = {}
    in_gara = [i for i, t in tot.items() if t["m"] >= soglia and nomi[i][2] != "G"]
    ritmo = lambda i, k: tot[i]["s"][k] / tot[i]["ms"][k] if tot[i]["ms"][k] else 0
    ordini = [sorted(in_gara, key=lambda i: -ritmo(i, k)) for k in range(len(VOCI))]
    for i, t in tot.items():
        out[i] = {"s": [round(x, 1) for x in t["s"]]}
        if t["n"] >= 3 and t["mv"] >= 150: out[i]["v"] = round(t["v"] / t["mv"], 2)
        # rang et part du meilleur, en pour cent
        if i in in_gara: out[i]["p"] = [[o.index(i) + 1, round(100 * ritmo(i, k) / (ritmo(o[0], k) or 1))] for k, o in enumerate(ordini)]
    return out

def club(dossier, num, ora):
    f = dossier + "voti.json"; stagione = f"{ora.year - (ora.month < 7)}"; d = json.load(open(f, encoding="utf-8")) if os.path.exists(f) else {}
    if (d.get("V"), d.get("S")) != (METODO, stagione): d = {"V": METODO, "S": stagione, "P": [], "N": {}}
    ruoli = {j["id"]: j["r"] for j in json.load(open(dossier + "rosa.json", encoding="utf-8"))["g"] if j.get("r")}; gia = {p["i"]: p for p in d["P"]}; letti = 0
    for lega in LEGHE:
        try: l = ouvrir(f"{SITO}{lega}/teams/{num}/schedule").get("events", []); letti += 1
        except Exception as ex: print(dossier or "inter/", lega, "indisponible :", ex); continue
        for e in l:
            q = datetime.fromisoformat(e["date"].replace("Z", "+00:00"))
            if not e["competitions"][0]["status"]["type"].get("completed") or q < datetime(int(stagione), 7, 1, tzinfo=timezone.utc): continue
            # La source corrige ses chiffres pendant deux jours : on recalcule jusque-là.
            if e["id"] in gia and ora - q > timedelta(hours=52): continue
            try: gia[e["id"]] = partita(lega, e, num, ruoli, d["N"])
            except Exception as ex: print(dossier or "inter/", e.get("shortName"), "sans notes :", type(ex).__name__, ex)
    d["P"] = sorted(gia.values(), key=lambda p: p["d"]); d["N"] = {i: d["N"][i] for i in sorted(d["N"])}; d["G"] = riassunto(d["P"], d["N"])
    json.dump(d, open(f, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":")); print(dossier or "inter/", len(d["P"]), "matchs notés"); return letti

if __name__ == "__main__":
    if not sum(club(c, n, datetime.now(timezone.utc)) for c, n in CLUBS.items()): sys.exit("Aucun calendrier lisible.")
