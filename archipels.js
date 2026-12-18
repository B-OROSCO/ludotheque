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
#ar-app .pz-board svg{cursor:pointer}
#ar-app .pz-side>.ar-main{grid-column:1;grid-row:1}#ar-app .pz-side>.pz-score{grid-column:2;grid-row:1/3}#ar-app .pz-side>.ar-more{grid-column:1;grid-row:2}
#ar-app .ar-main .q-status{margin-bottom:6px}#ar-app .ar-dice:empty,#ar-app .ar-act:empty{display:none}
`;
document.head.append(st);

/* ---------- la carte ---------- */
const GW=36,GH=22,HS=20,SQ=Math.sqrt(3),PADT=36,PADB=36;
const REG=[
  {nom:'Les Brumes',bonus:3,col:'#7c8fa6',t:['Phare-Gris','Vieux-Port','Cap Brumeux','Lande','Tourbière'],c:[[3,3],[6,2],[9,3],[4,6],[7,6]]},
  {nom:'Les Falaises',bonus:3,col:'#9b7653',t:['Nid-d’Aigle','Pointe-Nord','Grand-Récif','Anse Bleue','Hautes-Roches','Belvédère'],c:[[24,2],[27,2],[30,2],[32,5],[29,5],[26,5]]},
  {nom:'La Grande Terre',bonus:5,col:'#5f8d4e',t:['Moulins','Citadelle','Vergers','Carrières','Lac-Miroir','Plaine d’Or','Forêt-Profonde'],c:[[14,9],[17,8],[20,9],[13,12],[16,12],[19,12],[22,12]]},
  {nom:'Les Dunes',bonus:2,col:'#c9a66b',t:['Oasis','Mirage','Erg Rouge','Caravansérail'],c:[[3,14],[6,13],[4,17],[7,16]]},
  {nom:'Les Palmes',bonus:3,col:'#3f9c8f',t:['Lagune','Cocotiers','Mangrove','Volcan','Baie-des-Tortues'],c:[[28,12],[31,12],[29,15],[32,15],[30,18]]},
  {nom:'L’Atoll',bonus:2,col:'#d97a8a',t:['Corail','Perles','Îlot-Sable'],c:[[15,18],[18,18],[16,20]]},
];
const TER=[];REG.forEach((r,ri)=>r.t.forEach((n,k)=>TER.push({nom:n,reg:ri,c:r.c[k]})));
const NT=TER.length;
/* routes maritimes (par nom de territoire) */
const MER=[['Tourbière','Moulins'],['Cap Brumeux','Citadelle'],['Tourbière','Mirage'],['Belvédère','Vergers'],['Hautes-Roches','Lagune'],['Anse Bleue','Cocotiers'],
  ['Forêt-Profonde','Lagune'],['Lac-Miroir','Corail'],['Carrières','Mirage'],['Caravansérail','Corail'],['Perles','Mangrove'],['Belvédère','Forêt-Profonde']];
const cube=(c,r)=>{const q=c-(r-(r&1))/2;return[q,r,-q-r];};
const hdist=(a,b)=>{const A=cube(a[0],a[1]),B=cube(b[0],b[1]);return Math.max(Math.abs(A[0]-B[0]),Math.abs(A[1]-B[1]),Math.abs(A[2]-B[2]));};
const hash=(c,r)=>{let h=(c*374761393+r*668265263)^0x5bd1e995;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
const HEX=[]; // {c,r,t,x,y}
const own2=[];
for(let r=0;r<GH;r++){own2[r]=[];for(let c=0;c<GW;c++){
  let best=-1,bd=99;
  TER.forEach((t,i)=>{const d=hdist([c,r],t.c)+hash(c+i,r*7)*.9;if(d<bd){bd=d;best=i;}});
  const d0=hdist([c,r],TER[best].c);
  const ok=d0<=1||(d0===2&&hash(c,r)<.8);
  own2[r][c]=ok?best:-1;
  if(ok)HEX.push({c,r,t:best,x:HS*SQ*(c+.5*(r&1))+HS,y:HS*1.5*r+HS+PADT});
}}
const VW=Math.ceil(HS*SQ*(GW+.5)+HS*.3),VH=Math.ceil(HS*1.5*(GH-1)+HS*2+PADT+PADB);
const NBO=(c,r)=>(r&1?[[1,0],[1,-1],[0,-1],[-1,0],[0,1],[1,1]]:[[1,0],[0,-1],[-1,-1],[-1,0],[-1,1],[0,1]]).map(([a,b])=>[c+a,r+b]);
/* côtés d'un hexagone (pointe en haut), dans le même ordre que NBO : E, NE, NO, O, SO, SE */
const corner=(x,y,k)=>{const a=Math.PI/180*(60*k-30);return[x+HS*Math.cos(a),y+HS*Math.sin(a)];};
const EDGE=[[0,1],[5,0],[4,5],[3,4],[2,3],[1,2]].map(([a,b])=>[a,b]);
const ADJ=TER.map(()=>new Set());
const shape=TER.map(()=>''),bord=TER.map(()=>''),cote=TER.map(()=>''),contour=TER.map(()=>'');
const f1=v=>v.toFixed(1);
for(const h of HEX){
  const pts=[0,1,2,3,4,5].map(k=>corner(h.x,h.y,k));
  shape[h.t]+='M'+pts.map(p=>f1(p[0])+' '+f1(p[1])).join('L')+'Z';
  NBO(h.c,h.r).forEach(([c,r],k)=>{
    const o=c>=0&&c<GW&&r>=0&&r<GH?own2[r][c]:-1;
    if(o===h.t)return;
    const[a,b]=EDGE[k],[p,q]=[corner(h.x,h.y,a),corner(h.x,h.y,b)];
    const seg='M'+f1(p[0])+' '+f1(p[1])+'L'+f1(q[0])+' '+f1(q[1]);
    contour[h.t]+=seg;
    if(o<0)cote[h.t]+=seg;else{ADJ[h.t].add(o);if(o>h.t)bord[h.t]+=seg;}
  });
}
const idT=n=>TER.findIndex(t=>t.nom===n);
for(const[a,b]of MER){const i=idT(a),j=idT(b);ADJ[i].add(j);ADJ[j].add(i);}
/* point d'ancrage du compteur : la case la plus proche du centre de gravité du territoire */
const ANC=TER.map((t,i)=>{const hs=HEX.filter(h=>h.t===i);const mx=hs.reduce((a,h)=>a+h.x,0)/hs.length,my=hs.reduce((a,h)=>a+h.y,0)/hs.length;let b=hs[0],bd=1e9;for(const h of hs){const d=(h.x-mx)**2+(h.y-my)**2;if(d<bd){bd=d;b=h;}}return[b.x,b.y];});
const ADJA=ADJ.map(s=>[...s]);

/* ---------- interface ---------- */
root.innerHTML=`<div class="pz-wrap pz-col" style="--r:${VW/VH}">
  <div class="pz-board"><svg id="ar-svg" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="Carte des archipels"></svg></div>
  <div class="pz-side">
    <div class="ar-main"><div class="q-status" id="ar-status" aria-live="polite"></div>
      <div class="ar-dice" id="ar-dice"></div>
      <div class="ar-act" id="ar-act"></div></div>
    <div class="pz-score" id="ar-score"></div>
    <div class="ar-more">
      <div class="ctl"><button class="btn" id="ar-new">Nouvelle<span class="pz-l"> partie</span></button></div>
      <div class="ctl pz-opts">
        <select id="ar-mode" aria-label="Adversaires"><option value="ia">Contre l'ordinateur</option><option value="duo">À plusieurs sur cet écran</option><option value="net">À distance, chacun son appareil</option></select>
        <select id="ar-n" aria-label="Nombre de joueurs"><option value="2">2 joueurs</option><option value="3" selected>3 joueurs</option><option value="4">4 joueurs</option><option value="5">5 joueurs</option><option value="6">6 joueurs</option></select>
        <select id="ar-but" aria-label="Objectif"><option value="tout">Conquérir tout l'archipel</option><option value="20">Partie courte : 20 territoires</option></select>
      </div>
      <div id="ar-net" hidden></div>
      <p class="ar-reg" id="ar-reg"></p>
      <p class="q-legend">À votre tour : placez vos renforts en touchant vos territoires, puis attaquez un voisin depuis un territoire d'au moins deux armées, et finissez par une manœuvre. Les pointillés sont des routes maritimes.</p>
    </div>
  </div>
</div>`;
const $=id=>document.getElementById(id);
const svg=$('ar-svg'),NS='http://www.w3.org/2000/svg';
const el=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e;};
const PCOL=['#e63946','#3a86ff','#2a9d8f','#f4a261','#8e5cc9','#6c757d'];
const PNOM=['Rouge','Bleu','Vert','Orange','Violet','Gris'];
const CARTES=['⚓','✦','⛵','★']; // ancre, étoile des vents, voile ; ★ = joker
const DEPART={2:26,3:23,4:20,5:17,6:15};

/* couches fixes : mer, routes, territoires, frontières, côtes ; couches qui changent : surbrillance, compteurs */
const fond=el('g',{}),terre=el('g',{}),haut=el('g',{}),badges=el('g',{});
svg.append(fond,terre,haut,badges);
{
  const defs=el('defs',{}),pat=el('pattern',{id:'ar-vague',width:40,height:24,patternUnits:'userSpaceOnUse'});
  pat.append(el('path',{d:'M0 12q10-7 20 0t20 0',fill:'none',stroke:'#ffffff1f','stroke-width':2}));
  defs.append(pat);fond.append(defs);
  fond.append(el('rect',{x:0,y:0,width:VW,height:VH,rx:16,fill:'#1d5c7a'}),el('rect',{x:0,y:0,width:VW,height:VH,rx:16,fill:'url(#ar-vague)'}));
  for(const[a,b]of MER){const[x1,y1]=ANC[idT(a)],[x2,y2]=ANC[idT(b)];fond.append(el('line',{x1,y1,x2,y2,stroke:'#e9f5f7',opacity:.75,'stroke-width':3,'stroke-dasharray':'2 9','stroke-linecap':'round'}));}
  /* nom de chaque archipel près de sa côte */
  REG.forEach((r,ri)=>{
    const hs=HEX.filter(h=>TER[h.t].reg===ri);const minY=Math.min(...hs.map(h=>h.y)),maxY=Math.max(...hs.map(h=>h.y));
    const mx=hs.reduce((a,h)=>a+h.x,0)/hs.length;const top=ri===3||ri===5||ri===4?maxY+HS*2.3:minY-HS*1.3;
    const y=Math.max(18,Math.min(VH-8,top));
    const t=el('text',{x:mx,y,'text-anchor':'middle','font-family':'Baloo 2,sans-serif','font-weight':800,'font-size':24,fill:'#ffffffd9',stroke:'#1d5c7a','stroke-width':5,'paint-order':'stroke'});
    t.textContent=r.nom+' +'+r.bonus;fond.append(t);
  });
}
const TPATH=TER.map((t,i)=>{const p=el('path',{d:shape[i],stroke:'none'});terre.append(p);return p;});
for(let i=0;i<NT;i++)terre.append(el('path',{d:bord[i],stroke:'#00000059','stroke-width':2.5,'stroke-linecap':'round',fill:'none'}));
for(let i=0;i<NT;i++)terre.append(el('path',{d:cote[i],stroke:REG[TER[i].reg].col,'stroke-width':6,'stroke-linecap':'round',fill:'none'}));
for(let i=0;i<NT;i++){const t=el('title',{});t.textContent=TER[i].nom+' ('+REG[TER[i].reg].nom+')';TPATH[i].append(t);}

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
    let reste=DEPART[n]-mes.length;
    while(reste-->0)arm[mes[rnd(mes.length)]]++;
  }
  return{own,arm,premier:rnd(n)};
}
function nouvelle(n,setup,o){
  const s=salle();
  G={n,own:setup.own.slice(),arm:setup.arm.slice(),cur:setup.premier,phase:'renfort',pool:0,conquis:false,echanges:0,
    but:o.but==='20'?20:NT,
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
  G.phase='renfort';G.pool=renforts(p);G.conquis=false;G.sel=-1;G.cible=-1;G.dep=null;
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
      const na=Math.min(3,G.arm[a]-1),nd=Math.min(2,G.arm[b]);
      const ra=d.ra.slice(0,na).sort((x,y)=>y-x),rd=d.rd.slice(0,nd).sort((x,y)=>y-x);
      let pa=0,pd=0;
      for(let k=0;k<Math.min(na,nd);k++){if(ra[k]>rd[k])pd++;else pa++;}
      G.arm[a]-=pa;G.arm[b]-=pd;
      G.des={a,b,ra,rd,pa,pd};G.sel=a;G.cible=b;
      if(G.arm[b]===0){
        const v=G.own[b];G.own[b]=p;G.conquis=true;
        G.dep={a,b,min:na,max:G.arm[a]-1};G.phase='deplacer';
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
      G.arm[a]-=n;G.arm[b]=n;G.dep=null;G.sel=G.arm[a]>1?a:b;G.cible=-1;
      if(verifierFin(p))return true;
      /* trop de cartes après une élimination : on échange tout de suite */
      G.phase=J.cartes.length>=6&&brelan(J.cartes)?'renfort':'attaque';
      if(G.phase==='renfort')G.pool=0;
      return true;
    }
    case 'fa':if(G.phase!=='attaque')return false;G.phase='manoeuvre';G.sel=-1;G.cible=-1;return true;
    case 'fo':case 'ft':{ // manœuvre (facultative) puis fin du tour, avec la carte gagnée
      if(G.phase!=='manoeuvre'&&G.phase!=='attaque')return false;
      if(d.t==='fo'){
        const{a,b,n}=d;
        if(G.own[a]!==p||G.own[b]!==p||a===b||n<1||n>G.arm[a]-1||!relies(a,b))return false;
        G.arm[a]-=n;G.arm[b]+=n;
      }
      if(G.conquis&&d.c>=0&&d.c<=3)J.cartes.push(d.c);
      G.des=null;suivant();return true;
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
    for(let t=0;t<NT;t++)if(G.own[t]===p&&G.arm[t]>sa&&!ADJA[t].some(u=>G.own[u]!==p)){sa=G.arm[t];src=t;}
    if(src>=0){
      let dst=-1,dv=-1;
      for(let t=0;t<NT;t++){if(G.own[t]!==p||t===src)continue;const m=ADJA[t].filter(u=>G.own[u]!==p).reduce((x,u)=>x+G.arm[u],0);if(m>dv&&relies(src,t)){dv=m;dst=t;}}
      if(dst>=0&&dv>0)return{t:'fo',a:src,b:dst,n:G.arm[src]-1,c:carteTiree()};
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
const teinte=(hex,k)=>{const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;const m=v=>Math.round(v+(255-v)*k);return`rgb(${m(r)},${m(g)},${m(b)})`;};
function cibles(){
  if(!G||!aMoi())return new Set();
  const p=G.cur,s=new Set();
  if(G.phase==='renfort'&&G.pool>0)for(let t=0;t<NT;t++)if(G.own[t]===p)s.add(t);
  if(G.phase==='attaque'){
    if(G.sel>=0&&G.arm[G.sel]>1)for(const b of ADJA[G.sel])if(G.own[b]!==p)s.add(b);
    else for(let t=0;t<NT;t++)if(G.own[t]===p&&G.arm[t]>1&&ADJA[t].some(u=>G.own[u]!==p))s.add(t);
  }
  if(G.phase==='manoeuvre'){
    if(G.sel>=0)for(let t=0;t<NT;t++){if(t!==G.sel&&G.own[t]===p&&relies(G.sel,t))s.add(t);}
    else for(let t=0;t<NT;t++)if(G.own[t]===p&&G.arm[t]>1)s.add(t);
  }
  return s;
}
function dessin(){
  haut.textContent='';badges.textContent='';
  if(!G){for(let t=0;t<NT;t++)TPATH[t].setAttribute('fill',teinte(REG[TER[t].reg].col,.35));return;}
  const c=cibles();
  for(let t=0;t<NT;t++){
    const o=G.own[t];
    TPATH[t].setAttribute('fill',teinte(PCOL[o],c.size&&!c.has(t)&&t!==G.sel?.62:.32));
  }
  const ligne=(t,col,w,dash)=>{const e=el('path',{d:contour[t],'stroke-linecap':'round',fill:'none',stroke:col,'stroke-width':w,'stroke-linejoin':'round'});if(dash)e.setAttribute('stroke-dasharray',dash);haut.append(e);};
  if(G.sel>=0)ligne(G.sel,'#fff',5);
  if(G.cible>=0)ligne(G.cible,'#ffd23f',5);
  for(let t=0;t<NT;t++){
    const[x,y]=ANC[t],o=G.own[t];
    const g=el('g',{});
    g.append(el('circle',{cx:x,cy:y,r:18,fill:PCOL[o],stroke:c.has(t)?'#fff':'#0006','stroke-width':c.has(t)?4:2}));
    const tx=el('text',{x,y:y+7,'text-anchor':'middle','font-family':'Baloo 2,sans-serif','font-weight':800,'font-size':G.arm[t]>99?15:20,fill:'#fff'});tx.textContent=G.arm[t];
    g.append(tx);badges.append(g);
  }
}
const nomT=t=>TER[t].nom;
function rendu(){
  dessin();
  const st=$('ar-status'),act=$('ar-act'),s=salle();
  act.innerHTML='';
  if(!G){
    st.textContent=mode()==='net'?(s?'En attente des autres joueurs…':'Créez une partie ou rejoignez-en une avec son code.'):'Choisissez vos réglages, puis Nouvelle partie.';
    $('ar-score').innerHTML='';$('ar-dice').innerHTML='';return;
  }
  const J=G.joueurs[G.cur],nom=J.nom,vous=nom==='Vous',dir=aMoi();
  const B=(id,t,alt,dis)=>`<button class="btn${alt?' alt':''}" data-a="${id}"${dis?' disabled':''}>${t}</button>`;
  if(G.over>=0){const n=G.joueurs[G.over].nom;st.textContent=n==='Vous'?'Vous gagnez la partie !':n+' gagne la partie !';}
  else if(!dir)st.textContent=(estIA()?nom+' joue…':'Au tour de '+nom+'…');
  else if(G.phase==='renfort'){
    st.textContent=(mode()==='duo'?nom+' : ':'')+(G.pool?`placez ${G.pool} renfort${G.pool>1?'s':''} sur vos territoires.`:'échangez vos cartes.');
    if(brelan(J.cartes))act.innerHTML+=B('tr','Échanger 3 cartes (+'+valeurEchange(G.echanges)+')',J.cartes.length<5);
    if(G.pool)act.innerHTML+=B('auto','Répartir le reste',1);
  }else if(G.phase==='attaque'){
    if(G.sel>=0&&G.cible>=0&&G.arm[G.sel]>1&&G.own[G.cible]!==G.cur){
      st.textContent=`${nomT(G.sel)} (${G.arm[G.sel]}) attaque ${nomT(G.cible)} (${G.arm[G.cible]}).`;
      act.innerHTML=B('at1','Attaquer')+B('atx','Jusqu’au bout')+B('ann','Changer',1)+B('fa','Fin des attaques',1);
    }else if(G.sel>=0&&G.arm[G.sel]>1){st.textContent=`Depuis ${nomT(G.sel)} : touchez un territoire voisin à attaquer.`;act.innerHTML=B('ann','Changer',1)+B('fa','Fin des attaques',1);}
    else{st.textContent=(mode()==='duo'?nom+' : ':'')+'touchez un de vos territoires (au moins 2 armées) pour attaquer.';act.innerHTML=B('fa','Fin des attaques',1);}
    if(J.cartes.length>=5&&brelan(J.cartes))act.innerHTML=B('tr','Échanger 3 cartes (+'+valeurEchange(G.echanges)+')')+act.innerHTML;
  }else if(G.phase==='deplacer'){
    const{min,max,b}=G.dep;
    st.textContent=`${nomT(b)} est conquis ! Combien d’armées y entrent ?`;
    act.innerHTML=min===max?B('mv','Avancer '+min):`<input type="range" id="ar-n-mv" min="${min}" max="${max}" value="${max}" aria-label="Armées qui avancent"><b id="ar-n-v">${max}</b>`+B('mv','Avancer');
  }else if(G.phase==='manoeuvre'){
    if(G.sel>=0&&G.cible>=0){
      const max=G.arm[G.sel]-1;
      st.textContent=`Manœuvre de ${nomT(G.sel)} vers ${nomT(G.cible)}.`;
      act.innerHTML=`<input type="range" id="ar-n-mv" min="1" max="${max}" value="${max}" aria-label="Armées déplacées"><b id="ar-n-v">${max}</b>`+B('fo','Déplacer et finir')+B('ann','Changer',1);
    }else{
      st.textContent=G.sel>=0?`Depuis ${nomT(G.sel)} : touchez un de vos territoires reliés.`:'Manœuvre : déplacez des armées d’un territoire vers un autre relié, ou finissez le tour.';
      act.innerHTML=(G.sel>=0?B('ann','Changer',1):'')+B('ft','Fin du tour');
    }
  }
  /* dés */
  const D=G.des;
  $('ar-dice').innerHTML=D?D.ra.map((v,k)=>`<i class="ar-die a${k>=D.rd.length?' x':''}">${v}</i>`).join('')+'<span>contre</span>'+D.rd.map(v=>`<i class="ar-die d">${v}</i>`).join('')+`<span>${D.pa?'−'+D.pa+' attaque':''}${D.pa&&D.pd?', ':''}${D.pd?'−'+D.pd+' défense':''}</span>`:'';
  /* joueurs */
  $('ar-score').innerHTML=G.joueurs.map((j,p)=>`<div class="pz-pl ar-pl${p===G.cur&&G.over<0?' on':''}${j.out?' out':''}"><span class="pz-dot" style="background:${PCOL[p]}"></span><span>${j.nom}<br><small>${terr(p)} territoires · ${armees(p)} armées${!j.out&&p===G.cur&&G.phase==='renfort'?' · +'+renforts(p)+' par tour':''}</small></span><span class="ar-cards" title="Cartes">${(p===moi()||mode()!=='net')&&!j.ia?j.cartes.map(c=>`<i class="ar-card">${CARTES[c]}</i>`).join(''):j.cartes.map(()=>'<i class="ar-card">?</i>').join('')}</span><b>${j.out?'':terr(p)}</b></div>`).join('');
  const r=$('ar-n-mv');if(r)r.oninput=()=>{$('ar-n-v').textContent=r.value;};
  $('ar-reg').innerHTML='Bonus par archipel tenu en entier : '+REG.map((r,ri)=>{const p=G.own.find((_,t)=>TER[t].reg===ri);const tenu=TER.every((t,i)=>t.reg!==ri||G.own[i]===G.own[TER.findIndex(x=>x.reg===ri)]);return`<span><i style="background:${r.col}"></i>${r.nom} +${r.bonus}${tenu?' ('+G.joueurs[G.own[TER.findIndex(x=>x.reg===ri)]].nom+')':''}</span>`;}).join(' · ')+'. Échanges de cartes : 4, 6, 8, 10, 12, 15 puis +5.';
  $('ar-n').disabled=$('ar-but').disabled=!!(s&&s.pret);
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
  const p=G.cur;
  if(G.phase==='renfort'){if(G.own[t]===p&&G.pool>0)jouer({t:'pl',l:[[t,1]]});return;}
  if(G.phase==='attaque'){
    if(G.own[t]===p){G.sel=G.arm[t]>1?t:-1;G.cible=-1;rendu();return;}
    if(G.sel>=0&&ADJ[G.sel].has(t)){G.cible=t;rendu();}
    return;
  }
  if(G.phase==='manoeuvre'){
    if(G.own[t]!==p)return;
    if(G.sel<0||G.cible>=0){if(G.arm[t]>1){G.sel=t;G.cible=-1;rendu();}return;}
    if(t===G.sel){G.sel=-1;rendu();return;}
    if(relies(G.sel,t)){G.cible=t;rendu();}
    else if(G.arm[t]>1){G.sel=t;rendu();}
  }
}
function attaque(){return{t:'at',a:G.sel,b:G.cible,ra:[de(),de(),de()],rd:[de(),de()]};}
$('ar-act').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!G||!aMoi())return;
  const a=b.dataset.a,J=G.joueurs[G.cur];
  if(a==='tr')jouer({t:'tr'});
  else if(a==='auto'){
    /* le reste des renforts : sur les territoires en première ligne, au hasard */
    const p=G.cur,front=[...Array(NT).keys()].filter(t=>G.own[t]===p&&ADJA[t].some(u=>G.own[u]!==p));
    const l=new Map();for(let k=0;k<G.pool;k++){const t=front[rnd(front.length)];l.set(t,(l.get(t)||0)+1);}
    jouer({t:'pl',l:[...l]});
  }
  else if(a==='at1')jouer(attaque());
  else if(a==='atx'){
    /* on relance tant que l'attaquant a plus d'une armée et que le territoire résiste */
    const my=++gen,b0=G.cible;
    const tour=()=>{if(my!==gen||!G||G.phase!=='attaque'||G.own[b0]===G.cur||G.arm[G.sel]<2||G.cible!==b0)return;jouer(attaque());setTimeout(tour,260);};
    tour();
  }
  else if(a==='ann'){G.sel=-1;G.cible=-1;rendu();}
  else if(a==='fa')jouer({t:'fa'});
  else if(a==='mv'){const r=$('ar-n-mv');jouer({t:'mv',n:r?+r.value:G.dep.min});}
  else if(a==='fo'){const r=$('ar-n-mv');jouer({t:'fo',a:G.sel,b:G.cible,n:+r.value,c:carteTiree()});}
  else if(a==='ft')jouer({t:'ft',c:carteTiree()});
});
const ptHex=e=>{const m=svg.getScreenCTM();if(!m)return -1;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(m.inverse());let b=-1,bd=HS*HS*1.1;for(const h of HEX){const d=(h.x-q.x)**2+(h.y-q.y)**2;if(d<bd){bd=d;b=h.t;}}
  /* un compteur touché compte pour son territoire */
  for(let t=0;t<NT;t++){const[x,y]=ANC[t];if((x-q.x)**2+(y-q.y)**2<400)return t;}
  return b;};
svg.addEventListener('click',e=>{const t=ptHex(e);if(t>=0)auTerritoire(t);});

function nouvellePartie(){
  gen++;
  const n=+$('ar-n').value,o={but:$('ar-but').value};
  if(mode()==='net'){const s=salle();if(s&&s.pret&&s.place===0){const d={t:'new',n:s.places,o:s.opts||o,setup:tirage(s.places)};s.envoyer(d);nouvelle(d.n,d.setup,d.o);rendu();}return;}
  nouvelle(n,tirage(n),o);rendu();suite();
}
$('ar-new').onclick=nouvellePartie;
for(const id of['ar-n','ar-but'])$(id).onchange=()=>{if(mode()!=='net')nouvellePartie();};
$('ar-mode').addEventListener('change',()=>{gen++;if(mode()==='net'){G=null;rendu();}else nouvellePartie();});

/* ---------- à distance : 2 à 6 joueurs, l'hôte (place 0) tire la carte de départ ---------- */
net=Reseau.brancher($('ar-mode'),$('ar-net'),{vue:'risk',
  get places(){return +$('ar-n').value;},
  opts:()=>({but:$('ar-but').value}),
  entree:()=>{gen++;G=null;rendu();},
  debut:s=>{
    gen++;G=null;$('ar-n').value=String(s.places);if(s.opts&&s.opts.but)$('ar-but').value=s.opts.but;rendu();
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
dessin();rendu();
if(location.hash.slice(1).split('/')[0]==='risk')go();
window.__archipels={TER,ADJ,HEX,get G(){return G;},appliquer,iaCoup,brelan,renforts,REG};
}
