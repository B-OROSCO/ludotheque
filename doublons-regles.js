/* Doublons : jeu coopératif d'indices (famille de Just One), commun à la télé (doublons-tv.html)
   et aux téléphones (doublons-manette.html).
   - MOTS : les mots mystère, tous des noms courants, choisis pour la Ludothèque ;
   - le moteur d'une partie : pile de cartes, indices, doublons annulés, proposition du devin ;
   - la partie au salon : état = rejeu du journal de coups (appliquer), le même sur la télé et chaque téléphone.
     Coups : ecran (la télé), entrer {nom}, regarder {v}, lancer {g,cartes}, in {r,m:[mots]} (indice, modifiable),
     chg {r} (changer de mot), man {r,k,v} (annuler un indice à la main), vu {r} (indices vérifiés),
     dv {r,m} (proposition du devin), ps {r} (le devin passe), acc {r} (réponse acceptée quand même),
     suite {r}, salon. */
window.DoublonsRegles=(()=>{
const MOTS=`abeille accordéon aéroport aigle aiguille algue allumette ambulance ampoule ananas ancre âne ange anniversaire antenne aquarium araignée arbre arc-en-ciel argent armoire arrosoir artichaut ascenseur aspirateur astronaute autruche avalanche avion avocat
bague baguette baignoire baleine ballon banane banc bandage banquise barbe barbecue bateau bâton battement bébé béquille beurre bibliothèque bicyclette bijou biscuit bisou bocal bonbon bonhomme bonnet bouche bougie bouée boulanger boussole bouteille boxe bracelet branche bras brosse brouillard bulle bureau
cabane cactus cadeau café cage cahier caisse calendrier caméléon camion campagne canapé canard canne capitaine carotte cartable carte casque casserole castor cathédrale cerf-volant cerise chaise chameau champignon chapeau château chaussette chauve-souris chemin cheminée chenille cheval cheveu chèvre chocolat ciel cinéma cirque ciseaux citron citrouille clé cloche clown cochon coccinelle coffre colle collier colline comète concert confiture coq coquillage corbeau corde cornichon couronne courrier crabe craie cravate crayon crêpe crocodile croissant cuisine cygne
dauphin dé dentiste désert dessin diamant dinosaure diplôme docteur doigt dragon drapeau
école écharpe éclair écureuil église élastique éléphant enveloppe épée éponge escalier escargot étoile éventail
fantôme farine fée fenêtre fer ferme fête feu feuille ficelle fil flamme flèche fleur flûte foire forêt fourchette fourmi fraise frigo fromage fusée
gant gâteau gendarme gilet girafe glace glaçon gomme gorille goutte grenier grenouille grille-pain grotte guitare
hamac hamster hélicoptère herbe hérisson hibou hiver hôpital horloge hôtel huile huître
igloo île imperméable insecte
jardin jongleur journal judo jumelles jungle jupe
kangourou kayak koala
lac laine laitue lampe lapin lavabo légume lettre lézard libellule licorne lion lit livre loup loupe lune lunettes
machine magicien maillot main maison manège marché marionnette marteau masque médaille méduse melon menthe mer miel miroir momie montagne montgolfière moto mouche mouchoir moustache moustique mouton mur musée
nain neige nid noisette nuage nuit
océan œuf oignon oiseau ombre ombrelle orage orange oreille oreiller ours
page pain panda panier pantalon papillon parachute parapluie parc passeport pâtes patin peigne peinture pélican pelle perroquet phare photo piano pied pierre pieuvre pilote pinceau pingouin pique-nique pirate piscine pizza placard plage planète plume poche poêle poire poisson pomme pompier pont porte poubelle poule poupée prince princesse prison puzzle pyjama pyramide
quai
radeau radio raisin râteau recette reine renard requin réveil rhinocéros rideau robe robot roche roi roue ruche rue
sable sac salade sandwich sapin satellite saucisse saut savon scie sel serpent serviette sifflet singe ski soleil sorcière soupe souris sous-marin spaghetti statue stylo sucre sucette
table tableau tambour tapis tarte taupe taxi téléphone télescope tempête tente terre théâtre tigre tiroir toboggan toit tomate tonnerre tortue tour tracteur train trampoline trésor trompette tunnel
usine
vache vague valise vampire vélo vent ver verre vêtement village violon visage volcan voiture voyage
wagon
yaourt
zèbre zoo`.split(/\s+/).filter(Boolean);
const MIN=3,MAX=10,LONG=24;
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const graine=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
const melanger=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const maj=t=>t.charAt(0).toUpperCase()+t.slice(1);
/* forme de comparaison : minuscules, sans accents ni tirets, sans pluriel en s/x */
function norme(t){
  let s=String(t||'').toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  if(s.length>3&&/[sx]$/.test(s))s=s.slice(0,-1);
  return s;
}
/* un indice : un seul mot (tirets et apostrophes permis), sans espace */
const propre=t=>String(t||'').trim().replace(/\s+/g,' ').slice(0,LONG);
const unMot=t=>{const s=propre(t);return !!s&&!/\s/.test(s)&&/[\p{L}\p{N}]/u.test(s);};
/* un indice qui donne le mot mystère (ou le contient) est refusé d'office */
function donneLeMot(ind,mot){
  const a=norme(ind),b=norme(mot);
  if(!a||!b)return false;
  if(a===b)return true;
  return b.length>=4&&a.includes(b)||a.length>=4&&b.includes(a)&&a.length>=b.length-2;
}
const bonneReponse=(prop,mot)=>{const a=norme(prop),b=norme(mot);return !!a&&a===b;};
/* nombre d'indices par joueur : deux chacun à 3 joueurs (2 donneurs d'indices), un sinon */
const parJoueur=n=>n===3?2:1;
/* appréciation du score final */
function verdict(s,t){
  const f=s/t;
  if(s===t)return 'Sans faute ! Vous lisez dans les pensées les uns des autres.';
  if(f>=.9)return 'Formidable : une équipe soudée comme les doigts de la main.';
  if(f>=.75)return 'Très beau score, on en redemande.';
  if(f>=.55)return 'Pas mal du tout ! Quelques doublons de trop.';
  if(f>=.35)return 'Un bon début : la prochaine fois, pensez un peu plus de travers.';
  return 'Aïe… Tout le monde a eu la même idée. On recommence ?';
}

/* ---------- moteur ---------- */
function nouvelle(o){
  const r=graine(o.g),n=o.names.length,t=[8,13].includes(+o.cartes)?+o.cartes:13;
  const G={g:o.g,rng:r,n,names:o.names.slice(),total:t,pile:t,faites:0,score:0,
    mp:melanger(MOTS.map((_,i)=>i),r),devin:Math.floor(r()*n)-1,r:0,k:parJoueur(n),fini:false,histo:[]};
  manche(G);
  return G;
}
function tirerMot(G){if(!G.mp.length)G.mp=melanger(MOTS.map((_,i)=>i),G.rng);return G.mp.pop();}
function manche(G){
  G.r++;G.devin=(G.devin+1)%G.n;G.pile--;G.w=tirerMot(G);G.chg=0;
  G.ind={};G.ann={};G.phase='indices';G.prop=null;G.res=null;G.brule=false;
}
const mot=G=>MOTS[G.w];
const donneurs=G=>G.names.map((_,p)=>p).filter(p=>p!==G.devin);
const reste=G=>donneurs(G).filter(p=>!G.ind[p]);
/* tous les indices, dans l'ordre des joueurs : {k:'p.i', p, m} */
const tous=G=>donneurs(G).flatMap(p=>(G.ind[p]||[]).map((m,i)=>({k:p+'.'+i,p,m})));
const valides=G=>tous(G).filter(x=>!G.ann[x.k]);
/* annulations automatiques : indice qui donne le mot, ou identique à un autre */
function trier(G){
  const L=tous(G),vus={};G.ann={};
  for(const x of L){if(donneLeMot(x.m,mot(G)))G.ann[x.k]='mot';}
  for(const x of L){const f=norme(x.m);(vus[f]=vus[f]||[]).push(x.k);}
  for(const f in vus)if(vus[f].length>1)for(const k of vus[f])if(!G.ann[k])G.ann[k]='double';
  G.phase='tri';
}
function indice(G,p,m){
  if(!G||G.phase!=='indices'||p===G.devin||!(p>=0&&p<G.n)||!Array.isArray(m)||m.length!==G.k||!m.every(unMot))return false;
  G.ind[p]=m.map(propre);
  if(!reste(G).length)trier(G);
  return true;
}
function changer(G){
  if(!G||G.phase!=='indices')return false;
  G.w=tirerMot(G);G.chg++;G.ind={};return true;
}
function annuler(G,k,v){
  if(!G||G.phase!=='tri'||!tous(G).some(x=>x.k===k))return false;
  if(v)G.ann[k]=G.ann[k]||'main';else delete G.ann[k];
  return true;
}
function verifie(G){
  if(!G||G.phase!=='tri')return false;
  if(!valides(G).length){finir(G,'vide');return true;}
  G.phase='devine';return true;
}
function finir(G,res){
  G.res=res;G.phase='bilan';G.faites++;
  if(res==='ok')G.score++;
  else if(res==='faux'){
    /* mauvaise réponse : la carte suivante est perdue aussi (un point de moins si c'était la dernière) */
    if(G.pile>0){G.pile--;G.brule='carte';}else if(G.score>0){G.score--;G.brule='point';}
  }
  G.histo.unshift({w:G.w,res,prop:G.prop,devin:G.devin});
  if(G.pile<=0){G.phase='fin';G.fini=true;}
}
function deviner(G,m){
  if(!G||G.phase!=='devine')return false;
  const t=propre(m);if(!t)return false;
  G.prop=t;finir(G,bonneReponse(t,mot(G))?'ok':'faux');return true;
}
function passer(G){if(!G||G.phase!=='devine')return false;finir(G,'passe');return true;}
/* la table juge que c'était bon (faute d'orthographe, synonyme exact) : on rattrape */
function accepter(G){
  if(!G||G.res!=='faux'||(G.phase!=='bilan'&&G.phase!=='fin'))return false;
  if(G.brule==='carte')G.pile++;else if(G.brule==='point')G.score++;
  G.brule=false;G.res='ok';G.score++;if(G.histo[0])G.histo[0].res='ok';
  if(G.pile>0){G.phase='bilan';G.fini=false;}
  return true;
}
function suite(G){if(!G||G.phase!=='bilan')return false;manche(G);return true;}

/* ---------- au salon ---------- */
function salonVide(){return {phase:'salon',joueurs:[],G:null,qui:[],parties:0};}
function inscrits(S){return S.joueurs.map((j,p)=>({j,p})).filter(x=>x.j&&x.j.nom&&!x.j.ecran&&!x.j.regarde).map(x=>x.p);}
function manque(S){
  const n=inscrits(S).length;
  if(n<MIN)return `Il faut au moins ${MIN} joueurs (${n} pour l’instant).`;
  if(n>MAX)return `${MAX} joueurs au plus : ${n-MAX} doivent choisir « Je regarde seulement ».`;
  return '';
}
const place=(S,p)=>S.qui.indexOf(p);
function appliquer(S,d,p){
  if(!d||typeof d!=='object')return;
  const j=S.joueurs[p]||(S.joueurs[p]={});
  switch(d.t){
    case 'ecran':j.ecran=true;break;
    case 'entrer':j.nom=String(d.nom||'').trim().slice(0,20)||('Joueur '+p);break;
    case 'regarder':if(S.phase==='salon')j.regarde=!!d.v;break;
    case 'lancer':{
      if(S.G&&!S.G.fini&&S.phase==='jeu')return;
      if(manque(S)||!d.g)return;
      S.qui=inscrits(S);
      S.G=nouvelle({g:String(d.g),names:S.qui.map(q=>S.joueurs[q].nom),cartes:d.cartes});
      S.phase='jeu';S.parties++;
      break;
    }
    case 'salon':S.phase='salon';S.G=null;S.qui=[];break;
    default:{
      const G=S.G;if(!G||S.phase!=='jeu'||d.r!==G.r)return;
      /* tout le monde (télé comprise) peut passer à la suite ou accepter une réponse */
      if(d.t==='suite')return void suite(G);
      if(d.t==='acc')return void accepter(G);
      const i=place(S,p);if(i<0)return;
      if(i===G.devin){if(d.t==='dv')deviner(G,d.m);else if(d.t==='ps')passer(G);return;}
      if(d.t==='in')indice(G,i,d.m);
      else if(d.t==='chg')changer(G);
      else if(d.t==='man')annuler(G,String(d.k),!!d.v);
      else if(d.t==='vu')verifie(G);
    }
  }
}
return {MOTS,MIN,MAX,LONG,esc,graine,maj,norme,propre,unMot,donneLeMot,bonneReponse,parJoueur,verdict,
  nouvelle,mot,donneurs,reste,tous,valides,indice,changer,annuler,verifie,deviner,passer,accepter,suite,
  salonVide,inscrits,manque,place,appliquer};
})();
