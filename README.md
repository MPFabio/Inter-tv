# Inter TV

Application Android pour suivre l'Inter : score en direct, calendrier, chaînes TV dans 13 pays, classements, buteurs, news italiennes et résumés vidéo officiels.

**[Télécharger l'application](https://github.com/MPFabio/Inter-tv/releases/latest/download/Inter-tv.apk)** (Android 8 ou plus récent)

## Fonctionnement

- L'application lit directement les scores, les classements et les news, sans compte ni serveur.
- Quatre fois par jour, un robot lit des grilles TV publiques (`feeds.json`), y cherche les prochains matchs et écrit `guide.json`, que l'application affiche. `RESUME.md` en donne une version lisible, avec l'état de chaque grille.
- `videos.py` complète `videos.json` toutes les deux heures avec les résumés publiés par les chaînes YouTube officielles Inter et Serie A.
- `habituels.json` contient les diffuseurs habituels, affichés tant qu'un match n'est pas dans les grilles.

## Modifier

- `app/assets` : l'interface. `app/java` : l'enveloppe Android. Chaque modification publiée sur `main` fabrique une nouvelle version.
- `guide.py` : le robot du guide TV. Essai : `python guide.py tests/feeds.json /tmp/guide.json`.

Projet personnel, sans lien avec le club ni avec les diffuseurs.
