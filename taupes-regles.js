/* Les Taupes : ce que partagent le jeu sur un écran (taupes.js), l'écran télé (tv.html)
   et les téléphones-manettes (manette.html) : la liste de mots, le tirage d'une partie,
   et les règles de la partie « salon » où chaque joueur joue sur son téléphone. */
window.TaupesRegles=(()=>{
/* mots à plusieurs sens de préférence : ce sont eux qui font les bons indices */
const MOTS=('abeille,accord,agent,aiguille,aile,air,alpes,ambulance,ampoule,ancre,ange,anneau,araignée,arbre,arc,argent,armée,as,astronaute,atlas,atout,aube,avion,avocat,bague,baguette,baleine,balle,ballon,banane,banc,bande,banque,bar,barbe,barre,base,bateau,bâton,batterie,berger,bête,beurre,bibliothèque,bière,billet,biscuit,blanc,bloc,bombe,bonnet,botte,bouche,bouchon,bougie,boule,bouquet,bourse,bouteille,bouton,branche,bras,brique,brosse,bulle,bureau,but,cabinet,câble,cactus,cadre,café,caisse,calendrier,camembert,camp,canard,canne,canon,capitale,carotte,carreau,carte,casino,casque,cellule,centre,cercle,cerf,cerise,chaîne,chaise,chambre,champ,champagne,chance,chapeau,charge,chat,château,chef,chemise,chêne,cheval,chevalier,chien,chocolat,chou,cinéma,cirque,ciseaux,citron,clé,client,cloche,clou,club,cochon,code,cœur,col,colle,colonne,comète,commande,compas,concert,coq,coquille,corde,corne,corps,costume,côte,coton,coup,couple,cour,couronne,courrier,course,couteau,craie,crème,crochet,croix,cuisine,cycle,dame,dé,défense,dent,désert,diamant,dinosaure,disque,docteur,doigt,dragon,drapeau,eau,échelle,éclair,école,écran,écureuil,église,élan,éléphant,enveloppe,épée,épine,espion,essence,étoile,face,fantôme,fer,ferme,feu,feuille,fil,filet,film,flèche,fleur,flûte,fontaine,forêt,fort,fourchette,fraise,france,fromage,fuite,fusée,garde,gare,gâteau,gauche,géant,glace,gland,gorge,goutte,grain,grenade,grue,guerre,guide,hélicoptère,herbe,héros,hiver,hôpital,horloge,hôtel,huile,île,indien,jardin,jet,jeu,jour,journal,jumelles,jupiter,kangourou,lait,lampe,lancer,langue,lapin,laser,lettre,licorne,lien,lime,ligne,lion,lit,livre,loi,londres,loup,lumière,lune,lunettes,machine,main,maison,maître,manche,manteau,marche,marché,mariage,marque,masque,match,mémoire,mer,mercure,mère,meurtre,miel,mine,miroir,mode,moineau,monnaie,montagne,montre,mort,moteur,moule,mouche,mousse,mouton,mur,musique,neige,nez,nid,noir,note,nuit,œil,œuf,oiseau,olive,ombre,opéra,or,orange,ordre,oreille,os,ours,page,paille,pain,palais,palme,panier,papier,papillon,parachute,parapluie,paris,partie,passe,patron,pêche,peintre,pendule,perle,phare,piano,pied,pierre,pile,pilote,pin,pingouin,pion,pirate,piste,place,plage,plan,plante,plaque,plat,plume,poche,poêle,poids,point,poisson,police,pomme,pompe,pont,port,porte,poste,poule,poupée,prince,prison,pyramide,quartier,queue,radio,raisin,rame,rat,rayon,reine,remise,renard,requin,restaurant,rideau,robe,robot,roche,roi,rome,rose,roue,rouge,ruban,sable,sac,salle,sapin,satellite,sauce,saut,scène,science,secret,selle,serpent,serveur,siège,singe,sirène,ski,soldat,soleil,sorcière,souris,source,sous-marin,stade,station,statue,sucre,table,tableau,tache,talon,tambour,tank,tapis,taupe,taxi,télescope,temple,temps,tennis,terre,tête,théâtre,tigre,timbre,titre,toile,tomate,tonneau,tortue,tour,train,trait,trésor,triangle,trompe,trou,tube,tuile,tuyau,univers,usine,vache,vague,vaisseau,valet,vampire,vapeur,vase,vent,ver,verre,veste,vie,vin,violon,virus,vis,voile,voiture,vol,volant,volcan,zèbre,zéro').split(',');
const alea=g=>()=>{g|=0;g=g+0x6D2B79F5|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const melanger=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};

/* la partie tient tout entière dans son code (1000 à 99999) : mêmes mots et même carte secrète partout */
function tirage(code){
  const r=alea(code*2654435761);
  const mots=melanger(MOTS.slice(),r).slice(0,25);
  const premier=r()<.5?'r':'b';
  const cle=melanger([...Array(premier==='r'?9:8).fill('r'),...Array(premier==='b'?9:8).fill('b'),...Array(7).fill('n'),'x'],r);
  return {code,mots,cle,premier};
}

const EQ={r:'Rouge',b:'Bleue'},AUTRE={r:'b',b:'r'};
const forme=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();

/* ---------- partie « salon » : une télé (ou aucune) et un téléphone par joueur ----------
   Tout l'état se déduit du journal des coups du relais (api/salle.php) : chaque appareil
   rejoue les mêmes coups dans le même ordre et arrive au même état. Un coup qui ne respecte
   pas les règles (pas son tour, mauvaise équipe…) est simplement ignoré partout.
   Coups : ecran · equipe{e,role} · hasard{g} · lancer{g} · indice{mot,n} · vise{i} · touche{i} · passer · salon */
function salonVide(){return {joueurs:[],phase:'salon',G:null,parties:0,n:0};}
function joueur(S,p){return S.joueurs[p]||(S.joueurs[p]={nom:'Joueur '+(p+1),e:null,role:'agent',ecran:false});}
const joueursEquipe=(S,e,role)=>S.joueurs.map((j,p)=>({...j,p})).filter(j=>j&&!j.ecran&&j.e===e&&(!role||j.role===role));
function manque(S){
  const m=[];
  for(const e of ['r','b']){
    if(!joueursEquipe(S,e,'chef').length)m.push('un chef '+(e==='r'?'rouge':'bleu'));
  }
  return m;
}
const restants=(G,e)=>G.cle.filter((c,i)=>c===e&&!G.vu[i]).length;
/* les agents jouent sur la télé (télécommande) ; ceux qui ont rejoint avec leur téléphone peuvent aussi jouer depuis celui-ci */
const devine=(j,G)=>j.ecran||(j.e===G.tour&&j.role==='agent');
function changer(G,pourquoi){G.tour=AUTRE[G.tour];G.indice=null;G.reste=0;G.vise={};if(pourquoi)G.log.unshift({t:'info',txt:pourquoi});}
/* applique un coup venu de la place p ; renvoie true s'il a changé quelque chose */
function appliquer(S,d,p){
  S.n++;
  if(!d||typeof d!=='object')return false;
  if(d.sys==='arrivee'){const j=joueur(S,d.place);j.nom=String(d.nom||j.nom);return true;}
  if(p<0)return false;
  const j=joueur(S,p),G=S.G;
  switch(d.t){
    case 'ecran':j.ecran=true;j.e=null;return true;
    case 'equipe':
      if(j.ecran||!(d.e in EQ))return false;
      j.e=d.e;j.role=d.role==='chef'?'chef':'agent';return true;
    case 'hasard':{
      if(S.phase!=='salon')return false;
      const r=alea(d.g|0),ps=melanger(S.joueurs.map((x,i)=>i).filter(i=>S.joueurs[i]&&!S.joueurs[i].ecran),r);
      const prem=r()<.5?'r':'b';
      ps.forEach((q,k)=>{const x=S.joueurs[q];x.e=k%2?AUTRE[prem]:prem;x.role=k<2?'chef':'agent';});
      return true;}
    case 'lancer':{
      if(j.ecran===false&&!j.e)return false;
      if(manque(S).length)return false;
      const g=Math.max(1000,Math.min(99999,d.g|0)),t=tirage(g);
      S.G={...t,vu:Array(25).fill(false),tour:t.premier,indice:null,reste:0,vise:{},fin:null,log:[]};
      S.phase='jeu';S.parties++;return true;}
    case 'salon':S.phase='salon';return true;
    case 'indice':{
      if(S.phase!=='jeu'||!G||G.fin||G.indice||j.e!==G.tour||j.role!=='chef')return false;
      const mot=String(d.mot||'').trim().slice(0,24);if(!mot)return false;
      if(G.mots.some((w,i)=>!G.vu[i]&&forme(w)===forme(mot)))return false;
      const n=d.n==='inf'?'inf':String(Math.max(0,Math.min(9,d.n|0)));
      G.indice={mot,n};G.reste=n==='inf'||n==='0'?Infinity:+n+1;
      G.log.unshift({t:'indice',e:G.tour,mot,n,nom:j.nom});return true;}
    case 'vise':{
      if(S.phase!=='jeu'||!G||G.fin||!G.indice||!devine(j,G))return false;
      const i=d.i|0;if(d.i==null||i<0||i>24||G.vu[i]){delete G.vise[p];return true;}
      G.vise[p]=i;return true;}
    case 'touche':{
      const i=d.i|0;
      if(S.phase!=='jeu'||!G||G.fin||!G.indice||!devine(j,G)||i<0||i>24||G.vu[i])return false;
      G.vu[i]=true;G.vise={};G.dernier=i;
      const c=G.cle[i],e=G.tour;
      G.log.unshift({t:'touche',e,i,c,nom:j.ecran?'Équipe '+EQ[e]:j.nom});
      if(c==='x')G.fin={gagne:AUTRE[e],pourquoi:'L’équipe '+EQ[e]+' a touché le piège. L’équipe '+EQ[AUTRE[e]]+' gagne !'};
      else if(c===e){
        if(!restants(G,e))G.fin={gagne:e,pourquoi:'L’équipe '+EQ[e]+' a trouvé toutes ses taupes : elle gagne !'};
        else if(G.reste!==Infinity&&--G.reste<=0)changer(G,'Nombre d’essais atteint.');
      }else{
        if(c!=='n'&&!restants(G,c))G.fin={gagne:c,pourquoi:'La dernière taupe '+(c==='r'?'rouge':'bleue')+' a été découverte : l’équipe '+EQ[c]+' gagne !'};
        else changer(G);
      }
      return true;}
    case 'passer':
      if(S.phase!=='jeu'||!G||G.fin||!G.indice||!(j.ecran||j.e===G.tour))return false;
      changer(G,'L’équipe '+EQ[G.tour]+' passe la main.');return true;
  }
  return false;
}
return {MOTS,alea,melanger,tirage,EQ,AUTRE,forme,salonVide,appliquer,manque,restants,joueursEquipe};
})();
