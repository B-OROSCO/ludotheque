{
/* Crapette rapide : deux joueurs en temps réel, 52 cartes. Vous (en bas) contre l'ordinateur (en haut). */
const RANK=['A','2','3','4','5','6','7','8','9','10','V','D','R'];
const SUIT=['♠','♥','♦','♣'],SN=['pique','cœur','carreau','trèfle'];
const fits=(a,b)=>{const d=Math.abs(a.v-b.v);return d===1||d===12;};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const SPEEDS={lent:[1500,2300],moyen:[950,1500],rapide:[550,900]};

const root=document.getElementById('c-app');
root.innerHTML=`<div class="c-wrap">
  <div class="c-table">
    <div class="c-row c-top"><div class="c-stock" id="c-s1"></div><div class="c-cols" id="c-t1"></div></div>
    <div class="c-mid"><div class="c-pile" id="c-p0" data-p="0"></div><div class="c-msg" id="c-msg" aria-live="polite"></div><div class="c-pile" id="c-p1" data-p="1"></div></div>
    <div class="c-row c-bot"><div class="c-cols" id="c-t0"></div><div class="c-stock" id="c-s0"></div></div>
  </div>
  <div class="b-side">
    <div class="b-score"><div><span>Vous</span><b id="c-n0">26</b></div><div><span>Ordinateur</span><b id="c-n1">26</b></div></div>
    <div class="b-info c-help">Cliquez une de vos cartes visibles : elle se pose seule sur la pile qui convient. Si elle va sur les deux piles, cliquez ensuite la pile choisie. Une colonne vidée est aussitôt remplie avec une carte de votre plus haute colonne.</div>
    <div class="ctl"><select id="c-speed" aria-label="Vitesse de l'ordinateur"><option value="lent">Ordinateur lent</option><option value="moyen" selected>Ordinateur moyen</option><option value="rapide">Ordinateur rapide</option></select>
    <button class="btn" id="c-new">Nouvelle partie</button></div>
  </div></div>`;
const $=id=>document.getElementById(id);
const cardH=(c,extra='',attrs='')=>`<div class="card${c.s===1||c.s===2?' red':''} ${extra}" ${attrs} aria-label="${RANK[c.v]} de ${SN[c.s]}"><span class="r">${RANK[c.v]}</span><span class="s1">${SUIT[c.s]}</span><span class="s2">${SUIT[c.s]}</span></div>`;
let G=null,aiT=null,stuckT=null,sel=null,msg='';

function dealRound(packs){
  // packs[p] : cartes du joueur p. Jusqu'à 15 cartes en 5 colonnes de 1 à 5, le reste en pioche.
  G.cols=[[],[]];G.stock=[[],[]];
  for(const p of [0,1]){
    const cards=shuffle(packs[p].slice());
    for(let i=0;i<5;i++)G.cols[p].push([]);
    for(let i=0;i<5;i++)for(let k=0;k<=i&&cards.length;k++)G.cols[p][i].push({...cards.pop(),up:false});
    G.stock[p]=cards;
  }
  for(const p of [0,1])for(const col of G.cols[p])if(col.length)col[col.length-1].up=true;
  G.piles=[[],[]];
  flipStocks();
}
function flipStocks(){
  const a=G.stock[0],b=G.stock[1];
  if(!a.length&&!b.length){
    const pool=shuffle(G.piles[0].slice(0,-1).concat(G.piles[1].slice(0,-1)));
    G.piles=[G.piles[0].slice(-1),G.piles[1].slice(-1)];
    G.stock=[pool.slice(0,pool.length>>1),pool.slice(pool.length>>1)];
    if(!pool.length){msg='Plus aucune carte à retourner : manche bloquée, on redistribue.';endRound(G.cols[0].flat().length<=G.cols[1].flat().length?0:1);return;}
  }
  for(const p of [0,1]){const src=G.stock[p].length?G.stock[p]:G.stock[1-p];if(src.length)G.piles[p].push(src.pop());}
}
const tops=p=>G.cols[p].map((c,i)=>c.length?{c:c[c.length-1],i}:null).filter(Boolean);
function movesFor(p){
  const m=[];
  for(const t of tops(p))for(const k of [0,1]){const pt=G.piles[k][G.piles[k].length-1];if(pt&&fits(t.c,pt))m.push({i:t.i,k});}
  return m;
}
function autoFill(p){ // on garde toujours cinq colonnes : une colonne vide reçoit la carte du dessus d'une colonne plus haute
  for(const empty of G.cols[p])if(!empty.length){const from=G.cols[p].filter(c=>c.length>1).sort((a,b)=>b.length-a.length)[0];if(!from)break;empty.push(from.pop());from[from.length-1].up=true;}
}
function canFill(p){return G.cols[p].some(c=>!c.length)&&G.cols[p].some(c=>c.length>1);}
function playCard(p,i,k){
  const col=G.cols[p][i],c=col[col.length-1],pt=G.piles[k][G.piles[k].length-1];
  if(!c||!pt||!fits(c,pt))return false;
  G.piles[k].push(col.pop());
  if(col.length)col[col.length-1].up=true;
  autoFill(p);
  sel=null;
  if(!G.cols[p].some(x=>x.length)){crapette(p);return true;}
  render();checkStuck();
  return true;
}
function fillEmpty(p,i,to){
  const from=G.cols[p][i];if(from.length<2||G.cols[p][to].length)return false;
  G.cols[p][to].push(from.pop());from[from.length-1].up=true;sel=null;render();checkStuck();return true;
}
function crapette(p){
  clearTimeout(aiT);clearTimeout(stuckT);
  if(!G.stock[p].length){G.over=true;msg=p===0?'Crapette ! Vous n’avez plus aucune carte : partie gagnée !':'L’ordinateur s’est débarrassé de toutes ses cartes : partie perdue.';render();if(window.Profil)Profil.fin('crapette',p===0?'g':'p');return;}
  msg=p===0?'Crapette ! Vous prenez la pile la plus petite.':'Crapette de l’ordinateur ! Il prend la pile la plus petite.';
  endRound(p);
}
function endRound(p){
  G.running=false;
  const small=G.piles[0].length<=G.piles[1].length?0:1;
  const packs=[[],[]];
  for(const q of [0,1])packs[q]=G.stock[q].concat(G.cols[q].flat().map(c=>({v:c.v,s:c.s})));
  packs[p]=packs[p].concat(G.piles[small]);packs[1-p]=packs[1-p].concat(G.piles[1-small]);
  G.piles=[[],[]];G.cols=[[[],[],[],[],[]],[[],[],[],[],[]]];G.stock=packs;
  render();
  setTimeout(()=>{if(G.over)return;msg='';dealRound(packs);G.running=true;render();schedAI();checkStuck();},2200);
}
function checkStuck(){
  clearTimeout(stuckT);
  if(!G.running||G.over)return;
  if(movesFor(0).length||movesFor(1).length||canFill(0)||canFill(1))return;
  msg='Plus personne ne peut jouer : on retourne une carte de chaque pioche…';render();
  stuckT=setTimeout(()=>{msg='';flipStocks();render();checkStuck();},1400);
}
function schedAI(){
  clearTimeout(aiT);
  if(!G.running||G.over)return;
  const [a,b]=SPEEDS[$('c-speed').value];
  aiT=setTimeout(()=>{
    if(!G.running||G.over)return;
    const m=movesFor(1);
    if(m.length){const x=m[Math.random()*m.length|0];playCard(1,x.i,x.k);}
    else if(canFill(1)){const to=G.cols[1].findIndex(c=>!c.length),from=G.cols[1].findIndex(c=>c.length>1);fillEmpty(1,from,to);}
    schedAI();
  },a+Math.random()*(b-a));
}
function render(){
  const total=p=>G.stock[p].length+G.cols[p].flat().length;
  $('c-n0').textContent=total(0);$('c-n1').textContent=total(1);
  for(const p of [0,1]){
    $('c-t'+p).innerHTML=G.cols[p].map((col,i)=>{
      const t=col[col.length-1];
      const under=col.length>1?`<span class="c-under">${col.length-1}</span>`:'';
      if(!t)return `<div class="c-slot${p===0&&sel!==null?' target':''}" data-i="${i}" data-empty="1"></div>`;
      const playable=p===0&&G.running&&!G.over;
      return `<div class="c-slot" data-i="${i}">${cardH(t,(p===0&&sel===i?'sel ':'')+(playable?'ok':''),`data-i="${i}"`)}${under}</div>`;
    }).join('');
    $('c-s'+p).innerHTML=`<div class="c-back">${G.stock[p].length}</div><span>pioche</span>`;
  }
  for(const k of [0,1]){const pl=G.piles[k],t=pl[pl.length-1];$('c-p'+k).innerHTML=(t?cardH(t):'<div class="c-slot"></div>')+`<span>${pl.length} carte${pl.length>1?'s':''}</span>`;$('c-p'+k).classList.toggle('target',sel!==null&&t&&fits(G.cols[0][sel].at(-1),t));}
  $('c-msg').textContent=msg;
}
$('c-t0').addEventListener('click',e=>{
  if(!G||!G.running||G.over)return;
  const slot=e.target.closest('.c-slot');if(!slot)return;
  const i=+slot.dataset.i;
  if(slot.dataset.empty){if(sel!==null)fillEmpty(0,sel,i);return;}
  const c=G.cols[0][i].at(-1);if(!c)return;
  const ks=[0,1].filter(k=>G.piles[k].length&&fits(c,G.piles[k].at(-1)));
  if(ks.length===1){playCard(0,i,ks[0]);return;}
  sel=sel===i?null:i;render();
});
for(const k of [0,1])$('c-p'+k).addEventListener('click',()=>{if(sel!==null&&G.running)playCard(0,sel,k);});
function newGame(){
  clearTimeout(aiT);clearTimeout(stuckT);
  const d=[];for(let s=0;s<4;s++)for(let v=0;v<13;v++)d.push({v,s});shuffle(d);
  G={running:true,over:false};msg='';sel=null;
  dealRound([d.slice(0,26),d.slice(26)]);
  render();schedAI();checkStuck();
}
$('c-new').addEventListener('click',newGame);
let started=false;window.__crapette=()=>G;
window.addEventListener('view',e=>{
  if(e.detail==='crapette'){if(!started){started=true;newGame();}else if(G&&!G.over){G.running=true;schedAI();}}
  else if(G){clearTimeout(aiT);}
});
}
