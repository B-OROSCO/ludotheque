/* Douze Têtes : règles partagées (fiche #regicide). Jeu coopératif de 1 à 4 joueurs avec un jeu de 54 cartes.
   Cartes : 0-51 = couleur*13 + rang-1 (couleurs 0 ♠, 1 ♥, 2 ♦, 3 ♣ ; rang 1 = as, 11 V, 12 D, 13 R) ; 52 et 53 = jokers.
   Une partie est déterministe : même graine et mêmes coups, même déroulement sur tous les appareils.
   Coups : {t:'jo',c:[cartes]} attaquer, {t:'pa'} passer, {t:'en',c:[cartes]} encaisser la contre-attaque,
           {t:'su',p} désigner le joueur suivant après un joker, {t:'jk'} joker du mode solo (nouvelle main). */
window.TetesRegles=(()=>{
const SYM=['♠','♥','♦','♣'],MAINS=[0,8,7,6,5],JOKERS=[0,0,0,1,2];
const joker=c=>c>51,coul=c=>c/13|0,rang=c=>c%13+1;
const val=c=>joker(c)?0:[10,15,20][rang(c)-11]||rang(c);
const lib=c=>joker(c)?'Joker':(['A','2','3','4','5','6','7','8','9','10','V','D','R'][c%13])+SYM[coul(c)];
const TITRE=c=>['Valet','Dame','Roi'][rang(c)-11]+' de '+['pique','cœur','carreau','trèfle'][coul(c)];
const somme=l=>l.reduce((s,c)=>s+val(c),0);
const PV=c=>val(c)*2;

/* hasard à graine, dont l'état tient dans G.s (copiable) */
const graine=t=>{let h=2166136261;for(const x of String(t))h=Math.imul(h^x.charCodeAt(0),16777619);return h>>>0;};
function hasard(G){G.s=G.s+0x6D2B79F5|0;let t=Math.imul(G.s^G.s>>>15,1|G.s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;}
function melange(G,a){for(let i=a.length-1;i>0;i--){const j=hasard(G)*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;}

/* o = {g:graine, names, ia:[bool]} */
function nouvelle(o){
  const n=o.names.length,G={n,names:o.names.slice(),ia:(o.ia||[]).slice(),s:graine(o.g),max:MAINS[n],mains:[],defausse:[],
    joues:[],tour:0,phase:'jouer',passe:Array(n).fill(false),solo:n===1?2:0,vaincus:0,exacts:0,manches:0,log:[],muet:false,gagne:false,raison:''};
  /* château : on retire par la fin, donc rois au fond et valets au-dessus */
  G.chateau=[13,12,11].flatMap(r=>melange(G,[0,1,2,3].map(s=>s*13+r-1)));
  const p=[];for(let s=0;s<4;s++)for(let r=0;r<10;r++)p.push(s*13+r);
  for(let j=0;j<JOKERS[n];j++)p.push(52+j);
  G.pioche=melange(G,p); // le dessus de la pioche est à la fin du tableau
  for(let i=0;i<n;i++)G.mains.push(G.pioche.splice(-G.max));
  ennemi(G);
  return G;
}
function ennemi(G){
  G.ennemi=G.chateau.pop();G.pv=PV(G.ennemi);G.bouclier=0;G.piqueBloque=0;G.immunite=true;G.joues=[];
}
const note=(G,p,txt)=>{if(!G.muet)G.log.push({p,txt});};
const attaque=G=>Math.max(0,val(G.ennemi)-G.bouclier);
const actif=(G,s)=>!(G.immunite&&s===coul(G.ennemi));

/* une carte seule ; un as avec une autre carte ; ou 2 à 4 cartes de même valeur, total 10 au plus */
function permis(l){
  if(!l.length||new Set(l).size!==l.length)return false;
  if(l.length===1)return true;
  if(l.some(joker))return false;
  if(l.length===2&&l.some(c=>rang(c)===1))return true;
  return l.length<=4&&rang(l[0])>1&&l.every(c=>rang(c)===rang(l[0]))&&somme(l)<=10;
}
/* ce que ferait un coup, d'après ce que tout le monde voit */
function effet(G,l){
  const v=somme(l),s=[...new Set(l.filter(c=>!joker(c)).map(coul))],a=x=>s.includes(x)&&actif(G,x);
  const soin=a(1)?Math.min(v,G.defausse.length):0;
  const place=G.mains.reduce((t,m)=>t+G.max-m.length,0)+l.length;
  return {v,degats:v*(a(3)?2:1),double:a(3),soin,pioche:a(2)?Math.min(v,place,G.pioche.length+soin):0,
    pare:a(0)?v:0,bloque:s.filter(x=>!actif(G,x)),joker:l.some(joker)};
}
const peutPasser=G=>G.phase==='jouer'&&(G.n===1||G.passe.some((x,i)=>i!==G.tour&&!x));

function perdu(G,raison){G.phase='fin';G.gagne=false;G.raison=raison;}
function debutTour(G,p){
  G.tour=p;G.phase='jouer';G.manches++;
  if(!G.mains[p].length&&!G.solo&&(!peutPasser(G)||G.n===1&&attaque(G)===0))perdu(G,'plus aucune carte à jouer');
}
function riposte(G){
  const a=attaque(G),p=G.tour;
  if(!a){note(G,-1,'La contre-attaque est entièrement parée');return debutTour(G,(p+1)%G.n);}
  G.phase='encaisser';
  if(somme(G.mains[p])<a&&!G.solo)perdu(G,`${a} dégâts à encaisser, et seulement ${somme(G.mains[p])} points en main`);
}
function piocher(G,k){
  let faites=0;
  for(let i=G.tour,vide=0;k>0&&G.pioche.length&&vide<G.n;i=(i+1)%G.n){
    if(G.mains[i].length>=G.max){vide++;continue;}
    vide=0;G.mains[i].push(G.pioche.pop());k--;faites++;
  }
  return faites;
}
const retire=(G,p,l)=>{G.mains[p]=G.mains[p].filter(c=>!l.includes(c));};
const tient=(G,l)=>Array.isArray(l)&&new Set(l).size===l.length&&l.every(c=>G.mains[G.tour].includes(c));

/* applique un coup du joueur p ; false si le coup n'est pas permis */
function coup(G,p,d){
  if(!G||!d||G.phase==='fin'||p!==G.tour)return false;
  if(d.t==='jo'){
    if(G.phase!=='jouer'||!tient(G,d.c)||!permis(d.c))return false;
    const e=effet(G,d.c),nom=d.c.map(lib).join(' + ');
    retire(G,p,d.c);G.joues.push(...d.c);G.passe[p]=false;
    if(e.joker){
      G.immunite=false;
      G.bouclier=boucliers(G);G.piqueBloque=0;
      note(G,p,`Joker ! ${TITRE(G.ennemi)} perd son immunité`);
      G.phase='suivant';return true;
    }
    const t=[];
    if(e.soin){melange(G,G.defausse);G.pioche.unshift(...G.defausse.splice(0,e.soin));t.push(`${e.soin} ${e.soin>1?'cartes soignées':'carte soignée'}`);}
    if(e.pioche){const k=piocher(G,e.v);t.push(`${k} ${k>1?'cartes piochées':'carte piochée'}`);}
    if(e.pare){G.bouclier+=e.pare;t.push(`attaque ennemie réduite de ${e.pare}`);}
    G.pv-=e.degats;
    note(G,p,`${nom} : ${e.degats} dégâts${t.length?', '+t.join(', '):''}`);
    if(e.bloque.includes(0))G.piqueBloque+=e.v;
    if(G.pv>0){riposte(G);return true;}
    /* ennemi vaincu */
    const x=G.ennemi,exact=G.pv===0;
    G.vaincus++;if(exact)G.exacts++;
    G.defausse.push(...G.joues);if(exact)G.pioche.push(x);else G.defausse.push(x);
    note(G,-1,`${TITRE(x)} : ${exact?'exécution parfaite, la carte va sur la pioche':'vaincu, la carte va à la défausse'}`);
    if(!G.chateau.length){G.phase='fin';G.gagne=true;G.ennemi=x;G.pv=0;G.joues=[];return true;}
    ennemi(G);debutTour(G,p);return true;
  }
  if(d.t==='pa'){
    if(!peutPasser(G))return false;
    G.passe[p]=true;note(G,p,'passe son tour d’attaque');riposte(G);return true;
  }
  if(d.t==='en'){
    if(G.phase!=='encaisser'||!tient(G,d.c)||somme(d.c)<attaque(G))return false;
    note(G,p,`encaisse ${attaque(G)} en défaussant ${d.c.map(lib).join(', ')}`);
    retire(G,p,d.c);G.defausse.push(...d.c);debutTour(G,(p+1)%G.n);return true;
  }
  if(d.t==='su'){
    if(G.phase!=='suivant'||!Number.isInteger(d.p)||d.p<0||d.p>=G.n)return false;
    debutTour(G,d.p);return true;
  }
  if(d.t==='jk'){
    if(!G.solo||G.phase!=='jouer'&&G.phase!=='encaisser')return false;
    G.solo--;G.defausse.push(...G.mains[p]);G.mains[p]=[];
    while(G.mains[p].length<G.max&&G.pioche.length)G.mains[p].push(G.pioche.pop());
    note(G,p,'retourne un joker : nouvelle main');
    if(G.phase==='encaisser'){if(somme(G.mains[p])<attaque(G)&&!G.solo)perdu(G,'la nouvelle main ne suffit pas à encaisser');}
    else if(!G.mains[p].length&&!G.solo)perdu(G,'plus aucune carte à jouer');
    return true;
  }
  return false;
}
/* piques déjà joués, y compris ceux que l'immunité bloquait : un joker les active après coup */
const boucliers=G=>G.bouclier+G.piqueBloque;

/* ---------- ordinateur : ne voit que sa main et ce qui est public ---------- */
function choix(m){
  const r=m.map(c=>[c]),as=m.filter(c=>!joker(c)&&rang(c)===1);
  for(const a of as)for(const c of m)if(c!==a&&!joker(c)&&!(rang(c)===1&&c<a))r.push([a,c]);
  for(let v=2;v<=5;v++){
    const k=m.filter(c=>!joker(c)&&rang(c)===v);
    for(let b=3;b<1<<k.length;b++){const l=k.filter((_,i)=>b>>i&1);if(l.length>1&&l.length*v<=10)r.push(l);}
  }
  return r;
}
/* intérêt de garder une carte */
const prix=c=>joker(c)?14:val(c)+[1.5,1,3,1.5][coul(c)]+(rang(c)===1?2:0);
function note1(G,l){
  const p=G.tour,m=G.mains[p],a0=val(G.ennemi);
  if(!l)return somme(m)<attaque(G)||!m.length?-1000:attaque(G)?-attaque(G)*.9-4:-40;
  const e=effet(G,l);
  if(e.joker){const b=boucliers(G);return 2+Math.min(b,a0)*.5+attaque(G)*.7-(G.pv<15?12:0);}
  const tue=e.degats>=G.pv,att=Math.max(0,a0-G.bouclier-e.pare);
  let s=e.pioche*2.6+e.soin*(G.pioche.length<8?1.8:.6)-l.reduce((t,c)=>t+prix(c),0)*.35;
  if(tue)s+=e.degats===G.pv?46+a0*.6:34-(e.degats-G.pv)*.25;
  else{
    const reste=somme(m)-e.v+Math.min(Math.ceil(e.pioche/G.n),G.max-m.length+l.length)*4.5;
    if(reste<att)s-=1000;
    s+=e.degats-att*.9+Math.min(e.pare,a0-G.bouclier)*1.1;
  }
  return s;
}
/* défausses possibles, de la moins chère à la plus chère */
function pertes(G,k){
  const m=G.mains[G.tour],a=attaque(G),r=[];
  for(let b=1;b<1<<m.length;b++){
    let v=0,x=0;for(let i=0;i<m.length;i++)if(b>>i&1){v+=val(m[i]);x+=prix(m[i])-(joker(m[i])?0:1);}
    if(v>=a)r.push([x,b]);
  }
  return r.sort((x,y)=>x[0]-y[0]).slice(0,k).map(([,b])=>m.filter((_,i)=>b>>i&1));
}
function reflexe(G){
  if(G.phase==='suivant'){
    let b=(G.tour+1)%G.n;for(let i=0;i<G.n;i++)if(G.mains[i].length>G.mains[b].length)b=i;
    return {t:'su',p:b};
  }
  if(G.phase==='encaisser'){const l=pertes(G,1)[0];return l?{t:'en',c:l}:{t:'jk'};}
  const l=candidats(G,1)[0];
  return l.s<-500&&G.solo?{t:'jk'}:l.d;
}
function candidats(G,k){
  const r=choix(G.mains[G.tour]).map(c=>({d:{t:'jo',c},s:note1(G,c)}));
  if(peutPasser(G))r.push({d:{t:'pa'},s:note1(G,null)});
  return r.sort((x,y)=>y.s-x.s).slice(0,k);
}
const copie=G=>({...G,mains:G.mains.map(m=>m.slice()),pioche:G.pioche.slice(),defausse:G.defausse.slice(),chateau:G.chateau.slice(),joues:G.joues.slice(),passe:G.passe.slice(),log:[],muet:true});
/* même partie vue par le joueur qui réfléchit : tout ce qu'il ne connaît pas est redistribué au hasard */
function imagine(G){
  const H=copie(G);H.s=Math.random()*4294967296|0;
  const cache=H.pioche.concat(...H.mains.filter((_,i)=>i!==G.tour));melange(H,cache);
  H.mains=H.mains.map((m,i)=>i===G.tour?m:cache.splice(0,m.length));H.pioche=cache;
  H.chateau=[13,12,11].flatMap(r=>melange(H,H.chateau.filter(c=>rang(c)===r)));
  return H;
}
function valeurFin(H,depart){
  for(let i=0;i<60&&H.phase!=='fin';i++)if(!coup(H,H.tour,reflexe(H)))break;
  return H.gagne?20:H.vaincus-depart+(H.phase==='fin'?0:1.5)+(1-Math.max(0,H.pv)/PV(H.ennemi))*.6;
}
/* essaie les meilleurs coups sur des suites de partie imaginées, pendant ms millisecondes au plus */
function reflechir(G,ms=180){
  let l;
  if(G.phase==='jouer')l=candidats(G,6).filter((x,i,a)=>!i||x.s>a[0].s-60).map(x=>x.d);
  else if(G.phase==='encaisser')l=pertes(G,4).map(c=>({t:'en',c}));
  else if(G.phase==='suivant')l=G.mains.map((_,p)=>({t:'su',p}));
  if(!l||!l.length)return reflexe(G);
  if(l.length===1)return l[0];
  const tot=l.map(()=>0),fin=Date.now()+ms;
  for(let k=0;k<200&&(k<4||Date.now()<fin);k++){
    const H=imagine(G);
    l.forEach((d,i)=>{const K=copie(H);coup(K,K.tour,d);tot[i]+=valeurFin(K,G.vaincus);});
  }
  return l[tot.indexOf(Math.max(...tot))];
}
return {SYM,MAINS,JOKERS,joker,coul,rang,val,lib,TITRE,PV,somme,nouvelle,permis,effet,attaque,peutPasser,coup,pertes,reflexe,reflechir,boucliers};
})();
