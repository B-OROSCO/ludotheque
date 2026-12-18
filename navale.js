{
/* Bataille navale : grille de 10 × 10, cinq navires (5, 4, 3, 3, 2).
   Contre l'ordinateur (facile ou malin) ou à deux sur le même écran avec écran caché entre les tours. */
const css=`
.bn-wrap{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:clamp(12px,2vw,24px);align-items:start}
.bn-boards{display:flex;flex-wrap:wrap;gap:clamp(10px,2vw,24px);justify-content:center;align-items:flex-start}
.bn-b{width:min(100%,calc(100svh - 300px),520px);flex:none}
.bn-b.small{width:min(100%,calc((100svh - 300px)*.62),330px)}
.view.jeu .bn-b{width:min(calc((100% - 24px)*.6),calc(100svh - 150px))}
.view.jeu .bn-b.small{width:min(calc((100% - 24px)*.4),calc((100svh - 150px)*.7))}
.band.play.fs .bn-b{width:min(calc((100% - 24px)*.6),calc(100svh - 110px))}
.band.play.fs .bn-b.small{width:min(calc((100% - 24px)*.4),calc((100svh - 110px)*.7))}
.bn-b h3{font-size:17px;margin:0 0 4px;text-align:center}
.bn-g{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));background:#0b3a5c;border-radius:12px;padding:4px;gap:2px;aspect-ratio:1;user-select:none;touch-action:manipulation}
.bn-g i{display:grid;place-items:center;font:800 clamp(9px,1.3vw,13px) Nunito,sans-serif;font-style:normal;color:#cfe6f7}
.bn-x{border:0;padding:0;margin:0;border-radius:3px;background:#1d6a9a;position:relative;cursor:default;aspect-ratio:1;width:100%}
.bn-g.tgt .bn-x.free{cursor:crosshair}
.bn-g.tgt .bn-x.free:hover{background:#2d86bd;box-shadow:inset 0 0 0 2px #ffd23f}
.bn-g.place .bn-x{cursor:pointer}
.bn-x.ship{background:#8d99a6;box-shadow:inset 0 0 0 1px #0003}
.bn-x.prev{background:#69c2a0}.bn-x.bad{background:#e5383b88}
.bn-x.miss::after{content:"";position:absolute;inset:34%;border-radius:50%;background:#e8f4fb}
.bn-x.hit{background:#f4a261}.bn-x.hit::after{content:"";position:absolute;inset:18%;border-radius:50%;background:#d62828;box-shadow:0 0 6px #ffb703}
.bn-x.sunk{background:#5a1a1a}.bn-x.sunk::after{content:"";position:absolute;inset:22%;background:linear-gradient(45deg,transparent 42%,#ffb703 42% 58%,transparent 58%),linear-gradient(-45deg,transparent 42%,#ffb703 42% 58%,transparent 58%)}
.bn-x.last{outline:3px solid #ffd23f;outline-offset:-2px;z-index:1}
.bn-side{display:flex;flex-direction:column;gap:10px}
.bn-fleet{list-style:none;margin:0;padding:0;display:grid;gap:4px;font-size:14px}
.bn-fleet li{display:flex;justify-content:space-between;gap:8px;align-items:center;margin:0}
.bn-fleet li.gone{text-decoration:line-through;opacity:.5}
.bn-fleet li.cur{font-weight:800;color:var(--ink)}
.bn-fleet s{display:inline-flex;gap:2px;text-decoration:none}.bn-fleet s b{width:10px;height:10px;border-radius:2px;background:#8d99a6;display:block}
.bn-cover{display:grid;place-items:center;text-align:center;align-content:center;gap:10px;min-height:min(60svh,420px);background:var(--bg);border:1px solid var(--line);border-radius:20px;padding:20px}
.view.jeu .bn-side .q-legend{display:none}
@media(max-width:900px){.bn-wrap{grid-template-columns:minmax(0,1fr)}.view.jeu .bn-b,.band.play.fs .bn-b{width:min(100%,calc(100svh - 330px),560px)}.view.jeu .bn-b.small,.band.play.fs .bn-b.small{width:min(60%,calc((100svh - 330px)*.6))}}
@media(max-width:520px){.bn-g{padding:2px;gap:1px;border-radius:8px}}
.bbn{background:#0b3a5c}.lbn{background:#0b3a5c}`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));

const N=10,L='ABCDEFGHIJ';
const FLEET=[['Porte-avions',5],['Croiseur',4],['Contre-torpilleur',3],['Sous-marin',3],['Torpilleur',2]];
const root=document.getElementById('bn-app');
const $=id=>document.getElementById(id);
const nm=c=>L[c%N]+(1+(c/N|0));
let G=null,T=null;
const cells=(r,c,len,h)=>{const a=[];for(let k=0;k<len;k++){const rr=h?r:r+k,cc=h?c+k:c;if(rr>=N||cc>=N)return null;a.push(rr*N+cc);}return a;};
function fits(board,cs,noTouch){
  if(!cs)return false;
  for(const x of cs){if(board[x]>=0)return false;
    if(noTouch){const r=x/N|0,c=x%N;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<N&&cc>=0&&cc<N&&board[rr*N+cc]>=0)return false;}}}
  return true;
}
function randomFleet(noTouch=true){
  for(;;){
    const board=Array(N*N).fill(-1),ships=[];let ok=true;
    for(let s=0;s<FLEET.length&&ok;s++){
      let tries=0,cs;
      do{const h=Math.random()<.5;cs=cells(Math.random()*N|0,Math.random()*N|0,FLEET[s][1],h);}while(!fits(board,cs,noTouch)&&++tries<400);
      if(tries>=400){ok=false;break;}
      cs.forEach(x=>board[x]=s);ships.push({cells:cs,hits:0});
    }
    if(ok)return {board,ships};
  }
}
const newPlayer=(name,ia)=>({name,ia,board:Array(N*N).fill(-1),ships:FLEET.map(()=>null),shots:Array(N*N).fill(0),sunk:0,last:-1});
/* shots : 0 libre, 1 à l'eau, 2 touché, 3 coulé (vue par le tireur sur la flotte adverse) */

function menu(){
  clearTimeout(T);G=null;
  root.innerHTML=`<div class="bn-cover"><h3>Bataille navale</h3><p style="max-width:54ch">Placez vos cinq navires sur la grille, puis tirez à tour de rôle sur la grille adverse. Le premier qui coule toute la flotte de l’autre gagne.</p>
  <div class="ctl" style="justify-content:center"><select id="bn-mode" aria-label="Adversaire"><option value="ia1">Contre l’ordinateur facile</option><option value="ia2" selected>Contre l’ordinateur malin</option><option value="duo">À deux sur cet écran</option></select>
  <label class="chk"><input type="checkbox" id="bn-again"> Rejouer après un tir touché</label>
  <button class="btn" id="bn-go">Commencer</button></div>
  <p class="q-legend">À deux, l’écran se cache à chaque changement de joueur : passez l’appareil sans regarder.</p></div>`;
  $('bn-go').onclick=()=>{
    const mode=$('bn-mode').value;
    G={mode,again:$('bn-again').checked,lvl:mode==='ia1'?1:2,pl:[newPlayer(mode==='duo'?'Joueur 1':'Vous',false),newPlayer(mode==='duo'?'Joueur 2':'L’ordinateur',mode!=='duo')],turn:0,phase:'place',who:0,horiz:true,cur:0,msg:''};
    if(mode!=='duo'){const f=randomFleet();Object.assign(G.pl[1],{board:f.board,ships:f.ships});}
    if(mode==='duo')G.phase='cover';G.next='place';
    if(mode!=='duo')G.phase='place';
    render();
  };
}
const placedAll=p=>p.ships.every(Boolean);
function placeAt(p,x){
  const s=p.board[x];
  if(s>=0){p.board.forEach((v,i)=>{if(v===s)p.board[i]=-1;});p.ships[s]=null;G.cur=s;return;}
  const len=FLEET[G.cur][1],cs=cells(x/N|0,x%N,len,G.horiz);
  if(!fits(p.board,cs,false)){G.msg='Le navire ne tient pas ici.';return;}
  cs.forEach(c=>p.board[c]=G.cur);p.ships[G.cur]={cells:cs,hits:0};G.msg='';
  const nx=p.ships.findIndex(v=>!v);G.cur=nx<0?0:nx;
}
function fire(k,x){
  const me=G.pl[k],op=G.pl[1-k];
  if(me.shots[x])return null;
  const s=op.board[x];me.last=x;
  if(s<0){me.shots[x]=1;return 'eau';}
  const ship=op.ships[s];ship.hits++;me.shots[x]=2;
  if(ship.hits===ship.cells.length){ship.cells.forEach(c=>me.shots[c]=3);me.sunk++;return 'coule';}
  return 'touche';
}
const say=(r,s)=>r==='eau'?'À l’eau.':r==='touche'?'Touché !':`Touché, coulé ! (${s})`;
function afterShot(k,x,r){
  const me=G.pl[k],op=G.pl[1-k];
  const sname=r==='coule'?FLEET[op.board[x]][0].toLowerCase():'';
  G.msg=`${me.name} ${k===0&&G.mode!=='duo'?'tirez':'tire'} en ${nm(x)} : ${say(r,sname)}`;
  if(me.sunk===FLEET.length){G.phase='over';G.winner=k;render();return;}
  if(r!=='eau'&&G.again){render();if(me.ia)T=setTimeout(iaTurn,800);return;}
  G.turn=1-k;
  if(G.mode==='duo'){G.phase='shotdone';render();return;}
  render();
  if(G.pl[G.turn].ia)T=setTimeout(iaTurn,900);
}
/* ordinateur : carte de probabilité des positions encore possibles des navires restants */
function iaTarget(){
  const me=G.pl[1],sh=me.shots,op=G.pl[0];
  const free=[];for(let i=0;i<N*N;i++)if(!sh[i])free.push(i);
  const hits=[];for(let i=0;i<N*N;i++)if(sh[i]===2)hits.push(i);
  const alive=FLEET.map((f,s)=>op.ships[s].hits<f[1]?f[1]:0).filter(Boolean);
  if(G.lvl===1){
    if(hits.length&&Math.random()<.85){
      const nb=[];for(const h of hits){const r=h/N|0,c=h%N;for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<N&&cc>=0&&cc<N&&!sh[rr*N+cc])nb.push(rr*N+cc);}}
      if(nb.length)return nb[Math.random()*nb.length|0];
    }
    return free[Math.random()*free.length|0];
  }
  const w=Array(N*N).fill(0);
  for(const len of alive)for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const h of [true,false]){
    const cs=cells(r,c,len,h);if(!cs)continue;
    let ok=true,nh=0;for(const x of cs){if(sh[x]===1||sh[x]===3){ok=false;break;}if(sh[x]===2)nh++;}
    if(!ok)continue;
    if(hits.length&&!nh)continue;
    const v=nh?Math.pow(30,nh):1;
    for(const x of cs)if(!sh[x])w[x]+=v;
  }
  if(!hits.length){const mn=Math.min(...alive);for(let i=0;i<N*N;i++)if(((i/N|0)+i%N)%mn)w[i]*=.35;}
  let best=[],bv=-1;for(const i of free){if(w[i]>bv+1e-9){bv=w[i];best=[i];}else if(Math.abs(w[i]-bv)<1e-9)best.push(i);}
  return best[Math.random()*best.length|0];
}
function iaTurn(){if(!G||G.phase!=='play')return;const x=iaTarget();afterShot(1,x,fire(1,x));}

function gridHTML(p,view,opts={}){
  /* view 'own' : sa flotte et les tirs reçus ; 'tgt' : ses tirs sur l'adversaire */
  const other=G.pl[G.pl.indexOf(p)===0?1:0];
  let h=`<div class="bn-g ${opts.cls||''}" ${opts.id?`id="${opts.id}"`:''}><i></i>`;
  for(let c=0;c<N;c++)h+=`<i>${L[c]}</i>`;
  for(let r=0;r<N;r++){
    h+=`<i>${r+1}</i>`;
    for(let c=0;c<N;c++){
      const x=r*N+c;let cl='bn-x';
      if(view==='own'){const s=other.shots[x];if(p.board[x]>=0)cl+=' ship';if(s===1)cl+=' miss';if(s===2)cl+=' hit';if(s===3)cl+=' sunk';if(other.last===x)cl+=' last';}
      else{const s=p.shots[x];if(!s)cl+=' free';if(s===1)cl+=' miss';if(s===2)cl+=' hit';if(s===3)cl+=' sunk';if(p.last===x)cl+=' last';if(opts.reveal&&other.board[x]>=0&&!s)cl+=' ship';}
      h+=`<button type="button" class="${cl}" data-x="${x}" aria-label="${L[c]}${r+1}"></button>`;
    }
  }
  return h+'</div>';
}
function fleetHTML(p,place){
  return `<ul class="bn-fleet">${FLEET.map((f,s)=>{const sh=p.ships[s];const gone=!place&&sh&&sh.hits===f[1];
    return `<li class="${gone?'gone':''} ${place&&G.cur===s&&!sh?'cur':''}"><span>${f[0]}${place&&sh?' ✓':''}</span><s>${'<b></b>'.repeat(f[1])}</s></li>`;}).join('')}</ul>`;
}
function render(){
  if(!G)return;
  const duo=G.mode==='duo';
  if(G.phase==='cover'||G.phase==='shotdone'){
    const nx=G.phase==='cover'?G.pl[G.who]:G.pl[G.turn];
    const top=G.phase==='shotdone'?`<p class="d-big">${G.msg}</p>`:'';
    root.innerHTML=`<div class="bn-cover">${top}<h3>${nx.name} : à vous</h3><p>Passez l’appareil à ${nx.name}. L’autre joueur ne regarde pas l’écran.</p><button class="btn" id="bn-show">Je suis ${nx.name}</button><button class="btn alt" id="bn-quit">Arrêter la partie</button></div>`;
    $('bn-show').onclick=()=>{G.phase=G.phase==='cover'?G.next:'play';if(G.phase==='play')G.msg=G.msgHold||G.msg;render();};
    $('bn-quit').onclick=menu;return;
  }
  if(G.phase==='place'){
    const p=G.pl[G.who];
    root.innerHTML=`<div class="bn-wrap"><div><div class="q-status" aria-live="polite">${duo?p.name+', placez':'Placez'} vos navires${G.msg?' · '+G.msg:''}</div>
      <div class="bn-boards"><div class="bn-b">${gridHTML(p,'own',{cls:'place',id:'bn-pg'})}</div></div></div>
      <div class="bn-side">${fleetHTML(p,true)}
      <div class="ctl"><button class="btn alt" id="bn-rot">${G.horiz?'Horizontal ↔':'Vertical ↕'}</button><button class="btn alt" id="bn-rnd">Au hasard</button><button class="btn alt" id="bn-clr">Tout enlever</button></div>
      <div class="ctl"><button class="btn" id="bn-ok" ${placedAll(p)?'':'disabled'}>${placedAll(p)?'Flotte prête':'Placez les 5 navires'}</button><button class="btn alt" id="bn-quit">Menu</button></div>
      <p class="q-legend">Touchez une case pour y poser le navire en gras, à partir de cette case vers la droite ou vers le bas. Touchez un navire posé pour le reprendre.</p></div></div>`;
    const g=$('bn-pg');
    g.onclick=e=>{const b=e.target.closest('.bn-x');if(!b)return;placeAt(p,+b.dataset.x);render();};
    const prev=e=>{g.querySelectorAll('.prev,.bad').forEach(b=>b.classList.remove('prev','bad'));const b=e.target.closest&&e.target.closest('.bn-x');if(!b||p.board[+b.dataset.x]>=0||placedAll(p))return;
      const x=+b.dataset.x,cs=cells(x/N|0,x%N,FLEET[G.cur][1],G.horiz),ok=fits(p.board,cs,false);
      (cs||[x]).forEach(c=>{const el=g.querySelector(`[data-x="${c}"]`);if(el)el.classList.add(ok?'prev':'bad');});};
    g.onmouseover=prev;g.onmouseleave=()=>g.querySelectorAll('.prev,.bad').forEach(b=>b.classList.remove('prev','bad'));
    $('bn-rot').onclick=()=>{G.horiz=!G.horiz;render();};
    $('bn-rnd').onclick=()=>{const f=randomFleet();p.board=f.board;p.ships=f.ships;G.msg='';render();};
    $('bn-clr').onclick=()=>{p.board.fill(-1);p.ships=FLEET.map(()=>null);G.cur=0;render();};
    $('bn-quit').onclick=menu;
    $('bn-ok').onclick=()=>{if(!placedAll(p))return;G.msg='';G.cur=0;
      if(duo&&G.who===0){G.who=1;G.phase='cover';G.next='place';render();return;}
      G.turn=Math.random()<.5?0:1;
      if(duo){G.phase='shotdone';G.msg='Les deux flottes sont prêtes. '+G.pl[G.turn].name+' commence.';render();return;}
      G.turn=0;G.phase='play';G.msg='À vous de tirer le premier.';render();};
    return;
  }
  const over=G.phase==='over';
  if(over&&!G.compte&&window.Profil){G.compte=true;Profil.fin('navale',duo?null:G.winner===0?'g':'p');}
  const k=duo?(over?G.winner:G.turn):0,me=G.pl[k],op=G.pl[1-k];
  const myTurn=!over&&(duo||G.turn===0);
  let status=G.msg;
  if(over)status=`${G.msg} ${duo?G.pl[G.winner].name+' a coulé toute la flotte adverse et gagne !':G.winner===0?'Toute la flotte adverse est coulée : vous gagnez !':'L’ordinateur a coulé toute votre flotte.'}`;
  else if(!myTurn)status=(G.msg?G.msg+' ':'')+'L’ordinateur vise…';
  else if(duo)status=(G.msg?G.msg+' ':'')+me.name+', à vous de tirer.';
  root.innerHTML=`<div class="bn-wrap"><div><div class="q-status" aria-live="polite">${status}</div>
    <div class="bn-boards">
      <div class="bn-b"><h3>${duo?'Flotte de '+op.name:'Flotte de l’ordinateur'}</h3>${gridHTML(me,'tgt',{cls:myTurn?'tgt':'',id:'bn-tg',reveal:over})}</div>
      <div class="bn-b small"><h3>${duo?'Flotte de '+me.name:'Votre flotte'}</h3>${gridHTML(me,'own')}</div>
    </div></div>
    <div class="bn-side"><b>${duo?'Flotte de '+op.name:'Navires adverses'}</b>${fleetHTML(op,false)}<b>${duo?'Flotte de '+me.name:'Vos navires'}</b>${fleetHTML(me,false)}
      <div class="ctl">${over?'<button class="btn" id="bn-new">Rejouer</button>':''}<button class="btn alt" id="bn-quit">Menu</button></div>
      <p class="q-legend">Touchez une case de la grande grille pour tirer. Point blanc : à l’eau ; rouge : touché ; croix : coulé.</p></div></div>`;
  $('bn-quit').onclick=menu;if($('bn-new'))$('bn-new').onclick=menu;
  $('bn-tg').onclick=e=>{
    if(!myTurn||G.busy)return;const b=e.target.closest('.bn-x');if(!b)return;const x=+b.dataset.x;
    const r=fire(k,x);if(!r)return;
    if(duo&&r==='eau'||duo&&!G.again&&r!=='eau'){
      /* montrer le résultat un instant avant de cacher l'écran */
      G.busy=true;const sname=r==='coule'?FLEET[op.board[x]][0].toLowerCase():'';
      G.msg=`${me.name} tire en ${nm(x)} : ${say(r,sname)}`;
      if(me.sunk===FLEET.length){G.busy=false;G.phase='over';G.winner=k;render();return;}
      render();T=setTimeout(()=>{G.busy=false;G.turn=1-k;G.phase='shotdone';render();},1100);return;
    }
    afterShot(k,x,r);
  };
}
menu();
}
