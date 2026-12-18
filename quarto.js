{
/* Les Seize : version originale sur la mécanique de Quarto.
   Pièce = nombre de 0 à 15 ; bit 1 haute, bit 2 foncée, bit 4 ronde, bit 8 creuse. */
const LINES=[];
for(let i=0;i<4;i++){LINES.push([i*4,i*4+1,i*4+2,i*4+3]);LINES.push([i,i+4,i+8,i+12]);}
LINES.push([0,5,10,15],[3,6,9,12]);
const SQUARES=[];
for(let r=0;r<3;r++)for(let c=0;c<3;c++){const a=r*4+c;SQUARES.push([a,a+1,a+4,a+5]);}

const lineWins=(b,l)=>{if(l.some(i=>b[i]<0))return false;const and=l.reduce((x,i)=>x&b[i],15),nor=l.reduce((x,i)=>x&(~b[i]&15),15);return (and|nor)!==0;};
const winning=(b,sq)=>{const all=sq?LINES.concat(SQUARES):LINES;return all.find(l=>lineWins(b,l))||null;};

function pieceSVG(p){
  const tall=p&1,dark=p&2,round=p&4,hollow=p&8;
  const h=tall?52:28,base=72,top=base-h;
  const c=dark?{m:'#2c3f93',s:'#1c2a6a',t:'#5468c9',e:'#15204f'}:{m:'#f2c98a',s:'#d79f55',t:'#ffe6bf',e:'#a8742f'};
  let g='<ellipse cx="30" cy="'+(base+6)+'" rx="23" ry="5" fill="#0003"/>';
  if(round){
    g+='<path d="M12 '+top+' L12 '+base+' A18 7 0 0 0 48 '+base+' L48 '+top+' Z" fill="'+c.m+'"/>';
    g+='<path d="M34 '+top+' L34 '+(base+6.7)+' A18 7 0 0 0 48 '+base+' L48 '+top+' Z" fill="'+c.s+'"/>';
    g+='<ellipse cx="30" cy="'+top+'" rx="18" ry="7" fill="'+c.t+'" stroke="'+c.e+'" stroke-width=".8"/>';
    if(hollow)g+='<ellipse cx="30" cy="'+top+'" rx="8" ry="3.2" fill="'+c.e+'"/>';
  }else{
    g+='<polygon points="12,'+top+' 30,'+(top+8)+' 30,'+(base+8)+' 12,'+base+'" fill="'+c.m+'"/>';
    g+='<polygon points="30,'+(top+8)+' 48,'+top+' 48,'+base+' 30,'+(base+8)+'" fill="'+c.s+'"/>';
    g+='<polygon points="12,'+top+' 30,'+(top-8)+' 48,'+top+' 30,'+(top+8)+'" fill="'+c.t+'" stroke="'+c.e+'" stroke-width=".8"/>';
    if(hollow)g+='<ellipse cx="30" cy="'+top+'" rx="7" ry="3.4" fill="'+c.e+'"/>';
  }
  return '<svg viewBox="0 0 60 84" aria-hidden="true">'+g+'</svg>';
}
const describe=p=>[(p&1)?'haute':'basse',(p&2)?'foncée':'claire',(p&4)?'ronde':'carrée',(p&8)?'creuse':'pleine'].join(', ');

/* ---------- IA ---------- */
const empties=b=>b.map((v,i)=>v<0?i:-1).filter(i=>i>=0);
const winsWith=(b,sq,p,sqVar)=>{b[sq]=p;const w=!!winning(b,sqVar);b[sq]=-1;return w;};
const safeGift=(b,p,sqVar)=>empties(b).every(s=>!winsWith(b,s,p,sqVar));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};

function solve(b,piece,avail,sqVar){ // valeur pour celui qui doit poser 'piece' : 1 gagne, 0 nul, -1 perd
  let best={v:-2};
  for(const s of empties(b)){
    b[s]=piece;
    if(winning(b,sqVar)){b[s]=-1;return {v:1,sq:s,give:-1};}
    if(!avail.length){b[s]=-1;if(best.v<0)best={v:0,sq:s,give:-1};continue;}
    for(const g of avail){
      const rest=avail.filter(x=>x!==g);
      const r=solve(b,g,rest,sqVar);
      if(-r.v>best.v){best={v:-r.v,sq:s,give:g};}
      if(best.v===1)break;
    }
    b[s]=-1;
    if(best.v===1)return best;
  }
  return best;
}
function aiPlace(b,piece,avail,sqVar){
  const e=empties(b);
  if(e.length<=6){const r=solve(b.slice(),piece,avail.slice(),sqVar);return r;}
  for(const s of e)if(winsWith(b,s,piece,sqVar))return {sq:s,give:-1};
  let best=-1,cands=[];
  for(const s of shuffle(e.slice())){
    b[s]=piece;
    const safe=avail.filter(g=>safeGift(b,g,sqVar)).length;
    b[s]=-1;
    if(safe>best){best=safe;cands=[s];}else if(safe===best)cands.push(s);
  }
  return {sq:cands[0],give:-1};
}
function aiGive(b,avail,sqVar){
  const safe=shuffle(avail.filter(g=>safeGift(b,g,sqVar)));
  return safe.length?safe[0]:avail[0];
}

/* ---------- Partie ---------- */
const root=document.getElementById('q-app');
root.innerHTML=`<div class="q-wrap">
  <div class="q-board"><div class="q-grid" id="q-grid"></div></div>
  <div class="q-side">
    <div class="q-status" id="q-status" aria-live="polite"></div>
    <div class="q-hand"><div id="q-sel"></div><div><b>Pièce à poser</b><div id="q-desc" style="font-size:14px;color:var(--mut)"></div></div></div>
    <h3>Réserve</h3>
    <div class="q-res" id="q-res"></div>
    <div class="ctl">
      <select id="q-mode" aria-label="Adversaire"><option value="ia">Contre l'ordinateur</option><option value="duo">À deux sur cet écran</option><option value="net">À distance, chacun son appareil</option><option value="diff">En différé, avec mon compte</option></select>
      <label class="chk"><input type="checkbox" id="q-sqv"> Variante carrés</label>
      <button class="btn" id="q-new">Nouvelle partie</button>
    </div>
    <div id="q-net" hidden></div>
    <div id="q-diff" hidden></div>
    <p class="q-legend">Chaque pièce est haute ou basse, sable ou indigo, ronde ou carrée, creuse ou pleine.</p>
  </div></div>`;
const $=id=>document.getElementById(id);
let S,starter=0,thinking=false,net=null,D=null;
const salle=()=>S.mode==='net'&&net&&net.salle;
const dif=()=>S.mode==='diff'&&D&&D.partie;
const names=()=>{const s=salle();if(s)return [0,1].map(p=>p===s.place?'Vous':s.nom(p));if(dif())return [0,1].map(p=>D.nom(p));return S.mode==='ia'?['Vous','L’ordinateur']:['Joueur 1','Joueur 2'];};
function fresh(o){o=o||{};S={board:Array(16).fill(-1),avail:[...Array(16).keys()],sel:-1,turn:starter,phase:'give',mode:$('q-mode').value,sqv:'sqv' in o?!!o.sqv:$('q-sqv').checked,over:false,win:null,last:-1,attente:false};}
const isAI=()=>S.mode==='ia'&&S.turn===1;
/* à distance : on ne joue que pendant son tour, une fois l'adversaire arrivé */
const bloque=()=>{if(S.mode==='diff')return !(D&&D.monTour());if(S.mode!=='net')return false;const s=salle();return !s||!s.pret||S.turn!==s.place;};
function render(){
  const n=names();
  $('q-grid').innerHTML=S.board.map((p,i)=>`<button class="q-cell${S.win&&S.win.includes(i)?' win':''}${S.last===i?' last':''}" data-i="${i}" ${p>=0||S.phase!=='place'||S.over||isAI()||bloque()?'disabled':''} aria-label="${p>=0?'Case occupée : '+describe(p):'Case libre'}">${p>=0?pieceSVG(p):''}</button>`).join('');
  $('q-res').innerHTML=[...Array(16).keys()].map(p=>`<button class="q-pc${S.avail.includes(p)?'':' used'}" data-p="${p}" ${!S.avail.includes(p)||S.phase!=='give'||S.over||isAI()||bloque()?'disabled':''} aria-label="Donner la pièce ${describe(p)}" title="${describe(p)}">${pieceSVG(p)}</button>`).join('');
  $('q-sel').innerHTML=S.sel>=0?pieceSVG(S.sel):'<div class="ph"></div>';
  $('q-desc').textContent=S.sel>=0?describe(S.sel):'aucune pour l’instant';
  let msg;const P=dif();
  $('q-new').disabled=!!P;$('q-sqv').disabled=!!P;
  if(S.mode==='diff'&&!P)msg='Choisissez une partie ci-dessous, ou lancez-en une.';
  else if(P&&P.etat==='attente')msg='En attente d’un adversaire…';
  else if(P&&P.etat==='finie'&&!S.over)msg=P.resultat?P.resultat.texte:'Partie terminée.';
  else if(S.mode==='net'&&!(salle()&&salle().pret))msg=salle()?'En attente de votre adversaire…':'Créez une partie ou rejoignez-en une avec son code.';
  else if(S.over)msg=S.win?`Quarto ! ${n[S.turn]} ${n[S.turn]==='Vous'?'gagnez':'gagne'}.`:'Partie nulle : plateau plein.';
  else if(isAI())msg='L’ordinateur réfléchit…';
  else if(bloque())msg=`Au tour de ${n[S.turn]} : ${S.phase==='give'?'choix de la pièce à vous donner':'pose de la pièce'}…`;
  else if(S.phase==='give')msg=`${n[S.turn]} : choisissez la pièce à donner.`;
  else msg=`${n[S.turn]} : posez la pièce sur une case libre.`;
  $('q-status').textContent=msg;
}
function place(i){
  S.board[i]=S.sel;S.last=i;S.sel=-1;
  S.win=winning(S.board,S.sqv);
  if(S.win||!S.avail.length){S.over=true;render();
    if(window.Profil)Profil.duel('quarto',names(),S.win?S.turn:-1,{cle:dif()?'d'+D.partie.id:null});
    /* tournoi de la soirée : résultat de la partie */
    if(window.Tournoi)Tournoi.signaler('quarto',{places:names().map((nom,i)=>({nom,ia:S.mode==='ia'&&i===1})),gagnant:S.win?S.turn:-1,texte:$('q-status').textContent});
    return;}
  S.phase='give';render();
}
function give(p){
  S.sel=p;S.avail=S.avail.filter(x=>x!==p);S.turn=1-S.turn;S.phase='place';render();
  if(isAI())aiTurn();
}
function aiTurn(){
  thinking=true;render();
  setTimeout(()=>{
    const r=aiPlace(S.board,S.sel,S.avail,S.sqv);
    place(r.sq);
    if(S.over){thinking=false;return;}
    setTimeout(()=>{const g=r.give>=0&&S.avail.includes(r.give)?r.give:aiGive(S.board,S.avail,S.sqv);thinking=false;give(g);},450);
  },550);
}
$('q-grid').addEventListener('click',e=>{const b=e.target.closest('.q-cell');if(!b||b.disabled)return;const i=+b.dataset.i;place(i);if(salle())salle().envoyer({t:'place',i});else if(dif())D.envoyer({t:'place',i},suite());});
$('q-res').addEventListener('click',e=>{const b=e.target.closest('.q-pc');if(!b||b.disabled)return;const p=+b.dataset.p;give(p);if(salle())salle().envoyer({t:'give',p});else if(dif())D.envoyer({t:'give',p},suite());});
/* en différé : à qui le tour après ce coup, et fin de partie éventuelle */
function suite(){
  if(!S.over)return {tour:S.turn};
  const P=dif(),nom=P&&P.joueurs[S.turn]?P.joueurs[S.turn].nom:'';
  return {tour:S.turn,fin:S.win?{gagnant:S.turn,texte:'Quarto ! '+nom+' gagne.'}:{gagnant:-1,texte:'Partie nulle : plateau plein.'}};
}
function newGame(){
  if(S&&S.mode==='net'&&$('q-mode').value==='net'){const s=salle();if(s&&s.pret){const d={t:'new',starter:1-starter,sqv:$('q-sqv').checked};netCoup(d);s.envoyer(d);}return;}
  fresh();render();if(isAI())setTimeout(()=>{give(aiGive(S.board,S.avail,S.sqv));},500);
}
$('q-new').addEventListener('click',()=>{if($('q-mode').value!=='net')starter=1-starter;newGame();});
$('q-mode').addEventListener('change',newGame);
$('q-sqv').addEventListener('change',()=>{if(!/net|diff/.test($('q-mode').value))newGame();});

/* ---------- À distance ---------- */
function netCoup(d){
  if(d.t==='new'){starter=d.starter?1:0;fresh({sqv:d.sqv});render();return;}
  if(S.over)return;
  if(d.t==='place'&&S.phase==='place'&&S.board[d.i]===-1)place(d.i);
  else if(d.t==='give'&&S.phase==='give'&&S.avail.includes(d.p))give(d.p);
}
$('q-mode').addEventListener('change',()=>{if($('q-mode').value==='net'){starter=0;fresh();render();}});
net=Reseau.brancher($('q-mode'),$('q-net'),{vue:'quarto',places:2,
  opts:()=>({sqv:$('q-sqv').checked}),
  entree:()=>{starter=0;fresh();render();},
  debut:s=>{starter=0;$('q-sqv').checked=!!s.opts.sqv;fresh({sqv:s.opts.sqv});render();},
  coup:d=>netCoup(d),
  fin:()=>{starter=0;fresh();render();}
});

/* ---------- En différé (compte joueur) ---------- */
D=Comptes.differe($('q-mode'),$('q-diff'),{vue:'quarto',
  opts:()=>({sqv:$('q-sqv').checked}),
  charger:p=>{
    if(p){starter=p.premier?1:0;$('q-sqv').checked=!!(p.opts&&p.opts.sqv);fresh({sqv:!!(p.opts&&p.opts.sqv)});}
    else{starter=0;fresh();}
    render();
  },
  coup:d=>netCoup(d),
  maj:()=>render()
});

/* Position de départ : une partie déjà entamée, pour montrer le jeu en action */
fresh();
if(S.mode!=='net'){
  [[5,0b0101],[6,0b1011],[9,0b0110],[0,0b1100],[15,0b0011]].forEach(([i,p])=>{S.board[i]=p;S.avail=S.avail.filter(x=>x!==p);});
  S.last=15;
}
render();
}
