# Guide TV de l'Inter

Quatre fois par jour, le robot lit des grilles TV publiques (`feeds.json`), y cherche les prochains matchs de l'Inter (`matchs.json`) et écrit :

- `guide.json` : les chaînes par match et par pays, que l'application lira ;
- `RESUME.md` : la même chose en version lisible, avec l'état de chaque grille.

Lancer à la main : onglet **Actions**, **Guide TV**, **Run workflow**. Essai local : `python guide.py`.
