"""Effectif de chaque club : joueurs et statistiques (ESPN), prêts (Wikipédia en anglais, CC BY-SA),
valeur marchande (base libre transfermarkt-datasets, CC0, puis valori.json relevé dans la presse).
Écrit rosa.json pour l'Inter, lazio/rosa.json et milan/rosa.json. Usage : python rosa.py"""
import csv, gzip, io, json, re, unicodedata, urllib.error, urllib.parse, urllib.request
from collections import defaultdict
from datetime import datetime, timedelta, timezone

CLUBS = {"": (110, "46", "Inter Milan"), "lazio/": (112, "398", "SS Lazio"), "milan/": (103, "5", "AC Milan")}
# Championnats où chercher les joueurs prêtés, du plus probable au moins probable.
LEGHE = {"ita.1": "Serie A", "ita.2": "Serie B", "esp.1": "Liga", "fra.1": "Ligue 1", "eng.1": "Premier League", "ger.1": "Bundesliga", "eng.2": "Championship", "esp.2": "Liga 2", "fra.2": "Ligue 2", "ger.2": "Bundesliga 2", "ned.1": "Eredivisie", "por.1": "Primeira Liga", "bel.1": "Pro League", "tur.1": "Süper Lig", "arg.1": "Liga Profesional", "bra.1": "Brasileirão", "sui.1": "Super League", "aut.1": "Bundesliga austriaca", "gre.1": "Super League greca", "ksa.1": "Saudi Pro League", "usa.1": "MLS"}
COMPETITIONS = ["ita.1", "uefa.champions", "uefa.europa", "uefa.europa.conf", "ita.coppa_italia", "ita.super_cup"]
ESPN = "https://site.api.espn.com/apis/site/v2/sports/soccer/"
VALEURS = "https://pub-e682421888d945d684bcae8890b0ec20.r2.dev/data/"
CHAMPS = {"appearances": "p", "subIns": "sub", "totalGoals": "g", "goalAssists": "a", "yellowCards": "gi", "redCards": "ro", "totalShots": "t", "shotsOnTarget": "tp", "saves": "par", "goalsConceded": "gs"}

def ouvrir(u):
    b = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "tutto-calcio/1.0 (https://github.com/MPFabio/tutto-calcio; usage personnel)"}), timeout=90).read()
    return gzip.decompress(b) if b[:2] == b"\x1f\x8b" else b

def plat(s): return re.sub(r"[^a-z ]", "", unicodedata.normalize("NFD", (s or "").lower().replace("ı", "i").replace("ø", "o").replace("ł", "l").replace("-", " ")).encode("ascii", "ignore").decode())
def table(n): return csv.DictReader(io.StringIO(ouvrir(VALEURS + n).decode("utf-8")))

def base():
    par_date, derniere = defaultdict(list), defaultdict(dict)
    for p in table("players.csv.gz"):
        if int(p["last_season"] or 0) >= 2023: par_date[p["date_of_birth"][:10]].append(p)
    for v in table("player_valuations.csv.gz"):
        if v["market_value_in_eur"]: derniere[v["player_id"]][v["date"][:7]] = int(float(v["market_value_in_eur"]))
    return par_date, derniere

def trouver(j, par_date):
    """Même date de naissance (à un jour près) et au moins un mot du nom en commun."""
    if not j.get("dateOfBirth"): return None
    d, mots = datetime.fromisoformat(j["dateOfBirth"][:10]), set(plat(j["fullName"] + " " + j["displayName"]).split())
    l = [(len(mots & set(plat(p["name"]).split())), k == 0, p) for k in (0, -1, 1) for p in par_date.get((d + timedelta(days=k)).strftime("%Y-%m-%d"), [])]
    l = [x for x in l if x[0]]
    return max(l, key=lambda x: x[:2])[2] if l else None

def wiki(titre):
    """Joueurs prêtés (avec club et date de retour) et joueurs empruntés (numéro, nom, club propriétaire)."""
    q = urllib.parse.urlencode({"action": "query", "prop": "revisions", "rvprop": "content", "rvslots": "main", "titles": titre, "redirects": 1, "format": "json", "formatversion": 2})
    t = json.loads(ouvrir("https://en.wikipedia.org/w/api.php?" + q))["query"]["pages"][0]["revisions"][0]["slots"]["main"]["content"]
    lien = lambda s: re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", s).strip()
    def fiches(bloc):
        for l in re.findall(r"\{\{[Ff]s player\|((?:[^{}]|\{\{[^{}]*\}\})*)\}\}", bloc):
            c = dict(x.split("=", 1) for x in re.split(r"\|(?![^\[]*\]\])", l) if "=" in x)
            yield {k.strip(): lien(v) for k, v in c.items()}
    parti = re.split(r"^=+[^=\n]*[Oo]ut on loan[^=\n]*=+\s*$", t, maxsplit=1, flags=re.M)
    if len(parti) < 2: raise ValueError("rubrique des prêts introuvable")
    prestati = []
    for x in fiches(re.split(r"^=+[^=\n]+=+\s*$", parti[1], maxsplit=1, flags=re.M)[0]):
        m = re.match(r"(?:on loan )?at (.+?)(?: until (\d{1,2} \w+ \d{4}))?$", x.get("other", ""))
        fino = datetime.strptime(m[2], "%d %B %Y").strftime("%Y-%m-%d") if m and m[2] else ""
        if m and (not fino or fino >= datetime.now(timezone.utc).strftime("%Y-%m-%d")): prestati.append({"nome": x["name"], "pos": x.get("pos", ""), "nat": x.get("nat", ""), "club": m[1], "fino": fino})
    presi = [(x.get("no", ""), x["name"], m[1]) for x in fiches(parti[0]) if (m := re.search(r"on loan from ([^,(]+)", x.get("other", "")))]
    return prestati, presi

def stampa():
    """Valeurs relevées dans la presse, de la plus ancienne à la plus récente : [(mois, mots du nom, nom, euros)], et totaux annoncés par club."""
    try: d = json.load(open("valori.json", encoding="utf-8")); m, totali = d["milioni"], d.get("totali", {})
    except Exception as e: print("valori.json illisible, dernières valeurs gardées :", e); return [], {}
    return [(mese, set(plat(n).split()), n, round(v * 1e6)) for mese in sorted(m) for n, v in m[mese].items() if re.fullmatch(r"20\d\d-(0[1-9]|1[0-2])", mese) and isinstance(v, (int, float)) and 0 < v <= 250], totali

SQUADRE = {}
def in_prestito(p):
    """Cherche le joueur dans l'effectif ESPN de son club d'accueil : (championnat, fiche) ou (None, None)."""
    vuoti, nome = {"ac", "fc", "ss", "us", "as", "cf", "ssc", "calcio", "club", "de", "la"}, set(plat(p["nome"]).split())
    for lega in LEGHE:
        if lega not in SQUADRE:
            try: SQUADRE[lega] = [(t["team"]["id"], {frozenset(set(plat(t["team"].get(k)).split()) - vuoti) for k in ("displayName", "shortDisplayName", "name")}) for t in json.loads(ouvrir(f"{ESPN}{lega}/teams"))["sports"][0]["leagues"][0]["teams"]]
            except Exception as e: print("championnat", lega, e); SQUADRE[lega] = []
        cerca = frozenset(set(plat(re.sub(r"\(.*?\)", "", p["club"])).split()) - vuoti)
        for i, nomi in SQUADRE[lega]:
            if cerca and any(n and (cerca == n or (len(cerca) > 1 and cerca <= n) or (len(n) > 1 and n <= cerca)) for n in nomi):
                try: l = json.loads(ouvrir(f"{ESPN}{lega}/teams/{i}/roster")).get("athletes", [])
                except Exception as e: print(p["club"], e); l = []
                for j in l:
                    if nome <= set(plat(j["fullName"] + " " + j["displayName"]).split()): return lega, j
    return None, None

def statistiche(j):
    return {CHAMPS[x["name"]]: int(x["value"]) for k in ((j.get("statistics") or {}).get("splits") or {}).get("categories", []) for x in k["stats"] if x["name"] in CHAMPS and x.get("value")}

def giocate(c, espn):
    """Matchs déjà joués par le club cette saison dans cette compétition. Aucun : la source renvoie l'effectif d'une ancienne année."""
    n = datetime.now(timezone.utc); debut = f"{n.year if n.month >= 7 else n.year - 1}-07-01"
    try: l = json.loads(ouvrir(f"{ESPN}{c}/teams/{espn}/schedule")).get("events", [])
    except urllib.error.HTTPError: return []
    return sorted((e for e in l if e["date"] >= debut and e["competitions"][0]["status"]["type"]["completed"]), key=lambda e: e["date"])

# --- discipline : cartons relevés match par match, puis règles de chaque compétition ---
def cartellini(d, espn):
    """Cartons du club dans un match : [[joueur, "g" jaune, "r" rouge direct ou "d" deux jaunes]]."""
    l = {}
    for k in d.get("keyEvents", []):
        tipo = (k.get("type") or {}).get("type", ""); chi = [p["athlete"]["id"] for p in k.get("participants", []) if (p.get("athlete") or {}).get("id")]
        if "card" not in tipo or not chi or str((k.get("team") or {}).get("id")) != str(espn): continue
        l.setdefault(chi[0], []).append("d" if "red" in tipo and "second yellow" in k.get("text", "").lower() else "r" if "red" in tipo else "g")
    # Deux jaunes dans le même match valent une expulsion et ne comptent pas dans la somme.
    return [[i, "d" if "d" in x or x.count("g") > 1 else t] for i, x in l.items() for t in (["d"] if "d" in x or x.count("g") > 1 else x)]

def minuti(d, espn):
    """Minutes jouées par chaque joueur du club, sans le temps additionnel : titulaires, changements et expulsions."""
    l = next((x.get("roster", []) for x in d.get("rosters", []) if str(x["team"]["id"]) == str(espn)), [])
    ev = [((k.get("type") or {}).get("type", ""), [str((p.get("athlete") or {}).get("id")) for p in k.get("participants", [])], int((re.match(r"\d+", (k.get("clock") or {}).get("displayValue") or "") or ["0"])[0]), (k.get("period") or {}).get("number") or 0) for k in d.get("keyEvents", [])]
    fine = 120 if any(p in (3, 4) for *_, p in ev) else 90; r = {}
    for j in l:
        i = str(j["athlete"]["id"])
        entra = next((t for k, p, t, _ in ev if k == "substitution" and p[:1] == [i]), None); esce = next((t for k, p, t, _ in ev if k == "substitution" and p[1:2] == [i]), None); rosso = next((t for k, p, t, _ in ev if "red" in k and p[:1] == [i]), None)
        if not j.get("starter") and entra is None: continue
        r[i] = max(1, min(x for x in (esce, rosso, fine) if x is not None) - (0 if j.get("starter") else entra))
    return r

EUROPA = ("uefa.champions", "uefa.europa", "uefa.europa.conf")
def soglia(c, n):
    """Vrai si le n-ième jaune de la compétition entraîne un match de suspension."""
    if c == "ita.1": return n in (5, 10, 14, 17) or n >= 19
    if c in EUROPA: return n >= 4 and n % 2 == 0
    return c == "ita.coppa_italia" and n % 2 == 0

def fase(c, e):
    """Les jaunes repartent de zéro après les seizièmes de Coppa Italia et après les quarts des coupes d'Europe."""
    n = ((e.get("seasonType") or {}).get("name") or "").lower()
    if c == "ita.coppa_italia": return int(bool(re.search(r"round of 16|quarter|semi|^final", n)))
    return int(c in EUROPA and bool(re.search(r"semi|^final", n)))

def prossima(c, espn):
    l = [e for e in json.loads(ouvrir(f"{ESPN}{c}/teams/{espn}/schedule?fixture=true")).get("events", []) if e["competitions"][0]["status"]["type"]["state"] == "pre"]
    return min(l, key=lambda e: e["date"], default=None)

def disciplina(c, partite, carte, poi):
    """Suspendus et menacés pour le prochain match de la compétition, d'après les cartons reçus jusqu'ici."""
    somma, ultima = defaultdict(int), {}
    for e in partite:
        if fase(c, e) != fase(c, poi): somma.clear()
        ultima = {}
        for i, t in carte.get(e["id"], []):
            if t == "g": somma[i] += 1
            if t != "g" or soglia(c, somma[i]): ultima[i] = "e" if t != "g" else "a"
    if fase(c, partite[-1]) != fase(c, poi): somma.clear()
    return {"sq": [[i, t] for i, t in ultima.items()], "dif": [i for i, n in somma.items() if soglia(c, n + 1) and i not in ultima], "n": dict(somma), "dopo": partite[-1]["date"]}

def main():
    altri = json.load(open("prestiti.json", encoding="utf-8"))
    try: par_date, derniere = base()
    except Exception as e: print("valeurs indisponibles :", e); par_date, derniere = None, {}
    per_nome = defaultdict(list)
    for l in (par_date or {}).values():
        for p in l: per_nome[plat(p["name"])].append(p)
    (giornali, totali), trovati = stampa(), set()
    for dossier, (espn, tm, titre) in CLUBS.items():
        joueurs, comps, calendario = {}, [], {}
        for c in COMPETITIONS:
            try: calendario[c] = giocate(c, espn)
            except Exception as e: print(dossier, c, "calendrier indisponible :", e)
            if c != "ita.1" and not calendario.get(c): continue
            try: l = json.loads(ouvrir(f"{ESPN}{c}/teams/{espn}/roster")).get("athletes", [])
            except Exception as e: l = []; print(dossier, c, e)
            for j in l:
                if c == "ita.1": joueurs[j["id"]] = {"j": j, "s": {}}
                if not (f := joueurs.get(j["id"])): continue
                s = statistiche(j)
                if s.get("p"): f["s"][c] = s
            if any(c in f["s"] for f in joueurs.values()): comps.append(c)
        chemin = dossier + "rosa.json"
        try: avant = json.load(open(chemin, encoding="utf-8"))
        except FileNotFoundError: avant = {"g": []}
        if len(joueurs) < 15: print(chemin, "effectif incomplet, fichier gardé"); continue
        connus = {x["id"]: x for x in avant["g"] + avant.get("p", [])}
        def ficha(i, j, s, p=None):
            x = {"id": i, "n": j.get("jersey", ""), "nome": j["displayName"], "r": (j.get("position") or {}).get("abbreviation", ""), "naz": j.get("citizenship", ""), "flag": (j.get("flag") or {}).get("href", ""), "nato": (j.get("dateOfBirth") or "")[:10], "s": s}
            if j.get("height"): x["cm"] = round(j["height"] * 2.54)
            if j.get("injuries"): x["inf"] = 1
            if par_date is None: x.update({k: v for k, v in connus.get(i, {}).items() if k in ("v", "vmax", "vd", "vs", "pos", "piede", "fine")})
            elif p := p or trouver(j, par_date):
                if p["market_value_in_eur"]: x["v"] = int(float(p["market_value_in_eur"])); vs = derniere.get(p["player_id"], {}); x["vd"] = max(vs, default=""); x["vs"] = sorted(vs.items())
                if p["highest_market_value_in_eur"]: x["vmax"] = int(float(p["highest_market_value_in_eur"]))
                x["pos"], x["piede"] = p["sub_position"], p["foot"]
                if p["current_club_id"] == tm and p["contract_expiration_date"]: x["fine"] = p["contract_expiration_date"][:10]
            return x
        sortie = [ficha(i, f["j"], f["s"]) for i, f in joueurs.items()]
        try: prestati, presi = wiki(titre)
        except Exception as e: print(dossier, "prêts indisponibles :", e); prestati, presi = None, []
        # Prêts de jeunes absents de Wikipédia, relevés dans la presse italienne ; la liste expire en fin de saison.
        if prestati is not None and altri["scade"] >= datetime.now(timezone.utc).strftime("%Y-%m-%d"):
            gia = [set(plat(x["nome"]).split()) for x in prestati] + [set(plat(x["nome"]).split()) for x in sortie]
            prestati += [{**x, "fino": ""} for x in altri[dossier.rstrip("/") or "inter"] if not any(set(plat(x["nome"]).split()) <= g for g in gia)]
        for no, nome, club in presi:
            for x in sortie:
                a, b = set(plat(nome).split()), set(plat(x["nome"]).split())
                if a <= b or b <= a or (no and no == x["n"] and a & b): x["da"] = club
        fuori = avant.get("p", []) if prestati is None else []
        for p in prestati or []:
            lega, j = in_prestito(p); l = per_nome.get(plat(p["nome"]), []); l = [q for q in l if q["current_club_id"] == tm] or (l if len(l) == 1 else [])
            j = j or {"id": "p-" + plat(p["nome"]).replace(" ", "-"), "displayName": p["nome"], "position": {"abbreviation": {"GK": "G", "DF": "D", "MF": "M", "FW": "F"}.get(p["pos"], "")}, "citizenship": p["nat"], "flag": {"href": f"https://a.espncdn.com/i/teamlogos/countries/500/{p['nat'].lower()}.png"} if p["nat"] else {}, "dateOfBirth": l[0]["date_of_birth"] if l else ""}
            s = statistiche(j); x = ficha(j["id"], j, {lega: s} if s.get("p") else {}, l[0] if l else None)
            x.update({"nome": p["nome"], "n": "", "club": p["club"], **({"fino": p["fino"]} if p["fino"] else {}), **({"lega": LEGHE[lega]} if lega else {})}); fuori.append(x)
        carte, tempi = dict(avant.get("c", {})), dict(avant.get("m", {}))
        for c, l in calendario.items():
            for e in l:
                # Les cartons d'un match récent peuvent encore être corrigés par la source.
                if e["id"] not in carte or e["id"] not in tempi or e["date"][:10] >= (datetime.now(timezone.utc) - timedelta(days=3)).strftime("%Y-%m-%d"):
                    try: d = json.loads(ouvrir(f"{ESPN}{c}/summary?event={e['id']}")); carte[e["id"]], tempi[e["id"]] = cartellini(d, espn), minuti(d, espn)
                    except Exception as x: print("cartons et minutes", c, e["id"], x)
            for x in sortie:
                # Seulement si tous les matchs sont connus et si le compte des présences tombe juste.
                giocati = [tempi[e["id"]][x["id"]] for e in l if x["id"] in tempi.get(e["id"], {})]
                if c in x["s"] and all(tempi.get(e["id"]) for e in l):
                    if len(giocati) == x["s"][c].get("p"): x["s"][c]["min"] = sum(giocati)
                    else: print("minutes écartées :", x["nome"], c, len(giocati), "matchs relevés,", x["s"][c].get("p"), "annoncés")
        disc = {}
        for c, l in calendario.items():
            try:
                if l and c != "ita.super_cup" and all(e["id"] in carte for e in l) and (poi := prossima(c, espn)): disc[c] = disciplina(c, l, carte, poi)
            except Exception as x: print("discipline", c, x)
        for x in sortie + fuori:
            mots = set(plat(x["nome"]).split())
            for mese, nomi, n, v in giornali:
                if not (nomi <= mots or mots <= nomi): continue
                trovati.add(n)
                if mese >= x.get("vd", ""): x["v"], x["vd"], x["vmax"] = v, mese, max(v, x.get("vmax", 0))
                x["vs"] = sorted({**dict(x.get("vs", [])), mese: v}.items())
            v = connus.get(x["id"], {})
            if not giornali and v.get("vd", "") > x.get("vd", ""): x.update({k: v[k] for k in ("v", "vd", "vmax", "vs") if k in v})
            # Mois où la valeur maximale a été atteinte pour la première fois, retenu avant de raccourcir l'historique.
            if x.get("vmax"):
                mesi = [m for m, z in x.get("vs", []) if z == x["vmax"]] + ([v["vmd"]] if v.get("vmd") and v.get("vmax") == x["vmax"] else [])
                x.pop("vmd", None); x.update({"vmd": min(mesi)} if mesi else {})
            if "vs" in x: x["vs"] = [list(y) for y in x["vs"][-12:]]
        if totali:
            mese = max(totali); club = dossier.rstrip("/") or "inter"
            print(f"{chemin} révision {mese} : total {sum(x.get('v', 0) for x in sortie) / 1e6:.1f} M€, annoncé {totali[mese].get(club, '?')} | à compléter :", [x["nome"] for x in sortie + fuori if x.get("v") and x["vd"] < mese])
        neuf = {"comp": comps, "g": sortie, "p": fuori, "c": {e["id"]: carte[e["id"]] for l in calendario.values() for e in l if e["id"] in carte}, "m": {e["id"]: tempi[e["id"]] for l in calendario.values() for e in l if e["id"] in tempi}, "disc": disc}
        for c, x in disc.items(): print(chemin, c, "suspendus :", [(joueurs[i]["j"]["displayName"], t) for i, t in x["sq"] if i in joueurs], "| à un jaune :", [joueurs[i]["j"]["displayName"] for i in x["dif"] if i in joueurs], "| écarts avec les totaux :", [(f["j"]["displayName"], x["n"].get(i, 0), f["s"].get(c, {}).get("gi", 0)) for i, f in joueurs.items() if x["n"].get(i, 0) != f["s"].get(c, {}).get("gi", 0)])
        print(chemin, "prêtés :", [(x["nome"], x["club"], x.get("fino"), x.get("lega"), x["s"], x.get("v")) for x in fuori], "| empruntés :", [(x["nome"], x["da"]) for x in sortie if "da" in x])
        print(chemin, "minutes :", sum("min" in y for x in sortie for y in x["s"].values()), "sur", sum(len(x["s"]) for x in sortie), sorted(((sum(y.get("min", 0) for y in x["s"].values()), x["nome"]) for x in sortie), reverse=True)[:4])
        print(chemin, len(sortie), "joueurs,", sum("v" in x for x in sortie), "valeurs,", comps, "| sans valeur :", [x["nome"] for x in sortie if "v" not in x])
        if neuf != {k: avant.get(k) for k in neuf}:
            with open(chemin, "w", encoding="utf-8") as h: json.dump({"d": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%MZ"), **neuf}, h, ensure_ascii=False, separators=(",", ":"))
    print("valori.json, noms sans joueur :", sorted({n for _, _, n, _ in giornali} - trovati))
main()
