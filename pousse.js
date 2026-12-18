{
/* Pousse-pousse : version originale sur la mécanique des billes qu'on pousse hors d'un plateau hexagonal (Abalone).
   Plateau de 61 cases en coordonnées axiales (q, r), rangées horizontales r = -4 (haut) à 4 (bas).
   Case i = (r+4)*9 + (q+4) ; B[i] : 0 vide, 1 Jade (en bas, commence), 2 Ambre (en haut), -1 hors plateau. */
const root=document.getElementById('ps-app');
const st=document.createElement('style');
st.textContent=`
#ps-app .ps-cap{display:flex;gap:3px;flex-wrap:wrap;min-height:14px}
#ps-app .ps-cap i{width:13px;height:13px;border-radius:50%;display:inline-block}
#ps-app .ps-arrow{cursor:pointer}
#ps-app .ps-arrow:hover circle{opacity:1}
`;
document.head.append(st);
root.innerHTML=`<div class="pz-wrap" style="--r:${760/680}">
  <div class="pz-board"><svg id="ps-svg" viewBox="-380 -340 760 680" role="img" aria-label="Plateau hexagonal de Pousse-pousse"></svg></div>
  <div class="pz-side">
    <div class="q-status" id="ps-status" aria-live="polite"></div>
    <div class="pz-score" id="ps-score"></div>
    <div class="ctl"><button class="btn alt" id="ps-undo">Annuler<span class="pz-l"> le coup</span></button><button class="btn" id="ps-new">Nouvelle<span class="pz-l"> partie</span></button></div>
    <div class="ctl pz-opts">
      <select id="ps-mode" aria-label="Adversaire"><option value="ia">Contre l'ordinateur</option><option value="duo">À deux sur cet écran</option><option value="net">À distance, chacun son appareil</option><option value="diff">En différé, avec mon compte</option></select>
      <select id="ps-lvl" aria-label="Niveau de l'ordinateur"><option value="0">Ordinateur débutant</option><option value="1" selected>Ordinateur moyen</option><option value="2">Ordinateur fort</option></select>
      <select id="ps-first" aria-label="Votre couleur"><option value="1">Je joue Jade (je commence)</option><option value="2">Je joue Ambre</option></select>
      <select id="ps-dep" aria-label="Position de départ"><option value="std">Départ classique</option><option value="bel">Départ en marguerites</option><option value="all">Départ en marguerites serrées</option></select>
    </div>
    <div id="ps-net" hidden></div>
    <div id="ps-diff" hidden></div>
    <p class="q-legend">Touchez une, deux ou trois de vos billes alignées et collées, puis une flèche pour les déplacer d'une case. En ligne, trois billes poussent une ou deux billes adverses, deux billes en poussent une. Sortez six billes adverses du plateau pour gagner.</p>
  </div>
</div>`;
const $=id=>document.getElementById(id);
const svg=$('ps-svg'),NS='http://www.w3.org/2000/svg';

/* ---------- plateau ---------- */
const DIRS=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]]; // E, NE, NO, O, SO, SE
const idx=(q,r)=>(r+4)*9+(q+4);
const VALID=new Int8Array(81);
const CELLS=[];
for(let r=-4;r<=4;r++)for(let q=-4;q<=4;q++){if(Math.abs(q+r)<=4){VALID[idx(q,r)]=1;CELLS.push(idx(q,r));}}
const QR=i=>[i%9-4,((i/9)|0)-4];
const NB=new Int16Array(81*6).fill(-1);
for(const i of CELLS){const[q,r]=QR(i);DIRS.forEach(([dq,dr],d)=>{const a=q+dq,b=r+dr;if(Math.abs(a)<=4&&Math.abs(b)<=4&&Math.abs(a+b)<=4)NB[i*6+d]=idx(a,b);});}
const S=40,SQ=Math.sqrt(3);
const px=i=>{const[q,r]=QR(i);return[S*SQ*(q+r/2),S*1.5*r];};
const DIST=new Int8Array(81);for(const i of CELLS){const[q,r]=QR(i);DIST[i]=Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));}

function depart(kind){
  const b=new Int8Array(81);
  const put=(p,list)=>{for(const[q,r]of list)b[idx(q,r)]=p;};
  const mirror=(p,list)=>{put(p,list);put(p,list.map(([q,r])=>[-q,-r]));};
  const daisy=(q,r)=>[[q,r],...DIRS.map(([a,c])=>[q+a,r+c])];
  if(kind==='bel'){mirror(1,daisy(3,-3));mirror(2,daisy(0,-3));}
  else if(kind==='all'){mirror(1,daisy(3,-2));mirror(2,daisy(-1,-2));}
  else{
    const top=[];for(const i of CELLS){const[q,r]=QR(i);if(r<=-3||(r===-2&&q>=0&&q<=2))top.push([q,r]);}
    put(2,top);put(1,top.map(([q,r])=>[-q,-r]));
  }
  /* en marguerites, chaque camp a une fleur en haut et une en bas : Jade garde la sienne en bas à gauche */
  return b;
}

/* ---------- coups ----------
   Un coup = {c:[cases de mes billes, de la queue à la tête], d:direction, k:'l' en ligne ou 'b' de côté, n:billes adverses poussées, x:1 si l'une sort} */
function moves(b,p){
  const o=3-p,res=[];
  for(const i of CELLS){
    if(b[i]!==p)continue;
    /* en ligne : groupe de 1 à 3 billes partant de i dans la direction d */
    for(let d=0;d<6;d++){
      const g=[i];let h=NB[i*6+d];
      while(true){
        if(h<0)break; // on ne sort pas ses propres billes
        if(b[h]===0){res.push({c:g.slice(),d,k:'l',n:0,x:0});break;}
        if(b[h]===p){if(g.length===3)break;g.push(h);h=NB[h*6+d];continue;}
        /* bille adverse : poussée (sumito) si on est plus nombreux */
        let m=0,t=h;while(t>=0&&b[t]===o&&m<3){m++;t=NB[t*6+d];}
        if(m<g.length&&(t<0||b[t]===0))res.push({c:g.slice(),d,k:'l',n:m,x:t<0?1:0});
        break;
      }
    }
    /* de côté : 2 ou 3 billes alignées sur un axe, qui avancent toutes d'une case vers des cases vides */
    for(const a of[0,1,5]){
      const g=[i];let j=NB[i*6+a];
      while(g.length<3&&j>=0&&b[j]===p){
        g.push(j);
        for(let d=0;d<6;d++){
          if(d===a||d===(a+3)%6)continue;
          if(g.every(c=>{const t=NB[c*6+d];return t>=0&&b[t]===0;}))res.push({c:g.slice(),d,k:'b',n:0,x:0});
        }
        j=NB[j*6+a];
      }
    }
  }
  return res;
}
function jouer(b,m){
  const nb=b.slice(),d=m.d;
  if(m.k==='b'){const p=b[m.c[0]];for(const c of m.c)nb[c]=0;for(const c of m.c)nb[NB[c*6+d]]=p;return nb;}
  /* en ligne : on décale toute la file, de la tête vers la queue */
  const file=m.c.slice();let t=NB[m.c[m.c.length-1]*6+d];for(let k=0;k<m.n;k++){file.push(t);t=NB[t*6+d];}
  for(let k=file.length-1;k>=0;k--){const to=NB[file[k]*6+d];if(to>=0)nb[to]=b[file[k]];}
  nb[file[0]]=0;
  return nb;
}
const compte=(b,p)=>{let n=0;for(const i of CELLS)if(b[i]===p)n++;return n;};

/* ---------- ordinateur : négamax alpha-bêta ---------- */
function evalFor(b,p){
  const o=3-p;let s=0;
  for(const i of CELLS){
    const v=b[i];if(!v)continue;
    let x=(4-DIST[i])*6;if(DIST[i]===4)x-=10;
    /* billes voisines de même couleur : un groupe compact résiste mieux */
    for(let d=0;d<3;d++){const t=NB[i*6+d];if(t>=0&&b[t]===v)x+=3;}
    s+=v===p?x:-x;
  }
  return s+(compte(b,p)-compte(b,o))*1000;
}
const ordre=ms=>ms.sort((a,b)=>(b.x*10+b.n)-(a.x*10+a.n));
let nodes,deadline,stop;
function negamax(b,p,depth,alpha,beta){
  if(++nodes%2048===0&&Date.now()>deadline)stop=true;
  if(stop)return 0;
  const o=3-p;
  if(14-compte(b,p)>=6)return -100000-depth;
  if(depth===0)return evalFor(b,p);
  const ms=ordre(moves(b,p));
  if(!ms.length)return evalFor(b,p);
  let best=-Infinity;
  for(const m of ms){
    const v=-negamax(jouer(b,m),o,depth-1,-beta,-alpha);
    if(stop)return 0;
    if(v>best)best=v;if(v>alpha)alpha=v;if(alpha>=beta)break;
  }
  return best;
}
function aiMove(b,p,lvl){
  const ms=ordre(moves(b,p));
  if(lvl===0&&Math.random()<.35)return ms[Math.random()*ms.length|0];
  const maxD=[1,2,5][lvl];deadline=Date.now()+[200,700,1600][lvl];
  let best=ms[0];
  for(let d=1;d<=maxD;d++){
    nodes=0;stop=false;let alpha=-Infinity,cand=null,cv=-Infinity;
    const order=[best,...ms.filter(m=>m!==best)];
    for(const m of order){
      const v=-negamax(jouer(b,m),3-p,d-1,-Infinity,-alpha)+Math.random()*2;
      if(stop)break;
      if(v>cv){cv=v;cand=m;}if(v>alpha)alpha=v;
    }
    if(stop&&d>1)break;
    if(cand)best=cand;
    if(cv>90000)break;
  }
  return best;
}

/* ---------- état de la partie ---------- */
const NAME=['','Jade','Ambre'];
const COL=['','#2fa27a','#f0a330'],DARK=['','#17694d','#a5650c'],LIGHT=['','#9fe6c8','#ffe0a3'];
let B,turn,hist,over,sel=[],gen=0,dep='std',last=null,net=null,D=null,score={1:0,2:0};
const mode=()=>$('ps-mode').value;
const salle=()=>mode()==='net'&&net&&net.salle;
const partie=()=>mode()==='diff'&&D&&D.partie;
/* couleur jouée sur cet appareil : 0 = les deux (à deux sur un écran) */
function maCouleur(){
  if(mode()==='ia')return +$('ps-first').value;
  const s=salle();if(s)return s.place===0?1:2;
  const P=partie();if(P&&P.place!=null)return P.place===P.premier?1:2;
  return 0;
}
const isAI=()=>mode()==='ia';
const aiTurn=()=>isAI()&&!over&&turn!==maCouleur();
function peutJouer(){
  if(over)return false;
  if(mode()==='net'){const s=salle();return !!(s&&s.pret&&turn===maCouleur());}
  if(mode()==='diff'){const P=partie();return !!(P&&D.monTour()&&turn===maCouleur());}
  return isAI()?turn===maCouleur():true;
}
function nomDe(p){
  const s=salle();if(s){const pl=p===1?0:1;return pl===s.place?'Vous':s.nom(pl);}
  const P=partie();if(P){const pl=p===1?P.premier:1-P.premier;return pl===P.place?'Vous':(P.joueurs[pl]||{}).nom||'?';}
  if(isAI())return p===maCouleur()?'Vous':'L’ordinateur';
  return NAME[p];
}
const pris=p=>14-compte(B,p); // billes de p sorties du plateau

/* ---------- dessin ---------- */
const el=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e;};
function bille(p,x,y,r,extra){
  const g=el('g',extra||{});
  g.append(el('circle',{cx:x,cy:y+3,r,fill:'#0005'}),el('circle',{cx:x,cy:y,r,fill:COL[p],stroke:DARK[p],'stroke-width':2.5}),
    el('ellipse',{cx:x-r*.32,cy:y-r*.36,rx:r*.38,ry:r*.26,fill:LIGHT[p],opacity:.75}),el('circle',{cx:x+r*.3,cy:y+r*.34,r:r*.5,fill:DARK[p],opacity:.18}));
  return g;
}
let fleches=[];
function legaux(){
  if(!sel.length)return [];
  const k=[...sel].sort().join();
  return moves(B,turn).filter(m=>[...m.c].sort().join()===k);
}
function draw(anim){
  svg.textContent='';
  /* plateau : hexagone de bois sombre, bord clair */
  const R=326,hex=r=>Array.from({length:6},(_,k)=>{const a=Math.PI/3*k;return(r*Math.cos(a)).toFixed(1)+','+(r*Math.sin(a)).toFixed(1);}).join(' ');
  svg.append(el('polygon',{points:hex(R+14),fill:'#4a2f22'}),el('polygon',{points:hex(R),fill:'#7b4f37'}),el('polygon',{points:hex(R-16),fill:'#8f6145'}));
  for(const i of CELLS){const[x,y]=px(i);svg.append(el('circle',{cx:x,cy:y,r:27,fill:'#5e3c2a'}),el('circle',{cx:x,cy:y+2,r:24,fill:'#6d4632'}));}
  if(last)for(const c of last){const[x,y]=px(c);svg.append(el('circle',{cx:x,cy:y,r:33,fill:'none',stroke:'#fff8',
    'stroke-width':3,'stroke-dasharray':'5 5'}));}
  for(const i of CELLS){
    const v=B[i];if(!v)continue;const[x,y]=px(i);
    const g=bille(v,x,y,30);
    if(anim&&anim.has(i)){const[fx,fy]=anim.get(i);g.animate([{transform:`translate(${fx-x}px,${fy-y}px)`},{transform:'translate(0,0)'}],{duration:260,easing:'ease-out'});}
    svg.append(g);
    if(sel.includes(i))svg.append(el('circle',{cx:x,cy:y,r:34,fill:'none',stroke:'#fff','stroke-width':5}));
  }
  /* flèches des coups possibles */
  fleches=[];
  if(peutJouer()&&!aiTurn()){
    const vus=new Set();
    for(const m of legaux()){
      if(vus.has(m.d))continue;vus.add(m.d);
      const pts=m.c.map(px),[dq,dr]=DIRS[m.d];
      const vx=S*SQ*(dq+dr/2),vy=S*1.5*dr;
      let cx,cy;
      if(m.k==='l'){[cx,cy]=px(m.c[m.c.length-1]);cx+=vx;cy+=vy;}
      else{cx=pts.reduce((a,p)=>a+p[0],0)/pts.length+vx;cy=pts.reduce((a,p)=>a+p[1],0)/pts.length+vy;}
      const ang=Math.atan2(vy,vx);
      const g=el('g',{class:'ps-arrow','data-d':m.d});
      g.append(el('circle',{cx,cy,r:22,fill:m.n?'#e85d4a':'#ffffff',opacity:.88,stroke:'#0004','stroke-width':2}),
        el('path',{d:[[[-11,0],[10,0]],[[1,-9],[10,0],[1,9]]].map(l=>'M'+l.map(([a,b])=>{const c=Math.cos(ang),s=Math.sin(ang);return(cx+a*c-b*s).toFixed(1)+' '+(cy+a*s+b*c).toFixed(1);}).join('L')).join(''),fill:'none',stroke:m.n?'#fff':'#3b2a20','stroke-width':4.5,'stroke-linecap':'round','stroke-linejoin':'round'}));
      svg.append(g);fleches.push({m,cx,cy});
    }
  }
}
function status(){
  const s=$('ps-status'),P=partie();
  const pr1=pris(1),pr2=pris(2);
  if(mode()==='diff'&&!P)s.textContent='Choisissez une partie ci-dessous, ou lancez-en une.';
  else if(P&&P.etat==='attente')s.textContent='En attente d’un adversaire…';
  else if(P&&P.etat==='finie'&&!over)s.textContent=P.resultat?P.resultat.texte:'Partie terminée.';
  else if(mode()==='net'&&!(salle()&&salle().pret))s.textContent=salle()?'En attente de votre adversaire…':'Créez une partie ou rejoignez-en une avec son code.';
  else if(over){const w=over,n=nomDe(w);s.textContent=n==='Vous'?'Vous gagnez la partie !':n==='L’ordinateur'?'L’ordinateur gagne la partie.':n+' gagne la partie !';}
  else if(aiTurn())s.textContent='L’ordinateur réfléchit…';
  else{const n=nomDe(turn);s.textContent=(n==='Vous'?'À vous de jouer':'Au tour de '+n)+' ('+NAME[turn]+').';}
  $('ps-score').innerHTML=[1,2].map(p=>{const out=p===1?pr2:pr1;return `<div class="pz-pl${!over&&turn===p?' on':''}"><span class="pz-dot" style="background:${COL[p]};border-color:${DARK[p]}"></span><span>${nomDe(p)}<br><small>${NAME[p]}${out?' · billes adverses sorties :':''}</small><span class="ps-cap">${Array.from({length:out},()=>`<i style="background:${COL[3-p]}"></i>`).join('')}</span></span><b>${out}/6</b></div>`;}).join('');
  const net_=mode()==='net'||mode()==='diff';
  $('ps-lvl').hidden=$('ps-first').hidden=!isAI();
  $('ps-dep').disabled=!!P||!!(salle()&&salle().pret);
  $('ps-undo').hidden=net_;
  $('ps-new').disabled=!!P;
}

/* ---------- déroulement ---------- */
function appliquer(m){
  const anim=new Map();
  const deplaces=m.k==='b'?m.c:(()=>{const f=m.c.slice();let t=NB[m.c[m.c.length-1]*6+m.d];for(let k=0;k<m.n;k++){f.push(t);t=NB[t*6+m.d];}return f;})();
  for(const c of deplaces){const to=NB[c*6+m.d];if(to>=0)anim.set(to,px(c));}
  hist.push({B,turn,last});
  B=jouer(B,m);last=deplaces.map(c=>NB[c*6+m.d]).filter(c=>c>=0);sel=[];
  if(pris(3-turn)>=6){over=turn;score[turn]++;if(window.Profil){const n=nomDe(turn),o=nomDe(3-turn);Profil.fin('abalone',n==='Vous'?'g':o==='Vous'?'p':null,{cle:partie()?'d'+partie().id:null});}}
  else turn=3-turn;
  draw(anim);status();
}
function coupLocal(m){
  appliquer(m);
  const d={t:'mv',c:m.c,d:m.d};
  if(salle())salle().envoyer(d);
  else if(partie())D.envoyer(d,suite());
  next();
}
function suite(){
  const P=partie(),pl=p=>p===1?P.premier:1-P.premier;
  if(!over)return{tour:pl(turn)};
  return{tour:pl(turn),fin:{gagnant:pl(over),texte:((P.joueurs[pl(over)]||{}).nom||'?')+' sort six billes et gagne.'}};
}
function coupRecu(d){
  if(over||d.t!=='mv'||!Array.isArray(d.c))return;
  const k=[...d.c].sort().join();
  const m=moves(B,turn).find(x=>x.d===d.d&&[...x.c].sort().join()===k);
  if(m)appliquer(m);else console.warn('Coup refusé',d);
}
function next(){
  if(!aiTurn())return;
  const my=++gen;
  setTimeout(()=>{if(my!==gen||!aiTurn())return;const m=aiMove(B,turn,+$('ps-lvl').value);if(my!==gen)return;appliquer(m);next();},380);
}
function fresh(kind){dep=kind||$('ps-dep').value;B=depart(dep);turn=1;hist=[];over=0;sel=[];last=null;gen++;}
function newGame(){
  if(mode()==='net'){const s=salle();if(s&&s.pret){const d={t:'new',dep:$('ps-dep').value};s.envoyer(d);fresh(d.dep);draw();status();}return;}
  if(mode()==='diff')return;
  fresh();draw();status();next();
}
function undo(){
  if(!hist.length||mode()==='net'||mode()==='diff')return;
  gen++;
  let h=hist.pop();
  if(isAI())while(hist.length&&h.turn!==maCouleur())h=hist.pop();
  if(over)score[over]--;
  ({B,turn,last}=h);over=0;sel=[];draw();status();next();
}
/* sélection : billes alignées et collées, trois au plus */
function aligne(cs){
  if(cs.length<2)return true;
  for(const a of[0,1,5]){
    const s=[...cs].sort((x,y)=>{const[qx,rx]=QR(x),[qy,ry]=QR(y);const[dq,dr]=DIRS[a];return(qx*dq+rx*dr)-(qy*dq+ry*dr)||(qx-qy)||(rx-ry);});
    let ok=true;for(let k=1;k<s.length;k++)if(NB[s[k-1]*6+a]!==s[k]){ok=false;break;}
    if(ok)return true;
  }
  return false;
}
const pt=e=>{const m=svg.getScreenCTM();if(!m)return null;const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(m.inverse());};
svg.addEventListener('click',e=>{
  if(!peutJouer()||aiTurn())return;
  const p=pt(e);if(!p)return;
  for(const f of fleches)if(Math.hypot(p.x-f.cx,p.y-f.cy)<26){coupLocal(f.m);return;}
  let best=-1,bd=1e9;for(const i of CELLS){const[x,y]=px(i);const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;best=i;}}
  if(bd>36){sel=[];draw();return;}
  if(B[best]!==turn){sel=[];draw();return;}
  if(sel.includes(best))sel=sel.filter(c=>c!==best);
  else{const n=[...sel,best];sel=n.length<=3&&aligne(n)?n:[best];}
  draw();
});
$('ps-new').onclick=newGame;$('ps-undo').onclick=undo;
for(const id of['ps-first','ps-dep'])$(id).onchange=()=>{if(mode()==='ia'||mode()==='duo'){score={1:0,2:0};newGame();}};
$('ps-mode').addEventListener('change',()=>{score={1:0,2:0};if(mode()==='ia'||mode()==='duo')newGame();else{fresh();draw();status();}});

/* ---------- à distance ---------- */
net=Reseau.brancher($('ps-mode'),$('ps-net'),{vue:'abalone',places:2,
  opts:()=>({dep:$('ps-dep').value}),
  entree:()=>{fresh();draw();status();},
  debut:s=>{const k=(s.opts&&s.opts.dep)||'std';$('ps-dep').value=k;fresh(k);draw();status();},
  coup:d=>{if(d.t==='new'){$('ps-dep').value=d.dep||'std';fresh(d.dep);draw();status();}else coupRecu(d);},
  fin:()=>{fresh();draw();status();}
});
/* ---------- en différé ---------- */
D=Comptes.differe($('ps-mode'),$('ps-diff'),{vue:'abalone',
  opts:()=>({dep:$('ps-dep').value}),
  charger:P=>{const k=(P&&P.opts&&P.opts.dep)||'std';$('ps-dep').value=k;fresh(k);draw();status();},
  coup:d=>coupRecu(d),
  maj:()=>{draw();status();}
});
setInterval(()=>{if(mode()==='net'&&salle())status();},2500);

let started=false;
window.addEventListener('view',e=>{if(e.detail==='abalone'&&!started){started=true;if(mode()==='ia'||mode()==='duo')newGame();}});
fresh();draw();status();
if(location.hash.slice(1).split('/')[0]==='abalone'){started=true;if(mode()==='ia'||mode()==='duo')newGame();}
window.__pousse={moves,jouer,depart,aiMove,compte,CELLS,idx,get B(){return B;},get turn(){return turn;}};
}
