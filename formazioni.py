"""Probabili formazioni des prochains matchs des trois clubs, pour les deux équipes. Écrit formazioni.json.
D'abord la presse : les onze publiés dans les articles récents, reconnus nom par nom dans l'effectif. Sans article, un calcul sur les dix derniers matchs :
qui a débuté récemment, à quel poste, qui manquait à la dernière feuille de match, qui est suspendu. Usage : python3 formazioni.py"""
import html, json, os, re, time, unicodedata, urllib.error, urllib.request
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

B = "https://site.api.espn.com/apis/site/v2/sports/soccer/"
STAMPA = "https://raw.githubusercontent.com/" + os.environ.get("GITHUB_REPOSITORY", "MPFabio/tutto-calcio") + "/donnees/"
CLUBS = {"110": ("inter", ""), "112": ("lazio", "lazio/"), "103": ("milan", "milan/")}
LEGHE = ["ita.1", "uefa.champions", "uefa.europa", "uefa.europa.conf", "ita.coppa_italia", "ita.super_cup"]
NOMI = {"Internazionale": "Inter", "AC Milan": "Milan", "AS Roma": "Roma", "Hellas Verona": "Verona"}
ora = datetime.now(timezone.utc)

def leggi(u): return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "tutto-calcio/1.0 (https://github.com/MPFabio/tutto-calcio; usage personnel)"}), timeout=30).read().decode("utf-8", "replace")
ouvrir = lambda u: json.loads(leggi(u))
quando = lambda e: datetime.fromisoformat(e["date"].replace("Z", "+00:00"))
finita = lambda e: e["competitions"][0]["status"]["type"].get("completed")
def plat(t):
    t = "".join(c for c in unicodedata.normalize("NFD", t) if not unicodedata.combining(c)).lower()
    return re.sub(r"[^a-z]+", " ", t.translate(str.maketrans("łøđıß", "lodis"))).strip()

# --- le calcul ---
def posto(p, f):
    """Rôle (gardien, défenseur, latéral, milieu, trequartista ou ailier, avant-centre) et côté d'un poste d'ESPN, selon le schéma."""
    lato = 1 if p.endswith("-R") or p in ("RB", "RM", "RW", "RWB", "RF", "RCF") else -1 if p.endswith("-L") or p in ("LB", "LM", "LW", "LWB", "LF", "LCF") else 0; b = p.split("-")[0]
    if b in ("LM", "RM"): return ("E" if f[0] != "4" else "M" if f.startswith("4-3") else "T"), lato  # latéral à trois ou cinq derrière, milieu dans un 4-3-3, ailier dans un 4-4-2
    if b == "CF" and lato and f[-1] != "2": return "T", lato
    return ("G" if b == "G" else "D" if b in ("CD", "SW") else "E" if b in ("LB", "RB", "LWB", "RWB") else "M" if b in ("CM", "DM") else "T" if b in ("LW", "RW", "LF", "RF") or b.startswith("AM") else "F"), lato
VICINI = {("T", "F"): .55, ("M", "T"): .45, ("E", "T"): .45, ("D", "E"): .4, ("E", "M"): .3, ("F", "M"): .15, ("E", "F"): .2, ("D", "M"): .2}
def assegna(C):
    """Affectation qui donne le meilleur total (méthode hongroise) : pour chaque ligne, la colonne retenue."""
    n, m = len(C), len(C[0]); u, v, p, w = [0] * (n + 1), [0] * (m + 1), [0] * (m + 1), [0] * (m + 1)
    for i in range(1, n + 1):
        p[0], j0, mini, usati = i, 0, [1e9] * (m + 1), [False] * (m + 1)
        while True:
            usati[j0] = True; i0, d, j1 = p[j0], 1e9, 0
            for j in range(1, m + 1):
                if usati[j]: continue
                c = -C[i0 - 1][j - 1] - u[i0] - v[j]
                if c < mini[j]: mini[j], w[j] = c, j0
                if mini[j] < d: d, j1 = mini[j], j
            for j in range(m + 1):
                if usati[j]: u[p[j]] += d; v[j] -= d
                else: mini[j] -= d
            j0 = j1
            if not p[j0]: break
        while j0: p[j0] = p[w[j0]]; j0 = w[j0]
    r = [0] * n
    for j in range(1, m + 1):
        if p[j]: r[p[j] - 1] = j - 1
    return r
def calcola(storia, lega, fuori, dubbio=()):
    """storia : matchs du plus ancien au plus récent, {l, f, j: [[id, titulaire, poste, entré]]}. Rend le schéma, les postes occupés et la note de chacun."""
    S = storia[-10:]; peso = [.8 ** (len(S) - 1 - k) * (1 if m["l"] == lega else .75) for k, m in enumerate(S)]; schemi, P = Counter(), defaultdict(lambda: [0, Counter()])
    for m, x in zip(S, peso):
        schemi[m["f"]] += x
        for i, tit, p, entra in m["j"]:
            if tit: P[i][0] += x; P[i][1][posto(p, m["f"])] += x
            elif entra: P[i][0] += x * .25
    f = schemi.most_common(1)[0][0]; posti = [posto(p, f) + (p,) for _, tit, p, _ in next(m for m in reversed(S) if m["f"] == f)["j"] if tit]
    visti = {j[0] for j in S[-1]["j"]}; ids = [i for i in P if i not in fuori]
    # Absent de la dernière feuille de match : sans doute encore indisponible.
    nota = {i: P[i][0] / sum(peso) * (.15 if i not in visti else .45 if i in dubbio else 1) for i in ids}
    def adatto(i, q):
        q = q[:2]; t = P[i][1]; n = sum(t.values())
        return max(((c / n) ** .3 * (1 if (r, l) == q else .9 if r == q[0] and r != "E" else .6 if r == q[0] else VICINI.get((r, q[0]), VICINI.get((q[0], r), 0))) for (r, l), c in t.items()), default=.05)
    a = assegna([[nota[i] * adatto(i, q) for i in ids] for q in posti]); return f, [(ids[a[k]], posti[k]) for k in range(11)], nota
def righe(f, undici):
    """Du gardien à l'attaque, chaque ligne de droite à gauche."""
    gruppi = [int(x) for x in f.split("-")]
    # Les latéraux complètent la défense si le schéma le demande, sinon ils sont avec les milieux.
    esterni = sorted((x for x in undici if x[1][0] == "E"), key=lambda x: x[1][2][:2] not in ("LB", "RB")); indietro = {x[0] for x in esterni[:max(0, gruppi[0] - sum(x[1][0] == "D" for x in undici))]}
    def fondo(x): return 1 if x[0] in indietro else {"G": 0, "D": 1, "E": 3, "M": 3, "T": 4, "F": 5}[x[1][0]]
    l = sorted(undici, key=lambda x: (fondo(x) - (x[1][2] == "DM") * .5, -x[1][1])); out, k = [[l[0][0]]], 1
    for n in gruppi: out.append([i for i, q in sorted(l[k:k + n], key=lambda x: -(x[1][1] * (2 if x[1][0] in "ET" else 1)))]); k += n
    return out

# --- la presse ---
GRAVE = r"stagione finita|operazion|operat[oa]|intervento chirurgico|crociato|mesi (di stop|duri|fuori)|lungo stop|gravissim|grave infortunio"
def infortunati(titoli, rosa, visto):
    """Blessés d'après les titres : un titre qui parle de la blessure du joueur, plus récent que sa dernière feuille de match. Grave : indisponible ; sinon, en doute."""
    fuori, dubbio = set(), set()
    for i, (_, n) in rosa.items():
        c = re.escape(plat(n).split()[-1])
        for t, d in titoli:
            p = plat(t); eta = (ora.timestamp() - d) / 86400
            if d < visto.get(i, 0) - 3 * 3600 or not re.search(rf"\b{c}\b", p): continue
            if re.search(rf"infortun\w* (grave |gravissimo )?(di |per |a )?(\w+ )?{c}\b|\b{c}\b.{{0,40}}(infortun(?!\w* (di|per|a) )|lesion|crociato|stagione finita|operat|ko\b|si ferma|stop)|(perde|senza|sostituire|dopo|post) {c}\b", p) and not re.search(rf"\b{c}\b.{{0,40}}(recuper|rientr|torna|in gruppo|pronto)|(recuper\w*|torna|rientro di) {c}\b", p):
                if re.search(GRAVE, t, re.I) and eta < 120: fuori.add(i)
                elif eta < 10 and re.search("infortun|lesion|si ferma|stop", p): dubbio.add(i)
    return fuori, dubbio - fuori
def testo(u):
    p = re.sub(r"(?is)<(script|style|noscript).*?</\1>", " ", leggi(u)); p = html.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"(?i)</(p|li|h\d|div)>|<br[^>]*>", "\n", p)))
    return re.sub(r"[ \t\xa0]+", " ", p)
def undici(t, squadra):
    """Les onze d'une équipe dans un article : (schéma, [lignes de noms]) ou None."""
    for m in re.finditer(rf"(?i)\b{re.escape(squadra)}\b[^\n;:,.]{{0,12}}?\(? ?(\d(?: ?[-–] ?\d){{2,3}}) ?\)? ?:?\s*([^\n]{{60,520}})", t):
        f = re.sub(r"[^\d]+", "-", m[1]); s = re.split(r"(?i)\b(?:all(?:enatore)?\b|a disp|a disposizione|ballottagg|indisponibil|squalificat|panchina)", m[2])[0].rstrip(" .")
        l = [[re.sub(r"\([^)]*\)|\d+%?", "", x).strip(" .") for x in re.split(r",| e (?=[A-Z])", r) if x.strip(" .")] for r in s.split(";")]; n = [x for r in l for x in r]
        gruppi = [1] + [int(x) for x in f.split("-")]
        if len(n) != 11 or sum(gruppi) != 11: continue
        if [len(r) for r in l] != gruppi: l, k = [], 0; [l.append(n[sum(gruppi[:k]):sum(gruppi[:k + 1])]) for k in range(len(gruppi))]
        return f, l
    return None
def riconosci(nome, rosa, nota, presi):
    """Le joueur de l'effectif désigné par un nom de presse ; entre homonymes, celui qui joue le plus."""
    q = set(plat(nome).split()); c = []
    for i, (_, n) in rosa.items():
        p = plat(n).split(); comuni = {x for x in q & set(p) if len(x) > 2}
        if i not in presi and comuni and (p[-1] in comuni or len(comuni) > 1 or p[0] in comuni and len(q) == 1 or max(comuni, key=len) in p[1:]): c.append((len(comuni), nota.get(i, 0), i))
    return max(c)[2] if c else None

def main():
    vecchio = json.load(open("formazioni.json", encoding="utf-8")) if os.path.exists("formazioni.json") else {}; letti = vecchio.get("U", {}); partite = {}; news = {}; lunghe = {}
    for n in CLUBS:
        for lega in LEGHE:
            try: l = ouvrir(f"{B}{lega}/teams/{n}/schedule?fixture=true").get("events", [])
            except Exception as x: print(CLUBS[n][0], lega, x); continue
            for e in l:
                if not finita(e) and timedelta(hours=-1) < quando(e) - ora < timedelta(days=10): partite[e["id"]] = (lega, e)
        # Seulement le prochain match de chaque club : pour les suivants, tout peut encore changer.
        prossime = sorted((x for x in partite.values() if n in [c["team"]["id"] for c in x[1]["competitions"][0]["competitors"]]), key=lambda x: x[1]["date"])
        for _, e in prossime[1:]: partite.pop(e["id"], None) if not any(o != n and o in [c["team"]["id"] for c in e["competitions"][0]["competitors"]] for o in CLUBS) else None
        try: news[n] = ouvrir(f"{STAMPA}{CLUBS[n][0]}/semaine.json")
        except Exception as x: print("presse", CLUBS[n][0], x); news[n] = []
        # Une blessure grave peut dater de plusieurs mois.
        lunghe[n] = list(news[n])
        for k in range(4):
            m = (ora.replace(day=1) - timedelta(days=30 * k + (k > 0))).strftime("%Y-%m")
            try: lunghe[n] += ouvrir(f"{STAMPA}{CLUBS[n][0]}/{m}.json")
            except Exception: pass
    out, usati, chiusi = {}, {}, set()
    for i, (lega, e) in partite.items():
        sq = {c["homeAway"]: c["team"] for c in e["competitions"][0]["competitors"]}; nomi = {q: NOMI.get(t["displayName"], t["displayName"]) for q, t in sq.items()}
        if any(int(t["id"]) < 0 or "TBD" in t["displayName"] for t in sq.values()): continue
        # Les articles des sept derniers jours qui parlent de ce match.
        da = {}
        for a in sum((news[t["id"]] for t in sq.values() if t["id"] in CLUBS), []):
            if ora.timestamp() - a["d"] < 7 * 86400 and re.search(r"\bformazion|undici|ballottagg|dubbi", a["t"], re.I) and not re.search(r"primavera|women|femminile|under|pagelle|ufficiali", a["t"], re.I) and all(plat(x) in plat(a["t"]) for x in nomi.values()): da[a["u"]] = a
        articoli = []
        for u, a in sorted(da.items(), key=lambda x: -x[1]["d"])[:10]:
            if a["s"] in chiusi: continue
            if u not in letti:
                try: t = testo(u); letti[u] = {n: undici(t, n) for n in nomi.values()}; time.sleep(1)
                except urllib.error.HTTPError as x:
                    if x.code in (401, 403, 429): chiusi.add(a["s"])  # le site ne veut pas : on n'insiste pas
                    continue
                except Exception as x: print("article", u, x); continue
            usati[u] = letti[u]; articoli.append((a, letti[u]))
        r = {}
        for q, t in sq.items():
            storia, rosa, visto, dubbio, L = [], {}, {}, set(), []
            for lg in LEGHE:
                try: L += [(lg, x) for x in ouvrir(f"{B}{lg}/teams/{t['id']}/schedule").get("events", []) if finita(x)]
                except Exception: pass
            for lg, x in sorted(L, key=lambda z: z[1]["date"])[-10:]:
                try: s = next(y for y in ouvrir(f"{B}{lg}/summary?event={x['id']}")["rosters"] if y["team"]["id"] == t["id"])
                except Exception as ex: print("feuille", x["id"], ex); continue
                j = [[p["athlete"]["id"], bool(p.get("starter")), (p.get("position") or {}).get("abbreviation", ""), bool(p.get("subbedIn"))] for p in s.get("roster", [])]
                rosa.update({p["athlete"]["id"]: (p.get("jersey", ""), p["athlete"]["displayName"]) for p in s.get("roster", [])}); visto.update({y[0]: quando(x).timestamp() for y in j})
                if s.get("formation") and sum(y[1] for y in j) == 11: storia.append({"l": lg, "f": s["formation"], "j": j})
            fuori = set()
            if t["id"] in CLUBS:
                g = json.load(open(CLUBS[t["id"]][1] + "rosa.json", encoding="utf-8")); fuori = {x[0] for x in (g.get("disc", {}).get(lega) or {}).get("sq", [])}; rosa.update({x["id"]: (x.get("n", ""), x["nome"]) for x in g["g"]})
                in_rosa = {x["id"] for x in g["g"]}; fuori |= {k for k in rosa if k not in in_rosa}
                grave, dubbio = infortunati([(a["t"], a["d"]) for a in lunghe[t["id"]]], {k: v for k, v in rosa.items() if k in in_rosa}, visto); fuori |= grave
                print(CLUBS[t["id"]][0], "indisponibles :", [rosa[k][1] for k in fuori if k in in_rosa], "en doute :", [rosa[k][1] for k in dubbio])
            if len(storia) < 4: continue
            f, u11, nota = calcola(storia, lega, fuori, dubbio); lista = []
            for a, trovato in articoli:
                if not (z := trovato.get(nomi[q])): continue
                presi, l = [], []
                for riga in z[1]:
                    l.append([])
                    for nome in riga: k = riconosci(nome, rosa, nota, presi); presi.append(k or nome); l[-1].append(k or nome)
                if sum(k in rosa for k in presi) >= 10 and len(set(presi)) == 11: lista.append((a, z[0], l, presi))
            if lista:
                # Le onze le plus partagé entre les sites, le plus récent à égalité ; les autres noms sont en ballottage.
                voti = Counter(k for _, _, _, p in lista for k in p); a, f, l, p = max(lista, key=lambda x: (sum(voti[k] for k in x[3]), x[0]["d"])); siti = {}
                for x, *_ in lista: siti.setdefault(x["s"], [x["s"], x["u"], x["d"]])
                r[q] = {"f": f, "l": l, "da": list(siti.values()), "b": [k for k, _ in voti.most_common() if k not in p][:4]}
            else: r[q] = {"f": f, "l": righe(f, u11), "da": [], "b": []}
            r[q]["no"] = [rosa[k][1] for k in sorted(fuori) if t["id"] in CLUBS and k in in_rosa]; r[q]["db"] = [rosa[k][1] for k in sorted(dubbio)]
            scheda = lambda k: [rosa[k][0], rosa[k][1]] if k in rosa else ["", k]
            r[q]["l"] = [[scheda(k) for k in x] for x in r[q]["l"]]; r[q]["b"] = [scheda(k)[1] for k in r[q]["b"]]
        if len(r) == 2: out[i] = r; print(e["date"][:10], " - ".join(nomi.values()), "|", len(articoli), "articles |", {q: (x["f"], [y[0] for y in x["da"]] or "calcul", [n[1] for l in x["l"] for n in l], x["b"]) for q, x in r.items()})
    json.dump({"M": out, "U": usati}, open("formazioni.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

if __name__ == "__main__": main()
