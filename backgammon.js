{
/* Backgammon : contre l'ordinateur ou à deux sur le même écran.
   Position vue par le joueur qui joue : cases 1 à 24, il avance vers 1 et sort par 0 ; 25 = barre.
   Blanc (joueur 0) joue dans ce sens réel ; pour Noir (joueur 1), case réelle = 25 - case. */
const root=document.getElementById('bg-app');
root.innerHTML=`<div class="bg-wrap">
  <div class="bg-board"><svg id="bg-svg" viewBox="0 0 760 560" role="img" aria-label="Plateau de backgammon"></svg></div>
  <div class="bg-side">
    <div class="q-status" id="bg-status" aria-live="polite"></div>
    <div class="ctl"><button class="btn" id="bg-roll">Lancer les dés</button><button class="btn alt" id="bg-undo">Annuler le coup</button></div>
    <div class="bg-score" id="bg-score"></div>
    <p class="q-legend">Touchez une de vos dames, puis la case d'arrivée en surbrillance. Les points des dés s'utilisent un par un ; un double se joue quatre fois.</p>
    <div class="ctl" style="margin-top:10px">
      <select id="bg-mode" aria-label="Adversaire"><option value="ia">Contre l'ordinateur</option><option value="duo">À deux sur cet écran</option></select>
      <select id="bg-lvl" aria-label="Niveau de l'ordinateur"><option value="1">Ordinateur malin</option><option value="0">Ordinateur débutant</option></select>
      <button class="btn alt" id="bg-new">Nouvelle partie</button>
    </div>
  </div>
</div>`;
const $=id=>document.getElementById(id);
const NAME=['Blanc','Noir'];

/* ---------- règles ---------- */
/* position relative : {b:Array(26) (>0 mes dames, <0 adverses, index 1..24), bar:[moi,lui], off:[moi,lui]} */
const clone=p=>({b:p.b.slice(),bar:p.bar.slice(),off:p.off.slice()});
function flip(p){const b=Array(26).fill(0);for(let i=1;i<=24;i++)b[i]=-p.b[25-i];return{b,bar:[p.bar[1],p.bar[0]],off:[p.off[1],p.off[0]]};}
const allHome=p=>{if(p.bar[0])return false;for(let i=7;i<=24;i++)if(p.b[i]>0)return false;return true;};
function legal1(p,d){
  const out=[];
  if(p.bar[0]){const t=25-d;if(p.b[t]>=-1)out.push([25,t]);return out;}
  const home=allHome(p);
  for(let f=1;f<=24;f++){
    if(p.b[f]<=0)continue;
    const t=f-d;
    if(t>=1){if(p.b[t]>=-1)out.push([f,t]);}
    else if(home){
      if(t===0)out.push([f,0]);
      else{let higher=false;for(let k=f+1;k<=6;k++)if(p.b[k]>0){higher=true;break;}if(!higher)out.push([f,0]);}
    }
  }
  return out;
}
function apply(p,[f,t]){
  const q=clone(p);let hit=false;
  if(f===25)q.bar[0]--;else q.b[f]--;
  if(t===0)q.off[0]++;
  else{if(q.b[t]===-1){q.b[t]=0;q.bar[1]++;hit=true;}q.b[t]++;}
  return{q,hit};
}
/* toutes les suites de coups légales (en utilisant le plus de dés possible, le plus fort si un seul) */
function sequences(p,dice){
  const ds=dice[0]===dice[1]?[dice[0],dice[0],dice[0],dice[0]]:[dice[0],dice[1]];
  let res=[],maxUsed=0;
  const rec=(pos,left,seq)=>{
    let any=false;
    const tried=new Set();
    for(let i=0;i<left.length;i++){
      const d=left[i];if(tried.has(d))continue;tried.add(d);
      for(const m of legal1(pos,d)){
        any=true;
        const rest=left.slice(0,i).concat(left.slice(i+1));
        rec(apply(pos,m).q,rest,seq.concat([[m[0],m[1],d]]));
      }
    }
    if(!any){if(seq.length>maxUsed){maxUsed=seq.length;res=[];}if(seq.length===maxUsed)res.push({seq,pos});}
  };
  rec(p,ds,[]);
  if(maxUsed===1&&ds.length===2&&ds[0]!==ds[1]){
    const big=Math.max(...ds);
    if(res.some(r=>r.seq[0][2]===big))res=res.filter(r=>r.seq[0][2]===big);
  }
  return res;
}
const key=p=>p.b.join(',')+'|'+p.bar+'|'+p.off;
const pips=p=>{let s=p.bar[0]*25;for(let i=1;i<=24;i++)if(p.b[i]>0)s+=p.b[i]*i;return s;};

/* ---------- ordinateur ---------- */
/* probabilité (sur 36) qu'une dame isolée soit touchée à une distance donnée, sans tenir compte des blocages */
const SHOT=(()=>{const h=Array(25).fill(0);for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){const s=new Set([a,b,a+b]);if(a===b){s.add(3*a);s.add(4*a);}for(const x of s)if(x<=24)h[x]++;}return h;})();
function evaluate(p,lvl){
  /* p : position après mon coup, vue par moi */
  const myPip=pips(p),opPip=pips(flip(p));
  let v=(opPip-myPip)*1.0+p.off[0]*6-p.off[1]*6;
  const race=!oppBackOrContact(p);
  if(race)return v*1.6+p.off[0]*4;
  let blotRisk=0,made=0,prime=0,run=0,home=0;
  for(let i=1;i<=24;i++){
    const n=p.b[i];
    if(n>=2){made++;run++;prime=Math.max(prime,run);if(i<=6)home+=i===1?0.6:1.4;else if(i<=9)home+=0.7;}
    else run=0;
    if(n===1){
      /* adversaires derrière cette dame : cases 1..i-1 de son point de vue */
      let shots=0;const seen=new Set();
      for(let j=1;j<i;j++)if(p.b[j]<0){const dist=i-j;if(!seen.has(dist)){seen.add(dist);shots+=SHOT[dist];}}
      if(p.bar[1]&&!seen.has(i))shots+=SHOT[i]||0;
      shots=Math.min(shots,36);
      blotRisk+=shots/36*(8+(25-i)*0.45);
    }
  }
  v+=made*2.5+prime*prime*1.2+home*2.2-blotRisk*1.6;
  v+=p.bar[1]*(7+home*1.8);
  /* dames trop empilées */
  for(let i=1;i<=24;i++)if(p.b[i]>3)v-=(p.b[i]-3)*1.5;
  /* laisser les dames arrière trop longtemps */
  for(let i=19;i<=24;i++)if(p.b[i]>0)v-=p.b[i]*(myPip<opPip?1.2:0.4);
  if(!lvl)v+=Math.random()*30;
  return v;
}
function oppBackOrContact(p){
  /* contact : une de mes dames est encore derrière une dame adverse */
  let myBack=p.bar[0]?25:0;for(let i=24;i>=1;i--)if(p.b[i]>0){myBack=Math.max(myBack,i);break;}
  let opFront=p.bar[1]?0:25;for(let i=1;i<=24;i++)if(p.b[i]<0){opFront=i;break;}
  return myBack>opFront;
}
function aiPick(p,dice,lvl){
  const seqs=sequences(p,dice);if(!seqs.length||!seqs[0].seq.length)return[];
  const seen=new Map();
  for(const s of seqs){const k=key(s.pos);if(!seen.has(k))seen.set(k,s);}
  let best=null,bv=-1e9;
  for(const s of seen.values()){const v=evaluate(s.pos,lvl);if(v>bv){bv=v;best=s;}}
  return best.seq;
}

/* ---------- partie ---------- */
let G=null,timer=0,sel=null,match=[0,0];
function start(){
  const b=Array(26).fill(0);
  b[24]=2;b[13]=5;b[8]=3;b[6]=5;
  b[1]=-2;b[12]=-5;b[17]=-3;b[19]=-5;
  return{b,bar:[0,0],off:[0,0]};
}
function newGame(){
  clearTimeout(timer);sel=null;
  const mode=$('bg-mode').value;
  $('bg-lvl').disabled=mode!=='ia';
  G={pos:start(),cur:0,dice:null,used:[],seqs:null,done:[],turnStart:null,over:null,mode,opening:null,ai:mode==='ia'?[false,true]:[false,false]};
  /* lancer d'ouverture : chacun un dé, le plus fort commence avec ces deux dés */
  let a,c;do{a=1+(Math.random()*6|0);c=1+(Math.random()*6|0);}while(a===c);
  G.opening=[a,c];G.cur=a>c?0:1;
  render();
  timer=setTimeout(()=>{beginTurn([a,c]);},900);
}
/* position relative au joueur courant */
const rel=()=>G.cur===0?G.pos:flip(G.pos);
const setRel=p=>{G.pos=G.cur===0?p:flip(p);};
const real=(pt,pl)=>pt===0||pt===25?pt:pl===0?pt:25-pt;
function beginTurn(dice){
  G.opening=null;
  G.dice=dice;G.used=[];G.done=[];G.turnStart=clone(G.pos);
  G.seqs=sequences(rel(),dice);
  sel=null;
  if(!G.seqs.length||!G.seqs[0].seq.length){
    G.msg=`${who()} ne peut pas jouer ${dice[0]} et ${dice[1]}.`;render();
    timer=setTimeout(endTurn,1600);return;
  }
  G.msg=null;render();
  if(G.ai[G.cur])aiTurn();
}
function rollDice(){
  if(G.over||G.dice||G.opening||G.ai[G.cur])return;
  beginTurn([1+(Math.random()*6|0),1+(Math.random()*6|0)]);
}
/* coups encore possibles après ceux déjà joués ce tour */
function nextMoves(){
  const n=G.done.length,out=[];const seen=new Set();
  for(const s of G.seqs){
    if(s.seq.length<=n)continue;
    let ok=true;for(let i=0;i<n;i++){const a=s.seq[i],b=G.done[i];if(a[0]!==b[0]||a[1]!==b[1]||a[2]!==b[2]){ok=false;break;}}
    if(!ok)continue;
    const m=s.seq[n],k=m.join(',');if(!seen.has(k)){seen.add(k);out.push(m);}
  }
  return out;
}
function play(m){
  const {q,hit}=apply(rel(),[m[0],m[1]]);setRel(q);G.done.push(m);G.used.push(m[2]);G.lastHit=hit;
  sel=null;
  if(G.pos.off[G.cur]===15){finish();return;}
  if(!nextMoves().length){render();timer=setTimeout(endTurn,G.ai[G.cur]?700:1100);return;}
  render();
}
function undo(){
  if(G.over||G.ai[G.cur]||!G.done.length)return;
  clearTimeout(timer);G.pos=clone(G.turnStart);G.done=[];G.used=[];sel=null;render();
}
function endTurn(){
  if(G.over)return;
  G.dice=null;G.done=[];G.used=[];G.seqs=null;sel=null;G.msg=null;
  G.cur=1-G.cur;render();
  if(G.ai[G.cur])timer=setTimeout(()=>beginTurn([1+(Math.random()*6|0),1+(Math.random()*6|0)]),700);
}
function aiTurn(){
  const seq=aiPick(rel(),G.dice,+$('bg-lvl').value);
  let i=0;
  const step=()=>{if(G.over||!G.ai[G.cur])return;if(i>=seq.length)return;const m=seq[i++];play(m);if(i<seq.length&&!G.over)timer=setTimeout(step,650);};
  timer=setTimeout(step,800);
}
function finish(){
  const w=G.cur,p=rel(); /* vu par le gagnant */
  let mult=1;
  if(p.off[1]===0){
    mult=2;
    let back=p.bar[1]>0;for(let i=1;i<=6;i++)if(p.b[i]<0)back=true;
    if(back)mult=3;
  }
  match[w]+=mult;
  G.over={w,mult};G.dice=null;render();
  if(window.Profil)Profil.fin('backgammon',G.mode==='ia'?(w===0?'g':'p'):null);
}
const who=(pl=G.cur)=>G.mode==='ia'?(pl===0?'Vous':'L’ordinateur'):NAME[pl];

/* ---------- dessin ---------- */
const W=760,H=560,M=20,BAR=44,TRAY=56,PW=(W-2*M-BAR-TRAY)/12,PH=210,CR=Math.min(PW/2-2,21);
const svgNS='http://www.w3.org/2000/svg';
/* abscisse d'une case réelle (1..24), Blanc a son jan intérieur en bas à droite */
function ptX(n){
  let col;
  if(n<=12)col=12-n;else col=n-13;
  const x0=M+col*PW+(col>=6?BAR:0);
  return x0+PW/2;
}
const top=n=>n>12;
function render(){
  const s=$('bg-svg');
  const pos=G.pos,cur=G.cur;
  const moves=G.dice&&!G.over&&!G.ai[cur]?nextMoves():[];
  const srcs=new Set(moves.map(m=>real(m[0],cur)));
  const dsts=sel!=null?moves.filter(m=>real(m[0],cur)===sel).map(m=>({to:real(m[1],cur),m})):[];
  const dstSet=new Map(dsts.map(d=>[d.to,d.m]));
  let h=`<defs><radialGradient id="bg-w" cx="40%" cy="35%"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#e5dcc8"/></radialGradient><radialGradient id="bg-k" cx="40%" cy="35%"><stop offset="0" stop-color="#6b4a3a"/><stop offset="1" stop-color="#2a1a12"/></radialGradient></defs>`;
  h+=`<rect width="${W}" height="${H}" rx="18" fill="#5b3a24"/>`;
  h+=`<rect x="${M}" y="${M}" width="${6*PW}" height="${H-2*M}" fill="#1f6b4f"/><rect x="${M+6*PW+BAR}" y="${M}" width="${6*PW}" height="${H-2*M}" fill="#1f6b4f"/>`;
  h+=`<rect x="${M+6*PW}" y="${M}" width="${BAR}" height="${H-2*M}" fill="#4a2e1c"/>`;
  const tx=W-M-TRAY+8;
  h+=`<rect x="${tx}" y="${M}" width="${TRAY-8}" height="${H-2*M}" rx="6" fill="#3d2616"/>`;
  for(let n=1;n<=24;n++){
    const x=ptX(n),t=top(n),y0=t?M:H-M,y1=t?M+PH:H-M-PH;
    const col=(n%2)?'#e9c46a':'#b5452f';
    const hl=dstSet.has(n)?' class="bg-hl"':'';
    h+=`<polygon points="${x-PW/2+1},${y0} ${x+PW/2-1},${y0} ${x},${y1}" fill="${col}"${hl}/>`;
    h+=`<text x="${x}" y="${t?M-5:H-M+14}" class="bg-num" text-anchor="middle">${cur===1&&G.mode==='duo'?25-n:n}</text>`;
  }
  /* dames */
  const chk=(x,y,pl,label,cls)=>`<circle cx="${x}" cy="${y}" r="${CR}" fill="url(#bg-${pl?'k':'w'})" stroke="${pl?'#140b06':'#9c8f74'}" stroke-width="1.5"${cls?` class="${cls}"`:''}/>`+(label?`<text x="${x}" y="${y+5}" text-anchor="middle" class="bg-cnt" fill="${pl?'#fff':'#3a3226'}">${label}</text>`:'');
  for(let n=1;n<=24;n++){
    const v=pos.b[n];if(!v)continue;
    const pl=v>0?0:1,c=Math.abs(v),x=ptX(n),t=top(n);
    const shown=Math.min(c,5),step=Math.min(2*CR,(PH-CR)/Math.max(shown-1,1));
    for(let i=0;i<shown;i++){
      const y=t?M+CR+i*step:H-M-CR-i*step;
      const last=i===shown-1;
      const cls=last&&srcs.has(n)?(sel===n?'bg-sel':'bg-can'):'';
      h+=chk(x,y,pl,last&&c>5?c:'',cls);
    }
  }
  /* barre : Blanc en bas, Noir en haut (au milieu) */
  const bx=M+6*PW+BAR/2;
  for(let pl=0;pl<2;pl++){
    const c=pos.bar[pl];if(!c)continue;
    for(let i=0;i<Math.min(c,4);i++){
      const y=pl===0?H/2+CR+8+i*2*CR*0.9:H/2-CR-8-i*2*CR*0.9;
      const last=i===Math.min(c,4)-1;
      const cls=last&&srcs.has(25)&&pl===cur?(sel===25?'bg-sel':'bg-can'):'';
      h+=`<g transform="translate(${bx} ${y}) scale(${(BAR/2-2)/CR}) translate(${-bx} ${-y})">${chk(bx,y,pl,last&&c>1?c:'',cls)}</g>`;
    }
  }
  /* sorties : Blanc en bas, Noir en haut */
  for(let pl=0;pl<2;pl++){
    const c=pos.off[pl];
    for(let i=0;i<c;i++){
      const y=pl===0?H-M-8-i*12:M+4+i*12;
      h+=`<rect x="${tx+5}" y="${y}" width="${TRAY-18}" height="9" rx="3" fill="${pl?'#3b2518':'#efe6d2'}" stroke="${pl?'#140b06':'#9c8f74'}"/>`;
    }
  }
  const offHl=dstSet.has(0);
  if(offHl){const y0=cur===0?H/2+10:M;h+=`<rect x="${tx}" y="${y0}" width="${TRAY-8}" height="${H/2-M-10}" rx="6" class="bg-hl bg-offz" fill="#ffb400" opacity=".35"/>`;}
  /* dés */
  const dice=G.opening||G.dice;
  if(dice){
    const left=G.opening?null:remaining();
    const cx=cur===0?M+9*PW+BAR:M+3*PW;
    const draw=(v,x,y,used,col)=>{
      const P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[v];
      let d=`<g opacity="${used?.35:1}"><rect x="${x-20}" y="${y-20}" width="40" height="40" rx="8" fill="${col?'#2a1a12':'#fffdf7'}" stroke="#0005"/>`;
      for(const [a,b] of P)d+=`<circle cx="${x+a*10}" cy="${y+b*10}" r="4" fill="${col?'#fff':'#1a1a22'}"/>`;
      return d+'</g>';
    };
    if(G.opening){
      h+=draw(dice[0],M+9*PW+BAR,H/2,false,0)+draw(dice[1],M+3*PW,H/2,false,1);
    }else{
      const list=dice[0]===dice[1]?[dice[0],dice[0],dice[0],dice[0]]:dice;
      const usedFlags=list.map(()=>false);
      for(const u of G.used){const i=list.findIndex((v,k)=>v===u&&!usedFlags[k]);if(i>=0)usedFlags[i]=true;}
      list.forEach((v,i)=>{h+=draw(v,cx+(i-(list.length-1)/2)*48,H/2,usedFlags[i],cur);});
      void left;
    }
  }
  s.innerHTML=h;
  /* zones cliquables par case */
  for(let n=1;n<=24;n++){
    const x=ptX(n),t=top(n);
    const r=document.createElementNS(svgNS,'rect');
    r.setAttribute('x',x-PW/2);r.setAttribute('width',PW);r.setAttribute('y',t?M:H/2);r.setAttribute('height',H/2-M);
    r.setAttribute('fill','transparent');r.dataset.pt=n;s.appendChild(r);
  }
  const rb=document.createElementNS(svgNS,'rect');rb.setAttribute('x',M+6*PW);rb.setAttribute('width',BAR);rb.setAttribute('y',M);rb.setAttribute('height',H-2*M);rb.setAttribute('fill','transparent');rb.dataset.pt=25;s.appendChild(rb);
  const ro=document.createElementNS(svgNS,'rect');ro.setAttribute('x',tx);ro.setAttribute('width',TRAY-8);ro.setAttribute('y',M);ro.setAttribute('height',H-2*M);ro.setAttribute('fill','transparent');ro.dataset.pt=0;s.appendChild(ro);
  /* panneau */
  const human=!G.ai[cur]&&!G.over;
  $('bg-roll').disabled=!human||!!G.dice||!!G.opening;
  $('bg-undo').disabled=!human||!G.done.length;
  let msg;
  if(G.over){
    const kind=G.over.mult===3?' par backgammon (3 points)':G.over.mult===2?' par gammon (2 points)':' (1 point)';
    msg=(G.mode==='ia'?(G.over.w===0?'Vous gagnez':'L’ordinateur gagne'):NAME[G.over.w]+' gagne')+kind+' !';
  }else if(G.opening)msg=`Lancer d'ouverture : ${G.opening[0]} pour ${NAME[0]}, ${G.opening[1]} pour ${NAME[1]}. ${who(G.cur)==='Vous'?'Vous commencez':who(G.cur)+' commence'}.`;
  else if(G.msg)msg=G.msg;
  else if(G.ai[cur])msg='L’ordinateur joue…';
  else if(!G.dice)msg=G.mode==='ia'?'À vous : lancez les dés.':`${NAME[cur]} : lancez les dés.`;
  else msg=(G.mode==='ia'?'À vous':NAME[cur])+` : jouez ${remaining().join(', ')}.`;
  $('bg-status').textContent=msg;
  const p0=pips(G.pos),p1=pips(flip(G.pos));
  $('bg-score').innerHTML=[0,1].map(pl=>`<div class="bg-pl${pl===cur&&!G.over?' on':''}"><span class="bg-dot ${pl?'k':'w'}"></span><b>${G.mode==='ia'?(pl?'Ordinateur (noir)':'Vous (blanc)'):NAME[pl]}</b><span class="bs-sc">${pl?p1:p0} à parcourir · ${G.pos.off[pl]} sortie${G.pos.off[pl]>1?'s':''}<br>${match[pl]} point${match[pl]>1?'s':''} gagné${match[pl]>1?'s':''}</span></div>`).join('');
}
function remaining(){
  if(!G.dice)return[];
  const list=G.dice[0]===G.dice[1]?[G.dice[0],G.dice[0],G.dice[0],G.dice[0]]:G.dice.slice();
  for(const u of G.used){const i=list.indexOf(u);if(i>=0)list.splice(i,1);}
  return list;
}
$('bg-svg').addEventListener('click',e=>{
  const t=e.target.closest('[data-pt]');if(!t||!G||G.over||G.ai[G.cur]||!G.dice)return;
  const n=+t.dataset.pt,cur=G.cur,moves=nextMoves();
  if(sel!=null){
    const cand=moves.filter(m=>real(m[0],cur)===sel&&real(m[1],cur)===n);
    if(cand.length){
      /* si deux dés mènent au même endroit (sortie), on prend le plus petit qui convient */
      cand.sort((a,b)=>a[2]-b[2]);play(cand[0]);return;
    }
  }
  const from=moves.filter(m=>real(m[0],cur)===n);
  if(from.length){
    /* une seule destination possible : on joue tout de suite au second toucher */
    sel=sel===n?null:n;render();return;
  }
  sel=null;render();
});
$('bg-svg').addEventListener('dblclick',e=>{
  /* double-clic : joue le plus grand dé disponible depuis cette case */
  const t=e.target.closest('[data-pt]');if(!t||!G||G.over||G.ai[G.cur]||!G.dice)return;
  const n=+t.dataset.pt,moves=nextMoves().filter(m=>real(m[0],G.cur)===n).sort((a,b)=>b[2]-a[2]);
  if(moves.length){play(moves[0]);}
});
$('bg-roll').onclick=rollDice;
$('bg-undo').onclick=undo;
$('bg-new').onclick=newGame;
$('bg-mode').onchange=()=>{match=[0,0];newGame();};
$('bg-lvl').onchange=()=>{match=[0,0];newGame();};
document.addEventListener('keydown',e=>{
  if(!G||location.hash.slice(1).split('/')[0]!=='backgammon'||e.target.closest('input,select,textarea,button'))return;
  if(e.key===' '||e.key==='Enter'){rollDice();e.preventDefault();}
  else if(e.key==='Backspace'||e.key==='z'){undo();}
});
let started=false;
window.addEventListener('view',e=>{if(e.detail==='backgammon'&&!started){started=true;newGame();}});
if(location.hash.slice(1).split('/')[0]==='backgammon'&&!started){started=true;newGame();}
}
