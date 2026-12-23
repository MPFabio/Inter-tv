"""Notes d'une version : la partie de CHANGELOG.md qui porte son numéro, ou la plus récente. Usage : python3 note.py NUMERO"""
import re, sys
parti = re.findall(r"^## Version 1\.(\d+)[^\n]*\n(.*?)(?=^## |\Z)", open("CHANGELOG.md", encoding="utf-8").read(), re.M | re.S)
testo = next((t for n, t in parti if n == sys.argv[1]), parti[0][1])
print(testo.strip() + "\n\n**Installation** : dans l'app, touche « Aggiorna ». Première fois : télécharge Tutto-Inter.apk, Tutto-Lazio.apk ou Tutto-Milan.apk sur le téléphone Android, puis ouvre le fichier.\n\nToutes les versions : [CHANGELOG.md](https://github.com/MPFabio/tutto-calcio/blob/main/CHANGELOG.md)")
