/* Piments (6 qui prend !) au salon : ce que partagent l'écran télé (tv-piments.html)
   et les téléphones-manettes (manette-piments.html).
   La télé montre les rangées et les cartes jouées ; chaque joueur tient sa main sur son téléphone.
   Tout l'état se déduit du journal des coups du relais (api/salle.php ou serveur-local.py) :
   chaque appareil rejoue les mêmes coups dans le même ordre et arrive au même état. Les donnes et
   les cartes de l'ordinateur sont tirées d'une graine commune, donc identiques partout.
   Coups : ecran · regarder{v} · reglages{ia,tv,tac,one,lvl} · lancer{g} · pick{c} · row{r}
           · suite · remplacer{i} · salon */
window.PimentsRegles=(()=>{
const PEN=c=>c===55?7:c%11===0?5:c%10===0?3:c%5===0?2:1;
const rowPen=r=>r.reduce((a,c)=>a+PEN(c),0);
const MAX_JOUEURS=10,LIMITE=66;
const BOTS=['Lou','Malo','Inès','Gaspard','Rita','Yuna','Basile','Zoé','Nino'];
const alea=g=>()=>{g|=0;g=g+0x6D2B79F5|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const melanger=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const graine=(...x)=>x.reduce((h,v)=>Math.imul(h^(v|0),0x9E3779B1)+0x7F4A7C15|0,0x2545F491);

/* rangée où va une carte : celle dont la dernière carte est la plus forte tout en restant plus faible (-1 : aucune) */
function rowFor(rows,c){let best=-1;rows.forEach((r,i)=>{const e=r[r.length-1];if(e<c&&(best<0||e>rows[best][rows[best].length-1]))best=i;});return best;}
const cheapestRow=rows=>{let b=0;rows.forEach((r,i)=>{const d=rowPen(r)-rowPen(rows[b]);if(d<0||(d===0&&r.length<rows[b].length))b=i;});return b;};

/* ---------- ordinateur (comme dans piments.js, mais avec un hasard tiré de la graine) ---------- */
function binomGE(k,need,q){
  if(need<=0)return 1;if(need>k)return 0;
  let p=0,t=Math.pow(1-q,k);
  for(let i=0;i<=k;i++){if(i>=need)p+=t;t=t*(k-i)/(i+1)*q/(1-q||1e-9);}
  return Math.min(1,p);
}
function aiCard(G,p,r){
  const hand=G.mains[p];
  if(G.lvl==='facile'&&r()<.45)return hand[r()*hand.length|0];
  const known=new Set(hand.concat(...G.rows));for(const c of G.vus)known.add(c);
  const unk=[];for(let c=1;c<=G.max;c++)if(!known.has(c))unk.push(c);
  const q=Math.min(.95,(G.n-1)/Math.max(1,unk.length));
  let best=hand[0],bc=1e9;
  for(const c of hand){
    const ri=rowFor(G.rows,c);let cost;
    if(ri<0){
      const lower=unk.filter(x=>x<c).length;
      cost=rowPen(G.rows[cheapestRow(G.rows)])+.4-Math.min(.6,lower*q*.15);
    }else{
      const row=G.rows[ri],e=row[row.length-1],need=5-row.length;
      const k=unk.filter(x=>x>e&&x<c).length;
      cost=binomGE(k,need,q)*(rowPen(row)+1.2*need+.5)+(c-e)*.012;
      if(need>0&&k===0)cost-=.2;
    }
    cost+=r()*.05;
    if(cost<bc){bc=cost;best=c;}
  }
  return best;
}

/* ---------- salle ---------- */
function salonVide(){return {joueurs:[],phase:'salon',G:null,parties:0,n:0,reg:{ia:0,tv:false,tac:false,one:false,lvl:'malin'}};}
function joueur(S,p){return S.joueurs[p]||(S.joueurs[p]={nom:'Joueur '+(p+1),ecran:false,regarde:false});}
const placeTele=S=>S.joueurs.findIndex(j=>j&&j.ecran);
/* qui jouera si on lance maintenant : les téléphones (sauf ceux qui regardent), la télé si elle joue, puis l'ordinateur */
function inscrits(S){
  const ps=[];
  S.joueurs.forEach((j,p)=>{if(j&&!j.ecran&&!j.regarde)ps.push(p);});
  const t=placeTele(S);
  if(S.reg.tv&&t>=0)ps.push(t);
  return ps.slice(0,MAX_JOUEURS);
}
const iaPossible=S=>Math.max(0,MAX_JOUEURS-inscrits(S).length);
function manque(S){
  const h=inscrits(S).length,n=h+Math.min(S.reg.ia,iaPossible(S));
  if(!h)return 'Il faut au moins un joueur humain.';
  if(n<2)return 'Il faut au moins deux joueurs : ajoutez un joueur ou l’ordinateur.';
  return '';
}

/* ---------- partie ---------- */
function nouvellePartie(S,g){
  const hs=inscrits(S),nia=Math.min(S.reg.ia,iaPossible(S)),r=alea(graine(g,1));
  const bots=melanger(BOTS.slice(),r);
  const qui=hs.map(p=>({ia:false,place:p})).concat(Array.from({length:nia},()=>({ia:true,place:-1})));
  const noms=hs.map(p=>S.joueurs[p].ecran?'Joueur télé':S.joueurs[p].nom).concat(bots.slice(0,nia));
  const n=qui.length;
  return {g,n,qui,noms,max:S.reg.tac?n*10+4:104,tac:S.reg.tac,one:S.reg.one,lvl:S.reg.lvl,
    scores:Array(n).fill(0),m:0,k:0,rows:[[],[],[],[]],mains:[],picks:[],pris:Array(n).fill(0),vus:[],
    phase:'pick',chooser:-1,res:null,fin:false};
}
function debutManche(G){
  G.m++;G.k=0;G.res=null;
  const deck=melanger(Array.from({length:G.max},(_,i)=>i+1),alea(graine(G.g,G.m,2)));
  G.mains=[];for(let p=0;p<G.n;p++)G.mains.push(deck.slice(p*10,p*10+10).sort((a,b)=>a-b));
  G.rows=[0,1,2,3].map(i=>[deck[G.n*10+i]]);
  G.vus=G.rows.map(r=>r[0]);G.pris=Array(G.n).fill(0);
  debutTour(G);
}
function debutTour(G){
  G.phase='pick';G.picks=Array(G.n).fill(null);G.chooser=-1;
  for(let p=0;p<G.n;p++)if(G.qui[p].ia)G.picks[p]=aiCard(G,p,alea(graine(G.g,G.m,G.k,p,3)));
  toutPose(G);
}
function toutPose(G){
  if(G.phase!=='pick'||G.picks.some(c=>c==null))return;
  const queue=G.picks.map((c,p)=>({c,p})).sort((a,b)=>a.c-b.c);
  for(const {c,p} of queue){G.mains[p]=G.mains[p].filter(x=>x!==c);G.vus.push(c);}
  G.res={id:G.m+'-'+G.k,queue,qi:0,avant:G.rows.map(r=>r.slice()),etapes:[]};
  G.phase='pose';
  continuer(G);
}
/* range les cartes jouées une à une ; s'arrête si un joueur doit choisir la rangée à ramasser */
function continuer(G){
  const R=G.res;
  while(R.qi<R.queue.length){
    const {c,p}=R.queue[R.qi],ri=rowFor(G.rows,c);
    if(ri<0){
      if(!G.qui[p].ia){G.phase='choix';G.chooser=p;return;}
      ramasser(G,p,c,cheapestRow(G.rows),false);
    }else if(G.rows[ri].length>=5)ramasser(G,p,c,ri,true);
    else{G.rows[ri].push(c);R.etapes.push({p,c,r:ri});}
    R.qi++;
  }
  G.chooser=-1;G.k++;
  if(G.mains[0].length)debutTour(G);
  else{
    for(let p=0;p<G.n;p++)G.scores[p]+=G.pris[p];
    G.fin=G.one||Math.max(...G.scores)>=LIMITE;
    G.phase=G.fin?'fin':'manche';
  }
}
function ramasser(G,p,c,r,six){
  const pts=rowPen(G.rows[r]);
  G.pris[p]+=pts;G.rows[r]=[c];G.res.etapes.push({p,c,r,pts,six});
}
const gagnants=G=>{const lo=Math.min(...G.scores);return G.scores.map((s,p)=>s===lo?p:-1).filter(p=>p>=0);};
/* numéro du joueur de la partie qui joue depuis cette place (-1 : aucun) */
const indice=(G,place)=>G?G.qui.findIndex(q=>!q.ia&&q.place===place):-1;
/* rangées telles qu'elles étaient après les n premières étapes du dernier tour (pour l'animation de la télé) */
function rangsApres(R,n){
  const rows=R.avant.map(r=>r.slice());
  R.etapes.slice(0,n).forEach(e=>{if(e.pts!=null)rows[e.r]=[e.c];else rows[e.r].push(e.c);});
  return rows;
}

/* applique un coup venu de la place p ; renvoie true s'il a changé quelque chose */
function appliquer(S,d,p){
  S.n++;
  if(!d||typeof d!=='object')return false;
  if(d.sys==='arrivee'){const j=joueur(S,d.place);j.nom=String(d.nom||j.nom).slice(0,20);return true;}
  if(p<0)return false;
  const j=joueur(S,p),G=S.G;
  switch(d.t){
    case 'ecran':j.ecran=true;return true;
    case 'regarder':if(j.ecran)return false;j.regarde=!!d.v;return true;
    case 'reglages':{
      if(S.phase!=='salon')return false;
      const R=S.reg;
      if(d.ia!=null)R.ia=Math.max(0,Math.min(MAX_JOUEURS-1,d.ia|0));
      if(d.tv!=null)R.tv=!!d.tv;
      if(d.tac!=null)R.tac=!!d.tac;
      if(d.one!=null)R.one=!!d.one;
      if(d.lvl!=null)R.lvl=d.lvl==='facile'?'facile':'malin';
      return true;}
    case 'lancer':{
      if(!j.ecran&&j.regarde&&S.phase==='salon')return false;
      if(S.phase==='salon'&&manque(S))return false;
      if(S.phase==='jeu'&&G&&!j.ecran&&(!G.fin||indice(G,p)<0))return false; // en pleine partie, seule la télé relance
      const g=Math.max(1000,Math.min(99999,d.g|0));
      S.G=S.phase==='salon'||!G?nouvellePartie(S,g):rejouer(G,g);
      debutManche(S.G);S.phase='jeu';S.parties++;return true;}
    case 'suite':
      if(S.phase!=='jeu'||!G||G.phase!=='manche')return false;
      if(!j.ecran&&indice(G,p)<0)return false;
      debutManche(G);return true;
    case 'salon':S.phase='salon';S.G=null;return true;
    case 'pick':{
      if(S.phase!=='jeu'||!G||G.phase!=='pick')return false;
      const i=indice(G,p),c=d.c|0;
      if(i<0||G.picks[i]!=null||!G.mains[i].includes(c))return false;
      G.picks[i]=c;toutPose(G);return true;}
    case 'row':{
      if(S.phase!=='jeu'||!G||G.phase!=='choix')return false;
      const i=indice(G,p),r=d.r|0;
      if(i<0||i!==G.chooser||r<0||r>3)return false;
      const {c}=G.res.queue[G.res.qi];
      G.phase='pose';ramasser(G,i,c,r,false);G.res.qi++;continuer(G);return true;}
    case 'remplacer':{
      /* un joueur est parti : l'ordinateur prend sa place (la télé ou un autre joueur le décide) */
      if(S.phase!=='jeu'||!G||G.fin)return false;
      if(!j.ecran&&indice(G,p)<0)return false;
      const i=d.i|0,q=G.qui[i];if(!q||q.ia)return false;
      G.qui[i]={ia:true,place:-1,avant:q.place};G.noms[i]+=' (ordi)';
      if(G.phase==='pick'&&G.picks[i]==null){G.picks[i]=aiCard(G,i,alea(graine(G.g,G.m,G.k,i,4)));toutPose(G);}
      else if(G.phase==='choix'&&G.chooser===i){const {c}=G.res.queue[G.res.qi];G.phase='pose';ramasser(G,i,c,cheapestRow(G.rows),false);G.res.qi++;continuer(G);}
      return true;}
  }
  return false;
}
/* « Rejouer » : mêmes joueurs (et mêmes ordinateurs) que la partie qui vient de finir */
function rejouer(G,g){
  const n=G.n;
  return {g,n,qui:G.qui.map(q=>({...q})),noms:G.noms.slice(),max:G.max,tac:G.tac,one:G.one,lvl:G.lvl,
    scores:Array(n).fill(0),m:0,k:0,rows:[[],[],[],[]],mains:[],picks:[],pris:Array(n).fill(0),vus:[],
    phase:'pick',chooser:-1,res:null,fin:false};
}

/* ---------- dessin d'une carte (les deux pages ont les styles .pc) ---------- */
const CHILI='<svg viewBox="0 0 10 16" aria-hidden="true"><path d="M5.2 4.2c-.3-1.4.2-2.6 1.5-3.4" stroke="#2d6a4f" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M3 4.6c1.2-1.2 3.6-1.1 4.4.4.8 1.6.3 4.6-1.2 7.2-1 1.7-2.6 2.9-4.2 3.3.9-1.4 1.1-3 .9-4.6C2.7 8.7 1.9 6 3 4.6z" fill="#d62828"/><path d="M4.1 5.6c-.4 1-.2 2.2.1 3.2" stroke="#ff9e9e" stroke-width=".9" fill="none" stroke-linecap="round"/></svg>';
function carte(c,cls,tag,attr){
  const n=PEN(c);tag=tag||'div';
  return `<${tag} class="pc p${n}${cls?' '+cls:''}" ${attr||''} aria-label="${c}, ${n} piment${n>1?'s':''}"><span class="pp">${CHILI.repeat(n)}</span><b>${c}</b><i>${n}</i></${tag}>`;
}
return {PEN,rowPen,rowFor,cheapestRow,alea,BOTS,LIMITE,MAX_JOUEURS,salonVide,appliquer,inscrits,iaPossible,manque,placeTele,indice,gagnants,rangsApres,carte,CHILI};
})();
