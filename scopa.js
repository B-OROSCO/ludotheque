{
/* Scopa : vous contre l'ordinateur, 40 cartes italiennes. */
const SUITS=[{n:'Deniers',c:'#c99700'},{n:'Coupes',c:'#c8102e'},{n:'Épées',c:'#2f5bd3'},{n:'Bâtons',c:'#2e7d32'}];
const FIG={8:'Valet',9:'Cavalier',10:'Roi'},FL={8:'V',9:'C',10:'R'};
const PRIM={7:21,6:18,1:16,5:15,4:14,3:13,2:12,8:10,9:10,10:10};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const icon=(s,sz)=>{const c=SUITS[s].c;
  if(s===0)return `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}"><circle cx="12" cy="12" r="10" fill="${c}"/><circle cx="12" cy="12" r="6" fill="none" stroke="#fff6" stroke-width="2"/><circle cx="12" cy="12" r="2" fill="#fff8"/></svg>`;
  if(s===1)return `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}"><path d="M4 4h16c0 6-3 9-6 10v3h3v3H7v-3h3v-3C7 13 4 10 4 4z" fill="${c}"/><path d="M6 6h12" stroke="#fff6" stroke-width="2"/></svg>`;
  if(s===2)return `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}"><path d="M12 1l2 4v11h-4V5z" fill="${c}"/><rect x="6" y="16" width="12" height="2.5" rx="1" fill="${c}"/><rect x="10.8" y="18.5" width="2.4" height="4.5" fill="#6b4a3a"/></svg>`;
  return `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}"><path d="M9 22l3-20 4 1-3 19z" fill="${c}"/><circle cx="14" cy="4" r="2.6" fill="${c}"/><circle cx="10.5" cy="13" r="1.6" fill="#fff6"/></svg>`;};
const cardH=(c,cls='',attr='')=>`<div class="card it ${cls}" ${attr} aria-label="${FIG[c.v]||c.v} de ${SUITS[c.s].n}" style="color:${SUITS[c.s].c}"><span class="r">${FL[c.v]||c.v}</span><span class="it-ic">${icon(c.s,30)}</span>${FIG[c.v]?`<span class="it-f">${FIG[c.v]}</span>`:''}</div>`;
const root=document.getElementById('s-app');
root.innerHTML=`<div class="b-wrap">
  <div class="s-table">
    <div class="s-opp"><span class="nm" id="s-onm">Ordinateur</span><div class="b-backs" id="s-ohand"></div><span id="s-opile"></span></div>
    <div class="s-board" id="s-board"></div>
    <div class="b-msg-line" id="s-msg" aria-live="polite"></div>
    <div class="h-actions" id="s-opts"></div>
    <div class="b-hand" id="s-hand"></div>
    <div class="s-me"><span id="s-mpile"></span><span id="s-deck"></span></div>
  </div>
  <div class="b-side">
    <div class="b-score"><div><span>Vous</span><b id="s-sc0">0</b></div><div><span>Ordinateur</span><b id="s-sc1">0</b></div></div>
    <div class="b-info"><b>Dernière manche</b><table><tbody id="s-last"><tr><td>Pas encore de décompte.</td></tr></tbody></table></div>
    <div class="ctl"><select id="s-goal" aria-label="Objectif"><option value="11">Partie en 11 points</option><option value="21">Partie en 21 points</option></select><button class="btn" id="s-new">Nouvelle partie</button></div>
  </div></div>`;
const $=id=>document.getElementById(id);
let G,M,T;
function options(card,table){
  const same=table.filter(t=>t.v===card.v);
  if(same.length)return same.map(t=>[t]);
  const res=[],n=table.length;
  for(let m=1;m<(1<<n);m++){let s=0;const set=[];for(let i=0;i<n;i++)if(m&(1<<i)){s+=table[i].v;set.push(table[i]);}if(s===card.v&&set.length>1)res.push(set);}
  return res;
}
function newMatch(){M={sc:[0,0],goal:+$('s-goal').value,dealer:1,done:false};newHand();}
function newHand(){
  clearTimeout(T);
  const d=[];for(let s=0;s<4;s++)for(let v=1;v<=10;v++)d.push({s,v});shuffle(d);
  G={deck:d,table:d.splice(0,4),hands:[[],[]],piles:[[],[]],scope:[0,0],last:-1,turn:1-M.dealer,pending:null,over:false};
  dealHands();G.msg=G.turn===0?'Nouvelle donne : à vous de commencer.':'Nouvelle donne : l’ordinateur commence.';
  render();next();
}
function dealHands(){for(let k=0;k<3;k++)for(const p of [1-M.dealer,M.dealer])G.hands[p].push(G.deck.pop());}
function act(p,card,set){
  G.hands[p]=G.hands[p].filter(c=>c!==card);
  const name=(c)=>`${FIG[c.v]||c.v} de ${SUITS[c.s].n.toLowerCase()}`;
  if(set){
    G.table=G.table.filter(t=>!set.includes(t));G.piles[p].push(card,...set);G.last=p;
    const lastPlay=!G.deck.length&&!G.hands[0].length&&!G.hands[1].length;
    if(!G.table.length&&!lastPlay){G.scope[p]++;G.msg=`${p===0?'Vous prenez':'L’ordinateur prend'} tout avec ${name(card)} : scopa !`;}
    else G.msg=`${p===0?'Vous prenez':'L’ordinateur prend'} ${set.map(name).join(' + ')} avec ${name(card)}.`;
  }else{G.table.push(card);G.msg=`${p===0?'Vous posez':'L’ordinateur pose'} ${name(card)}.`;}
  G.turn=1-p;
  if(!G.hands[0].length&&!G.hands[1].length){
    if(G.deck.length)dealHands();
    else{endHand();return;}
  }
  render();next();
}
function count(p){
  const pile=G.piles[p];
  const best=[0,1,2,3].map(s=>Math.max(0,...pile.filter(c=>c.s===s).map(c=>PRIM[c.v])));
  return {cards:pile.length,den:pile.filter(c=>c.s===0).length,sette:pile.some(c=>c.s===0&&c.v===7),prim:best.reduce((a,b)=>a+b,0),scope:G.scope[p]};
}
function endHand(){
  if(G.table.length&&G.last>=0){G.piles[G.last].push(...G.table);G.table=[];}
  const a=count(0),b=count(1),pts=[0,0];
  const rows=[];
  const cmp=(label,x,y)=>{let w=x>y?0:y>x?1:-1;if(w>=0)pts[w]++;rows.push(`<tr><td>${label}</td><td class="n">${x}</td><td class="n">${y}</td><td>${w<0?'égalité':w===0?'vous':'ordi'}</td></tr>`);};
  cmp('Cartes',a.cards,b.cards);cmp('Deniers',a.den,b.den);
  const w=a.sette?0:1;pts[w]++;rows.push(`<tr><td>Sept de deniers</td><td class="n">${a.sette?'✓':''}</td><td class="n">${b.sette?'✓':''}</td><td>${w===0?'vous':'ordi'}</td></tr>`);
  cmp('Primiera',a.prim,b.prim);
  pts[0]+=a.scope;pts[1]+=b.scope;rows.push(`<tr><td>Scope</td><td class="n">${a.scope}</td><td class="n">${b.scope}</td><td></td></tr>`);
  rows.push(`<tr><td><b>Points</b></td><td class="n"><b>+${pts[0]}</b></td><td class="n"><b>+${pts[1]}</b></td><td></td></tr>`);
  $('s-last').innerHTML='<tr><td></td><td class="n">Vous</td><td class="n">Ordi</td><td></td></tr>'+rows.join('');
  M.sc[0]+=pts[0];M.sc[1]+=pts[1];G.over=true;
  G.msg=`Fin de la donne : vous marquez ${pts[0]}, l’ordinateur ${pts[1]}.`;
  if((M.sc[0]>=M.goal||M.sc[1]>=M.goal)&&M.sc[0]!==M.sc[1]){M.done=true;G.msg+=M.sc[0]>M.sc[1]?' Vous gagnez la partie !':' L’ordinateur gagne la partie.';if(window.Profil)Profil.fin('scopa',M.sc[0]>M.sc[1]?'g':'p',{score:M.sc[0]});}
  render();
}
function next(){if(G.over)return;if(G.turn===1)T=setTimeout(bot,900);else render();}
function bot(){
  const h=G.hands[1];let best=null,bv=-1e9;
  for(const c of h){
    const op=options(c,G.table);
    if(op.length)for(const set of op){
      let v=10+set.length*3+[c,...set].filter(x=>x.s===0).length*4+([c,...set].some(x=>x.s===0&&x.v===7)?40:0)+[c,...set].filter(x=>x.v===7).length*6;
      if(set.length===G.table.length)v+=60;
      if(v>bv){bv=v;best={c,set};}
    }else{
      const sum=G.table.reduce((a,t)=>a+t.v,0)+c.v;
      let v=-c.v-(c.s===0?6:0)-(c.v===7?10:0)-(sum<=10?25:0);
      if(v>bv){bv=v;best={c,set:null};}
    }
  }
  act(1,best.c,best.set);
}
function render(){
  $('s-ohand').innerHTML='<i></i>'.repeat(G.hands[1].length);
  $('s-opile').textContent=`${G.piles[1].length} cartes prises · ${G.scope[1]} scopa`;
  $('s-mpile').textContent=`Vos prises : ${G.piles[0].length} cartes · ${G.scope[0]} scopa`;
  $('s-deck').textContent=`Talon : ${G.deck.length} cartes`;
  $('s-board').innerHTML=G.table.length?G.table.map(c=>cardH(c,G.pending&&G.pending.hl&&G.pending.hl.includes(c)?'sel':'')).join(''):'<span class="s-empty">Table vide</span>';
  const mine=G.turn===0&&!G.over&&!G.pending;
  $('s-hand').innerHTML=G.hands[0].map((c,i)=>cardH(c,mine?'ok':'',mine?`data-i="${i}" role="button" tabindex="0"`:'')).join('');
  let o='';
  if(G.pending)o='<b>Quelle prise ?</b> '+G.pending.ops.map((set,k)=>`<button class="btn" data-k="${k}">${set.map(c=>(FL[c.v]||c.v)+' '+SUITS[c.s].n.toLowerCase()).join(' + ')}</button>`).join('');
  else if(G.over)o=M.done?'<button class="btn" id="s-again">Nouvelle partie</button>':'<button class="btn" id="s-next">Donne suivante</button>';
  $('s-opts').innerHTML=o;
  $('s-msg').textContent=G.msg+(mine?' À vous : cliquez une carte de votre main.':'');
  $('s-sc0').textContent=M.sc[0];$('s-sc1').textContent=M.sc[1];
}
$('s-hand').addEventListener('click',e=>{
  const b=e.target.closest('[data-i]');if(!b||G.turn!==0||G.over||G.pending)return;
  const c=G.hands[0][+b.dataset.i],ops=options(c,G.table);
  if(ops.length>1){G.pending={c,ops,hl:null};G.msg='Plusieurs prises possibles.';render();return;}
  act(0,c,ops[0]||null);
});
$('s-opts').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.k!==undefined&&G.pending){const {c,ops}=G.pending;G.pending=null;act(0,c,ops[+b.dataset.k]);return;}
  if(b.id==='s-next'){M.dealer=1-M.dealer;newHand();}
  if(b.id==='s-again')newMatch();
});
$('s-new').addEventListener('click',newMatch);
let started=false;
window.addEventListener('view',e=>{if(e.detail==='scopa'&&!started){started=true;newMatch();}});
window.__scopa=()=>G;
}
