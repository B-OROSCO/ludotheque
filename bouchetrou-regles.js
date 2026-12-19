/* Bouche-Trou : ce qui est commun au site (bouchetrou.js), à la télé (bouchetrou-tv.html)
   et aux téléphones (bouchetrou-manette.html).
   - les cartes : QUESTIONS (un ou deux trous « ___ ») et REPONSES, toutes originales, écrites pour les ados ;
   - le moteur d'une partie (nouvelle, jouer, juger, suite) : tirages faits avec une graine, donc identiques partout ;
   - la partie au salon : état = rejeu du journal de coups (appliquer), le même sur la télé et chaque téléphone.
     Coups : ecran (la télé), entrer {nom}, regarder {v}, lancer {g,cible,sur}, jo {r,c}, ch {r,p}, suite {r}, salon. */
window.BoucheTrouRegles=(()=>{
const QUESTIONS=[
'Le pire cadeau d’anniversaire : ___.','Ce matin, le CPE m’a convoqué. La raison : ___.','Nouvelle épreuve au brevet : ___.',
'Mon secret pour réussir un contrôle de maths : ___.','Ce qui se cache vraiment au fond de mon casier : ___.','À la cantine aujourd’hui : ___ à la sauce ___.',
'Le nouveau défi à la mode sur les réseaux : ___.','Ma mère a trouvé ___ dans ma chambre.','Le prof de sport nous a fait faire ___ pendant deux heures.',
'Pourquoi je suis en retard ? ___, évidemment.','Le prochain film de super-héros : ___ contre ___.','Ce qui rend une soirée pyjama inoubliable : ___.',
'Mon talent caché : ___.','Mon crush m’a bloqué. La faute à qui ? ___.','La vraie raison de la disparition des dinosaures : ___.',
'À 3 heures du matin, quelqu’un a envoyé ___ dans le groupe de la classe.','Le sujet de mon père quand il essaie d’être cool : ___.','Le wifi a coupé. Il ne me reste plus que ___.',
'___ : c’est mon mot de passe.','Sujet de l’oral de français : « ___, une tragédie moderne ».','En voyage scolaire, il ne faut surtout pas oublier ___.',
'Le principal l’annonce fièrement : nous accueillons ___ au collège.','Ce qui me fait pleurer à chaque fois : ___.','Le nouveau parfum de chips : ___.',
'Ma grand-mère a découvert ___ et elle ne s’arrête plus.','Si j’étais président, je rendrais ___ obligatoire.','Ma story du jour : moi, ___ et ___.',
'La meilleure excuse pour ne pas rendre un devoir : ___.','Au fond du bus scolaire, il y a toujours ___.','Le superpouvoir le plus nul du monde : ___.',
'Le prochain jeu vidéo à succès : « ___, le simulateur ».','Ce que je fais vraiment quand je dis « je révise » : ___.','Mon horoscope de la semaine : méfiez-vous, ___.',
'Les extraterrestres sont venus sur Terre uniquement pour ___.','___ : c’est la seule chose qui me fait lever le matin.','Appréciation du conseil de classe : « Trop distrait par ___ ».',
'La vidéo la plus vue de l’année : ___ en ralenti.','Nouveau sport aux Jeux olympiques : ___.','Ma chambre sent ___.',
'À la récré, j’ai échangé ___ contre ___.','Le pire endroit pour un premier rendez-vous : ___.','La phrase qui fait peur : « Il faut qu’on parle… ___. »',
'La recette secrète de mamie : ___ et beaucoup d’amour.','Ce que la prof d’anglais transporte vraiment dans son sac : ___.','Dans vingt ans, je serai célèbre. Mon secret : ___.',
'Ce qui a fait rire toute la classe pendant l’interro : ___.','Le titre de mon autobiographie : « ___ ».','Le pire tatouage possible : ___.',
'Une étude scientifique prouve que ___ rend plus intelligent.','Quand je m’ennuie en cours, je pense très fort à ça : ___.','Le nouvel emoji qu’on attendait tous : ___.',
'Ma première fois à la piscine municipale s’est terminée par ___.','___ : la nouvelle tendance mode de la rentrée.','Dernier message de mon petit frère : « Maman, ___ ! »',
'La fête de fin d’année a dérapé. Le coupable : ___.','Mon animal de compagnie idéal : ___.','Ce qui m’a empêché de dormir cette nuit : ___.',
'L’objet le plus utile pour survivre aux zombies : ___.','La photo de classe est ratée. Au premier rang : ___.','Le surnom secret du prof d’histoire : ___.',
'Le sujet préféré du groupe de discussion des profs : ___.','Ce que j’ai promis à la cantinière pour avoir du rab : ___.','Mon stage de 3e : une semaine entière avec ___.',
'Ma playlist pour faire le ménage : que des chansons sur ___.','Le meilleur moyen de se faire des amis le jour de la rentrée : ___.','Nouveau club du mercredi après-midi : ___ pour les débutants.',
'J’ai perdu mon téléphone dans ___.','___ + ___ = l’amour.','Le bruit bizarre au fond de la classe ? C’était ___.',
'Mon pire cauchemar : ___ en plein cours.','Ce que je ne dirai jamais à mes parents : ___.','Le nouveau goût de dentifrice : ___.',
'Règle numéro 1 de notre bande : ___, c’est interdit.','Mon plan pour devenir riche : ___.','Documentaire animalier de ce soir : « ___, une vie secrète ».',
'Ce qui gâche un long trajet en voiture avec la famille : ___.','Le dernier objet confisqué par la prof : ___.','En sortant du cinéma, tout le monde n’avait qu’un sujet : ___.',
'Le pire costume d’Halloween : ___.','Le conseil de mon grand frère pour le lycée : ___.','Le pire bruit à entendre en pleine nuit : ___.',
'___ : voilà pourquoi je suis privé de sortie.','Au menu de Noël cette année : ___, et en dessert, ___.','Le rêve secret de mon chat : ___.',
'Au lycée, je ne pourrai pas vivre sans ___.','La raison du carton rouge au match : ___.','Ce qu’on trouve au dernier rang du cinéma : ___.',
'Ce qui rend la prof de SVT si joyeuse : ___.','La fin de la série était nulle : tout ça pour ___.','Projet de techno : construire ___ avec ___.',
'Pour mes 16 ans, je veux ___.','Au lieu d’un soda, le distributeur m’a donné ___.','Le souvenir du voyage en Angleterre : ___.',
'Offre d’emploi : on recherche une personne qui adore ___.','La légende raconte que dans les toilettes du deuxième étage vit ___.','Mon vrai problème dans la vie : ___.',
'Selon mes parents, la cause de tous mes malheurs : ___.','___ ? Non merci, je suis végétarien.','Ce qui est arrivé pendant mon exposé : ___.',
'Le nouveau numéro du cirque : ___ sur un monocycle.','Le pire moment pour éternuer : ___.','Nouvelle émission de télé-réalité : ___ chez ___.',
'Le collège a fermé une journée. Raison officielle : ___.','Ce que j’ai gagné à la tombola de la kermesse : ___.','Je ne sors jamais sans ___.',
'Le prof a dit : « Rangez vos affaires, sortez ___ ».','Mon premier mot, d’après ma mère : ___.','Ce qui sauve un lundi matin : ___.'
];
const REPONSES=[
'le prof de maths en roller','une chaussette qui a beaucoup vécu','mon petit frère','un pigeon très motivé','la cantinière et sa louche','un prout silencieux mais mortel',
'un selfie raté','ma carte de cantine perdue','le wifi de mamie','une trottinette électrique','un raton laveur','une dictée surprise',
'mes notes du premier trimestre','le correcteur automatique','des frites froides','une poule qui parle anglais','un vocal de douze minutes','la photo de moi bébé que ma mère montre à tout le monde',
'un hérisson en colère','le principal en maillot de bain','un bouton sur le nez le jour de la photo de classe','une limace géante','le chewing-gum collé sous la table','une danse de la victoire',
'un dauphin','la voisine qui sait tout','la prof d’espagnol','un pull de Noël qui clignote','un sandwich au thon oublié dans le sac depuis lundi','les pieds de mon père',
'des lunettes de soleil en pleine nuit','le bruit de la craie sur le tableau','un téléphone à 1 % de batterie','un influenceur qui vend des chaussettes','une bataille de purée','une vache',
'le dernier épisode de la saison','un câlin gênant','une tortue de compétition','mon double maléfique','la chorale du collège','un cri de chèvre',
'un poisson rouge déprimé','une fondue savoyarde','des devoirs de vacances','le contrôle de demain','un bonnet ridicule','un bisou de ma tante qui pique',
'un vélo sans freins','le chien du voisin','des pâtes au ketchup','le capitaine de l’équipe de hand','un squelette dans le placard','l’odeur des vestiaires',
'mamie qui fait des vidéos de danse','une licorne fatiguée','un concours de rots','un pied de table','la mascotte du collège','trois kilos de pâte à tartiner',
'une coupe au bol','la musique d’un mariage','un ascenseur bloqué','des moustaches dessinées au feutre','le prof de musique et sa flûte','une crêpe ratée',
'un oral devant toute la classe','un saut à l’élastique','un écureuil voleur','les toilettes du collège','la sonnerie de 8 heures','la cousine qui a toujours raison',
'un mème de 2015','une moustache de lait','le chat qui vomit sur le tapis','une partie de cache-cache qui dure depuis trois jours','la police des devoirs','un tracteur',
'un concert de casseroles','une vidéo de chatons','une soupe aux choux','le cours de natation','un karaoké raté','une grenouille qui se prend pour une princesse',
'un livre de 800 pages','un sourcil rasé','une marmotte','une chanson qui reste dans la tête','le tonton et ses blagues nulles','un plan foireux',
'une excuse en béton','une boule à facettes','une armée de moustiques','le dentier de papy','un tutoriel de maquillage','un dragon végétarien',
'une calculatrice qui ment','ma collection de cailloux','la prof remplaçante','une sieste de quatre heures','un régime à base de bonbons','un yaourt périmé',
'un gilet jaune fluo','une bouée canard','un mime','un sac de billes','les dates du contrôle d’histoire','le vrai Père Noël',
'un panda qui fait du kung-fu','la salle de bain occupée depuis deux heures','un nuage de déodorant','un casque de réalité virtuelle','un robot aspirateur','une perruque fluo',
'une tartiflette','mes cheveux au réveil','le dernier rang du bus','un clown triste','la chanson de l’été','un hamster dans sa roue',
'une baguette sous le bras','un coup de soleil en forme de lunettes','la grande roue','un plat ventre à la piscine','une fourmi géante','un monsieur qui fait son footing en costume',
'une tartine tombée côté confiture','une barbe à papa','le bulletin caché sous le matelas','une prise de judo','des chaussons en forme de lapin','un mot d’excuse signé par moi-même',
'un repas de famille interminable','un poney','des baskets qui puent','une voix de canard','une chorégraphie en plein couloir','un gâteau au chou-fleur',
'le wifi qui coupe en pleine partie','un manchot','un trou noir','un chevalier en armure','un zombie très poli','les vacances au camping',
'une tente qui s’envole','mon prof principal','un ninja en pyjama','un piano qui tombe du ciel','un bisou de chien','un œuf dur',
'du sel à la place du sucre','une séance de yoga','une jambe dans le plâtre','une momie','un fou rire','un fantôme timide',
'une partie de bowling','la queue à la cantine','des bigoudis','une girafe dans un ascenseur','ma mère qui crie « À TABLE ! »','un check raté',
'le coin du lit dans le petit orteil','une fusée en carton','un cours de danse country','un bébé phoque','des lasagnes','le correcteur qui écrit « canard » au lieu de « bisous »',
'une amende pour excès de vitesse en trottinette','un mot doux sur un post-it','une boîte à chaussures','un concours de grimaces','un orchestre de kazoos','le cousin qui triche aux jeux de société',
'une cape d’invisibilité','une voyante','une soucoupe volante','le baby-foot du foyer','un vieux CD rayé','le planning de révisions jamais commencé',
'un sachet de bonbons acidulés','un chausson aux pommes','un lama qui crache','une brosse à dents électrique','des chaussettes dans des sandales','un cadenas dont j’ai oublié le code',
'un discours de mariage','le jour de la rentrée','un parachute','les poils de nez du prof','une cuillère en bois','une montagne de linge sale',
'un papy en skate','la dame de la boulangerie','une fausse moustache','une flûte à bec qui siffle faux','un seau d’eau glacée','une bataille de boules de neige',
'un hippopotame en tutu','des escargots','un chou de Bruxelles','mon carnet de correspondance','une mouche','un match de foot sous la pluie',
'un mot de passe oublié','le sèche-cheveux de ma sœur','un compliment bizarre','un câlin collectif','une odeur de brûlé','une tempête de sable',
'la fin du monde','un avion en papier','un cactus','ma photo d’identité','le spectacle de fin d’année','un orteil en trop',
'un mouton électrique','le club de tricot','un crocodile en peluche','la classe de neige','un pique-nique sous la pluie','une crise de hoquet',
'une chanson d’amour ringarde','une dent qui bouge','un serpent dans la trousse','une baleine dans la piscine municipale','un maillot de bain deux tailles trop petit','un selfie avec le principal',
'un gobelin','une poupée qui parle toute seule','une bonne grosse sieste','un gâteau d’anniversaire en forme de brocoli','un message vocal de mamie','une coccinelle',
'le dernier carré de chocolat','un match de catch','une partie d’échecs très tendue','un tour de magie raté','un lapin dans un chapeau','une glace qui fond sur le pantalon',
'la boum du collège','le sac de piscine oublié','une cravate à motifs de canards','une heure de colle le mercredi','un appareil dentaire','une crise de jalousie',
'une banane trop mûre','un chewing-gum dans les cheveux','une moto de course','des bulles de savon','un château gonflable','un déguisement de pomme de terre',
'la soupe de légumes de la cantine','le rire de la prof de français','un pédalo','le bouton « envoyer » appuyé trop vite','un énorme pot de mayonnaise','une crevette',
'le compte secret de ma mère','l’algèbre','le théorème de Pythagore','un cyclope','un champion de bilboquet','une citrouille',
'un balai magique','un mammouth congelé','des cookies brûlés','un tutoriel de trois heures','un écran bleu','une coupure de courant',
'le parrain de la mafia des goûters','une alarme incendie à 8 h 01','un perroquet qui répète tout','la machine à laver qui danse','un pantalon troué au mauvais endroit','des lunettes de piscine',
'la fois où j’ai appelé la prof « maman »','un costume de banane','un toboggan aquatique','une chaise qui grince','un vampire végétarien','le dernier bus raté',
'une étoile filante','un sandwich de la semaine dernière','le bonnet de mon grand-père','les gens qui marchent trop lentement','un soupir de dix secondes','une baby-sitter terrifiante',
'un pingouin en vacances','une souris à la cantine','le dernier rang de la classe','une collection de bouchons','la touche « répondre à tous »','un concours de mangeurs de hot-dogs',
'un cours de piano à 7 heures du matin','une moustache de mousse au chocolat','un béret','le mode avion','une phrase en latin','un bac à sable',
'une chasse au trésor','un bisou baveux','une crise existentielle','un taboulé','un ballon dans la fenêtre du principal','un dinosaure en trottinette',
'un cri de guerre','un exposé sur les vers de terre','une ola en pleine classe','le premier rang au concert','la peluche que je garde en secret','une dent de lait',
'le fond de la piscine','la sortie au musée','un pot de colle','un coup de foudre','une tong perdue','le pire jeu de mots du monde',
'un ours brun','le marchand de glaces','une randonnée de vingt kilomètres','la rumeur du jour','mon reflet dans la vitre du bus','un bal masqué',
'un gros bisou de tata Josiane','un régime sans frites','le doudou du prof','un mouchoir usagé','une pluie de grenouilles','mon chien qui mange mes devoirs',
'une conversation avec le frigo','un pharaon','un gilet de sauvetage','une machine à remonter le temps','un chef cuisinier en colère','une pastèque',
'un tas de feuilles mortes','un cours de théâtre','un moustique à 3 heures du matin','mon pire selfie','une raclette','un violon désaccordé',
'un raz-de-marée de photocopies','un nain de jardin','une chorale de chats','un ventilateur trop puissant','un caleçon à fleurs','mes parents qui dansent',
'une poignée de confettis','un sabre laser en plastique','une partie de cartes qui dure six heures','un boomerang qui ne revient pas','une piscine de gélatine','un hamster astronaute'
];
const MAIN=7,MIN=3,MAX=10;
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const graine=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
const melanger=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const trous=q=>QUESTIONS[q].split('___').length-1;
const maj=t=>t.charAt(0).toUpperCase()+t.slice(1);
/* une réponse : indice d'une carte, ou texte écrit par le joueur */
const LIBRE=80;
const texte=x=>typeof x==='string'?x:REPONSES[x];
const propre=t=>String(t||'').replace(/\s+/g,' ').trim().replace(/\.+$/,'').slice(0,LIBRE);
/* phrase complétée en HTML : rep = réponses (indices ou textes ; null = trou encore vide) */
function phrase(q,rep){
  const parts=QUESTIONS[q].split('___');let h='';
  parts.forEach((p,i)=>{
    h+=esc(p);if(i===parts.length-1)return;
    const a=rep&&rep[i]!=null?texte(rep[i]):null;
    if(a==null){h+='<span class="bo-trou">______</span>';return;}
    const debut=!h.trim()||/[.!?«]\s*$/.test(p);
    h+=`<b class="bo-mot">${esc(debut?maj(a):a)}</b>`;
  });
  return h;
}

/* ---------- moteur ---------- */
function nouvelle(o){
  const r=graine(o.g),n=o.names.length;
  const G={g:o.g,r:0,n,names:o.names.slice(),score:o.names.map(()=>0),cible:o.cible||7,sur:!!o.sur,rng:r,
    qp:melanger(QUESTIONS.map((_,i)=>i),r),ap:melanger(REPONSES.map((_,i)=>i),r),def:[],
    hands:o.names.map(()=>[]),juge:Math.floor(r()*n),fini:false,histo:[]};
  for(let k=0;k<MAIN;k++)for(let p=0;p<n;p++)G.hands[p].push(tirer(G));
  manche(G);
  return G;
}
function tirer(G){if(!G.ap.length){G.ap=melanger(G.def,G.rng);G.def=[];}return G.ap.pop();}
function manche(G){
  if(!G.qp.length)G.qp=melanger(QUESTIONS.map((_,i)=>i),G.rng);
  G.r++;G.q=G.qp.pop();G.k=trous(G.q);G.jeu={};G.phase='jouer';G.gagnant=null;
  G.pioche=G.sur?Array.from({length:G.k},()=>tirer(G)):null;
  /* ordre d'affichage des réponses, le même partout (-1 = la pioche) */
  G.ordre=melanger([...G.names.map((_,p)=>p).filter(p=>p!==G.juge),...(G.sur?[-1]:[])],G.rng);
}
const joueurs=G=>G.names.map((_,p)=>p).filter(p=>p!==G.juge);
const reste=G=>joueurs(G).filter(p=>!G.jeu[p]);
const rep=(G,p)=>p<0?G.pioche:G.jeu[p];
function jouer(G,p,c){
  if(!G||G.phase!=='jouer'||p===G.juge||!(p>=0&&p<G.n)||G.jeu[p]||!Array.isArray(c)||c.length!==G.k)return false;
  /* une carte de sa main, ou une réponse écrite (elle ne coûte pas de carte) */
  const ok=x=>typeof x==='string'?!!propre(x):G.hands[p].includes(x);
  const cartes=c.filter(x=>typeof x!=='string');
  if(new Set(cartes).size!==cartes.length||!c.every(ok))return false;
  G.jeu[p]=c.map(x=>typeof x==='string'?propre(x):x);G.hands[p]=G.hands[p].filter(x=>!cartes.includes(x));
  if(!reste(G).length)G.phase='juger';
  return true;
}
function juger(G,p){
  if(!G||G.phase!=='juger'||!(p===-1?G.sur:G.jeu[p]))return false;
  G.gagnant=p;G.phase='bilan';
  if(p>=0)G.score[p]++;
  G.histo.unshift({q:G.q,rep:rep(G,p),qui:p});
  if(p>=0&&G.score[p]>=G.cible){G.phase='fin';G.fini=true;}
  return true;
}
function suite(G){
  if(!G||G.phase!=='bilan')return false;
  for(const p of joueurs(G)){for(const c of G.jeu[p])if(typeof c!=='string')G.def.push(c);while(G.hands[p].length<MAIN)G.hands[p].push(tirer(G));}
  if(G.pioche)G.def.push(...G.pioche);
  G.juge=(G.juge+1)%G.n;manche(G);return true;
}

/* ---------- au salon ---------- */
function salonVide(){return {phase:'salon',joueurs:[],G:null,qui:[],parties:0};}
function inscrits(S){return S.joueurs.map((j,p)=>({j,p})).filter(x=>x.j&&x.j.nom&&!x.j.ecran&&!x.j.regarde).map(x=>x.p);}
function manque(S){
  const n=inscrits(S).length;
  if(n<MIN)return `Il faut au moins ${MIN} joueurs (${n} pour l’instant).`;
  if(n>MAX)return `${MAX} joueurs au plus : ${n-MAX} doivent choisir « Je regarde seulement ».`;
  return '';
}
const indice=(S,place)=>S.qui.indexOf(place);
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
      S.G=nouvelle({g:String(d.g),names:S.qui.map(q=>S.joueurs[q].nom),cible:[5,7,10].includes(+d.cible)?+d.cible:7,sur:d.sur!==false});
      S.phase='jeu';S.parties++;
      break;
    }
    case 'salon':S.phase='salon';S.G=null;S.qui=[];break;
    default:{
      const G=S.G;if(!G||S.phase!=='jeu')return;
      /* tout le monde (télé comprise) peut passer à la manche suivante */
      if(d.t==='suite'){if(d.r===G.r)suite(G);return;}
      const i=indice(S,p);if(i<0||d.r!==G.r)return;
      if(d.t==='jo')jouer(G,i,d.c);
      else if(d.t==='ch'&&i===G.juge)juger(G,d.p);
    }
  }
}
return {QUESTIONS,REPONSES,MAIN,MIN,MAX,LIBRE,esc,graine,trous,maj,phrase,texte,propre,
  nouvelle,joueurs,reste,rep,jouer,juger,suite,salonVide,inscrits,manque,indice,appliquer};
})();
