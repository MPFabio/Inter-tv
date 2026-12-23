"""Prépare filtri.txt, la liste de blocage des pages ouvertes dans l'app, à partir d'EasyList, EasyList Italy et EasyPrivacy.

Format : « ! date », puis une règle par ligne : « domaine » ou « domaine/chemin » à bloquer, « #sélecteur » à masquer partout,
« site#sélecteur » à masquer sur ce site.
"""
import re, sys, glob, datetime, urllib.request

BASE = "https://raw.githubusercontent.com/easylist/"
LISTES = ["easylist/master/easylist/easylist_adservers.txt", "easylist/master/easylist/easylist_thirdparty.txt", "easylist/master/easylist/easylist_general_hide.txt",
          "easylist/master/easyprivacy/easyprivacy_thirdparty.txt", "easylist/master/easyprivacy/easyprivacy_trackingservers_general.txt",
          "easylistitaly/master/easylistitaly/easylistitaly_adservers.txt", "easylistitaly/master/easylistitaly/easylistitaly_specific_hide.txt"]
# Les fenêtres de consentement restent affichées : c'est au lecteur de répondre.
CONSENTEMENT = re.compile(r"iubenda|consensu|cookiebot|onetrust|cookielaw|quantcast|inmobi|sourcepoint|sp-prod|privacy-mgmt|didomi|usercentrics|clickio|fundingchoices|cookie|consent|gdpr", re.I)
# Régies que les listes ne visent qu'avec des conditions, inutiles ici.
REGIES = "doubleclick.net googleadservices.com adservice.google.com criteo.com criteo.net smartadserver.com rubiconproject.com pubmatic.com openx.net casalemedia.com adform.net google-analytics.com".split()
SITES = {h.removeprefix("www.") for f in glob.glob("app/clubs/*/club.js") for h in re.findall(r"https://(www\.[^/']+)/", open(f, encoding="utf-8").read())}

def lire(u):
    with urllib.request.urlopen(urllib.request.Request(BASE + u, headers={"User-Agent": "calcio-tv"}), timeout=60) as r: return r.read().decode("utf-8")

def main():
    bloque, masque = set(REGIES), set()
    for u in LISTES:
        t = lire(u)
        for l in t.splitlines():
            l = l.strip()
            if not l or l[0] in "!@[": continue
            if "##" in l:
                sites, sel = l.split("##", 1)
                if ":-abp" in sel or ":has-text" in sel or "{" in sel or sel.startswith("+js") or CONSENTEMENT.search(sel): continue
                if not sites: masque.add("#" + sel)
                else: masque |= {s + "#" + sel for s in sites.split(",") if s in SITES}
            elif "#" not in l and (m := re.fullmatch(r"\|\|([a-z0-9.-]+\.[a-z0-9-]+)(?:\^|(/[\w./-]+))(?:\$([\w,~-]+))?", l)):
                options = set((m[3] or "").split(","))
                if options - {"", "third-party", "script", "image", "subdocument", "popup", "xmlhttprequest", "all"} or CONSENTEMENT.search(l): continue
                bloque.add(m[1] + (m[2] or ""))
    if len(bloque) < 5000 or len(masque) < 1000: sys.exit(f"listes trop courtes : {len(bloque)} et {len(masque)}")
    with open("filtri.txt", "w", encoding="utf-8") as f:
        f.write("! " + datetime.date.today().isoformat() + "\n" + "\n".join(sorted(bloque) + sorted(masque)) + "\n")
    print(len(bloque), "adresses,", len(masque), "éléments masqués, sites :", ", ".join(sorted(SITES)))

main()
