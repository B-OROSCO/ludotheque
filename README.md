# La Ludothèque

Site statique de jeux de société : pour chaque jeu, une présentation, les règles, les variantes, le matériel et une version jouable dans le navigateur.

- `index.html` : accueil et fiches (navigation par `#quarto`, `#belote`, `#blocs`, `#pente`, `#crapette`, `#filon`, `#huit`, `#scopa`, `#pong`, `#trigon`, `#dixit`, `#pigeon`, `#treize`, `#sheep`, `#sudoku`, `#yams`, `#backgammon`)
- `games.css` : styles des versions jouables
- `accueil.js` : mise en page de l'accueil (jeu à la une, « Reprendre » = derniers jeux ouverts sur l'appareil, nouveautés, tous les jeux en vignettes triables, sans défilement horizontal). Les boîtes restent écrites dans `index.html` par catégorie, car `navigation.js` y lit le catalogue. Pour un nouveau jeu, ajouter son id en tête de `NOUVEAUTES`.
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
- `sudoku.js` : sudoku avec grilles générées à la demande (solution unique, niveaux facile, moyen, difficile, expert), notes, indices, partie gardée sur l'appareil
- `yams.js` : yams à 5 dés, seul (record), contre 1 à 3 ordinateurs ou à plusieurs sur le même écran
- `backgammon.js` : backgammon contre l'ordinateur (débutant ou malin) ou à deux sur le même écran, gammon et backgammon comptés
- `trombines.js` : « Trombines », jeu original de déduction dans l'esprit de Qui est-ce ? (24 visages dessinés par le code), contre l'ordinateur ou à deux sur le même écran
- `navale.js` : bataille navale contre l'ordinateur (facile ou malin) ou à deux sur le même écran avec écran caché
- `poker.js` : poker Texas Hold'em ou poker fermé, jetons fictifs, contre 1 à 5 ordinateurs ou de 2 à 6 joueurs sur le même écran

- `reseau.js` : parties à distance (créer une partie, partager le code ou le lien, rejoindre) ; utilisé par Les Seize et Galets
- `api/salle.php` : relais des parties en ligne sur l'hébergement (PHP, sans base de données : une salle = un fichier dans `api/salles/`, effacé 24 h après la dernière activité)
- `serveur-local.py` / `serveur-local.bat` : mode réseau local (voir plus bas)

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

## Jouer à distance

Dans Les Seize et Galets, choisir **« À distance, chacun son appareil »**, puis **Créer une partie** : un code de 4 lettres et un lien s'affichent. L'adversaire ouvre le lien (ou tape le code) sur son téléphone ou son ordinateur. Recharger la page remet la partie en l'état.

Liaison directe : dès que les deux appareils sont là, ils tentent une liaison pair-à-pair (WebRTC) et s'envoient les coups directement, sans passer par le serveur (pastille « Liaison directe »). Le serveur ne sert alors qu'à la mise en relation. Si la liaison ne s'ouvre pas (certains réseaux la bloquent) ou se coupe, les coups passent par le serveur (« Via le serveur »), sans rien perdre : chaque appareil garde le journal de la partie et les journaux se complètent. Sur le site publié, la mise en relation utilise le serveur STUN public de Google pour traverser les box ; en réseau local, aucun serveur extérieur n'est contacté.

Sur le site publié, les coups passent par `api/salle.php` (PHP, déjà fourni par l'hébergement LWS). Le dossier `api/salles/` est créé automatiquement et fermé à la lecture directe.

### Mode réseau local (sans internet)

Sur un ordinateur du Wi-Fi qui a Python 3 :

```
python3 serveur-local.py
```

(sous Windows : double-clic sur `serveur-local.bat`). Le programme affiche une adresse du type `http://192.168.1.20:8000` : l'ouvrir sur les autres appareils du même Wi-Fi, puis créer et rejoindre la partie comme en ligne. Aucune donnée ne sort du réseau local. Si le pare-feu demande l'autorisation, l'accepter pour les réseaux privés.

## Application (PWA)

Le site s'installe comme une application (Android, iPhone, ordinateur) : `manifest.json`, icônes dans `icones/`, `app.js` (enregistrement et invitation à installer) et `sw.js` (hors ligne). Le service worker va d'abord au réseau puis garde une copie de chaque fichier pour jouer hors ligne ; il ne touche jamais à `api/` ni aux `.php` (jeu à distance). Pour forcer le renouvellement complet du cache, changer `VERSION` dans `sw.js`. Un nouveau jeu `.js` est mis en cache automatiquement à la première visite ; l'ajouter aussi à la liste `BASE` de `sw.js` pour qu'il soit disponible hors ligne dès l'installation.
