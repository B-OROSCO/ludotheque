{
/* 8 américain : vous contre 1 à 3 joueurs virtuels. 52 cartes + 2 jokers. */
const RK=['A','2','3','4','5','6','7','8','9','10','V','D','R'],SU=['♠','♥','♦','♣'],SN=['pique','cœur','carreau','trèfle'];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const isJ=c=>c.j,val=c=>c.j?'J':RK[c.v];
const penalty=c=>c.j?50:c.v===7?50:c.v>=10?10:c.v===0?1:c.v+1;
const root=document.getElementById('h-app');
root.innerHTML=`<div class="b-wrap">
  <div class="h-table">
    <div class="h-opps" id="h-opps"></div>
    <div class="h-mid"><div class="h-draw" id="h-draw"></div><div id="h-disc"></div><div class="h-suit" id="h-suit"></div></div>
    <div class="b-msg-line" id="h-msg" aria-live="polite"></div>
    <div class="b-hand" id="h-hand"></div>
    <div class="h-actions" id="h-act"></div>
  </div>
  <div class="b-side">
    <div class="b-info"><b>Pénalités</b><table><tbody id="h-score"></tbody></table><span style="font-size:14px;color:var(--mut)">La partie s'arrête quand un joueur atteint 200 points de pénalité ; le plus petit total gagne.</span></div>
    <div class="ctl"><select id="h-n" aria-label="Nombre d'adversaires"><option value="1">1 adversaire</option><option value="2">2 adversaires</option><option value="3" selected>3 adversaires</option></select><button class="btn" id="h-new">Nouvelle partie</button></div>
  </div></div>`;
const $=id=>document.getElementById(id);
const NAMES=['Vous','Léa','Malik','Jeanne'];
let G=null,T=null,M=null;
const cardH=(c,cls='',attr='')=>c.j?`<div class="card joker ${cls}" ${attr} aria-label="Joker"><span class="r">★</span><span class="s2" style="font-size:22px">Joker</span></div>`:`<div class="card${c.s===1||c.s===2?' red':''} ${cls}" ${attr} aria-label="${RK[c.v]} de ${SN[c.s]}"><span class="r">${RK[c.v]}</span><span class="s1">${SU[c.s]}</span><span class="s2">${SU[c.s]}</span></div>`;
function newMatch(){M={n:+$('h-n').value+1,scores:null};M.scores=Array(M.n).fill(0);M.dealer=0;deal();}
function deal(){
  clearTimeout(T);
  const d=[];for(let s=0;s<4;s++)for(let v=0;v<13;v++)d.push({s,v});d.push({j:1,id:1},{j:1,id:2});shuffle(d);
  const hands=Array.from({length:M.n},()=>d.splice(0,8));
  let top;do{top=d.pop();if(top.j||[0,1,7,9,10].includes(top.v)){d.unshift(top);top=null;}}while(!top);
  G={hands,draw:d,disc:[top],suit:top.s,dir:1,turn:(M.dealer+1)%M.n,pend:0,choosing:null,drawn:null,over:false,again:false};
  G.msg=`${NAMES[G.turn]} ${G.turn===0?'commencez':'commence'}.`;
  render();next();
}
const top=()=>G.disc[G.disc.length-1];
function playable(c){
  const t=top();
  if(G.pend>0)return isJ(c)||c.v===1;
  if(isJ(c)||c.v===7)return true;
  return c.s===G.suit||(!t.j&&c.v===t.v);
}
function drawOne(p){
  if(!G.draw.length){const t=G.disc.pop();G.draw=shuffle(G.disc);G.disc=[t];}
  const c=G.draw.pop();if(c)G.hands[p].push(c);return c;
}
const nxt=(p,k=1)=>((p+G.dir*k)%M.n+M.n)%M.n;
function play(p,c,suit){
  G.hands[p]=G.hands[p].filter(x=>x!==c);G.disc.push(c);G.drawn=null;
  let skip=1,say='';
  if(c.j){G.pend+=4;G.suit=suit;say=`Joker ! ${NAMES[nxt(p)]} devra piocher ${G.pend}, couleur ${SN[suit]} ${SU[suit]}.`;}
  else{
    G.suit=c.s;
    if(c.v===7){G.suit=suit;say=`8 : la couleur devient ${SN[suit]} ${SU[suit]}.`;}
    else if(c.v===1){G.pend+=2;say=`2 : ${NAMES[nxt(p)]} devra piocher ${G.pend}.`;}
    else if(c.v===10){skip=2;say=`Valet : ${NAMES[nxt(p)]} passe son tour.`;}
    else if(c.v===0){if(M.n===2)skip=0;else G.dir=-G.dir;say=M.n===2?'As : changement de sens, '+NAMES[p]+' rejoue.':'As : changement de sens.';}
    else if(c.v===9){skip=0;say=`10 : ${NAMES[p]} ${p===0?'rejouez':'rejoue'}.`;}
  }
  G.msg=say||`${NAMES[p]} ${p===0?'jouez':'joue'} ${c.j?'le joker':RK[c.v]+' '+SU[c.s]}.`;
  if(G.hands[p].length===1)G.msg+=` ${NAMES[p]} : « Carte ! »`;
  if(!G.hands[p].length){endRound(p);return;}
  G.turn=skip===0?p:nxt(p,skip);
  render();next();
}
function endRound(w){
  G.over=true;
  const pts=G.hands.map(h=>h.reduce((a,c)=>a+penalty(c),0));
  pts.forEach((x,i)=>M.scores[i]+=x);
  const lost=M.scores.some(x=>x>=200);
  G.msg=`${NAMES[w]} ${w===0?'avez':'a'} posé toutes ${w===0?'vos':'ses'} cartes ! `+pts.map((x,i)=>i===w?'':`${NAMES[i]} +${x}`).filter(Boolean).join(', ')+'.';
  if(lost){const best=Math.min(...M.scores),win=M.scores.indexOf(best);G.msg+=` Fin de la partie : ${NAMES[win]} ${win===0?'gagnez':'gagne'} avec ${best} points.`;M.done=true;if(window.Profil)Profil.fin('huit',best===M.scores[0]?(M.scores.filter(x=>x===best).length>1?'n':'g'):'p',{score:M.scores[0],mieux:'bas',u:'pts de pénalité',niv:M.n+' joueurs'});}
  render();
}
function next(){
  if(G.over)return;
  const p=G.turn;
  if(p===0){
    if(G.pend>0&&!G.hands[0].some(playable)){G.msg+=` Vous ne pouvez pas contrer : vous piochez ${G.pend} cartes.`;for(let i=0;i<G.pend;i++)drawOne(0);G.pend=0;G.turn=nxt(0);render();next();return;}
    render();return;
  }
  T=setTimeout(()=>bot(p),850);
}
function bestSuit(h){const n=[0,0,0,0];for(const c of h)if(!c.j&&c.v!==7)n[c.s]++;return n.indexOf(Math.max(...n));}
function bot(p){
  const h=G.hands[p];
  let opts=h.filter(playable);
  if(!opts.length){
    if(G.pend>0){G.msg=`${NAMES[p]} pioche ${G.pend} cartes.`;for(let i=0;i<G.pend;i++)drawOne(p);G.pend=0;G.turn=nxt(p);render();next();return;}
    const c=drawOne(p);
    if(c&&playable(c)){play(p,c,bestSuit(h));return;}
    G.msg=`${NAMES[p]} pioche et passe.`;G.turn=nxt(p);render();next();return;
  }
  const danger=G.hands[nxt(p)].length<=2;
  const score=c=>c.j?(danger?50:1):c.v===7?(G.hands[p].length<=2?40:2):c.v===1?(danger?45:20):c.v===10?(danger?42:18):c.v===9?25:c.v===0?15:30+penalty(c)/2;
  opts.sort((a,b)=>score(b)-score(a));
  play(p,opts[0],bestSuit(h.filter(x=>x!==opts[0])));
}
function render(){
  if(!G)return;
  const n=M.n;
  $('h-opps').innerHTML=[...Array(n-1)].map((_,k)=>{const p=k+1;return `<div class="h-opp${G.turn===p&&!G.over?' turn':''}"><span class="nm">${NAMES[p]}</span><div class="b-backs">${'<i></i>'.repeat(Math.min(G.hands[p].length,14))}</div><span>${G.hands[p].length} carte${G.hands[p].length>1?'s':''}</span></div>`;}).join('');
  $('h-draw').innerHTML=`<div class="c-back">${G.draw.length}</div><span>pioche</span>`;
  $('h-disc').innerHTML=cardH(top());
  const st=G.suit;$('h-suit').innerHTML=`<span>Couleur demandée</span><b style="color:${st===1||st===2?'#ff6b6b':'#fff'}">${SU[st]}</b>${G.pend?`<span>À piocher : ${G.pend}</span>`:''}<span>Sens : ${G.dir===1?'↻':'↺'}</span>`;
  const mine=G.turn===0&&!G.over&&!G.choosing;
  const hand=G.hands[0].slice().sort((a,b)=>(a.j?9:a.s)-(b.j?9:b.s)||(a.v||0)-(b.v||0));
  $('h-hand').innerHTML=hand.map(c=>{const i=G.hands[0].indexOf(c);const ok=mine&&playable(c)&&(!G.drawn||c===G.drawn);return cardH(c,mine?(ok?'ok':'no'):'',ok?`data-i="${i}" role="button" tabindex="0"`:'');}).join('');
  let act='';
  if(G.choosing)act='<b>Choisissez la couleur :</b> '+[0,1,2,3].map(s=>`<button class="btn" data-s="${s}">${SU[s]} ${SN[s]}</button>`).join('');
  else if(mine&&!G.drawn)act=`<button class="btn alt" id="h-pick">${G.pend?'Piocher '+G.pend+' cartes':'Piocher une carte'}</button>`;
  else if(mine&&G.drawn)act=`<button class="btn alt" id="h-pass">Garder la carte et passer</button>`;
  else if(G.over)act=M.done?`<button class="btn" id="h-again">Nouvelle partie</button>`:`<button class="btn" id="h-next">Manche suivante</button>`;
  $('h-act').innerHTML=act;
  $('h-msg').textContent=G.msg+(mine&&!G.choosing?' À vous de jouer.':'');
  $('h-score').innerHTML=M.scores.map((s,i)=>`<tr><td>${NAMES[i]}</td><td class="n">${s}</td></tr>`).join('');
}
$('h-hand').addEventListener('click',e=>{
  const b=e.target.closest('[data-i]');if(!b||G.turn!==0||G.over||G.choosing)return;
  const c=G.hands[0][+b.dataset.i];if(!playable(c))return;
  if(c.j||c.v===7){G.choosing=c;render();return;}
  play(0,c);
});
$('h-act').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.s!==undefined&&G.choosing){const c=G.choosing;G.choosing=null;play(0,c,+b.dataset.s);return;}
  if(b.id==='h-pick'&&G.pend>0){G.msg=`Vous piochez ${G.pend} cartes.`;for(let i=0;i<G.pend;i++)drawOne(0);G.pend=0;G.turn=nxt(0);render();next();return;}
  if(b.id==='h-pick'){const c=drawOne(0);if(c&&playable(c)){G.drawn=c;G.msg='Vous piochez : vous pouvez jouer cette carte.';render();}else{G.msg='Vous piochez et passez.';G.turn=nxt(0);render();next();}}
  if(b.id==='h-pass'){G.drawn=null;G.msg='Vous gardez la carte.';G.turn=nxt(0);render();next();}
  if(b.id==='h-next'){M.dealer=(M.dealer+1)%M.n;deal();}
  if(b.id==='h-again')newMatch();
});
$('h-new').addEventListener('click',newMatch);
let started=false;
window.addEventListener('view',e=>{if(e.detail==='huit'&&!started){started=true;newMatch();}});
window.__huit=()=>G;
}
