{
/* Poker : Texas Hold'em (no limit) ou poker fermé à 5 cartes, jetons fictifs.
   Contre 1 à 5 ordinateurs, ou de 2 à 6 joueurs sur le même écran (écran caché avant chaque décision). */
const css=`
#pk-app{--cw:56px}
.pk-top{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:baseline;justify-content:space-between;margin-bottom:8px}
.pk-top .q-status{margin:0;min-height:0;font-size:19px}
.pk-lvl{font-size:14px;color:var(--mut);font-weight:700}
.pk-table{position:relative;width:min(100%,calc((100svh - 330px)*2.1),1100px);aspect-ratio:2.1/1;margin:0 auto;border-radius:999px;background:radial-gradient(ellipse at 50% 45%,#1b8a5f,#0e5e3f 70%);box-shadow:inset 0 0 0 10px #5b3a24,inset 0 0 0 14px #3e2618,0 14px 24px -12px #0009;color:#fff}
.view.jeu #pk-app{--cw:clamp(40px,min(4.6vw,7.4svh),78px)}
.view.jeu .pk-table{width:min(100%,calc((100svh - 150px - var(--cw)*2.1)*2.1))}
.band.play.fs .pk-table{width:min(100%,calc((100svh - 110px - var(--cw)*2.1)*2.1))}
.pk-mid{position:absolute;left:50%;top:47%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:6px}
.pk-board{display:flex;gap:5px;min-height:calc(var(--cw)*1.2)}
.pk-pot{background:#0006;border-radius:999px;padding:2px 14px;font-weight:800;font-size:15px;white-space:nowrap}
.pk-seat{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:3px;min-width:92px;z-index:1}
.pk-seat .pk-nm{background:#000a;border-radius:12px;padding:2px 10px;text-align:center;font-size:13px;line-height:1.25;white-space:nowrap}
.pk-seat .pk-nm b{display:block;font-size:14px}
.pk-seat.turn .pk-nm{background:#ffd23f;color:#1a1a22;box-shadow:0 0 0 3px #fff8}
.pk-seat.fold{opacity:.45}
.pk-seat.out{opacity:.25}
.pk-seat.win .pk-nm{background:#2e7d32;color:#fff}
.pk-sc{display:flex;gap:2px}
.pk-act{font-size:12px;font-weight:800;background:#fff;color:#1a1a22;border-radius:999px;padding:0 8px;white-space:nowrap}
.pk-bet{position:absolute;transform:translate(-50%,-50%);font-size:13px;font-weight:800;background:#ffd23f;color:#1a1a22;border-radius:999px;padding:1px 9px;box-shadow:0 2px 0 #0005;white-space:nowrap}
.pk-d{position:absolute;transform:translate(-50%,-50%);width:22px;height:22px;border-radius:50%;background:#fff;color:#1a1a22;font:800 12px/22px Nunito,sans-serif;text-align:center;box-shadow:0 2px 0 #0005}
#pk-app .card{width:var(--cw);height:calc(var(--cw)*1.42);border-radius:calc(var(--cw)*.12)}
#pk-app .card .r{font-size:calc(var(--cw)*.3);left:calc(var(--cw)*.1);top:calc(var(--cw)*.06)}
#pk-app .card .s1{font-size:calc(var(--cw)*.24);left:calc(var(--cw)*.11);top:calc(var(--cw)*.38)}
#pk-app .card .s2{font-size:calc(var(--cw)*.56);right:calc(var(--cw)*.08);bottom:calc(var(--cw)*.06)}
#pk-app .pk-seat .card,#pk-app .pk-back.sm{--cw:calc(var(--cw-s,30px))}
#pk-app{--cw-s:clamp(22px,calc(var(--cw)*.55),40px)}
.pk-back{width:var(--cw);height:calc(var(--cw)*1.42);border-radius:calc(var(--cw)*.12);background:repeating-linear-gradient(45deg,#9b2226 0 4px,#b23a48 4px 8px);box-shadow:inset 0 0 0 2px #fff,0 2px 4px #0005;flex:none}
.pk-back.sm{width:var(--cw-s);height:calc(var(--cw-s)*1.42)}
.pk-me{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:center;margin-top:10px}
.pk-hand{display:flex;gap:6px;align-items:flex-end}
.pk-hand .card.pick{cursor:pointer}.pk-hand .card.dis{transform:translateY(-12px);box-shadow:0 0 0 3px #ff7a59,0 6px 10px #0006}
.pk-hand .card.best{box-shadow:0 0 0 3px #ffd23f}
.pk-info{font-size:14px;color:var(--mut);font-weight:700;text-align:center}
.pk-btns{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center}
.pk-btns .btn{min-width:96px}
.pk-raise{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center}
.pk-raise input[type=range]{width:min(220px,50vw)}
.pk-raise b{min-width:4.5em;font-variant-numeric:tabular-nums}
.pk-cover{position:absolute;inset:0;border-radius:inherit;background:#0e3b2bf2;display:grid;place-items:center;align-content:center;gap:10px;text-align:center;z-index:5;padding:20px}
.pk-menu{display:grid;place-items:center;text-align:center;align-content:center;gap:10px;min-height:min(60svh,420px);background:var(--bg);border:1px solid var(--line);border-radius:20px;padding:20px}
.view.jeu #pk-app .q-legend{display:none}
@media(max-width:700px){.pk-table{aspect-ratio:1/1.05;width:min(100%,calc(100svh - 300px));border-radius:46%}.view.jeu .pk-table,.band.play.fs .pk-table{aspect-ratio:1/1.05;width:min(100%,calc(100svh - 120px - var(--cw)*2.1))}#pk-app,.view.jeu #pk-app{--cw:44px}.pk-seat{min-width:0}.pk-seat .pk-nm{font-size:11px;padding:1px 6px}.pk-seat .pk-nm b{font-size:12px}.pk-board{gap:3px}#pk-app .pk-board .card{--cw:36px}}
.bpk{background:#14532d}.lpk{background:#14532d}`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));

const SU=['♠','♥','♦','♣'],SN=['pique','cœur','carreau','trèfle'],RK={11:'V',12:'D',13:'R',14:'A'};
const rk=v=>RK[v]||String(v);
const HN=['Carte haute','Paire','Deux paires','Brelan','Quinte','Couleur','Full','Carré','Quinte flush'];
const BL=[10,15,25,40,60,100,150,250,400,600,1000,1500];
const BOTS=['Lou','Malo','Inès','Gaspard','Rita'];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const deck=()=>{const d=[];for(let s=0;s<4;s++)for(let v=2;v<=14;v++)d.push({v,s});return shuffle(d);};
const cardH=(c,cls='',attr='')=>`<div class="card${c.s===1||c.s===2?' red':''} ${cls}" ${attr} aria-label="${rk(c.v)} de ${SN[c.s]}"><span class="r">${rk(c.v)}</span><span class="s1">${SU[c.s]}</span><span class="s2">${SU[c.s]}</span></div>`;
const back=(sm)=>`<div class="pk-back${sm?' sm':''}" aria-hidden="true"></div>`;

/* ---- évaluation : rang numérique d'une main de 5 cartes, meilleure main de 5 à 7 cartes ---- */
function eval5(cs){
  const v=cs.map(c=>c.v).sort((a,b)=>b-a),fl=cs.every(c=>c.s===cs[0].s);
  const cnt={};for(const x of v)cnt[x]=(cnt[x]||0)+1;
  const g=Object.entries(cnt).map(([x,n])=>[n,+x]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
  let st=0;const u=[...new Set(v)];
  if(u.length===5){if(u[0]-u[4]===4)st=u[0];else if(u[0]===14&&u[1]===5)st=5;}
  let cat,k;
  if(st&&fl){cat=8;k=[st];}
  else if(g[0][0]===4){cat=7;k=[g[0][1],g[1][1]];}
  else if(g[0][0]===3&&g[1][0]===2){cat=6;k=[g[0][1],g[1][1]];}
  else if(fl){cat=5;k=v;}
  else if(st){cat=4;k=[st];}
  else if(g[0][0]===3){cat=3;k=g.map(x=>x[1]);}
  else if(g[0][0]===2&&g[1][0]===2){cat=2;k=g.map(x=>x[1]);}
  else if(g[0][0]===2){cat=1;k=g.map(x=>x[1]);}
  else{cat=0;k=v;}
  let s=cat;for(let i=0;i<5;i++)s=s*15+(k[i]||0);return s;
}
function best(cs){
  if(cs.length<=5)return {s:eval5(cs),cards:cs};
  let b=-1,bc=null;const n=cs.length;
  for(let a=0;a<n;a++)for(let c=a+1;c<n;c++){const h=cs.filter((_,i)=>i!==a&&i!==c);if(n===7){const s=eval5(h);if(s>b){b=s;bc=h;}}}
  if(n===6)for(let a=0;a<n;a++){const h=cs.filter((_,i)=>i!==a);const s=eval5(h);if(s>b){b=s;bc=h;}}
  return {s:b,cards:bc};
}
const catOf=s=>Math.floor(s/759375);
function handName(s,cards){
  const c=catOf(s);
  if(c===8&&cards&&Math.max(...cards.map(x=>x.v))===14&&cards.some(x=>x.v===13))return 'Quinte flush royale';
  return HN[c];
}

const root=document.getElementById('pk-app');
const $=id=>document.getElementById(id);
let M=null,H=null,T=null;

function menu(){
  clearTimeout(T);M=H=null;
  root.innerHTML=`<div class="pk-menu"><h3>Poker</h3><p style="max-width:56ch">Chacun commence avec 1 000 jetons fictifs. Les blindes montent toutes les huit donnes. La partie s’arrête quand un seul joueur a encore des jetons.</p>
  <div class="ctl" style="justify-content:center">
    <select id="pk-var" aria-label="Variante"><option value="holdem">Texas Hold’em</option><option value="draw">Poker fermé (5 cartes)</option></select>
    <select id="pk-mode" aria-label="Adversaires"><option value="ia">Contre l’ordinateur</option><option value="duo">À plusieurs sur cet écran</option></select>
    <select id="pk-n" aria-label="Nombre"></select>
    <button class="btn" id="pk-go">Commencer</button></div>
  <p class="q-legend">À plusieurs sur un écran, l’écran se cache avant chaque décision : seul le joueur concerné regarde ses cartes.</p></div>`;
  const fill=()=>{const duo=$('pk-mode').value==='duo';$('pk-n').innerHTML=duo?[2,3,4,5,6].map(n=>`<option value="${n}" ${n===3?'selected':''}>${n} joueurs</option>`).join(''):[1,2,3,4,5].map(n=>`<option value="${n}" ${n===3?'selected':''}>${n} adversaire${n>1?'s':''}</option>`).join('');};
  $('pk-mode').onchange=fill;fill();
  $('pk-go').onclick=()=>{
    const duo=$('pk-mode').value==='duo',n=+$('pk-n').value;
    const seats=duo?Array.from({length:n},(_,i)=>({name:'Joueur '+(i+1),human:true})):[{name:'Vous',human:true}].concat(shuffle(BOTS.slice()).slice(0,n).map(name=>({name,human:false,agg:.75+Math.random()*.6,bluff:.03+Math.random()*.07})));
    seats.forEach(s=>{s.chips=1000;s.out=false;});
    M={variant:$('pk-var').value,duo,seats,dealer:Math.random()*seats.length|0,hand:0};
    newHand();
  };
}
const nS=()=>M.seats.length;
const nextAlive=i=>{for(let k=1;k<=nS();k++){const j=(i+k)%nS();if(!M.seats[j].out)return j;}return i;};
function newHand(){
  clearTimeout(T);
  M.dealer=nextAlive(M.dealer);M.hand++;
  const lvl=Math.min(BL.length-1,Math.floor((M.hand-1)/8)),sb=BL[lvl],bb=sb*2;
  const d=deck();
  H={d,board:[],sb,bb,p:M.seats.map(s=>({cards:[],bet:0,total:0,folded:s.out,allin:false,act:'',out:s.out})),street:0,cur:0,minR:bb,toAct:[],turn:-1,seen:-1,phase:'bet',msg:'',win:[],drawQ:[],sel:new Set()};
  const live=M.seats.map((s,i)=>i).filter(i=>!M.seats[i].out);
  const nc=M.variant==='holdem'?2:5;
  for(let r=0;r<nc;r++)for(const i of live)H.p[i].cards.push(d.pop());
  const heads=live.length===2;
  const sbi=heads?M.dealer:nextAlive(M.dealer),bbi=nextAlive(sbi);
  pay(sbi,sb);H.p[sbi].act='Petite blinde';pay(bbi,bb);H.p[bbi].act='Grosse blinde';
  H.cur=bb;H.bbi=bbi;
  H.msg=`Donne n° ${M.hand} : ${M.seats[M.dealer].name} distribue.`;
  startRound(nextAlive(bbi));
}
function pay(i,amt){const s=M.seats[i],p=H.p[i];amt=Math.min(amt,s.chips);s.chips-=amt;p.bet+=amt;p.total+=amt;if(!s.chips)p.allin=true;return amt;}
const canAct=i=>!H.p[i].folded&&!H.p[i].allin&&!H.p[i].out;
const inHand=()=>H.p.map((p,i)=>i).filter(i=>!H.p[i].folded&&!H.p[i].out);
const order=from=>{const a=[];for(let k=0;k<nS();k++)a.push((from+k)%nS());return a;};
function startRound(first){
  H.phase='bet';
  H.toAct=order(first).filter(canAct);
  if(H.street>0){H.cur=0;H.minR=H.bb;}
  const able=H.toAct.length;
  if(able===0||(able===1&&H.p[H.toAct[0]].bet>=H.cur)){H.toAct=[];return endRound();}
  step();
}
function step(){
  clearTimeout(T);
  if(H.phase==='bet'){
    if(!H.toAct.length)return endRound();
    H.turn=H.toAct[0];
    const s=M.seats[H.turn];
    if(!s.human){render();T=setTimeout(()=>botAct(H.turn),650+Math.random()*350);}
    else render();
  }else if(H.phase==='draw'){
    if(!H.drawQ.length){H.street++;H.p.forEach(p=>{if(!p.folded)p.act='';});return startRound(firstPost());}
    H.turn=H.drawQ[0];
    if(!M.seats[H.turn].human){render();T=setTimeout(()=>{doDraw(H.turn,botDraw(H.p[H.turn].cards));step();},700);}
    else{H.sel=new Set();render();}
  }
}
const firstPost=()=>order((M.dealer+1)%nS()).find(i=>!H.p[i].folded&&!H.p[i].out);
function act(i,kind,to){
  const p=H.p[i],s=M.seats[i];
  H.toAct=H.toAct.filter(x=>x!==i);
  if(kind==='fold'){p.folded=true;p.act='Se couche';}
  else if(kind==='call'){const need=H.cur-p.bet;if(need<=0)p.act='Parole';else{pay(i,need);p.act=p.allin?'Tapis':'Suit';}}
  else{
    to=Math.min(to,p.bet+s.chips);
    const inc=to-H.cur;pay(i,to-p.bet);
    if(inc>0){
      const full=inc>=H.minR;if(full)H.minR=inc;
      const wasZero=H.cur===0;H.cur=to;
      p.act=p.allin?'Tapis':wasZero?`Mise ${to}`:`Relance à ${to}`;
      const after=order((i+1)%nS()).filter(j=>j!==i&&canAct(j)&&(full||H.p[j].bet<H.cur));
      H.toAct=after;
    }else p.act=p.allin?'Tapis':'Suit';
  }
  H.msg=`${s.name} : ${p.act.toLowerCase()}.`;
  if(M.duo&&s.human)H.seen=-1;
  if(inHand().length===1)return award(inHand()[0]);
  step();
}
function endRound(){
  H.p.forEach(p=>p.bet=0);H.cur=0;H.toAct=[];
  const live=inHand(),able=live.filter(canAct);
  if(M.variant==='holdem'){
    if(H.street>=3)return showdown();
    H.street++;
    if(H.street===1)H.board.push(H.d.pop(),H.d.pop(),H.d.pop());else H.board.push(H.d.pop());
    H.p.forEach(p=>{if(!p.folded&&!p.allin)p.act='';});
    if(able.length<=1){render();T=setTimeout(endRound,900);return;}
    startRound(firstPost());
  }else{
    if(H.street===0){H.phase='draw';H.drawQ=order((M.dealer+1)%nS()).filter(i=>!H.p[i].folded&&!H.p[i].out);H.msg='Échange des cartes.';step();return;}
    showdown();
  }
}
function doDraw(i,idx){
  const p=H.p[i];
  idx.sort((a,b)=>b-a).forEach(k=>p.cards.splice(k,1));
  for(let k=0;k<idx.length;k++)p.cards.push(H.d.pop());
  p.act=idx.length?`Change ${idx.length}`:'Servi';
  H.msg=idx.length?vous(i,`changez ${idx.length} carte${idx.length>1?'s':''}.`,`change ${idx.length} carte${idx.length>1?'s':''}.`):vous(i,'gardez toutes vos cartes.','garde toutes ses cartes.');
  H.drawQ.shift();if(M.duo&&M.seats[i].human)H.seen=-1;
}
function pots(){
  const lv=[...new Set(H.p.filter(p=>p.total>0).map(p=>p.total))].sort((a,b)=>a-b);
  const out=[];let prev=0;
  for(const L of lv){
    const amt=H.p.reduce((a,p)=>a+Math.max(0,Math.min(p.total,L)-prev),0);
    const el=H.p.map((p,i)=>i).filter(i=>!H.p[i].folded&&!H.p[i].out&&H.p[i].total>=L);
    if(amt>0){if(el.length)out.push({amt,el});else if(out.length)out[out.length-1].amt+=amt;}
    prev=L;
  }
  return out;
}
const vous=(i,a,b)=>M.seats[i].name==='Vous'?'Vous '+a:M.seats[i].name+' '+b;
const potTotal=()=>H.p.reduce((a,p)=>a+p.total,0);
function award(w){
  const amt=potTotal();M.seats[w].chips+=amt;H.win=[w];
  H.msg=vous(w,`remportez ${amt} jetons`,`remporte ${amt} jetons`)+', les autres se sont couchés.';
  finish();
}
function showdown(){
  while(M.variant==='holdem'&&H.board.length<5)H.board.push(H.d.pop());
  const live=inHand(),sc={};
  for(const i of live){const b=best(H.p[i].cards.concat(H.board));sc[i]=b;H.p[i].act=handName(b.s,b.cards);}
  const won={};
  for(const pt of pots()){
    const top=Math.max(...pt.el.map(i=>sc[i].s)),ws=order((M.dealer+1)%nS()).filter(i=>pt.el.includes(i)&&sc[i].s===top);
    const share=Math.floor(pt.amt/ws.length);let rest=pt.amt-share*ws.length;
    for(const i of ws){const g=share+(rest>0?1:0);if(rest>0)rest--;M.seats[i].chips+=g;won[i]=(won[i]||0)+g;}
  }
  H.win=Object.keys(won).map(Number);H.show=true;H.sc=sc;
  const art=n=>n==='Deux paires'?'':/^(Paire|Quinte|Couleur|Carte)/.test(n)?'une ':'un ';
  H.msg=H.win.map(i=>{const n=handName(sc[i].s,sc[i].cards);return vous(i,`gagnez ${won[i]} jetons`,`gagne ${won[i]} jetons`)+` avec ${art(n)}${n.toLowerCase()}`;}).join(' ; ')+'.';
  finish();
}
function finish(){
  H.phase='end';H.turn=-1;
  M.seats.forEach(s=>{if(s.chips<=0&&!s.out){s.out=true;}});
  const alive=M.seats.filter(s=>!s.out);
  if(alive.length===1)H.final=`${alive[0].name==='Vous'?'Vous remportez':alive[0].name+' remporte'} tous les jetons : fin de la partie !`;
  else if(!M.duo&&M.seats[0].out)H.final='Vous n’avez plus de jetons : fin de la partie.';
  if(H.final&&!M.compte&&window.Profil){M.compte=true;Profil.fin('poker',M.duo?null:M.seats[0].out?'p':'g',M.duo?{}:{score:M.hand,u:'donnes',niv:M.seats.length+' joueurs'});}
  render();
}

/* ---- ordinateur ---- */
function equity(i,sims){
  const p=H.p[i],opp=inHand().filter(j=>j!==i).length;if(!opp)return 1;
  const known=p.cards.concat(H.board),rest=[];
  for(let s=0;s<4;s++)for(let v=2;v<=14;v++)if(!known.some(c=>c.v===v&&c.s===s))rest.push({v,s});
  const nc=M.variant==='holdem'?2:5;let w=0;
  for(let t=0;t<sims;t++){
    for(let k=rest.length-1;k>rest.length-1-(nc*opp+5)&&k>0;k--){const j=Math.random()*(k+1)|0;[rest[k],rest[j]]=[rest[j],rest[k]];}
    let x=rest.length-1;const board=H.board.slice();
    if(M.variant==='holdem')while(board.length<5)board.push(rest[x--]);
    const me=best(p.cards.concat(board)).s;let beat=0,tie=0;
    for(let o=0;o<opp;o++){const oc=[];for(let k=0;k<nc;k++)oc.push(rest[x--]);const s=best(oc.concat(board)).s;if(s>me){beat=1;break;}if(s===me)tie++;}
    if(!beat)w+=tie?1/(tie+1):1;
  }
  return w/sims;
}
function botAct(i){
  if(!H||H.turn!==i||H.phase!=='bet')return;
  const s=M.seats[i],p=H.p[i],pot=potTotal(),toCall=Math.max(0,H.cur-p.bet);
  const opp=inHand().length-1,eq=equity(i,M.variant==='holdem'?220:160),rel=eq*(opp+1)*s.agg;
  const odds=toCall/(pot+toCall),r=Math.random();
  const raiseTo=f=>{let x=H.cur+Math.max(H.minR,Math.round(pot*f/H.sb)*H.sb);return Math.min(x,p.bet+s.chips);};
  if(rel>1.7||eq>.8){
    if(r<.18&&toCall<s.chips)return act(i,'call');
    return act(i,'raise',raiseTo(.6+Math.random()*.5*s.agg));
  }
  if(rel>1.2){
    if(!toCall)return r<.55*s.agg?act(i,'raise',raiseTo(.5)):act(i,'call');
    if(r<.12*s.agg&&toCall<pot*.4)return act(i,'raise',raiseTo(.7));
    return eq>odds-.05||toCall<=pot*.35?act(i,'call'):act(i,'fold');
  }
  if(!toCall)return r<s.bluff*(opp<3?1.5:1)?act(i,'raise',raiseTo(.5)):act(i,'call');
  if(eq>odds+.03&&!(toCall>=s.chips&&eq<odds+.1))return act(i,'call');
  if(r<s.bluff*.4&&toCall<pot*.3)return act(i,'raise',raiseTo(.8));
  return act(i,'fold');
}
function botDraw(cs){
  const b=eval5(cs),cat=catOf(b);
  if(cat>=4&&cat!==7)return [];
  const cnt={};cs.forEach(c=>cnt[c.v]=(cnt[c.v]||0)+1);
  if(cat>=1){const keep=new Set(Object.keys(cnt).filter(v=>cnt[v]>=2).map(Number));if(cat===7)return [];return cs.map((c,k)=>keep.has(c.v)?-1:k).filter(k=>k>=0);}
  for(let s=0;s<4;s++)if(cs.filter(c=>c.s===s).length===4)return [cs.findIndex(c=>c.s!==s)];
  const v=cs.map(c=>c.v);
  for(const lo of [10,9,8,7,6,5,4,3,2]){const need=[lo,lo+1,lo+2,lo+3];if(need.every(x=>v.includes(x))){const out=[];const used=new Set();cs.forEach((c,k)=>{if(need.includes(c.v)&&!used.has(c.v))used.add(c.v);else out.push(k);});return out;}}
  const hi=cs.map((c,k)=>[c.v,k]).sort((a,b)=>b[0]-a[0]);
  return hi[0][0]>=13?hi.slice(1).map(x=>x[1]):hi.slice(2).map(x=>x[1]);
}

/* ---- affichage ---- */
function seatPos(i){
  const n=nS(),a=Math.PI/2+i*2*Math.PI/n;
  const narrow=root.clientWidth<700;
  return {x:50+(narrow?40:44)*Math.cos(a),y:50+(narrow?40:38)*Math.sin(a),a};
}
function render(){
  if(!M)return;
  const me=M.duo?H.turn:0,hum=i=>M.seats[i].human;
  const needCover=M.duo&&H.turn>=0&&hum(H.turn)&&H.seen!==H.turn&&(H.phase==='bet'||H.phase==='draw');
  const visible=i=>H.show&&!H.p[i].folded||(!M.duo&&i===0)||(M.duo&&H.seen===i);
  let seats='',bets='';
  M.seats.forEach((s,i)=>{
    const p=H.p[i],{x,y}=seatPos(i);
    const cl=['pk-seat',H.turn===i?'turn':'',p.folded&&!s.out?'fold':'',s.out&&!H.win.includes(i)?'out':'',H.win.includes(i)?'win':''].join(' ');
    let cards='';
    if(!p.out&&!p.folded)cards=H.show?p.cards.map(c=>cardH(c)).join(''):p.cards.map(()=>back(true)).join('');
    seats+=`<div class="${cl}" style="left:${x}%;top:${y}%"><div class="pk-sc">${cards}</div><div class="pk-nm"><b>${s.name}</b>${s.out&&!H.win.includes(i)?'éliminé':s.chips+' jetons'}</div>${p.act?`<span class="pk-act">${p.act}</span>`:''}</div>`;
    if(p.bet>0){const bx=50+(x-50)*.58,by=50+(y-50)*.5;bets+=`<span class="pk-bet" style="left:${bx}%;top:${by}%">${p.bet}</span>`;}
    if(i===M.dealer){const dx=50+(x-50)*.72+5,dy=50+(y-50)*.66;bets+=`<span class="pk-d" style="left:${dx}%;top:${dy}%" title="Donneur">D</span>`;}
  });
  const pt=potTotal()-H.p.reduce((a,p)=>a+p.bet,0);
  const board=M.variant==='holdem'?H.board.map(c=>cardH(c)).join('')+Array(5-H.board.length).fill('<div class="pk-back" style="opacity:.18"></div>').join(''):'';
  const cover=needCover?`<div class="pk-cover"><h3 style="color:#fff">${M.seats[H.turn].name} : à vous</h3><p>Passez l’appareil à ${M.seats[H.turn].name}. Les autres ne regardent pas l’écran.</p><button class="btn" id="pk-see" style="background:#ffd23f;color:#1a1a22">Je suis ${M.seats[H.turn].name}, voir mes cartes</button></div>`:'';
  /* panneau du joueur */
  let panel='';
  const showMine=me>=0&&hum(me)&&visible(me)&&!H.p[me].out;
  if(H.phase==='end'){
    panel=`<div class="pk-btns">${H.final?'<button class="btn" id="pk-again">Nouvelle partie</button>':'<button class="btn" id="pk-next">Donne suivante</button>'}<button class="btn alt" id="pk-quit">Menu</button></div>`;
    if(!M.duo&&!H.p[0].out)panel=`<div class="pk-hand">${H.p[0].cards.map(c=>cardH(c)).join('')}</div>`+panel;
  }else if(showMine&&H.turn===me&&!needCover){
    const p=H.p[me],s=M.seats[me],hand=p.cards;
    const cur=best(hand.concat(H.board));
    const info=(hand.length+H.board.length>=5)?`Votre main : ${handName(cur.s,cur.cards).toLowerCase()}`:'';
    if(H.phase==='draw'){
      panel=`<div class="pk-hand">${hand.map((c,k)=>cardH(c,'pick'+(H.sel.has(k)?' dis':''),`data-k="${k}" role="button" tabindex="0"`)).join('')}</div>
      <div><div class="pk-info">${info}. Touchez les cartes à changer (4 au plus).</div><div class="pk-btns" style="margin-top:6px"><button class="btn" id="pk-draw">${H.sel.size?`Changer ${H.sel.size} carte${H.sel.size>1?'s':''}`:'Garder toutes mes cartes'}</button></div></div>`;
    }else{
      const toCall=Math.max(0,H.cur-p.bet),maxTo=p.bet+s.chips,minTo=Math.min(maxTo,H.cur+H.minR),pot=potTotal();
      const canRaise=s.chips>toCall&&H.p.some((q,j)=>j!==me&&canAct(j));
      const half=Math.min(maxTo,Math.max(minTo,H.cur+Math.round(pot/2/H.sb)*H.sb)),full=Math.min(maxTo,Math.max(minTo,H.cur+Math.round((pot+toCall)/H.sb)*H.sb));
      panel=`<div class="pk-hand">${hand.map(c=>cardH(c)).join('')}</div>
      <div><div class="pk-info">${info}${info?' · ':''}${toCall?`${toCall} à payer pour suivre`:'Personne n’a misé'}</div>
      <div class="pk-btns" style="margin-top:6px"><button class="btn alt" id="pk-fold">Se coucher</button><button class="btn" id="pk-call">${toCall?(toCall>=s.chips?`Tapis (${s.chips})`:`Suivre ${toCall}`):'Parole'}</button></div>
      ${canRaise?`<div class="pk-raise" style="margin-top:6px"><input type="range" id="pk-r" min="${minTo}" max="${maxTo}" step="${H.sb}" value="${minTo}" aria-label="Montant"><b id="pk-rv">${minTo}</b><button class="btn" id="pk-raise">${H.cur?'Relancer':'Miser'}</button><button class="btn alt" data-to="${half}">½ pot</button><button class="btn alt" data-to="${full}">Pot</button><button class="btn alt" data-to="${maxTo}">Tapis</button></div>`:''}</div>`;
    }
  }else if(showMine){
    panel=`<div class="pk-hand">${H.p[me].cards.map(c=>cardH(c)).join('')}</div><div class="pk-info">${H.p[me].folded?'Vous êtes couché pour cette donne.':'En attente des autres joueurs…'}</div>`;
  }else if(!M.duo&&H.p[0].folded&&!H.p[0].out){
    panel=`<div class="pk-info">Vous êtes couché pour cette donne.</div>`;
  }
  const lvl=`Blindes ${H.sb} / ${H.bb} · donne ${M.hand}`;
  root.innerHTML=`<div class="pk-top"><div class="q-status" aria-live="polite">${H.final||H.msg}</div><span class="pk-lvl">${lvl} · <a href="#" id="pk-menu2">changer de partie</a></span></div>
    <div class="pk-table">${seats}${bets}<div class="pk-mid"><div class="pk-board">${board}</div><span class="pk-pot">Pot : ${pt+H.p.reduce((a,p)=>a+p.bet,0)}</span></div>${cover}</div>
    <div class="pk-me">${panel}</div>
    <p class="q-legend" style="text-align:center">${M.variant==='holdem'?'Texas Hold’em sans limite : deux cartes cachées, cinq cartes communes, la meilleure combinaison de cinq cartes gagne.':'Poker fermé : cinq cartes cachées, un tour de mise, un échange de 0 à 4 cartes, un second tour de mise.'}</p>`;
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f;};
  on('pk-see',()=>{H.seen=H.turn;render();});
  on('pk-next',newHand);on('pk-again',menu);on('pk-quit',menu);
  on('pk-menu2',e=>{e.preventDefault();menu();});
  on('pk-fold',()=>act(me,'fold'));on('pk-call',()=>act(me,'call'));
  const r=$('pk-r');if(r){r.oninput=()=>$('pk-rv').textContent=r.value;on('pk-raise',()=>act(me,'raise',+r.value));
    root.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>act(me,'raise',+b.dataset.to));}
  on('pk-draw',()=>{doDraw(me,[...H.sel]);step();});
  root.querySelectorAll('.pk-hand .card.pick').forEach(c=>c.onclick=()=>{const k=+c.dataset.k;if(H.sel.has(k))H.sel.delete(k);else if(H.sel.size<4)H.sel.add(k);render();});
}
window.addEventListener('resize',()=>{if(H&&document.getElementById('v-poker')&&!document.getElementById('v-poker').hidden)render();});
menu();
window.__pk={eval5,best,handName};
}
