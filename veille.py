"""Relance les robots en retard : GitHub saute souvent des passages programmés.
Chaque robot a un âge maximal, en minutes, pour son dernier passage réussi. Usage : python3 veille.py (dans GitHub Actions)"""
import json, os, urllib.request
from datetime import datetime, timezone

MAXIMUM = {"guide.yml": 360, "rosa.yml": 540, "videos.yml": 150, "news.yml": 50, "filtri.yml": 8 * 1440, "battito.yml": 60, "stagione.yml": 36 * 60, "voti.yml": 100, "arbitri.yml": 8 * 60, "formazioni.yml": 150}
# Un robot en panne n'est pas relancé en boucle : une tentative toutes les demi-heures au plus.
PAUSE = 30
API = f"https://api.github.com/repos/{os.environ['GITHUB_REPOSITORY']}/actions/workflows/"

def appel(chemin, corps=None):
    q = urllib.request.Request(API.removesuffix("/actions/workflows/") if chemin == "../.." else API + chemin, data=json.dumps(corps).encode() if corps else None, headers={"Authorization": "Bearer " + os.environ["JETON"], "Accept": "application/vnd.github+json"})
    b = urllib.request.urlopen(q, timeout=30).read()
    return json.loads(b) if b else None

age = lambda r: (datetime.now(timezone.utc) - datetime.fromisoformat(r["created_at"].replace("Z", "+00:00"))).total_seconds() / 60
erreurs = 0
# La version web part seule dès que GitHub Pages est activé, puis au moins une fois par semaine.
try:
    if appel("../..")["has_pages"]: MAXIMUM["web.yml"] = 7 * 1440
except Exception as e: erreurs += 1; print("web.yml contrôle impossible :", e)
for robot, limite in MAXIMUM.items():
    try:
        l = appel(f"{robot}/runs?branch=main&per_page=30")["workflow_runs"]
        dernier = min((age(r) for r in l if r["conclusion"] == "success"), default=float("inf"))
        recent = min((age(r) for r in l), default=float("inf"))
        relance = dernier > limite and recent > PAUSE
        if relance: appel(f"{robot}/dispatches", {"ref": "main"})
        print(f"{robot} : dernier succès il y a {dernier:.0f} min (maximum {limite})", "→ relancé" if relance else "")
    except Exception as e: erreurs += 1; print(robot, "contrôle impossible :", e)
raise SystemExit(1 if erreurs else 0)
