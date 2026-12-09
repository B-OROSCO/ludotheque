# La Ludothèque

Site statique de jeux de société : pour chaque jeu, une présentation, les règles, les variantes, le matériel et une version jouable dans le navigateur.

- `index.html` : accueil et fiches (navigation par `#quarto`, `#belote`, `#blocs`, `#pente`, `#crapette`, `#filon`, `#huit`, `#scopa`, `#pong`, `#trigon`, `#dixit`, `#pigeon`, `#treize`, `#sheep`)
- `games.css` : styles des versions jouables
- `quarto.js` : « Les Seize », version originale inspirée de la mécanique de Quarto
- `belote.js` : belote à 4 contre 3 joueurs virtuels
- `blocs.js` : « Empilo », jeu original de blocs qui tombent
- `crapette.js` : crapette rapide (52 cartes) contre l'ordinateur, en temps réel
- `filon.js` : « Filon », jeu original de plateformes et de creusage dans l'esprit de Lode Runner (5 niveaux originaux)
- `huit.js` : 8 américain contre 1 à 3 joueurs virtuels
- `scopa.js` : scopa contre l'ordinateur (40 cartes italiennes)
- `rebond.js` : « Rebond », jeu original de raquettes dans l'esprit de Pong
- `trigon.js` : « Triangula », jeu original de pièces triangulaires dans l'esprit de Blokus Trigon
- `reveries.js` : « Rêveries », jeu original de cartes illustrées dans l'esprit de Dixit (60 illustrations générées par le code)
- `bobard.js` : « Vrai ou Bobard », jeu original de bluff dans l'esprit de Pigeon Pigeon
- `memeidee.js` : « Même idée », jeu coopératif original dans l'esprit de 13 mots
- `pente.js` : « Galets », version originale sur les règles de Pente (alignement de 5 ou capture de 5 paires)
- `transhumance.js` : « Transhumance », jeu original de troupeaux à diviser sur un pâturage de tuiles hexagonales, dans l'esprit de Battle Sheep (2 à 4 joueurs, contre l'ordinateur ou sur le même écran)

Aucun outil de compilation : ouvrir `index.html` dans un navigateur suffit.

## Déploiement sur LWS

Chaque push sur `main` envoie le site par FTP sur l'hébergement LWS (workflow `.github/workflows/deploy-lws.yml`).
Les identifiants ne sont jamais dans le dépôt : ils se règlent dans **Settings > Secrets and variables > Actions**.

Secrets (obligatoires) :
- `FTP_SERVER` : serveur FTP indiqué dans le panel LWS (ex. `ftp.mondomaine.fr`)
- `FTP_USERNAME` : identifiant FTP
- `FTP_PASSWORD` : mot de passe FTP

Réglages facultatifs (en secret ou en variable) :
- `FTP_DIR` : dossier de destination, `./htdocs/` par défaut (terminer par `/`)
- `FTP_PROTOCOL` : `ftps` par défaut, mettre `ftp` si la connexion chiffrée est refusée

Pour relancer un déploiement à la main : onglet **Actions > Déploiement sur LWS > Run workflow**.
