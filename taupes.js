{
/* Les Taupes : jeu d'équipes à mots-indices (fiche Codenames), version originale.
   25 mots sur la table. Deux équipes, Rouge et Bleue ; dans chacune un chef taupe connaît la carte secrète
   (quels mots sont à son équipe, lesquels sont neutres, lequel est le piège) et fait deviner ses mots
   avec un seul mot-indice et un nombre. Le plateau se joue sur un écran commun ; les chefs voient la carte secrète
   sur cet écran (à l'abri des regards) ou sur leur téléphone, grâce au code de la partie (#codenames/c1234). */
const root=document.getElementById('tp-app');
const st=document.createElement('style');
st.textContent=`
#tp-app{--tp-r:#d94a3d;--tp-b:#2f6fb5;--tp-n:#d8cdb4;--tp-x:#1d1b22;--tp-card:#f7efdc;position:relative}
#tp-app [hidden]{display:none!important}
#tp-app .tp-wrap{display:flex;gap:clamp(14px,2.6vw,30px);align-items:flex-start}
#tp-app .tp-main{flex:1 1 0;min-width:0;max-width:820px}
#tp-app .tp-side{flex:0 1 320px;min-width:250px}
#tp-app .tp-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:clamp(4px,1vw,10px);container-type:inline-size}
#tp-app .tp-c{aspect-ratio:1.55;border:0;border-radius:10px;background:var(--tp-card);color:#2a2418;cursor:pointer;position:relative;padding:4px;
  display:grid;place-items:center;font:800 clamp(11px,3.1cqw,22px)/1.05 Nunito,sans-serif;text-transform:uppercase;letter-spacing:.3px;
  box-shadow:inset 0 0 0 3px #e7dcc2,0 3px 0 #0002;overflow:hidden;word-break:break-word;hyphens:auto;transition:transform .15s}
#tp-app .tp-c span{position:relative;z-index:1}
#tp-app .tp-c:hover:not(:disabled){transform:translateY(-2px)}
#tp-app .tp-c.vise{box-shadow:inset 0 0 0 4px #ffb703,0 3px 0 #0002}
#tp-app .tp-c.vise::after{content:"Toucher encore pour retourner";position:absolute;bottom:3px;left:0;right:0;font:700 clamp(8px,1.6cqw,12px)/1 Nunito,sans-serif;text-transform:none;color:#a06a00}
#tp-app .tp-c:disabled{cursor:default}
#tp-app .tp-c.r,#tp-app .tp-c.b,#tp-app .tp-c.n,#tp-app .tp-c.x{color:#fff;box-shadow:0 3px 0 #0002}
#tp-app .tp-c.r{background:var(--tp-r)}#tp-app .tp-c.b{background:var(--tp-b)}#tp-app .tp-c.n{background:var(--tp-n);color:#5b513d}#tp-app .tp-c.x{background:var(--tp-x)}
#tp-app .tp-c svg{position:absolute;inset:auto 0 0 auto;width:42%;height:auto;opacity:.95}
#tp-app .tp-c.r span,#tp-app .tp-c.b span,#tp-app .tp-c.n span,#tp-app .tp-c.x span{opacity:.55;font-size:.8em;align-self:start;justify-self:start;padding:3px}
#tp-app .tp-c.cle-r{background:var(--tp-r);color:#fff}#tp-app .tp-c.cle-b{background:var(--tp-b);color:#fff}
#tp-app .tp-c.cle-x{background:var(--tp-x);color:#fff}#tp-app .tp-c.cle-n{background:var(--tp-n);color:#5b513d}
#tp-app .tp-c.vu{opacity:.3;text-decoration:line-through}
#tp-app .tp-eq{display:flex;gap:8px;margin:0 0 10px}
#tp-app .tp-eq div{flex:1;border-radius:10px;padding:8px 10px;color:#fff;font:800 15px/1.2 Nunito,sans-serif;display:flex;align-items:center;gap:8px}
#tp-app .tp-eq b{font:800 26px/1 "Baloo 2",sans-serif;margin-left:auto}
#tp-app .tp-eq .r{background:var(--tp-r)}#tp-app .tp-eq .b{background:var(--tp-b)}
#tp-app .tp-eq .on{outline:3px solid #ffb703;outline-offset:2px}
#tp-app .tp-indice{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0}
#tp-app .tp-indice input{flex:1 1 120px;min-width:0;padding:8px 10px;border-radius:8px;border:1px solid #0003;font:inherit;text-transform:uppercase}
#tp-app .tp-annonce{font:800 22px/1.2 "Baloo 2",sans-serif;margin:6px 0;text-transform:uppercase}
#tp-app .tp-log{list-style:none;margin:8px 0 0;padding:0;font-size:14px;max-height:160px;overflow:auto}
#tp-app .tp-log li{padding:2px 0;border-bottom:1px dashed #0001}
#tp-app .tp-code{font:800 20px/1 "Baloo 2",sans-serif;letter-spacing:2px}
#tp-app .tp-ov{position:fixed;inset:0;z-index:1000;background:#000c;display:grid;place-items:center;padding:max(10px,env(safe-area-inset-top)) 10px 10px}
#tp-app .tp-box{background:var(--card,#fff);color:var(--ink,#222);border-radius:14px;padding:16px;max-width:760px;width:100%;box-shadow:0 10px 30px #0005;text-align:center;max-height:100%;overflow:auto}
#tp-app .tp-box h3{margin:0 0 8px}
#tp-app .tp-cle .tp-c{aspect-ratio:1.7;cursor:default;font-size:clamp(9px,2.6cqw,17px)}
#tp-app .tp-leg{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;font-size:14px;margin:8px 0}
#tp-app .tp-leg i{display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:-2px;margin-right:4px}
@media (max-width:820px){#tp-app .tp-wrap{flex-direction:column;align-items:stretch}#tp-app .tp-main{max-width:none}#tp-app .tp-side{min-width:0;flex:none}}
.view.jeu #tp-app~.note,.view.jeu #tp-app .q-legend{display:none}
`;
document.head.append(st);
root.innerHTML=`<div class="tp-wrap">
  <div class="tp-main">
    <div class="tp-eq" id="tp-eq"></div>
    <div class="tp-grid" id="tp-grid"></div>
  </div>
  <div class="tp-side">
    <div class="q-status" id="tp-status" aria-live="polite"></div>
    <div id="tp-tour"></div>
    <ul class="tp-log" id="tp-log"></ul>
    <p class="tp-info" id="tp-code"></p>
    <div class="ctl"><button class="btn alt" id="tp-cle">Carte secrète des chefs</button></div>
    <div class="ctl"><button class="btn" id="tp-new">Nouvelle partie</button><button class="btn alt" id="tp-join">Entrer un code</button></div>
    <p class="q-legend">Formez deux équipes, chacune avec un chef taupe. Les chefs regardent la carte secrète (ici ou sur leur téléphone avec le code), les autres non. À son tour, le chef donne un mot et un nombre, puis son équipe touche les mots qui vont avec, une carte à la fois.</p>
  </div>
</div>
<div class="tp-ov" id="tp-ov" hidden><div class="tp-box" id="tp-box"></div></div>`;
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* mots à plusieurs sens de préférence : ce sont eux qui font les bons indices */
const MOTS=('abeille,accord,agent,aiguille,aile,air,alpes,ambulance,ampoule,ancre,ange,anneau,araignée,arbre,arc,argent,armée,as,astronaute,atlas,atout,aube,avion,avocat,bague,baguette,baleine,balle,ballon,banane,banc,bande,banque,bar,barbe,barre,base,bateau,bâton,batterie,berger,bête,beurre,bibliothèque,bière,billet,biscuit,blanc,bloc,bombe,bonnet,botte,bouche,bouchon,bougie,boule,bouquet,bourse,bouteille,bouton,branche,bras,brique,brosse,bulle,bureau,but,cabinet,câble,cactus,cadre,café,caisse,calendrier,camembert,camp,canard,canne,canon,capitale,carotte,carreau,carte,casino,casque,cellule,centre,cercle,cerf,cerise,chaîne,chaise,chambre,champ,champagne,chance,chapeau,charge,chat,château,chef,chemise,chêne,cheval,chevalier,chien,chocolat,chou,cinéma,cirque,ciseaux,citron,clé,client,cloche,clou,club,cochon,code,cœur,col,colle,colonne,comète,commande,compas,concert,coq,coquille,corde,corne,corps,costume,côte,coton,coup,couple,cour,couronne,courrier,course,couteau,craie,crème,crochet,croix,cuisine,cycle,dame,dé,défense,dent,désert,diamant,dinosaure,disque,docteur,doigt,dragon,drapeau,eau,échelle,éclair,école,écran,écureuil,église,élan,éléphant,enveloppe,épée,épine,espion,essence,étoile,face,fantôme,fer,ferme,feu,feuille,fil,filet,film,flèche,fleur,flûte,fontaine,forêt,fort,fourchette,fraise,france,fromage,fuite,fusée,garde,gare,gâteau,gauche,géant,glace,gland,gorge,goutte,grain,grenade,grue,guerre,guide,hélicoptère,herbe,héros,hiver,hôpital,horloge,hôtel,huile,île,indien,jardin,jet,jeu,jour,journal,jumelles,jupiter,kangourou,lait,lampe,lancer,langue,lapin,laser,lettre,licorne,lien,lime,ligne,lion,lit,livre,loi,londres,loup,lumière,lune,lunettes,machine,main,maison,maître,manche,manteau,marche,marché,mariage,marque,masque,match,mémoire,mer,mercure,mère,meurtre,miel,mine,miroir,mode,moineau,monnaie,montagne,montre,mort,moteur,moule,mouche,mousse,mouton,mur,musique,neige,nez,nid,noir,note,nuit,œil,œuf,oiseau,olive,ombre,opéra,or,orange,ordre,oreille,os,ours,page,paille,pain,palais,palme,panier,papier,papillon,parachute,parapluie,paris,partie,passe,patron,pêche,peintre,pendule,perle,phare,piano,pied,pierre,pile,pilote,pin,pingouin,pion,pirate,piste,place,plage,plan,plante,plaque,plat,plume,poche,poêle,poids,point,poisson,police,pomme,pompe,pont,port,porte,poste,poule,poupée,prince,prison,pyramide,quartier,queue,radio,raisin,rame,rat,rayon,reine,remise,renard,requin,restaurant,rideau,robe,robot,roche,roi,rome,rose,roue,rouge,ruban,sable,sac,salle,sapin,satellite,sauce,saut,scène,science,secret,selle,serpent,serveur,siège,singe,sirène,ski,soldat,soleil,sorcière,souris,source,sous-marin,stade,station,statue,sucre,table,tableau,tache,talon,tambour,tank,tapis,taupe,taxi,télescope,temple,temps,tennis,terre,tête,théâtre,tigre,timbre,titre,toile,tomate,tonneau,tortue,tour,train,trait,trésor,triangle,trompe,trou,tube,tuile,tuyau,univers,usine,vache,vague,vaisseau,valet,vampire,vapeur,vase,vent,ver,verre,veste,vie,vin,violon,virus,vis,voile,voiture,vol,volant,volcan,zèbre,zéro').split(',');
const NB_MOTS=MOTS.length;
const alea=g=>()=>{g|=0;g=g+0x6D2B79F5|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const melanger=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const EQ={r:'Rouge',b:'Bleue'},AUTRE={r:'b',b:'r'};
/* une taupe de dessin, pour les cartes retournées */
const TAUPE=c=>`<svg viewBox="0 0 60 46" aria-hidden="true"><ellipse cx="34" cy="40" rx="26" ry="10" fill="#0003"/><path d="M8 40c0-16 10-30 24-30s24 14 24 30z" fill="${c}"/><circle cx="25" cy="23" r="3" fill="#111"/><circle cx="39" cy="23" r="3" fill="#111"/><ellipse cx="32" cy="31" rx="6" ry="4.5" fill="#f4a3b0"/><path d="M14 40c-3-4-1-8 3-7M50 40c3-4 1-8-3-7" stroke="#f4a3b0" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;

/* la partie tient tout entière dans son code (1000 à 99999) : mêmes mots et même carte secrète partout */
function tirage(code){
  const r=alea(code*2654435761);
  const mots=melanger(MOTS.slice(),r).slice(0,25);
  const premier=r()<.5?'r':'b';
  const cle=melanger([...Array(premier==='r'?9:8).fill('r'),...Array(premier==='b'?9:8).fill('b'),...Array(7).fill('n'),'x'],r);
  return {code,mots,cle,premier};
}
let G=null;
function nouvelle(code){
  code=code||(1000+Math.random()*99000|0);
  const t=tirage(code);
  G={...t,vu:Array(25).fill(false),tour:t.premier,indice:null,reste:0,vise:-1,fin:null,log:[]};
  try{history.replaceState(null,'','#codenames');}catch(e){}
  fermer();dessiner();
}
const restants=e=>G.cle.filter((c,i)=>c===e&&!G.vu[i]).length;
function retourner(i){
  if(!G||G.fin||G.vu[i])return;
  if(!G.indice){annoncerAvant();return;}
  if(G.vise!==i){G.vise=i;dessiner();return;}
  G.vise=-1;G.vu[i]=true;
  const c=G.cle[i],e=G.tour,m=G.mots[i].toUpperCase();
  if(c==='x'){G.fin={gagne:AUTRE[e],pourquoi:'L’équipe '+EQ[e]+' a touché le piège (« '+m+' »). L’équipe '+EQ[AUTRE[e]]+' gagne la partie !'};G.log.unshift(EQ[e]+' : '+m+' → le piège !');}
  else if(c===e){
    G.log.unshift(EQ[e]+' : '+m+' → bien vu');
    if(!restants(e))G.fin={gagne:e,pourquoi:'L’équipe '+EQ[e]+' a trouvé toutes ses taupes : elle gagne la partie !'};
    else if(G.reste!==Infinity&&--G.reste<=0)changer('Nombre d’essais atteint.');
  }else{
    G.log.unshift(EQ[e]+' : '+m+' → '+(c==='n'?'neutre':'taupe de l’équipe '+EQ[c]));
    if(c!=='n'&&!restants(c))G.fin={gagne:c,pourquoi:'L’équipe '+EQ[e]+' a découvert la dernière taupe adverse : l’équipe '+EQ[c]+' gagne la partie !'};
    else changer();
  }
  dessiner();
}
function changer(pourquoi){G.tour=AUTRE[G.tour];G.indice=null;G.reste=0;G.vise=-1;if(pourquoi)G.log.unshift(pourquoi);}
function annoncerAvant(){const i=$('tp-mot');if(i){i.focus();const s=$('tp-status');s.textContent='D’abord, le chef '+EQ[G.tour].toLowerCase().replace('bleue','bleu')+' donne son indice.';}}
function annoncer(){
  if(!G||G.fin||G.indice)return;
  const mot=$('tp-mot').value.trim(),n=$('tp-n').value;
  if(!mot){$('tp-mot').focus();return;}
  const forme=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  const pris=G.mots.findIndex((w,i)=>!G.vu[i]&&forme(w)===forme(mot));
  if(pris>=0){$('tp-status').textContent='L’indice ne peut pas être un des mots encore cachés sur la table.';return;}
  const k=n==='inf'?Infinity:+n;
  G.indice={mot,n};G.reste=k===0?Infinity:k===Infinity?Infinity:k+1;
  G.log.unshift('Chef '+EQ[G.tour].replace('Bleue','Bleu')+' : « '+mot+' » en '+(n==='inf'?'illimité':n));
  dessiner();
}
/* ---------- dessin ---------- */
function carte(i,cle){
  const c=G.cle[i],w=esc(G.mots[i]),v=G.vu[i];
  if(cle)return `<div class="tp-c cle-${c}${v?' vu':''}"><span>${w}</span></div>`;
  return `<button type="button" class="tp-c${v?' '+c:''}${G.vise===i?' vise':''}" data-i="${i}"${v||G.fin?' disabled':''} aria-label="${w}${v?' : '+(c==='n'?'neutre':c==='x'?'piège':'équipe '+EQ[c]):''}"><span>${w}</span>${v&&(c==='r'||c==='b')?TAUPE(c==='r'?'#7d2219':'#173f6b'):v&&c==='x'?'<svg viewBox="0 0 60 46" aria-hidden="true"><path d="M22 12l16 22M38 12L22 34" stroke="#ff6b5b" stroke-width="6" stroke-linecap="round"/></svg>':''}</button>`;
}
function dessiner(){
  if(!G)return;
  $('tp-eq').innerHTML=['r','b'].map(e=>`<div class="${e}${!G.fin&&G.tour===e?' on':''}">Équipe ${EQ[e]}<b>${restants(e)}</b></div>`).join('');
  $('tp-grid').innerHTML=G.mots.map((_,i)=>carte(i,false)).join('')+'';
  const s=$('tp-status');
  if(G.fin)s.textContent=G.fin.pourquoi;
  else if(!G.indice)s.textContent='Équipe '+EQ[G.tour]+' : le chef donne un mot et un nombre.';
  else s.textContent='Équipe '+EQ[G.tour]+' : touchez un mot (deux fois pour le retourner).'+(G.reste!==Infinity?' Essais restants : '+G.reste+'.':'');
  let h='';
  if(G.fin)h=`<div class="ctl"><button class="btn" id="tp-again">Rejouer</button></div>`;
  else if(!G.indice)h=`<div class="tp-indice"><input id="tp-mot" maxlength="24" placeholder="Mot-indice" aria-label="Mot-indice" autocomplete="off"><select id="tp-n" aria-label="Nombre">${[1,2,3,4,5,6,7,8,9].map(n=>`<option>${n}</option>`).join('')}<option value="0">0</option><option value="inf">∞</option></select><button class="btn" id="tp-go">Annoncer</button></div>`;
  else h=`<p class="tp-annonce">« ${esc(G.indice.mot)} » · ${G.indice.n==='inf'?'∞':esc(G.indice.n)}</p><div class="ctl"><button class="btn alt" id="tp-fin">Finir le tour</button></div>`;
  $('tp-tour').innerHTML=h;
  $('tp-log').innerHTML=G.log.slice(0,40).map(l=>`<li>${esc(l)}</li>`).join('');
  $('tp-code').innerHTML=`Code de la partie : <span class="tp-code">${G.code}</span><br><small>Les chefs peuvent ouvrir la carte secrète sur leur téléphone : ${esc(location.origin+location.pathname)}#codenames/c${G.code}</small>`;
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f;};
  on('tp-again',()=>nouvelle());on('tp-go',annoncer);on('tp-fin',()=>{changer('Équipe '+EQ[G.tour]+' : fin du tour.');dessiner();});
  const m=$('tp-mot');if(m)m.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();annoncer();}};
}
function ouvrir(html){$('tp-box').innerHTML=html;$('tp-ov').hidden=false;}
function fermer(){$('tp-ov').hidden=true;}
/* carte secrète : sur cet écran, après confirmation que seuls les chefs regardent */
function carteSecrete(code,seule){
  const t=G&&G.code===code?G:{...tirage(code),vu:Array(25).fill(false)};
  const g=G;G=t;
  const grille=t.mots.map((_,i)=>carte(i,true)).join('');G=g;
  ouvrir(`<h3>Carte secrète · partie ${code}</h3><p>L’équipe <b>${EQ[t.premier]}</b> commence (9 taupes, l’autre en a 8).</p>
    <div class="tp-cle"><div class="tp-grid">${grille}</div></div>
    <div class="tp-leg"><span><i style="background:var(--tp-r)"></i>Rouge</span><span><i style="background:var(--tp-b)"></i>Bleue</span><span><i style="background:var(--tp-n)"></i>Neutre</span><span><i style="background:var(--tp-x)"></i>Piège : perdu si on le touche</span></div>
    <div class="ctl" style="justify-content:center">${seule?`<button class="btn" data-a="table">Jouer cette partie sur cet écran</button>`:''}<button class="btn alt" data-a="fermer">${seule?'Fermer':'Cacher la carte'}</button></div>`);
  $('tp-box').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='table'){nouvelle(code);}else{fermer();if(seule)try{history.replaceState(null,'','#codenames');}catch(x){}}};
}
$('tp-cle').onclick=()=>{
  if(!G)return;
  ouvrir(`<h3>Carte secrète</h3><p>Seuls les deux chefs regardent l’écran. Les autres joueurs détournent les yeux.</p><div class="ctl" style="justify-content:center"><button class="btn" data-a="voir">Montrer la carte</button><button class="btn alt" data-a="non">Annuler</button></div>`);
  $('tp-box').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='voir')carteSecrete(G.code,false);else fermer();};
};
$('tp-join').onclick=()=>{
  ouvrir(`<h3>Rejoindre une partie</h3><p>Entrez le code affiché sur l’écran de la table.</p><div class="tp-indice" style="justify-content:center"><input id="tp-c-in" inputmode="numeric" maxlength="5" placeholder="Code" aria-label="Code de la partie" style="max-width:140px"></div>
    <div class="ctl" style="justify-content:center"><button class="btn" data-a="cle">Je suis chef : voir la carte secrète</button><button class="btn alt" data-a="table">Afficher ce plateau ici</button><button class="btn alt" data-a="non">Annuler</button></div>`);
  $('tp-box').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;
    if(b.dataset.a==='non'){fermer();return;}
    const c=parseInt($('tp-c-in').value,10);if(!(c>=1000&&c<=99999)){$('tp-c-in').focus();return;}
    if(b.dataset.a==='cle')carteSecrete(c,true);else nouvelle(c);};
};
$('tp-grid').addEventListener('click',e=>{const b=e.target.closest('.tp-c[data-i]');if(b&&!b.disabled)retourner(+b.dataset.i);});
$('tp-new').onclick=()=>nouvelle();
function depuisLien(){
  const m=location.hash.match(/^#codenames\/c(\d{4,5})$/);
  if(m){if(!G)nouvelle();carteSecrete(+m[1],true);return true;}
  return false;
}
window.addEventListener('view',e=>{if(e.detail==='codenames'){if(!depuisLien()&&!G)nouvelle();}});
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#codenames/c'))depuisLien();});
if(location.hash.slice(1).split('/')[0]==='codenames'){if(!depuisLien())nouvelle();}
}
