"""Effectif de chaque club : joueurs et statistiques (ESPN), valeur marchande (base libre transfermarkt-datasets, CC0).
Écrit rosa.json pour l'Inter, lazio/rosa.json et milan/rosa.json. Usage : python rosa.py"""
import csv, gzip, io, json, re, unicodedata, urllib.error, urllib.request
from collections import defaultdict
from datetime import datetime, timedelta, timezone

CLUBS = {"": (110, "46"), "lazio/": (112, "398"), "milan/": (103, "5")}
COMPETITIONS = ["ita.1", "uefa.champions", "uefa.europa", "uefa.europa.conf", "ita.coppa_italia", "ita.super_cup"]
ESPN = "https://site.api.espn.com/apis/site/v2/sports/soccer/"
VALEURS = "https://pub-e682421888d945d684bcae8890b0ec20.r2.dev/data/"
CHAMPS = {"appearances": "p", "subIns": "sub", "totalGoals": "g", "goalAssists": "a", "yellowCards": "gi", "redCards": "ro", "totalShots": "t", "shotsOnTarget": "tp", "saves": "par", "goalsConceded": "gs"}

def ouvrir(u):
    b = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "calcio-tv (usage personnel)"}), timeout=90).read()
    return gzip.decompress(b) if b[:2] == b"\x1f\x8b" else b

def plat(s): return re.sub(r"[^a-z ]", "", unicodedata.normalize("NFD", (s or "").lower().replace("ı", "i").replace("ø", "o").replace("ł", "l").replace("-", " ")).encode("ascii", "ignore").decode())
def table(n): return csv.DictReader(io.StringIO(ouvrir(VALEURS + n).decode("utf-8")))

def base():
    par_date, derniere = defaultdict(list), {}
    for p in table("players.csv.gz"):
        if int(p["last_season"] or 0) >= 2023: par_date[p["date_of_birth"][:10]].append(p)
    for v in table("player_valuations.csv.gz"):
        if v["date"] > derniere.get(v["player_id"], ""): derniere[v["player_id"]] = v["date"]
    return par_date, derniere

def trouver(j, par_date):
    """Même date de naissance (à un jour près) et au moins un mot du nom en commun."""
    if not j.get("dateOfBirth"): return None
    d, mots = datetime.fromisoformat(j["dateOfBirth"][:10]), set(plat(j["fullName"] + " " + j["displayName"]).split())
    l = [(len(mots & set(plat(p["name"]).split())), k == 0, p) for k in (0, -1, 1) for p in par_date.get((d + timedelta(days=k)).strftime("%Y-%m-%d"), [])]
    l = [x for x in l if x[0]]
    return max(l, key=lambda x: x[:2])[2] if l else None

def jouee(c, espn):
    """Vrai si le club a déjà joué cette compétition cette saison ; sinon la source renvoie l'effectif d'une ancienne année."""
    n = datetime.now(timezone.utc); debut = f"{n.year if n.month >= 7 else n.year - 1}-07-01"
    try: l = json.loads(ouvrir(f"{ESPN}{c}/teams/{espn}/schedule")).get("events", [])
    except urllib.error.HTTPError: return False
    return any(e["date"] >= debut and e["competitions"][0]["status"]["type"]["completed"] for e in l)

def main():
    try: par_date, derniere = base()
    except Exception as e: print("valeurs indisponibles :", e); par_date, derniere = None, {}
    for dossier, (espn, tm) in CLUBS.items():
        joueurs, comps = {}, []
        for c in COMPETITIONS:
            if c != "ita.1" and not jouee(c, espn): continue
            try: l = json.loads(ouvrir(f"{ESPN}{c}/teams/{espn}/roster")).get("athletes", [])
            except Exception as e: l = []; print(dossier, c, e)
            for j in l:
                if c == "ita.1": joueurs[j["id"]] = {"j": j, "s": {}}
                if not (f := joueurs.get(j["id"])): continue
                s = {CHAMPS[x["name"]]: int(x["value"]) for k in ((j.get("statistics") or {}).get("splits") or {}).get("categories", []) for x in k["stats"] if x["name"] in CHAMPS and x.get("value")}
                if s.get("p"): f["s"][c] = s
            if any(c in f["s"] for f in joueurs.values()): comps.append(c)
        chemin = dossier + "rosa.json"
        try: avant = json.load(open(chemin, encoding="utf-8"))
        except FileNotFoundError: avant = {"g": []}
        if len(joueurs) < 15: print(chemin, "effectif incomplet, fichier gardé"); continue
        connus, sortie = {x["id"]: x for x in avant["g"]}, []
        for i, f in joueurs.items():
            j = f["j"]; x = {"id": i, "n": j.get("jersey", ""), "nome": j["displayName"], "r": (j.get("position") or {}).get("abbreviation", ""), "naz": j.get("citizenship", ""), "flag": (j.get("flag") or {}).get("href", ""), "nato": (j.get("dateOfBirth") or "")[:10], "s": f["s"]}
            if j.get("height"): x["cm"] = round(j["height"] * 2.54)
            if j.get("injuries"): x["inf"] = 1
            if par_date is None: x.update({k: v for k, v in connus.get(i, {}).items() if k in ("v", "vmax", "vd", "pos", "piede", "fine")})
            elif p := trouver(j, par_date):
                if p["market_value_in_eur"]: x["v"] = int(float(p["market_value_in_eur"])); x["vd"] = derniere.get(p["player_id"], "")[:7]
                if p["highest_market_value_in_eur"]: x["vmax"] = int(float(p["highest_market_value_in_eur"]))
                x["pos"], x["piede"] = p["sub_position"], p["foot"]
                if p["current_club_id"] == tm and p["contract_expiration_date"]: x["fine"] = p["contract_expiration_date"][:10]
            sortie.append(x)
        neuf = {"comp": comps, "g": sortie}
        print(chemin, len(sortie), "joueurs,", sum("v" in x for x in sortie), "valeurs,", comps, "| sans valeur :", [x["nome"] for x in sortie if "v" not in x])
        if neuf != {k: avant.get(k) for k in neuf}:
            with open(chemin, "w", encoding="utf-8") as h: json.dump({"d": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%MZ"), **neuf}, h, ensure_ascii=False, separators=(",", ":"))
main()
