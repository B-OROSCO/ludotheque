{
/* Archipels : version originale sur la mécanique des jeux de conquête à dés (Risk).
   Carte inventée : six archipels, trente territoires faits de cases hexagonales, reliés par des routes maritimes.
   Chaque tour : renforts, attaques aux dés, puis une manœuvre. Le hasard (dés, cartes) est tiré par le joueur
   qui agit et envoyé avec son coup : à distance, chaque appareil rejoue exactement la même partie. */
const root=document.getElementById('ar-app');
const st=document.createElement('style');
st.textContent=`
#ar-app .ar-act{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 8px;min-height:44px}
#ar-app .ar-act input[type=range]{flex:1 1 140px;min-width:120px}
#ar-app .ar-act b{font:800 20px/1 "Baloo 2",sans-serif;min-width:2ch;text-align:center}
#ar-app .ar-dice{display:flex;gap:5px;align-items:center;min-height:34px;margin:0 0 6px;flex-wrap:wrap}
#ar-app .ar-die{width:30px;height:30px;border-radius:7px;display:inline-grid;place-items:center;font:800 18px/1 "Baloo 2",sans-serif;box-shadow:inset 0 -3px 0 #0003}
#ar-app .ar-die.a{background:#e85d4a;color:#fff}#ar-app .ar-die.d{background:#fffdf7;color:#1a1a22;border:1px solid #0002}
#ar-app .ar-die.x{opacity:.35}
#ar-app .ar-dice span{font-size:14px;color:var(--mut);margin:0 4px}
#ar-app .ar-pl{grid-template-columns:auto 1fr auto auto}
#ar-app .ar-pl.out{opacity:.45;text-decoration:line-through}
#ar-app .ar-cards{display:inline-flex;gap:3px}
#ar-app .ar-card{display:inline-grid;place-items:center;width:20px;height:27px;border-radius:4px;background:#fdf6e3;border:1px solid #0003;font-size:13px;line-height:1}
#ar-app .ar-reg{font-size:13px;color:var(--mut);margin:6px 0 0;line-height:1.5}
#ar-app .ar-reg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:-1px}
#ar-app .pz-board svg{cursor:default}
#ar-app .pz-side>.ar-main{grid-column:1;grid-row:1}#ar-app .pz-side>.pz-score{grid-column:2;grid-row:1/3}#ar-app .pz-side>.ar-more{grid-column:1;grid-row:2}
#ar-app .ar-main .q-status{margin-bottom:6px;min-height:2.6em}
#ar-app .ar-reg+.ar-reg{margin-top:2px}
#ar-app .ar-act .ar-nb{font-size:13px;color:var(--mut)}
#ar-app [data-t]{cursor:pointer}
#ar-app .ar-dice{min-height:34px}
/* dés : faces à points, grand panneau sur la carte près du combat */
#ar-app .ar-f{position:relative;display:inline-grid;grid-template:repeat(3,1fr)/repeat(3,1fr);width:var(--d,30px);height:var(--d,30px);padding:calc(var(--d,30px)*.13);box-sizing:border-box;border-radius:calc(var(--d,30px)*.22);box-shadow:inset 0 -3px 0 #0003,0 2px 4px #0004;flex:none}
#ar-app .ar-f.a{background:#e63946}#ar-app .ar-f.d{background:#fffdf7;border:1px solid #0002}
#ar-app .ar-f i{border-radius:50%;margin:12%;visibility:hidden;background:#fff}#ar-app .ar-f.d i{background:#1a1a22}
#ar-app .ar-f i.o{visibility:visible}
#ar-app .ar-f.x{opacity:.25;transform:scale(.8)}
#ar-app .ar-f.perd{opacity:.55}
#ar-app .ar-f.perd::after{content:'✕';position:absolute;right:-7px;top:-7px;width:18px;height:18px;border-radius:50%;background:#ffd23f;color:#1a1a22;font:900 12px/18px sans-serif;text-align:center;box-shadow:0 1px 3px #0006}
#ar-app .ar-conf[hidden]{display:none}
#ar-app .ar-f.roule{animation:ar-roule .09s linear infinite}
#ar-app .ar-f.pose{animation:ar-pose .28s ease-out}
@keyframes ar-roule{0%{transform:rotate(-14deg) translateY(-2px)}50%{transform:rotate(12deg) translateY(2px)}100%{transform:rotate(-14deg) translateY(-2px)}}
@keyframes ar-pose{0%{transform:scale(1.35)}100%{transform:scale(1)}}
#ar-des{position:absolute;z-index:3;pointer-events:none;transform:translate(-50%,0);background:#141826e6;color:#fff;border-radius:14px;padding:8px 12px 7px;box-shadow:0 6px 22px #0007;
 display:grid;grid-template-columns:auto auto;gap:6px 10px;align-items:center;font:700 14px/1.2 "Baloo 2",sans-serif;--d:clamp(30px,4.2vw,46px);transition:opacity .4s}
#ar-des[hidden]{display:none!important}
@media (max-width:600px){#ar-des{--d:24px;padding:5px 8px;gap:4px 7px;font-size:12px;border-radius:10px}#ar-des .ar-qui{max-width:7em}#ar-des .ar-bil{font-size:13px}}
#ar-des.vieux{opacity:.6}
#ar-des .ar-qui{display:flex;align-items:center;gap:6px;white-space:nowrap;max-width:9em;overflow:hidden;text-overflow:ellipsis}
#ar-des .ar-qui span{width:12px;height:12px;border-radius:50%;flex:none;border:2px solid #fff}
#ar-des .ar-ln{display:flex;gap:6px}
#ar-des .ar-bil{grid-column:1/3;text-align:center;font-size:15px;color:#ffd23f}
#ar-app .btn.ar-roll{font-size:19px;padding:10px 20px;background:#e63946;color:#fff;box-shadow:0 4px 0 #a3222d;border:0}
#ar-app .btn.ar-roll:active{transform:translateY(3px);box-shadow:0 1px 0 #a3222d}
#ar-app .ar-mvn{display:inline-flex;align-items:center;gap:6px}
#ar-app .ar-nd{font-weight:700;font-size:14px}
#ar-app .ar-mvn .btn{min-width:44px;padding:6px 10px;font-size:20px;line-height:1}
#ar-app .ar-cible{animation:ar-cli 1s ease-in-out infinite}
@keyframes ar-cli{50%{stroke-opacity:.35}}
#ar-app .ar-fin{margin:0;padding-left:1.4em;font-size:14px;line-height:1.5}
#ar-app .ar-conf{display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#e639461a;border:1px solid #e6394666;border-radius:10px;padding:8px 10px;margin:0 0 8px}
#ar-app .ar-conf p{margin:0;flex:1 1 220px;font-size:14px}
/* écran large en partie : panneau à droite de la carte, à la hauteur de la carte (il défile au besoin),
   pour que la carte garde sa place quoi qu'affiche le panneau */
@media (min-aspect-ratio:5/4) and (min-width:700px){
 .view.jeu #ar-app .pz-wrap{flex-direction:row;align-items:stretch;gap:16px}
 .view.jeu #ar-app .pz-board{flex:1 1 auto;max-width:calc((100svh - 96px)*var(--r));margin:0;align-self:flex-start}
 .view.jeu #ar-app .pz-side{display:block;flex:0 0 300px;min-width:0;max-width:300px;contain:size;overflow:auto;overscroll-behavior:contain;padding-right:4px}
 .view.jeu #ar-app .pz-side .pz-score{margin:8px 0}
 .view.jeu #ar-app .pz-side .pz-pl{padding:6px 10px;min-height:0}
}
@media (min-aspect-ratio:5/4) and (min-width:700px) and (max-height:520px){
 .view.jeu #ar-app .pz-board{max-width:calc((100svh - 20px)*var(--r))}
 .view.jeu #ar-app .pz-side{flex-basis:clamp(200px,28vw,300px)}
 .view.jeu #ar-app .pz-score{grid-template-columns:1fr}
}
`;
document.head.append(st);

/* ---------- les cartes ----------
   Chaque carte : une grille de cases hexagonales (gw × gh), des régions (bonus, couleur, territoires et case
   centrale de chacun), et des routes (paires de territoires reliés par-delà la mer ou le vide).
   Les territoires naissent autour de leur case centrale (rayon 2) ; deux centres à 3 cases se touchent,
   à 6 cases ou plus ils sont séparés. Route [a,b,'w'] : passe par le bord de la carte (le monde est rond). */
const MONDES=[
{id:'archipels',nom:'Archipels',univers:'Six archipels sur une mer chaude',gw:36,gh:22,fond:'#1d5c7a',motif:'vagues',routes:'routes maritimes',
 reg:[
  {nom:'Les Brumes',bonus:3,col:'#7c8fa6',t:['Phare-Gris','Vieux-Port','Cap Brumeux','Lande','Tourbière'],c:[[3,3],[6,2],[9,3],[4,6],[7,6]]},
  {nom:'Les Falaises',bonus:3,col:'#9b7653',t:['Nid-d’Aigle','Pointe-Nord','Grand-Récif','Anse Bleue','Hautes-Roches','Belvédère'],c:[[24,2],[27,2],[30,2],[32,5],[29,5],[26,5]]},
  {nom:'La Grande Terre',bonus:5,col:'#5f8d4e',t:['Moulins','Citadelle','Vergers','Carrières','Lac-Miroir','Plaine d’Or','Forêt-Profonde'],c:[[14,9],[17,8],[20,9],[13,12],[16,12],[19,12],[22,12]]},
  {nom:'Les Dunes',bonus:2,col:'#c9a66b',lab:'b',t:['Oasis','Mirage','Erg Rouge','Caravansérail'],c:[[3,14],[6,13],[4,17],[7,16]]},
  {nom:'Les Palmes',bonus:3,col:'#3f9c8f',lab:'b',t:['Lagune','Cocotiers','Mangrove','Volcan','Baie-des-Tortues'],c:[[28,12],[31,12],[29,15],[32,15],[30,18]]},
  {nom:'L’Atoll',bonus:2,col:'#d97a8a',lab:'b',t:['Corail','Perles','Îlot-Sable'],c:[[15,18],[18,18],[16,20]]},
 ],
 mer:[['Tourbière','Moulins'],['Cap Brumeux','Citadelle'],['Tourbière','Mirage'],['Belvédère','Vergers'],['Hautes-Roches','Lagune'],['Anse Bleue','Cocotiers'],
  ['Forêt-Profonde','Lagune'],['Lac-Miroir','Corail'],['Carrières','Mirage'],['Caravansérail','Corail'],['Perles','Mangrove'],['Belvédère','Forêt-Profonde']]},
{id:'monde',nom:'Le Monde',univers:'Les continents de la Terre',gw:47,gh:29,fond:'#24587c',motif:'graticule',routes:'routes maritimes',
 reg:[
  {nom:'Amérique du Nord',bonus:5,col:'#c98a3e',t:['Alaska','Arctique','Groenland','Côte Pacifique','Prairies','Labrador','Grands Lacs','Golfe du Mexique'],c:[[2,3],[5,2],[13,1],[3,6],[6,5],[9,3],[9,6],[7,9]]},
  {nom:'Amérique latine',bonus:3,col:'#5f9e4f',lab:'b',t:['Mexique','Caraïbes','Colombie','Amazonie','Andes','Patagonie'],c:[[5,12],[13,11],[7,15],[10,17],[7,18],[8,22]]},
  {nom:'Europe',bonus:5,col:'#4f7fbf',t:['Islande','Îles Britanniques','Scandinavie','Ibérie','Europe de l’Ouest','Europe centrale','Balkans','Europe de l’Est'],c:[[19,2],[19,8],[27,2],[22,11],[25,8],[28,7],[28,10],[30,4]]},
  {nom:'Afrique',bonus:3,col:'#d0a33a',lab:'b',t:['Maghreb','Vallée du Nil','Afrique de l’Ouest','Congo','Afrique de l’Est','Afrique australe','Madagascar'],c:[[24,17],[28,16],[22,20],[26,20],[29,19],[27,23],[33,25]]},
  {nom:'Moyen-Orient',bonus:2,col:'#b06a8f',lab:[26.5,13.4],t:['Anatolie','Arabie','Perse'],c:[[31,11],[32,15],[34,12]]},
  {nom:'Asie',bonus:7,col:'#8e6fc0',t:['Oural','Sibérie','Extrême-Orient','Asie centrale','Mongolie','Chine','Inde','Indochine','Japon'],c:[[33,5],[36,2],[41,3],[35,8],[39,6],[39,10],[36,15],[40,14],[45,8]]},
  {nom:'Océanie',bonus:2,col:'#3fa3a8',lab:'b',t:['Insulinde','Nouvelle-Guinée','Australie','Nouvelle-Zélande'],c:[[40,19],[44,19],[41,25],[46,27]]},
 ],
 mer:[['Groenland','Islande'],['Islande','Îles Britanniques'],['Îles Britanniques','Europe de l’Ouest'],['Îles Britanniques','Scandinavie'],
  ['Ibérie','Maghreb'],['Caraïbes','Golfe du Mexique'],['Caraïbes','Colombie'],['Amazonie','Afrique de l’Ouest'],['Alaska','Extrême-Orient','w'],
  ['Japon','Extrême-Orient'],['Japon','Chine'],['Madagascar','Afrique de l’Est'],['Insulinde','Australie'],['Nouvelle-Guinée','Australie'],
  ['Nouvelle-Zélande','Australie']]},
{id:'royaumes',nom:'Royaumes d’Occident',univers:'L’Europe médiévale',gw:36,gh:28,fond:'#4f7884',motif:'vagues',routes:'routes maritimes',
 reg:[
  {nom:'Îles du Nord',bonus:3,col:'#6f8f6a',t:['Irlande','Écosse','Northumbrie','Wessex'],c:[[2,5],[6,1],[7,4],[7,7]]},
  {nom:'Royaume de France',bonus:4,col:'#4a6fb5',lab:[3.6,11.2],t:['Normandie','Bretagne','Flandre','Île-de-France','Aquitaine','Bourgogne','Languedoc'],c:[[12,11],[9,13],[15,9],[14,12],[11,16],[16,14],[13,18]]},
  {nom:'Ibérie',bonus:3,col:'#c58b3a',lab:'b',t:['Portugal','León','Aragon','Castille','Al-Andalus'],c:[[3,21],[5,18],[10,20],[7,21],[6,24]]},
  {nom:'Saint-Empire',bonus:5,col:'#9a8a4c',lab:[25.4,5.3],t:['Saxe','Lotharingie','Bohême','Souabe','Bavière','Autriche'],c:[[20,8],[18,11],[23,9],[19,14],[22,12],[25,12]]},
  {nom:'Italie',bonus:3,col:'#b8584a',lab:'b',t:['Lombardie','Venise','Toscane','États du Pape','Naples','Sicile'],c:[[19,17],[22,16],[19,20],[22,19],[24,22],[20,26]]},
  {nom:'Scandinavie',bonus:2,col:'#5e8fa8',t:['Norvège','Suède','Danemark'],c:[[18,2],[22,2],[18,5]]},
  {nom:'Marches de l’Est',bonus:4,col:'#8a6aa8',t:['Novgorod','Pologne','Kiev','Hongrie','Serbie','Byzance'],c:[[29,3],[27,7],[31,8],[28,13],[28,17],[31,19]]},
 ],
 mer:[['Irlande','Wessex'],['Wessex','Normandie'],['Wessex','Bretagne'],['Northumbrie','Flandre'],['Écosse','Norvège'],['Northumbrie','Danemark'],
  ['Suède','Novgorod'],['Suède','Pologne'],['Bretagne','León'],['Al-Andalus','Sicile'],['Sicile','Naples'],['Venise','Serbie'],['Naples','Byzance']]},
{id:'galaxie',nom:'La Galaxie',univers:'Des systèmes stellaires reliés par des hyperroutes',gw:36,gh:22,fond:'#0c1230',motif:'etoiles',routes:'hyperroutes',
 reg:[
  {nom:'Le Noyau',bonus:5,col:'#e0b44c',t:['Héliopolis','Nexus','Zénith','Orbe','Kardan'],c:[[16,10],[19,10],[22,10],[17,13],[20,13]]},
  {nom:'Bras d’Orion',bonus:3,col:'#5aa2e0',t:['Véga','Altaïr','Rigel','Bételgeuse'],c:[[3,3],[6,2],[4,6],[7,5]]},
  {nom:'Nébuleuse Écarlate',bonus:3,col:'#e05a6a',t:['Antarès','Pyrrhos','Braise','Cendrelune'],c:[[29,2],[32,3],[29,5],[32,6]]},
  {nom:'Amas de Cristal',bonus:2,col:'#7fd6c8',lab:'b',t:['Quartz','Prisme','Opale'],c:[[3,16],[6,16],[4,19]]},
  {nom:'La Bordure',bonus:3,col:'#a77ae0',lab:'b',t:['Thulé','Avant-Poste','Ultima','Ténèbre'],c:[[28,15],[31,15],[29,18],[32,18]]},
  {nom:'Ceinture d’Astéroïdes',bonus:3,col:'#a0a6b4',lab:'b',t:['Cérès','Pallas','Vesta','Junon'],c:[[13,3],[22,3],[12,18],[22,19]]},
 ],
 mer:[['Bételgeuse','Cérès'],['Cérès','Héliopolis'],['Cérès','Pallas'],['Pallas','Zénith'],['Pallas','Antarès'],['Braise','Zénith'],['Cendrelune','Thulé'],
  ['Rigel','Quartz'],['Bételgeuse','Héliopolis'],['Prisme','Vesta'],['Vesta','Orbe'],['Vesta','Junon'],['Junon','Kardan'],['Junon','Ultima'],['Thulé','Kardan'],['Véga','Ténèbre','w'],['Opale','Antarès','w']]},
{id:'legendes',nom:'Terres de légende',univers:'Elfes, nains, orcs et dragons',gw:36,gh:24,fond:'#20475a',motif:'vagues',routes:'passages',
 reg:[
  {nom:'Sylvanie',bonus:3,col:'#4f9a5a',t:['Bois-Doré','Clairelune','Sylve Ancienne','Cœur-de-Chêne'],c:[[3,3],[6,2],[4,6],[7,5]]},
  {nom:'Monts de Fer',bonus:4,col:'#8d8d99',t:['Forge-Profonde','Pic du Tonnerre','Mines d’Argent','Col des Géants','Roc-Gardien'],c:[[11,3],[14,2],[17,3],[12,6],[15,6]]},
  {nom:'Marais Brumeux',bonus:2,col:'#6f7f4f',lab:'b',t:['Fange-Noire','Saule-Pleureur','Tourbe-Morte'],c:[[4,11],[7,10],[5,14]]},
  {nom:'Plaines du Royaume',bonus:5,col:'#d0b04a',lab:[21.8,7.4],t:['Hautcastel','Blés-d’Or','Pont-aux-Rois','Val-Fleuri','Tour-de-Garde','Port-Royal'],c:[[11,10],[14,9],[17,9],[12,13],[15,12],[18,12]]},
  {nom:'Steppes des Orcs',bonus:3,col:'#b0573f',t:['Crocs-Rouges','Steppe Grise','Camp des Hordes','Ravin Hurlant'],c:[[25,2],[28,2],[31,3],[27,5]]},
  {nom:'Désert de Cendres',bonus:3,col:'#c9823a',lab:'b',t:['Antre du Dragon','Dunes Brûlées','Obélisque','Oasis Perdue'],c:[[25,11],[28,10],[26,14],[29,13]]},
  {nom:'Îles des Tempêtes',bonus:2,col:'#4a8fb0',lab:'b',t:['Île-Écume','Récif Hurlant','Phare des Naufragés'],c:[[10,20],[16,21],[22,20]]},
 ],
 mer:[['Tourbe-Morte','Île-Écume'],['Val-Fleuri','Île-Écume'],['Port-Royal','Récif Hurlant'],['Récif Hurlant','Île-Écume'],['Récif Hurlant','Phare des Naufragés'],
  ['Phare des Naufragés','Obélisque'],['Port-Royal','Antre du Dragon'],['Roc-Gardien','Ravin Hurlant'],['Mines d’Argent','Crocs-Rouges']]},
];

const HS=20,SQ=Math.sqrt(3),PADT=36,PADB=36;
const cube=(c,r)=>{const q=c-(r-(r&1))/2;return[q,r,-q-r];};
const hdist=(a,b)=>{const A=cube(a[0],a[1]),B=cube(b[0],b[1]);return Math.max(Math.abs(A[0]-B[0]),Math.abs(A[1]-B[1]),Math.abs(A[2]-B[2]));};
const hash=(c,r)=>{let h=(c*374761393+r*668265263)^0x5bd1e995;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
const NBO=(c,r)=>(r&1?[[1,0],[1,-1],[0,-1],[-1,0],[0,1],[1,1]]:[[1,0],[0,-1],[-1,-1],[-1,0],[-1,1],[0,1]]).map(([a,b])=>[c+a,r+b]);
/* côtés d'un hexagone (pointe en haut), dans le même ordre que NBO : E, NE, NO, O, SO, SE */
const corner=(x,y,k)=>{const a=Math.PI/180*(60*k-30);return[x+HS*Math.cos(a),y+HS*Math.sin(a)];};
const EDGE=[[0,1],[5,0],[4,5],[3,4],[2,3],[1,2]];
const f1=v=>v.toFixed(1);
/* géométrie d'une carte : cases, contours, voisinages, routes (calculée une fois par carte) */
const GEO={};
function geo(M){
  if(GEO[M.id])return GEO[M.id];
  const GW=M.gw,GH=M.gh,REG=M.reg,TER=[];
  REG.forEach((r,ri)=>r.t.forEach((n,k)=>TER.push({nom:n,reg:ri,c:r.c[k]})));
  const NT=TER.length,own=[];
  const dans=(c,r)=>c>=0&&c<GW&&r>=0&&r<GH;
  for(let r=0;r<GH;r++){own[r]=[];for(let c=0;c<GW;c++){
    let best=-1,bd=99;
    TER.forEach((t,i)=>{const d=hdist([c,r],t.c)+hash(c+i,r*7)*.9;if(d<bd){bd=d;best=i;}});
    const d0=hdist([c,r],TER[best].c);
    own[r][c]=d0<=1||(d0===2&&hash(c,r)<.8)?best:-1;
  }}
  /* un territoire d'un seul tenant : les cases coupées de leur centre retournent à la mer */
  TER.forEach((t,i)=>{
    const vu=new Set([t.c[0]+','+t.c[1]]),pile=[t.c];
    while(pile.length){const[c,r]=pile.pop();for(const[a,b]of NBO(c,r))if(dans(a,b)&&own[b][a]===i&&!vu.has(a+','+b)){vu.add(a+','+b);pile.push([a,b]);}}
    for(let r=0;r<GH;r++)for(let c=0;c<GW;c++)if(own[r][c]===i&&!vu.has(c+','+r))own[r][c]=-1;
  });
  /* pas de lac d'une case au milieu des terres */
  for(let r=1;r<GH-1;r++)for(let c=1;c<GW-1;c++){
    if(own[r][c]>=0)continue;
    const v=NBO(c,r).map(([a,b])=>own[b][a]);if(v.some(x=>x<0))continue;
    const n={};for(const x of v)n[x]=(n[x]||0)+1;own[r][c]=+Object.keys(n).sort((a,b)=>n[b]-n[a])[0];
  }
  const HEX=[];
  for(let r=0;r<GH;r++)for(let c=0;c<GW;c++)if(own[r][c]>=0)HEX.push({c,r,t:own[r][c],x:HS*SQ*(c+.5*(r&1))+HS,y:HS*1.5*r+HS+PADT});
  const VW=Math.ceil(HS*SQ*(GW+.5)+HS*.3),VH=Math.ceil(HS*1.5*(GH-1)+HS*2+PADT+PADB);
  const ADJ=TER.map(()=>new Set());
  const shape=TER.map(()=>''),bord=TER.map(()=>''),cote=TER.map(()=>''),contour=TER.map(()=>'');
  for(const h of HEX){
    shape[h.t]+='M'+[0,1,2,3,4,5].map(k=>corner(h.x,h.y,k)).map(p=>f1(p[0])+' '+f1(p[1])).join('L')+'Z';
    NBO(h.c,h.r).forEach(([c,r],k)=>{
      const o=dans(c,r)?own[r][c]:-1;
      if(o===h.t)return;
      const[a,b]=EDGE[k],p=corner(h.x,h.y,a),q=corner(h.x,h.y,b);
      const seg='M'+f1(p[0])+' '+f1(p[1])+'L'+f1(q[0])+' '+f1(q[1]);
      contour[h.t]+=seg;
      if(o<0)cote[h.t]+=seg;else{ADJ[h.t].add(o);if(o>h.t)bord[h.t]+=seg;}
    });
  }
  const idT=n=>{const i=TER.findIndex(t=>t.nom===n);if(i<0)throw new Error('Territoire inconnu : '+n);return i;};
  const hexDe=i=>HEX.filter(h=>h.t===i);
  /* routes : tracées entre les deux cases les plus proches, de part et d'autre de la mer */
  const ROUTES=M.mer.map(([na,nb,w])=>{
    const a=idT(na),b=idT(nb);ADJ[a].add(b);ADJ[b].add(a);
    const A=hexDe(a),B=hexDe(b);
    if(w){
      /* par le bord : le territoire de gauche part vers la gauche, l'autre vers la droite */
      const mx=l=>l.reduce((s,h)=>s+h.x,0)/l.length;
      const[G,D]=mx(A)<mx(B)?[A,B]:[B,A];
      const hg=G.reduce((m,h)=>h.x<m.x?h:m),hd=D.reduce((m,h)=>h.x>m.x?h:m);
      return{a,b,w:1,seg:[[hg.x,hg.y,4,hg.y],[hd.x,hd.y,VW-4,hd.y]]};
    }
    let best=null,bd=1e9;
    for(const p of A)for(const q of B){const d=(p.x-q.x)**2+(p.y-q.y)**2;if(d<bd){bd=d;best=[p,q];}}
    return{a,b,seg:[[best[0].x,best[0].y,best[1].x,best[1].y]]};
  });
  /* point d'ancrage du compteur : la case la plus proche du centre de gravité du territoire */
  const ANC=TER.map((t,i)=>{const hs=hexDe(i);const mx=hs.reduce((a,h)=>a+h.x,0)/hs.length,my=hs.reduce((a,h)=>a+h.y,0)/hs.length;let b=hs[0],bd=1e9;for(const h of hs){const d=(h.x-mx)**2+(h.y-my)**2;if(d<bd){bd=d;b=h;}}return[b.x,b.y];});
  return GEO[M.id]={M,REG,TER,NT,HEX,VW,VH,ADJ,ADJA:ADJ.map(s=>[...s]),shape,bord,cote,contour,ROUTES,ANC};
}
/* la carte en cours (variables reprises par les règles et l'ordinateur) */
let M,REG,TER,NT,HEX,VW,VH,ADJ,ADJA,ANC,contour,ROUTES,TPATH=[];
const carteDe=id=>MONDES.find(m=>m.id===id)||MONDES[0];

/* ---------- interface ---------- */
root.innerHTML=`<div class="pz-wrap pz-col" id="ar-wrap">
  <div class="pz-board"><svg id="ar-svg" role="img" aria-label="Carte"></svg><div id="ar-des" hidden aria-hidden="true"></div></div>
  <div class="pz-side">
    <div class="ar-main"><div class="q-status" id="ar-status" aria-live="polite"></div>
      <div class="ar-conf" id="ar-conf" hidden></div><div class="ar-dice" id="ar-dice"></div>
      <div class="ar-act" id="ar-act"></div></div>
    <div class="pz-score" id="ar-score"></div>
    <div class="ar-more">
      <div class="ctl"><button class="btn" id="ar-new">Nouvelle<span class="pz-l"> partie</span></button><button class="btn alt" id="ar-stop">Finir la partie</button></div>
      <div class="ctl pz-opts">
        <select id="ar-carte" aria-label="Carte">${MONDES.map(m=>`<option value="${m.id}">${m.nom} (${geo(m).NT} territoires)</option>`).join('')}</select>
        <select id="ar-mode" aria-label="Adversaires"><option value="ia">Contre l'ordinateur</option><option value="duo">À plusieurs sur cet écran</option><option value="net">À distance, chacun son appareil</option></select>
        <select id="ar-n" aria-label="Nombre de joueurs"><option value="2">2 joueurs</option><option value="3" selected>3 joueurs</option><option value="4">4 joueurs</option><option value="5">5 joueurs</option><option value="6">6 joueurs</option></select>
        <select id="ar-but" aria-label="Objectif"><option value="tout">Conquérir toute la carte</option><option value="court">Partie courte</option></select>
      </div>
      <div id="ar-net" hidden></div>
      <p class="ar-reg" id="ar-univ"></p>
      <p class="ar-reg" id="ar-reg"></p>
      <p class="q-legend">À votre tour : placez vos renforts en touchant vos territoires, puis touchez un de vos territoires (au moins deux armées) et un voisin à attaquer. Les territoires attaquables s’allument en rouge. Après une conquête ou pendant un regroupement, chaque toucher sur le territoire d’arrivée y fait passer une armée (toucher le départ en reprend une). Regroupez autant de fois que vous voulez, puis finissez le tour. « Finir la partie » arrête tout : le plus grand nombre de territoires gagne. Les pointillés relient des territoires séparés par la mer.</p>
    </div>
  </div>
</div>`;
const $=id=>document.getElementById(id);
const svg=$('ar-svg'),NS='http://www.w3.org/2000/svg';
const el=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e;};
const PCOL=['#e63946','#3a86ff','#2a9d8f','#f4a261','#8e5cc9','#6c757d'];
const PNOM=['Rouge','Bleu','Vert','Orange','Violet','Gris'];
const CARTES=['⚓','✦','⛵','★']; // ancre, étoile des vents, voile ; ★ = joker
/* armées de départ : comme sur une carte de 30 territoires, à l'échelle de la carte choisie */
const DEPART={2:26,3:23,4:20,5:17,6:15};
const depart=n=>Math.max(Math.ceil(NT/n)+3,Math.round(DEPART[n]*NT/30));
const butCourt=()=>Math.round(NT*2/3);

/* couches : mer et noms (fixe), territoires (fixe), routes, surbrillance et compteurs (changent) */
const fond=el('g',{'pointer-events':'none'}),noms=el('g',{'pointer-events':'none'}),terre=el('g',{}),routes=el('g',{'pointer-events':'none'}),haut=el('g',{'pointer-events':'none'}),badges=el('g',{});
svg.append(fond,terre,noms,routes,haut,badges);
function motif(M,defs){
  const id='ar-motif-'+M.id,pat=el('pattern',{id,patternUnits:'userSpaceOnUse'});
  if(M.motif==='etoiles'){
    pat.setAttribute('width',160);pat.setAttribute('height',160);
    for(let k=0;k<26;k++){const x=hash(k,3)*160,y=hash(7,k)*160,r=.6+hash(k,k)*1.6;pat.append(el('circle',{cx:f1(x),cy:f1(y),r:f1(r),fill:'#fff',opacity:f1(.25+hash(k,11)*.6)}));}
  }else if(M.motif==='graticule'){
    pat.setAttribute('width',80);pat.setAttribute('height',80);
    pat.append(el('path',{d:'M0 .5H80M.5 0V80',fill:'none',stroke:'#ffffff1a','stroke-width':1.5}));
  }else{
    pat.setAttribute('width',40);pat.setAttribute('height',24);
    pat.append(el('path',{d:'M0 12q10-7 20 0t20 0',fill:'none',stroke:'#ffffff1f','stroke-width':2}));
  }
  defs.append(pat);return id;
}
/* change la carte affichée (sans partie : les territoires prennent la couleur de leur région) */
function charger(id){
  const g=geo(carteDe(id));
  if(M===g.M)return;
  ({M,REG,TER,NT,HEX,VW,VH,ADJ,ADJA,ANC,contour,ROUTES}=g);
  fond.textContent='';noms.textContent='';terre.textContent='';routes.textContent='';haut.textContent='';badges.textContent='';
  svg.setAttribute('viewBox',`0 0 ${VW} ${VH}`);svg.setAttribute('aria-label','Carte : '+M.nom);
  $('ar-wrap').style.setProperty('--r',VW/VH);
  $('ar-carte').value=M.id;
  const defs=el('defs',{}),mid=motif(M,defs);fond.append(defs);
  fond.append(el('rect',{x:0,y:0,width:VW,height:VH,rx:16,fill:M.fond}),el('rect',{x:0,y:0,width:VW,height:VH,rx:16,fill:`url(#${mid})`}));
  /* nom de chaque région près de sa côte */
  REG.forEach((r,ri)=>{
    const hs=HEX.filter(h=>TER[h.t].reg===ri);const minY=Math.min(...hs.map(h=>h.y)),maxY=Math.max(...hs.map(h=>h.y));
    const txt=r.nom+' +'+r.bonus,demi=txt.length*6.5;
    let mx=Math.max(demi+6,Math.min(VW-demi-6,hs.reduce((a,h)=>a+h.x,0)/hs.length));
    let y=Math.max(22,Math.min(VH-8,r.lab==='b'?maxY+HS*2.3:minY-HS*1.3));
    if(Array.isArray(r.lab)){mx=HS*SQ*r.lab[0]+HS;y=HS*1.5*r.lab[1]+HS+PADT;} // position imposée (case)
    const t=el('text',{x:f1(mx),y:f1(y),'text-anchor':'middle','font-family':'Baloo 2,sans-serif','font-weight':800,'font-size':24,fill:'#ffffffd9',stroke:M.fond,'stroke-width':5,'paint-order':'stroke'});
    t.textContent=txt;noms.append(t);
  });
  TPATH=TER.map((t,i)=>{const p=el('path',{d:g.shape[i],stroke:'none','data-t':i});const ti=el('title',{});ti.textContent=t.nom+' ('+REG[t.reg].nom+')';p.append(ti);terre.append(p);return p;});
  for(let i=0;i<NT;i++)terre.append(el('path',{d:g.bord[i],stroke:'#00000059','stroke-width':2.5,'stroke-linecap':'round',fill:'none','pointer-events':'none'}));
  for(let i=0;i<NT;i++)terre.append(el('path',{d:g.cote[i],stroke:REG[TER[i].reg].col,'stroke-width':6,'stroke-linecap':'round',fill:'none','pointer-events':'none'}));
  /* routes : au-dessus des terres, d'une case à l'autre, avec un point à chaque bout */
  ROUTES.forEach((R,k)=>{
    const g2=el('g',{'data-r':k});
    for(const[x1,y1,x2,y2]of R.seg){
      g2.append(el('line',{x1:f1(x1),y1:f1(y1),x2:f1(x2),y2:f1(y2),stroke:'#0000004d','stroke-width':6,'stroke-linecap':'round'}));
      g2.append(el('line',{x1:f1(x1),y1:f1(y1),x2:f1(x2),y2:f1(y2),stroke:'#f4fbfc','stroke-width':3,'stroke-dasharray':'3 7','stroke-linecap':'round'}));
      g2.append(el('circle',{cx:f1(x1),cy:f1(y1),r:4.5,fill:'#f4fbfc',stroke:'#0006','stroke-width':1.5}));
      if(!R.w)g2.append(el('circle',{cx:f1(x2),cy:f1(y2),r:4.5,fill:'#f4fbfc',stroke:'#0006','stroke-width':1.5}));
    }
    routes.append(g2);
  });
  $('ar-univ').textContent=M.nom+' : '+M.univers.toLowerCase()+'. '+NT+' territoires, '+REG.length+' régions ; les pointillés sont des '+M.routes+'.';
  $('ar-but').options[1].textContent='Partie courte : '+butCourt()+' territoires';
}

/* ---------- règles ---------- */
let G=null,net=null,gen=0,fast=false;
const mode=()=>$('ar-mode').value;
const salle=()=>mode()==='net'&&net&&net.salle;
const rnd=n=>Math.floor(Math.random()*n);
const de=()=>1+rnd(6);
function melange(a){for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
/* répartition de départ (tirée par l'hôte ou l'appareil) */
function tirage(n){
  const ordre=melange([...Array(NT).keys()]),own=Array(NT),arm=Array(NT).fill(1);
  ordre.forEach((t,k)=>own[t]=k%n);
  for(let p=0;p<n;p++){
    const mes=[...Array(NT).keys()].filter(t=>own[t]===p);
    let reste=depart(n)-mes.length;
    while(reste-->0)arm[mes[rnd(mes.length)]]++;
  }
  return{own,arm,premier:rnd(n)};
}
function nouvelle(n,setup,o){
  charger(o.carte||'archipels');delete root.dataset.fk;
  G={n,own:setup.own.slice(),arm:setup.arm.slice(),cur:setup.premier,phase:'renfort',pool:0,conquis:false,echanges:0,nmv:0,
    carte:M.id,but:o.but==='court'||o.but==='20'?butCourt():NT,
    joueurs:Array.from({length:n},(_,p)=>({nom:nomDe(p,n),ia:mode()==='ia'&&p!==0,cartes:[],out:false})),
    sel:-1,cible:-1,dep:null,des:null,over:-1,journal:[]};
  debutTour();
}
function nomDe(p,n){
  const s=salle();if(s)return p===s.place?'Vous':s.nom(p);
  if(mode()==='ia')return p===0?'Vous':'Ordinateur '+(n>2?p:'');
  return 'Joueur '+PNOM[p].toLowerCase();
}
const terr=p=>{let k=0;for(let t=0;t<NT;t++)if(G.own[t]===p)k++;return k;};
const armees=p=>{let k=0;for(let t=0;t<NT;t++)if(G.own[t]===p)k+=G.arm[t];return k;};
const regionsDe=p=>REG.map((r,ri)=>ri).filter(ri=>TER.every((t,i)=>t.reg!==ri||G.own[i]===p));
function renforts(p){return Math.max(3,Math.floor(terr(p)/3))+regionsDe(p).reduce((a,ri)=>a+REG[ri].bonus,0);}
const valeurEchange=k=>k<5?4+2*k:k===5?15:15+5*(k-5);
/* meilleur brelan de cartes : trois pareilles ou trois différentes (le joker remplace n'importe laquelle) */
function brelan(c){
  const idx=t=>c.map((x,i)=>x===t?i:-1).filter(i=>i>=0);
  const j=idx(3);
  for(const t of[0,1,2]){const a=idx(t);if(a.length+j.length>=3&&a.length>=1)return[...a,...j].slice(0,3);}
  const un=[0,1,2].map(t=>idx(t)[0]).filter(i=>i!=null);
  if(un.length+j.length>=3)return[...un,...j].slice(0,3);
  if(j.length>=3)return j.slice(0,3);
  return null;
}
function debutTour(){
  const p=G.cur;
  ndA=3;G.phase='renfort';G.pool=renforts(p);G.conquis=false;G.sel=-1;G.cible=-1;G.dep=null;G.nmv=0;
}
/* connectés par des territoires du même joueur (pour la manœuvre) */
function relies(a,b){
  const p=G.own[a],vu=new Set([a]),pile=[a];
  while(pile.length){const t=pile.pop();if(t===b)return true;for(const u of ADJA[t])if(!vu.has(u)&&G.own[u]===p){vu.add(u);pile.push(u);}}
  return false;
}
function suivant(){
  let p=G.cur;
  do p=(p+1)%G.n;while(G.joueurs[p].out);
  G.cur=p;debutTour();
}
const classement=()=>[...Array(G.n).keys()].filter(p=>!G.joueurs[p].out).sort((x,y)=>terr(y)-terr(x)||armees(y)-armees(x));
function verifierFin(p){if(terr(p)>=G.but){const deja=G.over>=0;G.over=p;G.phase='fin';if(!deja&&window.Profil)Profil.duel('risk',G.joueurs.map(j=>j.nom),p);return true;}return false;}

/* ---------- coups (identiques en local et à distance) ---------- */
function appliquer(d){
  if(!G||G.over>=0)return false;
  const p=G.cur,J=G.joueurs[p];
  switch(d.t){
    case 'pl':{ // renforts : liste [territoire, nombre]
      if(G.phase!=='renfort')return false;
      for(const[t,k]of d.l){if(G.own[t]!==p||k<1||k>G.pool)return false;G.arm[t]+=k;G.pool-=k;}
      if(G.pool===0&&!(J.cartes.length>=5&&brelan(J.cartes)))G.phase='attaque';
      return true;
    }
    case 'tr':{ // échange de cartes
      if(G.phase!=='renfort'&&G.phase!=='attaque')return false;
      const b=brelan(J.cartes);if(!b)return false;
      J.cartes=J.cartes.filter((_,i)=>!b.includes(i));
      G.pool+=valeurEchange(G.echanges++);G.phase='renfort';
      return true;
    }
    case 'at':{ // une attaque : dés tirés par l'attaquant
      const{a,b}=d;
      if(G.phase!=='attaque'||G.own[a]!==p||G.own[b]===p||!ADJ[a].has(b)||G.arm[a]<2)return false;
      const na=Math.max(1,Math.min(3,G.arm[a]-1,d.n||3)),nd=Math.min(2,G.arm[b]); // d.n : dés choisis par l'attaquant
      const ra=d.ra.slice(0,na).sort((x,y)=>y-x),rd=d.rd.slice(0,nd).sort((x,y)=>y-x);
      let pa=0,pd=0;
      for(let k=0;k<Math.min(na,nd);k++){if(ra[k]>rd[k])pd++;else pa++;}
      G.arm[a]-=pa;G.arm[b]-=pd;
      G.des={a,b,ra,rd,pa,pd,na,nd,k:(G.des?G.des.k:0)+1,pa0:p,pd0:G.own[b]};G.sel=a;G.cible=b;
      if(G.arm[b]===0){
        const v=G.own[b];G.own[b]=p;G.conquis=true;
        G.dep={a,b,min:na,max:G.arm[a]-1};G.phase='deplacer';G.nb=na;
        if(terr(v)===0){
          G.joueurs[v].out=true;J.cartes.push(...G.joueurs[v].cartes);G.joueurs[v].cartes=[];
          G.journal.push(J.nom+' élimine '+G.joueurs[v].nom+'.');
        }
      }
      return true;
    }
    case 'mv':{ // armées qui entrent dans le territoire conquis
      if(G.phase!=='deplacer')return false;
      const{a,b,min,max}=G.dep,n=Math.max(min,Math.min(max,d.n|0));
      G.arm[a]-=n;G.arm[b]=n;G.dep=null;G.cible=-1;
      const peut=t=>G.arm[t]>1&&ADJA[t].some(u=>G.own[u]!==p);
      G.sel=peut(b)?b:peut(a)?a:-1;
      if(verifierFin(p))return true;
      /* trop de cartes après une élimination : on échange tout de suite */
      G.phase=J.cartes.length>=6&&brelan(J.cartes)?'renfort':'attaque';
      if(G.phase==='renfort')G.pool=0;
      return true;
    }
    case 'stop':{ // partie arrêtée : le classement du moment (territoires, puis armées) décide
      const cl=classement(),[x,y]=cl;
      const egal=y!=null&&terr(x)===terr(y)&&armees(x)===armees(y);
      G.over=x;G.egal=!!egal;G.phase='fin';G.arret=cl;G.sel=-1;G.cible=-1;G.dep=null;
      if(window.Profil)Profil.duel('risk',G.joueurs.map(j=>j.nom),egal?-1:x);
      return true;
    }
    case 'fa':if(G.phase!=='attaque')return false;G.phase='manoeuvre';G.sel=-1;G.cible=-1;G.des=null;return true;
    case 'fo':{ // regroupement : autant qu'on veut, entre territoires reliés par les siens
      if(G.phase!=='manoeuvre'&&G.phase!=='attaque')return false;
      const{a,b,n}=d;
      if(G.own[a]!==p||G.own[b]!==p||a===b||n<1||n>G.arm[a]-1||!relies(a,b))return false;
      G.arm[a]-=n;G.arm[b]+=n;G.phase='manoeuvre';G.nmv++;G.des=null;
      G.sel=-1;G.cible=-1;G.dernier=[a,b];
      if(d.c!=null){ // ancien format : le regroupement finissait le tour
        if(G.conquis&&d.c>=0&&d.c<=3)J.cartes.push(d.c);
        suivant();
      }
      return true;
    }
    case 'ft':{ // fin du tour, avec la carte gagnée
      if(G.phase!=='manoeuvre'&&G.phase!=='attaque')return false;
      if(G.conquis&&d.c>=0&&d.c<=3)J.cartes.push(d.c);
      G.des=null;G.dernier=null;suivant();return true;
    }
  }
  return false;
}
function carteTiree(){return rnd(44)<2?3:rnd(3);}
/* un coup joué sur cet appareil : appliqué, puis envoyé aux autres */
function jouer(d){
  if(!appliquer(d))return false;
  const s=salle();if(s)s.envoyer(d);
  rendu();suite();return true;
}

/* ---------- ordinateur ---------- */
function iaCoup(){
  const p=G.cur,J=G.joueurs[p];
  if(G.phase==='renfort'){
    if(brelan(J.cartes)&&(J.cartes.length>=5||G.pool===0||Math.random()<.7))return{t:'tr'};
    if(G.pool===0)return null;
    const[t]=iaCible(p);
    return{t:'pl',l:[[t,G.pool]]};
  }
  if(G.phase==='deplacer'){
    const{a,min,max}=G.dep;
    const menaceA=ADJA[a].some(u=>G.own[u]!==p);
    return{t:'mv',n:menaceA?Math.max(min,Math.ceil(max*.6)):max};
  }
  if(G.phase==='attaque'){
    if(J.cartes.length>=5&&brelan(J.cartes))return{t:'tr'};
    let best=null,bv=0;
    for(let a=0;a<NT;a++){
      if(G.own[a]!==p||G.arm[a]<2)continue;
      for(const b of ADJA[a]){
        if(G.own[b]===p)continue;
        const ratio=(G.arm[a]-1)/G.arm[b];
        if(G.arm[a]<3&&G.arm[b]>1)continue;
        if(ratio<1.15&&!(G.arm[a]>=4&&ratio>=.9&&valeur(p,b)>3))continue;
        const v=ratio*2+valeur(p,b);
        if(v>bv){bv=v;best=[a,b];}
      }
    }
    /* pas d'attaque utile : on s'arrête (après au moins une conquête si possible) */
    if(!best)return{t:'fa'};
    const[a,b]=best;
    return{t:'at',a,b,ra:[de(),de(),de()],rd:[de(),de()]};
  }
  if(G.phase==='manoeuvre'){
    /* armées d'un territoire de l'intérieur vers la frontière la plus menacée qu'il rejoint */
    let src=-1,sa=1;
    if(G.nmv<4)for(let t=0;t<NT;t++)if(G.own[t]===p&&G.arm[t]>sa&&!ADJA[t].some(u=>G.own[u]!==p)){sa=G.arm[t];src=t;}
    if(src>=0){
      let dst=-1,dv=-1;
      for(let t=0;t<NT;t++){if(G.own[t]!==p||t===src)continue;const m=ADJA[t].filter(u=>G.own[u]!==p).reduce((x,u)=>x+G.arm[u],0);if(m>dv&&relies(src,t)){dv=m;dst=t;}}
      if(dst>=0&&dv>0&&G.nmv<4)return{t:'fo',a:src,b:dst,n:G.arm[src]-1};
    }
    return{t:'ft',c:carteTiree()};
  }
  return null;
}
/* intérêt de prendre le territoire b pour le joueur p */
function valeur(p,b){
  const r=TER[b].reg,tot=REG[r].t.length;let mien=0;const prop=new Set();
  for(let t=0;t<NT;t++)if(TER[t].reg===r){if(G.own[t]===p)mien++;prop.add(G.own[t]);}
  let v=1+REG[r].bonus*(mien+1)/tot;
  if(mien+1===tot)v+=REG[r].bonus*1.5;
  if(prop.size===1)v+=REG[r].bonus; // casse la région d'un adversaire
  if(terr(G.own[b])===1)v+=4; // élimination
  return v-G.arm[b]*.15;
}
/* où poser les renforts : face à la cible la plus intéressante */
function iaCible(p){
  let best=null,bv=-1e9;
  for(let a=0;a<NT;a++){
    if(G.own[a]!==p)continue;
    for(const b of ADJA[a]){if(G.own[b]===p)continue;const v=valeur(p,b)*2-G.arm[b]*.4+G.arm[a]*.25;if(v>bv){bv=v;best=[a,b];}}
  }
  if(!best){const a=G.own.indexOf(p);best=[a,-1];}
  return best;
}

/* ---------- affichage ---------- */
const moi=()=>{const s=salle();if(s)return s.place;if(mode()==='ia')return 0;return G?G.cur:0;};
const estIA=()=>G&&G.joueurs[G.cur].ia;
function aMoi(){
  if(!G||G.over>=0)return false;
  if(mode()==='net'){const s=salle();return !!(s&&s.pret&&G.cur===s.place);}
  return !estIA();
}
let aide=''; // conseil affiché après un toucher qui ne fait rien (propre à cet appareil)
const teinte=(hex,k)=>{const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;const m=v=>Math.round(v+(255-v)*k);return`rgb(${m(r)},${m(g)},${m(b)})`;};
const peutAttaquer=t=>G.arm[t]>1&&ADJA[t].some(u=>G.own[u]!==G.own[t]);
/* territoires à toucher maintenant (les autres sont pâlis) */
function cibles(){
  const s=new Set();
  if(!G||!aMoi())return s;
  const p=G.cur;
  if(G.phase==='renfort'&&G.pool>0){for(let t=0;t<NT;t++)if(G.own[t]===p)s.add(t);}
  else if(G.phase==='attaque'){
    if(G.sel>=0&&G.arm[G.sel]>1){for(const b of ADJA[G.sel])if(G.own[b]!==p)s.add(b);}
    else{for(let t=0;t<NT;t++)if(G.own[t]===p&&peutAttaquer(t))s.add(t);}
  }else if(G.phase==='manoeuvre'){
    if(G.sel>=0){for(let t=0;t<NT;t++)if(t!==G.sel&&G.own[t]===p&&relies(G.sel,t))s.add(t);}
    else{for(let t=0;t<NT;t++)if(G.own[t]===p&&G.arm[t]>1&&ADJA[t].some(u=>G.own[u]===p))s.add(t);}
  }
  return s;
}
const routeEntre=(a,b)=>ROUTES.find(R=>R.a===a&&R.b===b||R.a===b&&R.b===a);
/* flèche d'un compteur à l'autre (ou la route surlignée quand elle passe par le bord de la carte) */
function fleche(a,b,col,dash,w=5){
  const R=routeEntre(a,b);
  if(R&&R.w){for(const[x1,y1,x2,y2]of R.seg)haut.append(el('line',{x1,y1,x2,y2,stroke:col,'stroke-width':w,'stroke-linecap':'round','stroke-dasharray':dash||'none'}));return;}
  const[x1,y1]=ANC[a],[x2,y2]=ANC[b],L=Math.hypot(x2-x1,y2-y1)||1,ux=(x2-x1)/L,uy=(y2-y1)/L;
  const sx=x1+ux*20,sy=y1+uy*20,ex=x2-ux*24,ey=y2-uy*24,k=w/5;
  if(L<50)return;
  haut.append(el('line',{x1:f1(sx),y1:f1(sy),x2:f1(ex-ux*8*k),y2:f1(ey-uy*8*k),stroke:'#0007','stroke-width':w+4,'stroke-linecap':'round','stroke-dasharray':dash||'none'}));
  haut.append(el('line',{x1:f1(sx),y1:f1(sy),x2:f1(ex-ux*8*k),y2:f1(ey-uy*8*k),stroke:col,'stroke-width':w,'stroke-linecap':'round','stroke-dasharray':dash||'none'}));
  const px=-uy,py=ux,h=12*Math.max(k,.8),l=10*Math.max(k,.8);
  haut.append(el('path',{d:`M${f1(ex+ux*4)} ${f1(ey+uy*4)}L${f1(ex-ux*h+px*l)} ${f1(ey-uy*h+py*l)}L${f1(ex-ux*h-px*l)} ${f1(ey-uy*h-py*l)}Z`,fill:col,stroke:'#0007','stroke-width':1.5}));
}
/* armées affichées : celles de la partie, avec le déplacement en cours de réglage (G.nb) */
function armeesVues(){
  const A=G.arm.slice();
  if(G.phase==='deplacer'&&G.dep){A[G.dep.a]-=G.nb;A[G.dep.b]=G.nb;}
  else if(G.phase==='manoeuvre'&&G.sel>=0&&G.cible>=0&&G.nb>0){A[G.sel]-=G.nb;A[G.cible]+=G.nb;}
  return A;
}
/* voisins ennemis du territoire qui attaque (affichés en rouge) */
const attaquables=()=>G&&aMoi()&&G.phase==='attaque'&&G.sel>=0&&G.arm[G.sel]>1?ADJA[G.sel].filter(b=>G.own[b]!==G.cur):[];
function dessin(){
  haut.textContent='';badges.textContent='';
  if(!G){for(let t=0;t<NT;t++)TPATH[t].setAttribute('fill',teinte(REG[TER[t].reg].col,.35));return;}
  const c=cibles(),cib=new Set(attaquables()),A=armeesVues();
  for(let t=0;t<NT;t++){
    const pale=c.size&&!c.has(t)&&t!==G.sel&&t!==G.cible;
    TPATH[t].setAttribute('fill',teinte(PCOL[G.own[t]],pale?.66:.3));
  }
  const ligne=(t,col,w,cls)=>{const e=el('path',{d:contour[t],'stroke-linecap':'round',fill:'none',stroke:col,'stroke-width':w,'stroke-linejoin':'round'});if(cls)e.setAttribute('class',cls);haut.append(e);};
  for(const t of c)if(t!==G.sel&&t!==G.cible&&!cib.has(t))ligne(t,'#ffffffa6',2.5);
  /* attaquables : contour rouge qui clignote et flèche en pointillés depuis l'attaquant */
  for(const t of cib)if(t!==G.cible){ligne(t,'#ff3b3b',6,'ar-cible');fleche(G.sel,t,'#ff8a8a','1 8',3);}
  if(G.sel>=0)ligne(G.sel,'#fff',6);
  if(G.cible>=0)ligne(G.cible,'#ffd23f',6);
  if(G.sel>=0&&G.cible>=0)fleche(G.sel,G.cible,G.phase==='attaque'?'#ffd23f':'#fff');
  else if(G.phase==='deplacer'&&G.dep)fleche(G.dep.a,G.dep.b,'#ffd23f');
  else if(G.dernier&&G.phase==='manoeuvre')fleche(G.dernier[0],G.dernier[1],'#ffffffb3','6 6');
  for(let t=0;t<NT;t++){
    const[x,y]=ANC[t],o=G.own[t],on=c.has(t)||t===G.sel||t===G.cible,rouge=cib.has(t)&&t!==G.cible;
    const g=el('g',{'data-t':t});
    g.append(el('circle',{cx:x,cy:y,r:18,fill:PCOL[o],stroke:t===G.cible?'#ffd23f':rouge?'#ff3b3b':on?'#fff':'#0006','stroke-width':on?4:2}));
    if(A[t]!==G.arm[t])g.append(el('circle',{cx:x,cy:y,r:23,fill:'none',stroke:'#ffd23f','stroke-width':2.5,'stroke-dasharray':'4 3'}));
    const tx=el('text',{x,y:y+7,'text-anchor':'middle','font-family':'Baloo 2,sans-serif','font-weight':800,'font-size':A[t]>99?15:20,fill:'#fff','pointer-events':'none'});tx.textContent=A[t];
    g.append(tx);badges.append(g);
  }
}
const nomT=t=>TER[t].nom;
/* faces de dés à points */
const PIPS=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
const points=v=>[...Array(9).keys()].map(i=>`<i${PIPS[v].includes(i)?' class="o"':''}></i>`).join('');
const face=(v,cls)=>`<span class="ar-f ${cls}" data-v="${v}">${points(v)}</span>`;
/* dés perdants : chaque paire comparée, le plus fort gagne, la défense gagne les égalités */
function facesDes(D){
  const m=Math.min(D.ra.length,D.rd.length);
  const fa=D.ra.map((v,k)=>face(v,'a'+(k>=m?' x':D.ra[k]>D.rd[k]?'':' perd'))).join('');
  const fd=D.rd.map((v,k)=>face(v,'d'+(k<m&&D.ra[k]>D.rd[k]?' perd':''))).join('');
  return[fa,fd];
}
function bilanDes(D){
  if(G.own[D.b]===D.pa0&&G.over<0&&G.phase==='deplacer')return nomT(D.b)+' est conquis !';
  const t=[];if(D.pa)t.push(nomT(D.a)+' −'+D.pa);if(D.pd)t.push(nomT(D.b)+' −'+D.pd);
  return t.join(' · ');
}
let vuDes=null,tDes=0;
/* grand panneau des dés, posé sur la carte à côté du combat ; un nouveau jet fait rouler les dés */
function panneauDes(){
  const ov=$('ar-des'),D=G&&G.des;
  if(!D||G.arret||!(G.phase==='deplacer'||G.sel===D.a&&G.cible===D.b)){ov.hidden=true;return;}
  const[fa,fd]=facesDes(D),ca=D.pa0!=null?PCOL[D.pa0]:'#e63946',cd=D.pd0!=null?PCOL[D.pd0]:'#fff';
  ov.innerHTML=`<span class="ar-qui"><span style="background:${ca}"></span>${nomT(D.a)}</span><span class="ar-ln">${fa}</span>`+
    `<span class="ar-qui"><span style="background:${cd}"></span>${nomT(D.b)}</span><span class="ar-ln">${fd}</span><span class="ar-bil">${bilanDes(D)}</span>`;
  const[xa,ya]=ANC[D.a],[xb,yb]=ANC[D.b],mx=(xa+xb)/2,haut1=(ya+yb)/2>VH*.5;
  ov.style.left=Math.max(16,Math.min(84,mx/VW*100))+'%';
  ov.style.top=(haut1?Math.min(ya,yb):Math.max(ya,yb))/VH*100+'%';
  ov.style.transform=haut1?'translate(-50%,calc(-100% - 30px))':'translate(-50%,30px)';
  ov.hidden=false;
  if(D===vuDes)return;
  vuDes=D;ov.classList.remove('vieux');clearTimeout(tDes);
  tDes=setTimeout(()=>ov.classList.add('vieux'),2600);
  /* roulement : quelques faces au hasard, puis la vraie */
  const fs=[...ov.querySelectorAll('.ar-f')];
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!fs.length)return;
  fs.forEach(f=>{f.classList.add('roule');f.innerHTML=points(1+rnd(6));});
  let n=0;const tic=setInterval(()=>{
    if(++n<4){fs.forEach(f=>{f.innerHTML=points(1+rnd(6));});return;}
    clearInterval(tic);fs.forEach(f=>{f.classList.remove('roule');f.classList.add('pose');f.innerHTML=points(+f.dataset.v);});
  },60);
}
let confStop=false; // « Finir la partie ? » affiché
function rendu(){
  dessin();
  const st=$('ar-status'),act=$('ar-act'),s=salle(),cf=$('ar-conf');
  act.innerHTML='';
  $('ar-stop').disabled=!G||G.over>=0||(mode()==='net'&&!(s&&s.pret));
  if(!G||G.over>=0)confStop=false;
  cf.hidden=!confStop;
  if(confStop)cf.innerHTML=`<p>Finir la partie maintenant${mode()==='net'?' (pour tout le monde)':''} ? Le joueur qui tient le plus de territoires, puis d’armées, gagne.</p><button class="btn" data-s="oui">Oui, finir</button><button class="btn alt" data-s="non">Non, on garde la partie</button>`;
  if(!G){
    st.textContent=mode()==='net'?(s?'En attente des autres joueurs…':'Créez une partie ou rejoignez-en une avec son code.'):'Choisissez une carte et vos réglages, puis Nouvelle partie.';
    $('ar-score').innerHTML='';$('ar-dice').innerHTML='';$('ar-reg').textContent='';panneauDes();return;
  }
  const J=G.joueurs[G.cur],nom=J.nom,dir=aMoi(),qui=mode()==='duo'?nom+' : ':'';
  const B=(id,t,alt,dis,cls)=>`<button class="btn${alt?' alt':''}${cls?' '+cls:''}" data-a="${id}"${dis?' disabled':''}>${t}</button>`;
  const ech=()=>brelan(J.cartes)?B('tr','Échanger 3 cartes (+'+valeurEchange(G.echanges)+')',J.cartes.length<5):'';
  const reglage=(min,max)=>`<span class="ar-mvn">${B('m-','−',1,G.nb<=min)}<b>${G.nb}</b>${B('m+','+',1,G.nb>=max)}</span>`+(G.nb<max?B('mtout','Tout ('+max+')',1):'');
  if(G.over>=0){
    const n=G.joueurs[G.over].nom;
    if(G.arret){
      st.textContent=G.egal?'Partie finie : égalité entre '+G.arret.slice(0,2).map(p=>G.joueurs[p].nom).join(' et ')+'.':
        'Partie finie : '+(n==='Vous'?'vous gagnez la partie !':n+' gagne la partie !');
      act.innerHTML='<ol class="ar-fin">'+G.arret.map(p=>`<li><b style="color:${PCOL[p]}">${G.joueurs[p].nom}</b> : ${terr(p)} territoires, ${armees(p)} armées</li>`).join('')+'</ol>';
    }else st.textContent=n==='Vous'?'Vous gagnez la partie !':n+' gagne la partie !';
  }
  else if(!dir)st.textContent=(estIA()?nom+' joue…':'Au tour de '+nom+'…');
  else if(G.phase==='renfort'){
    st.textContent=qui+(G.pool?`placez ${G.pool} renfort${G.pool>1?'s':''} sur vos territoires.`:'échangez vos cartes.');
    act.innerHTML=ech()+(G.pool?B('auto','Répartir le reste',1):'');
  }else if(G.phase==='attaque'){
    if(G.sel>=0&&G.cible>=0&&G.arm[G.sel]>1&&G.own[G.cible]!==G.cur){
      st.textContent=`${nomT(G.sel)} (${G.arm[G.sel]}) attaque ${nomT(G.cible)} (${G.arm[G.cible]}) : lancez les dés (ou touchez encore la cible).`;
      const mx=Math.min(3,G.arm[G.sel]-1),nv=Math.min(ndA,mx);
      if(mx>1)act.innerHTML=`<span class="ar-mvn ar-nd" title="Moins de dés : moins d’armées obligées d’entrer dans le territoire conquis">Dés :${[1,2,3].filter(k=>k<=mx).map(k=>`<button class="btn${k===nv?'':' alt'}" data-a="nd${k}" aria-pressed="${k===nv}">${k}</button>`).join('')}</span>`;
      act.innerHTML+=B('at1','🎲 Lancer '+(nv>1?nv+' dés':'1 dé'),0,0,'ar-roll')+B('atx','Jusqu’au bout',1)+B('ann','Annuler',1)+B('fa','Fin des attaques',1);
    }else if(G.sel>=0&&G.arm[G.sel]>1){
      const k=attaquables().length;
      st.textContent=`Depuis ${nomT(G.sel)} (${G.arm[G.sel]}) : ${k} territoire${k>1?'s':''} attaquable${k>1?'s':''}, en rouge. Touchez celui à attaquer.`;
      act.innerHTML=B('ann','Annuler',1)+B('fa','Fin des attaques',1);
    }
    else{st.textContent=qui+'touchez le territoire qui attaque (2 armées ou plus), ou directement un voisin ennemi.';act.innerHTML=B('fa','Fin des attaques',1);}
    if(J.cartes.length>=5&&brelan(J.cartes))act.innerHTML=B('tr','Échanger 3 cartes (+'+valeurEchange(G.echanges)+')')+act.innerHTML;
  }else if(G.phase==='deplacer'){
    const{min,max,a,b}=G.dep;
    if(min===max){st.textContent=`${nomT(b)} est conquis ! ${min} armée${min>1?'s y entrent':' y entre'} : touchez ${nomT(b)} ou Avancer.`;act.innerHTML=B('mv','Avancer '+min);}
    else{
      st.textContent=`${nomT(b)} est conquis ! Touchez ${nomT(b)} pour y faire entrer une armée de plus, ${nomT(a)} pour en reprendre une (${min} au moins).`;
      act.innerHTML=reglage(min,max)+B('mv','Avancer '+G.nb);
    }
  }else if(G.phase==='manoeuvre'){
    const fait=G.nmv?` <span class="ar-nb">${G.nmv} regroupement${G.nmv>1?'s':''} fait${G.nmv>1?'s':''}</span>`:'';
    if(G.sel>=0&&G.cible>=0){
      const max=G.arm[G.sel]-1;
      st.textContent=`De ${nomT(G.sel)} vers ${nomT(G.cible)} : touchez ${nomT(G.cible)} pour ajouter une armée, ${nomT(G.sel)} pour en retirer.`;
      act.innerHTML=reglage(1,max)+B('fo','Déplacer '+G.nb)+B('ann','Annuler',1);
    }else{
      st.textContent=G.sel>=0?`Depuis ${nomT(G.sel)} (${G.arm[G.sel]}) : touchez un de vos territoires reliés.`:qui+'regroupez vos armées (autant de fois que vous voulez) : touchez un territoire de départ, ou finissez le tour.';
      act.innerHTML=(G.sel>=0?B('ann','Annuler',1):'')+B('ft','Fin du tour')+fait;
    }
  }
  if(aide&&dir&&G.over<0)st.textContent=aide;
  aide='';
  /* dés : rappel dans le panneau, et grand panneau sur la carte */
  const D=G.des;
  if(D&&!G.arret){const[fa,fd]=facesDes(D);$('ar-dice').innerHTML=fa+'<span>contre</span>'+fd+`<span>${D.pa?'−'+D.pa+' attaque':''}${D.pa&&D.pd?', ':''}${D.pd?'−'+D.pd+' défense':''}</span>`;}
  else $('ar-dice').innerHTML='';
  panneauDes();
  /* joueurs */
  $('ar-score').innerHTML=G.joueurs.map((j,p)=>`<div class="pz-pl ar-pl${p===G.cur&&G.over<0?' on':''}${j.out?' out':''}"><span class="pz-dot" style="background:${PCOL[p]}"></span><span>${j.nom}<br><small>${terr(p)} territoires · ${armees(p)} armées${!j.out&&p===G.cur&&G.phase==='renfort'?' · +'+renforts(p)+' par tour':''}</small></span><span class="ar-cards" title="Cartes">${(p===moi()||mode()!=='net')&&!j.ia?j.cartes.map(c=>`<i class="ar-card">${CARTES[c]}</i>`).join(''):j.cartes.map(()=>'<i class="ar-card">?</i>').join('')}</span><b>${j.out?'':terr(p)}</b></div>`).join('');
  $('ar-reg').innerHTML='Bonus par région tenue en entier : '+REG.map((r,ri)=>{
    const ts=TER.map((t,i)=>i).filter(i=>TER[i].reg===ri),o=G.own[ts[0]],tenu=ts.every(i=>G.own[i]===o);
    return`<span><i style="background:${r.col}"></i>${r.nom} +${r.bonus}${tenu?' ('+G.joueurs[o].nom+')':''}</span>`;}).join(' · ')+'. Échanges de cartes : 4, 6, 8, 10, 12, 15 puis +5.'+(G.but<NT?' Victoire à '+G.but+' territoires.':'');
  $('ar-n').disabled=$('ar-but').disabled=$('ar-carte').disabled=!!(s&&s.pret&&s.place!==0);
}
/* l'ordinateur enchaîne ses actions, une à une, pour qu'on les voie */
function suite(){
  if(!G||G.over>=0||!estIA()||mode()==='net')return;
  const my=++gen;
  const delai=G.phase==='attaque'?420:G.phase==='renfort'?550:450;
  setTimeout(()=>{
    if(my!==gen||!G||!estIA())return;
    const d=iaCoup();
    if(!d||!appliquer(d)){appliquer({t:'ft',c:carteTiree()});}
    rendu();suite();
  },delai);
}
function auTerritoire(t){
  if(!aMoi())return;
  const p=G.cur,mien=G.own[t]===p;
  if(G.phase==='renfort'){
    if(mien&&G.pool>0)jouer({t:'pl',l:[[t,1]]});
    else if(G.pool>0){aide='Placez vos renforts sur vos propres territoires.';rendu();}
    return;
  }
  if(G.phase==='attaque'){
    if(mien){
      if(t===G.sel){G.sel=-1;G.cible=-1;}
      else if(G.arm[t]<2)aide=nomT(t)+' n’a qu’une armée : il en faut au moins 2 pour attaquer.';
      else if(!peutAttaquer(t))aide=nomT(t)+' n’a aucun voisin ennemi.';
      else{G.sel=t;if(!(G.cible>=0&&ADJ[t].has(G.cible)))G.cible=-1;}
    }else if(t===G.cible&&G.sel>=0&&G.arm[G.sel]>1){jouer(attaque());return;}
    else if(G.sel>=0&&G.arm[G.sel]>1&&ADJ[G.sel].has(t))G.cible=t;
    else{
      /* ennemi touché sans attaquant choisi (ou pas voisin) : le plus fort de ses voisins à soi attaque */
      const att=ADJA[t].filter(u=>G.own[u]===p&&G.arm[u]>1).sort((x,y)=>G.arm[y]-G.arm[x])[0];
      if(att!=null){G.sel=att;G.cible=t;}
      else aide='Aucun de vos territoires voisins de '+nomT(t)+' n’a 2 armées pour l’attaquer.';
    }
    rendu();return;
  }
  /* après une conquête : chaque toucher fait passer une armée d'un côté ou de l'autre */
  if(G.phase==='deplacer'){
    const{a,b,min,max}=G.dep;
    if(t===b&&min===max){jouer({t:'mv',n:min});return;}
    if(t===b){if(G.nb<max)G.nb++;else aide='Il doit rester au moins une armée dans '+nomT(a)+'.';}
    else if(t===a){if(G.nb>min)G.nb--;else aide='Au moins '+min+' armée'+(min>1?'s doivent':' doit')+' entrer dans '+nomT(b)+'.';}
    else aide='Touchez '+nomT(b)+' pour y faire entrer une armée, '+nomT(a)+' pour en reprendre une, puis Avancer.';
    rendu();return;
  }
  /* regroupement : départ, puis arrivée ; toucher l'arrivée ajoute une armée, le départ en retire une */
  if(G.phase==='manoeuvre'){
    if(!mien){aide='Regroupement : touchez un de vos territoires.';rendu();return;}
    if(G.sel<0){if(G.arm[t]>1)G.sel=t;else aide=nomT(t)+' n’a qu’une armée : choisissez un territoire qui en a au moins 2.';}
    else if(t===G.sel){if(G.cible<0)G.sel=-1;else if(G.nb>1)G.nb--;else G.cible=-1;}
    else if(t===G.cible){if(G.nb<G.arm[G.sel]-1)G.nb++;else aide='Il doit rester au moins une armée dans '+nomT(G.sel)+'.';}
    else if(relies(G.sel,t)){G.cible=t;G.nb=1;}
    else if(G.arm[t]>1){G.sel=t;G.cible=-1;}
    else aide=nomT(t)+' n’est pas relié à '+nomT(G.sel)+' par vos territoires.';
    rendu();
  }
}
let ndA=3; // dés d'attaque choisis (moins de dés = moins d'armées obligées d'avancer)
function attaque(){return{t:'at',a:G.sel,b:G.cible,n:ndA,ra:[de(),de(),de()],rd:[de(),de()]};}
const maxNb=()=>G.phase==='deplacer'?G.dep.max:G.arm[G.sel]-1,minNb=()=>G.phase==='deplacer'?G.dep.min:1;
$('ar-act').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!G||!aMoi())return;
  const a=b.dataset.a;
  if(a==='tr')jouer({t:'tr'});
  else if(a==='auto'){
    /* le reste des renforts : sur les territoires en première ligne, au hasard */
    const p=G.cur,front=[...Array(NT).keys()].filter(t=>G.own[t]===p&&ADJA[t].some(u=>G.own[u]!==p));
    const l=new Map();for(let k=0;k<G.pool;k++){const t=front[rnd(front.length)];l.set(t,(l.get(t)||0)+1);}
    jouer({t:'pl',l:[...l]});
  }
  else if(/^nd[123]$/.test(a)){ndA=+a[2];rendu();}
  else if(a==='at1')jouer(attaque());
  else if(a==='atx'){
    /* on relance tant que l'attaquant a plus d'une armée et que le territoire résiste */
    const my=++gen,b0=G.cible;
    const tour=()=>{if(my!==gen||!G||G.phase!=='attaque'||G.own[b0]===G.cur||G.arm[G.sel]<2||G.cible!==b0)return;jouer(attaque());setTimeout(tour,320);};
    tour();
  }
  else if(a==='ann'){G.sel=-1;G.cible=-1;rendu();}
  else if(a==='fa')jouer({t:'fa'});
  else if(a==='m+'){G.nb=Math.min(maxNb(),G.nb+1);rendu();}
  else if(a==='m-'){G.nb=Math.max(minNb(),G.nb-1);rendu();}
  else if(a==='mtout'){G.nb=maxNb();rendu();}
  else if(a==='mv')jouer({t:'mv',n:G.nb!=null?G.nb:G.dep.min});
  else if(a==='fo')jouer({t:'fo',a:G.sel,b:G.cible,n:G.nb});
  else if(a==='ft')jouer({t:'ft',c:carteTiree()});
});
/* finir la partie : demandé à n'importe quel moment, par n'importe quel joueur, après confirmation */
$('ar-stop').onclick=()=>{if(!G||G.over>=0)return;confStop=true;rendu();$('ar-conf').scrollIntoView({block:'nearest',behavior:'smooth'});};
$('ar-conf').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  confStop=false;
  if(b.dataset.s==='oui'&&G&&G.over<0){
    gen++;
    if(!appliquer({t:'stop'}))return rendu();
    const s=salle();if(s)s.envoyer({t:'stop'});
  }
  rendu();
});
/* le toucher vise l'élément touché (territoire ou compteur) : pas de calcul de position, juste même zoomé */
svg.addEventListener('click',e=>{
  const n=e.target.closest&&e.target.closest('[data-t]');
  if(n){auTerritoire(+n.getAttribute('data-t'));return;}
  if(G&&aMoi()&&(G.phase==='attaque'||G.phase==='manoeuvre')&&G.sel>=0){G.sel=-1;G.cible=-1;rendu();}
});

const CLE='ludo-risk-carte';
const options=()=>({but:$('ar-but').value,carte:$('ar-carte').value});
function nouvellePartie(){
  gen++;
  const n=+$('ar-n').value,o=options();
  if(mode()==='net'){const s=salle();if(s&&s.pret&&s.place===0){const d={t:'new',n:s.places,o:s.opts||o,setup:null};charger(d.o.carte||'archipels');d.setup=tirage(s.places);s.envoyer(d);nouvelle(d.n,d.setup,d.o);rendu();}return;}
  charger(o.carte);nouvelle(n,tirage(n),o);rendu();suite();
}
$('ar-new').onclick=nouvellePartie;
for(const id of['ar-n','ar-but'])$(id).onchange=()=>{if(mode()!=='net')nouvellePartie();};
$('ar-carte').onchange=()=>{
  try{localStorage.setItem(CLE,$('ar-carte').value);}catch(e){}
  if(mode()!=='net')nouvellePartie();
  else{const s=salle();if(s&&s.pret&&s.place===0)nouvellePartie();else if(!G){charger($('ar-carte').value);rendu();}}
};
$('ar-mode').addEventListener('change',()=>{gen++;if(mode()==='net'){G=null;rendu();}else nouvellePartie();});

/* ---------- à distance : 2 à 6 joueurs, l'hôte (place 0) choisit la carte et tire la répartition ---------- */
net=Reseau.brancher($('ar-mode'),$('ar-net'),{vue:'risk',
  get places(){return +$('ar-n').value;},
  opts:options,
  entree:()=>{gen++;G=null;rendu();},
  debut:s=>{
    gen++;G=null;$('ar-n').value=String(s.places);
    if(s.opts&&s.opts.but)$('ar-but').value=s.opts.but;
    if(s.opts&&s.opts.carte)charger(s.opts.carte);
    rendu();
    /* le journal est rejoué juste après : s'il ne contient pas encore de partie, l'hôte la lance */
    setTimeout(()=>{if(s.place===0&&!G)nouvellePartie();},0);
  },
  coup:d=>{
    if(d.t==='new'){nouvelle(d.n,d.setup,d.o||{});rendu();return;}
    if(appliquer(d))rendu();
  },
  fin:()=>{if(mode()==='net'){gen++;G=null;$('ar-mode').value='ia';$('ar-net').hidden=true;nouvellePartie();}}
});
/* noms à jour quand les joueurs arrivent */
setInterval(()=>{const s=salle();if(!s||!G||!s.pret)return;let ch=false;for(let p=0;p<G.n;p++){const n=p===s.place?'Vous':s.nom(p);if(G.joueurs[p].nom!==n){G.joueurs[p].nom=n;ch=true;}}if(ch)rendu();},2000);

let started=false;
const go=()=>{if(started)return;started=true;if(mode()!=='net')nouvellePartie();else rendu();};
window.addEventListener('view',e=>{if(e.detail==='risk')go();});
{let c0='archipels';try{c0=localStorage.getItem(CLE)||c0;}catch(e){}charger(c0);}
dessin();rendu();
if(location.hash.slice(1).split('/')[0]==='risk')go();
window.__archipels={get TER(){return TER;},get ADJ(){return ADJ;},get HEX(){return HEX;},get REG(){return REG;},get ROUTES(){return ROUTES;},get M(){return M;},
  get G(){return G;},MONDES,geo,charger,appliquer,iaCoup,brelan,renforts,auTerritoire,rendu,cibles};
}
