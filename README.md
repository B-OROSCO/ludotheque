# La Ludothèque

Site statique de jeux de société : pour chaque jeu, une présentation, les règles, les variantes, le matériel et une version jouable dans le navigateur.

- `index.html` : accueil et fiches (navigation par `#quarto`, `#belote`, `#blocs`, `#pente`, `#crapette`, `#filon`, `#huit`, `#scopa`, `#pong`, `#trigon`, `#dixit`, `#pigeon`, `#treize`, `#sheep`, `#sudoku`, `#yams`, `#backgammon`)
- `games.css` : styles des versions jouables
- `accueil.js` : mise en page de l'accueil (jeu à la une, « Reprendre » = derniers jeux ouverts sur l'appareil, nouveautés, tous les jeux en vignettes triables, sans défilement horizontal). Les boîtes restent écrites dans `index.html` par catégorie, car `navigation.js` y lit le catalogue. En tête, le menu « Par envie » (seul, à deux, en soirée, à la télé, à distance, vite fait, au hasard). Pour un nouveau jeu, ajouter son id en tête de `NOUVEAUTES`, et dans `TELE` / `DISTANCE` s'il se joue à la télé ou à distance.
- `navigation.js` / `navigation.css` : bandeau (menus par catégorie, recherche, bandeau réductible). S'il manque de place, le bandeau passe tout seul en icônes, puis regroupe les catégories sous un bouton « Jeux » : les boutons ne rétrécissent jamais et ne peuvent plus se chevaucher ; un seul menu ouvert à la fois. L'icône du site (le dé), en haut à gauche, sert de bouton retour : en partie agrandie, retour à la fiche du jeu ; sur une fiche, retour à la page d'où l'on vient (Mes parties ou l'accueil, par l'historique du navigateur) ; sur l'accueil, elle remonte en haut de la page.
- `quarto.js` : « Les Seize », version originale inspirée de la mécanique de Quarto
- `belote.js` : belote à 4 contre 3 joueurs virtuels
- `tarot.js` : tarot à 3, 4 ou 5 (enchères, chien et écart, appel au roi à 5, poignées, petit au bout), places tenues par des humains sur le même écran ou par l’ordinateur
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
- `cliches.js` : « Clichés », jeu d'ambiance original avec ses propres photos (une question par joueur, votes meilleure / pire), 3 à 10 joueurs, sur un appareil ou chacun son téléphone ; à distance, les photos passent par le relais en morceaux de 15 Ko. Outils et règles communs dans `cliches-regles.js`
- `pente.js` : « Galets », version originale sur les règles de Pente (alignement de 5 ou capture de 5 paires)
- `transhumance.js` : « Transhumance », jeu original de troupeaux à diviser sur un pâturage de tuiles hexagonales, dans l'esprit de Battle Sheep (2 à 4 joueurs, contre l'ordinateur ou sur le même écran)
- `sudoku.js` : sudoku avec grilles générées à la demande (solution unique, niveaux facile, moyen, difficile, expert), notes, indices, partie gardée sur l'appareil
- `yams.js` : yams à 5 dés, seul (record), contre 1 à 3 ordinateurs ou à plusieurs sur le même écran
- `backgammon.js` : backgammon contre l'ordinateur (débutant ou malin) ou à deux sur le même écran, gammon et backgammon comptés
- `trombines.js` : « Trombines », jeu original de déduction dans l'esprit de Qui est-ce ? (24 visages dessinés par le code), contre l'ordinateur ou à deux sur le même écran
- `detective.js` : « Détective » (fiche Cluedo, `#cluedo`), jeu original d'enquête par hypothèses : 6 suspects, 6 objets, 9 pièces d'un manoir en plan 3 × 3 avec passages secrets ; 2 à 6 enquêteurs, chacun humain ou ordinateur (facile ou malin), écran caché entre humains ; carnet de notes (base, déductions complètes ou à la main). `window.__detective.sim(n, parties)` fait jouer les ordinateurs entre eux
- `navale.js` : bataille navale contre l'ordinateur (facile ou malin) ou à deux sur le même écran avec écran caché
- `poker.js` : poker Texas Hold'em ou poker fermé, jetons fictifs, contre 1 à 5 ordinateurs ou de 2 à 6 joueurs sur le même écran
- `tetes.js` : « Douze Têtes » (fiche Régicide, `#regicide`), jeu coopératif à 54 cartes contre les douze figures : seul (deux jokers de secours), avec des ordinateurs, à plusieurs sur le même écran (main cachée) ou à distance de 2 à 4 joueurs. Règles et ordinateur dans `tetes-regles.js` (partie déterministe à partir d'une graine)
- `piments.js` : « Piments », version originale sur la mécanique de 6 qui prend ! (cartes 1 à 104 avec des piments), contre 1 à 9 ordinateurs, à plusieurs sur le même écran (écran caché) ou à distance de 2 à 8 joueurs
- `demineur.js` : démineur (3 niveaux, premier coup sans mine, option « sans hasard » : grilles vérifiées par un résolveur, meilleurs temps sur l'appareil)
- `pousse.js` : « Pousse-pousse », version originale sur la mécanique d'Abalone (billes jade et ambre, 3 départs), contre l'ordinateur, à deux, à distance ou en différé
- `mahjong.js` : mahjong solitaire (144 tuiles dessinées en SVG, dispositions Tortue, Pyramide et Temple, donnes toujours faisables, indice, annuler, mélanger, meilleurs temps sur l'appareil)
- `bulles.js` : « Bulles », version originale du genre Bubble Shooter (canevas, niveaux ou sans fin, 4 à 6 couleurs, visée à la souris, au doigt ou au clavier)
- `estoc.js` : « Estoc », duel d'escrime original à deux au fleuret, à l'épée ou au sabre (touches valables et priorité propres à chaque arme). Chacun prépare en secret une phrase d'armes de 1 à 3 temps (marcher, rompre, garde, arrêt, attaque, fente, feinte, parade dans une ligne : sixte, quarte, octave, septime ; tierce, quarte, quinte au sabre), jouée temps par temps ; enchaînements tout prêts et enchaînements retenus (localStorage `ludo-estoc-mes`). Contre l'ordinateur (3 niveaux, équilibre calculé sur des phrases types), à deux sur le même écran ou à distance (phrases scellées par empreinte puis dévoilées)
- `pixelons.js` : « Pixelons » (fiche Space Invaders, `#invaders`), jeu de tir original à formation d'envahisseurs, abris qui s'effritent, soucoupe et vagues ; onglet « Atelier pixel » pour redessiner les trois envahisseurs (deux images chacun), la soucoupe et le canon, gardés dans le navigateur et partagés par un lien `#invaders/d=CODE`
- `mots.js` + `mots-fr.txt` : dictionnaire français des jeux de lettres (311 000 mots de 2 à 15 lettres sans accents, dont 18 000 marqués courants), chargé à la première partie ; `outils/mots-fr.py` le refabrique (mots : an-array-of-french-words, licence MIT ; fréquences : wordfreq, données CC BY-SA 4.0)
- `lettres.js` : « Lettres en vrac » (`#anagrammes`), jeu d'anagrammes original : grille de mots à remplir par niveaux, contre la montre, ou le mot le plus long sur neuf lettres
- `croisemots.js` : « Croisemots » (fiche Scrabble, `#scrabble`), jeu de lettres sur plateau original (cases bonus à sa façon) contre l'ordinateur (1 à 3, trois niveaux), à plusieurs sur un écran (chevalets cachés), à distance (2 à 4) et en différé
- `taupes.js` : « Les Taupes » (fiche Codenames, `#codenames`), jeu d'équipes à mots-indices original ; la partie tient dans un code, que les chefs ouvrent sur leur téléphone (`#codenames/c1234`) pour voir la carte secrète
- `archipels.js` : « Archipels », version originale sur la mécanique de Risk, 2 à 6 joueurs contre l'ordinateur, sur le même écran ou à distance. Cinq cartes au choix (tableau `MONDES` : Archipels, Le Monde, Royaumes d'Occident, La Galaxie, Terres de légende) ; une carte = régions avec la case centrale de chaque territoire sur une grille hexagonale + routes par-delà la mer (`[a,b,'w']` passe par le bord). Plusieurs regroupements par tour ; armées déplacées par touchers (`G.nb`, local, envoyé dans le coup `mv`/`fo`), voisins attaquables en rouge, grand panneau de dés sur la carte (`#ar-des`), choix 1-3 dés d'attaque (`n` dans le coup `at`, = armées minimales qui avancent), coup `stop` = « Finir la partie » (classement territoires puis armées). `data-fige` sur `#ar-app` : en mode partie, la taille est calculée une fois par partie et par taille d'écran

- `avenir.js` : « L’Avenir en commun, mesure par mesure » (`#avenir`), quiz et avis sur les 1 056 propositions relevées dans le programme 2027 de La France insoumise : compléter le mot manquant, lire le dossier sourcé, noter son adhésion de 0 à 4 ; score de compatibilité = moyenne pondérée. Avis gardés seulement dans le navigateur (localStorage `ludo-avenir`), jamais envoyés ni ajoutés au profil. Propositions dans `avenir-propositions.js` (texte simple, une par ligne), dossiers et sources dans `avenir-dossiers.js` ; ces deux fichiers ne sont chargés qu’à l’ouverture de la fiche

- `reseau.js` : parties à distance (créer une partie, partager le code ou le lien, rejoindre) ; utilisé par Les Seize, Galets, Piments, Pousse-pousse, Archipels et Estoc
- `api/salle.php` : relais des parties en ligne sur l'hébergement (PHP, sans base de données : une salle = un fichier dans `api/salles/`, effacé 24 h après la dernière activité)
- `serveur-local.py` / `serveur-local.bat` : mode réseau local (voir plus bas)
- `profil.js` : profil joueur (`#profil`, « Mon profil » dans le bandeau) : pseudo et statistiques par jeu gardées dans le navigateur (localStorage `ludo-profils`)
- `comptes.js` : comptes de joueurs, page « Mes parties » (`#parties`) et parties en différé ; utilisé par Les Seize, les échecs, Pousse-pousse et Croisemots
- `api/comptes.php` : comptes et parties en différé côté serveur (PHP, sans base de données : fichiers JSON dans `api/donnees/`)
- `tournoi.js` : tournoi d'une soirée (`#tournoi`), plusieurs parties et plusieurs jeux, classement gardé sur l'appareil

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

## À la télé, avec les téléphones (Les Taupes)

- `tv.html` : écran pour la télé (Android TV, Google TV, ou un ordinateur branché sur la télé). Il se pilote aux flèches de la télécommande. « Nouvelle partie » crée une salle et affiche un QR code ; « Afficher une partie en cours » ouvre une partie déjà lancée avec son code de 4 lettres (`tv.html#ABCD` marche aussi).
- `manette.html` : page des téléphones. Seuls les deux chefs en ont besoin : ils y voient la carte secrète et donnent leur indice. Les agents choisissent les mots sur la télé, à la télécommande (OK deux fois pour retourner une carte) ; un agent peut aussi, s'il le veut, jouer sur son téléphone. Une partie peut aussi se créer depuis un téléphone, avec ou sans télé.
- `salon.js` : liaison avec le relais (`api/salle.php` ou `serveur-local.py`, salles jusqu'à 16 places), QR code sans bibliothèque, navigation à la télécommande, écran maintenu allumé.
  Réseau local : chaque téléphone ouvre une liaison directe WebRTC avec la télé (place 0) sur le Wi-Fi ; le relais ne sert plus qu'à la mise en relation (`signal`) et à garder une copie de la partie. Les téléphones reliés n'interrogent plus le serveur : la télé leur transmet tous les coups et recopie les leurs sur le relais. Si internet tombe, la télé numérote elle-même les coups (« Internet coupé : la partie continue sur le Wi-Fi. ») et les recopie au retour (`rattacher`). Un téléphone sans liaison directe passe par le relais comme avant ; s'il a vu entre-temps des coups que la télé a dû placer après les siens, il recharge la partie tout seul. Il faut internet (ou `serveur-local.py`) pour créer ou rejoindre une partie ; ensuite, une coupure ne gêne plus les appareils reliés.
- `taupes-regles.js` : mots, tirage et règles des Taupes, partagés par `taupes.js`, la télé et les téléphones. L'état de la partie se déduit du journal des coups : chaque appareil le rejoue et arrive au même résultat.

## À la télé, avec les téléphones (Croisemots)

- `tv-croisemots.html` : la télé affiche le plateau en grand (colonnes A à O, lignes 1 à 15), les scores, le dernier mot posé avec ses points, le sac et le journal. Avant la partie, elle montre le QR code et la table, et règle à la télécommande 0 à 3 adversaires ordinateur (débutant, moyen, fort). C'est la télé qui fait jouer l'ordinateur ; si elle ne répond plus, le premier joueur prend le relais. Aussi ouvrable depuis `tv.html` (« Jouer à Croisemots »).
- `manette-croisemots.html` : le chevalet de chaque joueur, secret. On touche la case de départ (deux fois pour écrire vers le bas) puis on écrit le mot au clavier, lettres déjà posées comprises ; un joker remplace automatiquement une lettre qu'on n'a pas. On peut aussi toucher une lettre puis une case. Le mot est vérifié dans le dictionnaire sur le téléphone avant l'envoi. 2 à 4 joueurs (humains + ordinateur) ; les autres peuvent « regarder sans jouer ».
- `croisemots-regles.js` : matériel, calcul des points, ordinateur et règles de la partie au salon, partagés avec `croisemots.js`. Chaque coup porte son numéro (`n`) : un coup en retard ou en double est ignoré partout.

## À la télé, avec les téléphones (Piments)

- `tv-piments.html` : la télé montre les quatre rangées, les cartes posées (face cachée, coche verte quand un joueur a choisi), puis les révèle et les range une à une avant de donner les piments ramassés. Dans le salon, à la télécommande : nombre d'ordinateurs et leur niveau, une seule manche ou jusqu'à 66 piments, cartes 1 à joueurs × 10 + 4, et « Un joueur sur la télé » pour quelqu'un sans téléphone (sa main s'affiche sur la télé, OK deux fois pour poser). En cours de partie, « Un joueur est parti » donne sa place à l'ordinateur.
- `manette-piments.html` : chaque joueur y voit sa main (toucher une carte puis « Poser »), les rangées en petit, et choisit la rangée à ramasser quand sa carte est trop faible. Une partie peut se créer depuis un téléphone ; sans télé, elle se joue entièrement sur les téléphones.
- `piments-regles.js` : règles du salon (journal des coups rejoué par chaque appareil ; donnes et coups de l'ordinateur tirés d'une graine commune). Jeu `pimentstv` dans le relais, pour ne pas le confondre avec le mode « à distance » de `piments.js`.
- `tv.html` propose les jeux à la télé ; un code de 4 lettres tapé sur la mauvaise page (télé ou téléphone) renvoie vers celle du bon jeu.

## À la télé, avec les téléphones (Estoc)

- `estoc-tv.html` : Estoc sur la télé, piloté aux flèches de la télécommande. Trois façons de jouer : contre l'ordinateur, à deux en se passant la télécommande (l'autre détourne les yeux), ou à deux avec les téléphones (QR code, chaque tireur prépare sa phrase en secret, la télé montre le duel). Accessible depuis `tv.html` (« Jouer à Estoc ») et la fiche Estoc.
- `estoc-manette.html` : page des téléphones des tireurs (choix du côté Rouge ou Vert, réglages, phrase d'armes). Sans télé, le duel se joue aussi entre deux téléphones.
- `empilo-tv.html` : Empilo (blocs qui tombent) en duel à la télé. La télé crée le duel (QR code), chaque joueur joue son puits sur son téléphone, la télé montre les deux puits côte à côte en direct (score, lignes, niveau, pièces suivantes, réserve, lignes grises en attente) et le vainqueur de chaque manche. Accessible depuis `tv.html` et la fiche Empilo.
- `empilo-manette.html` : page des téléphones des joueurs (puits gauche ou droit, niveau de départ, puis le jeu : boutons ou gestes sur le puits). Chaque téléphone fait tourner son puits ; sans télé, chacun voit le puits de l'autre en petit.
- `empilo-regles.js` : moteur d'Empilo en duel, dessin des puits et état du salon déduit du journal. Mêmes pièces pour les deux joueurs (graine tirée au lancement). Lignes envoyées : 2 → 1, 3 → 2, 4 → 4 (+4 si le puits est vidé) ; elles annulent d'abord les lignes reçues en attente, sinon celles-ci montent à la pose suivante. Chaque pièce posée part dans le journal (puits complet, 200 caractères) ; la pièce qui tombe passe en direct par `lien.eclair()` (salon.js), sur la liaison WebRTC seulement, sans rien écrire sur le relais.
- `petarade-tv.html` : Pétarade (arène à pétards, genre Bomberman) à la télé, de 2 à 4 personnages. La télé qui crée la partie fait tourner l'arène en temps réel ; chaque joueur choisit sa couleur et dirige son personnage avec son téléphone. Un joueur peut prendre la télécommande (flèches + bouton central), l'ordinateur complète les couleurs libres (0 à 3, tranquilles ou malins), manches gagnantes 1, 3 ou 5.
- `petarade-manette.html` : manette des téléphones (croix à gauche, bouton Pétard à droite ; à la verticale, croix en haut). Les commandes partent par la liaison directe WebRTC (`lien.eclair`) ; sans elle, par le relais, plus lentement (au plus ~3 envois par seconde, à cause de la limite de 3 000 coups par salle).
- `petarade-regles.js` : moteur d'une manche (repris de `petarade.js`, mode bataille, avec les ordinateurs), dessin, et état du salon déduit du journal (couleurs, réglages, lancer, résultat `fin` envoyé par la télé).
- `estoc-regles.js` : règles, ordinateur, dessin de la piste et préparation de la phrase, partagés par `estoc.js`, la télé et les téléphones. Les phrases partent scellées (empreinte) puis se dévoilent quand les deux tireurs sont prêts ; l'état se déduit du journal des coups du relais.

## À la télé, avec les téléphones (Clichés)

`cliches-tv.html` affiche la question et les photos en grand ; `cliches-manette.html` sert à chaque joueur à choisir ses photos et sa question, répondre et voter. Salle de jeu « cliches » (salon.js), état = rejeu du journal (`ClichesRegles.appliquer`). Une photo n'est envoyée qu'au moment où elle est jouée, en coups `ph` de 15 Ko ; les photos restantes sont gardées dans IndexedDB (`ludo-cliches`) pour un rechargement.

## À la télé, avec les téléphones (Doublons)

Version jouable de Just One (fiche `#justone`), seulement à la télé : `doublons-tv.html` montre la pile, le devin et les indices restants (jamais le mot mystère avant la fin de la manche) ; `doublons-manette.html` montre le mot aux autres joueurs, prend leurs indices d'un mot, sert à annuler les doublons à la main, et au devin à taper sa réponse. `doublons-regles.js` : liste de mots (`MOTS`), moteur et état du salon (salle « doublons », coups `in`, `chg`, `man`, `vu`, `dv`, `ps`, `acc`, `suite`). Doublons exacts repérés automatiquement (casse, accents, pluriel en s/x) ; 3 à 10 joueurs, deux indices chacun à 3 joueurs ; 13 ou 8 mots.

## Parties en différé (comptes de joueurs)

Chaque joueur crée un compte (nom + mot de passe, sans e-mail) depuis **Mes parties** dans le bandeau. On lance ensuite une partie contre un joueur inscrit (par son nom) ou une partie **ouverte** (lien à envoyer, ou visible par tous dans « Parties ouvertes »). Chacun joue son coup quand il veut : la partie est gardée sur le serveur, la page « Mes parties » montre à qui c'est le tour, et une pastille rouge sur le bouton du bandeau compte les parties où c'est à vous. Dans le jeu, le mode s'appelle **« En différé, avec mon compte »** ; une partie s'ouvre aussi par son lien `#quarto/d<id>` ou `#echecs/d<id>`.

- Le **premier compte créé** est administrateur : il voit la liste des joueurs et peut donner un mot de passe provisoire (mot de passe oublié), renommer, nommer d'autres administrateurs ou supprimer un compte. Créez votre compte juste après la mise en ligne.
- Données dans `api/donnees/` (créé automatiquement, fermé à la lecture directe par `.htaccess`, jamais écrasé par le déploiement). Mots de passe hachés (`password_hash`), connexions par jeton.
- Le serveur ne connaît pas les règles : il vérifie que c'est bien le tour du joueur et que son appareil a vu tous les coups ; chaque appareil rejoue la partie.
- Ajouter un jeu : l'ajouter à `JEUX` dans `api/comptes.php` et `comptes.js`, une option `value="diff"` dans son sélecteur de mode, puis `Comptes.differe(select, div, {vue, opts, charger, coup, maj})` et `envoyer(coup, {tour, fin})` après chaque coup joué sur l'appareil.

## Profil joueur et statistiques

La page « Mon profil » (`#profil`) compte, pour chaque jeu, les parties jouées, les victoires, les défaites, le meilleur score et la date de la dernière partie. Tout reste sur l'appareil (localStorage `ludo-profils`), sans compte. Plusieurs profils peuvent cohabiter (un par membre de la famille) ; le profil actif reçoit les parties. Bouton pour remettre à zéro un jeu ou tout le profil.

- Chaque jeu signale sa fin de partie avec `Profil.fin(jeu, res, {score, mieux, u, niv, cle})` : `res` = `'g'` victoire, `'p'` défaite, `'n'` nulle, `null` partie sans résultat personnel (à plusieurs sur le même écran, solo à score). `mieux: 'bas'` pour un temps ou un nombre d'essais, `u: 's'` pour une durée, `niv` garde un record par niveau, `cle` évite de recompter une partie en différé rouverte.
- Raccourci `Profil.duel(jeu, noms, gagnant)` pour les jeux qui appellent « Vous » le joueur de l'appareil.
- Nouveau jeu : appeler `Profil.fin` une seule fois à la fin de la partie (pas à chaque affichage).
## Tournoi de la soirée

Page `#tournoi` (bouton « Tournoi » du bandeau) : on nomme les joueurs, on coche les jeux et le nombre de parties de chacun (on peut ajouter un jeu « sur la table », hors du site), on choisit le barème (victoire 3 / égalité 1, ou 1 point par adversaire battu). Pour un jeu à deux, les joueurs tournent : chacun affronte les autres à tour de rôle. Pour un jeu en solo, tout le monde joue chacun son tour et l'on compare les scores.

Pendant une partie, un bouton en bas de l'écran donne le résultat à enregistrer. La fin de partie est repérée toute seule : par le message de fin du jeu (« Bob gagne. », « Partie nulle »…) ou, plus précisément, par `Tournoi.signaler(jeu, {places, gagnant, texte})` appelé par le jeu (Les Seize, Cascade, Yams, échecs, awalé pour l'instant). Le résultat est toujours présenté pour confirmation. Tout est gardé dans `localStorage` (`ludo-tournois`), sans serveur.

Brancher un jeu : à la fin d'une partie, une seule fois,
`window.Tournoi && Tournoi.signaler('<id de la fiche>', {places: [{nom:'Vous', score:12}, {nom:'Ordinateur', score:9, ia:true}], gagnant: 0})`
(`gagnant` = indice de la place, `-1` pour une partie nulle ; sans `gagnant`, les scores décident, `scoreBas:true` si le plus petit gagne). Les places humaines vont, dans l'ordre, aux joueurs de la partie du tournoi.

## Application (PWA)

Le site s'installe comme une application (Android, iPhone, ordinateur) : `manifest.json`, icônes dans `icones/`, `app.js` (enregistrement et invitation à installer) et `sw.js` (hors ligne). Le service worker va d'abord au réseau puis garde une copie de chaque fichier pour jouer hors ligne ; il ne touche jamais à `api/` ni aux `.php` (jeu à distance). Pour forcer le renouvellement complet du cache, changer `VERSION` dans `sw.js`. Un nouveau jeu `.js` est mis en cache automatiquement à la première visite ; l'ajouter aussi à la liste `BASE` de `sw.js` pour qu'il soit disponible hors ligne dès l'installation.
