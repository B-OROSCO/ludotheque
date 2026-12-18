{
/* ================= Moteur de belote ================= */
const SUITS=['♠','♥','♦','♣'],SNAME=['pique','cœur','carreau','trèfle'];
const SA=4,TA=5,TSYM=[...SUITS,'SA','TA'],TNAME=[...SNAME,'sans atout','tout atout'];
const RANKS=['7','8','9','10','V','D','R','A'];
const ORD_N=['7','8','9','V','D','R','10','A'],ORD_T=['7','8','D','R','10','A','9','V'];
const PTS_N={'7':0,'8':0,'9':0,'V':2,'D':3,'R':4,'10':10,'A':11},PTS_T={'7':0,'8':0,'9':14,'V':20,'D':3,'R':4,'10':10,'A':11};
const PTS_SA={'7':0,'8':0,'9':0,'V':2,'D':3,'R':4,'10':10,'A':19},PTS_TA={'7':0,'8':0,'9':9,'V':14,'D':1,'R':3,'10':5,'A':6};
const VARIANTES={
  classique:{nom:'Belote classique',n:4,goal:501},
  annonces:{nom:'Belote avec annonces',n:4,goal:501},
  contree:{nom:'Belote contrée',n:4,goal:1000},
  trois:{nom:'Belote à 3',n:3,goal:1000}
};
/* R : réglages de la partie en cours (variante, nombre de joueurs, sous-coupe libre) */
let R={v:'classique',n:4,libre:false};
const isTr=(c,t)=>t===TA||c.s===t;
const pts=(c,t)=>t===SA?PTS_SA[c.r]:t===TA?PTS_TA[c.r]:c.s===t?PTS_T[c.r]:PTS_N[c.r];
const power=(c,t,led)=>t===TA?(c.s===led?100+ORD_T.indexOf(c.r):-1):c.s===t?100+ORD_T.indexOf(c.r):c.s===led?ORD_N.indexOf(c.r):-1;
const same=(a,b)=>a.s===b.s&&a.r===b.r;
const team=p=>R.n===4?p%2:p;
const SIDES=()=>R.n===4?['Nous','Eux']:['Vous','Est','Ouest'];
const SEATS=()=>R.n===4?['Vous','Est','Partenaire','Ouest']:['Vous','Est','Ouest'];
const pos=p=>R.n===4?p:[0,1,3][p];   // place à table (0 sud, 1 est, 2 nord, 3 ouest)

function trickWinner(trick,t){let best=0;const led=trick[0].c.s;for(let i=1;i<trick.length;i++)if(power(trick[i].c,t,led)>power(trick[best].c,t,led))best=i;return trick[best].p;}
function legal(hand,trick,t,me){
  if(!trick.length)return hand.slice();
  const led=trick[0].c.s;
  const follow=hand.filter(c=>c.s===led);
  const top=Math.max(-1,...trick.map(x=>power(x.c,t,led)));
  if(isTr(trick[0].c,t)){ // atout demandé (ou tout atout) : fournir et monter
    if(!follow.length)return hand.slice();
    const up=follow.filter(c=>power(c,t,led)>top);
    return up.length?up:follow;
  }
  if(follow.length)return follow;
  if(t===SA)return hand.slice();
  const w=trickWinner(trick,t);
  if(team(w)===team(me))return hand.slice();
  const trumps=hand.filter(c=>c.s===t);
  if(!trumps.length)return hand.slice();
  const over=trumps.filter(c=>power(c,t,led)>top);
  return over.length?over:(R.libre?hand.slice():trumps);
}
function newDeck(){const d=[];for(let s=0;s<4;s++)for(const r of RANKS)d.push({s,r});for(let i=d.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]];}return d;}

/* ---- annonces (suites et carrés) ---- */
const CARRE={V:200,'9':150,A:100,'10':100,R:100,D:100};
const CNOM={V:'de valets','9':'de 9',A:'d’as','10':'de 10',R:'de rois',D:'de dames'};
function combos(hand){
  const out=[];
  for(const r in CARRE)if(hand.filter(c=>c.r===r).length===4)out.push({k:'carre',r,v:CARRE[r],h:RANKS.indexOf(r),s:-1});
  for(let s=0;s<4;s++){
    const has=RANKS.map(r=>hand.some(c=>c.s===s&&c.r===r));
    let i=0;
    while(i<8){
      if(!has[i]){i++;continue;}
      let j=i;while(j<8&&has[j])j++;
      const len=j-i;
      if(len>=3)out.push({k:'suite',s,len,v:len>=5?100:len===4?50:20,h:j-1});
      i=j;
    }
  }
  return out;
}
const comboName=a=>a.k==='carre'?`carré ${CNOM[a.r]}`:`${a.v===20?'tierce':a.v===50?'cinquante':'cent'} ${RANKS.slice(a.h-a.len+1,a.h+1).join('-')} ${SUITS[a.s]}`;
function announce(G){
  const t=G.trump,first=(M.dealer+1)%R.n;
  G.ann=[];let best=null,bestKey=-1;
  for(let k=0;k<R.n;k++){
    const p=(first+k)%R.n,list=combos(G.hands[p]);
    if(!list.length)continue;
    G.ann.push({p,list});
    for(const a of list){const key=a.v*1000+a.h*10+(a.s===t?5:0);if(key>bestKey){bestKey=key;best=p;}}
  }
  G.annPts=[0,0];G.annWin=best===null?-1:team(best);
  if(G.annWin>=0)for(const x of G.ann)if(team(x.p)===G.annWin)G.annPts[G.annWin]+=x.list.reduce((s,a)=>s+a.v,0);
}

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
/* estimation d'une main de 8 cartes pour la contrée */
function strength(hand,s){
  const has=(su,r)=>hand.some(c=>c.s===su&&c.r===r);
  if(s<4)return handValue(hand,s);
  let v=0;
  for(let su=0;su<4;su++){
    if(s===SA){if(has(su,'A'))v+=22;if(has(su,'10')&&has(su,'A'))v+=10;if(has(su,'R')&&has(su,'10')&&has(su,'A'))v+=4;}
    else{if(has(su,'V'))v+=24;if(has(su,'9'))v+=has(su,'V')?12:5;if(has(su,'A'))v+=3;}
  }
  return v;
}
const toBid=e=>e>=175?250:Math.min(160,Math.floor((e+10)/10)*10);
function botContree(G,p){
  const hand=G.hands[p],C=G.contract;
  if(G.phase==='sur')return strength(hand,C.s)>=Math.min(C.v,160)+30?{a:'sur'}:{a:'pass'};
  if(C&&team(C.p)!==team(p)&&G.mult===1&&C.s<4&&C.v>=90&&handValue(hand,C.s)>=40)return {a:'contre'};
  let best=null;
  for(let s=0;s<6;s++){
    let e=strength(hand,s);
    const partner=C&&team(C.p)===team(p);
    if(partner&&C.s===s)e+=15;
    const v=toBid(e);
    if(v<80)continue;
    const need=!C?80:partner&&C.s!==s?C.v+20:C.v+10;
    if(v>=need&&(!best||v>best.v))best={a:'bid',v,s};
  }
  if(best&&C&&best.v===250&&C.v===250)best=null;
  return best||{a:'pass'};
}
function botPlay(G,p){
  const hand=G.hands[p],t=G.trump,trick=G.trick,L=legal(hand,trick,t,p);
  if(L.length===1)return L[0];
  const low=a=>a.slice().sort((x,y)=>(pts(x,t)-pts(y,t))||(isTr(x,t)-isTr(y,t))||(power(x,t,x.s)-power(y,t,y.s)))[0];
  const played=G.played;
  const isMaster=c=>{ // plus forte carte restante de sa couleur ?
    const ord=isTr(c,t)?ORD_T:ORD_N;
    for(let i=ord.indexOf(c.r)+1;i<ord.length;i++){const r=ord[i];if(!played.some(x=>x.s===c.s&&x.r===r)&&!hand.some(x=>x.s===c.s&&x.r===r))return false;}
    return true;
  };
  if(!trick.length){
    if(t<4){
      const tr=L.filter(c=>c.s===t);
      const trumpsOut=8-played.filter(c=>c.s===t).length-tr.length;
      if(team(G.taker)===team(p)&&tr.length&&trumpsOut>0){const m=tr.find(isMaster);if(m)return m;}
    }
    const masters=L.filter(c=>(t>=4||c.s!==t)&&isMaster(c)).sort((a,b)=>pts(b,t)-pts(a,t));
    if(masters.length)return masters[0];
    const off=L.filter(c=>!isTr(c,t)&&c.r!=='10'&&c.r!=='A');
    return low(off.length?off:L);
  }
  const led=trick[0].c.s,w=trickWinner(trick,t),last=trick.length===R.n-1;
  const wins=L.filter(c=>{const tt=trick.concat([{p,c}]);return trickWinner(tt,t)===p;});
  if(team(w)===team(p)){
    const wc=trick.find(x=>x.p===w).c;
    const safe=last||(t<4&&wc.s===t)||isMaster(wc);
    if(safe){const give=L.filter(c=>!isTr(c,t)||t===TA).sort((a,b)=>pts(b,t)-pts(a,t));if(give.length)return give[0];}
    return low(L);
  }
  if(wins.length){
    const sorted=wins.slice().sort((a,b)=>power(a,t,led)-power(b,t,led));
    if(last)return sorted[0];
    const m=sorted.find(isMaster);
    return m||sorted[0];
  }
  return low(L);
}

/* ================= Interface ================= */
const root=document.getElementById('b-app');
const varHTML=Object.entries({
  classique:'4 joueurs en équipes. Prise à la carte retournée, en deux tours.',
  annonces:'La classique, avec tierces, cinquantes, cents et carrés annoncés au premier pli.',
  contree:'Enchères de 80 à 160 ou capot, à la couleur, sans atout ou tout atout. Contre et surcontre.',
  trois:'Chacun pour soi contre deux joueurs virtuels. 10 cartes chacun, 2 restent cachées.'
}).map(([k,d],i)=>`<label class="b-var"><input type="radio" name="b-var" value="${k}"${i?'':' checked'}><b>${VARIANTES[k].nom}</b><span>${d}</span></label>`).join('');
root.innerHTML=`<div class="b-wrap">
  <div class="b-setup" id="b-setup">
    <div class="big">Choisissez votre partie</div>
    <div class="b-vars">${varHTML}</div>
    <div class="b-opts">
      <label>Objectif <select id="b-goal"><option value="501">501 points</option><option value="1000">1 000 points</option><option value="2000">2 000 points</option></select></label>
      <label class="chk"><input type="checkbox" id="b-libre"> Sous-coupe libre</label>
    </div>
    <div class="b-go"><button class="btn" id="b-start">Commencer la partie</button><button class="btn alt" id="b-cancel" hidden>Reprendre la partie en cours</button></div>
  </div>
  <div class="b-table" id="b-table" hidden>
    <div class="b-seat b-n"><span class="nm" id="b-nm2">Partenaire</span><div class="b-backs" id="b-h2"></div></div>
    <div class="b-seat b-w"><span class="nm" id="b-nm3">Ouest</span><div class="b-backs" id="b-h3"></div></div>
    <div class="b-center" id="b-center"></div>
    <div class="b-seat b-e"><span class="nm" id="b-nm1">Est</span><div class="b-backs" id="b-h1"></div></div>
    <div class="b-seat b-s"><div class="b-hand" id="b-h0"></div><span class="nm" id="b-nm0">Vous</span></div>
  </div>
  <div class="b-side">
    <div class="b-mode" id="b-mode">Aucune partie en cours</div>
    <div class="b-score" id="b-score"></div>
    <div class="b-info" id="b-info" aria-live="polite">Choisissez une variante, puis lancez la partie.</div>
    <div class="b-bid" id="b-bid"></div>
    <div class="b-info b-log"><b>Donnes précédentes</b><table><tbody id="b-log"><tr><td colspan="3">Aucune pour l’instant.</td></tr></tbody></table></div>
    <div class="ctl"><button class="btn alt" id="b-new">Nouvelle partie</button></div>
  </div></div>`;
const $=id=>document.getElementById(id);
const cardHTML=(c,cls='',attr='')=>`<${attr?'button':'div'} class="card${c.s===1||c.s===2?' red':''}${G&&G.trump>=0&&G.trump<4&&G.trump===c.s?' trump':''} ${cls}" ${attr} aria-label="${c.r} de ${SNAME[c.s]}"><span class="r">${c.r}</span><span class="s1">${SUITS[c.s]}</span><span class="s2">${SUITS[c.s]}</span></${attr?'button':'div'}>`;
const tLabel=t=>t>=4?TNAME[t]:`${SNAME[t]} ${SUITS[t]}`;
const tColor=t=>t===1||t===2?'#c8102e':'inherit';
const cLabel=C=>`${C.v===250?'capot':C.v} ${TSYM[C.s]}`;
let G=null,M=null,timer=null,pend=null,msg='';
const later=(f,ms)=>{clearTimeout(timer);pend=f;timer=setTimeout(()=>{pend=null;f();},ms);};

function sortHand(h,t){
  const order=[0,1,3,2];
  return h.slice().sort((a,b)=>{
    const sa=t<4&&a.s===t?-1:order.indexOf(a.s),sb=t<4&&b.s===t?-1:order.indexOf(b.s);
    if(sa!==sb)return sa-sb;
    const o=isTr(a,t)?ORD_T:ORD_N;return o.indexOf(b.r)-o.indexOf(a.r);
  });
}
function deal(){
  const d=newDeck(),hands=Array.from({length:R.n},()=>[]);
  const first=(M.dealer+1)%R.n;
  const packs=R.v==='contree'?[3,3,2]:[3,2];
  for(const n of packs)for(let k=0;k<R.n;k++){const p=(first+k)%R.n;for(let i=0;i<n;i++)hands[p].push(d.pop());}
  G={deck:d,hands,turned:R.v==='contree'?null:d.pop(),phase:'bid',round:1,bidder:first,passes:0,trump:-1,taker:-1,contract:null,mult:1,hist:[],
     trick:[],played:[],won:Array.from({length:R.n},()=>[]),tricks:Array(R.n).fill(0),belote:-1,beloteSaid:0,leader:first,turn:first,ann:null,annPts:null};
  msg='';
  render();
  stepBid();
}
function startPlay(p,s){
  G.taker=p;G.trump=s;G.phase='play';
  const first=(M.dealer+1)%R.n;
  if(G.turned){
    G.hands[p].push(G.turned);
    const more=R.n===4?[2,3]:[4,5];
    for(let k=0;k<R.n;k++){const q=(first+k)%R.n;const n=q===p?more[0]:more[1];for(let i=0;i<n;i++)G.hands[q].push(G.deck.pop());}
  }
  if(s<4)for(let q=0;q<R.n;q++)if(G.hands[q].some(c=>c.s===s&&c.r==='R')&&G.hands[q].some(c=>c.s===s&&c.r==='D'))G.belote=q;
  if(R.v==='annonces')announce(G);
  G.turn=first;G.leader=first;
  const S=SEATS();
  msg=G.contract?`${S[p]} ${p===0?'jouez':'joue'} ${cLabel(G.contract)}${G.mult>1?(G.mult===2?', contré':', surcontré'):''}.`:`${S[p]} ${p===0?'prenez':'prend'} à ${tLabel(s)}.`;
  if(G.ann&&G.annWin>=0)msg+=` Annonces : ${SIDES()[G.annWin].toLowerCase()} ${G.annWin===0?'marquons':'marquent'} ${G.annPts[G.annWin]}.`;
  render();
  later(stepPlay,G.ann&&G.annWin>=0?1800:900);
}
/* -- enchères classiques (1 ou 2 tours, carte retournée) -- */
function bid(p,s){
  if(s>=0){startPlay(p,s);return;}
  G.passes++;
  if(G.passes===R.n){
    if(G.round===1){G.round=2;G.passes=0;}
    else{redeal();return;}
  }
  G.bidder=(G.bidder+1)%R.n;
  render();stepBid();
}
function redeal(){msg='Personne ne prend : on redistribue.';G.bidder=-1;render();M.dealer=(M.dealer+1)%R.n;later(deal,1500);}
/* -- enchères de la contrée -- */
function act(p,x){
  const S=SEATS(),C=G.contract;
  const say=t=>{msg=`${S[p]} : ${t}`;G.hist.push(msg);};
  if(G.phase==='sur'){
    if(x.a==='sur'){G.mult=4;say('surcontre !');render();later(()=>startPlay(C.p,C.s),1100);return;}
    say('passe');G.surQ.shift();
    if(!G.surQ.length){render();later(()=>startPlay(C.p,C.s),900);return;}
    G.bidder=G.surQ[0];render();stepBid();return;
  }
  if(x.a==='bid'){G.contract={v:x.v,s:x.s,p};G.passes=0;say(cLabel(G.contract));}
  else if(x.a==='contre'){
    G.mult=2;say('contre !');G.phase='sur';
    G.surQ=[1,2,3].map(k=>(p+k)%R.n).filter(q=>team(q)===team(C.p));
    G.bidder=G.surQ[0];render();stepBid();return;
  }else{
    say('passe');G.passes++;
    if(!C&&G.passes===4){G.hist=[];redeal();return;}
    if(C&&G.passes===3){render();later(()=>startPlay(C.p,C.s),900);return;}
  }
  G.bidder=(G.bidder+1)%R.n;
  render();stepBid();
}
function stepBid(){
  if(G.phase!=='bid'&&G.phase!=='sur')return;
  if(G.bidder===0){render();return;}
  later(()=>{
    if(R.v==='contree'){act(G.bidder,botContree(G,G.bidder));return;}
    const s=botBid(G.hands[G.bidder],G.turned,G.round);if(s<0)msg=`${SEATS()[G.bidder]} passe.`;bid(G.bidder,s);
  },750);
}
function play(p,c){
  const S=SEATS();
  G.hands[p]=G.hands[p].filter(x=>!same(x,c));
  G.trick.push({p,c});G.played.push(c);
  if(p===G.belote&&c.s===G.trump&&(c.r==='R'||c.r==='D')){G.beloteSaid++;msg=`${S[p]} : « ${G.beloteSaid===1?'Belote':'Rebelote'} ! »`;}
  else msg='';
  if(G.trick.length===R.n){
    const w=trickWinner(G.trick,G.trump);
    G.turn=-1;render();
    later(()=>{
      G.won[team(w)].push(...G.trick.map(x=>x.c));G.tricks[team(w)]++;
      G.trick=[];G.leader=w;G.turn=w;
      if(!G.hands[0].length){G.lastWinner=w;endHand();return;}
      msg=`${S[w]} ${w===0?'remportez':'remporte'} le pli.`;
      render();stepPlay();
    },1100);
    return;
  }
  G.turn=(p+1)%R.n;render();stepPlay();
}
function stepPlay(){
  if(G.phase!=='play'||G.turn<0)return;
  if(G.turn===0){render();return;}
  later(()=>play(G.turn,botPlay(G,G.turn)),650);
}
/* -- décompte -- */
function endHand(){
  G.phase='end';
  const t=G.trump,k=R.n===4?2:3,tk=team(G.taker),S=SIDES();
  const cp=[...Array(k)].map((_,i)=>G.won[i].reduce((a,c)=>a+pts(c,t),0));
  cp[team(G.lastWinner)]+=10;
  const bel=Array(k).fill(0);if(G.belote>=0)bel[team(G.belote)]=20;
  const ntr=R.n===4?8:10,capot=G.tricks.findIndex(x=>x===ntr);
  const res=Array(k).fill(0);let label,litige=false;
  if(R.v==='trois'){
    if(capot===tk){res[tk]=250+bel[tk];for(let i=0;i<k;i++)if(i!==tk)res[i]=bel[i];label=`${S[tk]} : capot !`;}
    else if(cp[tk]+bel[tk]>=82){for(let i=0;i<k;i++)res[i]=cp[i]+bel[i];label='Contrat rempli';}
    else{
      const opp=[0,1,2].filter(i=>i!==tk),half=cp[tk]/2;
      res[tk]=bel[tk];res[opp[0]]=cp[opp[0]]+bel[opp[0]]+Math.ceil(half);res[opp[1]]=cp[opp[1]]+bel[opp[1]]+Math.floor(half);
      label='Dedans !';
    }
  }else if(R.v==='contree'){
    const C=G.contract,df=1-tk;
    if(capot>=0){cp[capot]=250;cp[1-capot]=0;}
    const made=C.v===250?capot===tk:cp[tk]+bel[tk]>=C.v;
    const win=made?tk:df;
    if(G.mult>1){res[win]=160+C.v*G.mult+bel[win];res[1-win]=bel[1-win];}
    else if(made){res[tk]=C.v+cp[tk]+bel[tk];res[df]=cp[df]+bel[df];}
    else{res[df]=160+C.v+bel[df];res[tk]=bel[tk];}
    label=made?(capot===tk?'Contrat rempli, capot !':'Contrat rempli'):'Chute !';
  }else{
    const df=1-tk,ann=G.annPts||[0,0];
    const tot=[0,1].map(i=>cp[i]+bel[i]+ann[i]);
    if(capot===tk){res[tk]=250+bel[tk]+ann[tk];res[df]=bel[df]+ann[df];label=`${S[tk]} : capot !`;}
    else if(capot===df){res[df]=250+bel[df]+ann[0]+ann[1];res[tk]=bel[tk];label=`${S[tk]} : dedans et capot`;}
    else if(tot[tk]>tot[df]){res[tk]=tot[tk];res[df]=tot[df];label='Contrat rempli';}
    else if(tot[tk]===tot[df]){res[df]=tot[df];res[tk]=bel[tk];litige=true;label='Litige : points en réserve';}
    else{res[df]=162+bel[df]+ann[0]+ann[1];res[tk]=bel[tk];label='Dedans !';}
    if(M.reserve&&!litige){const wt=res[0]>res[1]?0:1;res[wt]+=M.reserve;M.reserve=0;}
    if(litige)M.reserve+=cp[tk]+ann[tk];
  }
  for(let i=0;i<k;i++)M.score[i]+=res[i];
  const what=G.contract?cLabel(G.contract)+(G.mult>1?' ×'+G.mult:''):TSYM[t];
  M.log.unshift({t:`${what} ${SEATS()[G.taker]}`,res,label});
  msg=`${label}. `+S.map((s,i)=>`${i?s.toLowerCase():s} ${res[i]}`).join(', ')+'.';
  const top=Math.max(...M.score);
  if(top>=M.goal){
    M.over=true;
    const lead=M.score.filter(x=>x===top).length>1?-1:M.score.indexOf(top);
    msg+=lead===0?' Partie gagnée, bravo !':lead<0?' Égalité parfaite !':R.n===4?' Partie perdue.':` ${S[lead]} gagne la partie.`;
    if(window.Profil)Profil.fin('belote',lead===0?'g':lead<0?'n':'p',{score:M.score[0],niv:M.goal+' points'});
  }
  render();
}
function render(){
  if(!G)return;
  const t=G.trump,S=SEATS(),SD=SIDES();
  $('b-table').classList.toggle('b-3',R.n===3);
  for(let p=1;p<R.n;p++)$('b-h'+pos(p)).innerHTML='<i></i>'.repeat(G.hands[p].length);
  for(let p=0;p<R.n;p++){
    const n=$('b-nm'+pos(p));
    n.classList.toggle('turn',(G.phase==='play'&&G.turn===p)||((G.phase==='bid'||G.phase==='sur')&&G.bidder===p));
    n.textContent=S[p]+(G.taker===p?' · preneur':'')+(M.dealer===p?' · donne':'');
  }
  const myTurn=G.phase==='play'&&G.turn===0;
  const L=myTurn?legal(G.hands[0],G.trick,t,0):[];
  const hand=sortHand(G.hands[0],t>=0?t:G.turned?G.turned.s:-1);
  $('b-h0').innerHTML=hand.map(c=>{const ok=L.some(x=>same(x,c));return cardHTML(c,myTurn?(ok?'ok':'no'):'',myTurn&&ok?`data-c="${c.s}-${c.r}"`:'');}).join('');
  let center='';
  if(G.phase==='bid'&&G.turned)center=`<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)">${cardHTML(G.turned)}</div>`;
  center+=G.trick.map(x=>cardHTML(x.c,'p'+pos(x.p))).join('');
  if(msg)center+=`<div class="b-msg">${msg}</div>`;
  $('b-center').innerHTML=center;
  $('b-score').style.gridTemplateColumns=`repeat(${SD.length},1fr)`;
  $('b-score').innerHTML=SD.map((s,i)=>`<div><span>${s}</span><b>${M.score[i]}</b></div>`).join('');
  let info='';
  const C=G.contract;
  if(G.phase==='bid'&&G.turned)info=`<div class="big">${G.round===1?'Premier':'Second'} tour d’enchères</div>Carte retournée : ${G.turned.r} de ${SNAME[G.turned.s]} ${SUITS[G.turned.s]}.<br>${G.bidder===0?(G.round===1?'Prenez-vous à '+SNAME[G.turned.s]+' ?':'Choisissez une autre couleur ou passez.'):G.bidder>=0?S[G.bidder]+' réfléchit…':''}`;
  else if(G.phase==='bid'||G.phase==='sur'){
    info=`<div class="big">Enchères</div>Contrat : ${C?`<b>${cLabel(C)}</b> par ${S[C.p]}${G.mult===2?' (contré)':''}`:'aucun pour l’instant'}.<br>`;
    if(G.bidder===0)info+=G.phase==='sur'?'Vous êtes contrés : surcontrez ou passez.':C&&C.v===250?'Le capot est la plus haute enchère.':'Choisissez un montant puis une couleur, ou passez.';
    else if(G.bidder>=0)info+=S[G.bidder]+' réfléchit…';
    if(G.hist.length)info+=`<ul class="b-hist">${G.hist.slice(-6).map(h=>`<li>${h}</li>`).join('')}</ul>`;
  }
  else if(G.phase==='play'){
    info=`<div class="big">${t>=4?'':'Atout '}<span class="b-suit" style="color:${tColor(t)}">${t<4?SUITS[t]:''}</span> ${TNAME[t]}</div>`;
    info+=C?`Contrat : ${cLabel(C)} par ${S[C.p]}${G.mult===2?', contré':G.mult===4?', surcontré':''}.<br>`:`Preneur : ${S[G.taker]}${R.n===4?` (${team(G.taker)===0?'nous':'eux'})`:''}.<br>`;
    info+=`Plis : ${SD.map((s,i)=>`${s.toLowerCase()} ${G.tricks[i]}`).join(', ')}.`;
    if(G.ann){
      info+=G.ann.length?`<br>Annonces : ${G.ann.map(x=>`${S[x.p]} ${x.list.map(a=>`${comboName(a)} (${a.v})`).join(', ')}`).join(' ; ')}.`+(G.annWin>=0?` ${SD[G.annWin]} ${G.annWin===0?'marquons':'marquent'} ${G.annPts[G.annWin]}.`:''):'<br>Aucune annonce.';
    }
    if(G.turn===0)info+='<br>À vous de jouer : les cartes jouables sont levées.';
    if(G.belote===0)info+='<br>Vous avez la belote : elle sera annoncée en jouant le roi ou la dame d’atout.';
  }
  else info=`<div class="big">Donne terminée</div>${msg}`;
  $('b-info').innerHTML=info;
  let bidH='';
  if(G.phase==='bid'&&G.bidder===0&&G.turned){
    if(G.round===1)bidH=`<button class="btn" data-b="${G.turned.s}">Prendre ${SUITS[G.turned.s]}</button>`;
    else bidH=[0,1,2,3].filter(s=>s!==G.turned.s).map(s=>`<button class="btn" data-b="${s}">${SNAME[s]} ${SUITS[s]}</button>`).join('');
    bidH+=`<button class="btn alt" data-b="-1">Passer</button>`;
  }else if(G.phase==='bid'&&G.bidder===0){
    const vals=[80,90,100,110,120,130,140,150,160,250].filter(v=>!C||v>C.v);
    if(vals.length){
      bidH=`<select id="b-cv" aria-label="Montant du contrat">${vals.map(v=>`<option value="${v}">${v===250?'Capot':v}</option>`).join('')}</select>`;
      bidH+=[0,1,2,3,4,5].map(s=>`<button class="btn" data-cs="${s}" aria-label="${TNAME[s]}">${TSYM[s]}</button>`).join('');
    }
    bidH+=`<button class="btn alt" data-a="pass">Passer</button>`;
    if(C&&team(C.p)!==0&&G.mult===1)bidH+=`<button class="btn alt" data-a="contre">Contrer</button>`;
  }else if(G.phase==='sur'&&G.bidder===0){
    bidH=`<button class="btn" data-a="sur">Surcontrer</button><button class="btn alt" data-a="pass">Passer</button>`;
  }else if(G.phase==='end'&&!M.over)bidH=`<button class="btn" id="b-next">Donne suivante</button>`;
  else if(G.phase==='end'&&M.over)bidH=`<button class="btn" id="b-again">Rejouer une partie</button>`;
  $('b-bid').innerHTML=bidH;
  $('b-log').innerHTML=M.log.length?M.log.map(l=>`<tr><td>${l.t}</td><td>${l.label}</td><td class="n">${l.res.join(' / ')}</td></tr>`).join(''):'<tr><td colspan="3">Aucune pour l’instant.</td></tr>';
}
$('b-h0').addEventListener('click',e=>{
  const b=e.target.closest('[data-c]');if(!b||!G||G.turn!==0||G.phase!=='play')return;
  const [s,r]=b.dataset.c.split('-');play(0,{s:+s,r});
});
$('b-bid').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='b-next'){M.dealer=(M.dealer+1)%R.n;deal();return;}
  if(b.id==='b-again'){newGame();return;}
  if(!G||G.bidder!==0)return;
  if(G.phase==='bid'&&G.turned){const s=+b.dataset.b;if(s<0)msg='Vous passez.';bid(0,s);return;}
  if(b.dataset.cs!==undefined)act(0,{a:'bid',v:+$('b-cv').value,s:+b.dataset.cs});
  else if(b.dataset.a)act(0,{a:b.dataset.a});
});
/* -- choix de la variante avant la partie -- */
const showSetup=on=>{
  $('b-setup').hidden=!on;$('b-table').hidden=on;
  $('b-cancel').hidden=!(on&&G&&!M.over);
  if(on){clearTimeout(timer);}else if(pend)later(pend,300);
};
const chosen=()=>root.querySelector('input[name="b-var"]:checked').value;
const syncSetup=()=>{const v=chosen();$('b-goal').value=VARIANTES[v].goal;};
root.querySelectorAll('input[name="b-var"]').forEach(i=>i.addEventListener('change',syncSetup));
function newGame(){
  clearTimeout(timer);pend=null;
  const v=chosen();
  R={v,n:VARIANTES[v].n,libre:$('b-libre').checked};
  M={score:Array(R.n===4?2:3).fill(0),dealer:Math.random()*R.n|0,goal:+$('b-goal').value,log:[],reserve:0,over:false};
  $('b-nm2').parentNode.style.visibility=R.n===3?'hidden':'';
  for(const id of ['b-h2','b-h3'])$(id).innerHTML='';
  $('b-mode').textContent=`${VARIANTES[v].nom}${R.libre?', sous-coupe libre':''} · partie en ${M.goal.toLocaleString('fr-FR')}`;
  showSetup(false);
  deal();
}
$('b-start').addEventListener('click',newGame);
$('b-cancel').addEventListener('click',()=>showSetup(false));
$('b-new').addEventListener('click',()=>showSetup(true));
window.__belote={legal,trickWinner,botPlay,botBid,botContree,newDeck,pts,combos,setRules:r=>{R=Object.assign({v:'classique',n:4,libre:false},r);}};
}
