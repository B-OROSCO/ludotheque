{
/* Tarot français : 78 cartes (56 cartes de couleur, 21 atouts et l'Excuse), à 3, 4 ou 5 joueurs.
   Enchères (Petite, Garde, Garde sans, Garde contre), chien et écart, appel au roi à 5, poignées, petit au bout, chelem.
   Chaque place est tenue par un humain ou par l'ordinateur ; à plusieurs humains, la main est cachée entre deux joueurs. */
const css=`
#tt-app{--cw:70px;--tw:var(--cw)}
.btr,.ltr{background:#4a1d57}
.tt-zone{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0}
.tt-zone[hidden],.tt-cover[hidden],#tt-app [hidden]{display:none!important}
.tt-table{position:relative;width:100%;aspect-ratio:1.9/1;min-height:calc(var(--cw)*4.6);border-radius:160px;background:radial-gradient(ellipse at 50% 42%,#2a7d6b,#1b5e50 62%,#134a3f);box-shadow:inset 0 0 0 10px #0f3d34,0 16px 30px -16px #0008;color:#fff}
.tt-seat{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:3px;font-weight:800;font-size:13px;text-align:center;z-index:2;pointer-events:none}
.tt-seat .nm{background:#000a;border-radius:999px;padding:2px 10px;white-space:nowrap}
.tt-seat .nm.turn{background:#ffb400;color:#1a1a22}
.tt-seat .tt-sub{font-size:12px;background:#fff;color:#1a1a22;border-radius:999px;padding:0 8px;white-space:nowrap}
.tt-seat .tt-sub.att{background:#ffb400}
.tt-seat .tt-nb{font-size:11px;opacity:.85}
.tt-table .card{position:absolute;transform:translate(-50%,-50%);z-index:1}
.tt-chien{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);display:flex;gap:4px;z-index:3}
.tt-chien .card{position:relative;transform:none}
.tt-chien .tt-back{width:calc(var(--cw)*.6);height:calc(var(--cw)*.86)}
.tt-back{width:var(--cw);height:calc(var(--cw)*1.44);border-radius:calc(var(--cw)*.12);background:repeating-linear-gradient(45deg,#7b2d8b 0 4px,#5f2170 4px 8px);box-shadow:inset 0 0 0 2px #fff,0 2px 4px #0005;flex:none}
.card.tt-at{background:#fff4d6;color:#3b2a10}
.card.tt-at{box-shadow:0 2px 4px #0005,inset 0 0 0 calc(var(--cw)*.035) #e0b85a}
.card.tt-at .r{color:#7b2d8b}
.card.tt-at .tt-art{position:absolute;left:12%;right:8%;top:27%;bottom:15%;width:80%;height:58%;margin:auto}
.card.tt-at .tt-nom{position:absolute;left:2px;right:2px;bottom:4%;text-align:center;font:800 calc(var(--cw)*.115)/1.1 Nunito,sans-serif;letter-spacing:-.02em;white-space:nowrap;overflow:hidden;color:#3b2a10}
.card.tt-bout{box-shadow:0 2px 4px #0005,inset 0 0 0 calc(var(--cw)*.05) #7b2d8b}
.card.tt-exc .r{color:#c8102e}
.tt-me .card.tt-new{box-shadow:0 0 0 3px #7bdff2,0 4px 8px #0005}
.tt-me .card.sel{transform:translateY(-16px);box-shadow:0 0 0 3px #ffd23f,0 8px 12px #0006}
.tt-me{display:flex;flex-direction:column;gap:4px;min-height:calc(var(--cw)*1.6)}
.tt-me .b-hand{min-height:calc(var(--cw)*1.5)}
.tt-me .b-hand+.b-hand{padding-top:0}
.tt-msg{margin:0;min-height:1.6em}
.tt-cover{position:absolute;inset:0;z-index:20;border-radius:28px;background:#0f3d34f5;color:#fff;display:grid;place-items:center;align-content:center;gap:12px;text-align:center;padding:20px}
.tt-cover .big{font:800 24px/1.2 "Baloo 2",sans-serif}
.tt-cover .btn{background:#ffb400;color:#1a1a22}
#tt-score{grid-template-columns:repeat(auto-fill,minmax(76px,1fr))}
#tt-score b{font-size:22px}
#tt-score .att{border-color:#ffb400}
.tt-seats{display:grid;gap:8px}
.tt-seats label{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;font-weight:700}
.tt-seats input{padding:5px 8px;border-radius:8px;border:0;width:10em}
.tt-seats select{padding:5px 8px;border-radius:8px}
.tt-err{margin:0;color:#ffd23f;font-weight:800;min-height:1em}
.tt-res{width:100%;font-size:14px}
.tt-res td{padding:2px 4px}
.tt-res td.n{text-align:right;font-variant-numeric:tabular-nums}
.view.jeu #tt-app{--cw:92px}
.view.jeu .tt-table{aspect-ratio:2.2/1}
.tt-table>.card{--cw:calc(var(--tw,70px)*1.1)}
.tt-chien .card{--cw:calc(var(--tw,70px)*.8)}
@media(max-width:700px){.tt-table,.view.jeu .tt-table{aspect-ratio:1.35/1;border-radius:60px}#tt-app{--cw:54px}.view.jeu #tt-app{--cw:62px}.card.tt-at .tt-nom{display:none}.card.tt-at .tt-art{bottom:6%;height:64%}.tt-seat{font-size:11px}.tt-seat .nm{padding:1px 7px}.tt-seat .tt-sub{white-space:normal;max-width:6.5em}}`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));

/* ================= Moteur ================= */
const SU=['♠','♥','♦','♣'],SN=['pique','cœur','carreau','trèfle'];
const RL={11:'V',12:'C',13:'D',14:'R'},RN={11:'valet',12:'cavalier',13:'dame',14:'roi'};
const CONTRAT=['','Petite','Garde','Garde sans','Garde contre'],MULT=[0,1,2,4,6];
const CFG={3:{main:24,chien:6,poi:[13,15,18]},4:{main:18,chien:6,poi:[10,13,15]},5:{main:15,chien:3,poi:[8,10,13]}};
const BESOIN=[56,51,41,36],POI=['simple','double','triple'],POIV=[20,30,40];
const BOTS=['Lou','Malo','Inès','Gaspard'];
const same=(a,b)=>a.s===b.s&&a.r===b.r;
const key=c=>c.s+'-'+c.r;
const isBout=c=>c.s===5||(c.s===4&&(c.r===1||c.r===21));
const isPetit=c=>c.s===4&&c.r===1;
/* valeur en demi-points : bouts et rois 4,5 ; dames 3,5 ; cavaliers 2,5 ; valets 1,5 ; le reste 0,5 (total 91) */
const demi=c=>isBout(c)?9:c.s===4?1:c.r===14?9:c.r===13?7:c.r===12?5:c.r===11?3:1;
const nomCarte=c=>c.s===5?'l’Excuse':c.s===4?(c.r===1?'le Petit':c.r===21?'le 21':`le ${c.r} d’atout`):`${c.r===1?'l’as':c.r<=10?'le '+c.r:(c.r===13?'la ':'le ')+RN[c.r]} de ${SN[c.s]}`;
const nomRang=r=>r===14?'roi':r===13?'dame':r===12?'cavalier':'valet';
function newDeck(){
  const d=[];
  for(let s=0;s<4;s++)for(let r=1;r<=14;r++)d.push({s,r});
  for(let r=1;r<=21;r++)d.push({s:4,r});
  d.push({s:5,r:0});
  for(let i=d.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]];}
  return d;
}
const ledSuit=t=>{const x=t.find(y=>y.c.s!==5);return x?x.c.s:-1;};
const power=(c,led)=>c.s===4?100+c.r:c.s===5?-1:c.s===led?c.r:-1;
function trickWin(t){const led=ledSuit(t);let b=0,bp=-2;t.forEach((x,i)=>{const v=power(x.c,led);if(v>bp){bp=v;b=i;}});return t[b].p;}
/* cartes jouables : fournir ; sinon couper ; à l'atout, monter si possible ; l'Excuse se joue à tout moment.
   À 5, à la première levée, on n'entame pas dans la couleur du roi appelé (sauf avec le roi lui-même). */
function legal(hand,trick,ctx){
  const ex=hand.filter(c=>c.s===5);
  const led=ledSuit(trick);
  if(led<0){
    if(ctx&&ctx.first&&ctx.called&&!trick.length){const f=hand.filter(c=>!(c.s===ctx.called.s&&c.r!==ctx.called.r));if(f.length)return f;}
    return hand.slice();
  }
  if(led<4){const f=hand.filter(c=>c.s===led);if(f.length)return f.concat(ex);}
  const tr=hand.filter(c=>c.s===4);
  if(tr.length){const top=Math.max(0,...trick.filter(x=>x.c.s===4).map(x=>x.c.r));const up=tr.filter(c=>c.r>top);return(up.length?up:tr).concat(ex);}
  return hand.slice();
}
const atoutsPoignee=h=>h.filter(c=>c.s>=4).length;
const niveauPoignee=(h,n)=>{const k=atoutsPoignee(h),t=CFG[n].poi;return k>=t[2]?2:k>=t[1]?1:k>=t[0]?0:-1;};
/* écart : ni roi, ni bout ; des atouts seulement s'il n'y a pas assez d'autres cartes (ils sont alors montrés) */
function ecartOK(hand,sel,k){
  if(sel.length!==k)return false;
  if(sel.some(c=>c.s===5||isBout(c)||(c.s<4&&c.r===14)))return false;
  const elig=hand.filter(c=>c.s<4&&c.r!==14);
  if(sel.some(c=>c.s===4))return elig.every(c=>sel.some(x=>same(x,c)));
  return true;
}

/* ---- ordinateur : enchères, appel, écart ---- */
function evalHand(hand,n){
  const tr=hand.filter(c=>c.s===4),T=tr.length;
  let v=0;
  if(tr.some(c=>c.r===21))v+=12;
  if(hand.some(c=>c.s===5))v+=10;
  if(tr.some(c=>c.r===1))v+=T>=6?10:T===5?6:T===4?2:-4;
  for(const c of tr)v+=c.r>=15?4:3;
  for(let s=0;s<4;s++){
    const cs=hand.filter(c=>c.s===s),has=r=>cs.some(c=>c.r===r);
    if(has(14))v+=3;
    if(has(13))v+=has(14)?2:1;
    if(cs.length>=5)v+=(cs.length-4)*2;
    if(T>=5)v+=cs.length===0?4:cs.length===1?2:0;
  }
  return v*CFG[4].main/CFG[n].main;
}
/* seuils de l'ordinateur pour Petite, Garde, Garde sans, Garde contre (réglés sur des milliers de donnes simulées) */
const SEUILS={3:[35,45,58,66],4:[38,46,60,68],5:[32,44,60,72]};
const botBid=(hand,n,best)=>{const v=evalHand(hand,n),t=SEUILS[n];let want=0;for(let k=0;k<4;k++)if(v>=t[k])want=k+1;return want>best?want:0;};
function appelables(hand){
  for(const r of [14,13,12,11]){
    const miss=[0,1,2,3].filter(s=>!hand.some(c=>c.s===s&&c.r===r));
    if(miss.length)return miss.map(s=>({s,r}));
  }
  return [];
}
function botCall(hand){
  const opts=appelables(hand);
  const sc=c=>hand.filter(x=>x.s===c.s).length*2+(hand.some(x=>x.s===c.s&&x.r===c.r-1)?3:0);
  return opts.sort((a,b)=>sc(b)-sc(a))[0];
}
function botEcart(hand,k){
  const elig=hand.filter(c=>c.s<4&&c.r!==14);
  if(elig.length<=k){
    const tr=hand.filter(c=>c.s===4&&!isBout(c)).sort((a,b)=>a.r-b.r);
    return elig.concat(tr.slice(0,k-elig.length));
  }
  const out=[];
  /* d'abord vider les couleurs courtes sans roi (pour pouvoir couper), puis mettre à l'abri les honneurs */
  const suits=[0,1,2,3].filter(s=>!hand.some(c=>c.s===s&&c.r===14)).map(s=>({s,cs:elig.filter(c=>c.s===s)})).filter(x=>x.cs.length).sort((a,b)=>a.cs.length-b.cs.length);
  for(const x of suits)if(out.length+x.cs.length<=k&&x.cs.length<=2)out.push(...x.cs);
  const rest=elig.filter(c=>!out.includes(c)).sort((a,b)=>demi(b)-demi(a)||hand.filter(x=>x.s===a.s).length-hand.filter(x=>x.s===b.s).length);
  while(out.length<k)out.push(rest.shift());
  return out;
}

/* ================= Interface ================= */
const root=document.getElementById('tt-app');
if(root){
const DESC={3:'Chacun pour soi : le preneur contre les deux autres. 24 cartes chacun, chien de 6.',
  4:'La forme la plus jouée : le preneur seul contre les trois autres. 18 cartes, chien de 6.',
  5:'Le preneur appelle un roi : celui qui l’a devient son partenaire secret. 15 cartes, chien de 3.'};
root.innerHTML=`<div class="b-wrap">
  <div class="b-setup" id="tt-setup">
    <div class="big">Préparer la partie</div>
    <div class="b-vars">${[3,4,5].map(n=>`<label class="b-var"><input type="radio" name="tt-n" value="${n}"${n===4?' checked':''}><b>Tarot à ${n}</b><span>${DESC[n]}</span></label>`).join('')}</div>
    <div class="tt-seats" id="tt-seats"></div>
    <div class="b-opts"><label>Durée <select id="tt-tours"><option value="1">Un tour de donnes</option><option value="2">Deux tours de donnes</option><option value="3">Trois tours de donnes</option><option value="0">Sans fin</option></select></label></div>
    <p class="tt-err" id="tt-err"></p>
    <div class="b-go"><button class="btn" id="tt-start">Commencer la partie</button><button class="btn alt" id="tt-cancel" hidden>Reprendre la partie en cours</button></div>
  </div>
  <div class="tt-zone" id="tt-zone" hidden>
    <div class="tt-table" id="tt-table"></div>
    <div class="b-msg-line tt-msg" id="tt-msg" aria-live="polite"></div>
    <div class="tt-me" id="tt-me"></div>
    <div class="tt-cover" id="tt-cover" hidden></div>
  </div>
  <div class="b-side">
    <div class="b-mode" id="tt-mode">Aucune partie en cours</div>
    <div class="b-score" id="tt-score"></div>
    <div class="b-info" id="tt-info">Choisissez le nombre de joueurs, qui joue à chaque place, puis lancez la partie.</div>
    <div class="b-bid" id="tt-bid"></div>
    <div class="b-info b-log"><b>Donnes précédentes</b><table><tbody id="tt-log"><tr><td>Aucune pour l’instant.</td></tr></tbody></table></div>
    <div class="ctl"><button class="btn alt" id="tt-new">Nouvelle partie</button></div>
  </div></div>`;
const $=id=>document.getElementById(id);
let R={n:4,seats:[]},M=null,G=null,timer=null,pend=null,msg='',sel=[];
const later=(f,ms)=>{clearTimeout(timer);pend=f;timer=setTimeout(()=>{pend=null;f();},ms);};
const nm=p=>R.seats[p].nom;
const vous=p=>nm(p)==='Vous';
const vb=(p,a,b)=>vous(p)?b:a;
const human=p=>R.seats[p].h;
const nHum=()=>R.seats.filter(s=>s.h).length;
const camp=p=>p===G.taker||p===G.partner?0:1;

/* ---- réglages : nombre de joueurs et places ---- */
const REG='ludo-tarot-reglages';
let reg={n:4,tours:'1',seats:[{nom:'Vous',h:true},...BOTS.map(n=>({nom:n,h:false}))]};
try{const x=JSON.parse(localStorage.getItem(REG));if(x&&x.seats&&x.seats.length===5)reg=x;}catch(e){}
root.querySelector(`input[name="tt-n"][value="${reg.n}"]`).checked=true;
$('tt-tours').value=reg.tours;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function seatsUI(){
  const n=+root.querySelector('input[name="tt-n"]:checked').value;
  $('tt-seats').innerHTML=reg.seats.slice(0,n).map((s,i)=>`<label>Place ${i+1}<input data-i="${i}" maxlength="14" value="${esc(s.nom)}" aria-label="Nom, place ${i+1}"><select data-i="${i}" aria-label="Qui joue, place ${i+1}"><option value="1"${s.h?' selected':''}>Humain</option><option value="0"${s.h?'':' selected'}>Ordinateur</option></select></label>`).join('');
}
seatsUI();
root.querySelectorAll('input[name="tt-n"]').forEach(i=>i.addEventListener('change',seatsUI));
$('tt-seats').addEventListener('input',e=>{const i=+e.target.dataset.i;if(e.target.tagName==='INPUT')reg.seats[i].nom=e.target.value;else reg.seats[i].h=e.target.value==='1';});
$('tt-seats').addEventListener('change',e=>{const i=+e.target.dataset.i;if(e.target.tagName==='SELECT')reg.seats[i].h=e.target.value==='1';});

/* ---- déroulement d'une donne ---- */
function deal(){
  const n=R.n,cf=CFG[n],d=newDeck();
  const hands=Array.from({length:n},(_,p)=>d.slice(p*cf.main,(p+1)*cf.main));
  G={hands,chien:d.slice(n*cf.main),phase:'bid',bidder:(M.dealer+1)%n,spoken:0,bids:Array(n).fill(null),best:0,taker:-1,contrat:0,
     called:null,partner:-1,revealed:false,ecart:[],trick:[],tricks:[],won:Array.from({length:n},()=>[]),played:[],
     voids:Array.from({length:n},()=>new Set()),poignees:[],first:Array(n).fill(true),poiDone:Array(n).fill(false),
     turn:-1,trickNo:0,trickDone:false,excuse:null,viewer:nHum()===1?R.seats.findIndex(s=>s.h):-1,cover:-1,res:null};
  sel=[];msg='';
  const sec=hands.findIndex(h=>{const t=h.filter(c=>c.s>=4);return t.length===1&&isPetit(t[0]);});
  if(sec>=0){G.phase='redeal';msg=`${nm(sec)} ${vb(sec,'a','avez')} le Petit sec : on redistribue.`;}
}
function doBid(p,v){
  G.bids[p]=v;G.spoken++;
  if(v>G.best){G.best=v;G.taker=p;}
  msg=`${nm(p)} : ${v?CONTRAT[v]:'passe'}.`;
  if(G.spoken<R.n){G.bidder=(p+1)%R.n;return;}
  G.bidder=-1;
  if(!G.best){G.phase='redeal';msg='Tout le monde passe : on redistribue.';return;}
  G.contrat=G.best;
  msg=`${nm(G.taker)} ${vb(G.taker,'prend','prenez')} : ${CONTRAT[G.contrat].toLowerCase()}.`;
  if(R.n===5){G.phase='call';return;}
  afterCall();
}
function doCall(c){
  G.called=c;
  G.partner=G.hands.findIndex(h=>h.some(x=>same(x,c)));
  if(G.partner===G.taker)G.partner=-1;
  msg=`${nm(G.taker)} ${vb(G.taker,'appelle','appelez')} ${nomCarte(c)}.`;
  afterCall();
}
function afterCall(){
  if(G.contrat<=2){
    G.phase='chien';
    if(G.called&&G.chien.some(x=>same(x,G.called))){G.revealed=true;msg+=` ${nomCarte(G.called).replace(/^./,m=>m.toUpperCase())} est au chien : le preneur joue seul.`;}
    return;
  }
  if(G.contrat===3)G.ecart=G.chien.slice();
  msg+=G.contrat===3?' Le chien reste caché et compte pour le preneur.':' Le chien reste caché et compte pour la défense.';
  startPlay();
}
function takeChien(){G.hands[G.taker].push(...G.chien);G.phase='ecart';sel=[];}
function doEcart(cards){
  G.hands[G.taker]=G.hands[G.taker].filter(c=>!cards.some(x=>same(x,c)));
  G.ecart=cards;
  const tr=cards.filter(c=>c.s===4);
  msg=`${nm(G.taker)} ${vb(G.taker,'a fait','avez fait')} son écart.`+(tr.length?` Atouts mis à l’écart : ${tr.map(c=>c.r).join(', ')}.`:'');
  startPlay();
}
function startPlay(){G.phase='play';G.turn=(M.dealer+1)%R.n;}
function doPoignee(p){
  const lv=niveauPoignee(G.hands[p],R.n);if(lv<0||G.poiDone[p])return;
  G.poiDone[p]=true;
  const k=CFG[R.n].poi[lv];
  G.poignees.push({p,lv,k});
  msg=`${nm(p)} ${vb(p,'annonce','annoncez')} une poignée ${POI[lv]} (${k} atouts).`;
}
function doPlay(p,c){
  const led=ledSuit(G.trick);
  G.first[p]=false;
  G.hands[p]=G.hands[p].filter(x=>!same(x,c));
  if(led>=0&&c.s!==5&&c.s!==led){G.voids[p].add(led);if(c.s!==4)G.voids[p].add(4);}
  G.trick.push({p,c});G.played.push(c);
  if(G.called&&same(c,G.called)&&!G.revealed){
    G.revealed=true;
    msg=p===G.taker?'':`${nm(p)} ${vb(p,'avait','aviez')} ${nomCarte(c)} : ${vb(p,'il est','vous êtes')} le partenaire du preneur.`;
  }
  if(G.trick.length===R.n){G.trickDone=true;G.turn=-1;}
  else G.turn=(p+1)%R.n;
}
function closeTrick(){
  const last=G.hands.every(h=>!h.length);
  let w=trickWin(G.trick);
  const ex=G.trick.find(x=>x.c.s===5);
  /* chelem : l'Excuse jouée au dernier pli le remporte si son camp a fait tous les autres */
  if(ex&&last&&G.tricks.length&&G.tricks.every(t=>camp(t.w)===camp(ex.p)))w=ex.p;
  G.tricks.push({cards:G.trick,w,last});
  for(const x of G.trick){
    if(x.c.s===5&&!last){G.won[x.p].push(x.c);G.excuse={p:x.p,w};}
    else G.won[w].push(x.c);
  }
  msg=`${nm(w)} ${vb(w,'remporte','remportez')} le pli.`;
  G.trick=[];G.trickDone=false;G.trickNo++;G.turn=w;
  if(last)endHand();
}
function endHand(){
  G.phase='end';
  const n=R.n,mult=MULT[G.contrat];
  let att=[];
  for(let p=0;p<n;p++)if(camp(p)===0)att.push(...G.won[p]);
  if(G.contrat<=3)att.push(...G.ecart);
  let half=att.reduce((s,c)=>s+demi(c),0);
  /* l'Excuse revient à son camp, qui donne en échange une carte d'un demi-point */
  if(G.excuse&&camp(G.excuse.p)!==camp(G.excuse.w))half+=camp(G.excuse.p)===0?-1:1;
  const bouts=att.filter(isBout).length,need=BESOIN[bouts],pts=half/2;
  const made=pts>=need,diff=Math.ceil(Math.abs(pts-need)),sg=made?1:-1;
  const nt=G.tricks.length,lastT=G.tricks[nt-1];
  const allAtt=G.tricks.every(t=>camp(t.w)===0),allDef=G.tricks.every(t=>camp(t.w)===1);
  /* petit au bout : au dernier pli (à l'avant-dernier si un chelem se termine par l'Excuse) */
  let pabT=lastT;
  if((allAtt||allDef)&&lastT.cards.some(x=>x.c.s===5)&&nt>1)pabT=G.tricks[nt-2];
  const pab=pabT.cards.some(x=>isPetit(x.c))?(camp(pabT.w)===0?1:-1)*10*mult:0;
  const poi=G.poignees.reduce((s,x)=>s+POIV[x.lv],0);
  const chelem=allAtt?200:allDef?-200:0;
  const base=(25+diff)*mult;
  const X=sg*base+pab+sg*poi+chelem;
  const delta=Array(n).fill(0);
  for(let p=0;p<n;p++){
    if(p===G.taker)delta[p]=n===3?2*X:n===4?3*X:G.partner<0?4*X:2*X;
    else if(p===G.partner)delta[p]=X;
    else delta[p]=-X;
  }
  for(let p=0;p<n;p++)M.score[p]+=delta[p];
  G.res={made,pts,need,bouts,diff,mult,base,pab,poi,chelem,X,delta};
  M.donnes++;
  M.log.unshift({t:`${CONTRAT[G.contrat]} · ${nm(G.taker)}`+(G.partner>=0?` + ${nm(G.partner)}`:''),label:made?`réussie de ${diff}`:`chute de ${diff}`,delta});
  msg=`${CONTRAT[G.contrat]} ${made?'réussie':'chutée'} de ${diff} : ${String(pts).replace('.',',')} points pour ${need} demandés.`;
  if(M.max&&M.donnes>=M.max){
    M.over=true;
    const top=Math.max(...M.score),w=M.score.map((s,p)=>s===top?p:-1).filter(p=>p>=0);
    msg+=w.length>1?` Partie terminée : égalité entre ${w.map(nm).join(' et ')}.`:` Partie terminée : ${nm(w[0])} ${vb(w[0],'gagne','gagnez')} la partie.`;
    if(window.Profil){const moi=nHum()===1?R.seats.findIndex(s=>s.h):-1;Profil.fin('tarot',moi<0?null:w.includes(moi)?(w.length>1?'n':'g'):'p',moi<0?{}:{score:M.score[moi],niv:n+' joueurs'});}
  }
}

/* ---- ce que l'ordinateur sait des camps : 1 allié, -1 adversaire, 0 inconnu (partenaire caché à 5) ---- */
function rel(me,q){
  if(q===me)return 1;
  if(me===G.taker)return G.revealed&&q===G.partner?1:(R.n<5||G.revealed)?-1:0;
  if(me===G.partner)return q===G.taker?1:-1;
  if(q===G.taker)return -1;
  if(R.n<5)return 1;
  if(G.revealed)return q===G.partner?-1:1;
  return 0;
}
const ctx=()=>({first:G.trickNo===0&&R.n===5,called:G.called});
function botPlay(p){
  const hand=G.hands[p],L=legal(hand,G.trick,ctx());
  if(L.length===1)return L[0];
  const ex=L.find(c=>c.s===5),noEx=L.filter(c=>c.s!==5);
  if(ex&&(hand.length<=2||!noEx.length))return ex;
  const seen=c=>G.played.some(x=>same(x,c))||hand.some(x=>same(x,c));
  const master=c=>{const top=c.s===4?21:14;for(let r=c.r+1;r<=top;r++)if(!seen({s:c.s,r}))return false;return true;};
  const cost=c=>(isPetit(c)?60:0)+demi(c)*10+(c.s===4?5+c.r/30:c.r/20);
  const cheapest=a=>a.slice().sort((x,y)=>cost(x)-cost(y))[0];
  const att=p===G.taker||p===G.partner;
  let out=21;for(let r=1;r<=21;r++)if(seen({s:4,r}))out--;
  const opp=[...Array(R.n).keys()].filter(q=>rel(p,q)<1);
  const safeSuit=s=>opp.every(q=>!G.voids[q].has(s)||G.voids[q].has(4)||out===0);
  if(ledSuit(G.trick)<0){
    const myT=noEx.filter(c=>c.s===4);
    if(out===0&&myT.length)return myT.sort((a,b)=>b.r-a.r)[0];
    if(att&&myT.length>1&&myT.length>=out){const hi=myT.filter(c=>!isPetit(c)).sort((a,b)=>b.r-a.r);if(hi.length)return hi[0];}
    const mc=noEx.filter(c=>c.s<4&&master(c)&&safeSuit(c.s)).sort((a,b)=>demi(b)-demi(a));
    if(mc.length)return mc[0];
    const col=noEx.filter(c=>c.s<4);
    if(col.length){
      if(!att&&G.taker>=0){const v=col.filter(c=>G.voids[G.taker].has(c.s)&&!G.voids[G.taker].has(4));if(v.length)return cheapest(v);}
      const len=s=>hand.filter(c=>c.s===s).length;
      const pool=col.filter(c=>c.r<11);
      const arr=(pool.length?pool:col).slice().sort((a,b)=>(att?len(a.s)-len(b.s):len(b.s)-len(a.s)));
      const s=arr[0].s;return cheapest(arr.filter(c=>c.s===s));
    }
    return cheapest(noEx);
  }
  const led=ledSuit(G.trick),wp=trickWin(G.trick),wc=G.trick.find(x=>x.p===wp).c;
  const after=[];for(let k=1;k<R.n-G.trick.length;k++)after.push((p+k)%R.n);
  const last=!after.length,afterAllies=after.every(q=>rel(p,q)===1);
  const holds=c=>last||afterAllies||(master(c)&&(c.s===4||after.every(q=>rel(p,q)===1||!G.voids[q].has(c.s)||G.voids[q].has(4)||out===0)));
  const wins=noEx.filter(c=>trickWin(G.trick.concat([{p,c}]))===p).sort((a,b)=>power(a,led)-power(b,led));
  const tp=G.trick.reduce((s,x)=>s+demi(x.c),0);
  if(rel(p,wp)===1&&holds(wc)){
    if(noEx.every(c=>c.s===4))return noEx.find(isPetit)||cheapest(noEx);
    return noEx.filter(c=>c.s!==4).sort((a,b)=>demi(b)-demi(a)||a.r-b.r)[0];
  }
  if(wins.length){
    if(last)return wins.find(isPetit)||wins[0];
    const sure=wins.filter(c=>holds(c)&&!isPetit(c));
    if(sure.length)return sure[0];
    const np=wins.filter(c=>!isPetit(c));
    if(np.length&&rel(p,wp)<1)return tp>=7?np[np.length-1]:np[0];
  }
  const ch=cheapest(noEx);
  if(ex&&(isPetit(ch)||(demi(ch)>=5&&rel(p,wp)<1)))return ex;
  return ch;
}
function botAct(a){
  if(G.phase==='bid')doBid(a,botBid(G.hands[a],R.n,G.best));
  else if(G.phase==='call')doCall(botCall(G.hands[a]));
  else if(G.phase==='ecart')doEcart(botEcart(G.hands[a],G.chien.length));
  else if(G.phase==='play'){
    if(G.first[a]&&!G.poiDone[a]&&niveauPoignee(G.hands[a],R.n)>=0){doPoignee(a);return;}
    doPlay(a,botPlay(a));
  }
}
const actor=()=>G.phase==='bid'?G.bidder:G.phase==='call'||G.phase==='ecart'?G.taker:G.phase==='play'&&!G.trickDone?G.turn:-1;

/* ---- pilotage : l'ordinateur joue seul, on attend les humains ---- */
function step(){
  if(!G)return;
  if(G.phase==='redeal'){render();later(()=>{M.dealer=(M.dealer+1)%R.n;deal();step();},1800);return;}
  if(G.phase==='end'){if(nHum()>1&&G.viewer<0)G.viewer=M.base;render();return;}
  if(G.trickDone){render();later(()=>{closeTrick();step();},1300);return;}
  if(G.phase==='chien'){render();later(()=>{takeChien();step();},human(G.taker)?1200:2600);return;}
  const a=actor();
  if(a>=0&&human(a)){
    if(G.viewer!==a){
      if(nHum()>1&&G.last!==a){G.cover=a;G.viewer=-1;M.base=a;}
      else{G.viewer=a;M.base=a;}
    }
    render();return;
  }
  render();
  later(()=>{botAct(a);step();},G.phase==='bid'?800:650);
}
/* après le geste d'un humain : à plusieurs humains, sa main se cache jusqu'au prochain */
function done(p){G.last=p;if(nHum()>1&&G.phase!=='ecart'&&!(G.phase==='play'&&G.turn===p))G.viewer=-1;step();}

/* ---- affichage ---- */
/* ---- arcanes : un dessin par atout (1 à 21) et pour l'Excuse (0, le Mat), dans un carré 40×40 ---- */
const NOMS=['L’Excuse','Le Bateleur','La Papesse','L’Impératrice','L’Empereur','Le Pape','L’Amoureux','Le Chariot','La Justice','L’Ermite','La Roue','La Force','Le Pendu','La Mort','Tempérance','Le Diable','Maison Dieu','L’Étoile','La Lune','Le Soleil','Le Jugement','Le Monde'];
const etoile=(cx,cy,R,r,n,f,rot=0)=>{let d='';for(let i=0;i<2*n;i++){const a=(rot+i*180/n-90)*Math.PI/180,q=i%2?r:R;d+=(i?'L':'M')+(cx+q*Math.cos(a)).toFixed(1)+' '+(cy+q*Math.sin(a)).toFixed(1);}return `<path d="${d}z" fill="${f}"/>`;};
const OR='#e0a100',OR2='#a87400',VI='#7b2d8b',RO='#c8102e',BL='#2f6db5',VE='#2a7d6b',BR='#3b2a10',BO='#8a5a2b',PE='#f2c79b',GR='#9aa3ad',CI='#fff4d6';
const ART=[
/* 0 le Mat : bonnet de fou à grelots */
`<path d="M8 30C8 22 10 14 3 9c8-1 13 5 17 13v8z" fill="${RO}"/><path d="M32 30c0-8-2-16 5-21-8-1-13 5-17 13v8z" fill="${OR}"/><path d="M14 25c2-8 4-14 6-21 2 7 4 13 6 21z" fill="${BL}"/><rect x="7" y="28" width="26" height="6" rx="2" fill="${VI}"/><g fill="#ffd23f" stroke="${OR2}"><circle cx="3" cy="9" r="2.4"/><circle cx="37" cy="9" r="2.4"/><circle cx="20" cy="4" r="2.4"/></g>${etoile(20,31,2.2,1,5,'#ffd23f')}`,
/* 1 le Bateleur : infini, baguette, gobelet et dé sur la table */
`<path d="M7 10c2.5-3.5 5.5-3.5 7 0s4.5 3.5 7 0c-2.5-3.5-5.5-3.5-7 0s-4.5 3.5-7 0z" fill="none" stroke="${VI}" stroke-width="1.8"/><path d="M30 6l-6 14" stroke="${BR}" stroke-width="2" stroke-linecap="round"/>${etoile(30.5,5,4.5,1.4,4,'#ffd23f')}<path d="M10 17h8l-1.5 6h-5z" fill="${OR}"/><rect x="13" y="23" width="2" height="3" fill="${OR}"/><rect x="21" y="20" width="6" height="6" rx="1" fill="#fff" stroke="${BR}"/><circle cx="24" cy="23" r="1" fill="${RO}"/><rect x="5" y="26" width="30" height="4" rx="1" fill="${BO}"/><path d="M9 30v9M31 30v9" stroke="${BO}" stroke-width="2.4"/>`,
/* 2 la Papesse : tiare et livre ouvert */
`<path d="M13.5 21c0-9 3-14 6.5-17 3.5 3 6.5 8 6.5 17z" fill="#fff" stroke="${OR}" stroke-width="1.4"/><path d="M14 18h12M15 13h10M16.6 8.5h6.8" stroke="${OR}" stroke-width="2"/><path d="M20 0.5v4M18.3 2.2h3.4" stroke="${OR}" stroke-width="1.3"/><path d="M5 25l15 3 15-3v11l-15 3-15-3z" fill="#fff" stroke="${BL}" stroke-width="1.5"/><path d="M20 28v11M8 28.5l9 1.8M8 32l9 1.8M32 28.5l-9 1.8M32 32l-9 1.8" stroke="${BL}" stroke-width="1"/>`,
/* 3 l'Impératrice : couronne et écu à l'aigle */
`<path d="M7 20l3-12 5 7 5-11 5 11 5-7 3 12z" fill="${OR}" stroke="${OR2}"/><rect x="7" y="19" width="26" height="4" rx="1" fill="${RO}"/><g fill="${RO}"><circle cx="10" cy="8" r="1.6"/><circle cx="20" cy="4" r="1.6"/><circle cx="30" cy="8" r="1.6"/></g><path d="M12 25h16v6c0 4-4 7-8 8-4-1-8-4-8-8z" fill="${BL}"/><path d="M14 28l6 3 6-3-2 4-4 4-4-4z" fill="${OR}"/>`,
/* 4 l'Empereur : globe crucifère et sceptre */
`<circle cx="15" cy="27" r="9" fill="${OR}"/><path d="M6 27h18M15 18v18" stroke="${OR2}" stroke-width="1.4"/><path d="M15 18v-7M11.5 13.5h7" stroke="${OR}" stroke-width="2.4" stroke-linecap="round"/><path d="M31 39V11" stroke="${VI}" stroke-width="2.6" stroke-linecap="round"/><circle cx="31" cy="8" r="4" fill="${RO}"/>${etoile(31,8,2.4,1,4,'#ffd23f')}`,
/* 5 le Pape : croix à trois traverses et clés croisées */
`<g stroke="${OR2}" stroke-width="2" fill="none"><path d="M9 35L29 21M31 35L11 21"/><circle cx="7" cy="36.5" r="2.6"/><circle cx="33" cy="36.5" r="2.6"/><path d="M27.5 22.2l2 2.6M9 21.6l-2 2.6"/></g><path d="M20 39V3M16 6h8M14 11h12M12 16h16" stroke="${OR}" stroke-width="2.6" stroke-linecap="round"/>`,
/* 6 l'Amoureux : deux cœurs et la flèche */
`<path d="M13 32C-1 23 5 12 13 18c8-6 14 5 0 14z" fill="${RO}"/><path d="M27 26C15 18 20 8 27 13c7-5 12 5 0 13z" fill="#f07a9a"/><path d="M4 36L34 7" stroke="${BR}" stroke-width="1.6"/><path d="M36 5l-7 1.5 5.5 5.5z" fill="${BR}"/><path d="M4 36l-1-4M4 36l4 1M6.5 33.5l-1-4M6.5 33.5l4 1" stroke="${VI}" stroke-width="1.4"/>`,
/* 7 le Chariot : dais étoilé et deux roues */
`<path d="M7 12h26l-3-7H10z" fill="${BL}"/>${etoile(15,8.5,2,.8,5,'#ffd23f')}${etoile(25,8.5,2,.8,5,'#ffd23f')}<path d="M10 12v10M30 12v10" stroke="${OR}" stroke-width="2.2"/><rect x="5" y="21" width="30" height="9" rx="2" fill="${VI}"/><path d="M8 25.5h24" stroke="${OR}" stroke-width="1.4"/><g fill="#fff" stroke="${BR}" stroke-width="2"><circle cx="12" cy="33" r="5"/><circle cx="28" cy="33" r="5"/></g><g fill="${BR}"><circle cx="12" cy="33" r="1.4"/><circle cx="28" cy="33" r="1.4"/></g>`,
/* 8 la Justice : glaive et balance */
`<path d="M20 3v28" stroke="${GR}" stroke-width="2.6"/><path d="M20 1l1.3 3h-2.6z" fill="${GR}"/><path d="M15 30h10" stroke="${OR}" stroke-width="2.6" stroke-linecap="round"/><path d="M20 31v6" stroke="${BO}" stroke-width="2.6"/><circle cx="20" cy="38" r="1.6" fill="${OR}"/><path d="M6 12h28" stroke="${OR}" stroke-width="2" stroke-linecap="round"/><path d="M6 12L2 23M6 12l4 11M34 12l-4 11M34 12l4 11" stroke="${OR}" stroke-width=".9"/><path d="M1 23h10a5 3.5 0 0 1-10 0zM29 23h10a5 3.5 0 0 1-10 0z" fill="${OR}"/>`,
/* 9 l'Ermite : bâton et lanterne */
`<circle cx="25" cy="24" r="12" fill="#ffd23f" opacity=".35"/><path d="M8 39L14 4" stroke="${BO}" stroke-width="2.4" stroke-linecap="round"/><path d="M13.6 7q7-3 11.4 4.5" stroke="${BR}" stroke-width="1.2" fill="none"/><path d="M22 15l3-4 3 4z" fill="${BR}"/><path d="M21 15h8l2 4v10l-2 3h-8l-2-3V19z" fill="#ffd23f" stroke="${BR}" stroke-width="1.4"/><path d="M25 19c2.4 3 2.4 6 0 8.5-2.4-2.5-2.4-5.5 0-8.5z" fill="${RO}"/>`,
/* 10 la Roue de Fortune */
`<path d="M14 9l1-6 2.5 3 2.5-4 2.5 4 2.5-3 1 6z" fill="${OR}"/><circle cx="20" cy="24" r="13" fill="#fde7b0" stroke="${BO}" stroke-width="3"/><path d="M7 24h26M20 11v26M10.8 14.8l18.4 18.4M29.2 14.8L10.8 33.2" stroke="${BO}" stroke-width="1.6"/><circle cx="20" cy="24" r="3.4" fill="${OR}" stroke="${BO}"/><path d="M33 24h5v6" stroke="${BR}" stroke-width="2" fill="none" stroke-linecap="round"/>`,
/* 11 la Force : tête de lion */
`${etoile(20,21,18,13,14,'#c8641e')}<circle cx="11.5" cy="12" r="3.4" fill="#f2b04a"/><circle cx="28.5" cy="12" r="3.4" fill="#f2b04a"/><circle cx="20" cy="22" r="10.5" fill="#f2b04a"/><g fill="${BR}"><circle cx="16" cy="19" r="1.5"/><circle cx="24" cy="19" r="1.5"/><path d="M17.5 23.5h5L20 26.5z"/></g><path d="M20 26.5v1.5M16.5 28.5q3.5 2.6 7 0" stroke="${BR}" stroke-width="1.2" fill="none"/>`,
/* 12 le Pendu : pendu par un pied, jambes en 4 */
`<path d="M3 4h34" stroke="${BO}" stroke-width="3" stroke-linecap="round"/><path d="M6 4v35M34 4v35" stroke="${BO}" stroke-width="2.6"/><path d="M20 4v5" stroke="${BR}" stroke-width="1.2"/><path d="M20 9v12M20 21l6-5.5-5.4-3.5" stroke="${RO}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M15 20h10l-1 11h-8z" fill="${BL}"/><path d="M15.5 22l-2 7M24.5 22l2 7" stroke="${PE}" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="34.5" r="3.6" fill="${PE}"/><path d="M16.4 35q3.6 4 7.2 0" stroke="#ffd23f" stroke-width="1.6" fill="none"/>`,
/* 13 la Mort : faux et crâne */
`<path d="M9 39L28 5" stroke="${BO}" stroke-width="2.4" stroke-linecap="round"/><path d="M28 5C20 0 9 2 3 9c9-3 17-3 23 1z" fill="${GR}"/><path d="M27 20a7.5 7.5 0 0 1 7.5 7.5V31h-3v4h-9v-4h-3v-3.5A7.5 7.5 0 0 1 27 20z" fill="#fff" stroke="${BR}" stroke-width="1.2"/><g fill="${BR}"><circle cx="24.3" cy="27.5" r="1.8"/><circle cx="29.7" cy="27.5" r="1.8"/><path d="M27 30l1 2h-2z"/></g><path d="M25 35v-2.5M27 35v-2.5M29 35v-2.5" stroke="${BR}" stroke-width=".8"/>`,
/* 14 Tempérance : l'eau versée d'un vase dans l'autre */
`<path d="M13 11C23 11 28 17 29 27" stroke="#7bdff2" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M5 5h9l-1 3c3 2 3 8 0 10H6c-3-2-3-8 0-10z" fill="${BL}"/><path d="M24 24h10l-1 3c3 2 3 8 0 10h-8c-3-2-3-8 0-10z" fill="${RO}"/><path d="M6 12h7M25 31h8" stroke="${OR}" stroke-width="1.4"/>`,
/* 15 le Diable : tête cornue */
`<path d="M12.5 13C9 9 8 5 9 1c3.5 3 5.5 6.5 6.5 10zM27.5 13c3.5-4 4.5-8 3.5-12-3.5 3-5.5 6.5-6.5 10z" fill="${BR}"/><path d="M9 18c0-6 5-10 11-10s11 4 11 10-3 14-11 19C12 32 9 24 9 18z" fill="${RO}"/><path d="M13 17l6 2.5-6 1.3zM27 17l-6 2.5 6 1.3z" fill="#ffd23f"/><path d="M14.5 27q5.5 4.5 11 0" stroke="${BR}" stroke-width="1.6" fill="none"/><path d="M16.5 28.3l1 2 1-1.4M23.5 28.3l-1 2-1-1.4" fill="#fff"/>`,
/* 16 la Maison Dieu : tour frappée par la foudre */
`<path d="M37 1l-8 9h5l-7 9" stroke="#ffd23f" stroke-width="2.2" fill="none" stroke-linejoin="round"/><path d="M11 39V15h18v24z" fill="#d8b98a" stroke="${BO}"/><path d="M10 15V10h4v2h3v-2h4v2h3v-2h4v5z" fill="#d8b98a" stroke="${BO}"/><path d="M17 39v-6a3 3 0 0 1 6 0v6z" fill="${BR}"/><rect x="14" y="19" width="3" height="4" fill="${BR}"/><rect x="23" y="19" width="3" height="4" fill="${BR}"/><g transform="rotate(28 30 6)"><path d="M24 9l1-6 3 3 2-4 2 4 3-3 1 6z" fill="${OR}"/></g><g fill="${RO}"><circle cx="6" cy="20" r="1.2"/><circle cx="4" cy="28" r="1.2"/><circle cx="34" cy="25" r="1.2"/><circle cx="36" cy="32" r="1.2"/></g>`,
/* 17 l'Étoile : grande étoile, petites étoiles, eau */
`${etoile(20,15,12,5,8,OR)}${etoile(20,15,6,2.6,8,'#ffd23f',22.5)}${etoile(5,5,3,1.2,8,'#ffd23f')}${etoile(35,5,3,1.2,8,'#ffd23f')}${etoile(4,20,3,1.2,8,'#ffd23f')}${etoile(36,20,3,1.2,8,'#ffd23f')}${etoile(9,30,2.5,1,8,'#ffd23f')}${etoile(31,30,2.5,1,8,'#ffd23f')}<path d="M0 34q5-3 10 0t10 0 10 0 10 0v6H0z" fill="${BL}"/>`,
/* 18 la Lune : croissant, gouttes, deux tours */
`<circle cx="20" cy="12" r="10" fill="#ffd23f"/><circle cx="25" cy="10" r="9" fill="${CI}"/><g fill="${RO}"><path d="M14 25q1.5 2.2 0 3.4-1.5-1.2 0-3.4z"/><path d="M20 27q1.5 2.2 0 3.4-1.5-1.2 0-3.4z"/><path d="M26 25q1.5 2.2 0 3.4-1.5-1.2 0-3.4z"/></g><path d="M2 39V24h2v2h2v-2h2v2h2v-2h2v15zM28 39V24h2v2h2v-2h2v2h2v-2h2v15z" fill="#d8b98a" stroke="${BO}"/><path d="M12 39q8-5 16 0" fill="${BL}"/>`,
/* 19 le Soleil : visage et rayons */
`${etoile(20,20,19,11,16,OR)}${etoile(20,20,16,11,16,'#ffd23f',11.25)}<circle cx="20" cy="20" r="10.5" fill="#ffd23f" stroke="${OR}"/><g fill="${BR}"><circle cx="16.5" cy="18" r="1.3"/><circle cx="23.5" cy="18" r="1.3"/></g><path d="M15.5 23q4.5 3.5 9 0" stroke="${BR}" stroke-width="1.3" fill="none"/><g fill="#f5a06a" opacity=".7"><circle cx="14" cy="22" r="1.6"/><circle cx="26" cy="22" r="1.6"/></g>`,
/* 20 le Jugement : nuée, trompette à bannière, ressuscité */
`<g fill="#cfe3f5"><circle cx="9" cy="8" r="6"/><circle cx="20" cy="6" r="7"/><circle cx="31" cy="8" r="6"/><rect x="5" y="8" width="30" height="5"/></g><path d="M16 12l11 13" stroke="${OR}" stroke-width="2.2"/><path d="M24.5 24.5l6-5 2 10z" fill="${OR}"/><path d="M18 14.5h7v7l-3.5-2-3.5 2z" fill="#fff" stroke="${RO}"/><path d="M21.5 15.5v4.5M19.5 17.5h4" stroke="${RO}" stroke-width="1.2"/><circle cx="10" cy="28" r="3" fill="${PE}"/><path d="M6.5 31l-2-5M13.5 31l2-5" stroke="${PE}" stroke-width="2" stroke-linecap="round"/><rect x="2" y="32" width="16" height="7" rx="1" fill="${GR}"/>`,
/* 21 le Monde : couronne de laurier autour d'une étoile */
`<ellipse cx="20" cy="21" rx="11" ry="15" fill="none" stroke="${VE}" stroke-width="2"/>${Array.from({length:18},(_,i)=>{const a=i*20*Math.PI/180,x=20+11*Math.sin(a),y=21-15*Math.cos(a),t=Math.atan2(15*Math.sin(a),11*Math.cos(a))*180/Math.PI;return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.2" ry="1.5" transform="rotate(${(t+(i%2?35:-35)).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${i%2?VE:'#4fa25a'}"/>`;}).join('')}<path d="M18 6h4M18 36h4" stroke="${RO}" stroke-width="3"/>${etoile(20,21,7,3,5,VI)}<g fill="${OR}"><circle cx="4" cy="4" r="2.4"/><circle cx="36" cy="4" r="2.4"/><circle cx="4" cy="37" r="2.4"/><circle cx="36" cy="37" r="2.4"/></g>`];
const artSVG=r=>`<svg class="tt-art" viewBox="0 0 40 40" aria-hidden="true">${ART[r]}</svg>`;
function cardHTML(c,cls='',attr=''){
  const tag=/data-k=/.test(attr)?'button':'div';
  let inner,k='card';
  if(c.s===5){k+=' tt-at tt-exc tt-bout';inner=`<span class="r">★</span>${artSVG(0)}<span class="tt-nom">${NOMS[0]}</span>`;}
  else if(c.s===4){k+=' tt-at'+(isBout(c)?' tt-bout':'');inner=`<span class="r">${c.r}</span>${artSVG(c.r)}<span class="tt-nom">${NOMS[c.r]}</span>`;}
  else{if(c.s===1||c.s===2)k+=' red';const r=RL[c.r]||c.r;inner=`<span class="r">${r}</span><span class="s1">${SU[c.s]}</span><span class="s2">${SU[c.s]}</span>`;}
  const lab=nomCarte(c).replace(/^(le |la |l’)/,'').replace(/^./,m=>m.toUpperCase());
  const lab2=c.s===4?`${lab}, ${NOMS[c.r]}`:lab;
  return `<${tag} class="${k} ${cls}" ${attr} aria-label="${lab2}" title="${lab2}">${inner}</${tag}>`;
}
function sortHand(h){
  const o=c=>c.s===5?-1:c.s===4?0:[0,1,3,2].indexOf(c.s)+1;
  return h.slice().sort((a,b)=>o(a)-o(b)||b.r-a.r);
}
const spot=(p,rx,ry)=>{const i=(p-M.base+R.n)%R.n,a=(90-i*360/R.n)*Math.PI/180;return[50+rx*Math.cos(a),50+ry*Math.sin(a)];};
function render(){
  if(!G)return;
  const n=R.n,V=G.viewer;
  /* table : places autour, pli au centre */
  let t='';
  for(let p=0;p<n;p++){
    const[x,y]=spot(p,40,38);
    const turn=(G.phase==='bid'&&G.bidder===p)||((G.phase==='play'&&G.turn===p)||((G.phase==='call'||G.phase==='ecart')&&G.taker===p));
    let sub='';
    if(G.phase==='bid'&&G.bids[p]!==null)sub=`<span class="tt-sub">${G.bids[p]?CONTRAT[G.bids[p]]:'Passe'}</span>`;
    else if(p===G.taker)sub=`<span class="tt-sub att">Preneur · ${CONTRAT[G.contrat]}</span>`;
    else if(p===G.partner&&(G.revealed||G.phase==='end'))sub='<span class="tt-sub att">Partenaire</span>';
    t+=`<div class="tt-seat" style="left:${x}%;top:${y}%"><span class="nm${turn?' turn':''}">${esc(nm(p))}${M.dealer===p?' · donne':''}</span>${sub}<span class="tt-nb">${G.hands[p].length} cartes</span></div>`;
  }
  for(const x of G.trick){const[a,b]=spot(x.p,17,20);t+=cardHTML(x.c,'',`style="left:${a}%;top:${b}%"`);}
  if(G.phase==='bid'||G.phase==='call'||G.phase==='redeal')t+=`<div class="tt-chien" aria-label="Le chien">${'<div class="tt-back"></div>'.repeat(G.chien.length)}</div>`;
  if(G.phase==='chien')t+=`<div class="tt-chien" aria-label="Le chien">${sortHand(G.chien).map(c=>cardHTML(c)).join('')}</div>`;
  $('tt-table').innerHTML=t;
  $('tt-msg').textContent=msg;
  /* main du joueur qui regarde l'écran */
  let me='';
  if(V>=0){
    const hand=sortHand(G.hands[V]);
    const myTurn=G.phase==='play'&&G.turn===V&&!G.trickDone;
    const L=myTurn?legal(G.hands[V],G.trick,ctx()):[];
    const ec=G.phase==='ecart'&&G.taker===V;
    const cs=hand.map(c=>{
      if(ec){const s=sel.some(x=>same(x,c)),nw=G.chien.some(x=>same(x,c));return cardHTML(c,(s?'sel ok':'ok')+(nw?' tt-new':''),`data-k="${key(c)}" aria-pressed="${s}"`);}
      if(myTurn){const ok=L.some(x=>same(x,c));return cardHTML(c,ok?'ok':'no',ok?`data-k="${key(c)}"`:'');}
      return cardHTML(c);
    });
    const W=$('tt-me').clientWidth||600,cw=parseFloat(getComputedStyle(root).getPropertyValue('--cw'))||52;
    const two=cs.length>9&&(W-cw)/(cs.length-1)<cw*.5;
    const rows=two?[cs.slice(0,Math.ceil(cs.length/2)),cs.slice(Math.ceil(cs.length/2))]:[cs];
    me=rows.map(r=>`<div class="b-hand" style="--n:${r.length}">${r.join('')}</div>`).join('');
  }else if(G.cover<0&&G.phase!=='end')me=`<div class="b-hand" style="justify-content:center;align-items:center;color:var(--mut);font-weight:700">Main cachée</div>`;
  $('tt-me').innerHTML=me;
  /* écran caché entre deux joueurs humains */
  const cv=$('tt-cover');
  cv.hidden=G.cover<0;
  if(G.cover>=0)cv.innerHTML=`<div class="big">Au tour de ${esc(nm(G.cover))}</div><p>Passez l’appareil à ${esc(nm(G.cover))}. Les autres ne regardent pas.</p><button class="btn" id="tt-voir">Voir ma main</button>`;
  /* scores */
  $('tt-score').innerHTML=R.seats.map((s,p)=>`<div${G.taker===p&&G.phase!=='bid'?' class="att"':''}><span>${esc(s.nom)}</span><b>${M.score[p]}</b></div>`).join('');
  /* informations */
  let info='';
  const S=nm;
  if(G.phase==='bid'||G.phase==='redeal'){
    info=`<div class="big">Enchères</div>Chacun parle une fois, en commençant à droite du donneur. Il faut annoncer plus haut que le précédent ou passer.`;
    info+=`<ul class="b-hist">${G.bids.map((b,p)=>b===null?'':`<li>${esc(S(p))} : ${b?CONTRAT[b]:'passe'}</li>`).join('')}</ul>`;
    if(G.bidder>=0&&!human(G.bidder))info+=`<br>${esc(S(G.bidder))} réfléchit…`;
  }else if(G.phase==='call'){
    info=`<div class="big">Appel du roi</div>${esc(S(G.taker))} ${vb(G.taker,'choisit','choisissez')} le roi appelé. Celui qui l’a joue avec ${vb(G.taker,'le preneur','vous')}, sans le dire, jusqu’à ce que la carte tombe.`;
  }else if(G.phase==='chien'){
    info=`<div class="big">Le chien</div>Le chien est montré à tous, puis ${esc(S(G.taker))} ${vb(G.taker,'le prend','le prenez')} et ${vb(G.taker,'écarte','écartez')} autant de cartes.`;
  }else if(G.phase==='ecart'){
    const k=G.chien.length;
    info=`<div class="big">L’écart</div>`+(G.taker===V?`Choisissez ${k} cartes à mettre de côté (${sel.length}/${k}). Ni roi ni bout ; un atout seulement si vous n’avez plus assez d’autres cartes. Les cartes du chien sont entourées de bleu.`:`${esc(S(G.taker))} fait son écart…`);
  }else if(G.phase==='play'){
    info=`<div class="big">${CONTRAT[G.contrat]} de ${esc(S(G.taker))}</div>`;
    if(G.called)info+=`Carte appelée : ${nomCarte(G.called)}${G.revealed?(G.partner>=0?` (partenaire : ${esc(S(G.partner))})`:' (au chien : le preneur joue seul)'):' (partenaire encore inconnu)'}.<br>`;
    info+=`Pli ${Math.min(G.trickNo+1,CFG[n].main)} sur ${CFG[n].main}.`;
    if(G.poignees.length)info+=`<br>Poignées : ${G.poignees.map(x=>`${esc(S(x.p))} ${POI[x.lv]}`).join(', ')}.`;
    if(G.turn===V&&!G.trickDone)info+='<br>À vous de jouer : les cartes jouables sont levées.';
  }else if(G.phase==='end'){
    const r=G.res;
    info=`<div class="big">${M.over?'Partie terminée':'Donne terminée'}</div>`;
    info+=`${CONTRAT[G.contrat]} de ${esc(S(G.taker))}${G.partner>=0?` avec ${esc(S(G.partner))}`:R.n===5?' (seul)':''} : ${String(r.pts).replace('.',',')} points avec ${r.bouts} bout${r.bouts>1?'s':''}, il en fallait ${r.need}. ${r.made?'Contrat réussi':'Contrat chuté'} de ${r.diff}.`;
    info+=`<table class="tt-res"><tbody><tr><td>Contrat (25 + ${r.diff}) × ${r.mult}</td><td class="n">${r.made?'':'−'}${r.base}</td></tr>`;
    if(r.pab)info+=`<tr><td>Petit au bout (${r.pab>0?'attaque':'défense'})</td><td class="n">${r.pab>0?'+':'−'}${Math.abs(r.pab)}</td></tr>`;
    if(r.poi)info+=`<tr><td>Poignée${G.poignees.length>1?'s':''}</td><td class="n">${r.made?'+':'−'}${r.poi}</td></tr>`;
    if(r.chelem)info+=`<tr><td>Chelem (${r.chelem>0?'attaque':'défense'})</td><td class="n">${r.chelem>0?'+':'−'}${Math.abs(r.chelem)}</td></tr>`;
    info+=`<tr><td><b>Par défenseur</b></td><td class="n"><b>${r.X>0?'−':'+'}${Math.abs(r.X)}</b></td></tr></tbody></table>`;
    info+=R.seats.map((s,p)=>`${esc(s.nom)} ${r.delta[p]>0?'+':''}${r.delta[p]}`).join(' · ');
    if(G.ecart.length&&G.contrat<=2)info+=`<br>Écart : ${G.ecart.map(c=>nomCarte(c)).join(', ')}.`;
    else if(G.contrat>=3)info+=`<br>Chien : ${G.chien.map(c=>nomCarte(c)).join(', ')}.`;
  }
  $('tt-info').innerHTML=info;
  /* boutons */
  let b='';
  if(G.phase==='bid'&&G.bidder===V&&V>=0){
    b=[1,2,3,4].filter(v=>v>G.best).map(v=>`<button class="btn" data-bid="${v}">${CONTRAT[v]}</button>`).join('')+`<button class="btn alt" data-bid="0">Passer</button>`;
  }else if(G.phase==='call'&&G.taker===V&&V>=0){
    b=appelables(G.hands[V]).map(c=>`<button class="btn" data-call="${key(c)}">${nomRang(c.r)[0].toUpperCase()+nomRang(c.r).slice(1)} ${SU[c.s]}</button>`).join('');
  }else if(G.phase==='ecart'&&G.taker===V&&V>=0){
    const ok=ecartOK(G.hands[V],sel,G.chien.length);
    b=`<button class="btn" data-ecart="1"${ok?'':' disabled'}>Valider l’écart (${sel.length}/${G.chien.length})</button>`;
  }else if(G.phase==='play'&&G.turn===V&&V>=0&&!G.trickDone&&G.first[V]&&!G.poiDone[V]){
    const lv=niveauPoignee(G.hands[V],n);
    if(lv>=0)b=`<button class="btn alt" data-poi="1">Annoncer une poignée ${POI[lv]} (${CFG[n].poi[lv]} atouts)</button>`;
  }else if(G.phase==='end')b=M.over?'<button class="btn" id="tt-again">Rejouer une partie</button>':'<button class="btn" id="tt-next">Donne suivante</button>';
  $('tt-bid').innerHTML=b;
  $('tt-log').innerHTML=M.log.length?M.log.map(l=>`<tr><td>${esc(l.t)}<br><small>${l.label}</small></td><td class="n">${l.delta.map(d=>d>0?'+'+d:d).join(' / ')}</td></tr>`).join(''):'<tr><td>Aucune pour l’instant.</td></tr>';
}

/* ---- gestes ---- */
const findCard=(h,k)=>h.find(c=>key(c)===k);
$('tt-me').addEventListener('click',e=>{
  const el=e.target.closest('[data-k]');if(!el||!G)return;
  const V=G.viewer,c=findCard(G.hands[V]||[],el.dataset.k);if(!c)return;
  if(G.phase==='ecart'&&G.taker===V){
    const i=sel.findIndex(x=>same(x,c));
    if(i>=0)sel.splice(i,1);else if(sel.length<G.chien.length)sel.push(c);
    render();return;
  }
  if(G.phase==='play'&&G.turn===V&&!G.trickDone&&legal(G.hands[V],G.trick,ctx()).some(x=>same(x,c))){
    clearTimeout(timer);doPlay(V,c);done(V);
  }
});
$('tt-bid').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!G)return;
  if(b.id==='tt-next'){M.dealer=(M.dealer+1)%R.n;deal();step();return;}
  if(b.id==='tt-again'){newGame();return;}
  const V=G.viewer;
  if(b.dataset.bid!==undefined&&G.phase==='bid'&&G.bidder===V){doBid(V,+b.dataset.bid);done(V);}
  else if(b.dataset.call&&G.phase==='call'&&G.taker===V){doCall(findCard(appelables(G.hands[V]),b.dataset.call));done(V);}
  else if(b.dataset.ecart&&G.phase==='ecart'&&G.taker===V&&ecartOK(G.hands[V],sel,G.chien.length)){doEcart(sel.slice());sel=[];done(V);}
  else if(b.dataset.poi&&G.phase==='play'&&G.turn===V){doPoignee(V);render();}
});
$('tt-zone').addEventListener('click',e=>{
  if(e.target.id!=='tt-voir'||!G)return;
  G.viewer=G.cover;G.cover=-1;render();
});
let rz=0;window.addEventListener('resize',()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{if(G&&!$('tt-zone').hidden)render();});});

/* ---- début et fin de partie ---- */
const showSetup=on=>{
  $('tt-setup').hidden=!on;$('tt-zone').hidden=on;
  $('tt-cancel').hidden=!(on&&G&&M&&!M.over);
  if(on)clearTimeout(timer);else if(pend)later(pend,300);
};
function newGame(){
  clearTimeout(timer);pend=null;
  const n=+root.querySelector('input[name="tt-n"]:checked').value;
  const seats=reg.seats.slice(0,n).map((s,i)=>({nom:(s.nom||'').trim()||(s.h?'Joueur '+(i+1):BOTS[i%4]),h:s.h}));
  if(!seats.some(s=>s.h)){$('tt-err').textContent='Il faut au moins un joueur humain.';return;}
  if(new Set(seats.map(s=>s.nom)).size<n){$('tt-err').textContent='Donnez un nom différent à chaque place.';return;}
  $('tt-err').textContent='';
  reg.n=n;reg.tours=$('tt-tours').value;
  try{localStorage.setItem(REG,JSON.stringify(reg));}catch(e){}
  R={n,seats};
  const tours=+reg.tours;
  M={score:Array(n).fill(0),dealer:Math.random()*n|0,donnes:0,max:tours*n,log:[],over:false,base:seats.findIndex(s=>s.h)};
  G=null;
  $('tt-mode').textContent=`Tarot à ${n} · ${tours?`${tours*n} donnes`:'sans fin'}`;
  showSetup(false);
  deal();step();
}
$('tt-start').addEventListener('click',newGame);
$('tt-cancel').addEventListener('click',()=>showSetup(false));
$('tt-new').addEventListener('click',()=>showSetup(true));

/* ---- essais : parties jouées par l'ordinateur seul, sans affichage ---- */
window.__tarot={cardHTML,legal,trickWin,evalHand,botEcart,ecartOK,appelables,demi,newDeck,
  sim(n,donnes){
    const sv={R,M,G};
    R={n,seats:Array.from({length:n},(_,i)=>({nom:'J'+i,h:false}))};
    M={score:Array(n).fill(0),dealer:0,donnes:0,max:0,log:[],over:false,base:0};
    const stats={donnes:0,redeal:0,reussies:0,erreurs:[],contrats:[0,0,0,0,0],pab:0,poignees:0,chelems:0};
    try{
      for(let d=0;d<donnes;d++){
        deal();
        let guard=0;
        while(G.phase!=='end'&&guard++<500){
          if(G.phase==='redeal'){stats.redeal++;M.dealer=(M.dealer+1)%n;deal();continue;}
          if(G.trickDone){closeTrick();continue;}
          if(G.phase==='chien'){takeChien();continue;}
          const a=actor();
          if(G.phase==='play'&&!(G.first[a]&&!G.poiDone[a]&&niveauPoignee(G.hands[a],n)>=0)){
            const c=botPlay(a);
            if(!legal(G.hands[a],G.trick,ctx()).some(x=>same(x,c)))stats.erreurs.push('coup illégal');
          }
          if(G.phase==='ecart'){const e=botEcart(G.hands[a],G.chien.length);if(!ecartOK(G.hands[a],e,G.chien.length))stats.erreurs.push('écart illégal');}
          botAct(a);
        }
        const all=[...G.won.flat(),...G.ecart,...(G.contrat===4?G.chien:[])];
        if(all.length!==78)stats.erreurs.push('cartes : '+all.length);
        if(G.res.delta.reduce((s,x)=>s+x,0)!==0)stats.erreurs.push('somme non nulle');
        if(all.reduce((s,c)=>s+demi(c),0)!==182)stats.erreurs.push('points');
        stats.donnes++;stats.contrats[G.contrat]++;if(G.res.made)stats.reussies++;if(G.res.pab)stats.pab++;stats.poignees+=G.poignees.length;if(G.res.chelem)stats.chelems++;
        M.dealer=(M.dealer+1)%n;
      }
    }catch(e){stats.erreurs.push(String(e&&e.stack||e));}
    stats.score=M.score;
    ({R,M,G}=sv);
    return stats;
  }};
}
}
