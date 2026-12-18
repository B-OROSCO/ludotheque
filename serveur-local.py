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
MAX_COUPS, MAX_DONNEE, DUREE, DUREE_SIGNAL = 3000, 16384, 86400, 60

salles = {}
verrou = threading.Lock()


class Erreur(Exception):
    def __init__(self, msg, code=400):
        super().__init__(msg)
        self.msg, self.code = msg, code


def nom_propre(n):
    n = ''.join(c for c in str(n or '') if c >= ' ' and c not in '<>').strip()
    return n[:20]


def arrivee(place, nom):
    return {'sys': 'arrivee', 'place': place, 'nom': nom, '_id': 'a' + secrets.token_hex(5)}


def id_coup(c):
    return c['data'].get('_id') if isinstance(c.get('data'), dict) else None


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
                            'coups': [{'n': 1, 'place': -1, 'data': arrivee(0, nom)}]}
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
            s['coups'].append({'n': len(s['coups']) + 1, 'place': -1, 'data': arrivee(p, nom)})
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
            if p == 0 and corps.get('place') is not None:  # la télé relaie le coup d'un téléphone
                q = int(corps['place'])
                if 0 <= q < len(s['joueurs']):
                    p = q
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
            r = {'coups': s['coups'][depuis:], 'joueurs': [{'nom': j['nom']} for j in s['joueurs']],
                 'places': s['places'], 'jeu': s['jeu'], 'total': len(s['coups']), 'gen': s.get('gen', 0)}
            cle = q.get('cle', [''])[0]
            p = place_de(s, cle) if cle else -1
            if p >= 0:
                sig = int(q.get('sig', ['0'])[0] or 0)
                r['sig'] = [{'k': x['k'], 'de': x['de'], 'data': x['data']} for x in s.get('sigs', [])
                            if x['pour'] == p and x['k'] > sig and x['t'] > maintenant - DUREE_SIGNAL]
            return r
        if action == 'signal':  # mise en relation WebRTC télé <-> téléphone
            s = salle(corps.get('code'))
            data = corps.get('data')
            if data is None or len(json.dumps(data)) > MAX_DONNEE:
                raise Erreur('Message invalide.')
            p = place_de(s, corps.get('cle'))
            if p < 0:
                raise Erreur('Vous ne faites pas partie de cette partie.', 403)
            pour = int(corps.get('pour', -1))
            if not 0 <= pour < len(s['joueurs']) or pour == p:
                raise Erreur('Destinataire inconnu.')
            sigs = [x for x in s.get('sigs', []) if x['t'] > maintenant - DUREE_SIGNAL][-99:]
            k = s.get('nsig', 0) + 1
            sigs.append({'k': k, 'de': p, 'pour': pour, 't': maintenant, 'data': data})
            s['sigs'], s['nsig'], s['maj'] = sigs, k, maintenant
            return {'k': k}
        if action == 'rattacher':  # la télé recopie les coups joués sans internet
            s = salle(corps.get('code'))
            if place_de(s, corps.get('cle')) != 0:
                raise Erreur('Seule la télé peut rattacher la partie.', 403)
            coups = corps.get('coups')
            if not isinstance(coups, list) or len(coups) > 1000:
                raise Erreur('Coups invalides.')
            for c in coups:
                if not isinstance(c, dict) or 'data' not in c or len(json.dumps(c['data'])) > MAX_DONNEE:
                    raise Erreur('Coup invalide.')
            base = int(corps.get('base', -1))
            if not 0 <= base <= len(s['coups']):
                raise Erreur('Point de reprise inconnu.', 409)
            ids = {c['data'].get('_id') for c in coups if isinstance(c['data'], dict)} - {None}
            apres = s['coups'][base:]
            nj = len(s['joueurs'])
            nouveaux = [{'place': c['place'] if isinstance(c.get('place'), int) and 0 <= c['place'] < nj else 0,
                         'data': c['data']} for c in coups]
            nouveaux += [{'place': c['place'], 'data': c['data']} for c in apres if id_coup(c) is None or id_coup(c) not in ids]
            change = any(c['place'] != nouveaux[i]['place'] or c['data'] != nouveaux[i]['data'] for i, c in enumerate(apres))
            s['coups'] = s['coups'][:base] + [{'n': base + i + 1, **c} for i, c in enumerate(nouveaux)]
            if change:
                s['gen'] = s.get('gen', 0) + 1
            s['maj'] = maintenant
            return {'total': len(s['coups']), 'gen': s.get('gen', 0)}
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
