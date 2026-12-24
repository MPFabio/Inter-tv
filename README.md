# Tutto Inter, Tutto Lazio et Tutto Milan

Trois applications Android pour suivre l'Inter, la Lazio et le Milan : score en direct, calendrier, chaînes TV dans 13 pays, classements, buteurs, news italiennes et résumés vidéo officiels.

- **[Télécharger Tutto Inter](../../releases/latest/download/Tutto-Inter.apk)**
- **[Télécharger Tutto Lazio](../../releases/latest/download/Tutto-Lazio.apk)**
- **[Télécharger Tutto Milan](../../releases/latest/download/Tutto-Milan.apk)**

Android 8 ou plus récent. Les versions suivantes s'installent depuis l'application elle-même. Nouveautés : [journal des versions](CHANGELOG.md).

Sur iPhone ou ordinateur, la **[version web](https://mpfabio.github.io/tutto-calcio/)** offre la même chose, sans notifications, widget ni blocage des publicités. Sur iPhone : l'ouvrir dans Safari, puis Partager, « Sur l'écran d'accueil ». iOS 16.4 ou plus récent.

## Fonctionnement

- Les applications lisent directement les scores, les classements et les news, sans compte ni serveur.
- Notifications et widget : le téléphone relit le calendrier toutes les six heures, règle ses propres réveils et suit le match lui-même du coup d'envoi à la fin (`Motore.java`, `Diretta.java`, `Avvisi.java`, `Vetrina.java`). Aucun serveur n'envoie quoi que ce soit.
- `guide.py`, quatre fois par jour, lit des grilles TV publiques (`feeds.json`), y cherche les prochains matchs et écrit `guide.json`. `RESUME.md` en donne une version lisible, avec l'état de chaque grille.
- `videos.py`, toutes les deux heures, complète `videos.json` avec les résumés des chaînes YouTube officielles.
- `news.py`, trois fois par heure, garde douze mois de titres et de liens dans la branche `donnees` : ne pas la supprimer. Le texte des articles n'y est jamais copié.
- `habituels.json` contient les diffuseurs habituels, affichés tant qu'un match n'est pas dans les grilles.
- Les fichiers de l'Inter sont à la racine, ceux de la Lazio dans `lazio`, ceux du Milan dans `milan`.
- Les coupes d'Europe ne sont pas fixées d'avance : l'application vérifie chaque jour dans laquelle le club est engagé et adapte ses onglets. Chaque nouvelle saison remplace la précédente à partir du 1er juillet.

## Modifier

- `app/assets` : l'interface commune. `app/clubs` : ce qui est propre à chaque club (couleurs, sites, chaînes, icône). `app/java` : l'enveloppe Android. Chaque modification publiée sur `main` fabrique une nouvelle version des trois applications, dont les notes viennent de `CHANGELOG.md`.
- `web` : la version web. `costruisci.py` reprend les pages de `app/assets` telles quelles et `web.js` remplace l'enveloppe Android. Les news viennent de l'archive, car un navigateur ne peut pas lire les flux des sites. Publiée par `web.yml` après chaque nouvelle version.
- Essai du guide : `python guide.py tests/feeds.json /tmp/guide`.

Questions de la saison : `stagione.py` ajoute chaque jour à `stagione.json` les questions de « Chi è? » tirées des derniers matchs (ESPN).

Pagelle : `voti.py` note chaque joueur après chaque match, à partir de 6, avec les statistiques détaillées d'ESPN, et écrit `voti.json`.

Coppa Italia : `coppa.py` retrouve chaque jour l'ordre des têtes de série et le contrôle avec les matchs connus ; l'app en déduit les adversaires possibles.

Arbitres : `arbitri.py` lit le nom chez ESPN ou, à défaut, dans les titres de la presse qui annoncent la désignation, et écrit `arbitri.json`.

Probabili formazioni : `formazioni.py` reconnaît les onze publiés par la presse ou, à défaut, les calcule sur les dix derniers matchs, et écrit `formazioni.json`.

Veille : GitHub saute parfois des passages programmés ; `veille.py` relance tout robot dont les données sont trop anciennes.

Effectifs : `rosa.py` réunit les statistiques d'ESPN et les prêts listés par [Wikipédia](https://en.wikipedia.org) (CC BY-SA 4.0) et les valeurs marchandes de [transfermarkt-datasets](https://github.com/dcaribou/transfermarkt-datasets) (CC0, base arrêtée en juin 2026). Les révisions suivantes de Transfermarkt sont relevées dans la presse et notées dans `valori.json` (mois, joueur, millions d'euros, sources) ; la plus récente l'emporte. Les suspensions sont calculées d'après les cartons de chaque match et les règles de la compétition ; la décision du juge sportif fait foi.

Dans les pages ouvertes depuis l'app, `app/assets/rifiuta.js` refuse les cookies (d'après les règles d'[autoconsent](https://github.com/duckduckgo/autoconsent), MPL 2.0) et ne clique jamais sur « accepter ». Blocage des publicités : `filtri.txt`, extrait par `filtri.py` d'[EasyList, EasyPrivacy et EasyList Italy](https://easylist.to) (licences GPLv3 et CC BY-SA 3.0), renouvelé chaque semaine.

Jeu « Chi è? » : `gioco.js`, avec les questions toutes prêtes de chaque club dans `app/clubs/*/domande.json`. Données : [Wikidata](https://www.wikidata.org) (CC0), [football-data](https://github.com/schochastics/football-data) de David Schoch (ODC-BY 1.0) et [international_results](https://github.com/martj42/international_results) de Mart Jürisoo (CC0).

Widget : `Vetrina.java` choisit le match, `Quadro.java` dessine l'affiche, `Vignetta.java` les scènes du direct.

Icônes : aigle, serpent et diable dessinés pour l'app.

Projet personnel, sans lien avec les clubs ni avec les diffuseurs.
