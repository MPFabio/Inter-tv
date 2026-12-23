# La Stagione

Un jeu de foot en pixel art pour Tutto Inter, Tutto Lazio et Tutto Milan, mis de côté sur cette branche. Il n'est pas dans l'app.

Pour y jouer : `python3 -m http.server 8766` à la racine du dépôt, puis ouvrir `http://localhost:8766/gioco/`.

## Le jeu

- Un match continu : toucher un coéquipier pour passer, le terrain pour courir.
- Les duels : la posture de l'adversaire annonce son geste, il peut bluffer. Chaque geste en bat un autre.
- Les tirs : garder le doigt sur la cage, le cercle se resserre, le gardien suit la visée.
- Les arrêts : toucher l'endroit où plonger.
- Une saison de 19 matchs, une carte à choisir après chaque victoire, des joueurs qui montent de niveau.

## Les fichiers

- `stagione.js` : la saison, les cartes, les écrans.
- `partita.js` : le match, les duels, les tirs.
- `campo.js` : le terrain vu d'en haut. `cine.js` : les scènes animées. `festa.js` : l'animation de but.
- `pixel.js` : le rendu en pixels. `sprites.js` : la planche. `volti.js` : la tête de chaque joueur.
- `pagina.html` : la page sans les polices ni les données ; `index.html` : la page complète.
- `attrezzi/` : la fabrique des sprites (`python3 atlante.py`, avec numpy, scipy et Pillow) et un essai automatique (`prova.py`).

La difficulté de la fin de saison reste à régler.

Polices : Silkscreen et VT323, licence SIL OFL 1.1.
