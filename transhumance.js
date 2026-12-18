{
/* Transhumance : version originale sur la mécanique de Battle Sheep (séparer un troupeau
   et envoyer une partie en ligne droite jusqu'au bout). Nom, visuel et code propres au site. */
const SQ=Math.sqrt(3),R=26,HERD=16,PER=4;
const DIRS=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
const COLORS=[
  {name:'Laine',fill:'#f4ede0',edge:'#b9ab92',ink:'#3a3226'},
  {name:'Charbon',fill:'#3b3d4a',edge:'#16171d',ink:'#ffffff'},
  {name:'Roux',fill:'#d0662b',edge:'#8a3d14',ink:'#ffffff'},
  {name:'Bleuet',fill:'#4a6fd1',edge:'#26408a',ink:'#ffffff'}
];
const GRASS=['#7cb04a','#8abb56','#73a542','#94c562','#82b54f','#6f9f3f'];
const root=document.getElementById('bs-app');
root.innerHTML=`<div class="bs-wrap">
  <div class="bs-board"><svg id="bs-svg" role="img" aria-label="Pâturage de Transhumance"></svg></div>
  <div class="bs-side">
    <div class="q-status" id="bs-status" aria-live="polite"></div>
    <div class="bs-pick" id="bs-pick" hidden><span>Moutons qui partent</span><button class="btn alt" id="bs-minus" aria-label="Un mouton de moins">−</button><b id="bs-k">1</b><button class="btn alt" id="bs-plus" aria-label="Un mouton de plus">+</button></div>
    <div class="ctl bs-rotc" id="bs-rotc" hidden><button class="btn alt" id="bs-rot">Tourner la tuile</button><button class="btn" id="bs-ok" disabled>Poser ici</button></div>
    <div class="bs-players" id="bs-players"></div>
    <p class="q-legend" id="bs-legend"></p>
    <div class="ctl">
      <select id="bs-mode" aria-label="Adversaires"><option value="ia">Contre l'ordinateur</option><option value="duo">À plusieurs sur cet écran</option></select>
      <select id="bs-n" aria-label="Nombre de joueurs"><option value="2">2 joueurs</option><option value="3">3 joueurs</option><option value="4">4 joueurs</option></select>
      <select id="bs-lvl" aria-label="Niveau de l'ordinateur"><option value="1">Ordinateur malin</option><option value="0">Ordinateur débutant</option></select>
      <select id="bs-field" aria-label="Pâturage"><option value="auto">Pâturage tiré au hasard</option><option value="build">Pâturage construit à tour de rôle</option></select>
    </div>
    <div class="ctl" style="margin-top:10px">
      <button class="btn alt" id="bs-undo">Annuler</button>
      <button class="btn" id="bs-new">Nouvelle partie</button>
    </div>
  </div></div>`;
const $=id=>document.getElementById(id);
const K=(q,r)=>q+','+r;
const P=k=>k.split(',').map(Number);
const px=(q,r)=>[R*SQ*(q+r/2),R*1.5*r];

/* tuiles de quatre cases en losange : trois orientations */
const ORIENTS=(()=>{
  let s=[[0,0],[1,0],[0,1],[1,1]];const out=[],seen=new Set();
  for(let i=0;i<6;i++){
    const mq=Math.min(...s.map(c=>c[0])),mr=Math.min(...s.map(c=>c[1]));
    const n=s.map(([q,r])=>[q-mq,r-mr]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const k=n.join(';');if(!seen.has(k)){seen.add(k);out.push(n);}
    s=s.map(([q,r])=>[-r,q+r]);
  }
  return out;
})();

let S,hist=[],tok=0,hover=null;
const human=()=>S.phase!=='over'&&!S.players[S.cur].ai;
const run=(q,r,d,stk=S.stacks)=>{let n=0;for(;;){q+=DIRS[d][0];r+=DIRS[d][1];const k=K(q,r);if(!S.cells.has(k)||stk.has(k))return n;n++;}};
function dest(q,r,d,stk=S.stacks){
  let n=0;for(;;){const a=q+DIRS[d][0],b=r+DIRS[d][1],k=K(a,b);if(!S.cells.has(k)||stk.has(k))break;q=a;r=b;n++;}
  return n?K(q,r):null;
}
function movesOf(p,stk=S.stacks){
  const out=[];
  for(const [k,s] of stk){if(s.p!==p||s.n<2)continue;const [q,r]=P(k);for(let d=0;d<6;d++){const t=dest(q,r,d,stk);if(t)out.push({from:k,to:t,n:s.n});}}
  return out;
}
const isEdge=k=>{const [q,r]=P(k);return DIRS.some(([a,b])=>!S.cells.has(K(q+a,r+b)));};

/* ---------- construction du pâturage ---------- */
function placements(){
  const res=[],seen=new Set(),spots=new Set();
  for(const k of S.cells.keys()){const [q,r]=P(k);for(const [a,b] of DIRS){const n=K(q+a,r+b);if(!S.cells.has(n))spots.add(n);}}
  for(const sp of spots){const [sq,sr]=P(sp);
    ORIENTS.forEach((o,oi)=>{for(const [cq,cr] of o){
      const cells=o.map(([q,r])=>[q+sq-cq,r+sr-cr]),keys=cells.map(([q,r])=>K(q,r));
      if(keys.some(k=>S.cells.has(k)))continue;
      const id=keys.slice().sort().join(';');if(seen.has(id))continue;seen.add(id);
      let contact=0;for(const [q,r] of cells)for(const [a,b] of DIRS)if(S.cells.has(K(q+a,r+b)))contact++;
      res.push({keys,oi,contact});
    }});
  }
  return res;
}
function putTile(keys){const id=S.tiles++;for(const k of keys)S.cells.set(k,id);}
function pickPlacement(){
  const L=placements();let tot=0;const w=L.map(p=>{const v=Math.pow(p.contact,1.6)+0.5;tot+=v;return v;});
  let x=Math.random()*tot;for(let i=0;i<L.length;i++){x-=w[i];if(x<=0)return L[i];}
  return L[L.length-1];
}
function firstTile(){putTile(ORIENTS[Math.floor(Math.random()*3)].map(([q,r])=>K(q,r)));}

/* ---------- partie ---------- */
function newGame(){
  tok++;hist=[];hover=null;
  const mode=$('bs-mode').value,n=+$('bs-n').value,lvl=+$('bs-lvl').value;
  const players=COLORS.slice(0,n).map((c,i)=>({...c,i,ai:mode==='ia'&&i>0,label:mode==='ia'?(i?(n>2?'Ordinateur '+i:'L’ordinateur'):'Vous'):c.name}));
  S={phase:'build',players,cur:0,cells:new Map(),stacks:new Map(),tiles:0,placed:0,sel:null,k:1,orient:0,ghost:null,last:null,mode,lvl,field:$('bs-field').value};
  firstTile();
  if(S.field==='auto'){while(S.tiles<PER*n)putTile(pickPlacement().keys);S.phase='place';S.cur=0;}
  else S.cur=n>1?1:0;
  $('bs-lvl').hidden=mode!=='ia';
  step();
}
const snap=()=>JSON.stringify({...S,cells:[...S.cells],stacks:[...S.stacks]});
function restore(s){const o=JSON.parse(s);S={...o,cells:new Map(o.cells),stacks:new Map(o.stacks)};}
function advance(){
  const n=S.players.length;S.sel=null;S.ghost=null;
  if(S.phase==='build'){if(S.tiles>=PER*n){S.phase='place';S.cur=0;}else S.cur=(S.cur+1)%n;}
  else if(S.phase==='place'){S.placed++;if(S.placed>=n){S.phase='play';S.cur=n-1;nextPlayer();}else S.cur=(S.cur+1)%n;}
  else nextPlayer();
  step();
}
function nextPlayer(){
  const n=S.players.length;
  for(let i=1;i<=n;i++){const p=(S.cur+i)%n;if(movesOf(p).length){S.cur=p;return;}}
  S.phase='over';
  if(window.Profil){
    const sc=S.players.map(p=>score(p.i)),b=(x,y)=>sc[y].cells-sc[x].cells||sc[y].herd-sc[x].herd;
    const ord=S.players.map(p=>p.i).sort(b),moi=S.mode==='ia'?0:-1;
    Profil.fin('sheep',moi<0?null:b(moi,ord[0])===0?(ord.filter(i=>b(i,ord[0])===0).length>1?'n':'g'):'p',moi<0?{}:{score:sc[moi].cells,u:'cases'});
  }
}
function step(){
  render();
  if(S.phase!=='over'&&S.players[S.cur].ai){const t=tok;setTimeout(()=>{if(t===tok)aiAct();},S.phase==='build'?350:600);}
}
function doMove(from,to,k){
  const s=S.stacks.get(from);s.n-=k;S.stacks.set(to,{p:s.p,n:k});S.last={from,to};
}
function score(p){
  const own=[...S.stacks].filter(([,s])=>s.p===p).map(([k])=>k),set=new Set(own),seen=new Set();let big=0;
  for(const k of own){if(seen.has(k))continue;let c=0;const st=[k];seen.add(k);
    while(st.length){const x=st.pop();c++;const [q,r]=P(x);for(const [a,b] of DIRS){const y=K(q+a,r+b);if(set.has(y)&&!seen.has(y)){seen.add(y);st.push(y);}}}
    big=Math.max(big,c);}
  return {cells:own.length,herd:big};
}

/* ---------- ordinateur ---------- */
function value(p,stk){
  let v=0;
  for(const [k,s] of stk){if(s.p!==p)continue;v+=10;if(s.n<2)continue;
    const [q,r]=P(k);let f=0,reach=0;
    for(let d=0;d<6;d++){const n=run(q,r,d,stk);if(n){f++;reach+=Math.min(n,4);}}
    const x=s.n-1;
    if(!f)v-=x*4;else v+=Math.min(x,f)*3+Math.min(x,reach)*1.2-Math.max(0,x-reach)*1.5;
  }
  return v;
}
function evalFor(p,stk){
  const n=S.players.length;let o=0;
  for(let i=0;i<n;i++)if(i!==p)o+=value(i,stk);
  return value(p,stk)-o/(n-1)*(n===2?1:0.9);
}
function aiAct(){
  if(S.phase==='over'||!S.players[S.cur].ai)return;
  const p=S.cur;
  if(S.phase==='build'){putTile(pickPlacement().keys);advance();return;}
  if(S.phase==='place'){
    let best=-1e9,bk=null;
    for(const k of S.cells.keys()){if(S.stacks.has(k)||!isEdge(k))continue;const [q,r]=P(k);
      let v=0;for(let d=0;d<6;d++){const n=run(q,r,d);v+=n?3+Math.min(n,5):0;}
      for(const [ok] of S.stacks){const [a,b]=P(ok);const dd=(Math.abs(q-a)+Math.abs(r-b)+Math.abs(q+r-a-b))/2;if(dd<3)v-=3-dd;}
      v+=Math.random()*(S.lvl?1.5:12);
      if(v>best){best=v;bk=k;}}
    S.stacks.set(bk,{p,n:HERD});S.last={to:bk};advance();return;
  }
  let best=-1e9,bm=null;
  for(const m of movesOf(p)){
    for(let k=1;k<m.n;k++){
      const stk=new Map(S.stacks);stk.set(m.from,{p,n:m.n-k});stk.set(m.to,{p,n:k});
      const v=evalFor(p,stk)+Math.random()*(S.lvl?0.6:30);
      if(v>best){best=v;bm={...m,k};}
    }
  }
  if(bm)doMove(bm.from,bm.to,bm.k);
  advance();
}

/* ---------- dessin ---------- */
const hexPts=(cx,cy,r)=>Array.from({length:6},(_,i)=>{const a=Math.PI/180*(60*i-30);return (cx+r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1);}).join(' ');
function token(cx,cy,pl,n,cls){
  let h=`<g class="${cls||''}">`;
  const layers=Math.min(n,4)-1;
  for(let i=layers;i>=1;i--)h+=`<ellipse cx="${cx}" cy="${cy+i*3}" rx="${R*.62}" ry="${R*.56}" fill="${pl.edge}"/>`;
  h+=`<ellipse cx="${cx+1.5}" cy="${cy+3}" rx="${R*.64}" ry="${R*.58}" fill="#0004"/>`;
  for(let i=0;i<10;i++){const a=i*Math.PI/5;h+=`<circle cx="${(cx+Math.cos(a)*R*.5).toFixed(1)}" cy="${(cy+Math.sin(a)*R*.46).toFixed(1)}" r="${R*.17}" fill="${pl.fill}" stroke="${pl.edge}" stroke-width="1.2"/>`;}
  h+=`<ellipse cx="${cx}" cy="${cy}" rx="${R*.5}" ry="${R*.46}" fill="${pl.fill}"/>`;
  h+=`<text x="${cx}" y="${cy+5.5}" text-anchor="middle" font-family="Baloo 2,Nunito,sans-serif" font-weight="800" font-size="16" fill="${pl.ink}">${n}</text></g>`;
  return h;
}
function ghostKeys(at){
  if(!at)return null;
  const L=placements().filter(p=>p.oi===S.orient&&p.keys.includes(at));
  if(!L.length)return null;
  L.sort((a,b)=>b.contact-a.contact);return L[0].keys;
}
function render(){
  const svg=$('bs-svg'),pl=S.players[S.cur];
  const build=S.phase==='build',hum=human();
  const spots=new Set();
  if(build)for(const k of S.cells.keys()){const [q,r]=P(k);for(const [a,b] of DIRS){const n=K(q+a,r+b);if(!S.cells.has(n))spots.add(n);}}
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const k of [...S.cells.keys(),...spots]){const [x,y]=px(...P(k));x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
  const m=build?R*3.2:R*1.4;x0-=m;y0-=m;x1+=m;y1+=m;
  svg.setAttribute('viewBox',`${x0.toFixed(1)} ${y0.toFixed(1)} ${(x1-x0).toFixed(1)} ${(y1-y0).toFixed(1)}`);
  let h=`<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" rx="16" fill="#24463a"/>`;
  if(build&&hum)for(const k of spots){const [x,y]=px(...P(k));h+=`<polygon points="${hexPts(x,y,R-2)}" fill="#ffffff08" stroke="#ffffff30" stroke-dasharray="4 4"/>`;}
  for(const [k,t] of S.cells){const [q,r]=P(k),[x,y]=px(q,r);
    h+=`<polygon points="${hexPts(x,y,R-1.2)}" fill="${GRASS[t%GRASS.length]}" stroke="#1d3a2f" stroke-width="2"/>`;
    h+=`<path d="M${x-7} ${y+9}q2-6 4 0M${x+4} ${y-10}q2-6 4 0" stroke="#00000022" stroke-width="2" fill="none"/>`;}
  if(build&&hum&&S.ghost)for(const k of S.ghost){const [x,y]=px(...P(k));h+=`<polygon points="${hexPts(x,y,R-1.2)}" fill="#ffd23f88" stroke="#ffd23f" stroke-width="2.5"/>`;}
  if(S.phase==='place'&&hum)for(const k of S.cells.keys()){if(S.stacks.has(k)||!isEdge(k))continue;const [x,y]=px(...P(k));h+=`<polygon class="bs-pulse" points="${hexPts(x,y,R-5)}" fill="none" stroke="#ffd23f" stroke-width="2.5" stroke-dasharray="5 4"/>`;}
  if(S.last&&S.last.from){const [a,b]=px(...P(S.last.from)),[c,d]=px(...P(S.last.to));h+=`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#ffffff66" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 8"/>`;}
  const movable=new Set();
  if(S.phase==='play'&&hum)for(const mv of movesOf(S.cur))movable.add(mv.from);
  const targets=[];
  if(S.sel){const [q,r]=P(S.sel);for(let d=0;d<6;d++){const t=dest(q,r,d);if(t)targets.push(t);}
    const [sx,sy]=px(q,r);
    for(const t of targets){const [x,y]=px(...P(t));h+=`<line x1="${sx}" y1="${sy}" x2="${x}" y2="${y}" stroke="#ffd23f" stroke-width="3" stroke-dasharray="6 6" opacity=".8"/><circle cx="${x}" cy="${y}" r="${R*.42}" fill="#ffd23f55" stroke="#ffd23f" stroke-width="3"/>`;}}
  for(const [k,s] of S.stacks){const [x,y]=px(...P(k));
    if(k===S.sel)h+=`<polygon points="${hexPts(x,y,R-3)}" fill="#ffd23f44" stroke="#ffd23f" stroke-width="3.5"/>`;
    else if(movable.has(k)&&!S.sel)h+=`<polygon class="bs-pulse" points="${hexPts(x,y,R-4)}" fill="none" stroke="#fff" stroke-width="2.5"/>`;
    h+=token(x,y,S.players[s.p],s.n);}
  if(S.last&&S.last.to&&S.stacks.has(S.last.to)){const [x,y]=px(...P(S.last.to));h+=`<circle cx="${x+R*.5}" cy="${y-R*.5}" r="4" fill="#ffd23f"/>`;}
  svg.innerHTML=h;
  /* panneau */
  const over=S.phase==='over',scores=S.players.map(p=>score(p.i));
  let rank=null;
  if(over){const ord=S.players.map(p=>p.i).sort((a,b)=>scores[b].cells-scores[a].cells||scores[b].herd-scores[a].herd);rank=ord;}
  $('bs-players').innerHTML=S.players.map(p=>{
    const sc=scores[p.i],stuck=S.phase==='play'&&!movesOf(p.i).length;
    const win=over&&rank&&scores[p.i].cells===scores[rank[0]].cells&&scores[p.i].herd===scores[rank[0]].herd;
    return `<div class="bs-pl${!over&&p.i===S.cur?' on':''}${win?' win':''}"><span class="bs-dot" style="background:${p.fill};border-color:${p.edge}"></span><b>${p.label}</b><span class="bs-sc">${sc.cells} case${sc.cells>1?'s':''}${over?' · troupeau de '+sc.herd:''}${stuck?' · bloqué':''}</span></div>`;}).join('');
  const you=S.mode==='ia';
  let msg,leg='';
  if(over){
    const w=rank.filter(i=>scores[i].cells===scores[rank[0]].cells&&scores[i].herd===scores[rank[0]].herd);
    const tie=S.players.filter(p=>scores[p.i].cells===scores[rank[0]].cells).length>1;
    if(w.length>1)msg='Égalité parfaite : '+w.map(i=>S.players[i].label).join(' et ')+' !';
    else{const p=S.players[w[0]];msg=(you&&p.i===0?'Vous gagnez':p.label+' gagne')+' avec '+scores[p.i].cells+' cases'+(tie?', grâce au plus grand troupeau':'')+' !';}
  }else if(!hum)msg=pl.label+(S.phase==='build'?' pose une tuile…':S.phase==='place'?' choisit son départ…':' déplace ses moutons…');
  else{
    const who=you?'À vous':'Au tour de '+pl.label;
    if(S.phase==='build'){msg=`${who} : posez une tuile de pâturage.`;leg='Touchez une case en pointillés pour voir la tuile, tournez-la si besoin, puis posez-la. Elle doit toucher le pâturage par au moins un côté.';}
    else if(S.phase==='place'){msg=`${who} : placez vos ${HERD} moutons sur une case du bord.`;leg='Les cases du bord sont entourées en jaune.';}
    else if(!S.sel){msg=`${who} : choisissez un troupeau.`;leg='Touchez une de vos piles d’au moins deux moutons (entourée de blanc).';}
    else{msg=`${who} : choisissez où ils vont.`;leg='Réglez le nombre de moutons qui partent, puis touchez une arrivée jaune. Ils filent tout droit jusqu’à être arrêtés.';}
  }
  $('bs-status').textContent=msg;
  $('bs-legend').textContent=leg||'Le joueur qui occupe le plus de cases gagne. En cas d’égalité, le plus grand troupeau d’un seul tenant départage.';
  const pk=$('bs-pick');pk.hidden=!S.sel;
  if(S.sel){const n=S.stacks.get(S.sel).n;$('bs-k').textContent=S.k;$('bs-minus').disabled=S.k<=1;$('bs-plus').disabled=S.k>=n-1;}
  $('bs-rotc').hidden=!(build&&hum);$('bs-ok').disabled=!S.ghost;
  $('bs-undo').disabled=!hist.length;
}

/* ---------- interactions ---------- */
function hexAt(e){
  const svg=$('bs-svg'),pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
  const m=svg.getScreenCTM();if(!m)return null;const p=pt.matrixTransform(m.inverse());
  let q=(SQ/3*p.x-p.y/3)/R,r=(2/3*p.y)/R,s=-q-r;
  let rq=Math.round(q),rr=Math.round(r),rs=Math.round(s);
  const dq=Math.abs(rq-q),dr=Math.abs(rr-r),ds=Math.abs(rs-s);
  if(dq>dr&&dq>ds)rq=-rr-rs;else if(dr>ds)rr=-rq-rs;
  return K(rq,rr);
}
function placeGhost(){if(!S.ghost)return;hist.push(snap());putTile(S.ghost);hover=null;advance();}
$('bs-svg').addEventListener('click',e=>{
  if(!human())return;const k=hexAt(e);if(!k)return;
  if(S.phase==='build'){
    if(S.ghost&&S.ghost.includes(k)){placeGhost();return;}
    hover=k;S.ghost=ghostKeys(k);render();return;
  }
  if(S.phase==='place'){
    if(!S.cells.has(k)||S.stacks.has(k)||!isEdge(k))return;
    hist.push(snap());S.stacks.set(k,{p:S.cur,n:HERD});S.last={to:k};advance();return;
  }
  if(S.phase!=='play')return;
  const s=S.stacks.get(k);
  if(S.sel){
    const [q,r]=P(S.sel);
    for(let d=0;d<6;d++)if(dest(q,r,d)===k){hist.push(snap());const from=S.sel;S.sel=null;doMove(from,k,S.k);advance();return;}
    if(k===S.sel){S.sel=null;render();return;}
  }
  if(s&&s.p===S.cur&&s.n>1&&movesOf(S.cur).some(m=>m.from===k)){S.sel=k;S.k=Math.floor(s.n/2);render();}
});
$('bs-svg').addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||!human()||S.phase!=='build')return;
  const k=hexAt(e);if(k===hover)return;hover=k;
  const g=ghostKeys(k);if((g||[]).join()!==(S.ghost||[]).join()){S.ghost=g;render();}
});
$('bs-rot').addEventListener('click',()=>{S.orient=(S.orient+1)%ORIENTS.length;S.ghost=ghostKeys(hover);render();});
$('bs-ok').addEventListener('click',placeGhost);
$('bs-minus').addEventListener('click',()=>{if(S.k>1){S.k--;render();}});
$('bs-plus').addEventListener('click',()=>{const n=S.sel&&S.stacks.get(S.sel).n;if(n&&S.k<n-1){S.k++;render();}});
$('bs-undo').addEventListener('click',()=>{if(!hist.length)return;tok++;restore(hist.pop());S.sel=null;S.ghost=null;step();});
$('bs-new').addEventListener('click',newGame);
for(const id of ['bs-mode','bs-n','bs-lvl','bs-field'])$(id).addEventListener('change',newGame);
newGame();
}
