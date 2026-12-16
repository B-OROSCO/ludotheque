"""Fabrique mots-fr.txt, le dictionnaire des jeux de lettres (Lettres en vrac, Croisemots).

Source des mots : an-array-of-french-words (licence MIT, https://github.com/words/an-array-of-french-words),
mots de 2 à 15 lettres, sans accents ni traits d'union, en majuscules comme sur des jetons.
Mots « courants » (ceux qu'on demande de trouver dans Lettres en vrac) : fréquence Zipf >= 3,2
(3,7 pour 4 lettres, 4,1 pour 3 lettres, pour écarter sigles et mots étrangers), sauf les grossièretés (PAS_COURANT),
d'après wordfreq (https://github.com/rspeer/wordfreq, données CC BY-SA 4.0).

Ajouts : quelques mots courts admis dans les jeux de lettres et absents de la source (SUPPLEMENT) ;
retraits : les sigles et unités sans voyelle (CM, KG…).

Format (compact, lu par mots.js) : liste triée, chaque mot écrit comme
  un caractère = nombre de lettres communes avec le mot précédent (chr(48 + n)),
  puis la fin du mot en minuscules ; première lettre de la fin en majuscule si le mot est courant.

Usage : npm pack an-array-of-french-words && tar xzf an-array-of-french-words-*.tgz
        pip install wordfreq ; python3 outils/mots-fr.py package/index.json mots-fr.txt
"""
import json, sys, unicodedata
from wordfreq import zipf_frequency

def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').upper().replace('Œ', 'OE').replace('Æ', 'AE')

SUPPLEMENT = 'AA AY BA BE BI DA KA OM QI VE WU WOK'.split()
PAS_COURANT = set('NIQUE NIQUER NIQUES BITE BITES CUL CULS CON CONS CONNE CONNES PUTE PUTES MERDE MERDES CHIER CHIE PETE PETER ZOB COUILLE COUILLES BAISE BAISER BAISES ENCULE NAZI NAZIS'.split())
SEUIL = {3: 4.1, 4: 3.7}
mots = {m: 0 for m in SUPPLEMENT}
for brut in json.load(open(sys.argv[1], encoding='utf-8')):
    m = norm(brut)
    if not (m.isascii() and m.isalpha() and 2 <= len(m) <= 15) or not any(v in m for v in 'AEIOUY'):
        continue
    f = zipf_frequency(brut, 'fr') if len(m) >= 3 else 0
    mots[m] = max(mots.get(m, 0), f)

sortie, prec, courants = [], '', 0
for m in sorted(mots):
    k = 0
    while k < min(len(prec), len(m)) and prec[k] == m[k]:
        k += 1
    fin = m[k:].lower()
    if mots[m] >= SEUIL.get(len(m), 3.2) and m not in PAS_COURANT:
        fin = fin[0].upper() + fin[1:]
        courants += 1
    sortie.append(chr(48 + k) + fin)
    prec = m
open(sys.argv[2], 'w', encoding='ascii', newline='').write(''.join(sortie))
print(len(mots), 'mots dont', courants, 'courants')
