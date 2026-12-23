"""Guide TV : cherche les matchs de chaque club dans des grilles XMLTV publiques et écrit un guide.json par club.
Aucune dépendance. Usage : python guide.py [feeds.json] [dossier de sortie]"""
import gzip, io, json, os, re, sys, unicodedata, urllib.request
from datetime import datetime, timedelta, timezone
from xml.etree.ElementTree import iterparse

UTC = timezone.utc
CLUBS = {"Inter": {"id": 110, "dossier": ""}, "Lazio": {"id": 112, "dossier": "lazio/"}, "Milan": {"id": 103, "dossier": "milan/"}}
# Seuls ces pays apparaissent dans le guide.
PAYS = ["France", "Italie", "Russie", "Norvège", "Danemark", "Suède", "Suisse", "Roumanie", "Pays-Bas", "Pologne", "Allemagne", "Espagne", "Portugal"]
CODES = {"FR": "France", "IT": "Italie", "DE": "Allemagne", "AT": "Autriche", "CH": "Suisse", "BE": "Belgique", "ES": "Espagne",
 "UK": "Royaume-Uni", "GB": "Royaume-Uni", "IE": "Irlande", "NL": "Pays-Bas", "PT": "Portugal", "PL": "Pologne", "TR": "Turquie",
 "GR": "Grèce", "CY": "Chypre", "MT": "Malte", "DK": "Danemark", "NO": "Norvège", "SE": "Suède", "FI": "Finlande", "HR": "Croatie",
 "BA": "Bosnie-Herzégovine", "RS": "Serbie", "ME": "Monténégro", "MK": "Macédoine du Nord", "SI": "Slovénie", "BG": "Bulgarie", "RO": "Roumanie",
 "HU": "Hongrie", "CZ": "Tchéquie", "SK": "Slovaquie", "EE": "Estonie", "LV": "Lettonie", "LT": "Lituanie", "UA": "Ukraine", "RU": "Russie",
 "BY": "Biélorussie", "MD": "Moldavie", "GE": "Géorgie", "AM": "Arménie", "AZ": "Azerbaïdjan", "IS": "Islande", "LU": "Luxembourg"}
# Chaînes dont le pays se lit dans le nom, quelle que soit la grille où elles apparaissent.
PAR_NOM = [(r"^mbc\b|^bein.*(mena|arab)", None),  # chaînes du Moyen-Orient présentes dans des grilles européennes
 (r"^матч|match ?tv|^match!", "Russie"), (r"megogo", "Ukraine"), (r"^canale 5|^italia 1|^sky sport calcio", "Italie"),
 (r"^max sport", "Bulgarie"), (r"^digi sport|^prima sport", "Roumanie"), (r"setanta.*georgia", "Géorgie"), (r"setanta.*lietuva", "Lituanie")]
ALIAS = {"Inter": ["inter milan", "inter mailand", "inter milano", "inter de milan", "inter m", "internazionale", "internacionale", "inter",
   "интернационале", "интер милан", "интер м", "интер", "интер мілан", "інтер", "ιντερ"],
 "Lazio": ["lazio", "latium", "лацио", "лаціо", "λατσιο"], "Sassuolo": ["sassuolo", "сассуоло", "сасуоло", "σασουολο"],
 "Juventus": ["juventus", "juve", "ювентус", "γιουβεντους"], "Parma": ["parma", "parme", "парма", "παρμα"],
 "Liverpool": ["liverpool", "ливерпуль", "ливърпул", "ліверпуль", "λιβερπουλ"], "Venezia": ["venezia", "venise", "venedig", "venice", "венеция", "венеція", "βενετσια"],
 "Slovan Bratislava": ["slovan", "слован", "σλοβαν"], "Napoli": ["napoli", "naples", "neapel", "наполи", "наполі", "ναπολι"],
 "Bologna": ["bologna", "bologne", "болонья", "болоня", "μπολονια"], "Cagliari": ["cagliari", "кальяри", "каляри", "καλιαρι"],
 "Milan": ["ac milan", "milan ac", "milan", "mailand", "милан", "мілан", "μιλαν"], "Fiorentina": ["fiorentina", "фиорентина", "фіорентина", "φιορεντινα"],
 "Atalanta": ["atalanta", "аталанта", "αταλαντα"], "Udinese": ["udinese", "удинезе", "удінезе", "ουντινεζε"], "Torino": ["torino", "turin", "торино", "торіно", "τορινο"],
 "Frosinone": ["frosinone", "фрозиноне", "φροζινονε"], "Genoa": ["genoa", "дженоа", "τζενοα"], "Roma": ["as roma", "roma", "rom", "рома", "ρομα"],
 "Monza": ["monza", "монца", "μοντσα"], "Como": ["como 1907", "como", "комо", "κομο"], "Lecce": ["lecce", "лечче", "λετσε"],
 "Levski Sofia": ["levski", "lewski", "левски"], "Ararat-Armenia": ["ararat armenia", "ararat-armenia", "ararat", "арарат"]}

# Certaines grilles (Suède) donnent le stade au lieu des équipes.
STADES = {"Inter": "san siro|meazza", "Milan": "san siro|meazza", "Lazio": "olimpico(?! grande)(?! di torino)", "Roma": "olimpico(?! grande)(?! di torino)", "Parma": "tardini", "Napoli": "maradona",
 "Juventus": "allianz stadium|juventus stadium", "Fiorentina": "franchi", "Udinese": "friuli|bluenergy", "Torino": "olimpico grande torino", "Genoa": "ferraris|marassi",
 "Monza": "brianteo|u-power", "Como": "sinigaglia", "Sassuolo": "mapei|citta del tricolore", "Slovan Bratislava": "tehelne pole"}
FOOT_ITALIEN = re.compile(r"serie a\b|supercoppa|coppa italia|champions league|europa league|conference league|italien|italia")
SANS_DIRECT = re.compile(r"^inter tv|^lazio style|^milan tv")  # chaîne du club : commentaires, pas les images du match

def plat(s):
    s = unicodedata.normalize("NFKD", (s or "").lower())
    return re.sub(r"\s+", " ", "".join(c for c in s if not unicodedata.combining(c)))

def motif(nom):
    noms = sorted({plat(a) for a in ALIAS.get(nom, [nom])}, key=len, reverse=True)
    return re.compile(r"(?<!\w)(?:" + "|".join(map(re.escape, noms)) + r")(?!\w)")

INTER = re.compile(motif("Inter").pattern + r"(?! (?:miami|turku|zapre|d'?escaldes|майами|маями))")
AUTRES = [motif(n) for n in CLUBS if n != "Inter"]

def nomme_un_club(t):
    """« Inter Milan » compte pour l'Inter, pas pour l'AC Milan."""
    t = INTER.sub("\x01", t)
    return "\x01" in t or any(a.search(t) for a in AUTRES)

def concerne(titre, desc, dom, ext):
    """Vrai si les deux équipes sont dans le titre, ou côte à côte dans la description."""
    # « Inter Milan » ne doit pas compter pour l'AC Milan : l'Inter est remplacé par un repère avant toute recherche.
    a, b = (re.compile("\x01") if n == "Inter" else motif(n) for n in (dom, ext))
    t, d = (INTER.sub("\x01", plat(x)) for x in (titre, desc))
    if a.search(t) and b.search(t): return True
    for x in a.finditer(d):
        for z in b.finditer(d):
            entre = d[min(x.end(), z.end()):max(x.start(), z.start())]
            if len(entre) <= 12 and re.search(r"[-–—:/]|\bvs?\b|\bx\b|\bgegen\b|\bcontre\b", entre): return True
    return False

def par_stade(titre, desc, m, deb):
    """Match reconnu à son stade : seulement si le programme commence autour du coup d'envoi."""
    t = plat(titre + " " + desc); st = STADES.get(m["domicile"])
    return bool(st and abs(deb - m["ko"]) <= timedelta(minutes=35) and FOOT_ITALIEN.search(t) and re.search(r"\b(?:" + st + ")", t))

def nom_court(ch):
    ch = re.sub(r"^\[[A-Z0-9]{4,}\]\s*|\s*(\[[A-Z]{2}\]|\([A-Z]{2}(,[\w-]+)?\))$", "", ch.strip())
    return re.sub(r"\s*\(?\b(?:U?HD|FHD|4K|Bar)\)?$", "", ch).strip() or ch

def date_xmltv(s):
    m = re.match(r"(\d{12})(\d\d)?\s*([+-]\d{4})?", s or "")
    if not m: return None
    d = datetime.strptime(m[1], "%Y%m%d%H%M"); z = m[3] or "+0000"
    return (d - (1 if z[0] == "+" else -1) * timedelta(hours=int(z[1:3]), minutes=int(z[3:]))).replace(tzinfo=UTC)

def pays_de(chaine, defaut):
    c = plat(chaine)
    for rx, p in PAR_NOM:
        if re.search(rx, c): return p
    m = re.search(r"\[([A-Z]{2})\]|\(([A-Z]{2})(?:,[\w-]+)?\)", chaine)
    if m: return CODES.get(m[1] or m[2])
    return defaut

def ouvrir(url):
    if url.startswith("file:"): brut = open(url[5:], "rb")
    else: brut = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "inter-tv (usage personnel)"}), timeout=120)
    b = io.BufferedReader(brut) if not hasattr(brut, "peek") else brut
    return gzip.GzipFile(fileobj=b) if b.peek(2)[:2] == b"\x1f\x8b" else b

def lire(feed, matchs):
    chaines, trouves, n, fin = {}, [], 0, None
    ctx = iterparse(ouvrir(feed["url"]), events=("start", "end")); _, racine = next(ctx)
    for ev, e in ctx:
        if ev != "end": continue
        if e.tag == "channel":
            chaines[e.get("id")] = (e.findtext("display-name") or e.get("id") or "").strip(); racine.clear()
        elif e.tag == "programme":
            n += 1; deb, stop = date_xmltv(e.get("start")), date_xmltv(e.get("stop"))
            if deb:
                fin = max(fin or deb, deb); stop = stop or deb + timedelta(hours=2)
                titre = " ".join([e.findtext("title") or "", e.findtext("sub-title") or ""]); desc = e.findtext("desc") or ""
                tout = plat(titre + " " + desc); nomme = nomme_un_club(tout)
                for m in matchs:
                    if deb - timedelta(days=4) < m["ko"] < stop + timedelta(days=1):
                        if (nomme and concerne(titre, desc, m["domicile"], m["exterieur"])) or par_stade(titre, desc, m, deb):
                            ch = chaines.get(e.get("channel"), e.get("channel")); p = pays_de(ch, feed.get("pays"))
                            if p in PAYS and not SANS_DIRECT.search(plat(ch)):
                                direct = deb <= m["ko"] + timedelta(minutes=15) and stop >= m["ko"] + timedelta(minutes=60)
                                if direct or deb > m["ko"]:
                                    trouves.append((m["club"], m["id"], p, nom_court(ch), direct, deb.isoformat(), titre.strip(), feed["nom"]))
            racine.clear()
    return trouves, {"programmes": n, "jusqu_au": fin and fin.isoformat()}

COMPETITIONS = {"ita.1": "Serie A", "uefa.champions": "Ligue des champions", "uefa.europa": "Ligue Europa", "uefa.europa.conf": "Ligue Conférence", "ita.coppa_italia": "Coppa Italia", "ita.super_cup": "Supercoupe d'Italie"}
COURTS = {"Internazionale": "Inter", "AC Milan": "Milan", "AS Roma": "Roma"}

def calendrier(ident, dossier):
    """Prochains matchs, lus en ligne. matchs.json garde la dernière version connue et sert de secours."""
    l = json.load(open(dossier + "matchs.json", encoding="utf-8"))
    for code, nom in COMPETITIONS.items():
        try:
            ev = json.load(ouvrir(f"https://site.api.espn.com/apis/site/v2/sports/soccer/{code}/teams/{ident}/schedule?fixture=true"))["events"]
        except Exception as ex:
            print("calendrier", nom, "indisponible :", ex); continue
        neufs = []
        for e in ev:
            c = e["competitions"][0]; eq = {x["homeAway"]: COURTS.get(x["team"]["displayName"], x["team"]["displayName"]) for x in c["competitors"]}
            neufs.append({"date": e["date"], "competition": nom, "domicile": eq["home"], "exterieur": eq["away"], "date_confirmee": c.get("timeValid") is not False})
        if neufs: l = [m for m in l if m["competition"] != nom] + neufs
    l.sort(key=lambda m: m["date"])
    open(dossier + "matchs.json", "w", encoding="utf-8").write("[\n" + ",\n".join(" " + json.dumps(m, ensure_ascii=False) for m in l) + "\n]\n")
    return l

def ecrire(club, matchs, trouves, sources, maintenant, sortie):
    guide = {m["id"]: {"domicile": m["domicile"], "exterieur": m["exterieur"], "competition": m["competition"], "pays": {}} for m in matchs if m["club"] == club}
    cle = lambda x: re.sub(r"\W", "", plat(x))
    for c, i, p, ch, direct, deb, titre, src in trouves:
        if c != club: continue
        l = guide[i]["pays"].setdefault(p, [])
        if not any(cle(x["chaine"]) == cle(ch) and (x["debut"] == deb or (x["direct"] and direct)) for x in l):
            l.append({"chaine": ch, "direct": direct, "debut": deb, "titre": titre, "source": src})
    # Sans annonce dans les grilles, on indique le diffuseur habituel, séparément et sans le dire confirmé.
    hab = json.load(open("habituels.json", encoding="utf-8"))
    for g in guide.values():
        for l in g["pays"].values(): l.sort(key=lambda x: (not x["direct"], x["debut"], x["chaine"]))
        g["habituel"] = {p: hab[p][g["competition"]] for p in PAYS if hab.get(p, {}).get(g["competition"]) and not any(x["direct"] for x in g["pays"].get(p, []))}
    json.dump({"maj": maintenant.isoformat(timespec="seconds"), "matchs": guide, "sources": sources}, open(sortie + "guide.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    r = [f"# Guide TV : {club}", ""]
    for i, g in guide.items():
        r += [f"## {g['domicile']} – {g['exterieur']} ({i})", ""] + ([f"- **{p}** : " + ", ".join(dict.fromkeys(x["chaine"] for x in l if x["direct"])) for p, l in sorted(g["pays"].items()) if any(x["direct"] for x in l)] or ["Pas encore dans les grilles."])
        r += ["", "Diffuseur habituel, non confirmé : " + " ; ".join(f"{p} ({c})" for p, c in g["habituel"].items()), ""] if g["habituel"] else [""]
    r += ["## Grilles", "", "| Grille | État | Jusqu'au |", "|---|---|---|"] + [f"| {k} | {'ok' if s['ok'] else s.get('erreur','vide')} | {(s.get('jusqu_au') or '')[:10]} |" for k, s in sources.items()]
    open(sortie + "RESUME.md", "w", encoding="utf-8").write("\n".join(r) + "\n")

def main(feeds="feeds.json", sortie="."):
    maintenant = datetime.now(UTC); matchs = []
    for club, c in CLUBS.items():
        for m in calendrier(c["id"], c["dossier"]):
            ko = datetime.fromisoformat(m["date"].replace("Z", "+00:00"))
            if m["date_confirmee"] and -2 < (ko - maintenant).days < 15: matchs.append({**m, "id": m["date"], "ko": ko, "club": club})
    trouves, sources = [], {}
    for f in json.load(open(feeds, encoding="utf-8")):
        try:
            tr, info = lire(f, matchs); trouves += tr; sources[f["nom"]] = {"ok": info["programmes"] > 0, **info, "trouves": len(tr)}
        except Exception as ex: sources[f["nom"]] = {"ok": False, "erreur": f"{type(ex).__name__}: {ex}"[:160]}
        print(f["nom"], sources[f["nom"]], flush=True)
    if not any(s["ok"] for s in sources.values()): sys.exit("Aucune grille lisible : guides conservés tels quels.")
    for club, c in CLUBS.items():
        d = os.path.join(sortie, c["dossier"]); os.makedirs(d, exist_ok=True); ecrire(club, matchs, trouves, sources, maintenant, d)
if __name__ == "__main__": main(*sys.argv[1:])
