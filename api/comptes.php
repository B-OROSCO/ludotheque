<?php
/* La Ludothèque : comptes de joueurs et parties en différé (sans base de données).
   Chaque joueur joue son coup quand il veut ; la partie est gardée sur le serveur.
   Données dans api/donnees/ (fermé à la lecture directe) :
     comptes/<id>.json  un joueur (nom, mot de passe haché, jetons de connexion, liste de ses parties)
     parties/<id>.json  une partie (jeu, options, joueurs, tour, coups, résultat)
     noms.json          nom normalisé -> id du compte
   Toutes les écritures passent sous un même verrou : simple et sûr pour un petit site.
   Le serveur ne connaît pas les règles des jeux : il vérifie seulement que c'est bien le tour
   du joueur et que son appareil a vu tous les coups précédents. */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const JEUX = ['quarto', 'echecs', 'abalone', 'scrabble'];
const MAX_COUPS = 2000;
const MAX_DONNEE = 4096;
const MAX_JETONS = 8;
const DUREE_JETON = 180 * 86400;   // une connexion reste valable 6 mois sans visite
const MAX_PARTIES_EN_COURS = 60;
const GARDER_FINIES = 40;          // parties terminées gardées dans la liste d'un joueur

$D = __DIR__ . '/donnees';
foreach (['', '/comptes', '/parties'] as $s) if (!is_dir($D . $s)) @mkdir($D . $s, 0755, true);
if (!is_file($D . '/.htaccess')) {
  @file_put_contents($D . '/.htaccess', "Require all denied\nDeny from all\n");
  @file_put_contents($D . '/index.html', '');
}

/* ---------- outils ---------- */
function fin($obj, $code = 200) { http_response_code($code); echo json_encode($obj, JSON_UNESCAPED_UNICODE); exit; }
function erreur($msg, $code = 400) { fin(['erreur' => $msg], $code); }
function lire($p) { if (!is_file($p)) return null; $j = json_decode(file_get_contents($p), true); return is_array($j) ? $j : null; }
function ecrire($p, $v) {
  $t = $p . '.' . bin2hex(random_bytes(4)) . '.tmp';
  if (file_put_contents($t, json_encode($v, JSON_UNESCAPED_UNICODE)) === false) erreur('Serveur indisponible (écriture).', 500);
  rename($t, $p);
}
function id_ok($id) { return is_string($id) && preg_match('/^[a-z0-9]{10}$/', $id); }
function nouvel_id($dossier) {
  $a = 'abcdefghijkmnpqrstuvwxyz23456789';
  for ($t = 0; $t < 30; $t++) {
    $id = ''; for ($i = 0; $i < 10; $i++) $id .= $a[random_int(0, strlen($a) - 1)];
    if (!is_file($dossier . '/' . $id . '.json')) return $id;
  }
  erreur('Serveur occupé, réessayez.', 500);
}
function p_compte($id) { global $D; return $D . '/comptes/' . $id . '.json'; }
function p_partie($id) { global $D; return $D . '/parties/' . $id . '.json'; }

$verrou = null;
function verrouiller($ecrire) {
  global $D, $verrou;
  $verrou = fopen($D . '/verrou', 'c');
  if (!$verrou) erreur('Serveur indisponible.', 500);
  flock($verrou, $ecrire ? LOCK_EX : LOCK_SH);
}

/* nom affiché (2 à 20 caractères) et sa forme normalisée (sans accents ni majuscules) pour l'unicité */
function nom_propre($n) {
  $n = preg_replace('/\s+/u', ' ', trim((string)$n));
  $n = preg_replace('/[^\p{L}\p{N} \'’._-]/u', '', $n);
  return mb_substr($n, 0, 20);
}
function nom_cle($n) {
  $n = mb_strtolower(nom_propre($n));
  $n = strtr($n, ['à'=>'a','â'=>'a','ä'=>'a','á'=>'a','ã'=>'a','å'=>'a','ç'=>'c','é'=>'e','è'=>'e','ê'=>'e','ë'=>'e',
    'î'=>'i','ï'=>'i','í'=>'i','ì'=>'i','ô'=>'o','ö'=>'o','ó'=>'o','ò'=>'o','õ'=>'o','ù'=>'u','û'=>'u','ü'=>'u','ú'=>'u',
    'ÿ'=>'y','ñ'=>'n','œ'=>'oe','æ'=>'ae','’'=>"'"]);
  return preg_replace('/[ ._-]+/', '', $n);
}
function noms() { global $D; return lire($D . '/noms.json') ?: []; }

/* ---------- connexion ---------- */
function jeton_recu() {
  $h = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
  if (preg_match('/^Bearer\s+(\S+)$/', $h, $m)) return $m[1];
  return (string)($_SERVER['HTTP_X_JETON'] ?? '');
}
/* renvoie le compte connecté (ou s'arrête), et met à jour la date de visite de temps en temps */
function moi($obligatoire = true) {
  $j = jeton_recu();
  if (!preg_match('/^([a-z0-9]{10})\.([a-f0-9]{48})$/', $j, $m)) { if ($obligatoire) erreur('Connectez-vous pour continuer.', 401); return null; }
  $c = lire(p_compte($m[1]));
  $h = hash('sha256', $m[2]);
  if (!$c || !isset($c['jetons'][$h]) || $c['jetons'][$h] < time() - DUREE_JETON) {
    if ($obligatoire) erreur('Votre connexion a expiré : reconnectez-vous.', 401);
    return null;
  }
  $c['_jeton'] = $h;
  return $c;
}
function toucher(&$c) { // à appeler sous verrou d'écriture
  $c['jetons'][$c['_jeton']] = time(); $c['vu'] = time();
  $copie = $c; unset($copie['_jeton']);
  ecrire(p_compte($c['id']), $copie);
}
function nouveau_jeton(&$c) {
  $s = bin2hex(random_bytes(24));
  $c['jetons'] = $c['jetons'] ?? [];
  foreach ($c['jetons'] as $h => $t) if ($t < time() - DUREE_JETON) unset($c['jetons'][$h]);
  arsort($c['jetons']);
  $c['jetons'] = array_slice($c['jetons'], 0, MAX_JETONS - 1, true);
  $c['jetons'][hash('sha256', $s)] = time();
  return $c['id'] . '.' . $s;
}
function profil($c) { return ['id' => $c['id'], 'nom' => $c['nom'], 'admin' => !empty($c['admin'])]; }

/* ---------- parties ---------- */
function resume($p, $moi = null) {
  $r = ['id' => $p['id'], 'jeu' => $p['jeu'], 'opts' => $p['opts'], 'premier' => $p['premier'],
    'joueurs' => array_map(function ($j) { return $j ? ['id' => $j['id'], 'nom' => $j['nom']] : null; }, $p['joueurs']),
    'etat' => $p['etat'], 'tour' => $p['tour'], 'n' => count($p['coups']), 'resultat' => $p['resultat'],
    'cree' => $p['cree'], 'maj' => $p['maj']];
  if ($moi) foreach ($p['joueurs'] as $i => $j) if ($j && $j['id'] === $moi) $r['place'] = $i;
  return $r;
}
function place_dans($p, $id) { foreach ($p['joueurs'] as $i => $j) if ($j && $j['id'] === $id) return $i; return -1; }
function lier($idCompte, $idPartie) {
  $c = lire(p_compte($idCompte)); if (!$c) return;
  if (!in_array($idPartie, $c['parties'] ?? [], true)) { $c['parties'][] = $idPartie; ecrire(p_compte($idCompte), $c); }
}
function terminer(&$p, $gagnant, $texte) {
  $p['etat'] = 'finie'; $p['tour'] = -1;
  $p['resultat'] = ['gagnant' => $gagnant, 'texte' => mb_substr((string)$texte, 0, 120)];
}
/* garde les parties en cours et les GARDER_FINIES dernières terminées ; les autres sont effacées
   quand plus aucun joueur ne les garde */
function ranger(&$c) {
  $gardees = []; $finies = [];
  foreach ($c['parties'] ?? [] as $id) {
    $p = lire(p_partie($id)); if (!$p) continue;
    if ($p['etat'] === 'finie') $finies[$id] = $p['maj']; else $gardees[] = $id;
  }
  arsort($finies);
  $c['parties'] = array_merge($gardees, array_keys(array_slice($finies, 0, GARDER_FINIES, true)));
  foreach (array_slice(array_keys($finies), GARDER_FINIES) as $id) {
    $p = lire(p_partie($id)); if (!$p) continue;
    $p['oubliee'] = array_values(array_unique(array_merge($p['oubliee'] ?? [], [$c['id']])));
    $tous = array_filter($p['joueurs']);
    if (count($p['oubliee']) >= count($tous)) @unlink(p_partie($id)); else ecrire(p_partie($id), $p);
  }
}

/* ---------- requête ---------- */
$action = $_GET['action'] ?? '';
$corps = [];
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
  $brut = file_get_contents('php://input');
  if (strlen($brut) > 20000) erreur('Requête trop longue.');
  $corps = json_decode($brut, true);
  if (!is_array($corps)) erreur('Requête illisible.');
} elseif ($action !== 'ping' && !in_array($action, ['moi', 'parties', 'partie', 'joueurs', 'admin_joueurs'], true)) {
  erreur('Action inconnue.');
}

switch ($action) {
  case 'ping':
    fin(['ok' => true]);

  case 'inscription':
    $nom = nom_propre($corps['nom'] ?? ''); $cle = nom_cle($nom);
    $mdp = (string)($corps['mdp'] ?? '');
    if (mb_strlen($nom) < 2 || strlen($cle) < 2) erreur('Choisissez un nom d’au moins 2 lettres.');
    if (strlen($mdp) < 6) erreur('Le mot de passe doit faire au moins 6 caractères.');
    if (strlen($mdp) > 200) erreur('Mot de passe trop long.');
    verrouiller(true);
    /* au plus 5 inscriptions par heure depuis une même adresse */
    $ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . 'ludo');
    $lim = lire($D . '/inscriptions.json') ?: [];
    foreach ($lim as $k => $ts) { $lim[$k] = array_values(array_filter($ts, function ($t) { return $t > time() - 3600; })); if (!$lim[$k]) unset($lim[$k]); }
    if (count($lim[$ip] ?? []) >= 5) erreur('Trop d’inscriptions depuis cette connexion : réessayez dans une heure.', 429);
    $N = noms();
    if (isset($N[$cle])) erreur('Ce nom est déjà pris : choisissez-en un autre.', 409);
    $id = nouvel_id($D . '/comptes');
    $c = ['id' => $id, 'nom' => $nom, 'mdp' => password_hash($mdp, PASSWORD_DEFAULT), 'cree' => time(), 'vu' => time(),
      'admin' => count($N) === 0, // le tout premier compte administre le site
      'parties' => [], 'jetons' => []];
    $jeton = nouveau_jeton($c);
    ecrire(p_compte($id), $c);
    $N[$cle] = $id; ecrire($D . '/noms.json', $N);
    $lim[$ip][] = time(); ecrire($D . '/inscriptions.json', $lim);
    fin(['jeton' => $jeton, 'moi' => profil($c)]);

  case 'connexion':
    verrouiller(true);
    $id = noms()[nom_cle($corps['nom'] ?? '')] ?? null;
    $c = $id ? lire(p_compte($id)) : null;
    if (!$c) { usleep(300000); erreur('Nom ou mot de passe incorrect.', 403); }
    if (($c['bloque'] ?? 0) > time()) erreur('Trop d’essais : patientez une minute.', 429);
    if (!password_verify((string)($corps['mdp'] ?? ''), $c['mdp'])) {
      $c['essais'] = ($c['essais'] ?? 0) + 1;
      if ($c['essais'] >= 5) { $c['essais'] = 0; $c['bloque'] = time() + 60; }
      ecrire(p_compte($id), $c);
      usleep(300000);
      erreur('Nom ou mot de passe incorrect.', 403);
    }
    $c['essais'] = 0; unset($c['bloque']);
    if (password_needs_rehash($c['mdp'], PASSWORD_DEFAULT)) $c['mdp'] = password_hash((string)$corps['mdp'], PASSWORD_DEFAULT);
    $jeton = nouveau_jeton($c); $c['vu'] = time();
    ecrire(p_compte($id), $c);
    fin(['jeton' => $jeton, 'moi' => profil($c)]);

  case 'deconnexion':
    verrouiller(true);
    $c = moi(false);
    if ($c) { unset($c['jetons'][$c['_jeton']]); unset($c['_jeton']); ecrire(p_compte($c['id']), $c); }
    fin(['ok' => true]);

  case 'mdp':
    verrouiller(true);
    $c = moi();
    if (!password_verify((string)($corps['ancien'] ?? ''), $c['mdp'])) erreur('Mot de passe actuel incorrect.', 403);
    $n = (string)($corps['nouveau'] ?? '');
    if (strlen($n) < 6 || strlen($n) > 200) erreur('Le nouveau mot de passe doit faire au moins 6 caractères.');
    $c['mdp'] = password_hash($n, PASSWORD_DEFAULT);
    $c['jetons'] = [$c['_jeton'] => time()]; // les autres appareils sont déconnectés
    toucher($c);
    fin(['ok' => true]);

  case 'moi':
    verrouiller(false);
    $c = moi();
    $a = 0;
    foreach ($c['parties'] ?? [] as $id) { $p = lire(p_partie($id)); if ($p && $p['etat'] === 'encours' && place_dans($p, $c['id']) === $p['tour']) $a++; }
    if (($c['vu'] ?? 0) < time() - 3600) { flock($verrou, LOCK_UN); verrouiller(true); $c = moi(); toucher($c); }
    fin(['moi' => profil($c), 'aJouer' => $a]);

  case 'parties':
    verrouiller(false);
    $c = moi();
    $mes = [];
    foreach ($c['parties'] ?? [] as $id) { $p = lire(p_partie($id)); if ($p) $mes[] = resume($p, $c['id']); }
    usort($mes, function ($a, $b) { return $b['maj'] <=> $a['maj']; });
    /* parties ouvertes par les autres, en attente d'un adversaire */
    $ouvertes = [];
    foreach (glob($D . '/parties/*.json') ?: [] as $f) {
      if (count($ouvertes) >= 30) break;
      $p = lire($f);
      if ($p && $p['etat'] === 'attente' && place_dans($p, $c['id']) < 0 && $p['maj'] > time() - 30 * 86400) $ouvertes[] = resume($p);
    }
    fin(['parties' => $mes, 'ouvertes' => $ouvertes]);

  case 'joueurs': // pour inviter : noms qui commencent par…
    verrouiller(false);
    $c = moi();
    $q = nom_cle($_GET['q'] ?? '');
    $r = [];
    if ($q !== '') foreach (noms() as $k => $id) {
      if ($id !== $c['id'] && strpos($k, $q) === 0) { $x = lire(p_compte($id)); if ($x) $r[] = $x['nom']; }
      if (count($r) >= 10) break;
    }
    fin(['joueurs' => $r]);

  case 'creer':
    verrouiller(true);
    $c = moi();
    $jeu = (string)($corps['jeu'] ?? '');
    if (!in_array($jeu, JEUX, true)) erreur('Ce jeu ne se joue pas encore en différé.');
    $opts = $corps['opts'] ?? [];
    if (!is_array($opts) || strlen(json_encode($opts)) > 1000) erreur('Options invalides.');
    $enCours = 0;
    foreach ($c['parties'] ?? [] as $id) { $p = lire(p_partie($id)); if ($p && $p['etat'] !== 'finie') $enCours++; }
    if ($enCours >= MAX_PARTIES_EN_COURS) erreur('Vous avez déjà ' . $enCours . ' parties en cours : terminez-en avant d’en commencer une autre.', 409);
    $adv = null;
    $nomAdv = trim((string)($corps['adversaire'] ?? ''));
    if ($nomAdv !== '') {
      $idAdv = noms()[nom_cle($nomAdv)] ?? null;
      $adv = $idAdv ? lire(p_compte($idAdv)) : null;
      if (!$adv) erreur('Aucun joueur ne s’appelle « ' . nom_propre($nomAdv) . ' ».', 404);
      if ($adv['id'] === $c['id']) erreur('Invitez quelqu’un d’autre que vous-même.');
    }
    $premier = (int)($corps['premier'] ?? 0);
    if ($premier !== 0 && $premier !== 1) $premier = random_int(0, 1);
    $id = nouvel_id($D . '/parties');
    $p = ['id' => $id, 'jeu' => $jeu, 'opts' => (object)$opts, 'premier' => $premier,
      'joueurs' => [['id' => $c['id'], 'nom' => $c['nom']], $adv ? ['id' => $adv['id'], 'nom' => $adv['nom']] : null],
      'etat' => $adv ? 'encours' : 'attente', 'tour' => $adv ? $premier : -1,
      'coups' => [], 'resultat' => null, 'cree' => time(), 'maj' => time()];
    ecrire(p_partie($id), $p);
    $c['parties'][] = $id; ranger($c); toucher($c);
    if ($adv) lier($adv['id'], $id);
    fin(['partie' => resume($p, $c['id'])]);

  case 'rejoindre':
    verrouiller(true);
    $c = moi();
    $id = (string)($corps['id'] ?? '');
    $p = id_ok($id) ? lire(p_partie($id)) : null;
    if (!$p) erreur('Partie introuvable.', 404);
    if (place_dans($p, $c['id']) >= 0) fin(['partie' => resume($p, $c['id'])]);
    if ($p['etat'] !== 'attente') erreur('Cette partie a déjà ses deux joueurs.', 409);
    $p['joueurs'][1] = ['id' => $c['id'], 'nom' => $c['nom']];
    $p['etat'] = 'encours'; $p['tour'] = $p['premier']; $p['maj'] = time();
    ecrire(p_partie($id), $p);
    $c['parties'][] = $id; toucher($c);
    fin(['partie' => resume($p, $c['id'])]);

  case 'partie':
    verrouiller(false);
    $c = moi();
    $id = (string)($_GET['id'] ?? '');
    $p = id_ok($id) ? lire(p_partie($id)) : null;
    if (!$p) erreur('Partie introuvable.', 404);
    $pl = place_dans($p, $c['id']);
    /* une partie ouverte peut être regardée avant de la rejoindre */
    if ($pl < 0 && $p['etat'] !== 'attente' && empty($c['admin'])) erreur('Cette partie se joue entre d’autres joueurs.', 403);
    $depuis = max(0, (int)($_GET['depuis'] ?? 0));
    fin(['partie' => resume($p, $c['id']), 'coups' => array_slice($p['coups'], $depuis)]);

  case 'jouer':
    verrouiller(true);
    $c = moi();
    $id = (string)($corps['id'] ?? '');
    $p = id_ok($id) ? lire(p_partie($id)) : null;
    if (!$p) erreur('Partie introuvable.', 404);
    $pl = place_dans($p, $c['id']);
    if ($pl < 0) erreur('Vous ne jouez pas dans cette partie.', 403);
    if ($p['etat'] !== 'encours') erreur($p['etat'] === 'finie' ? 'La partie est terminée.' : 'Votre adversaire n’est pas encore arrivé.', 409);
    $data = $corps['data'] ?? null;
    if ($data === null || strlen(json_encode($data)) > MAX_DONNEE) erreur('Coup invalide.');
    $n = count($p['coups']);
    /* envoi répété après une coupure : le coup est déjà enregistré */
    $cid = is_array($data) ? ($data['_id'] ?? null) : null;
    if ($cid !== null) foreach (array_slice($p['coups'], -5) as $k) if (($k['data']['_id'] ?? null) === $cid) fin(['partie' => resume($p, $c['id'])]);
    if ((int)($corps['apres'] ?? -1) !== $n) erreur('La partie a avancé entre-temps : elle va se recharger.', 409);
    if ($p['tour'] !== $pl) erreur('Ce n’est pas votre tour.', 409);
    if ($n >= MAX_COUPS) erreur('Partie trop longue.', 409);
    $p['coups'][] = ['place' => $pl, 'data' => $data, 't' => time()];
    $tour = (int)($corps['tour'] ?? (1 - $pl));
    $p['tour'] = $tour === 0 || $tour === 1 ? $tour : 1 - $pl;
    $f = $corps['fin'] ?? null;
    if (is_array($f)) {
      $g = (int)($f['gagnant'] ?? -1);
      terminer($p, $g === 0 || $g === 1 ? $g : -1, $f['texte'] ?? 'Partie terminée.');
    }
    $p['maj'] = time();
    ecrire(p_partie($id), $p);
    if (($c['vu'] ?? 0) < time() - 600) toucher($c);
    fin(['partie' => resume($p, $c['id'])]);

  case 'abandonner': // abandon, refus d'une invitation, ou annulation d'une partie ouverte
    verrouiller(true);
    $c = moi();
    $id = (string)($corps['id'] ?? '');
    $p = id_ok($id) ? lire(p_partie($id)) : null;
    if (!$p) erreur('Partie introuvable.', 404);
    $pl = place_dans($p, $c['id']);
    if ($pl < 0) erreur('Vous ne jouez pas dans cette partie.', 403);
    if ($p['etat'] === 'finie') fin(['partie' => resume($p, $c['id'])]);
    if ($p['etat'] === 'attente') {
      @unlink(p_partie($id));
      $c['parties'] = array_values(array_diff($c['parties'], [$id])); toucher($c);
      fin(['supprimee' => true]);
    }
    if (!count($p['coups'])) terminer($p, -1, $c['nom'] . ' a refusé la partie.');
    else terminer($p, 1 - $pl, $c['nom'] . ' abandonne.');
    $p['maj'] = time();
    ecrire(p_partie($id), $p);
    fin(['partie' => resume($p, $c['id'])]);

  case 'oublier': // retirer une partie terminée de sa liste
    verrouiller(true);
    $c = moi();
    $id = (string)($corps['id'] ?? '');
    $p = id_ok($id) ? lire(p_partie($id)) : null;
    if ($p && $p['etat'] !== 'finie') erreur('Abandonnez la partie avant de la retirer.', 409);
    $c['parties'] = array_values(array_diff($c['parties'] ?? [], [$id]));
    if ($p) {
      $p['oubliee'] = array_values(array_unique(array_merge($p['oubliee'] ?? [], [$c['id']])));
      if (count($p['oubliee']) >= count(array_filter($p['joueurs']))) @unlink(p_partie($id)); else ecrire(p_partie($id), $p);
    }
    toucher($c);
    fin(['ok' => true]);

  /* ---------- administration ---------- */
  case 'admin_joueurs':
    verrouiller(false);
    $c = moi();
    if (empty($c['admin'])) erreur('Réservé à l’administration.', 403);
    $l = [];
    foreach (noms() as $id) {
      $x = lire(p_compte($id)); if (!$x) continue;
      $enCours = 0; foreach ($x['parties'] ?? [] as $pid) { $p = lire(p_partie($pid)); if ($p && $p['etat'] !== 'finie') $enCours++; }
      $l[] = ['id' => $id, 'nom' => $x['nom'], 'admin' => !empty($x['admin']), 'cree' => $x['cree'], 'vu' => $x['vu'] ?? $x['cree'],
        'parties' => count($x['parties'] ?? []), 'enCours' => $enCours];
    }
    usort($l, function ($a, $b) { return $b['vu'] <=> $a['vu']; });
    fin(['joueurs' => $l]);

  case 'admin':
    verrouiller(true);
    $c = moi();
    if (empty($c['admin'])) erreur('Réservé à l’administration.', 403);
    $id = (string)($corps['id'] ?? '');
    $x = id_ok($id) ? lire(p_compte($id)) : null;
    if (!$x) erreur('Joueur introuvable.', 404);
    $op = (string)($corps['op'] ?? '');
    if ($op === 'mdp') { // mot de passe provisoire, à transmettre au joueur
      $a = 'abcdefghjkmnpqrstuvwxyz23456789'; $t = '';
      for ($i = 0; $i < 8; $i++) $t .= $a[random_int(0, strlen($a) - 1)];
      $x['mdp'] = password_hash($t, PASSWORD_DEFAULT); $x['jetons'] = []; $x['essais'] = 0; unset($x['bloque']);
      ecrire(p_compte($id), $x);
      fin(['mdp' => $t]);
    }
    if ($op === 'admin') {
      if ($id === $c['id']) erreur('Vous ne pouvez pas retirer vos propres droits.');
      $x['admin'] = empty($x['admin']);
      ecrire(p_compte($id), $x);
      fin(['admin' => $x['admin']]);
    }
    if ($op === 'renommer') {
      $nom = nom_propre($corps['nom'] ?? ''); $cle = nom_cle($nom);
      if (mb_strlen($nom) < 2 || strlen($cle) < 2) erreur('Nom trop court.');
      $N = noms();
      if (isset($N[$cle]) && $N[$cle] !== $id) erreur('Ce nom est déjà pris.', 409);
      unset($N[nom_cle($x['nom'])]); $N[$cle] = $id; ecrire($D . '/noms.json', $N);
      $x['nom'] = $nom; ecrire(p_compte($id), $x);
      foreach ($x['parties'] ?? [] as $pid) {
        $p = lire(p_partie($pid)); if (!$p) continue;
        foreach ($p['joueurs'] as $i => $j) if ($j && $j['id'] === $id) $p['joueurs'][$i]['nom'] = $nom;
        ecrire(p_partie($pid), $p);
      }
      fin(['ok' => true]);
    }
    if ($op === 'supprimer') {
      if ($id === $c['id']) erreur('Vous ne pouvez pas supprimer votre propre compte ici.');
      foreach ($x['parties'] ?? [] as $pid) {
        $p = lire(p_partie($pid)); if (!$p) continue;
        $pl = place_dans($p, $id);
        if ($p['etat'] === 'attente') { @unlink(p_partie($pid)); continue; }
        if ($p['etat'] === 'encours') { terminer($p, 1 - $pl, $x['nom'] . ' a quitté le site.'); $p['maj'] = time(); }
        $p['oubliee'] = array_values(array_unique(array_merge($p['oubliee'] ?? [], [$id])));
        ecrire(p_partie($pid), $p);
      }
      $N = noms(); unset($N[nom_cle($x['nom'])]); ecrire($D . '/noms.json', $N);
      @unlink(p_compte($id));
      fin(['ok' => true]);
    }
    erreur('Opération inconnue.');

  default:
    erreur('Action inconnue.');
}
