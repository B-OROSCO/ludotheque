<?php
/* La Ludothèque : relais de parties en ligne (sans base de données).
   Chaque salle est un fichier JSON dans api/salles/ ; les joueurs y déposent leurs coups
   et interrogent la salle environ une fois par seconde.
   Le même protocole est servi par serveur-local.py pour le mode réseau local. */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') exit;

const DUREE = 86400;          // une salle vit 24 h après sa dernière activité
const MAX_COUPS = 3000;
const MAX_DONNEE = 16384;  // une description WebRTC tient en quelques Ko
const LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

$DIR = __DIR__ . '/salles';
if (!is_dir($DIR)) {
  @mkdir($DIR, 0755, true);
  @file_put_contents($DIR . '/.htaccess', "Require all denied\nDeny from all\n");
  @file_put_contents($DIR . '/index.html', '');
}

function fin($code, $obj) { http_response_code($code); echo json_encode($obj, JSON_UNESCAPED_UNICODE); exit; }
function erreur($msg, $code = 400) { fin($code, ['erreur' => $msg]); }
function chemin($code) { global $DIR; return $DIR . '/' . $code . '.json'; }
function code_ok($c) { return is_string($c) && preg_match('/^[A-Z]{4}$/', $c); }
function nom_propre($n) { $n = trim(preg_replace('/[\x00-\x1F<>]/u', '', (string)$n)); return mb_substr($n, 0, 20); }

/* ouvre la salle verrouillée, appelle $f(&$salle), réécrit si $f renvoie true */
function avec_salle($code, $f, $ecrire = true) {
  $p = chemin($code);
  if (!is_file($p)) erreur('Partie introuvable : vérifiez le code.', 404);
  $h = fopen($p, 'c+');
  if (!$h) erreur('Serveur indisponible.', 500);
  flock($h, $ecrire ? LOCK_EX : LOCK_SH);
  $salle = json_decode(stream_get_contents($h), true);
  if (!$salle) { flock($h, LOCK_UN); fclose($h); erreur('Partie illisible.', 500); }
  $res = $f($salle);
  if ($ecrire && $res !== null) {
    $salle['maj'] = time();
    ftruncate($h, 0); rewind($h);
    fwrite($h, json_encode($salle, JSON_UNESCAPED_UNICODE));
    fflush($h);
  }
  flock($h, LOCK_UN); fclose($h);
  return $res;
}
function joueurs_publics($s) { return array_map(function ($j) { return ['nom' => $j['nom']]; }, $s['joueurs']); }
function place_de($s, $cle) { foreach ($s['joueurs'] as $i => $j) if (hash_equals($j['cle'], (string)$cle)) return $i; return -1; }
function nettoyer() {
  global $DIR;
  foreach (glob($DIR . '/*.json') ?: [] as $f) if (filemtime($f) < time() - DUREE) @unlink($f);
}

$action = $_GET['action'] ?? '';
$corps = [];
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
  $corps = json_decode(file_get_contents('php://input'), true);
  if (!is_array($corps)) erreur('Requête illisible.');
}

switch ($action) {
  case 'ping':
    fin(200, ['ok' => true, 'serveur' => 'lws']);

  case 'creer':
    if (mt_rand(1, 20) === 1) nettoyer();
    $jeu = preg_replace('/[^a-z0-9]/', '', (string)($corps['jeu'] ?? ''));
    $places = max(2, min(16, (int)($corps['places'] ?? 2)));
    if ($jeu === '') erreur('Jeu manquant.');
    $opts = $corps['opts'] ?? new stdClass();
    if (strlen(json_encode($opts)) > MAX_DONNEE) erreur('Options trop longues.');
    for ($t = 0; $t < 50; $t++) {
      $code = ''; for ($i = 0; $i < 4; $i++) $code .= LETTRES[random_int(0, strlen(LETTRES) - 1)];
      $h = @fopen(chemin($code), 'x');
      if ($h) break;
    }
    if (empty($h)) erreur('Impossible de créer la partie, réessayez.', 500);
    $cle = bin2hex(random_bytes(12));
    $nom = nom_propre($corps['nom'] ?? '') ?: 'Joueur 1';
    $salle = ['jeu' => $jeu, 'places' => $places, 'opts' => $opts, 'maj' => time(),
      'joueurs' => [['nom' => $nom, 'cle' => $cle]],
      'coups' => [['n' => 1, 'place' => -1, 'data' => ['sys' => 'arrivee', 'place' => 0, 'nom' => $nom]]]];
    fwrite($h, json_encode($salle, JSON_UNESCAPED_UNICODE)); fclose($h);
    fin(200, ['code' => $code, 'place' => 0, 'cle' => $cle, 'jeu' => $jeu, 'places' => $places, 'opts' => $opts]);

  case 'rejoindre':
    $code = strtoupper((string)($corps['code'] ?? ''));
    if (!code_ok($code)) erreur('Le code fait 4 lettres.');
    $r = avec_salle($code, function (&$s) use ($corps) {
      $cle = (string)($corps['cle'] ?? '');
      $p = $cle !== '' ? place_de($s, $cle) : -1;
      if ($p >= 0) return ['place' => $p, 'cle' => $cle, 'retour' => true];
      if (count($s['joueurs']) >= $s['places']) return ['plein' => true];
      $p = count($s['joueurs']);
      $nom = nom_propre($corps['nom'] ?? '') ?: 'Joueur ' . ($p + 1);
      $cle = bin2hex(random_bytes(12));
      $s['joueurs'][] = ['nom' => $nom, 'cle' => $cle];
      $s['coups'][] = ['n' => count($s['coups']) + 1, 'place' => -1, 'data' => ['sys' => 'arrivee', 'place' => $p, 'nom' => $nom]];
      return ['place' => $p, 'cle' => $cle];
    });
    if (!empty($r['plein'])) erreur('Cette partie est déjà complète.', 409);
    $info = avec_salle($code, function (&$s) { return ['jeu' => $s['jeu'], 'places' => $s['places'], 'opts' => $s['opts']]; }, false);
    fin(200, $r + $info + ['code' => $code]);

  case 'jouer':
    $code = strtoupper((string)($corps['code'] ?? ''));
    if (!code_ok($code)) erreur('Code invalide.');
    $data = $corps['data'] ?? null;
    if ($data === null || strlen(json_encode($data)) > MAX_DONNEE) erreur('Coup invalide.');
    $n = avec_salle($code, function (&$s) use ($corps, $data) {
      $p = place_de($s, $corps['cle'] ?? '');
      if ($p < 0) return -1;
      $id = is_array($data) ? ($data['_id'] ?? null) : null;
      if ($id !== null) foreach (array_slice($s['coups'], -30) as $c)  // envoi répété après une coupure
        if (is_array($c['data']) && ($c['data']['_id'] ?? null) === $id) return $c['n'];
      if (count($s['coups']) >= MAX_COUPS) return -2;
      $n = count($s['coups']) + 1;
      $s['coups'][] = ['n' => $n, 'place' => $p, 'data' => $data];
      return $n;
    });
    if ($n === -1) erreur('Vous ne faites pas partie de cette partie.', 403);
    if ($n === -2) erreur('Partie trop longue : créez-en une nouvelle.', 409);
    fin(200, ['n' => $n]);

  case 'suivre':
    $code = strtoupper((string)($_GET['code'] ?? ''));
    if (!code_ok($code)) erreur('Code invalide.');
    $depuis = max(0, (int)($_GET['depuis'] ?? 0));
    $r = avec_salle($code, function (&$s) use ($depuis) {
      return ['coups' => array_values(array_slice($s['coups'], $depuis)), 'joueurs' => joueurs_publics($s),
        'places' => $s['places'], 'jeu' => $s['jeu']];
    }, false);
    fin(200, $r);

  default:
    erreur('Action inconnue.');
}
