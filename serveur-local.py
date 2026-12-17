#!/usr/bin/env python3
"""La Ludothèque : mode réseau local.

Lance le site et le relais de parties sur cet ordinateur, pour jouer entre
appareils du même Wi-Fi, même sans connexion internet.

    python3 serveur-local.py          (ou double-clic sur Windows : py serveur-local.py)

Les autres appareils ouvrent ensuite l'adresse affichée (http://192.168.x.x:8000).
Seule la bibliothèque standard de Python 3 est utilisée.
"""
import json, os, random, secrets, socket, sys, threading, time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
RACINE = os.path.dirname(os.path.abspath(__file__))
LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
MAX_COUPS, MAX_DONNEE, DUREE = 3000, 16384, 86400

salles = {}
verrou = threading.Lock()


class Erreur(Exception):
    def __init__(self, msg, code=400):
        super().__init__(msg)
        self.msg, self.code = msg, code


def nom_propre(n):
    n = ''.join(c for c in str(n or '') if c >= ' ' and c not in '<>').strip()
    return n[:20]


def salle(code):
    s = salles.get(str(code or '').upper())
    if not s:
        raise Erreur('Partie introuvable : vérifiez le code.', 404)
    return s


def place_de(s, cle):
    for i, j in enumerate(s['joueurs']):
        if cle and secrets.compare_digest(j['cle'], str(cle)):
            return i
    return -1


def api(action, q, corps):
    with verrou:
        maintenant = time.time()
        for c in [c for c, s in salles.items() if s['maj'] < maintenant - DUREE]:
            del salles[c]
        if action == 'ping':
            return {'ok': True, 'serveur': 'local'}
        if action == 'creer':
            jeu = ''.join(c for c in str(corps.get('jeu', '')) if c.isalnum()).lower()
            if not jeu:
                raise Erreur('Jeu manquant.')
            places = max(2, min(16, int(corps.get('places') or 2)))
            opts = corps.get('opts') or {}
            code = ''.join(random.choice(LETTRES) for _ in range(4))
            while code in salles:
                code = ''.join(random.choice(LETTRES) for _ in range(4))
            cle = secrets.token_hex(12)
            nom = nom_propre(corps.get('nom')) or 'Joueur 1'
            salles[code] = {'jeu': jeu, 'places': places, 'opts': opts, 'maj': maintenant,
                            'joueurs': [{'nom': nom, 'cle': cle}],
                            'coups': [{'n': 1, 'place': -1, 'data': {'sys': 'arrivee', 'place': 0, 'nom': nom}}]}
            return {'code': code, 'place': 0, 'cle': cle, 'jeu': jeu, 'places': places, 'opts': opts}
        if action == 'rejoindre':
            code = str(corps.get('code', '')).upper()
            s = salle(code)
            info = {'code': code, 'jeu': s['jeu'], 'places': s['places'], 'opts': s['opts']}
            p = place_de(s, corps.get('cle'))
            if p >= 0:
                return {'place': p, 'cle': corps['cle'], 'retour': True, **info}
            if len(s['joueurs']) >= s['places']:
                raise Erreur('Cette partie est déjà complète.', 409)
            p = len(s['joueurs'])
            nom = nom_propre(corps.get('nom')) or 'Joueur %d' % (p + 1)
            cle = secrets.token_hex(12)
            s['joueurs'].append({'nom': nom, 'cle': cle})
            s['coups'].append({'n': len(s['coups']) + 1, 'place': -1, 'data': {'sys': 'arrivee', 'place': p, 'nom': nom}})
            s['maj'] = maintenant
            return {'place': p, 'cle': cle, **info}
        if action == 'jouer':
            s = salle(corps.get('code'))
            data = corps.get('data')
            if data is None or len(json.dumps(data)) > MAX_DONNEE:
                raise Erreur('Coup invalide.')
            p = place_de(s, corps.get('cle'))
            if p < 0:
                raise Erreur('Vous ne faites pas partie de cette partie.', 403)
            _id = data.get('_id') if isinstance(data, dict) else None
            for c in s['coups'][-30:]:
                if _id and isinstance(c['data'], dict) and c['data'].get('_id') == _id:
                    return {'n': c['n']}
            if len(s['coups']) >= MAX_COUPS:
                raise Erreur('Partie trop longue : créez-en une nouvelle.', 409)
            n = len(s['coups']) + 1
            s['coups'].append({'n': n, 'place': p, 'data': data})
            s['maj'] = maintenant
            return {'n': n}
        if action == 'suivre':
            s = salle(q.get('code', [''])[0])
            depuis = max(0, int(q.get('depuis', ['0'])[0] or 0))
            return {'coups': s['coups'][depuis:], 'joueurs': [{'nom': j['nom']} for j in s['joueurs']],
                    'places': s['places'], 'jeu': s['jeu']}
        raise Erreur('Action inconnue.')


class Gestion(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=RACINE, **k)

    def log_message(self, *a):
        pass

    def end_headers(self):
        if self.path.startswith('/api/'):
            self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def repondre(self, code, obj):
        b = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def traiter(self):
        u = urlparse(self.path)
        if u.path != '/api/salle.php':
            return False
        q = parse_qs(u.query)
        corps = {}
        if self.command == 'POST':
            n = int(self.headers.get('Content-Length') or 0)
            try:
                corps = json.loads(self.rfile.read(n) or b'{}')
                assert isinstance(corps, dict)
            except Exception:
                self.repondre(400, {'erreur': 'Requête illisible.'})
                return True
        try:
            self.repondre(200, api(q.get('action', [''])[0], q, corps))
        except Erreur as e:
            self.repondre(e.code, {'erreur': e.msg})
        except (ValueError, TypeError):
            self.repondre(400, {'erreur': 'Requête invalide.'})
        return True

    def do_GET(self):
        if not self.traiter():
            if os.path.basename(urlparse(self.path).path).startswith('.') or self.path.endswith('.py'):
                self.send_error(404)
                return
            super().do_GET()

    def do_POST(self):
        if not self.traiter():
            self.send_error(404)


def adresses():
    ips = set()
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('10.255.255.255', 1))
        ips.add(s.getsockname()[0])
        s.close()
    except OSError:
        pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ips.add(info[4][0])
    except OSError:
        pass
    return sorted(ip for ip in ips if not ip.startswith('127.')) or ['127.0.0.1']


if __name__ == '__main__':
    try:
        serveur = ThreadingHTTPServer(('0.0.0.0', PORT), Gestion)
    except OSError:
        print('Le port %d est déjà pris : essayez  python3 serveur-local.py 8080' % PORT)
        sys.exit(1)
    print('La Ludothèque tourne sur cet ordinateur.\n')
    print('Sur les téléphones et ordinateurs du même Wi-Fi, ouvrez :')
    for ip in adresses():
        print('   http://%s:%d' % (ip, PORT))
    print('\nSur cet ordinateur : http://localhost:%d' % PORT)
    print('Pour arrêter : Ctrl+C (ou fermer cette fenêtre).')
    try:
        serveur.serve_forever()
    except KeyboardInterrupt:
        print('\nServeur arrêté.')
