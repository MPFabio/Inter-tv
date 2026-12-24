"""Résumés vidéo officiels : lit les flux publics des chaînes YouTube de chaque club et de la Serie A et complète les videos.json.
Après un match de coupe d'Europe, lit aussi la chaîne officielle de l'adversaire : elle est souvent visible là où celle du club ne l'est pas."""
import datetime, functools, html, json, re, sys, time, urllib.error, urllib.parse, urllib.request

SERIE_A = "UCBJeMCIeLQos7wacox4hmLQ"
CLUBS = [("", "inter", {"Inter": "UCvXzEblUa0cfny4HAJ_ZOWw", "Serie A": SERIE_A}), ("lazio/", "lazio", {"S.S. Lazio": "UCVtDCsB0UlIkDn2kjsva3WA", "Serie A": SERIE_A}),
 ("milan/", "(?<!inter )milan", {"AC Milan": "UCKcx1uK38H4AOkmfv4ywlrg", "Serie A": SERIE_A})]
VOULU = re.compile(r"highlight|sintesi|\bgol\b|\bgoals?\b|\d+\s?[-–]\s?\d+", re.I)
EXCLU = re.compile(r"women|femminile|primavera|\bunder\b|\bu\d\d\b|youth|classic|press conference|conferenza|\blive\b|pre.?match|penalty shot|futuro|serie [cd]\b", re.I)

# Chaînes officielles des clubs engagés en Europe, par numéro d'équipe ESPN.
EUROPE = dict(x.split("=") for x in """86=UCWV3obpZVGgJ3j9FVhEjF2Q 83=UC14UlmYlSNiQCBe9Eookf_A 160=UCt9a_qP9CqHCNwilf-iULag 2572=UCCSgBfz78cc9JmIN7a7MCSg 244=UCeB7JZwcar2fVoK2w2f9OwA
124=UCK8rTVgp3-MebXkmeJcQb1Q 364=UC9LQwHZoucFT94I2h6JOcjw 2250=UCnJj6L93JX3Jrhzv81ayywA 359=UCpryVRk_VDudG8SHXgWcG0w 362=UCICNP0mvtr0prFwGUQIABfQ 382=UCkzCjdRMrW2vXLx8mvPVLdQ
432=UCQpeujIamj2ZOKXZnrxTRhA 437=UCQegzQwEExHgXvm_yHptzQg 570=UCr4sbmZGQY9T4p4KcknxSNw 102=UC0MLWyQ0L7uEZY8wbkDSTkw 436=UCgqlho3-8a6FmDqQm7Q6gJw 132=UCZkcxFIsqW5htimoUQKA0iA
1068=UCuzKFwdh7z2GHcIOX_tXgxA 360=UC6yW44UGJJBvYTlfC7CRg2Q 493=UCmPCqUih--EyT2oxUn72MtA 134=UCNjHTx_URHNiZvjW-uzIf4Q 114=UCTnCzHi0P6MH83er5OfZbzQ 11420=UCkZwB4IGoNBvRmVT2gaO4XA
166=UCae9u1pNGzaklyZC8OKkeCQ 104=UCLttSYJ6kPtlcurY96kXkQw 175=UCE-f1Taamum6q2S-Ve4koSw 148=UC_2ynsXrRrKP8zYrU7Hc06A 887=UCX8HprRO1BYnQ6Mu2nB9VsQ 142=UCg_DGzRRIQlXpHxCrMMiAIQ
21922=UCLHvmm7LodEtVO674a46NxQ 521=UC7ldMqVVX6CD6NMZaqsihTw 111=UCLzKhsxrExAC6yAdtZ-BOWw 1929=UC8zrah5cNf2c3jKKeD_Z3fw 349=UCeOCuVSSweaEj6oVtJZEKQw 622=UC7SCYzbKPsqQP9rT1wv8qdw
5807=UCk9RAl0uUwjYbTaFQMFaX5g 435=UCLf7YXb-0PWEeq59Z_q318A 1895=UCLJVUlpsxZcIMECVDcZaM2g 2790=UCNXjAsLzro7bnZVWqnnkgsg 384=UCWB9N0012fG6bGyj486Qxmg 441=UCIr5bpTRrkwJprfaG1owIZw
4411=UC989Kq_d33oi_wwR5NsRZLw 2980=UCPrcVYq9ieF4rZ4UycQlzsQ 494=UCPi3_GbTljPZ6b2Laiw-Z5g 131=UCSMZmPVql528Cph9WPvt0GA 147=UClDif_C8e6wNvQBz9Na5aGQ 140=UCXuBAfEJGzrDI962POtwOdA
7911=UCYnzpk_ECf4E2QWc9DBWjBQ 490=UCl5a4nVdpmdyX6ZgQQnF96Q 176=UCoKweTwEeA-D9vuSVw_Z_DQ 617=UC-WCyqDVbvEe8ZPE3Z1cXLg 11505=UCO6SSgjx8XIuYkvRowhdrsw 3746=UCcReHK9o6bc5NT2cj4mpJKQ 13083=UCNm-8pzv9gl5N7ioPXfU8_A
169=UC96bdUrtQVEqx_OmKwFAgXg 167=UCzHCZXmqIdjqRnpdp0l_T6g 256=UCBN-bb-hE7jYlcp4exwXRsQ 89=UCfeqewEKWQ8CXY8OiXoMxxw 366=UCrw-7k6yJc0EMJdf-0BAkoQ 3362=UCyLesTA3o3Wtlwg8T7386ww
1010=UCoZ-4i_HbZL5tQOZAEJ6LiA 2990=UCEkMD0JOR9mFWp3n_H6olAQ 433=UCJcXzTZcKukYq9O4ZBtVxdw 85=UCCJLVZYqRb_85b2Flpg04cg 987=UCURTqDUkyzaVDBDKzfv7aGQ 20024=UCFzwA2WTexgusRXuBLTGPgw""".split())
NUMERO = {"inter": "110", "lazio": "112", "(?<!inter )milan": "103"}
NOMS = {"110": r"\b(inter|интер|інтер|ίντερ|ինտեր)\b", "112": r"\b(lazio|latium|лацио|лаціо|λάτσιο)\b", "103": r"(?<!inter )(?<!інтер )\b(milan|milán|mílan|mailand|милан|мілан|μίλαν|միլան)\b"}
RESUME = re.compile(r"highlight|огляд|обзор|resum|résum|samenvat|összefoglal|στιγμι|zostrih|zhrnut|sestřih|skrót|özet|sintesi|extended|ամփոփ|\d\s?[-–:]\s?\d", re.I)
AUTRE = re.compile(r"press|conferen|interview|training|preview|pre-?match|women|frauen|vrouwen|v1\b|femen|fémin|\bu-?\d\d\b|youth|tunnel|behind|inside|backstage|aftermovie|\bcam\b|vlog|react|\blive\b|podcast|classic|reveja|trailer", re.I)

def ouvrir(u):
    """Lit une adresse. Une panne passagère du serveur (5xx, réseau) a droit à deux nouvelles tentatives."""
    for pause in (8, 25, None):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "tutto-calcio/1.0 (https://github.com/MPFabio/tutto-calcio; usage personnel)"}), timeout=30).read().decode("utf-8")
        except OSError as e:
            if pause is None or getattr(e, "code", 500) < 500: raise
            time.sleep(pause)
@functools.lru_cache(None)
def rss(ident): return ouvrir("https://www.youtube.com/feeds/videos.xml?channel_id=" + ident)
def flux(ident):
    x = rss(ident)
    for e in re.findall(r"<entry>(.*?)</entry>", x, re.S): yield "/shorts/" in e, lambda b, e=e: html.unescape(re.search(rf"<{b}>(.*?)</{b}>", e, re.S)[1])

# Clubs absents de la liste : Wikidata indique la chaîne officielle. Le résultat est gardé dans canali.json.
WIKI = "https://www.wikidata.org/w/api.php?format=json&formatversion=2&"
CLUB_CALCIO = {"Q476028", "Q847017", "Q103229495", "Q15944511"}
def wikidata(nome):
    ricerca = json.loads(ouvrir(WIKI + urllib.parse.urlencode({"action": "wbsearchentities", "search": nome, "language": "en", "type": "item", "limit": 10}))).get("search", [])
    if not ricerca: return None
    schede = json.loads(ouvrir(WIKI + urllib.parse.urlencode({"action": "wbgetentities", "ids": "|".join(x["id"] for x in ricerca), "props": "claims"})))["entities"]
    for x in ricerca:
        c = schede[x["id"]].get("claims", {}); tipi = {v["mainsnak"]["datavalue"]["value"]["id"] for v in c.get("P31", []) if "datavalue" in v["mainsnak"]}
        # Un club de football, encore en activité (pas de date de fin sur la chaîne), équipe première masculine.
        if not tipi & CLUB_CALCIO or re.search(r"women|femin|reserve|\bB\b|\bII\b|youth|futsal|basket|handball", x.get("label", "") + " " + x.get("description", ""), re.I): continue
        l = [v for v in c.get("P2397", []) if "datavalue" in v["mainsnak"] and v["rank"] != "deprecated" and "P582" not in v.get("qualifiers", {})]
        l.sort(key=lambda v: v["rank"] != "preferred")
        if l: return l[0]["mainsnak"]["datavalue"]["value"]
    return None

def canale(sq):
    """Chaîne officielle d'un adversaire : la liste ci-dessus, sinon canali.json, sinon Wikidata (nouvel essai tous les quinze jours si rien n'est trouvé)."""
    if sq["id"] in EUROPE: return EUROPE[sq["id"]]
    try: noti = json.load(open("canali.json", encoding="utf-8"))
    except OSError: noti = {}
    oggi = datetime.date.today(); x = noti.get(sq["id"])
    if x and (x["c"] or (oggi - datetime.date.fromisoformat(x["d"])).days < 15): return x["c"]
    try: c = wikidata(sq["displayName"]); time.sleep(5)
    except Exception as ex: print("recherche de chaîne impossible :", sq["displayName"], ex); return None
    noti[sq["id"]] = {"n": sq["displayName"], "c": c, "d": str(oggi)}; json.dump(noti, open("canali.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("chaîne", "trouvée" if c else "inconnue", ":", sq["displayName"], c or "")
    return c

def integrable(i):
    """Faux quand la chaîne ne permet de lire la vidéo que sur YouTube."""
    try: ouvrir("https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=" + i); return True
    except urllib.error.HTTPError as e: return e.code not in (401, 403)

def europe(num, connues):
    """Résumés publiés par l'adversaire dans les dix jours qui suivent un match européen."""
    ici = datetime.datetime.now(datetime.timezone.utc); date = lambda t: datetime.datetime.fromisoformat(t.replace("Z", "+00:00"))
    for lg in ("uefa.champions", "uefa.europa", "uefa.europa.conf"):
        base = f"https://site.api.espn.com/apis/site/v2/sports/soccer/{lg}/teams/{num}/schedule"
        try: matchs = json.loads(ouvrir(base)).get("events", []); futurs = json.loads(ouvrir(base + "?fixture=true")).get("events", [])
        except Exception: continue
        # Les chaînes des prochains adversaires sont cherchées à l'avance.
        for m in futurs:
            for x in m["competitions"][0]["competitors"]:
                if x["team"]["id"] != num and int(x["team"]["id"]) > 0 and not re.search(r"TBD|winner|vincente", x["team"]["displayName"], re.I): canale(x["team"])
        for m in matchs:
            c = m["competitions"][0]; t0 = date(m["date"])
            if c["status"]["type"]["state"] != "post" or not datetime.timedelta(0) < ici - t0 < datetime.timedelta(10): continue
            adv = next(x["team"] for x in c["competitors"] if x["team"]["id"] != num)
            if not (ident := canale(adv)): print("sans chaîne :", adv["id"], adv["displayName"]); continue
            try:
                for court, g in flux(ident):
                    t, i = g("title"), g("yt:videoId")
                    if court or i in connues or date(g("published")) < t0 or not re.search(NOMS[num], t, re.I) or not RESUME.search(t) or AUTRE.search(t): continue
                    yield {"id": i, "t": t, "d": g("published")[:16] + "Z", "s": adv["displayName"], "a": adv["id"], **({} if integrable(i) else {"y": 1})}
            except Exception as ex: print(adv["displayName"], "indisponible :", ex)

def ancienne(t, annee):
    """Vrai si le titre porte une autre saison que celle de la publication (archives : « 1987/88 », « 2009/10 »)."""
    for a, b in re.findall(r"\b((?:19|20)?\d\d)/(\d\d)\b", t):
        a = int(a) + (2000 if len(a) == 2 else 0)
        if (a + 1) % 100 == int(b) and annee - a not in (0, 1): return True
    return False

def lire(chaine, ident, club):
    x = rss(ident)
    for e in re.findall(r"<entry>(.*?)</entry>", x, re.S):
        g = lambda b: html.unescape(re.search(rf"<{b}>(.*?)</{b}>", e, re.S)[1])
        t = g("title")
        if "/shorts/" not in e and re.search(rf"\b{club}\b", t, re.I) and VOULU.search(t) and not EXCLU.search(t) and not ancienne(t, int(g("published")[:4])):
            yield {"id": g("yt:videoId"), "t": t, "d": g("published")[:16] + "Z", "s": chaine}

def completer(dossier, club, chaines):
    p = dossier + "videos.json"; v = {x["id"]: x for x in json.load(open(p, encoding="utf-8"))}; ok = 0
    for chaine, ident in chaines.items():
        try:
            for x in lire(chaine, ident, club): v[x["id"]] = {**x, "d": v.get(x["id"], x)["d"]}
            ok += 1
        except Exception as ex: print(chaine, "indisponible :", ex)
    for x in europe(NUMERO[club], set(v)): v[x["id"]] = x
    l = sorted(v.values(), key=lambda x: x["d"], reverse=True)[:160]
    open(p, "w", encoding="utf-8").write("[\n" + ",\n".join(" " + json.dumps(x, ensure_ascii=False) for x in l) + "\n]\n"); print(dossier or "inter/", len(l), "vidéos")
    return ok

if __name__ == "__main__":
    if not sum(completer(*c) for c in CLUBS): sys.exit("Aucune chaîne lisible.")
