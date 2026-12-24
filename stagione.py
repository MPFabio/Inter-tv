"""Questions de la saison pour « Chi è? » : après chaque match du club, un but, une feuille de match et une composition (ESPN).
Complète stagione.json, lazio/stagione.json et milan/stagione.json sans jamais toucher aux questions déjà écrites. Usage : python3 stagione.py"""
import json, os, random, re, sys, urllib.request
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

ESPN = "https://site.api.espn.com/apis/site/v2/sports/soccer/"
CLUBS = {"": ("110", "Inter", "l'Inter"), "lazio/": ("112", "Lazio", "la Lazio"), "milan/": ("103", "Milan", "il Milan")}
COMPETIZIONI = {"ita.1": "Serie A", "uefa.champions": "Champions League", "uefa.europa": "Europa League", "uefa.europa.conf": "Conference League", "ita.coppa_italia": "Coppa Italia", "ita.super_cup": "Supercoppa Italiana"}
NOMI = {"Internazionale": "Inter", "AC Milan": "Milan", "AS Roma": "Roma", "Hellas Verona": "Verona", "AFC Bournemouth": "Bournemouth", "RB Salzburg": "Salisburgo", "Bayern Munich": "Bayern Monaco", "VfB Stuttgart": "Stoccarda", "Feyenoord Rotterdam": "Feyenoord", "Barcelona": "Barcellona", "FC Porto": "Porto", "Marseille": "Marsiglia", "Lyon": "Lione", "RB Leipzig": "Lipsia", "Red Star Belgrade": "Stella Rossa", "Sporting CP": "Sporting Lisbona", "Slavia Prague": "Slavia Praga", "Sparta Prague": "Sparta Praga", "Lille": "Lilla"}
MESI = "gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre".split()
RUOLI = {"G": "P", "D": "D", "M": "C", "F": "A"}

def ouvrir(u): return json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "tutto-calcio/1.0 (https://github.com/MPFabio/tutto-calcio; usage personnel)"}), timeout=60).read())
nome = lambda t: NOMI.get(t["displayName"], t["displayName"])
giorno = lambda d: f"{d.day} {MESI[d.month - 1]} {d.year}"
def minuti(l):
    """« al 12', all'81' e al 90'+3' »"""
    l = [("all'" if re.match(r"(8|11)(\D|$)|8\d", m) else "al ") + m for m in l]
    return l[0] if len(l) < 2 else ", ".join(l[:-1]) + " e " + l[-1]

def stagione(d): return f"{d.year if d.month >= 7 else d.year - 1}-{str((d.year if d.month >= 7 else d.year - 1) + 1)[2:]}"

def marcatori(s, casa):
    """[[nom, 0 domicile / 1 extérieur, [minutes]]] et, pour chaque buteur, son numéro ESPN. Un but contre son camp compte pour l'adversaire."""
    di = {p["athlete"]["id"]: r["team"]["id"] for r in s.get("rosters", []) for p in r.get("roster", []) if p.get("athlete", {}).get("id")}
    l = {}
    for k in s.get("keyEvents", []):
        t = k.get("type", {}).get("type", "")
        if not re.match(r"goal|penalty---scored|own-goal", t) or not k.get("participants"): continue
        a, auto = k["participants"][0]["athlete"], t.startswith("own-goal")
        sq = di.get(a.get("id")) or k.get("team", {}).get("id")
        lato = int((sq != casa) != auto)
        z = l.setdefault((a.get("id"), lato, auto), [a["displayName"] + (" (autogol)" if auto else ""), lato, []])
        z[2].append(k.get("clock", {}).get("displayValue", "").rstrip("'").replace("'+", "+"))
    return list(l.values()), [(i, z) for (i, _, auto), z in l.items() if not auto]

def linee(r):
    """Lignes de la composition, du gardien à l'attaque, chacune de droite à gauche."""
    fondo = lambda p: 0 if p == "G" else 1 if re.match(r"(CD|LB|RB|SW)", p) else 2 if p.startswith("DM") else 5 if re.match(r"(CF|F|S|LF|RF|LW$|RW$|LCF|RCF)", p) else 4 if p.startswith("AM") else 3
    fianco = lambda p: 2 if re.match(r"(RB|RM|RW|RWB|RF)$", p) else -2 if re.match(r"(LB|LM|LW|LWB|LF)$", p) else 1 if p.endswith("-R") else -1 if p.endswith("-L") else 0
    t = [(p.get("position", {}).get("abbreviation", ""), p["athlete"]) for p in r.get("roster", []) if p.get("starter")]
    schema = [int(x) for x in re.findall(r"\d", r.get("formation") or "")]
    if len(t) != 11 or sum(schema) != 10 or sum(p == "G" for p, _ in t) != 1: return None
    t.sort(key=lambda x: (fondo(x[0]), -fianco(x[0]))); out = [t[:1]]; i = 1
    for n in schema: out.append(sorted(t[i:i + n], key=lambda x: -fianco(x[0]))); i += n
    return out

class Libro:
    def __init__(self, d, club, rosa, numero):
        self.d, self.club, self.rosa = d, club, {j["id"]: j for j in rosa["g"]}
        self.ora, self.numero = d["S"], numero
    def giocatore(self, i):
        """Fiche du joueur pour sa figurine ; None s'il n'est plus dans l'effectif."""
        j = self.rosa.get(i)
        if not j or not j.get("nato"): return None
        anno, s = int(self.ora[:4]), [x for x in j.get("s", {}).values()]
        f = [j["nome"], int(j["nato"][:4]), "", RUOLI.get(j["r"], "C"), [[self.club, anno, anno + 1, sum(x.get("p", 0) for x in s), sum(x.get("g", 0) for x in s)]]]
        for n, x in enumerate(self.d["F"]):
            if x[:2] == f[:2]: self.d["F"][n] = f; return n
        self.d["F"].append(f); return len(self.d["F"]) - 1
    def chiesto(self, nome): return sum(q["s"][q["k"]] == nome for q in self.d["Q"])
    def aggiungi(self, chiave, q): self.d["Q"].append({"i": chiave, **q})

def domande(L, e, s, partite, art):
    """Jusqu'à trois questions pour un match terminé."""
    c, r = e["competitions"][0], random.Random(e["id"]); casa = next(x for x in c["competitors"] if x["homeAway"] == "home"); fuori = next(x for x in c["competitors"] if x["homeAway"] == "away")
    quando = datetime.fromisoformat(e["date"].replace("Z", "+00:00")).astimezone(ZoneInfo("Europe/Rome")); comp = COMPETIZIONI[e["lega"]]
    gol, reti = marcatori(s, casa["team"]["id"]); hs, as_ = (int(float(x["score"]["displayValue"] if isinstance(x["score"], dict) else x["score"])) for x in (casa, fuori))
    # Des buts manquants dans la source : pas de question sur les marqueurs.
    completi = sum(len(z[2]) for z in gol if z[1] == 0) == hs and sum(len(z[2]) for z in gol if z[1] == 1) == as_ and all(m for z in gol for m in z[2])
    lato = int(casa["team"]["id"] != L.numero); m = [quando.strftime("%Y-%m-%d"), comp, nome(casa["team"]), nome(fuori["team"]), hs, as_, gol]
    M = lambda: (L.d["M"].append(m) or len(L.d["M"]) - 1) if m not in L.d["M"] else L.d["M"].index(m)
    nostro = next((x for x in s.get("rosters", []) if x["team"]["id"] == L.numero), None); nuove = []
    if completi and nostro:
        in_campo = [p["athlete"] for p in nostro["roster"] if p.get("starter") or p.get("subbedIn")]
        miei = sorted(((i, z) for i, z in reti if z[1] == lato and i in L.rosa), key=lambda x: -len(x[1][2])); hanno = {i for i, z in reti if z[1] == lato}
        if miei:
            i, z = miei[0] if len(miei[0][1][2]) > 1 else r.choice(miei); ruolo = L.rosa[i]["r"]
            detto = lambda a: L.rosa[a["id"]]["nome"] if a["id"] in L.rosa else a["displayName"]; giusto = L.rosa[i]["nome"]
            altri = [detto(a) for a in in_campo if a["id"] not in hanno and L.rosa.get(a["id"], {}).get("r") != "G"]; r.shuffle(altri)
            stesso = {detto(a) for a in in_campo if L.rosa.get(a["id"], {}).get("r") == ruolo}; altri.sort(key=lambda n: n not in stesso)
            if len(altri) >= 4 and (x := L.giocatore(i)) is not None:
                n = len(z[2]); testo = f"Un gol per {art}, {minuti([k + chr(39) for k in z[2]])}." if n == 1 else f"{ {2: 'Doppietta', 3: 'Tripletta', 4: 'Quattro gol'}.get(n, str(n) + ' gol')} per {art}: {minuti([k + chr(39) for k in z[2]])}."
                S = [giusto] + altri[:4]; r.shuffle(S); nuove.append(("gol", {"t": "gol", "c": comp, "s": S, "k": S.index(giusto), "x": x, "r": [testo], "m": M(), "l": lato, "q": giorno(quando)}))
    if completi and len(gol) >= 2:
        titolo = lambda p: f"{p['h']}-{p['a']}, {MESI[p['d'].month - 1]} {p['d'].year}"
        questa = titolo({"h": m[2], "a": m[3], "d": quando}); altre = sorted({titolo(p) for p in partite if p["lato"] == lato and p["id"] != e["id"]} - {questa}); r.shuffle(altre)
        if len(altre) >= 4:
            S = [questa] + altre[:4]; r.shuffle(S); nuove.append(("partita", {"t": "partita", "c": "Che partita è?", "s": S, "k": S.index(questa), "r": ["Questi sono i marcatori."], "m": M()}))
    righe = linee(nostro) if nostro else None
    if righe:
        titolari = {a["id"] for l in righe for _, a in l}; posti = [(b, j, a) for b, l in enumerate(righe) for j, (_, a) in enumerate(l) if a["id"] in L.rosa]; r.shuffle(posti)
        posti.sort(key=lambda t: L.chiesto(L.rosa[t[2]["id"]]["nome"]))  # d'abord les joueurs les moins demandés
        for b, j, a in posti:
            fuori_ = [x for x in L.rosa.values() if x["id"] not in titolari and x.get("s")]; r.shuffle(fuori_); ruolo = L.rosa[a["id"]]["r"]
            altri = [x["nome"] for x in fuori_ if x["r"] == ruolo]
            if ruolo != "G": altri += [x["nome"] for x in fuori_ if x["r"] not in (ruolo, "G")]
            if len(altri) < 4 or (x := L.giocatore(a["id"])) is None: continue
            S = [L.rosa[a["id"]]["nome"]] + altri[:4]; r.shuffle(S)
            corto = lambda n: n if " " not in n else re.sub(r"^\S+\s", "", n)
            L.d["U"].append([L.club, "", m[0], "", [[[corto(y["displayName"])] for _, y in l] for l in righe]])
            nuove.append(("formazione", {"t": "formazione", "c": f"{m[2]}-{m[3]} {hs}-{as_}", "s": S, "k": S.index(L.rosa[a["id"]]["nome"]), "x": x, "q": f"{comp}, {giorno(quando)}", "u": len(L.d["U"]) - 1, "b": [b, j]})); break
    for t, q in nuove: L.aggiungi(f"{e['id']}{t[0]}", q)
    return len(nuove)

def club(dossier, leggi=ouvrir, ora=None):
    numero, chi, art = CLUBS[dossier]; ora = ora or datetime.now(timezone.utc); f = dossier + "stagione.json"; st = stagione(ora)
    d = json.load(open(f, encoding="utf-8")) if os.path.exists(f) else {}
    if d.get("S") != st: d = {"S": st, "F": [], "M": [], "U": [], "Q": [], "E": []}
    partite = []
    for lega in COMPETIZIONI:
        try: l = leggi(f"{ESPN}{lega}/teams/{numero}/schedule").get("events", [])
        except Exception as e: print(chi, lega, "indisponible :", e); continue
        for e in l:
            c = e["competitions"][0]; quando = datetime.fromisoformat(e["date"].replace("Z", "+00:00"))
            if not c["status"]["type"].get("completed") or stagione(quando) != st: continue
            h, a = (next(x["team"] for x in c["competitors"] if x["homeAway"] == q) for q in ("home", "away"))
            partite.append({"id": e["id"], "d": quando.astimezone(ZoneInfo("Europe/Rome")), "h": nome(h), "a": nome(a), "lato": int(h["id"] != numero), "e": {**e, "lega": lega}})
    L = Libro(d, chi, json.load(open(dossier + "rosa.json", encoding="utf-8")), numero); nuove = 0
    for p in sorted(partite, key=lambda p: p["d"]):
        # On attend douze heures : la source corrige souvent buteurs et minutes après le match.
        if p["id"] in d["E"] or ora - p["d"] < timedelta(hours=12): continue
        try: nuove += domande(L, p["e"], leggi(f"{ESPN}{p['e']['lega']}/summary?event={p['id']}"), partite, art); d["E"].append(p["id"])
        except Exception as e: print(chi, p["h"], p["a"], "sans question :", type(e).__name__, e)
    json.dump(d, open(f, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":")); print(chi, st, len(partite), "matchs,", nuove, "nouvelles questions,", len(d["Q"]), "en tout")
    return len(partite)

if __name__ == "__main__":
    if not sum(club(c) for c in CLUBS): sys.exit("Aucun match lisible.")
