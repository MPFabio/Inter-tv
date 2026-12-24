"""Archive des news : garde douze mois de titres et de liens pour chaque club (jamais le texte des articles).
Écrit CLUB/semaine.json (sept derniers jours), CLUB/AAAA-MM.json et CLUB/mois.json (nombre d'articles par mois).
Les sites sont ceux de app/clubs/*/club.js. Usage : python news.py DOSSIER"""
import gzip, html, json, os, re, sys, time, urllib.request
from datetime import datetime
from email.utils import parsedate_to_datetime
from zoneinfo import ZoneInfo

JOURS, MOIS = 7, 12
mois = lambda d: datetime.fromtimestamp(d, ZoneInfo("Europe/Rome")).strftime("%Y-%m")

def ouvrir(u):
    r = urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "inter-tv/1.0 (usage personnel)"}), timeout=30); b = r.read()
    return (gzip.decompress(b) if b[:2] == b"\x1f\x8b" else b).decode("utf-8", "replace")

def clair(s):
    s = re.sub(r"<!\[CDATA\[(.*?)\]\]>", r"\1", s or "", flags=re.S)
    for _ in range(2): s = html.unescape(re.sub(r"<[^>]+>", " ", s))
    return re.sub(r"\s+", " ", s).strip()

def articles(site, x):
    for i in re.findall(r"<item\b.*?</item>", x, re.S):
        g = lambda b: (re.search(rf"<{b}\b[^>]*>(.*?)</{b}>", i, re.S) or [0, ""])[1]
        try: d = int(parsedate_to_datetime(clair(g("pubDate"))).timestamp())
        except Exception: continue
        im = re.search(r'<media:thumbnail[^>]+url="([^"]+)"', i) or re.search(r'<media:content[^>]+url="([^"]+)"', i) or re.search(r'<enclosure[^>]+url="([^"]+)"', i) or re.search(r'<img[^>]+src="(?!https?://s\.w\.org)([^"]+)"', html.unescape(i))
        t, u = clair(g("title")), clair(g("link")); im = html.unescape(im[1]) if im and "s.w.org" not in im[1] else ""
        if t and u.startswith("https://") and d < time.time() + 3600: yield {"s": site, "t": t, "u": u, "d": d, "i": im if im.startswith("https://") else ""}

# Flux sans images : on lit celle que la page de l'article déclare pour les partages.
SANS_IMAGE, PAR_PASSAGE = {"Spazio Milan"}, 25

def illustrer(l):
    for a in [a for a in l if a["s"] in SANS_IMAGE and not a["i"] and a["d"] > time.time() - JOURS * 86400][:PAR_PASSAGE]:
        try: m = re.search(r'<meta[^>]+property="og:image"[^>]+content="(https://[^"]+)"', ouvrir(a["u"]))
        except Exception as e: print("image absente :", a["u"], e); break
        if m: a["i"] = html.unescape(m[1])

def ecrire(p, x):
    with open(p, "w", encoding="utf-8") as f: json.dump(x, f, ensure_ascii=False, separators=(",", ":"))

def main(sortie):
    for club in sorted(os.listdir("app/clubs")):
        js = open(f"app/clubs/{club}/club.js", encoding="utf-8").read(); dossier = os.path.join(sortie, club); os.makedirs(dossier, exist_ok=True)
        # Un fichier abîmé doit arrêter le robot, pas effacer l'archive : aucune erreur n'est ignorée ici.
        archive = {n[:7]: json.load(open(os.path.join(dossier, n), encoding="utf-8")) for n in os.listdir(dossier) if re.fullmatch(r"\d{4}-\d\d\.json", n)}
        l = {a["u"]: a for v in archive.values() for a in v}; avant = len(l); connus = {a["s"] for a in l.values()}
        for _, site, u in re.findall(r"""\[(['"])(.+?)\1,'(https://[^']+)'\]""", js):
            # On remonte les pages du flux, quand le site les propose, jusqu'à retrouver un article connu ; la première fois, une semaine.
            for page in range(1, 6 if site in connus else 26):
                try: neufs = list(articles(site, ouvrir(u if page == 1 else f"{u}?paged={page}")))
                except Exception as e:
                    if page == 1: print(club, site, "indisponible :", e)
                    break
                inedits = [a for a in neufs if a["u"] not in l]
                for a in neufs: l[a["u"]] = {**a, "d": l.get(a["u"], a)["d"], "i": a["i"] or l.get(a["u"], a)["i"]}
                if not inedits or site in connus and len(inedits) < len(neufs) or min(a["d"] for a in neufs) < time.time() - JOURS * 86400: break
        illustrer(sorted(l.values(), key=lambda a: -a["d"]))
        par_mois = {}
        for a in sorted(l.values(), key=lambda a: -a["d"]): par_mois.setdefault(mois(a["d"]), []).append(a)
        gardes = sorted(par_mois, reverse=True)[:MOIS]
        for m in gardes: ecrire(os.path.join(dossier, m + ".json"), par_mois[m])
        for m in set(archive) - set(gardes): os.remove(os.path.join(dossier, m + ".json"))
        ecrire(os.path.join(dossier, "mois.json"), {m: len(par_mois[m]) for m in gardes})
        semaine = [a for m in gardes for a in par_mois[m] if a["d"] > time.time() - JOURS * 86400]; ecrire(os.path.join(dossier, "semaine.json"), semaine)
        print(club, avant, "->", len(l), "| semaine", len(semaine), "| mois", {m: len(par_mois[m]) for m in gardes})
if __name__ == "__main__": main(sys.argv[1])
