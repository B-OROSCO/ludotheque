{
/* Piments : version originale sur la mécanique de 6 qui prend !
   104 cartes numérotées, chacune avec 1 à 7 piments (points de pénalité).
   Chacun pose une carte en secret, on les révèle et on les range par ordre croissant au bout des quatre rangées.
   La sixième carte d'une rangée ramasse les cinq autres. Contre l'ordinateur, à plusieurs sur un écran
   (écran caché pendant le choix) ou à distance, chacun son appareil (reseau.js, 2 à 8 joueurs). */
const css=`
#sq-app{--cw:72px;--sq-bd:#7a1f2b}
.sq-head{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:space-between;margin-bottom:10px}
.sq-head .q-status{margin:0;min-height:0;font-size:clamp(17px,2.2vw,22px);flex:1 1 260px}
.sq-score{display:flex;flex-wrap:wrap;gap:6px}
.sq-pl{display:flex;align-items:center;gap:6px;background:var(--bg);border:1px solid var(--line);border-radius:999px;padding:3px 10px 3px 8px;font-weight:800;font-size:14px;white-space:nowrap}
.sq-pl.on{box-shadow:inset 0 0 0 2px var(--ink)}
.sq-pl.ok::after{content:"✓";color:#2e7d32}
.sq-pl small{color:var(--mut);font-weight:700}
.sq-pl .sq-pt{background:#fff3e0;color:#7a1f2b;border:1px solid #f0c9a0;border-radius:999px;padding:0 8px;font-size:13px}
.sq-main{display:flex;gap:clamp(12px,2vw,28px);align-items:flex-start;justify-content:center}
.sq-main.col{flex-direction:column;align-items:center}
.sq-table{background:radial-gradient(ellipse at 50% 35%,#a8323e,var(--sq-bd) 75%);border-radius:22px;padding:calc(var(--cw)*.16);box-shadow:inset 0 -6px 0 #0003,0 14px 24px -14px #0008;flex:none}
.sq-rows{display:grid;gap:calc(var(--cw)*.12)}
.sq-row{display:flex;align-items:center;gap:calc(var(--cw)*.08);border:0;background:#0000002e;border-radius:calc(var(--cw)*.16);padding:calc(var(--cw)*.07);font:inherit;color:#fff;cursor:default;text-align:left}
.sq-row.pick{cursor:pointer;background:#ffd23f55;box-shadow:0 0 0 3px #ffd23f}
.sq-row.pick:hover{background:#ffd23f88}
.sq-row.hot{box-shadow:0 0 0 3px #fff}
.sq-rp{width:calc(var(--cw)*.5);text-align:center;font:800 calc(var(--cw)*.2)/1.05 Nunito,sans-serif;flex:none}
.sq-rp b{display:block;font-size:calc(var(--cw)*.3)}
.sq-rp svg{width:calc(var(--cw)*.22);height:calc(var(--cw)*.34)}
.sq-pt svg{width:10px;height:15px;vertical-align:-3px;margin-left:2px}
.sq-slot{width:var(--cw);height:calc(var(--cw)*1.4);border-radius:calc(var(--cw)*.12);border:2px dashed #ffffff40;flex:none;box-sizing:border-box}
.sq-slot.six{border-color:#ffd23f;display:grid;place-items:center;color:#ffd23f;font:800 calc(var(--cw)*.34)/1 "Baloo 2",sans-serif;opacity:.85}
.sq-c{width:var(--cw);height:calc(var(--cw)*1.4);border-radius:calc(var(--cw)*.12);background:#fffaf0;color:#2a1a12;box-shadow:0 2px 4px #0005;position:relative;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(var(--cw)*.06) 0 calc(var(--cw)*.08);box-sizing:border-box;user-select:none;-webkit-user-select:none;overflow:hidden;font-family:Nunito,sans-serif}
.sq-c::before{content:"";position:absolute;left:0;right:0;top:0;height:36%;background:var(--pc,#f3e6cf)}
.sq-c.p2{--pc:#bfe3c6}.sq-c.p3{--pc:#ffe08a}.sq-c.p5{--pc:#ffb48a}.sq-c.p7{--pc:#ff7b7b}
.sq-c>*{position:relative}
.sq-pp{display:flex;flex-wrap:wrap;justify-content:center;gap:0 1px;width:86%;min-height:30%}
.sq-pp svg{width:calc(var(--cw)*.17);height:calc(var(--cw)*.26)}
.sq-c b{font:800 calc(var(--cw)*.52)/1 "Baloo 2",Nunito,sans-serif;letter-spacing:-.02em}
.sq-c.p7 b{color:#c1121f}
.sq-c i{font-style:normal;font-weight:800;font-size:calc(var(--cw)*.16);color:#8a6b55;line-height:1}
.sq-c.p5 .sq-pp svg{width:calc(var(--cw)*.14)}.sq-c.p7 .sq-pp{width:66%}.sq-c.p7 .sq-pp svg{width:calc(var(--cw)*.13)}
.sq-c.new{box-shadow:0 0 0 3px #ffd23f,0 2px 4px #0005}
.sq-played{display:flex;flex-wrap:wrap;gap:calc(var(--cw)*.1);justify-content:center;align-items:flex-end;margin-top:calc(var(--cw)*.14);min-height:calc(var(--cw)*.98 + 18px)}
.sq-pc{display:flex;flex-direction:column;align-items:center;gap:2px;color:#fff;font-size:12px;font-weight:800;max-width:calc(var(--cw)*1.2)}
.sq-pc span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.sq-pc .sq-c{--cw:calc(var(--cw-p))}
.sq-pc.done{opacity:.35}.sq-pc.cur .sq-c{box-shadow:0 0 0 3px #ffd23f}
.sq-back{width:var(--cw-p);height:calc(var(--cw-p)*1.4);border-radius:calc(var(--cw-p)*.12);background:repeating-linear-gradient(45deg,#3d0f15 0 5px,#5a1720 5px 10px);box-shadow:inset 0 0 0 2px #ffd23f88}
.sq-reg{display:none}
.sq-main.cote .sq-table{display:flex;align-items:flex-start}
.sq-main.cote .sq-played{flex-direction:column;flex-wrap:wrap;align-content:flex-start;justify-content:flex-start;margin:0 0 0 calc(var(--cw)*.14);min-height:0;max-height:calc(var(--cw)*6.6);gap:4px 8px}
.sq-main.cote .sq-played:empty{display:none}
.sq-side{display:flex;flex-direction:column;gap:8px;align-items:center;min-width:0}
.sq-hand{display:grid;grid-template-columns:repeat(var(--hc,10),var(--cw));gap:calc(var(--cw)*.1);justify-content:center}
.sq-hand .sq-c{cursor:pointer;transition:transform .12s}
.sq-hand .sq-c:hover{transform:translateY(-3px)}
.sq-hand .sq-c.sel{transform:translateY(-8px);box-shadow:0 0 0 3px #ffd23f,0 8px 12px #0006}
.sq-hand .sq-c.dim{filter:brightness(.8);cursor:default;transform:none}
.sq-hand .sq-c.chosen{box-shadow:0 0 0 3px #2e7d32,0 2px 4px #0005}
.sq-cover{display:grid;place-items:center;gap:8px;text-align:center;background:var(--bg);border:1px solid var(--line);border-radius:16px;padding:16px 22px;min-height:calc(var(--cw)*1.4)}
.sq-act{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;min-height:42px;align-items:center}
.sq-hint{font-size:14px;color:var(--mut);font-weight:700;text-align:center}
#sq-app .ctl{margin-top:14px;justify-content:center}
.view.jeu #sq-app .ctl{margin-top:8px}
.view.jeu #sq-app .q-legend{display:none}
 @media(max-height:520px),(max-width:700px){
.view.jeu #sq-app .sq-reg{display:inline-flex;font-size:13px;padding:3px 10px;min-height:0}
.view.jeu #sq-app:not(.reg) .ctl{display:none}
.view.jeu #sq-app .sq-pl{font-size:12px;padding:1px 6px}
.view.jeu #sq-app .sq-head{gap:4px 8px}}
 @media(max-height:520px){
.view.jeu #sq-app .sq-head{margin-bottom:4px;flex-wrap:nowrap}
.view.jeu #sq-app .sq-head .q-status{font-size:15px;flex:1 1 auto}
.view.jeu #sq-app .sq-pl{font-size:12px;padding:1px 6px}
.view.jeu #sq-app .ctl{margin-top:4px;gap:4px 6px}
.view.jeu #sq-app .ctl select,.view.jeu #sq-app .ctl .btn{font-size:13px;padding:4px 10px;min-height:0}
.view.jeu #sq-app .ctl .chk{font-size:13px}
.view.jeu #sq-app .sq-main.col .sq-played{margin-top:4px;min-height:0}}
.bsq{background:#7a1f2b}.lsq{background:#7a1f2b}
.sq-tele{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;margin:18px 0 0;padding:14px 16px;border-radius:14px;background:#2a0f14;color:#fbf2ea}
.sq-tele svg{width:40px;flex:none;color:#ffd23f}.sq-tele p{flex:1 1 300px;margin:0;font-size:15px}
.sq-tele a.btn{text-decoration:none;display:inline-flex;align-items:center;background:#ffd23f;color:#3a2400}.sq-tele a.btn.alt{background:transparent;color:#fbf2ea}
.view.jeu .sq-tele{display:none}`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));

/* ---------- règles ---------- */
const PEN=c=>c===55?7:c%11===0?5:c%10===0?3:c%5===0?2:1;
const rowPen=r=>r.reduce((a,c)=>a+PEN(c),0);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const BOTS=['Lou','Malo','Inès','Gaspard','Rita','Yuna','Basile','Zoé','Nino'];
const CHILI='<svg viewBox="0 0 10 16" aria-hidden="true"><path d="M5.2 4.2c-.3-1.4.2-2.6 1.5-3.4" stroke="#2d6a4f" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M3 4.6c1.2-1.2 3.6-1.1 4.4.4.8 1.6.3 4.6-1.2 7.2-1 1.7-2.6 2.9-4.2 3.3.9-1.4 1.1-3 .9-4.6C2.7 8.7 1.9 6 3 4.6z" fill="#d62828"/><path d="M4.1 5.6c-.4 1-.2 2.2.1 3.2" stroke="#ff9e9e" stroke-width=".9" fill="none" stroke-linecap="round"/></svg>';
const cardH=(c,cls,attr)=>`<div class="sq-c p${PEN(c)}${cls?' '+cls:''}" ${attr||''} aria-label="${c}, ${PEN(c)} piment${PEN(c)>1?'s':''}"><span class="sq-pp">${CHILI.repeat(PEN(c))}</span><b>${c}</b><i>${PEN(c)}</i></div>`;

/* rangée où va une carte : celle dont la dernière carte est la plus forte tout en restant plus faible (-1 : aucune) */
function rowFor(rows,c){let best=-1;rows.forEach((r,i)=>{const e=r[r.length-1];if(e<c&&(best<0||e>rows[best][rows[best].length-1]))best=i;});return best;}
const cheapestRow=rows=>{let b=0;rows.forEach((r,i)=>{const d=rowPen(r)-rowPen(rows[b]);if(d<0||(d===0&&r.length<rows[b].length))b=i;});return b;};

/* ---------- ordinateur ---------- */
function binomGE(k,need,q){ // P(au moins need succès sur k essais de probabilité q)
  if(need<=0)return 1;if(need>k)return 0;
  let p=0,t=Math.pow(1-q,k);
  for(let i=0;i<=k;i++){if(i>=need)p+=t;t=t*(k-i)/(i+1)*q/(1-q||1e-9);}
  return Math.min(1,p);
}
function aiCard(p){
  const hand=G.hands[p];
  if(G.lvl==='facile'&&Math.random()<.45)return hand[Math.random()*hand.length|0];
  const known=new Set(hand.concat(...G.rows));for(const c of G.seen)known.add(c);
  const unk=[];for(let c=1;c<=G.max;c++)if(!known.has(c))unk.push(c);
  const others=G.n-1,q=Math.min(.95,others/Math.max(1,unk.length));
  let best=null,bc=1e9;
  for(const c of hand){
    const r=rowFor(G.rows,c);let cost;
    if(r<0){
      const lower=unk.filter(x=>x<c).length;
      cost=rowPen(G.rows[cheapestRow(G.rows)])+.4-Math.min(.6,lower*q*.15);
    }else{
      const row=G.rows[r],e=row[row.length-1],need=5-row.length;
      const k=unk.filter(x=>x>e&&x<c).length;
      const pr=binomGE(k,need,q);
      cost=pr*(rowPen(row)+1.2*need+.5)+(c-e)*.012;
      if(need>0&&k===0)cost-=.2; // carte collée à la rangée : sûre
    }
    cost+=Math.random()*.05;
    if(cost<bc){bc=cost;best=c;}
  }
  return best;
}

/* ---------- état ---------- */
const root=document.getElementById('sq-app');
root.innerHTML=`<div class="sq-head"><div class="q-status" id="sq-status" aria-live="polite"></div><div class="sq-score" id="sq-score"></div><button class="btn alt sq-reg" data-a="reg" aria-expanded="false">Réglages</button></div>
  <div class="sq-main" id="sq-main">
    <div class="sq-table"><div class="sq-rows" id="sq-rows"></div><div class="sq-played" id="sq-played"></div></div>
    <div class="sq-side"><div id="sq-hand"></div><div class="sq-act" id="sq-act"></div></div>
  </div>
  <div class="ctl">
    <select id="sq-mode" aria-label="Adversaires"><option value="ia">Contre l’ordinateur</option><option value="duo">À plusieurs sur cet écran</option><option value="net">À distance, chacun son appareil</option></select>
    <select id="sq-n" aria-label="Nombre de joueurs"></select>
    <select id="sq-h" aria-label="Joueurs humains"></select>
    <select id="sq-lvl" aria-label="Niveau"><option value="malin">Ordinateur malin</option><option value="facile">Ordinateur facile</option></select>
    <label class="chk"><input type="checkbox" id="sq-tac"> Toutes les cartes connues</label>
    <label class="chk"><input type="checkbox" id="sq-one"> Une seule manche</label>
    <button class="btn" id="sq-new">Nouvelle partie</button>
  </div>
  <div id="sq-net" hidden></div>
  <p class="q-legend">La partie s’arrête dès qu’un joueur atteint 66 piments ; celui qui en a le moins gagne. Cartes à 1 piment : crème ; 2 : vert ; 3 : jaune ; 5 : orange ; 7 : rouge (le 55).</p>`;
const $=id=>document.getElementById(id);
let G=null,net=null,sel=null,shown=-1,gen=0,fast=false,replay=false;
const salle=()=>$('sq-mode').value==='net'&&net&&net.salle;
const later=(f,ms)=>{if(fast)return f();const g=gen;setTimeout(()=>{if(g===gen)f();},ms);};

function fillSelects(){
  const m=$('sq-mode').value,cur=+$('sq-n').value||4,curH=+$('sq-h').value||2;
  const max=m==='net'?8:10;
  $('sq-n').innerHTML=Array.from({length:max-1},(_,i)=>i+2).map(n=>`<option value="${n}"${n===Math.min(cur,max)?' selected':''}>${n} joueurs</option>`).join('');
  const n=+$('sq-n').value,hm=Math.min(n,6);
  $('sq-h').innerHTML=Array.from({length:hm-1},(_,i)=>i+2).map(h=>`<option value="${h}"${h===Math.min(curH,hm)?' selected':''}>${h} à l’écran${h<n?' + '+(n-h)+' ordi.':''}</option>`).join('');
  $('sq-h').hidden=m!=='duo';
  $('sq-lvl').hidden=m==='net'||(m==='duo'&&+$('sq-h').value>=n);
}
fillSelects();

/* G : n joueurs, kind[p] 'h' (ici), 'ia', 'r' (à distance) */
function newMatch(o){
  gen++;
  G={n:o.n,kind:o.kind,names:o.names,max:o.tac?o.n*10+4:104,tac:!!o.tac,one:!!o.one,lvl:o.lvl||'malin',
    scores:Array(o.n).fill(0),m:0,rows:[[],[],[],[]],hands:[],picks:[],taken:[],seen:[],
    phase:'wait',k:0,queue:[],qi:0,chooser:-1,buf:{},rbuf:{},last:null,log:'',over:false};
}
function makeDeck(){const d=[];for(let c=1;c<=G.max;c++)d.push(c);return shuffle(d);}
function startRound(deck){
  gen++;
  G.m++;G.k=0;sel=null;shown=-1;
  G.hands=[];for(let p=0;p<G.n;p++)G.hands.push(deck.slice(p*10,p*10+10).sort((a,b)=>a-b));
  G.rows=[0,1,2,3].map(i=>[deck[G.n*10+i]]);
  G.seen=G.rows.map(r=>r[0]);G.taken=Array(G.n).fill(0);G.log='';G.last=null;
  startTurn();
}
function startTurn(){
  G.phase='pick';G.picks=Array(G.n).fill(null);G.queue=[];G.qi=0;G.chooser=-1;sel=null;shown=-1;
  for(let p=0;p<G.n;p++)if(G.kind[p]==='ia')G.picks[p]=aiCard(p);
  pullBuf();render();checkAll();
}
const key=p=>G.m+'-'+G.k+'-'+p;
function pullBuf(){for(let p=0;p<G.n;p++){const c=G.buf[key(p)];if(G.picks[p]==null&&c!=null&&G.hands[p].includes(c))G.picks[p]=c;}}
function pick(p,c){if(G.phase!=='pick'||G.picks[p]!=null||!G.hands[p].includes(c))return;G.picks[p]=c;render();checkAll();}
function checkAll(){
  if(G.phase!=='pick'||G.picks.some(c=>c==null))return;
  G.queue=G.picks.map((c,p)=>({c,p})).sort((a,b)=>a.c-b.c);
  for(const {c,p} of G.queue){G.hands[p]=G.hands[p].filter(x=>x!==c);G.seen.push(c);}
  G.phase='reveal';G.qi=0;G.log='';render();
  later(step,900);
}
function step(){
  if(G.qi>=G.queue.length){
    G.k++;
    if(G.hands[0].length)later(startTurn,700);
    else later(endRound,600);
    return;
  }
  const {c,p}=G.queue[G.qi];
  const r=rowFor(G.rows,c);
  if(r<0){
    const pre=G.rbuf[key(p)];
    if(pre!=null)return take(p,c,pre);
    if(G.kind[p]==='ia')return take(p,c,cheapestRow(G.rows));
    G.phase='choose';G.chooser=p;render();return; // le joueur choisit la rangée
  }
  if(G.rows[r].length>=5)return take(p,c,r,true);
  G.rows[r].push(c);G.last=c;render();G.qi++;later(step,750);
}
function take(p,c,r,six){
  const row=G.rows[r],pts=rowPen(row);
  G.taken[p]+=pts;G.rows[r]=[c];G.last=c;G.phase='reveal';G.chooser=-1;
  G.log=`${nom(p)} ${six?'pose la 6e carte et ramasse':'ramasse'} la rangée : ${pts} piment${pts>1?'s':''}.`;
  render();G.qi++;later(step,1300);
}
function chooseRow(r){ // clic local sur une rangée
  if(G.phase!=='choose'||!canAct(G.chooser))return;
  const p=G.chooser,{c}=G.queue[G.qi];
  const s=salle();if(s)s.envoyer({t:'row',m:G.m,k:G.k,r});
  take(p,c,r);
}
function endRound(){
  for(let p=0;p<G.n;p++)G.scores[p]+=G.taken[p];
  const hi=Math.max(...G.scores);
  G.over=G.one||hi>=66;G.phase=G.over?'over':'end';render();
  if(G.over&&window.Profil){
    const moi=G.names.indexOf('Vous'),lo=Math.min(...G.scores),w=G.scores.filter(x=>x===lo).length;
    Profil.fin('sixquiprend',moi<0?null:G.scores[moi]>lo?'p':w>1?'n':'g',moi<0?{}:{score:G.scores[moi],mieux:'bas',u:'piments'});
  }
}

/* ---------- qui joue ici ---------- */
const me=()=>{const s=salle();return s?s.place:0;};
const canAct=p=>{if(p<0)return false;const s=salle();if(s)return p===s.place;return G.kind[p]==='h';};
const nom=p=>G.names[p];
const humansHere=()=>G.kind.filter(k=>k==='h').length;
function curPicker(){ // à plusieurs sur un écran : premier joueur de l'écran qui n'a pas encore choisi
  if(G.phase!=='pick')return -1;
  if(salle())return G.picks[me()]==null?me():-1;
  for(let p=0;p<G.n;p++)if(G.kind[p]==='h'&&G.picks[p]==null)return p;
  return -1;
}
function winners(){const lo=Math.min(...G.scores);return G.scores.map((s,p)=>s===lo?p:-1).filter(p=>p>=0);}
const verb=(p,a,b)=>nom(p)==='Vous'?a:b;

/* ---------- affichage ---------- */
function render(){
  const s=salle();
  if(!G){
    $('sq-status').textContent=s?'En attente des autres joueurs…':'Créez une partie ou rejoignez-en une avec son code.';
    $('sq-score').innerHTML='';
    $('sq-rows').innerHTML=[0,1,2,3].map(()=>`<div class="sq-row"><span class="sq-rp"><b>0</b></span>${'<span class="sq-slot"></span>'.repeat(5)}<span class="sq-slot six">6</span></div>`).join('');
    $('sq-played').innerHTML='';$('sq-hand').innerHTML='';$('sq-act').innerHTML='';
    $('sq-new').disabled=!!s;fit();return;
  }
  const picker=curPicker(),cover=picker>=0&&!s&&humansHere()>1&&shown!==picker;
  /* joueurs et scores */
  const lo=Math.min(...G.scores);
  $('sq-score').innerHTML=G.names.map((n,p)=>{
    const on=(G.phase==='pick'&&p===picker)||(G.phase==='choose'&&p===G.chooser);
    const ok=G.phase==='pick'&&G.picks[p]!=null;
    const tot=G.scores[p]+(G.phase==='end'||G.phase==='over'?0:G.taken[p]);
    return `<span class="sq-pl${on?' on':''}${ok?' ok':''}">${n}<span class="sq-pt" title="Piments">${tot}${CHILI}</span>${(G.phase==='end'||G.phase==='over')&&G.taken[p]?`<small>+${G.taken[p]}</small>`:''}${G.phase==='over'&&G.scores[p]===lo?' 🏆':''}</span>`;
  }).join('');
  /* rangées */
  const choosing=G.phase==='choose'&&canAct(G.chooser);
  const cur=G.phase==='reveal'||G.phase==='choose'?G.queue[G.qi]:null;
  const hot=cur&&G.phase==='reveal'?rowFor(G.rows,cur.c):-1;
  $('sq-rows').innerHTML=G.rows.map((r,i)=>{
    const slots=[];for(let j=0;j<5;j++)slots.push(r[j]!=null?cardH(r[j],r[j]===G.last?'new':''):'<span class="sq-slot"></span>');
    slots.push('<span class="sq-slot six" title="La 6e carte ramasse la rangée">6</span>');
    const pts=rowPen(r);
    return `<button class="sq-row${choosing?' pick':''}${i===hot?' hot':''}" data-r="${i}" ${choosing?'':'tabindex="-1"'} aria-label="Rangée ${i+1} : ${r.join(', ')} (${pts} piments)${choosing?', la ramasser':''}"><span class="sq-rp"><b>${pts}</b>${CHILI}</span>${slots.join('')}</button>`;
  }).join('');
  /* cartes jouées ce tour */
  let pl='';
  if(G.phase==='reveal'||G.phase==='choose'){
    pl=G.queue.map((q,i)=>`<div class="sq-pc${i<G.qi?' done':''}${i===G.qi?' cur':''}"><span>${nom(q.p)}</span>${i<G.qi?'<div class="sq-back" style="opacity:.4"></div>':cardH(q.c)}</div>`).join('');
  }else if(G.phase==='pick'){
    pl=G.names.map((n,p)=>`<div class="sq-pc"><span>${n}</span>${G.picks[p]!=null?'<div class="sq-back"></div>':'<div class="sq-back" style="opacity:.25"></div>'}</div>`).join('');
  }
  $('sq-played').innerHTML=pl;
  /* main */
  const viewer=s?me():(picker>=0?picker:(humansHere()===1?G.kind.indexOf('h'):-1));
  let hand='',act='';
  if(cover){
    hand=`<div class="sq-cover"><b style="font-size:18px">${nom(picker)} : à vous</b><span class="sq-hint">Passez l’appareil à ${nom(picker)}. Les autres ne regardent pas l’écran.</span><button class="btn" data-a="voir">Je suis ${nom(picker)}, voir mes cartes</button></div>`;
  }else if(viewer>=0&&G.hands[viewer]){
    const h=G.hands[viewer].slice();
    if(G.phase==='pick'&&G.picks[viewer]!=null&&!h.includes(G.picks[viewer]))h.push(G.picks[viewer]);
    const live=G.phase==='pick'&&viewer===picker;
    hand=`<div class="sq-hand" style="--hc:${handCols(h.length)}">${h.sort((a,b)=>a-b).map(c=>cardH(c,(c===sel&&live?'sel':'')+(G.phase==='pick'&&G.picks[viewer]===c?' chosen':'')+(!live?' dim':''),`data-c="${c}" role="button" tabindex="${live?0:-1}"`)).join('')}</div>`;
    if(live)act=sel!=null?`<button class="btn" data-a="jouer">Jouer le ${sel}</button>`:'<span class="sq-hint">Touchez une carte, puis « Jouer ». Un double toucher la joue tout de suite.</span>';
    else if(humansHere()>1&&!s&&G.phase==='pick')hand='';
  }
  if(G.phase==='end'){
    if(s&&s.place!==0)act=`<span class="sq-hint">${s.nom(0)} lance la manche suivante.</span>`;
    else act='<button class="btn" data-a="suite">Manche suivante</button>';
  }else if(G.phase==='over'){
    if(!(s&&s.place!==0))act='<button class="btn" data-a="rejouer">Nouvelle partie</button>';
  }
  $('sq-hand').innerHTML=hand;$('sq-act').innerHTML=act;
  /* message */
  let msg;
  if(G.phase==='pick'){
    if(picker>=0&&!cover)msg=(humansHere()>1&&!s?nom(picker)+' : ':'')+'choisissez une carte à jouer.';
    else if(cover)msg=`Au tour de ${nom(picker)} de choisir sa carte.`;
    else{const w=G.names.filter((n,p)=>G.picks[p]==null);msg='En attente de '+w.join(', ')+'…';}
  }else if(G.phase==='reveal')msg=G.log||'On révèle les cartes et on les range de la plus faible à la plus forte.';
  else if(G.phase==='choose'){
    const c=G.queue[G.qi].c;
    msg=canAct(G.chooser)?`${humansHere()>1&&!s?nom(G.chooser)+' : le ':'Le '}${c} est plus faible que toutes les rangées : choisissez la rangée à ramasser.`:`${nom(G.chooser)} choisit la rangée à ramasser…`;
  }else if(G.phase==='end'){
    msg=`Fin de la manche ${G.m}.`+(G.taken.every(t=>!t)?' Personne n’a ramassé de piments !':'');
  }else{
    const w=winners();
    msg=(G.one?'Fin de la manche. ':'66 piments atteints. ')+(w.length>1?'Égalité entre '+w.map(nom).join(' et ')+' !':`${nom(w[0])} ${verb(w[0],'gagnez','gagne')} avec ${G.scores[w[0]]} piment${G.scores[w[0]]>1?'s':''}.`);
  }
  $('sq-status').textContent=msg;
  $('sq-new').disabled=!!(s&&s.place!==0);
  fit();
}
function handCols(n){const m=$('sq-main');return m.classList.contains('col')?Math.min(n,+m.dataset.hc||10):Math.min(n,+m.dataset.hc||2);}

/* taille des cartes : la plus grande qui tient, plateau et main côte à côte ou l'un sous l'autre */
function fit(){
  const main=$('sq-main');if(!main||!root.offsetParent)return;
  const v=root.closest('.view'),big=v&&v.classList.contains('jeu');
  const W=root.clientWidth||600;
  const band=root.closest('.band.play'),ctl=root.querySelector('.ctl');
  const z=parseFloat(root.style.zoom)||1,rt=root.getBoundingClientRect().top;
  const top=rt-(band?band.getBoundingClientRect().top:0)+(main.getBoundingClientRect().top-rt)/z;
  const bh=band?band.clientHeight-parseFloat(getComputedStyle(band).paddingBottom):innerHeight;
  const H=big?Math.max(200,bh-top-(ctl?ctl.offsetHeight+parseFloat(getComputedStyle(ctl).marginTop):50)-8):Math.max(420,Math.min(innerHeight*.82,900));
  const n=G?G.n:4,nh=G&&G.hands.length?10:0;
  const TW=7.44,TH=6.84; // plateau (4 rangées de 6 places) en largeurs de carte
  let best={cw:0};
  /* A : cartes jouées sous les rangées, main dessous */
  for(const lines of [1,2]){
    const per=Math.ceil(10/lines);
    const cw=Math.min((W-6)/TW,(W-6)/(per*1.1),(H-18-(nh?58:0))/(TH+1.12+(nh?lines*1.5:0)));
    if(cw>best.cw)best={cw,col:true,hc:per,pc:0};
  }
  /* B : cartes jouées en colonne à droite des rangées, main à côté */
  for(const cols of [2,3,4,5]){
    const lines=Math.ceil(10/cols);
    let cw=Math.min((H-8)/TH,(H-58)/(lines*1.5));
    const pc=Math.max(1,Math.ceil(n*(.62*1.4*cw+18)/(TH*cw)));
    cw=Math.min(cw,(W-40-pc*14)/(TW+pc*.78+cols*1.1));
    if(cw>best.cw*1.04)best={cw,col:false,hc:cols,pc};
  }
  const cw=Math.max(28,Math.min(big?132:104,Math.floor(best.cw)));
  root.style.setProperty('--cw',cw+'px');
  root.style.setProperty('--cw-p',Math.max(22,Math.round(cw*.62))+'px');
  main.classList.toggle('col',best.col);main.classList.toggle('cote',!best.col);main.dataset.hc=best.hc;
  const h=main.querySelector('.sq-hand');if(h&&G){const n=h.children.length;h.style.setProperty('--hc',Math.min(n,best.hc));}
}
let fq=0;addEventListener('resize',()=>{cancelAnimationFrame(fq);fq=requestAnimationFrame(fit);});
addEventListener('view',e=>{if(e.detail==='sixquiprend')requestAnimationFrame(fit);});

/* ---------- actions ---------- */
function playSel(){
  const p=curPicker();if(p<0||sel==null)return;
  const c=sel;sel=null;
  const s=salle();
  if(s){G.buf[key(p)]=c;s.envoyer({t:'pick',m:G.m,k:G.k,c});}
  shown=-1;pick(p,c);
}
root.addEventListener('click',e=>{
  const a=e.target.closest('[data-a]');
  if(a){
    const x=a.dataset.a;
    if(x==='reg'){root.classList.toggle('reg');a.setAttribute('aria-expanded',root.classList.contains('reg'));fit();}
    else if(x==='voir'){shown=curPicker();render();}
    else if(x==='jouer')playSel();
    else if(x==='suite')nextRound();
    else if(x==='rejouer')newGame();
    return;
  }
  const c=e.target.closest('#sq-hand .sq-c');
  if(c&&!c.classList.contains('dim')){const v=+c.dataset.c;if(sel===v)playSel();else{sel=v;render();}return;}
  const r=e.target.closest('.sq-row.pick');if(r)chooseRow(+r.dataset.r);
});
root.addEventListener('keydown',e=>{
  const c=e.target.closest&&e.target.closest('#sq-hand .sq-c');
  if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();c.click();}
});
function setup(){
  const m=$('sq-mode').value,n=+$('sq-n').value,lvl=$('sq-lvl').value;
  if(m==='ia'){const b=shuffle(BOTS.slice());newMatch({n,kind:['h'].concat(Array(n-1).fill('ia')),names:['Vous'].concat(b.slice(0,n-1)),tac:$('sq-tac').checked,one:$('sq-one').checked,lvl});}
  else{const h=Math.min(+$('sq-h').value,n),b=shuffle(BOTS.slice());newMatch({n,kind:Array.from({length:n},(_,p)=>p<h?'h':'ia'),names:Array.from({length:n},(_,p)=>p<h?'Joueur '+(p+1):b[p-h]),tac:$('sq-tac').checked,one:$('sq-one').checked,lvl});}
}
function newGame(){
  const s=salle();
  if($('sq-mode').value==='net'){if(s&&s.pret&&s.place===0)hostDeal(true);return;}
  setup();startRound(makeDeck());
}
function nextRound(){
  const s=salle();
  if(s){if(s.place===0)hostDeal(false);return;}
  if(G.over)return newGame();
  startRound(makeDeck());
}
$('sq-new').addEventListener('click',newGame);
$('sq-mode').addEventListener('change',()=>{fillSelects();if($('sq-mode').value==='net'){gen++;G=null;render();}else newGame();});
$('sq-n').addEventListener('change',()=>{fillSelects();if($('sq-mode').value!=='net')newGame();});
$('sq-h').addEventListener('change',()=>{fillSelects();newGame();});
$('sq-lvl').addEventListener('change',()=>{if(G)G.lvl=$('sq-lvl').value;});
for(const id of ['sq-tac','sq-one'])$(id).addEventListener('change',()=>{if($('sq-mode').value!=='net')newGame();});

/* ---------- à distance ---------- */
function hostDeal(reset){
  const s=salle();if(!s)return;
  if(reset||!G||G.over){netStart(s,s.opts);}
  G.max=G.tac?G.n*10+4:104;
  const d={t:'deal',m:G.m+1,reset:!!reset,deck:makeDeck()};
  s.envoyer(d);netCoup(d,0);
}
function netStart(s,o){
  o=o||{};
  newMatch({n:s.places,kind:Array.from({length:s.places},(_,p)=>p===s.place?'h':'r'),names:Array.from({length:s.places},(_,p)=>p===s.place?'Vous':s.nom(p)),tac:o.tac,one:o.one});
}
function netCoup(d,place){
  const s=salle();if(!s)return;
  if(d.t==='deal'){
    if(place!==0||!Array.isArray(d.deck))return;
    if(!G||d.reset||d.m===1||G.over)netStart(s,s.opts);
    G.m=d.m-1;startRound(d.deck);return;
  }
  if(!G)return;
  if(d.t==='pick'){G.buf[d.m+'-'+d.k+'-'+place]=d.c;if(d.m===G.m&&d.k===G.k&&G.phase==='pick'){pullBuf();render();checkAll();}}
  else if(d.t==='row'){
    G.rbuf[d.m+'-'+d.k+'-'+place]=d.r;
    if(G.phase==='choose'&&G.chooser===place&&d.m===G.m&&d.k===G.k){const {c}=G.queue[G.qi];take(place,c,d.r);}
  }
}
net=Reseau.brancher($('sq-mode'),$('sq-net'),{vue:'sixquiprend',
  get places(){return Math.min(8,+$('sq-n').value||4);},
  opts:()=>({tac:$('sq-tac').checked,one:$('sq-one').checked}),
  entree:()=>{gen++;G=null;render();},
  debut:s=>{
    const o=s.opts||{};$('sq-tac').checked=!!o.tac;$('sq-one').checked=!!o.one;
    gen++;G=null;netStart(s,o);
    /* le journal est rejoué juste après : pas d'animation pendant ce rattrapage */
    replay=true;setTimeout(()=>{replay=false;if(s.place===0&&G&&G.m===0)hostDeal(true);render();},0);
    render();
  },
  coup:(d,place)=>{fast=replay;try{netCoup(d,place);}finally{fast=false;}},
  fin:()=>{if($('sq-mode').value==='net'){gen++;G=null;$('sq-mode').value='ia';fillSelects();$('sq-net').hidden=true;newGame();}}
});

/* noms à jour quand les joueurs arrivent */
setInterval(()=>{const s=salle();if(!s||!G||!s.pret)return;let ch=false;for(let p=0;p<G.n;p++){const n=p===s.place?'Vous':s.nom(p);if(G.names[p]!==n){G.names[p]=n;ch=true;}}if(ch)render();},2000);

if($('sq-mode').value!=='net'){setup();startRound(makeDeck());}
}
