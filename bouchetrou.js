{
/* Bouche-Trou : jeu d'ambiance original de phrases à trous, pensé pour les ados (dès 14 ans).
   À chaque manche, un juge lit une carte Question qui contient un ou deux trous « ___ ».
   Les autres choisissent en secret, dans leur main de 7 cartes Réponse, celle qui fera le plus rire.
   Le juge découvre les phrases complétées sans savoir qui les a écrites et choisit sa préférée : +1 point.
   Deux façons de jouer : un seul appareil qu'on se passe (écran caché), ou chacun son téléphone (reseau.js).
   À distance, l'hôte (place 0) envoie une graine : chaque appareil en tire les mêmes paquets et les mêmes mains,
   puis applique les coups {t:'jo'} (réponse), {t:'ch'} (choix du juge) et {t:'suite'} (manche suivante). */
const QUESTIONS=[
'Le pire cadeau d’anniversaire : ___.','Ce matin, le CPE m’a convoqué à cause de ___.','Nouvelle épreuve au brevet : ___.',
'Mon secret pour réussir un contrôle de maths : ___.','Ce qui se cache vraiment au fond de mon casier : ___.','À la cantine aujourd’hui : ___ à la sauce ___.',
'Le nouveau défi à la mode sur les réseaux : ___.','Ma mère a trouvé ___ dans ma chambre.','Le prof de sport nous a fait faire ___ pendant deux heures.',
'Pourquoi je suis en retard ? À cause de ___.','Le prochain film de super-héros : ___ contre ___.','Ce qui rend une soirée pyjama inoubliable : ___.',
'Mon talent caché : ___.','Mon crush m’a bloqué à cause de ___.','La vraie raison de la disparition des dinosaures : ___.',
'À 3 heures du matin, quelqu’un a envoyé ___ dans le groupe de la classe.','Mon père essaie d’être cool en parlant de ___.','Le wifi a coupé. Il ne me reste plus que ___.',
'___ : c’est mon mot de passe.','Sujet de l’oral de français : « ___, une tragédie moderne ».','En voyage scolaire, il ne faut surtout pas oublier ___.',
'Le principal annonce fièrement l’arrivée de ___ au collège.','Ce qui me fait pleurer à chaque fois : ___.','Le nouveau parfum de chips : ___.',
'Ma grand-mère a découvert ___ et elle ne s’arrête plus.','Si j’étais président, je rendrais ___ obligatoire.','Ma story du jour : moi, ___ et ___.',
'La meilleure excuse pour ne pas rendre un devoir : ___.','Au fond du bus scolaire, il y a toujours ___.','Le superpouvoir le plus nul du monde : ___.',
'Le prochain jeu vidéo à succès : « Simulateur de ___ ».','Ce que je fais vraiment quand je dis « je révise » : ___.','Mon horoscope de la semaine : méfiez-vous de ___.',
'Les extraterrestres sont venus sur Terre uniquement pour ___.','___ : c’est la seule chose qui me fait lever le matin.','Appréciation du conseil de classe : « Trop distrait par ___ ».',
'La vidéo la plus vue de l’année parle de ___.','Nouveau sport aux Jeux olympiques : ___.','Ma chambre sent ___.',
'À la récré, j’ai échangé ___ contre ___.','Le pire endroit pour un premier rendez-vous : ___.','La phrase qui fait peur : « Il faut qu’on parle de ___ ».',
'La recette secrète de mamie : ___ et beaucoup d’amour.','Ce que la prof d’anglais transporte vraiment dans son sac : ___.','Dans vingt ans, je serai célèbre grâce à ___.',
'Ce qui a fait rire toute la classe pendant l’interro : ___.','Le titre de mon autobiographie : « ___ ».','Le pire tatouage possible : ___.',
'Une étude scientifique prouve que ___ rend plus intelligent.','Quand je m’ennuie en cours, je pense à ___.','Le nouvel emoji qu’on attendait tous : ___.',
'Ma première fois à la piscine municipale s’est terminée par ___.','___ : la nouvelle tendance mode de la rentrée.','Dernier message de mon petit frère : « Maman, ___ ! »',
'La fête de fin d’année a dérapé à cause de ___.','Mon animal de compagnie idéal : ___.','Ce qui m’a empêché de dormir cette nuit : ___.',
'L’objet le plus utile pour survivre aux zombies : ___.','La photo de classe est ratée à cause de ___.','Le surnom secret du prof d’histoire : ___.',
'Dans leur groupe de discussion, les profs parlent surtout de ___.','Ce que j’ai promis à la cantinière pour avoir du rab : ___.','Le stage de 3e le plus bizarre : chez un spécialiste de ___.',
'Ma playlist pour faire le ménage : que des chansons sur ___.','Le meilleur moyen de se faire des amis le jour de la rentrée : ___.','Nouveau club du mercredi après-midi : le club de ___.',
'J’ai perdu mon téléphone dans ___.','___ + ___ = l’amour.','Le bruit bizarre au fond de la classe ? C’était ___.',
'Mon pire cauchemar : ___ en plein cours.','Ce que je ne dirai jamais à mes parents : ___.','Le nouveau goût de dentifrice : ___.',
'Règle numéro 1 de notre bande : jamais de ___.','Mon plan pour devenir riche : ___.','Documentaire animalier de ce soir : « La vie secrète de ___ ».',
'Ce qui gâche un long trajet en voiture avec la famille : ___.','Le dernier objet confisqué par la prof : ___.','En sortant du cinéma, tout le monde parlait de ___.',
'Le pire costume d’Halloween : ___.','Le conseil de mon grand frère pour le lycée : ___.','Le pire bruit à entendre en pleine nuit : ___.',
'___ : voilà pourquoi je suis privé de sortie.','Au menu de Noël cette année : ___ farci à ___.','Le rêve secret de mon chat : ___.',
'Au lycée, je ne pourrai pas vivre sans ___.','La raison du carton rouge au match : ___.','Ce qu’on trouve au dernier rang du cinéma : ___.',
'Ce qui rend la prof de SVT si joyeuse : ___.','La fin de la série était nulle : tout ça pour ___.','Projet de techno : construire ___ avec ___.',
'Pour mes 16 ans, je veux ___.','Au lieu d’un soda, le distributeur m’a donné ___.','Le souvenir du voyage en Angleterre : ___.',
'Nouveau métier qui recrute : dresseur de ___.','La légende raconte que dans les toilettes du deuxième étage vit ___.','Mon vrai problème dans la vie : ___.',
'Selon mes parents, la cause de tous mes malheurs : ___.','___ ? Non merci, je suis végétarien.','Ce qui est arrivé pendant mon exposé : ___.',
'Le nouveau numéro du cirque : ___ sur un monocycle.','Le pire moment pour éternuer : ___.','Nouvelle émission de télé-réalité : ___ chez ___.',
'Le collège a fermé une journée à cause de ___.','Ce que j’ai gagné à la tombola de la kermesse : ___.','Je ne sors jamais sans ___.',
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
const MAIN=7,NOMS=['Alice','Bruno','Chloé','David','Emma','Farid','Gaëlle','Hugo','Inès','Jules'];
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const graine=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
const melanger=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const trous=q=>QUESTIONS[q].split('___').length-1;
const maj=t=>t.charAt(0).toUpperCase()+t.slice(1);
/* phrase complétée : rep = liste d'indices de réponses (ou null pour un trou encore vide) */
function phrase(q,rep){
  const parts=QUESTIONS[q].split('___');let h='';
  parts.forEach((p,i)=>{
    h+=esc(p);if(i===parts.length-1)return;
    const a=rep&&rep[i]!=null?REPONSES[rep[i]]:null;
    if(a==null){h+='<span class="bo-trou">______</span>';return;}
    const debut=!h.trim()||/[.!?«]\s*$/.test(p);
    h+=`<b class="bo-mot">${esc(debut?maj(a):a)}</b>`;
  });
  return h;
}
const root=document.getElementById('bo-app');
root.innerHTML=`<style>
#bo-app [hidden]{display:none!important}
.bo-q{background:#2b1d3a;color:#fff;border-radius:16px;padding:18px 20px 30px;font:800 clamp(19px,2.6vw,26px)/1.35 "Baloo 2",sans-serif;position:relative;box-shadow:0 10px 20px -12px #000a;margin:0 0 12px}
.bo-q::after{content:"Bouche-Trou";position:absolute;right:14px;bottom:8px;font:700 12px Nunito,sans-serif;color:#ffd23f;opacity:.85}
.bo-q .bo-trou{color:#ffd23f;letter-spacing:1px}
.bo-q .bo-mot{color:#ffd23f}
.bo-q.petit{font-size:17px;padding:12px 16px 24px}
.bo-main{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px;margin:12px 0}
.bo-c{position:relative;min-height:118px;text-align:left;border:3px solid #e6dcc8;border-radius:14px;background:#fffaf0;color:#1f1a24;font:800 16px/1.25 Nunito,sans-serif;padding:12px 12px 26px;cursor:pointer;box-shadow:0 6px 12px -8px #0007;transition:transform .12s}
.bo-c::after{content:"Bouche-Trou";position:absolute;left:12px;bottom:7px;font-size:10px;font-weight:700;color:#a3927a}
.bo-c:hover{transform:translateY(-3px)}
.bo-c.on{border-color:#e9a400;background:#fff3c4}
.bo-c .bo-n{position:absolute;top:-10px;right:-8px;width:28px;height:28px;border-radius:50%;background:#e9a400;color:#1f1a24;font:800 16px/28px "Baloo 2",sans-serif;text-align:center}
.bo-props{display:grid;gap:10px;margin:12px 0}
.bo-p{display:block;width:100%;text-align:left;border:3px solid var(--line);border-radius:14px;background:var(--bg);color:var(--ink);font:700 18px/1.35 Nunito,sans-serif;padding:12px 14px}
button.bo-p{cursor:pointer}
.bo-p .bo-mot{color:light-dark(#9a5b00,#ffd23f)}
.bo-p.on{border-color:#e9a400;background:light-dark(#fff3c4,#3a3020)}
.bo-p.gagne{border-color:#2a9d4b;background:light-dark(#e2f5e7,#1d3a26)}
.bo-p small{display:block;color:var(--mut);font-size:14px;margin-top:4px}
.bo-sc{display:grid;gap:4px;margin:0;padding:0;list-style:none}
.bo-sc li{display:flex;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:10px;border:1px solid var(--line);font-weight:700}
.bo-sc li.juge{border-color:#e9a400}
.bo-sc li .bo-tag{font-size:12px;font-weight:800;color:#9a5b00;background:#ffe9a8;border-radius:8px;padding:1px 6px;margin-left:6px}
.bo-sc li.fait::before{content:"✓ ";color:#2a9d4b}
.bo-act{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.bo-attente{color:var(--mut);font-weight:700}
</style>
<div class="ctl">
  <select id="bo-mode" aria-label="Façon de jouer"><option value="un">À plusieurs sur cet écran</option><option value="net">À distance, chacun son téléphone</option></select>
  <select id="bo-n" aria-label="Nombre de joueurs">${[3,4,5,6,7,8,9,10].map(n=>`<option value="${n}"${n===5?' selected':''}>${n} joueurs</option>`).join('')}</select>
  <select id="bo-cible" aria-label="Points pour gagner"><option value="5">Gagné à 5 points</option><option value="7" selected>Gagné à 7 points</option><option value="10">Gagné à 10 points</option></select>
  <label class="chk"><input type="checkbox" id="bo-sur" checked> Réponse surprise de la pioche</label>
</div>
<div id="bo-net" hidden></div>
<div class="d-wrap"><div class="d-main" id="bo-zone"></div><div class="d-side" id="bo-side"></div></div>`;
const $=id=>document.getElementById(id);
let G=null,net=null,vu=-1,sel=[],choix=null,replay=false;
const salle=()=>$('bo-mode').value==='net'&&net&&net.salle;
const moi=()=>{const s=salle();return s?s.place:-1;};

/* ---------- moteur (identique sur tous les appareils) ---------- */
function nouvellePartie(o){
  const r=graine(o.g);
  G={g:o.g,r:0,n:o.names.length,names:o.names.slice(),score:o.names.map(()=>0),cible:o.cible||7,sur:!!o.sur,rng:r,
    qp:melanger(QUESTIONS.map((_,i)=>i),r),ap:melanger(REPONSES.map((_,i)=>i),r),def:[],
    hands:o.names.map(()=>[]),juge:Math.floor(r()*o.names.length),fini:false,histo:[]};
  for(let k=0;k<MAIN;k++)for(let p=0;p<G.n;p++)G.hands[p].push(tirer());
  manche();
}
function tirer(){if(!G.ap.length){G.ap=melanger(G.def,G.rng);G.def=[];}return G.ap.pop();}
function manche(){
  if(!G.qp.length)G.qp=melanger(QUESTIONS.map((_,i)=>i),G.rng);
  G.r++;G.q=G.qp.pop();G.k=trous(G.q);G.jeu={};G.phase='jouer';G.gagnant=null;
  G.pioche=G.sur?Array.from({length:G.k},tirer):null;
  /* ordre d'affichage des réponses, le même partout */
  G.ordre=melanger([...G.names.map((_,p)=>p).filter(p=>p!==G.juge),...(G.sur?[-1]:[])],G.rng);
}
const joueurs=()=>G.names.map((_,p)=>p).filter(p=>p!==G.juge);
const reste=()=>joueurs().filter(p=>!G.jeu[p]);
function jouer(p,c){
  if(!G||G.phase!=='jouer'||p===G.juge||G.jeu[p]||!Array.isArray(c)||c.length!==G.k)return false;
  if(new Set(c).size!==c.length||!c.every(x=>G.hands[p].includes(x)))return false;
  G.jeu[p]=c.slice();G.hands[p]=G.hands[p].filter(x=>!c.includes(x));
  if(!reste().length)G.phase='juger';
  return true;
}
function juger(p){
  if(!G||G.phase!=='juger'||!(p===-1?G.sur:G.jeu[p]))return false;
  G.gagnant=p;G.phase='bilan';
  if(p>=0)G.score[p]++;
  G.histo.unshift({q:G.q,rep:p<0?G.pioche:G.jeu[p],qui:p});
  if(p>=0&&G.score[p]>=G.cible){G.phase='fin';G.fini=true;finPartie(p);}
  return true;
}
function suite(){
  if(!G||G.phase!=='bilan')return false;
  for(const p of joueurs()){for(const c of G.jeu[p])G.def.push(c);while(G.hands[p].length<MAIN)G.hands[p].push(tirer());}
  if(G.pioche)G.def.push(...G.pioche);
  G.juge=(G.juge+1)%G.n;manche();return true;
}
function finPartie(p){
  if(replay)return;
  const s=salle();
  if(window.Profil)Profil.fin('blancmanger',s?(p===s.place?'g':'p'):null,{});
  if(window.Tournoi&&!s)Tournoi.signaler('blancmanger',{places:G.names.map((nom,i)=>({nom,score:G.score[i]})),gagnant:p});
}

/* ---------- affichage ---------- */
const nom=p=>p===-1?'La pioche':G.names[p];
function cote(){
  const z=$('bo-side');
  if(!G){z.innerHTML=`<div class="b-info"><b>Comment on joue</b><p style="margin:6px 0 0">À chaque manche, un juge lit la carte Question. Les autres bouchent le trou avec la carte Réponse la plus drôle de leur main. Le juge choisit sa phrase préférée sans savoir qui l’a écrite : un point pour son auteur.</p></div>`;return;}
  z.innerHTML=`<ul class="bo-sc">${G.names.map((n,p)=>`<li class="${p===G.juge?'juge':''}${G.phase==='jouer'&&G.jeu[p]?' fait':''}"><span>${esc(n)}${p===G.juge?'<span class="bo-tag">juge</span>':''}</span><b>${G.score[p]}</b></li>`).join('')}</ul>
    <p class="b-info" style="margin:0">Manche ${G.r} · premier à ${G.cible} points${G.sur?' · réponse surprise de la pioche':''}</p>
    ${salle()?'':'<button class="btn alt" id="bo-quit">Revenir aux joueurs</button>'}`;
  const q=$('bo-quit');if(q)q.onclick=()=>{G=null;vu=-1;dessiner();};
}
function dessiner(){
  cote();
  const z=$('bo-zone'),s=salle();
  if($('bo-mode').value==='net'){
    if(!s||!s.pret||!G){z.innerHTML=`<h3>Bouche-Trou à distance</h3><p>Chacun joue sur son téléphone : créez la partie ci-dessus, puis envoyez le lien ou le code aux autres. La partie démarre quand tout le monde est là.</p>`;return;}
    return vueReseau(z,s.place);
  }
  if(!G)return reglages(z);
  vueEcran(z);
}
function reglages(z){
  const n=+$('bo-n').value,old=[...document.querySelectorAll('#bo-noms .d-in')].map(i=>i.value);
  z.innerHTML=`<h3>Qui joue ? (3 à 10 joueurs)</h3><div id="bo-noms">${Array.from({length:n},(_,i)=>`<input class="d-in" maxlength="14" value="${esc(old[i]||NOMS[i])}" aria-label="Joueur ${i+1}">`).join('')}</div>
    <p>On se passe l’appareil : chacun regarde ses cartes en secret quand c’est son tour.</p>
    <div class="bo-act"><button class="btn" id="bo-go">Commencer</button></div>
    <div class="bo-q petit" aria-hidden="true">${phrase(0,[REPONSES.indexOf('un hérisson en colère')])}</div>`;
  $('bo-go').onclick=()=>{
    const names=[...document.querySelectorAll('#bo-noms .d-in')].map((i,k)=>i.value.trim()||NOMS[k]);
    nouvellePartie({g:Math.random().toString(36).slice(2),names,cible:+$('bo-cible').value,sur:$('bo-sur').checked});vu=-1;sel=[];choix=null;dessiner();
  };
}
/* carte question + main pour choisir */
function main(z,p,titre){
  z.innerHTML=`<h3>${titre}</h3><div class="bo-q" id="bo-qc">${phrase(G.q,sel)}</div>
    <p class="d-lab">${G.k>1?`Choisissez ${G.k} cartes, dans l’ordre des trous.`:'Choisissez la carte qui bouche le trou.'}</p>
    <div class="bo-main">${G.hands[p].map(c=>{const i=sel.indexOf(c);return `<button class="bo-c${i>=0?' on':''}" data-c="${c}">${esc(maj(REPONSES[c]))}${i>=0&&G.k>1?`<span class="bo-n">${i+1}</span>`:''}</button>`;}).join('')}</div>
    <div class="bo-act"><button class="btn" id="bo-ok"${sel.length===G.k?'':' disabled'}>Valider ma réponse</button>${sel.length?'<button class="btn alt" id="bo-eff">Effacer</button>':''}</div>`;
  z.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{
    const c=+b.dataset.c,i=sel.indexOf(c);
    if(i>=0)sel.splice(i,1);else if(G.k===1)sel=[c];else if(sel.length<G.k)sel.push(c);
    main(z,p,titre);
  });
  const e=$('bo-eff');if(e)e.onclick=()=>{sel=[];main(z,p,titre);};
  $('bo-ok').onclick=()=>{
    const c=sel.slice();sel=[];
    const s=salle();
    if(jouer(p,c)){if(s)s.envoyer({t:'jo',r:G.r,c});vu=-1;}
    dessiner();
  };
}
function propositions(z,peutChoisir,entete){
  const lignes=G.ordre.map((p,i)=>`<${peutChoisir?'button':'div'} class="bo-p${choix===p?' on':''}" data-p="${p}">${phrase(G.q,p<0?G.pioche:G.jeu[p])}</${peutChoisir?'button':'div'}>`).join('');
  z.innerHTML=`${entete}<div class="bo-props">${lignes}</div>${peutChoisir?`<div class="bo-act"><button class="btn" id="bo-vote"${choix==null?' disabled':''}>Cette phrase gagne</button></div>`:''}`;
  if(!peutChoisir)return;
  z.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{choix=+b.dataset.p;propositions(z,true,entete);});
  $('bo-vote').onclick=()=>{const p=choix;choix=null;const s=salle();if(juger(p)&&s)s.envoyer({t:'ch',r:G.r,p});dessiner();};
}
function bilan(z){
  const g=G.gagnant,fin=G.phase==='fin';
  const lignes=G.ordre.map(p=>`<div class="bo-p${p===g?' gagne':''}">${phrase(G.q,p<0?G.pioche:G.jeu[p])}<small>${p===g?'★ ':''}${esc(nom(p))}</small></div>`).join('');
  const titre=g<0?'La pioche gagne la manche ! Personne ne marque, quelle honte.':`${esc(G.names[g])} marque un point !`;
  z.innerHTML=`<h3>${titre}</h3>${fin?`<p class="d-big">Partie terminée : ${esc(G.names[g])} gagne la partie avec ${G.score[g]} points !</p>`:''}
    <div class="bo-props">${lignes}</div>
    <div class="bo-act">${fin?(!salle()||moi()===0?'<button class="btn" id="bo-encore">Rejouer</button>':'<span class="bo-attente">L’hôte de la partie peut relancer une partie.</span>'):'<button class="btn" id="bo-suite">Manche suivante</button>'}</div>`;
  const b=$('bo-suite');if(b)b.onclick=()=>{const s=salle(),r=G.r;if(suite()&&s)s.envoyer({t:'suite',r});vu=-1;dessiner();};
  const e=$('bo-encore');if(e)e.onclick=()=>{const s=salle();if(s){envoyerDepart(s);return;}nouvellePartie({g:Math.random().toString(36).slice(2),names:G.names,cible:G.cible,sur:G.sur});vu=-1;dessiner();};
}
/* un seul écran : on se passe l'appareil */
function vueEcran(z){
  if(G.phase==='jouer'){
    const p=reste()[0];
    if(vu!==p){
      z.innerHTML=`<p class="d-lab">Manche ${G.r} · juge : ${esc(G.names[G.juge])}</p><div class="bo-q">${phrase(G.q)}</div>
        <div class="d-hide" style="min-height:180px"><h3>Passez l’appareil à ${esc(G.names[p])}</h3><p>Les autres ne regardent pas l’écran.</p><button class="btn" id="bo-moi">C’est moi, ${esc(G.names[p])}</button></div>`;
      $('bo-moi').onclick=()=>{vu=p;sel=[];dessiner();};return;
    }
    return main(z,p,`${esc(G.names[p])}, à vous de boucher le trou`);
  }
  if(G.phase==='juger'){
    if(vu!==G.juge){
      z.innerHTML=`<div class="d-hide"><h3>Tout le monde a joué !</h3><p>Passez l’appareil au juge, ${esc(G.names[G.juge])}. Il lit les phrases à voix haute, puis choisit sa préférée.</p><button class="btn" id="bo-moi">C’est moi, ${esc(G.names[G.juge])}</button></div>`;
      $('bo-moi').onclick=()=>{vu=G.juge;choix=null;dessiner();};return;
    }
    return propositions(z,true,`<h3>${esc(G.names[G.juge])}, lisez les phrases à voix haute et choisissez la meilleure</h3>`);
  }
  bilan(z);
}
/* à distance : chacun son appareil */
function vueReseau(z,me){
  if(G.phase==='jouer'){
    if(me===G.juge)return void(z.innerHTML=`<h3>Vous êtes le juge de cette manche</h3><div class="bo-q">${phrase(G.q)}</div><p class="bo-attente">Lisez la question à voix haute. Les autres choisissent leur réponse : encore ${reste().length} sur ${G.n-1}.</p>`);
    if(G.jeu[me])return void(z.innerHTML=`<h3>Réponse envoyée</h3><div class="bo-q">${phrase(G.q,G.jeu[me])}</div><p class="bo-attente">On attend ${reste().map(p=>esc(G.names[p])).join(', ')}.</p>`);
    return main(z,me,`Juge : ${esc(G.names[G.juge])}. Bouchez le trou !`);
  }
  if(G.phase==='juger'){
    if(me===G.juge)return propositions(z,true,'<h3>Lisez les phrases à voix haute et choisissez la meilleure</h3>');
    return propositions(z,false,`<h3>${esc(G.names[G.juge])} choisit sa phrase préférée…</h3>`);
  }
  bilan(z);
}

/* ---------- à distance ---------- */
function envoyerDepart(s){
  const d={t:'go',g:Math.random().toString(36).slice(2)+Date.now().toString(36)};
  coupReseau(d,0);s.envoyer(d);
}
function coupReseau(d,place){
  const s=salle();if(!s)return;
  if(d.t==='go'){
    if(place!==0||!d.g)return;
    const o=s.opts||{};
    nouvellePartie({g:d.g,names:Array.from({length:s.places},(_,p)=>p===s.place?'Vous':s.nom(p)),cible:+o.cible||7,sur:o.sur!==false});
    vu=-1;sel=[];choix=null;
  }
  else if(!G)return;
  else if(d.t==='jo'){if(d.r===G.r)jouer(place,d.c);}
  else if(d.t==='ch'){if(d.r===G.r&&place===G.juge)juger(d.p);}
  else if(d.t==='suite'){if(d.r===G.r)suite();}
  if(!replay)dessiner();
}
net=Reseau.brancher($('bo-mode'),$('bo-net'),{vue:'blancmanger',
  get places(){return +$('bo-n').value||5;},
  opts:()=>({cible:+$('bo-cible').value,sur:$('bo-sur').checked}),
  entree:()=>{G=null;dessiner();},
  debut:s=>{
    const o=s.opts||{};$('bo-n').value=String(s.places);if(o.cible)$('bo-cible').value=String(o.cible);$('bo-sur').checked=o.sur!==false;
    G=null;replay=true;
    /* le journal est rejoué juste après : on redessine une fois à la fin */
    setTimeout(()=>{replay=false;if(s.place===0&&!G)envoyerDepart(s);dessiner();},0);
    dessiner();
  },
  coup:(d,place)=>coupReseau(d,place),
  fin:()=>{if($('bo-mode').value==='net'){G=null;$('bo-mode').value='un';$('bo-net').hidden=true;dessiner();}}
});
/* noms à jour quand les joueurs arrivent */
setInterval(()=>{const s=salle();if(!s||!G||!s.pret)return;let ch=false;for(let p=0;p<G.n;p++){const n=p===s.place?'Vous':s.nom(p);if(G.names[p]!==n){G.names[p]=n;ch=true;}}if(ch)dessiner();},2000);
$('bo-mode').addEventListener('change',()=>{G=null;vu=-1;dessiner();});
$('bo-n').addEventListener('change',()=>{if($('bo-mode').value!=='net'&&!G)dessiner();});
for(const id of ['bo-cible','bo-sur'])$(id).addEventListener('change',()=>{if(G&&!salle()){G.cible=+$('bo-cible').value;cote();}});
window.__bouchetrou={QUESTIONS,REPONSES,get G(){return G;}};
dessiner();
}
