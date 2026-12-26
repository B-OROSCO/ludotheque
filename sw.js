/* Service worker de la Ludothèque : le site reste jouable hors ligne.
   - Fichiers du site : réseau d'abord (toujours la dernière version en ligne), copie en cache pour le hors-ligne.
   - Polices Google : cache d'abord.
   - api/ (jeu à distance) et toute requête autre que GET : jamais mises en cache, le navigateur s'en charge seul. */
const VERSION='ludo-v49';
const BASE=[
  './','index.html','games.css','manifest.json',
  'favicon.ico','favicon.svg','apple-touch-icon.png','icones/icone-192.png','icones/icone-512.png','icones/icone-masquable-512.png',
  'app.js','navigation.js','accueil.js','navigation.css','reseau.js','comptes.js','profil.js','tournoi.js','quarto.js','belote.js','blocs.js','pente.js','transhumance.js','crapette.js','filon.js','huit.js',
  'scopa.js','rebond.js','trigon.js','reveries.js','bobard.js','memeidee.js',
  'sudoku.js','yams.js','quatrevingtun.js','chouette.js','cliches-regles.js','cliches.js','bouchetrou-regles.js','bouchetrou.js','quiz-questions.js','quiz.js','avenir.js','avenir-propositions.js','avenir-dossiers.js','backgammon.js','petarade.js','pioupious.js','awale.js','echecs.js','cascade.js','sesame.js',
  'trombines.js','detective.js','navale.js','poker.js','tetes-regles.js','tetes.js','piments.js','demineur.js','pousse.js','archipels.js','mahjong.js','bulles.js','estoc.js','pixelons.js',
  'mots.js','mots-fr.txt','lettres.js','croisemots-regles.js','croisemots.js','taupes-regles.js','taupes.js','tarot.js',
  'salon.js','tv.html','manette.html','tv-croisemots.html','manette-croisemots.html','piments-regles.js','tv-piments.html','manette-piments.html',
  'estoc-regles.js','estoc-tv.html','estoc-manette.html','empilo-regles.js','empilo-tv.html','empilo-manette.html',
  'petarade-regles.js','petarade-tv.html','petarade-manette.html',
  'cliches-tv.html','cliches-manette.html','bouchetrou-tv.html','bouchetrou-manette.html',
  'doublons-regles.js','doublons-tv.html','doublons-manette.html'
];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VERSION).then(c=>Promise.all(BASE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==VERSION).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));
});
const POLICES=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(POLICES.test(r.url)){
    e.respondWith(caches.open(VERSION).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res;}))));
    return;
  }
  if(u.origin!==location.origin)return;
  const scope=new URL(self.registration.scope);
  if(!u.pathname.startsWith(scope.pathname)||u.pathname.startsWith(scope.pathname+'api/')||u.pathname.endsWith('.php'))return;
  e.respondWith((async()=>{
    const c=await caches.open(VERSION);
    try{
      const res=await fetch(r);
      if(res.ok&&res.type==='basic')c.put(r.mode==='navigate'&&(u.pathname===scope.pathname||u.pathname.endsWith('/index.html'))?'index.html':r,res.clone()); // tv.html et manette.html gardent leur propre copie
      return res;
    }catch(err){
      const m=await c.match(r,{ignoreSearch:true});if(m)return m;
      if(r.mode==='navigate'){const i=await c.match('index.html');if(i)return i;}
      throw err;
    }
  })());
});
