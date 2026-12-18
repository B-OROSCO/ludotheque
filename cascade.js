{
/* Cascade : version originale sur la mécanique du « quatre en ligne » (Puissance 4).
   Grille de 7 colonnes sur 6 rangées ; g[c][r], r=0 en bas. 0 vide, 1 Corail, 2 Sable. */
const root=document.getElementById('ca-app');
root.innerHTML=`<div class="pz-wrap" style="--r:${720/650}">
  <div class="pz-board"><svg id="ca-svg" viewBox="0 0 720 650" role="img" aria-label="Grille de Cascade"></svg></div>
  <div class="pz-side">
    <div class="q-status" id="ca-status" aria-live="polite"></div>
    <div class="pz-score" id="ca-score"></div>
    <div class="ctl"><button class="btn alt" id="ca-undo">Annuler<span class="pz-l"> le coup</span></button><button class="btn" id="ca-new">Nouvelle<span class="pz-l"> partie</span></button></div>
    <div class="ctl pz-opts">
      <select id="ca-mode" aria-label="Adversaire"><option value="ia">Contre l'ordinateur</option><option value="duo">À deux sur cet écran</option></select>
      <select id="ca-lvl" aria-label="Niveau de l'ordinateur"><option value="0">Ordinateur débutant</option><option value="1" selected>Ordinateur moyen</option><option value="2">Ordinateur expert</option></select>
      <select id="ca-first" aria-label="Qui commence"><option value="1">Je commence</option><option value="2">L'ordinateur commence</option></select>
    </div>
    <p class="q-legend">Touchez une colonne pour y lâcher un galet : il glisse jusqu'en bas. Alignez-en quatre, en ligne, en colonne ou en diagonale. Au clavier : flèches puis Entrée.</p>
  </div>
</div>`;
const $=id=>document.getElementById(id);
const svg=$('ca-svg'),NS='http://www.w3.org/2000/svg';
const W=7,H=6,CELL=96,X0=24,Y0=58;
const NAME=['','Corail','Sable'],COL=['','#ff6f59','#f3e3c3'],RIM=['','#b8402f','#b9a27a'];
let g,turn,hist,over,win,busy,hover=3,score={1:0,2:0,n:0},gen=0;

const cx=c=>X0+c*CELL+CELL/2,cy=r=>Y0+(H-1-r)*CELL+CELL/2;
const height=(b,c)=>{let r=0;while(r<H&&b[c][r])r++;return r;};
function line4(b,c,r){
  const p=b[c][r];if(!p)return null;
  for(const[dc,dr]of[[1,0],[0,1],[1,1],[1,-1]]){
    const cells=[[c,r]];
    for(const s of[1,-1]){let x=c+dc*s,y=r+dr*s;while(x>=0&&x<W&&y>=0&&y<H&&b[x][y]===p){cells.push([x,y]);x+=dc*s;y+=dr*s;}}
    if(cells.length>=4)return cells;
  }
  return null;
}

/* ---------- ordinateur : négamax alpha-bêta ---------- */
const ORDER=[3,2,4,1,5,0,6];
const WINDOWS=[];
for(let c=0;c<W;c++)for(let r=0;r<H;r++)for(const[dc,dr]of[[1,0],[0,1],[1,1],[1,-1]]){
  const w=[];for(let k=0;k<4;k++){const x=c+dc*k,y=r+dr*k;if(x<0||x>=W||y<0||y>=H)break;w.push([x,y]);}
  if(w.length===4)WINDOWS.push(w);
}
function evalFor(b,p){
  const o=3-p;let s=0;
  for(const w of WINDOWS){
    let m=0,t=0;for(const[x,y]of w){const v=b[x][y];if(v===p)m++;else if(v===o)t++;}
    if(m&&t)continue;
    if(m===3)s+=50;else if(m===2)s+=6;else if(t===3)s-=55;else if(t===2)s-=6;
  }
  for(let r=0;r<H;r++){if(b[3][r]===p)s+=4;else if(b[3][r]===o)s-=4;}
  return s;
}
let nodes,deadline,stop;
function negamax(b,p,depth,alpha,beta,moves){
  if(++nodes%4096===0&&Date.now()>deadline)stop=true;
  if(stop)return 0;
  if(moves===W*H)return 0;
  /* gain immédiat */
  for(const c of ORDER){const r=height(b,c);if(r<H){b[c][r]=p;const w=line4(b,c,r);b[c][r]=0;if(w)return 100000-moves;}}
  if(depth===0)return evalFor(b,p);
  let best=-Infinity;
  for(const c of ORDER){
    const r=height(b,c);if(r>=H)continue;
    b[c][r]=p;const v=-negamax(b,3-p,depth-1,-beta,-alpha,moves+1);b[c][r]=0;
    if(stop)return 0;
    if(v>best)best=v;if(v>alpha)alpha=v;if(alpha>=beta)break;
  }
  return best;
}
function aiMove(){
  const lvl=+$('ca-lvl').value,p=turn,b=g.map(c=>c.slice()),moves=hist.length;
  const legal=ORDER.filter(c=>height(b,c)<H);
  /* toujours : gagner tout de suite ; bloquer sauf parfois au niveau débutant */
  for(const c of legal){const r=height(b,c);b[c][r]=p;const w=line4(b,c,r);b[c][r]=0;if(w)return c;}
  const threats=legal.filter(c=>{const r=height(b,c);b[c][r]=3-p;const w=line4(b,c,r);b[c][r]=0;return w;});
  if(threats.length&&(lvl>0||Math.random()<.7))return threats[0];
  if(lvl===0){
    const safe=legal.filter(c=>{const r=height(b,c);if(r+1>=H)return true;b[c][r]=p;b[c][r+1]=3-p;const w=line4(b,c,r+1);b[c][r+1]=0;b[c][r]=0;return !w;});
    const pool=safe.length?safe:legal;
    if(Math.random()<.5)return pool[Math.random()*pool.length|0];
  }
  const maxD=[2,6,14][lvl];deadline=Date.now()+[150,500,1400][lvl];
  let bestC=legal[0];
  for(let d=1;d<=maxD;d++){
    nodes=0;stop=false;let alpha=-Infinity,cand=null,cv=-Infinity;
    const order=[bestC,...legal.filter(c=>c!==bestC)];
    for(const c of order){
      const r=height(b,c);b[c][r]=p;
      const v=-negamax(b,3-p,d-1,-Infinity,-alpha,moves+1);b[c][r]=0;
      if(stop)break;
      if(v>cv){cv=v;cand=c;}if(v>alpha)alpha=v;
    }
    if(stop)break;
    bestC=cand;
    if(cv>90000)break;
  }
  return bestC;
}

/* ---------- dessin ---------- */
const el=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e;};
function token(p,x,y){
  const gr=el('g',{class:'ca-tok'});
  gr.append(el('circle',{cx:x,cy:y,r:40,fill:RIM[p]}),el('circle',{cx:x,cy:y-3,r:37,fill:COL[p]}),el('circle',{cx:x,cy:y-3,r:24,fill:'none',stroke:RIM[p],'stroke-width':3,opacity:.55}));
  return gr;
}
function draw(drop){
  svg.textContent='';
  const defs=el('defs',{}),mask=el('mask',{id:'ca-holes'});
  mask.append(el('rect',{x:0,y:0,width:720,height:650,fill:'#fff'}));
  for(let c=0;c<W;c++)for(let r=0;r<H;r++)mask.append(el('circle',{cx:cx(c),cy:cy(r),r:39,fill:'#000'}));
  defs.append(mask);svg.append(defs);
  /* galets derrière la façade */
  svg.append(el('rect',{x:X0,y:Y0,width:W*CELL,height:H*CELL,fill:'#d9d2e6'}));
  const back=el('g',{});svg.append(back);
  for(let c=0;c<W;c++)for(let r=0;r<H;r++)if(g[c][r]&&!(drop&&drop[0]===c&&drop[1]===r))back.append(token(g[c][r],cx(c),cy(r)));
  if(drop){
    const t=token(g[drop[0]][drop[1]],cx(drop[0]),cy(drop[1]));
    const from=Y0-60-cy(drop[1]);t.style.transform=`translateY(${from}px)`;back.append(t);
    const dur=180+70*(H-drop[1]);
    t.animate([{transform:`translateY(${from}px)`},{transform:'translateY(0)',offset:.82},{transform:'translateY(-10px)',offset:.91},{transform:'translateY(0)'}],{duration:dur,easing:'ease-in',fill:'forwards'});
  }
  /* façade : prune profonde, trous */
  svg.append(el('rect',{x:X0-14,y:Y0-12,width:W*CELL+28,height:H*CELL+24,rx:26,fill:'#3d2b56',mask:'url(#ca-holes)'}));
  for(let c=0;c<W;c++)for(let r=0;r<H;r++)svg.append(el('circle',{cx:cx(c),cy:cy(r),r:39,fill:'none',stroke:'#2a1d3d','stroke-width':4}));
  svg.append(el('rect',{x:X0-30,y:Y0+H*CELL+8,width:W*CELL+60,height:16,rx:8,fill:'#2a1d3d'}));
  if(win)for(const[c,r]of win)svg.append(el('circle',{cx:cx(c),cy:cy(r),r:43,fill:'none',stroke:'#ffd23f','stroke-width':8,class:'ca-win'}));
  if(hist.length&&!win){const[c,r]=hist[hist.length-1];svg.append(el('circle',{cx:cx(c),cy:cy(r),r:8,fill:'#0004'}));}
  /* galet en attente au-dessus de la colonne */
  if(!over&&!busy&&humanTurn()&&height(g,hover)<H){const t=token(turn,cx(hover),Y0-34);t.setAttribute('opacity',.85);t.setAttribute('transform',`translate(${cx(hover)*.35} ${(Y0-34)*.35}) scale(.65)`);svg.append(t);}
}
function status(){
  const s=$('ca-status');
  if(win)s.textContent=(isAI()?(win.p===human()?'Vous gagnez !':'L’ordinateur gagne.'):NAME[win.p]+' gagne !');
  else if(over)s.textContent='Match nul : la grille est pleine.';
  else if(isAI())s.textContent=humanTurn()?'À vous de jouer ('+NAME[turn]+').':'L’ordinateur réfléchit…';
  else s.textContent='Au tour de '+NAME[turn]+'.';
  $('ca-score').innerHTML=[1,2].map(p=>`<div class="pz-pl${!over&&turn===p?' on':''}"><span class="pz-dot" style="background:${COL[p]};border-color:${RIM[p]}"></span><span>${isAI()?(p===human()?'Vous':'Ordinateur'):NAME[p]}</span><b>${score[p]}</b></div>`).join('')+(score.n?`<div class="pz-pl"><span></span><span>Nuls</span><b>${score.n}</b></div>`:'');
  $('ca-lvl').hidden=$('ca-first').hidden=!isAI();
}
const isAI=()=>$('ca-mode').value==='ia';
const human=()=>isAI()?+$('ca-first').value:0;
const humanTurn=()=>!isAI()||turn===human();

function play(c){
  if(over||busy)return;
  const r=height(g,c);if(r>=H)return;
  g[c][r]=turn;hist.push([c,r]);
  const w=line4(g,c,r);
  busy=true;draw([c,r]);
  const my=++gen;
  setTimeout(()=>{
    if(my!==gen)return;busy=false;
    if(w){win=w;win.p=turn;over=true;score[turn]++;}
    else if(hist.length===W*H){over=true;score.n++;}
    else turn=3-turn;
    draw();status();next();
    if(over&&window.Profil)Profil.fin('puissance4',isAI()?(win?(win.p===human()?'g':'p'):'n'):null);
    /* tournoi de la soirée : résultat de la partie */
    if(over&&window.Tournoi)Tournoi.signaler('puissance4',{places:[1,2].map(p=>({nom:isAI()?(p===human()?'Vous':'Ordinateur'):NAME[p],ia:isAI()&&p!==human()})),gagnant:win?win.p-1:-1,texte:$('ca-status').textContent});
  },200+70*(H-r));
}
function next(){
  if(over||humanTurn())return;
  const my=gen;
  setTimeout(()=>{if(my!==gen||over)return;play(aiMove());},250);
}
function newGame(){
  gen++;g=Array.from({length:W},()=>Array(H).fill(0));turn=1;hist=[];over=false;win=null;busy=false;
  draw();status();next();
}
function undo(){
  if(busy||!hist.length)return;
  gen++;
  if(over){if(win)score[win.p]--;else score.n--;}
  const pop=()=>{const[c,r]=hist.pop();g[c][r]=0;};
  pop();
  if(isAI())while(hist.length&&(hist.length%2?2:1)!==human())pop();
  over=false;win=null;turn=hist.length%2?2:1;
  draw();status();next();
}
const colAt=e=>{const m=svg.getScreenCTM();if(!m)return -1;const x=(e.clientX-m.e)/m.a;return Math.floor((x-X0)/CELL);};
svg.addEventListener('click',e=>{const c=colAt(e);if(c>=0&&c<W&&humanTurn()){hover=c;play(c);}});
svg.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const c=colAt(e);if(c>=0&&c<W&&c!==hover&&!busy){hover=c;draw();}});
svg.tabIndex=0;
svg.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){hover=(hover+(e.key==='ArrowLeft'?W-1:1))%W;if(!busy)draw();e.preventDefault();}
  else if(e.key==='Enter'||e.key===' '){if(humanTurn())play(hover);e.preventDefault();}
});
$('ca-new').onclick=newGame;$('ca-undo').onclick=undo;
for(const id of['ca-mode','ca-lvl','ca-first'])$(id).onchange=()=>{if(id!=='ca-lvl'){score={1:0,2:0,n:0};}newGame();};
let started=false;
window.addEventListener('view',e=>{if(e.detail==='puissance4'&&!started){started=true;newGame();}});
if(location.hash.slice(1).split('/')[0]==='puissance4'){started=true;newGame();}
}
