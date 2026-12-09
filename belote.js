{
/* ================= Moteur de belote ================= */
const SUITS=['♠','♥','♦','♣'],SNAME=['pique','cœur','carreau','trèfle'];
const RANKS=['7','8','9','10','V','D','R','A'];
const ORD_N=['7','8','9','V','D','R','10','A'],ORD_T=['7','8','D','R','10','A','9','V'];
const PTS_N={'7':0,'8':0,'9':0,'V':2,'D':3,'R':4,'10':10,'A':11},PTS_T={'7':0,'8':0,'9':14,'V':20,'D':3,'R':4,'10':10,'A':11};
const pts=(c,t)=>c.s===t?PTS_T[c.r]:PTS_N[c.r];
const power=(c,t,led)=>c.s===t?100+ORD_T.indexOf(c.r):c.s===led?ORD_N.indexOf(c.r):-1;
const same=(a,b)=>a.s===b.s&&a.r===b.r;
const team=p=>p%2;
const SEATS=['Vous','Est','Partenaire','Ouest'];

function trickWinner(trick,t){let best=0;const led=trick[0].c.s;for(let i=1;i<trick.length;i++)if(power(trick[i].c,t,led)>power(trick[best].c,t,led))best=i;return trick[best].p;}
function legal(hand,trick,t,me){
  if(!trick.length)return hand.slice();
  const led=trick[0].c.s;
  const follow=hand.filter(c=>c.s===led);
  const topTrump=Math.max(-1,...trick.filter(x=>x.c.s===t).map(x=>power(x.c,t,led)));
  if(led===t){
    if(!follow.length)return hand.slice();
    const up=follow.filter(c=>power(c,t,led)>topTrump);
    return up.length?up:follow;
  }
  if(follow.length)return follow;
  const w=trickWinner(trick,t);
  if(team(w)===team(me))return hand.slice();
  const trumps=hand.filter(c=>c.s===t);
  if(!trumps.length)return hand.slice();
  const over=trumps.filter(c=>power(c,t,led)>topTrump);
  return over.length?over:trumps;
}
function newDeck(){const d=[];for(let s=0;s<4;s++)for(const r of RANKS)d.push({s,r});for(let i=d.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]];}return d;}

/* ---- joueurs virtuels ---- */
function handValue(hand,t){
  let v=0;
  for(const c of hand){
    if(c.s===t){v+=c.r==='V'?30:c.r==='9'?20:c.r==='A'?12:10;}
    else if(c.r==='A')v+=11;
    else if(c.r==='10'&&hand.some(x=>x.s===c.s&&x.r==='A'))v+=6;
  }
  if(hand.filter(c=>c.s===t).length>=4)v+=8;
  return v;
}
function botBid(hand,turned,round){
  if(round===1){const h=hand.concat([turned]);return handValue(h,turned.s)>=50?turned.s:-1;}
  let best=-1,bv=0;
  for(let s=0;s<4;s++){if(s===turned.s)continue;const v=handValue(hand,s);if(v>bv){bv=v;best=s;}}
  return bv>=53?best:-1;
}
function botPlay(G,p){
  const hand=G.hands[p],t=G.trump,trick=G.trick,L=legal(hand,trick,t,p);
  if(L.length===1)return L[0];
  const low=a=>a.slice().sort((x,y)=>(pts(x,t)-pts(y,t))||((x.s===t)-(y.s===t))||(power(x,t,x.s)-power(y,t,y.s)))[0];
  const played=G.played;
  const isMaster=c=>{ // plus forte carte restante de sa couleur ?
    const ord=c.s===t?ORD_T:ORD_N;
    for(let i=ord.indexOf(c.r)+1;i<ord.length;i++){const r=ord[i];if(!played.some(x=>x.s===c.s&&x.r===r)&&!hand.some(x=>x.s===c.s&&x.r===r))return false;}
    return true;
  };
  if(!trick.length){
    const tr=L.filter(c=>c.s===t);
    const trumpsOut=8-played.filter(c=>c.s===t).length-tr.length;
    if(team(G.taker)===team(p)&&tr.length&&trumpsOut>0){const m=tr.find(isMaster);if(m)return m;}
    const masters=L.filter(c=>c.s!==t&&isMaster(c)).sort((a,b)=>pts(b,t)-pts(a,t));
    if(masters.length)return masters[0];
    const off=L.filter(c=>c.s!==t&&c.r!=='10'&&c.r!=='A');
    return low(off.length?off:L);
  }
  const led=trick[0].c.s,w=trickWinner(trick,t);
  const wins=L.filter(c=>{const tt=trick.concat([{p,c}]);return trickWinner(tt,t)===p;});
  if(team(w)===team(p)){
    const wc=trick.find(x=>x.p===w).c;
    const safe=trick.length===3||wc.s===t||isMaster(wc);
    if(safe){const give=L.filter(c=>c.s!==t).sort((a,b)=>pts(b,t)-pts(a,t));if(give.length)return give[0];}
    return low(L);
  }
  if(wins.length){
    const sorted=wins.slice().sort((a,b)=>power(a,t,led)-power(b,t,led));
    if(trick.length===3)return sorted[0];
    const m=sorted.find(isMaster);
    return m||sorted[0];
  }
  return low(L);
}

/* ================= Interface ================= */
const root=document.getElementById('b-app');
root.innerHTML=`<div class="b-wrap">
  <div class="b-table" id="b-table">
    <div class="b-seat b-n"><span class="nm" id="b-nm2">Partenaire</span><div class="b-backs" id="b-h2"></div></div>
    <div class="b-seat b-w"><span class="nm" id="b-nm3">Ouest</span><div class="b-backs" id="b-h3"></div></div>
    <div class="b-center" id="b-center"></div>
    <div class="b-seat b-e"><span class="nm" id="b-nm1">Est</span><div class="b-backs" id="b-h1"></div></div>
    <div class="b-seat b-s"><div class="b-hand" id="b-h0"></div><span class="nm" id="b-nm0">Vous</span></div>
  </div>
  <div class="b-side">
    <div class="b-score"><div><span>Nous</span><b id="b-sc0">0</b></div><div><span>Eux</span><b id="b-sc1">0</b></div></div>
    <div class="b-info" id="b-info" aria-live="polite"></div>
    <div class="b-bid" id="b-bid"></div>
    <div class="b-info b-log"><b>Donnes précédentes</b><table><tbody id="b-log"><tr><td colspan="3">Aucune pour l’instant.</td></tr></tbody></table></div>
    <div class="ctl"><select id="b-goal" aria-label="Objectif"><option value="501">Partie en 501</option><option value="1001">Partie en 1 000</option></select><button class="btn alt" id="b-new">Nouvelle partie</button></div>
  </div></div>`;
const $=id=>document.getElementById(id);
const cardHTML=(c,cls='',attr='')=>`<${attr?'button':'div'} class="card${c.s===1||c.s===2?' red':''}${G&&G.trump===c.s?' trump':''} ${cls}" ${attr} aria-label="${c.r} de ${SNAME[c.s]}"><span class="r">${c.r}</span><span class="s1">${SUITS[c.s]}</span><span class="s2">${SUITS[c.s]}</span></${attr?'button':'div'}>`;
let G=null,M={score:[0,0],dealer:3,goal:501,log:[],reserve:0,over:false},timer=null,msg='';
const later=(f,ms)=>{clearTimeout(timer);timer=setTimeout(f,ms);};

function sortHand(h,t){
  const order=[0,1,3,2];
  return h.slice().sort((a,b)=>{
    const sa=a.s===t?-1:order.indexOf(a.s),sb=b.s===t?-1:order.indexOf(b.s);
    if(sa!==sb)return sa-sb;
    const o=a.s===t?ORD_T:ORD_N;return o.indexOf(b.r)-o.indexOf(a.r);
  });
}
function deal(){
  const d=newDeck(),hands=[[],[],[],[]];
  const first=(M.dealer+1)%4;
  for(const n of [3,2])for(let k=0;k<4;k++){const p=(first+k)%4;for(let i=0;i<n;i++)hands[p].push(d.pop());}
  G={deck:d,hands,turned:d.pop(),phase:'bid',round:1,bidder:first,passes:0,trump:-1,taker:-1,trick:[],played:[],won:[[],[]],tricks:[0,0],belote:-1,beloteSaid:0,leader:first,turn:first,lastTrick:null};
  msg='';
  render();
  stepBid();
}
function takeContract(p,s){
  G.taker=p;G.trump=s;G.phase='play';
  G.hands[p].push(G.turned);
  const first=(M.dealer+1)%4;
  for(let k=0;k<4;k++){const q=(first+k)%4;const n=q===p?2:3;for(let i=0;i<n;i++)G.hands[q].push(G.deck.pop());}
  for(let q=0;q<4;q++)if(G.hands[q].some(c=>c.s===s&&c.r==='R')&&G.hands[q].some(c=>c.s===s&&c.r==='D'))G.belote=q;
  G.turn=first;G.leader=first;
  msg=`${SEATS[p]} ${p===0?'prenez':'prend'} à ${SNAME[s]} ${SUITS[s]}.`;
  render();
  later(stepPlay,900);
}
function bid(p,s){
  if(s>=0){takeContract(p,s);return;}
  G.passes++;
  if(G.passes===4){
    if(G.round===1){G.round=2;G.passes=0;}
    else{msg='Personne ne prend : on redistribue.';render();M.dealer=(M.dealer+1)%4;later(deal,1500);return;}
  }
  G.bidder=(G.bidder+1)%4;
  render();stepBid();
}
function stepBid(){
  if(G.phase!=='bid')return;
  if(G.bidder===0){render();return;}
  later(()=>{const s=botBid(G.hands[G.bidder],G.turned,G.round);if(s<0)msg=`${SEATS[G.bidder]} passe.`;bid(G.bidder,s);},750);
}
function play(p,c){
  G.hands[p]=G.hands[p].filter(x=>!same(x,c));
  G.trick.push({p,c});G.played.push(c);
  if(p===G.belote&&c.s===G.trump&&(c.r==='R'||c.r==='D')){G.beloteSaid++;msg=`${SEATS[p]} : « ${G.beloteSaid===1?'Belote':'Rebelote'} ! »`;}
  else msg='';
  if(G.trick.length===4){
    const w=trickWinner(G.trick,G.trump);
    G.turn=-1;render();
    later(()=>{
      const tm=team(w);G.won[tm].push(...G.trick.map(x=>x.c));G.tricks[tm]++;
      G.lastTrick=G.trick;G.trick=[];G.leader=w;G.turn=w;
      if(!G.hands[0].length){G.lastWinner=w;endHand();return;}
      msg=`${SEATS[w]} ${w===0?'remportez':'remporte'} le pli.`;
      render();stepPlay();
    },1100);
    return;
  }
  G.turn=(p+1)%4;render();stepPlay();
}
function stepPlay(){
  if(G.phase!=='play'||G.turn<0)return;
  if(G.turn===0){render();return;}
  later(()=>play(G.turn,botPlay(G,G.turn)),650);
}
function endHand(){
  G.phase='end';
  const t=G.trump,tk=team(G.taker),df=1-tk;
  const cp=[0,1].map(i=>G.won[i].reduce((a,c)=>a+pts(c,t),0));
  cp[team(G.lastWinner)]+=10;
  const bel=[0,0];if(G.belote>=0)bel[team(G.belote)]=20;
  const res=[0,0];let label;
  const capot=G.tricks[0]===8?0:G.tricks[1]===8?1:-1;
  if(capot>=0){
    if(capot===tk){res[tk]=250+bel[tk];res[df]=bel[df];label=(tk===0?'Nous':'Eux')+' : capot !';}
    else{res[df]=250+bel[df];res[tk]=bel[tk];label=(tk===0?'Nous':'Eux')+' : dedans et capot';}
  }else if(cp[tk]+bel[tk]>cp[df]+bel[df]){res[tk]=cp[tk]+bel[tk];res[df]=cp[df]+bel[df];label='Contrat rempli';}
  else if(cp[tk]+bel[tk]===cp[df]+bel[df]){res[df]=cp[df]+bel[df];res[tk]=0;label='Litige : points en réserve';}
  else{res[df]=162+bel[df];res[tk]=bel[tk];label='Dedans !';}
  if(M.reserve&&label!=='Litige : points en réserve'){const wt=res[0]>res[1]?0:1;res[wt]+=M.reserve;M.reserve=0;}
  if(label==='Litige : points en réserve')M.reserve+=cp[tk];
  M.score[0]+=res[0];M.score[1]+=res[1];
  M.log.unshift({t:`${SUITS[t]} ${SEATS[G.taker]}`,a:res[0],b:res[1],label});
  msg=`${label}. Nous ${res[0]}, eux ${res[1]}.`;
  if(M.score[0]>=M.goal||M.score[1]>=M.goal){
    M.over=true;
    msg+=M.score[0]>M.score[1]?' Partie gagnée, bravo !':M.score[0]<M.score[1]?' Partie perdue.':' Égalité parfaite !';
  }
  render();
}
function render(){
  if(!G)return;
  const t=G.trump;
  for(let p=1;p<4;p++){$('b-h'+p).innerHTML='<i></i>'.repeat(G.hands[p].length);}
  for(let p=0;p<4;p++){const n=$('b-nm'+p);n.classList.toggle('turn',(G.phase==='play'&&G.turn===p)||(G.phase==='bid'&&G.bidder===p));n.textContent=SEATS[p]+(G.taker===p?' · preneur':'')+(M.dealer===p?' · donne':'');}
  const myTurn=G.phase==='play'&&G.turn===0;
  const L=myTurn?legal(G.hands[0],G.trick,t,0):[];
  const hand=sortHand(G.hands[0],t>=0?t:G.turned.s);
  $('b-h0').innerHTML=hand.map(c=>{const ok=L.some(x=>same(x,c));return cardHTML(c,myTurn?(ok?'ok':'no'):'',myTurn&&ok?`data-c="${c.s}-${c.r}"`:'');}).join('');
  let center='';
  if(G.phase==='bid')center=`<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)">${cardHTML(G.turned)}</div>`;
  center+=G.trick.map(x=>cardHTML(x.c,'p'+x.p)).join('');
  if(msg)center+=`<div class="b-msg">${msg}</div>`;
  $('b-center').innerHTML=center;
  $('b-sc0').textContent=M.score[0];$('b-sc1').textContent=M.score[1];
  let info='';
  if(G.phase==='bid')info=`<div class="big">${G.round===1?'Premier':'Second'} tour d’enchères</div>Carte retournée : ${G.turned.r} de ${SNAME[G.turned.s]} ${SUITS[G.turned.s]}.<br>${G.bidder===0?(G.round===1?'Prenez-vous à '+SNAME[G.turned.s]+' ?':'Choisissez une autre couleur ou passez.'):SEATS[G.bidder]+' réfléchit…'}`;
  else if(G.phase==='play')info=`<div class="big">Atout <span class="b-suit" style="color:${t===1||t===2?'#c8102e':'inherit'}">${SUITS[t]}</span> ${SNAME[t]}</div>Preneur : ${SEATS[G.taker]} (${team(G.taker)===0?'nous':'eux'}). Plis : nous ${G.tricks[0]}, eux ${G.tricks[1]}.<br>${G.turn===0?'À vous de jouer : les cartes jouables sont levées.':''}${G.belote===0?'<br>Vous avez la belote : elle sera annoncée en jouant le roi ou la dame d’atout.':''}`;
  else info=`<div class="big">Donne terminée</div>${msg}`;
  $('b-info').innerHTML=info;
  let bidH='';
  if(G.phase==='bid'&&G.bidder===0){
    if(G.round===1)bidH=`<button class="btn" data-b="${G.turned.s}">Prendre ${SUITS[G.turned.s]}</button>`;
    else bidH=[0,1,2,3].filter(s=>s!==G.turned.s).map(s=>`<button class="btn" data-b="${s}">${SNAME[s]} ${SUITS[s]}</button>`).join('');
    bidH+=`<button class="btn alt" data-b="-1">Passer</button>`;
  }else if(G.phase==='end'&&!M.over)bidH=`<button class="btn" id="b-next">Donne suivante</button>`;
  else if(G.phase==='end'&&M.over)bidH=`<button class="btn" id="b-again">Rejouer une partie</button>`;
  $('b-bid').innerHTML=bidH;
  $('b-log').innerHTML=M.log.length?M.log.map(l=>`<tr><td>${l.t}</td><td>${l.label}</td><td class="n">${l.a} / ${l.b}</td></tr>`).join(''):'<tr><td colspan="3">Aucune pour l’instant.</td></tr>';
}
$('b-h0').addEventListener('click',e=>{
  const b=e.target.closest('[data-c]');if(!b||!G||G.turn!==0||G.phase!=='play')return;
  const [s,r]=b.dataset.c.split('-');play(0,{s:+s,r});
});
$('b-bid').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='b-next'){M.dealer=(M.dealer+1)%4;deal();return;}
  if(b.id==='b-again'){newGame();return;}
  if(G&&G.phase==='bid'&&G.bidder===0){const s=+b.dataset.b;if(s<0)msg='Vous passez.';bid(0,s);}
});
function newGame(){clearTimeout(timer);M={score:[0,0],dealer:Math.random()*4|0,goal:+$('b-goal').value,log:[],reserve:0,over:false};deal();}
$('b-new').addEventListener('click',newGame);
$('b-goal').addEventListener('change',()=>{M.goal=+$('b-goal').value;});
let started=false;
window.addEventListener('view',e=>{if(e.detail==='belote'&&!started){started=true;newGame();}});
if(location.hash==='#belote'&&!started){started=true;newGame();}
window.__belote={legal,trickWinner,botPlay,botBid,newDeck,pts};
}
