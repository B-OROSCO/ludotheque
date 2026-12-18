{
/* Sudoku : grilles générées dans le navigateur, solution unique garantie, quatre niveaux. */
const root=document.getElementById('sd-app');
const LEVELS={
  facile:{label:'Facile',givens:38,singles:true},
  moyen:{label:'Moyen',givens:31,singles:true},
  difficile:{label:'Difficile',givens:27,singles:false},
  expert:{label:'Expert',givens:22,singles:false}
};
root.innerHTML=`<div class="sd-wrap">
  <div class="sd-board"><div class="sd-grid" id="sd-grid" role="grid" aria-label="Grille de sudoku"></div></div>
  <div class="sd-side">
    <div class="q-status" id="sd-status" aria-live="polite"></div>
    <div class="sd-info"><span id="sd-time">0:00</span><span id="sd-lvl"></span><span id="sd-err"></span></div>
    <div class="sd-pad" id="sd-pad"></div>
    <div class="sd-tools">
      <button class="btn alt" id="sd-notes" aria-pressed="false">Notes</button>
      <button class="btn alt" id="sd-erase">Effacer</button>
      <button class="btn alt" id="sd-undo">Annuler</button>
      <button class="btn alt" id="sd-hint">Indice</button>
    </div>
    <div class="ctl" style="margin-top:10px">
      <select id="sd-level" aria-label="Niveau">${Object.entries(LEVELS).map(([k,v])=>`<option value="${k}">${v.label}</option>`).join('')}</select>
      <label class="chk"><input type="checkbox" id="sd-check"> Signaler les erreurs</label>
    </div>
    <div class="ctl" style="margin-top:10px">
      <button class="btn alt" id="sd-auto">Remplir les notes</button>
      <button class="btn" id="sd-new">Nouvelle grille</button>
    </div>
    <p class="q-legend">Touchez une case puis un chiffre. Le mode Notes sert à garder plusieurs candidats au crayon. Au clavier : chiffres, flèches, Retour arrière, N pour les notes.</p>
  </div>
</div>`;
const $=id=>document.getElementById(id);
const R=i=>(i/9)|0,C=i=>i%9,B=i=>((R(i)/3)|0)*3+((C(i)/3)|0);
const PEERS=Array.from({length:81},(_,i)=>{const s=[];for(let j=0;j<81;j++)if(j!==i&&(R(j)===R(i)||C(j)===C(i)||B(j)===B(i)))s.push(j);return s;});
const bits=m=>{let n=0;while(m){m&=m-1;n++;}return n;};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};

/* résolution par retour arrière avec la case la plus contrainte d'abord */
function solve(grid,limit,random){
  const g=grid.slice(),rw=Array(9).fill(0),cl=Array(9).fill(0),bx=Array(9).fill(0);
  for(let i=0;i<81;i++)if(g[i]){const b=1<<g[i];if(rw[R(i)]&b||cl[C(i)]&b||bx[B(i)]&b)return{count:0};rw[R(i)]|=b;cl[C(i)]|=b;bx[B(i)]|=b;}
  let count=0,first=null;
  (function rec(){
    let best=-1,bm=0,bc=10;
    for(let i=0;i<81;i++)if(!g[i]){const m=~(rw[R(i)]|cl[C(i)]|bx[B(i)])&0x3fe,c=bits(m);if(c<bc){bc=c;best=i;bm=m;if(c<2)break;}}
    if(best<0){count++;if(!first)first=g.slice();return count>=limit;}
    if(!bm)return false;
    const ds=[];for(let d=1;d<=9;d++)if(bm&1<<d)ds.push(d);
    if(random)shuffle(ds);
    const r=R(best),c=C(best),x=B(best);
    for(const d of ds){const b=1<<d;g[best]=d;rw[r]|=b;cl[c]|=b;bx[x]|=b;const stop=rec();rw[r]&=~b;cl[c]&=~b;bx[x]&=~b;g[best]=0;if(stop)return true;}
    return false;
  })();
  return{count,first};
}
/* la grille se résout-elle avec les seuls singletons (nu et caché) ? */
function bySingles(grid){
  const g=grid.slice();
  const cand=i=>{let m=0x3fe;for(const j of PEERS[i])if(g[j])m&=~(1<<g[j]);return m;};
  for(;;){
    let moved=false,empty=0;
    for(let i=0;i<81;i++)if(!g[i]){empty++;const m=cand(i);if(!m)return false;if(bits(m)===1){g[i]=31-Math.clz32(m);moved=true;}}
    if(!empty)return true;
    if(moved)continue;
    for(let u=0;u<27&&!moved;u++){
      const cells=[];for(let i=0;i<81;i++)if((u<9?R(i):u<18?C(i)+9:B(i)+18)===u)cells.push(i);
      for(let d=1;d<=9&&!moved;d++){
        if(cells.some(i=>g[i]===d))continue;
        const spots=cells.filter(i=>!g[i]&&cand(i)&1<<d);
        if(spots.length===1){g[spots[0]]=d;moved=true;}
      }
    }
    if(!moved)return false;
  }
}
function generate(level){
  const L=LEVELS[level];
  for(let tries=0;tries<12;tries++){
    const sol=solve(Array(81).fill(0),1,true).first;
    const puz=sol.slice();let givens=81;
    for(const i of shuffle([...Array(81).keys()])){
      if(givens<=L.givens)break;
      const v=puz[i];puz[i]=0;
      if(solve(puz,2).count!==1||(L.singles&&!bySingles(puz)))puz[i]=v;else givens--;
    }
    if(givens<=L.givens+3||tries===11){
      if(!L.singles&&bySingles(puz)&&tries<11)continue;
      return{puz,sol};
    }
  }
}

let S=null,noteMode=false,timer=null;
function fresh(level){
  const {puz,sol}=generate(level);
  S={level,puz,sol,val:puz.slice(),notes:Array(81).fill(0),sel:puz.indexOf(0),time:0,hist:[],errors:0,hints:0,done:false};
  save();render();
}
const save=()=>{try{localStorage.setItem('sd-save',JSON.stringify(S));}catch(e){}};
function load(){try{const s=JSON.parse(localStorage.getItem('sd-save'));if(s&&s.puz&&s.puz.length===81&&LEVELS[s.level])return s;}catch(e){}return null;}
const fmt=t=>{const m=(t/60)|0,s=t%60;return m>=60?((m/60)|0)+' h '+String(m%60).padStart(2,'0'):m+':'+String(s).padStart(2,'0');};

function push(){S.hist.push([S.val.slice(),S.notes.slice()]);if(S.hist.length>300)S.hist.shift();}
function put(d){
  const i=S.sel;if(S.done||i<0||S.puz[i])return;
  if(noteMode){
    if(S.val[i])return;
    push();S.notes[i]^=1<<d;
  }else{
    push();
    if(S.val[i]===d){S.val[i]=0;}
    else{
      S.val[i]=d;S.notes[i]=0;
      for(const j of PEERS[i])S.notes[j]&=~(1<<d);
      if(d!==S.sol[i])S.errors++;
    }
  }
  after();
}
function erase(){const i=S.sel;if(S.done||i<0||S.puz[i]||(!S.val[i]&&!S.notes[i]))return;push();S.val[i]=0;S.notes[i]=0;after();}
function undo(){if(S.done||!S.hist.length)return;[S.val,S.notes]=S.hist.pop();after();}
function hint(){
  if(S.done)return;
  let i=S.sel;
  if(i<0||S.puz[i]||S.val[i]===S.sol[i]){
    const wrong=S.val.findIndex((v,k)=>v&&v!==S.sol[k]);
    if(wrong>=0)i=wrong;
    else{
      /* la case vide la plus contrainte : celle que l'on trouverait d'abord à la main */
      let best=-1,bc=10;
      for(let k=0;k<81;k++)if(!S.val[k]){let m=0x3fe;for(const j of PEERS[k])if(S.val[j])m&=~(1<<S.val[j]);const c=bits(m);if(c<bc){bc=c;best=k;}}
      i=best;
    }
  }
  if(i<0)return;
  push();S.sel=i;S.val[i]=S.sol[i];S.notes[i]=0;for(const j of PEERS[i])S.notes[j]&=~(1<<S.sol[i]);S.hints++;after();
}
function autoNotes(){
  if(S.done)return;push();
  for(let i=0;i<81;i++)if(!S.val[i]){let m=0x3fe;for(const j of PEERS[i])if(S.val[j])m&=~(1<<S.val[j]);S.notes[i]=m;}
  after();
}
function after(){
  if(!S.done&&S.val.every((v,i)=>v===S.sol[i])){S.done=true;S.sel=-1;if(window.Profil)Profil.fin('sudoku','g',S.hints?{}:{score:S.time,mieux:'bas',u:'s',niv:LEVELS[S.level].label});}
  save();render();
}

const cells=[];
for(let i=0;i<81;i++){
  const b=document.createElement('button');b.type='button';b.className='sd-c';b.setAttribute('role','gridcell');
  if(C(i)%3===2&&C(i)<8)b.classList.add('br');
  if(R(i)%3===2&&R(i)<8)b.classList.add('bb');
  b.addEventListener('click',()=>{S.sel=i;render();});
  $('sd-grid').appendChild(b);cells.push(b);
}
for(let d=1;d<=9;d++){
  const b=document.createElement('button');b.type='button';b.className='sd-k';b.dataset.d=d;
  b.innerHTML=`<b>${d}</b><small></small>`;b.setAttribute('aria-label','Chiffre '+d);
  b.addEventListener('click',()=>put(d));$('sd-pad').appendChild(b);
}
function render(){
  const check=$('sd-check').checked,sv=S.sel>=0?S.val[S.sel]:0;
  const conflict=i=>S.val[i]&&PEERS[i].some(j=>S.val[j]===S.val[i]);
  for(let i=0;i<81;i++){
    const b=cells[i],v=S.val[i],given=!!S.puz[i];
    b.className='sd-c'+(C(i)%3===2&&C(i)<8?' br':'')+(R(i)%3===2&&R(i)<8?' bb':'');
    if(given)b.classList.add('given');
    if(i===S.sel)b.classList.add('sel');
    else if(S.sel>=0&&PEERS[S.sel].includes(i))b.classList.add('peer');
    if(sv&&v===sv&&i!==S.sel)b.classList.add('same');
    if(!given&&v&&(conflict(i)||(check&&v!==S.sol[i])))b.classList.add('err');
    if(S.done)b.classList.add('win');
    if(v)b.textContent=v;
    else if(S.notes[i]){let h='<span class="sd-n">';for(let d=1;d<=9;d++)h+=`<i${sv===d?' class="hl"':''}>${S.notes[i]&1<<d?d:''}</i>`;b.innerHTML=h+'</span>';}
    else b.textContent='';
    b.setAttribute('aria-label',`Ligne ${R(i)+1}, colonne ${C(i)+1}, ${v?v:'vide'}${given?' (donné)':''}`);
    b.setAttribute('aria-selected',i===S.sel);
  }
  const cnt=Array(10).fill(0);for(const v of S.val)cnt[v]++;
  for(const k of $('sd-pad').children){const d=+k.dataset.d;k.querySelector('small').textContent=9-cnt[d]>0?9-cnt[d]:'';k.disabled=S.done||cnt[d]>=9&&!noteMode;k.classList.toggle('on',sv===d);}
  $('sd-notes').setAttribute('aria-pressed',noteMode);$('sd-notes').classList.toggle('on',noteMode);
  $('sd-notes').textContent=noteMode?'Notes : oui':'Notes';
  $('sd-lvl').textContent='Niveau '+LEVELS[S.level].label.toLowerCase();
  $('sd-level').value=S.level;
  $('sd-err').textContent=check?(S.errors?S.errors+' erreur'+(S.errors>1?'s':''):'0 erreur'):(S.hints?S.hints+' indice'+(S.hints>1?'s':''):'');
  $('sd-time').textContent=fmt(S.time);
  const left=S.val.filter(v=>!v).length;
  $('sd-status').textContent=S.done?`Bravo, grille terminée en ${fmt(S.time)}${S.hints?' (avec '+S.hints+' indice'+(S.hints>1?'s':'')+')':''} !`:noteMode?'Mode notes : touchez les chiffres candidats':left+' case'+(left>1?'s':'')+' à remplir';
}
const active=()=>location.hash.slice(1).split('/')[0]==='sudoku'&&!document.hidden;
function tick(){if(S&&!S.done&&active()){S.time++;$('sd-time').textContent=fmt(S.time);if(S.time%10===0)save();}}
timer=setInterval(tick,1000);

$('sd-notes').onclick=()=>{noteMode=!noteMode;render();};
$('sd-erase').onclick=erase;
$('sd-undo').onclick=undo;
$('sd-hint').onclick=hint;
$('sd-auto').onclick=autoNotes;
$('sd-check').onchange=()=>{try{localStorage.setItem('sd-check',$('sd-check').checked?'1':'');}catch(e){}render();};
const startNew=()=>{$('sd-status').textContent='Préparation de la grille…';setTimeout(()=>fresh($('sd-level').value),20);};
$('sd-new').onclick=startNew;
$('sd-level').onchange=()=>{if(S.done||S.val.every((v,i)=>v===S.puz[i])||confirmNew())startNew();else $('sd-level').value=S.level;};
let warned=0;
function confirmNew(){
  /* pas de boîte de dialogue : un second choix dans les 4 s confirme */
  if(Date.now()-warned<4000)return true;
  warned=Date.now();$('sd-status').textContent='Grille en cours : choisissez encore le niveau pour en commencer une nouvelle.';
  return false;
}
document.addEventListener('keydown',e=>{
  if(!S||location.hash.slice(1).split('/')[0]!=='sudoku'||e.target.closest('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key;
  if(/^[1-9]$/.test(k)){put(+k);e.preventDefault();}
  else if(k==='Backspace'||k==='Delete'||k==='0'){erase();e.preventDefault();}
  else if(k==='n'||k==='N'){noteMode=!noteMode;render();}
  else if(/^Arrow/.test(k)){
    let i=S.sel<0?40:S.sel;const r=R(i),c=C(i);
    if(k==='ArrowUp')i=((r+8)%9)*9+c;if(k==='ArrowDown')i=((r+1)%9)*9+c;
    if(k==='ArrowLeft')i=r*9+(c+8)%9;if(k==='ArrowRight')i=r*9+(c+1)%9;
    S.sel=i;render();cells[i].focus({preventScroll:true});e.preventDefault();
  }
  else if((k==='z'||k==='Z'))undo();
});
try{$('sd-check').checked=!!localStorage.getItem('sd-check');}catch(e){}
let started=false;
const boot=()=>{if(started)return;started=true;const s=load();if(s){S=s;S.hist=S.hist||[];render();}else startNew();};
window.addEventListener('view',e=>{if(e.detail==='sudoku')boot();});
if(location.hash.slice(1).split('/')[0]==='sudoku')boot();
}
