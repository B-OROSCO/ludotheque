{
/* Triangula : jeu original de placement de pièces triangulaires (polyiamants) sur un plateau hexagonal.
   Vous (orange) contre trois joueurs virtuels. */
const N=9,SQ=Math.sqrt(3)/2;
const COLORS=[{n:'Vous',c:'#ff8a3d',d:'#c75f1a'},{n:'Azur',c:'#3a86ff',d:'#2257b0'},{n:'Menthe',c:'#2ec4b6',d:'#1b8c82'},{n:'Prune',c:'#b5179e',d:'#7d0f6d'}];
const isUp=(r,c)=>((r+c)%2+2)%2===0;
const verts=(r,c)=>isUp(r,c)?[[c,r+1],[c+2,r+1],[c+1,r]]:[[c,r],[c+2,r],[c+1,r+1]];
const K=(r,c)=>r+','+c;
const edgeNb=(r,c)=>[[r,c-1],[r,c+1],isUp(r,c)?[r+1,c]:[r-1,c]];
/* ---------- génération des pièces ---------- */
function fromVerts(vs){const ys=vs.map(v=>v[1]),mn=Math.min(...ys),mx=Math.max(...ys);const low=vs.filter(v=>v[1]===mn);if(low.length===2){return [mn,Math.min(low[0][0],low[1][0])];}const hi=vs.filter(v=>v[1]===mx);return [mn,Math.min(hi[0][0],hi[1][0])];}
const toAx=([x,y])=>[(x-y-1)/2,y],fromAx=([a,b])=>[2*a+b+1,b];
const rot=([a,b])=>[-b,a+b],refl=([a,b])=>[a+b,-b];
function transform(cells,k,f){return cells.map(([r,c])=>fromVerts(verts(r,c).map(v=>{let p=toAx(v);if(f)p=refl(p);for(let i=0;i<k;i++)p=rot(p);return fromAx(p);})));}
function norm(cells){const mr=Math.min(...cells.map(x=>x[0])),mc=Math.min(...cells.map(x=>x[1]));let dr=-mr,dc=-mc;if((dr+dc)%2)dc-=1;return cells.map(([r,c])=>[r+dr,c+dc]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);}
const keyOf=cells=>norm(cells).map(x=>x.join(',')).join(';');
function orientations(cells){const seen=new Map();for(const f of [0,1])for(let k=0;k<6;k++){const t=norm(transform(cells,k,f));const kk=t.map(x=>x.join(',')).join(';');if(!seen.has(kk))seen.set(kk,t);}return [...seen.values()];}
function canon(cells){return orientations(cells).map(o=>o.map(x=>x.join(',')).join(';')).sort()[0];}
const PIECES=[];
{let level=[[[0,0]]];const all=new Map([[canon([[0,0]]),[[0,0]]]]);
 for(let s=2;s<=6;s++){const next=new Map();for(const p of level)for(const [r,c] of p)for(const [a,b] of edgeNb(r,c)){if(p.some(x=>x[0]===a&&x[1]===b))continue;const q=p.concat([[a,b]]);const k=canon(q);if(!next.has(k))next.set(k,norm(q));}
  level=[...next.values()];for(const [k,v] of next)all.set(k,v);}
 for(const v of all.values())PIECES.push(v);
 PIECES.sort((a,b)=>a.length-b.length);}
const ORIENTS=PIECES.map(orientations);
/* ---------- plateau ---------- */
const CELLS=[],INB=new Set();
for(let r=0;r<2*N;r++)for(let c=-2*N-2;c<=2*N+2;c++){const vs=verts(r,c);const cx=vs.reduce((a,v)=>a+v[0],0)/6,cy=(vs.reduce((a,v)=>a+v[1],0)/3-N)*SQ;if(Math.abs(cy)<=N*SQ&&Math.abs(cx)+Math.abs(cy)/Math.sqrt(3)<=N-1e-9+.0001){CELLS.push([r,c]);INB.add(K(r,c));}}
const minC=Math.min(...CELLS.map(x=>x[1]));
const STARTS=[[N-4,-3],[N-4,4],[N+3,-3],[N+3,4],[N-1,-7],[N,8]].map(([r,c])=>{const k=CELLS.reduce((b,x)=>{const d=Math.hypot(x[0]-r,(x[1]-c)/2);return d<b.d?{d,x}:b;},{d:1e9}).x;return k;});
const vertKeys=(r,c)=>verts(r,c).map(v=>v.join(','));
/* ---------- état ---------- */
const root=document.getElementById('g-app');
root.innerHTML=`<div class="p-wrap">
  <div><svg id="g-svg" class="g-board" role="img" aria-label="Plateau hexagonal de Triangula"></svg></div>
  <div class="p-side">
    <div class="q-status" id="g-status" aria-live="polite"></div>
    <div class="g-scores" id="g-scores"></div>
    <div class="ctl"><button class="btn alt" id="g-rot">Tourner (R)</button><button class="btn alt" id="g-flip">Retourner (F)</button><button class="btn alt" id="g-pass">Je ne peux plus jouer</button></div>
    <h3 style="margin-top:12px">Vos pièces</h3>
    <div class="g-tray" id="g-tray"></div>
    <div class="ctl" style="margin-top:10px"><button class="btn" id="g-new">Nouvelle partie</button></div>
  </div></div>`;
const $=id=>document.getElementById(id);
let S,hover=null,timer=null;
function fresh(){S={owner:new Map(),left:[0,1,2,3].map(()=>PIECES.map((_,i)=>i)),first:[true,true,true,true],done:[false,false,false,false],lastMono:[false,false,false,false],turn:0,sel:PIECES.length-1,ori:0,usedStarts:new Set(),over:false,msg:'À vous : choisissez une pièce et posez-la sur un point de départ (rond blanc).'};}
function legal(p,cells){
  let corner=false,start=false;
  for(const [r,c] of cells){const k=K(r,c);if(!INB.has(k)||S.owner.has(k))return false;
    for(const [a,b] of edgeNb(r,c))if(S.owner.get(K(a,b))===p)return false;
    if(STARTS.some(s=>s[0]===r&&s[1]===c)&&!S.usedStarts.has(K(r,c)))start=true;}
  if(S.first[p])return start;
  const vk=new Set(cells.flatMap(([r,c])=>vertKeys(r,c)));
  for(const [k,o] of S.owner)if(o===p){const [r,c]=k.split(',').map(Number);if(vertKeys(r,c).some(v=>vk.has(v))){corner=true;break;}}
  return corner;
}
function place(p,pi,cells){
  for(const [r,c] of cells){S.owner.set(K(r,c),p);if(STARTS.some(s=>s[0]===r&&s[1]===c))S.usedStarts.add(K(r,c));}
  S.left[p]=S.left[p].filter(x=>x!==pi);S.first[p]=false;S.lastMono[p]=PIECES[pi].length===1;
  if(!S.left[p].length)S.done[p]=true;
}
function anchors(p){
  if(S.first[p])return STARTS.filter(s=>!S.usedStarts.has(K(...s)));
  const vk=new Set();for(const [k,o] of S.owner)if(o===p){const [r,c]=k.split(',').map(Number);vertKeys(r,c).forEach(v=>vk.add(v));}
  const out=[];for(const [r,c] of CELLS){const k=K(r,c);if(S.owner.has(k))continue;if(edgeNb(r,c).some(([a,b])=>S.owner.get(K(a,b))===p))continue;if(vertKeys(r,c).some(v=>vk.has(v)))out.push([r,c]);}
  return out;
}
function moves(p,limit){
  const res=[],an=anchors(p);
  for(const pi of S.left[p].slice().sort((a,b)=>PIECES[b].length-PIECES[a].length))for(const o of ORIENTS[pi])for(const [ar,ac] of an)for(const [pr,pc] of o){
    const dr=ar-pr,dc=ac-pc;if(((dr+dc)%2+2)%2)continue;
    const cells=o.map(([r,c])=>[r+dr,c+dc]);
    if(legal(p,cells)){res.push({pi,cells});if(limit&&res.length>=limit)return res;}
  }
  return res;
}
function score(p){const left=S.left[p].reduce((a,i)=>a+PIECES[i].length,0);return -left+(S.left[p].length?0:15+(S.lastMono[p]?5:0));}
function advance(){
  if([0,1,2,3].every(p=>S.done[p])){S.over=true;const sc=[0,1,2,3].map(score),best=Math.max(...sc);const w=sc.map((s,i)=>s===best?COLORS[i].n:null).filter(Boolean);S.msg=`Partie terminée. ${w.length>1?'Égalité : '+w.join(', '):w[0]==='Vous'?'Vous gagnez !':w[0]+' gagne.'}`;render();if(window.Profil)Profil.fin('trigon',sc[0]<best?'p':w.length>1?'n':'g',{score:sc[0]});return;}
  do{S.turn=(S.turn+1)%4;}while(S.done[S.turn]);
  if(S.turn!==0){render();timer=setTimeout(botTurn,350);}
  else{if(!moves(0,1).length){S.done[0]=true;S.msg='Vous ne pouvez plus rien poser : les autres terminent la partie.';render();timer=setTimeout(advance,600);return;}S.msg='À vous de jouer.';render();}
}
function botTurn(){
  const p=S.turn,ms=moves(p);
  if(!ms.length){S.done[p]=true;S.msg=`${COLORS[p].n} ne peut plus jouer.`;advance();return;}
  const center=[N-.5,0];
  let best=null,bv=-1e9;
  for(const m of ms){
    const size=PIECES[m.pi].length;
    let v=size*12+Math.random()*4;
    const cr=m.cells.reduce((a,x)=>a+x[0],0)/size,cc=m.cells.reduce((a,x)=>a+x[1],0)/size;
    v-=Math.hypot(cr-center[0],(cc-center[1])/2)*(S.left[p].length>14?1.2:.3);
    for(const [r,c] of m.cells)for(const [a,b] of edgeNb(r,c)){const o=S.owner.get(K(a,b));if(o!==undefined&&o!==p)v+=1.5;}
    if(v>bv){bv=v;best=m;}
  }
  place(p,best.pi,best.cells);S.msg=`${COLORS[p].n} pose une pièce de ${PIECES[best.pi].length}.`;advance();
}
/* ---------- dessin ---------- */
const U=26;
const px=([x,y])=>[(x-minC+2)*U/2,y*U*SQ+6];
const poly=(r,c)=>verts(r,c).map(v=>px(v).map(n=>n.toFixed(1)).join(',')).join(' ');
function ghostCells(){if(!hover||S.turn!==0||S.over||!S.left[0].includes(S.sel))return null;const o=ORIENTS[S.sel][S.ori%ORIENTS[S.sel].length];const [hr,hc]=hover;const anc=o.find(([r,c])=>isUp(r,c)===isUp(hr,hc));if(!anc)return null;return o.map(([r,c])=>[r+hr-anc[0],c+hc-anc[1]]);}
function render(){
  const svg=$('g-svg'),maxX=Math.max(...CELLS.map(x=>x[1]))+2;
  const W=(maxX-minC+4)*U/2,H=2*N*U*SQ+12;
  svg.setAttribute('viewBox',`0 0 ${W.toFixed(0)} ${H.toFixed(0)}`);
  const g=ghostCells(),ok=g&&legal(0,g),gk=new Set(g?g.map(x=>K(...x)):[]);
  let h='';
  for(const [r,c] of CELLS){const k=K(r,c),o=S.owner.get(k);
    let fill=o!==undefined?COLORS[o].c:'var(--gcell)';
    if(gk.has(k))fill=ok?'#ff8a3dcc':'#e5383b88';
    h+=`<polygon points="${poly(r,c)}" fill="${fill}" stroke="${o!==undefined?COLORS[o].d:'var(--gline)'}" stroke-width="1" data-k="${k}"/>`;}
  for(const s of STARTS)if(!S.usedStarts.has(K(...s))){const vs=verts(...s).map(px);const cx=vs.reduce((a,v)=>a+v[0],0)/3,cy=vs.reduce((a,v)=>a+v[1],0)/3;h+=`<circle cx="${cx}" cy="${cy}" r="4.5" fill="#fff" stroke="#888" pointer-events="none"/>`;}
  svg.innerHTML=h;
  $('g-scores').innerHTML=COLORS.map((c,i)=>`<div class="${S.turn===i&&!S.over?'turn':''}"><i style="background:${c.c}"></i><b>${c.n}</b><span>${S.left[i].length} pièces · ${S.left[i].reduce((a,x)=>a+PIECES[x].length,0)} triangles${S.done[i]?' · fini':''}</span><em>${score(i)}</em></div>`).join('');
  $('g-tray').innerHTML=PIECES.map((p,i)=>{if(!S.left[0].includes(i))return `<span class="g-pc used"></span>`;const o=i===S.sel?ORIENTS[i][S.ori%ORIENTS[i].length]:p;const xs=o.flatMap(([r,c])=>verts(r,c).map(v=>v[0])),ys=o.flatMap(([r,c])=>verts(r,c).map(v=>v[1]));const x0=Math.min(...xs),y0=Math.min(...ys),w=(Math.max(...xs)-x0)/2,hh=(Math.max(...ys)-y0)*SQ;return `<button class="g-pc${i===S.sel?' sel':''}" data-i="${i}" aria-label="Pièce de ${p.length} triangle${p.length>1?'s':''}"><svg viewBox="${-.3} ${-.3} ${w+.6} ${hh+.6}">${o.map(([r,c])=>`<polygon points="${verts(r,c).map(([x,y])=>((x-x0)/2).toFixed(2)+','+((y-y0)*SQ).toFixed(2)).join(' ')}" fill="#ff8a3d" stroke="#c75f1a" stroke-width=".06"/>`).join('')}</svg></button>`;}).join('');
  $('g-status').textContent=S.msg;
  $('g-pass').hidden=S.turn!==0||S.over;
}
$('g-svg').addEventListener('pointermove',e=>{const t=e.target.closest('polygon');if(!t)return;const k=t.dataset.k.split(',').map(Number);if(!hover||hover[0]!==k[0]||hover[1]!==k[1]){hover=k;render();}});
$('g-svg').addEventListener('pointerleave',()=>{hover=null;render();});
$('g-svg').addEventListener('click',e=>{
  if(S.turn!==0||S.over)return;const t=e.target.closest('polygon');if(!t)return;
  const k=t.dataset.k.split(',').map(Number);
  if(!hover||hover[0]!==k[0]||hover[1]!==k[1]){hover=k;render();return;}
  const g=ghostCells();
  if(g&&legal(0,g)){place(0,S.sel,g);hover=null;const nx=S.left[0].slice().sort((a,b)=>PIECES[b].length-PIECES[a].length)[0];S.sel=nx===undefined?-1:nx;S.ori=0;advance();}
  else{S.msg=S.first[0]?'Votre première pièce doit couvrir un point de départ libre (rond blanc).':'Placement impossible : votre pièce doit toucher une de vos pièces par un coin, jamais par un côté.';render();}
});
$('g-tray').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;S.sel=+b.dataset.i;S.ori=0;render();});
const rotate=()=>{if(S.sel>=0){S.ori=(S.ori+1)%ORIENTS[S.sel].length;render();}};
const flip=()=>{if(S.sel<0)return;const o=ORIENTS[S.sel][S.ori%ORIENTS[S.sel].length];const f=norm(transform(o,0,1)).map(x=>x.join(',')).join(';');const j=ORIENTS[S.sel].findIndex(x=>x.map(y=>y.join(',')).join(';')===f);if(j>=0)S.ori=j;render();};
$('g-rot').addEventListener('click',rotate);$('g-flip').addEventListener('click',flip);
$('g-pass').addEventListener('click',()=>{if(S.turn!==0)return;S.done[0]=true;S.msg='Vous arrêtez : les autres terminent la partie.';advance();});
document.addEventListener('keydown',e=>{if(location.hash!=='#trigon')return;if(e.key==='r'||e.key==='R'){rotate();}if(e.key==='f'||e.key==='F'){flip();}});
$('g-new').addEventListener('click',()=>{clearTimeout(timer);fresh();render();});
window.__trigon={PIECES,CELLS,STARTS,moves:p=>moves(p),get S(){return S;},fresh,place,botTurn};
fresh();render();
}
