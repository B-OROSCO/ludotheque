{
/* Pétarade : jeu original d'arène à pétards. Personnages, décors, niveaux et sons créés pour ce site. */
const W=15,H=13,FUSE=2400,FLAME=480,VUE='bomberman';
const COLORS=[{c:'#e63946',d:'#a4161a',n:'Rouge'},{c:'#3a86ff',d:'#1d4ed8',n:'Bleu'},{c:'#2ec4b6',d:'#138a7e',n:'Vert'},{c:'#ffb400',d:'#c27c00',n:'Jaune'}];
const MON={bourdon:{step:430,pts:100,nom:'bourdon'},limace:{step:640,pts:200,nom:'limace'},follet:{step:400,pts:400,nom:'feu follet',ghost:1},herisson:{step:300,pts:800,nom:'hérisson',chase:1}};
const LEVELS=[
  {name:'Le jardin',mon:{limace:3},items:'bf',crates:.5},
  {name:'Les bourdons',mon:{limace:2,bourdon:3},items:'bfv',crates:.55},
  {name:'La haie',mon:{bourdon:5},items:'bff',crates:.62},
  {name:'Feux follets',mon:{bourdon:2,follet:3},items:'bbv',crates:.6},
  {name:'Le verger',mon:{limace:3,follet:2,herisson:1},items:'bfv',crates:.62},
  {name:'Les ronces',mon:{bourdon:3,herisson:3},items:'bff',crates:.66},
  {name:'La nuit',mon:{follet:4,herisson:3},items:'bbfv',crates:.6},
  {name:'Le grand feu',mon:{bourdon:3,follet:3,herisson:4},items:'bbffv',crates:.68}
];
const root=document.getElementById('pt-app');
root.innerHTML=`<div class="f-wrap pt-wrap">
  <div class="f-hud pt-hud"><div><span id="pt-h1">Niveau</span><b id="pt-lv">1</b></div><div><span id="pt-h2">Score</span><b id="pt-sc">0</b></div><div><span id="pt-h3">Vies</span><b id="pt-lf">3</b></div><div><span>Puissance</span><b id="pt-pw">1 · 1</b></div></div>
  <div class="f-screen pt-screen"><canvas id="pt-cv" tabindex="0" aria-label="Arène de Pétarade"></canvas>
    <div class="t-over" id="pt-over"><div><h3 id="pt-ot">Pétarade</h3><p id="pt-op">Posez des pétards pour faire sauter les caisses et les bestioles, puis trouvez la trappe de sortie.</p><button class="btn" id="pt-go">Jouer</button></div></div></div>
  <div class="pt-pad" id="pt-pad"><div class="pt-dir"><button data-k="up" aria-label="Haut" class="u">▲</button><button data-k="left" aria-label="Gauche" class="l">◀</button><button data-k="right" aria-label="Droite" class="r">▶</button><button data-k="down" aria-label="Bas" class="d">▼</button></div><button data-k="bomb" class="pt-bomb" aria-label="Poser un pétard">Pétard</button></div>
  <div class="ctl" style="justify-content:center;margin-top:10px;color:#fff">
    <select id="pt-mode" aria-label="Mode de jeu"><option value="aventure">Aventure (seul)</option><option value="duel1">Duel contre 1 ordinateur</option><option value="duel3" selected>Duel contre 3 ordinateurs</option><option value="duo">Duel à deux sur ce clavier (+ 2 ordinateurs)</option></select>
    <select id="pt-diff" aria-label="Niveau des ordinateurs"><option value="0">Ordinateurs tranquilles</option><option value="1" selected>Ordinateurs malins</option></select>
    <select id="pt-lvsel" aria-label="Choisir le niveau"></select>
    <button class="btn alt" id="pt-pause" style="color:#fff">Pause</button>
    <label class="chk"><input type="checkbox" id="pt-snd" checked> Sons</label>
  </div>
</div>`;
const $=id=>document.getElementById(id);
const cv=$('pt-cv'),ctx=cv.getContext('2d');
$('pt-lvsel').innerHTML=LEVELS.map((l,i)=>`<option value="${i}">Niveau ${i+1} : ${l.name}</option>`).join('');
let T=40,S=null,running=false,paused=false,raf=0,last=0;
const K=(x,y)=>y*W+x,KX=k=>k%W,KY=k=>(k/W)|0;
const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},DL=Object.values(DIRS);

/* ---------- sons ---------- */
let AC=null;
function snd(f1,f2,dur,type='square',vol=.06,noise){
  if(!$('pt-snd').checked)return;
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime,g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    if(noise){const n=AC.sampleRate*dur,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+dur);s.connect(f).connect(g).connect(AC.destination);s.start(t);return;}
    const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+dur);}catch(e){}
}
const SND={pose:()=>snd(300,200,.08,'triangle',.06),boum:()=>snd(1800,90,.55,'',.22,1),item:()=>{snd(660,1320,.1,'triangle',.07);setTimeout(()=>snd(990,1980,.12,'triangle',.06),70);},mort:()=>snd(500,60,.7,'sawtooth',.07),bete:()=>snd(900,300,.18,'square',.04),porte:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>snd(f,f*1.01,.15,'triangle',.07),i*110))};

/* ---------- arène ---------- */
function rnd(n){return Math.floor(Math.random()*n);}
function makeGrid(density,keep){
  const g=new Uint8Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(x===0||y===0||x===W-1||y===H-1||(x%2===0&&y%2===0))g[K(x,y)]=1;
    else if(!keep.has(K(x,y))&&Math.random()<density)g[K(x,y)]=2;
  }
  return g;
}
function around(pts,r){const s=new Set();for(const [x,y] of pts)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(Math.abs(dx)+Math.abs(dy)<=r)s.add(K(x+dx,y+dy));return s;}
function newActor(i,x,y,human){return {i,x,y,fx:x,fy:y,acc:999,mv:0,dir:[0,1],step:180,max:1,range:1,alive:true,human,col:COLORS[i],ai:{wait:0},dead:0};}
function load(){
  const mode=$('pt-mode').value;
  const st={mode,bombs:[],flames:new Map(),hidden:new Map(),items:new Map(),actors:[],mons:[],t:0,over:false,end:0,shake:0,burn:new Map()};
  if(mode==='aventure'){
    const L=LEVELS[S0.lv];st.lv=S0.lv;
    st.grid=makeGrid(L.crates,around([[1,1]],2));
    st.actors.push(Object.assign(newActor(0,1,1,1),S0.keep||{}));
    const free=[];for(let k=0;k<W*H;k++)if(st.grid[k]===0&&KX(k)+KY(k)>7)free.push(k);
    for(const [type,n] of Object.entries(L.mon))for(let i=0;i<n&&free.length;i++){const k=free.splice(rnd(free.length),1)[0];st.mons.push({type,x:KX(k),y:KY(k),fx:KX(k),fy:KY(k),acc:rnd(400),mv:0,dir:DL[rnd(4)],alive:true,dead:0});}
    const crates=[];for(let k=0;k<W*H;k++)if(st.grid[k]===2)crates.push(k);
    const far=crates.filter(k=>KX(k)+KY(k)>9);
    st.exit=(far.length?far:crates).splice(rnd((far.length?far:crates).length),1)[0];
    const rest=crates.filter(k=>k!==st.exit);
    for(const it of L.items){if(!rest.length)break;st.hidden.set(rest.splice(rnd(rest.length),1)[0],it);}
    st.exitOpen=false;st.score=S0.score;st.lives=S0.lives;
  }else{
    const corners=[[1,1],[W-2,H-2],[W-2,1],[1,H-2]];
    st.grid=makeGrid(.72,around(corners,2));
    const n=mode==='duel1'?2:4;
    for(let i=0;i<n;i++)st.actors.push(newActor(i,corners[i][0],corners[i][1],i===0?1:(mode==='duo'&&i===1?2:0)));
    for(const a of st.actors)a.wins=S0.wins[a.i]||0;
    const crates=[];for(let k=0;k<W*H;k++)if(st.grid[k]===2)crates.push(k);
    for(const it of 'bbbbbffffffvvv'){if(!crates.length)break;st.hidden.set(crates.splice(rnd(crates.length),1)[0],it);}
    st.time=150000;st.diff=+$('pt-diff').value;
    if(st.diff===0)for(const a of st.actors)if(!a.human)a.step=215;
  }
  return st;
}
const S0={lv:0,score:0,lives:3,wins:{},keep:null};

/* ---------- règles ---------- */
const bombAt=k=>S.bombs.find(b=>b.k===k);
function walkable(k,ghost){const g=S.grid[k];return (g===0||(ghost&&g===2))&&!bombAt(k);}
function near(o){const t=o.mv?Math.min(1,o.acc/o.mv):1;return t<.5?K(o.fx,o.fy):K(o.x,o.y);}
function tryMove(o,d,ghost){
  const nx=o.x+d[0],ny=o.y+d[1];o.dir=d;
  if(!walkable(K(nx,ny),ghost))return false;
  o.fx=o.x;o.fy=o.y;o.x=nx;o.y=ny;o.acc=0;o.mv=o.step||MON[o.type].step;return true;
}
function placeBomb(a){
  if(!a.alive)return;
  const k=near(a);if(S.grid[k]!==0||bombAt(k))return;
  if(S.bombs.filter(b=>b.own===a).length>=a.max)return;
  S.bombs.push({k,t:FUSE,r:a.range,own:a});SND.pose();
}
function blast(k,r,cb){
  cb(k,0);
  for(const [dx,dy] of DL){let x=KX(k),y=KY(k);
    for(let i=1;i<=r;i++){x+=dx;y+=dy;const kk=K(x,y),g=S.grid[kk];if(g===1)break;const stop=cb(kk,i===r?2:1,dx,dy,g===2);if(g===2||stop)break;}}
}
function explode(b){
  S.bombs.splice(S.bombs.indexOf(b),1);SND.boum();S.shake=160;
  blast(b.k,b.r,(k,end,dx,dy,crate)=>{
    if(crate){S.burn.set(k,FLAME);S.grid[k]=0;const it=S.hidden.get(k);if(it){S.hidden.delete(k);S.items.set(k,{it,safe:FLAME+50});}if(S.exit===k)S.exitShown=true;return true;}
    const f=S.flames.get(k)||{t:0,h:0,v:0};f.t=FLAME;if(dx||end===0)f.h=1;if(dy||end===0)f.v=1;S.flames.set(k,f);
    const it=S.items.get(k);if(it&&it.safe<=0)S.items.delete(k);
    const o=bombAt(k);if(o&&o.t>60){o.t=60;return true;}
  });
}
function kill(a){if(!a.alive)return;a.alive=false;a.dead=1;SND.mort();}
function pickup(a){
  const k=K(a.x,a.y),it=S.items.get(k);if(!it)return;S.items.delete(k);SND.item();
  if(it.it==='b')a.max=Math.min(8,a.max+1);else if(it.it==='f')a.range=Math.min(8,a.range+1);else a.step=Math.max(120,a.step-20);
  if(S.mode==='aventure')S.score+=50;
}

/* ---------- carte des dangers (pour les ordinateurs) ---------- */
function dangerMap(extra){
  const D=new Float32Array(W*H).fill(Infinity);
  const bs=S.bombs.map(b=>({k:b.k,t:b.t,r:b.r}));if(extra)bs.push(extra);
  for(let pass=0;pass<4;pass++)for(const b of bs)blast(b.k,b.r,k=>{const o=bs.find(c=>c.k===k);if(o&&o.t>b.t)o.t=b.t;});
  for(const b of bs)blast(b.k,b.r,k=>{if(b.t<D[k])D[k]=b.t;});
  for(const [k] of S.flames)D[k]=-1;
  return D;
}
function bfs(a,D,goal,flee){
  const start=K(a.x,a.y),prev=new Map([[start,-1]]),dist=new Map([[start,0]]),q=[start];
  while(q.length){
    const k=q.shift(),d=dist.get(k);
    if(k!==start&&goal(k,d)){let c=k;while(prev.get(c)!==start)c=prev.get(c);return {to:c,k,d};}
    for(const [dx,dy] of DL){const n=k+dx+dy*W;if(prev.has(n)||!walkable(n))continue;
      const arr=(d+1)*a.step;
      if(flee?(D[n]<0||(D[n]<Infinity&&Math.abs(D[n]-arr)<a.step*1.6)):D[n]<Infinity)continue;
      prev.set(n,k);dist.set(n,d+1);q.push(n);}
  }
  return null;
}
function enemyInLine(a,k,r){let hit=false;blast(k,r,kk=>{if(S.actors.some(o=>o!==a&&o.alive&&near(o)===kk))hit=true;});return hit;}
function crateInLine(k,r){let hit=false;blast(k,r,(kk,e,dx,dy,crate)=>{if(crate)hit=true;});return hit;}
function canEscape(a,k){
  const D=dangerMap({k,t:FUSE,r:a.range});
  const saved=S.bombs;S.bombs=saved.concat([{k,t:FUSE,r:a.range,own:a}]);
  const res=bfs(a,D,n=>D[n]===Infinity,true);S.bombs=saved;
  return res&&res.d*a.step<FUSE-500;
}
function think(a){
  const D=dangerMap(),here=K(a.x,a.y);
  if(D[here]<Infinity){const r=bfs(a,D,n=>D[n]===Infinity,true);if(r)return move(a,r.to);const d=DL.find(([dx,dy])=>walkable(here+dx+dy*W)&&D[here+dx+dy*W]>D[here]);return d?tryMove(a,d):0;}
  const mine=S.bombs.filter(b=>b.own===a).length;
  const smart=S.diff===1;
  if(mine<a.max&&(enemyInLine(a,here,a.range)&&Math.random()<(smart?.9:.5)||crateInLine(here,a.range)&&Math.random()<.85)&&canEscape(a,here)){placeBomb(a);a.ai.wait=smart?60:260;return;}
  const foes=S.actors.filter(o=>o!==a&&o.alive);
  const goals=[
    (n,d)=>S.items.has(n)&&d<10,
    (n,d)=>crateInLine(n,a.range)&&d<12,
    (n,d)=>foes.some(o=>Math.abs(KX(near(o))-KX(n))+Math.abs(KY(near(o))-KY(n))<=1)
  ];
  for(const g of goals){const r=bfs(a,D,g,false);if(r)return move(a,r.to);}
  if(Math.random()<.3){const d=DL[rnd(4)];const n=here+d[0]+d[1]*W;if(D[n]===Infinity)tryMove(a,d);}
  a.ai.wait=smart?80:200;
}
function move(a,k){const d=DL.find(([dx,dy])=>K(a.x+dx,a.y+dy)===k);if(d)tryMove(a,d);}

/* ---------- bestioles ---------- */
function stepMon(m){
  const M=MON[m.type],p=S.actors[0];
  const opts=DL.filter(d=>walkable(K(m.x+d[0],m.y+d[1]),M.ghost)&&!(M.ghost&&S.grid[K(m.x+d[0],m.y+d[1])]===1));
  if(!opts.length){m.acc=0;m.mv=M.step;return;}
  let d=m.dir;
  if(M.chase&&p.alive&&(p.x===m.x||p.y===m.y)&&Math.random()<.8){const c=[Math.sign(p.x-m.x),Math.sign(p.y-m.y)];const o=opts.find(e=>e[0]===c[0]&&e[1]===c[1]);if(o)d=o;}
  else if(M.ghost&&p.alive&&Math.random()<.35){const c=Math.abs(p.x-m.x)>Math.abs(p.y-m.y)?[Math.sign(p.x-m.x),0]:[0,Math.sign(p.y-m.y)];const o=opts.find(e=>e[0]===c[0]&&e[1]===c[1]);if(o)d=o;}
  if(!opts.includes(d)||Math.random()<.18)d=opts[rnd(opts.length)];
  tryMove(m,d,M.ghost);
}

/* ---------- boucle ---------- */
const held=[{},{}],press=[[],[]];
function humanStep(a){
  const h=held[a.human-1],q=press[a.human-1];
  for(const k of q.splice(0))if(k==='bomb')placeBomb(a);
  if(a.acc<a.mv)return;
  const order=h._last&&h[h._last]?[h._last,...Object.keys(DIRS)]:Object.keys(DIRS);
  for(const k of order)if(h[k]&&tryMove(a,DIRS[k]))return;
  /* virage assisté : si la case visée est bloquée, rien */
}
function update(dt){
  S.t+=dt;if(S.shake>0)S.shake-=dt;
  for(const b of [...S.bombs]){b.t-=dt;if(b.t<=0&&S.bombs.includes(b))explode(b);}
  for(const [k,f] of S.flames){f.t-=dt;if(f.t<=0)S.flames.delete(k);}
  for(const [k,t] of S.burn){const n=t-dt;if(n<=0)S.burn.delete(k);else S.burn.set(k,n);}
  for(const [,it] of S.items)it.safe-=dt;
  for(const a of S.actors){
    if(!a.alive){a.dead+=dt;continue;}
    a.acc+=dt;
    if(a.human)humanStep(a);
    else if(a.acc>=a.mv){a.ai.wait-=dt;if(a.ai.wait<=0)think(a);}
    if(a.acc>=a.mv)pickup(a);
    if(S.flames.has(near(a)))kill(a);
  }
  for(const m of S.mons){
    if(!m.alive){m.dead+=dt;continue;}
    m.acc+=dt;if(m.acc>=m.mv)stepMon(m);
    if(S.flames.has(near(m))){m.alive=false;m.dead=1;S.score+=MON[m.type].pts;SND.bete();}
    for(const a of S.actors)if(a.alive&&near(a)===near(m))kill(a);
  }
  S.mons=S.mons.filter(m=>m.alive||m.dead<700);
  if(S.mode==='aventure'){
    const p=S.actors[0];
    if(!S.exitOpen&&S.mons.every(m=>!m.alive)){S.exitOpen=true;if(S.exitShown)SND.porte();}
    if(S.exitShown&&S.exitOpen&&p.alive&&near(p)===S.exit&&p.acc>=p.mv){levelDone();return;}
    if(!p.alive&&p.dead>900)lose();
  }else{
    S.time-=dt;
    const alive=S.actors.filter(a=>a.alive);
    if(alive.length<=1){S.end+=dt;if(S.end>1100)roundEnd(alive[0]);}
    else if(S.time<=0)roundEnd(null);
  }
}
function levelDone(){
  running=false;S.score+=1000;SND.porte();
  const p=S.actors[0];S0.score=S.score;S0.lives=S.lives;S0.keep={max:p.max,range:p.range,step:p.step};
  try{const b=+(localStorage.getItem('petarade-niveau')||0);if(S.lv+1>b)localStorage.setItem('petarade-niveau',S.lv+1);}catch(e){}
  if(S.lv+1>=LEVELS.length){if(window.Profil)Profil.fin('bomberman','g',{score:S.score});overlay('Tout le jardin est nettoyé !',`Bravo : ${S.score.toLocaleString('fr-FR')} points.`,'Rejouer depuis le début');S0.lv=0;S0.score=0;S0.lives=3;S0.keep=null;}
  else{S0.lv=S.lv+1;overlay(`Niveau ${S.lv+1} réussi`,`+1 000 points. Prochain niveau : ${LEVELS[S0.lv].name}.`,'Niveau suivant');}
  hud();
}
function lose(){
  running=false;S.lives--;S0.lives=S.lives;S0.score=S.score;S0.keep=null;
  if(S.lives<=0){if(window.Profil)Profil.fin('bomberman','p',{score:S.score});overlay('Partie terminée',`Score : ${S.score.toLocaleString('fr-FR')} points.`,'Recommencer au niveau 1');S0.lv=0;S0.score=0;S0.lives=3;}
  else overlay('Boum… raté !',`Il vous reste ${S.lives} vie${S.lives>1?'s':''}. Le niveau recommence (avec un jardin neuf).`,'Continuer');
  hud();
}
function roundEnd(w){
  running=false;
  if(w){w.wins++;S0.wins[w.i]=w.wins;}
  const champ=S.actors.find(a=>a.wins>=3);
  const nom=a=>a.human?(S.mode==='duo'?`Joueur ${a.human} (${a.col.n.toLowerCase()})`:'Vous'):`L'ordinateur ${a.col.n.toLowerCase()}`;
  const tab=S.actors.map(a=>`${a.col.n} ${a.wins}`).join(' · ');
  if(champ&&window.Profil)Profil.fin('bomberman',S.mode==='duo'?null:champ.human?'g':'p');
  if(champ){overlay(champ.human?(S.mode==='duo'?`${nom(champ)} gagne le duel !`:'Vous gagnez le duel !'):`${nom(champ)} gagne le duel`,`Manches : ${tab}.`,'Nouveau duel');S0.wins={};}
  else overlay(w?(w.human?(S.mode==='duo'?`Manche pour ${nom(w)}`:'Manche gagnée !'):`Manche pour ${nom(w).charAt(0).toLowerCase()+nom(w).slice(1)}`):'Manche nulle',`Manches : ${tab}. Trois manches pour gagner.`,'Manche suivante');
  hud();
}
function overlay(t,p,b){$('pt-ot').textContent=t;$('pt-op').textContent=p;$('pt-go').textContent=b;$('pt-over').hidden=false;}
function hud(){
  const p=S.actors[0],av=S.mode==='aventure';
  $('pt-h1').textContent=av?'Niveau':'Manches';$('pt-h2').textContent=av?'Score':'Temps';$('pt-h3').textContent=av?'Vies':'Restants';
  $('pt-lv').textContent=av?S.lv+1:S.actors.map(a=>a.wins).join('·');
  if(av)$('pt-sc').textContent=S.score.toLocaleString('fr-FR');else{const s=Math.max(0,Math.ceil(S.time/1000));$('pt-sc').textContent=`${(s/60)|0}:${String(s%60).padStart(2,'0')}`;}
  $('pt-lf').textContent=av?S.lives:S.actors.filter(a=>a.alive).length;
  $('pt-pw').textContent=`${p.max} · ${p.range}`;
}

/* ---------- dessin ---------- */
function size(){
  let box=cv.parentElement.parentElement.clientWidth||700;if(window.largeurJeu)box=largeurJeu(cv,box-16)+16;
  const big=document.getElementById('v-'+VUE).classList.contains('jeu'),mob=window.innerWidth<=760||matchMedia('(pointer:coarse)').matches;
  T=big?Math.max(14,Math.min(64,Math.floor((box-16)/W),Math.floor((window.hauteurJeu?hauteurJeu(cv,window.innerHeight-(mob?280:170)):window.innerHeight-(mob?280:170))/H))):Math.max(16,Math.min(44,Math.floor(Math.min(box-16,700)/W)));
  const d=window.devicePixelRatio||1;cv.width=W*T*d;cv.height=H*T*d;cv.style.width=W*T+'px';cv.style.height=H*T+'px';ctx.setTransform(d,0,0,d,0,0);draw();
}
const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();};
function floor(x,y){ctx.fillStyle=(x+y)%2?'#7cc46e':'#72b964';ctx.fillRect(x*T,y*T,T,T);}
function pillar(x,y){const X=x*T,Y=y*T;ctx.fillStyle='#4b5563';ctx.fillRect(X,Y,T,T);ctx.fillStyle='#9ca3af';rr(X+2,Y+2,T-4,T-4,T*.18);ctx.fillStyle='#6b7280';rr(X+T*.2,Y+T*.2,T*.6,T*.6,T*.12);ctx.fillStyle='#d1d5db';ctx.fillRect(X+T*.24,Y+T*.22,T*.3,T*.06);}
function crate(x,y){const X=x*T,Y=y*T,b=T*.08;ctx.fillStyle='#8a5a2b';ctx.fillRect(X+1,Y+1,T-2,T-2);ctx.fillStyle='#c98b4a';ctx.fillRect(X+b,Y+b,T-2*b,T-2*b);ctx.strokeStyle='#8a5a2b';ctx.lineWidth=Math.max(2,T*.08);ctx.beginPath();ctx.moveTo(X+b,Y+b);ctx.lineTo(X+T-b,Y+T-b);ctx.moveTo(X+b,Y+T/2);ctx.lineTo(X+T-b,Y+T/2);ctx.stroke();ctx.fillStyle='#e2ad73';ctx.fillRect(X+b,Y+b,T-2*b,T*.05);}
function trappe(k,open,t){const X=KX(k)*T,Y=KY(k)*T;ctx.fillStyle='#3b2a1a';rr(X+T*.12,Y+T*.12,T*.76,T*.76,T*.1);ctx.strokeStyle=open?`hsl(${45+Math.sin(t/150)*10},100%,60%)`:'#6b4f33';ctx.lineWidth=Math.max(2,T*.07);for(const f of [.32,.5,.68]){ctx.beginPath();ctx.moveTo(X+T*.25,Y+T*f);ctx.lineTo(X+T*.75,Y+T*f);ctx.stroke();}if(open){ctx.strokeStyle='#ffd23f';ctx.strokeRect(X+T*.1,Y+T*.1,T*.8,T*.8);}}
function petard(cx,cy,s,t,left){
  const pul=1+Math.sin(t/(left<800?40:110))*.06;s*=pul;
  ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(cx,cy+s*.36,s*.3,s*.08,0,0,7);ctx.fill();
  ctx.fillStyle='#d62828';rr(cx-s*.22,cy-s*.28,s*.44,s*.64,s*.08);
  ctx.fillStyle='#fff';ctx.fillRect(cx-s*.22,cy-s*.02,s*.44,s*.1);
  ctx.fillStyle='#f77f00';ctx.fillRect(cx-s*.22,cy-s*.28,s*.44,s*.06);
  ctx.strokeStyle='#3d2b1f';ctx.lineWidth=Math.max(1.5,s*.04);ctx.beginPath();ctx.moveTo(cx,cy-s*.28);ctx.quadraticCurveTo(cx+s*.12,cy-s*.4,cx+s*.08,cy-s*.46);ctx.stroke();
  ctx.fillStyle=(t/60|0)%2?'#ffd23f':'#fff3b0';ctx.beginPath();ctx.arc(cx+s*.08,cy-s*.47,s*.07+Math.random()*s*.03,0,7);ctx.fill();
}
function flame(k,f){
  const X=KX(k)*T,Y=KY(k)*T,a=Math.min(1,f.t/150),w=T*(.55+.25*a);
  for(const [c,s] of [['#f77f00',1],['#ffd23f',.6],['#fff8d6',.28]]){ctx.fillStyle=c;
    if(f.h)rr(X,Y+T/2-w*s/2,T,w*s,w*s/2);if(f.v)rr(X+T/2-w*s/2,Y,w*s,T,w*s/2);}
}
function item(k,it,t){
  const X=KX(k)*T,Y=KY(k)*T,b=Math.sin(t/200)*T*.03;
  ctx.fillStyle='#1d3557';rr(X+T*.1,Y+T*.1+b,T*.8,T*.8,T*.16);ctx.fillStyle='#457b9d';rr(X+T*.14,Y+T*.14+b,T*.72,T*.72,T*.13);
  const cx=X+T/2,cy=Y+T/2+b;
  if(it==='b')petard(cx,cy+T*.04,T*.7,0,9999);
  else if(it==='f'){ctx.fillStyle='#f77f00';ctx.beginPath();ctx.moveTo(cx,cy-T*.3);ctx.quadraticCurveTo(cx+T*.3,cy,cx+T*.18,cy+T*.24);ctx.lineTo(cx-T*.18,cy+T*.24);ctx.quadraticCurveTo(cx-T*.3,cy,cx,cy-T*.3);ctx.fill();ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.moveTo(cx,cy-T*.08);ctx.quadraticCurveTo(cx+T*.14,cy+T*.08,cx+T*.08,cy+T*.22);ctx.lineTo(cx-T*.08,cy+T*.22);ctx.quadraticCurveTo(cx-T*.14,cy+T*.08,cx,cy-T*.08);ctx.fill();}
  else{ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(cx-T*.2,cy-T*.22);ctx.lineTo(cx,cy-T*.22);ctx.lineTo(cx+.02*T,cy+T*.02);ctx.lineTo(cx+T*.26,cy+T*.08);ctx.lineTo(cx+T*.26,cy+T*.2);ctx.lineTo(cx-T*.2,cy+T*.2);ctx.closePath();ctx.fill();ctx.fillStyle='#e63946';ctx.fillRect(cx-T*.2,cy+T*.12,T*.46,T*.08);ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-T*.36,cy-T*.1);ctx.lineTo(cx-T*.24,cy-T*.1);ctx.moveTo(cx-T*.4,cy+T*.02);ctx.lineTo(cx-T*.26,cy+T*.02);ctx.stroke();}
}
function hero(a,t){
  const m=a.mv?Math.min(1,a.acc/a.mv):1,px=(a.fx+(a.x-a.fx)*m)*T,py=(a.fy+(a.y-a.fy)*m)*T,s=T;
  if(!a.alive){if(a.dead>900)return;ctx.globalAlpha=Math.max(0,1-a.dead/900);}
  const walk=m<1?Math.sin(t/55)*s*.05:0,cx=px+s/2;
  ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(cx,py+s*.9,s*.28,s*.07,0,0,7);ctx.fill();
  ctx.fillStyle='#333';rr(cx-s*.2,py+s*.74+walk,s*.15,s*.14,s*.05);rr(cx+s*.05,py+s*.74-walk,s*.15,s*.14,s*.05);
  ctx.fillStyle=a.col.c;ctx.beginPath();ctx.arc(cx,py+s*.58,s*.24,0,7);ctx.fill();
  ctx.fillStyle='#ffe0c2';ctx.beginPath();ctx.arc(cx,py+s*.36,s*.2,0,7);ctx.fill();
  const dx=a.dir[0]*s*.06,dy=a.dir[1]*s*.03;
  if(a.dir[1]>=0||a.dir[0]){ctx.fillStyle='#1a1a22';ctx.beginPath();ctx.arc(cx-s*.07+dx,py+s*.37+dy,s*.03,0,7);ctx.arc(cx+s*.07+dx,py+s*.37+dy,s*.03,0,7);ctx.fill();}
  ctx.fillStyle=a.col.d;ctx.beginPath();ctx.arc(cx,py+s*.3,s*.21,Math.PI,0);ctx.fill();
  const vis=a.dir[0]?a.dir[0]:1;ctx.fillRect(a.dir[1]<0?cx-s*.18:cx+(vis>0?0:-s*.3),py+s*.27,s*.3,s*.05);
  if(!a.alive){ctx.strokeStyle='#1a1a22';ctx.lineWidth=2;for(const sx of [-1,1]){ctx.beginPath();ctx.moveTo(cx+sx*s*.07-s*.03,py+s*.34);ctx.lineTo(cx+sx*s*.07+s*.03,py+s*.4);ctx.moveTo(cx+sx*s*.07+s*.03,py+s*.34);ctx.lineTo(cx+sx*s*.07-s*.03,py+s*.4);ctx.stroke();}}
  ctx.globalAlpha=1;
}
function beast(m,t){
  const k=m.mv?Math.min(1,m.acc/m.mv):1,X=(m.fx+(m.x-m.fx)*k)*T,Y=(m.fy+(m.y-m.fy)*k)*T,s=T,cx=X+s/2,cy=Y+s*.56;
  if(!m.alive){ctx.globalAlpha=Math.max(0,1-m.dead/700);}
  if(m.type==='bourdon'){const f=Math.sin(t/30)*s*.06;ctx.fillStyle='#fff9';ctx.beginPath();ctx.ellipse(cx-s*.12,cy-s*.26+f,s*.14,s*.09,-.5,0,7);ctx.ellipse(cx+s*.12,cy-s*.26-f,s*.14,s*.09,.5,0,7);ctx.fill();
    ctx.fillStyle='#ffc300';ctx.beginPath();ctx.ellipse(cx,cy,s*.3,s*.22,0,0,7);ctx.fill();ctx.fillStyle='#222';ctx.fillRect(cx-s*.08,cy-s*.21,s*.08,s*.42);ctx.fillRect(cx+s*.1,cy-s*.19,s*.07,s*.38);
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx-s*.2*(m.dir[0]||1)*-1,cy-s*.04,s*.06,0,7);ctx.fill();}
  else if(m.type==='limace'){ctx.fillStyle='#c08ad6';ctx.beginPath();ctx.ellipse(cx,cy+s*.08,s*.34,s*.18,0,0,7);ctx.fill();ctx.fillStyle='#9b5fb5';ctx.beginPath();ctx.arc(cx+(m.dir[0]||1)*s*.16,cy-s*.04,s*.16,0,7);ctx.fill();
    ctx.strokeStyle='#6a3d8a';ctx.lineWidth=2;ctx.beginPath();const hx=cx+(m.dir[0]||1)*s*.2;ctx.moveTo(hx-s*.05,cy-s*.15);ctx.lineTo(hx-s*.1,cy-s*.34);ctx.moveTo(hx+s*.05,cy-s*.15);ctx.lineTo(hx+s*.1,cy-s*.34);ctx.stroke();ctx.fillStyle='#222';ctx.beginPath();ctx.arc(hx-s*.1,cy-s*.35,s*.04,0,7);ctx.arc(hx+s*.1,cy-s*.35,s*.04,0,7);ctx.fill();}
  else if(m.type==='follet'){const w=Math.sin(t/120)*s*.04;ctx.globalAlpha*=.85;const g=ctx.createRadialGradient(cx,cy,s*.04,cx,cy,s*.36);g.addColorStop(0,'#e0fbff');g.addColorStop(.6,'#4cc9f0');g.addColorStop(1,'#4cc9f000');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(cx,cy-s*.42+w);ctx.quadraticCurveTo(cx+s*.36,cy,cx+s*.22,cy+s*.3);ctx.lineTo(cx-s*.22,cy+s*.3);ctx.quadraticCurveTo(cx-s*.36,cy,cx,cy-s*.42-w);ctx.fill();ctx.fillStyle='#03045e';ctx.beginPath();ctx.arc(cx-s*.08,cy,s*.04,0,7);ctx.arc(cx+s*.08,cy,s*.04,0,7);ctx.fill();}
  else{ctx.fillStyle='#5c3d2e';ctx.beginPath();for(let i=0;i<9;i++){const an=Math.PI+i*Math.PI/8,r=i%2?s*.3:s*.4;ctx.lineTo(cx+Math.cos(an)*r,cy+s*.1+Math.sin(an)*r);}ctx.fill();ctx.fillStyle='#d4a373';ctx.beginPath();ctx.ellipse(cx+(m.dir[0]||1)*s*.18,cy+s*.12,s*.16,s*.13,0,0,7);ctx.fill();ctx.fillStyle='#222';ctx.beginPath();ctx.arc(cx+(m.dir[0]||1)*s*.32,cy+s*.12,s*.04,0,7);ctx.arc(cx+(m.dir[0]||1)*s*.17,cy+s*.06,s*.03,0,7);ctx.fill();}
  ctx.globalAlpha=1;
}
function draw(){
  if(!S)return;
  const t=performance.now();
  ctx.save();if(S.shake>0)ctx.translate((Math.random()-.5)*S.shake/40,(Math.random()-.5)*S.shake/40);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const g=S.grid[K(x,y)];if(g===1)pillar(x,y);else{floor(x,y);if(g===2)crate(x,y);}}
  if(S.mode==='aventure'&&S.exitShown)trappe(S.exit,S.exitOpen,t);
  for(const [k,b] of S.burn){ctx.globalAlpha=b/FLAME;crate(KX(k),KY(k));ctx.globalAlpha=1;ctx.fillStyle=`rgba(255,120,0,${b/FLAME*.7})`;ctx.fillRect(KX(k)*T,KY(k)*T,T,T);}
  for(const [k,it] of S.items)item(k,it.it,t);
  for(const b of S.bombs)petard(KX(b.k)*T+T/2,KY(b.k)*T+T*.52,T,t,b.t);
  for(const m of S.mons)beast(m,t);
  for(const a of S.actors)hero(a,t);
  for(const [k,f] of S.flames)flame(k,f);
  ctx.restore();
}
function loop(now){
  if(!running){raf=0;draw();return;}
  const dt=Math.min(60,now-(last||now));last=now;
  if(!paused){update(dt);if(running)hud();draw();}
  raf=requestAnimationFrame(loop);
}
function start(){
  S=load();running=true;paused=false;last=0;held[0]={};held[1]={};press[0]=[];press[1]=[];
  $('pt-over').hidden=true;$('pt-pause').textContent='Pause';hud();cv.focus({preventScroll:true});if(!raf)raf=requestAnimationFrame(loop);
}
function togglePause(){if(!running&&!paused)return;paused=!paused;$('pt-pause').textContent=paused?'Reprendre':'Pause';if(paused)overlay('Pause','Les mèches attendent.','Reprendre');else{$('pt-over').hidden=true;cv.focus({preventScroll:true});}}
$('pt-go').addEventListener('click',()=>{if(paused){togglePause();return;}start();});
$('pt-pause').addEventListener('click',togglePause);
function modeUI(){const av=$('pt-mode').value==='aventure';$('pt-lvsel').hidden=!av;$('pt-diff').hidden=av;}
$('pt-mode').addEventListener('change',()=>{modeUI();S0.wins={};S0.lv=+$('pt-lvsel').value;S0.score=0;S0.lives=3;S0.keep=null;start();});
$('pt-diff').addEventListener('change',()=>{S0.wins={};start();});
$('pt-lvsel').addEventListener('change',()=>{S0.lv=+$('pt-lvsel').value;S0.score=0;S0.lives=3;S0.keep=null;start();});

/* ---------- commandes ---------- */
const P1={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'bomb',NumpadEnter:'bomb'};
const P0={KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',Space:'bomb',ShiftLeft:'bomb'};
function who(e){
  const duo=S&&S.mode==='duo';
  if(P0[e.code])return [0,P0[e.code]];
  if(P1[e.code])return [duo?1:0,P1[e.code]];
  return null;
}
document.addEventListener('keydown',e=>{
  if(location.hash.slice(1).split('/')[0]!==VUE||(e.target.closest&&e.target.closest('select,input,textarea')))return;
  if(e.code==='KeyP'||e.key==='Escape'){if(running||paused){togglePause();e.preventDefault();}return;}
  const w=who(e);if(!w)return;
  if(!running){if(w[1]==='bomb'&&!$('pt-over').hidden&&e.target!==$('pt-go')){e.preventDefault();$('pt-go').click();}return;}
  e.preventDefault();
  if(w[1]==='bomb'){if(!e.repeat)press[w[0]].push('bomb');}else{held[w[0]][w[1]]=true;held[w[0]]._last=w[1];}
});
document.addEventListener('keyup',e=>{const w=who(e);if(w&&w[1]!=='bomb')held[w[0]][w[1]]=false;});
const pad=$('pt-pad');
pad.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();const k=b.dataset.k;
  if(!running){if(!$('pt-over').hidden&&!paused)$('pt-go').click();return;}
  if(k==='bomb')press[0].push('bomb');else{held[0]={};held[0][k]=true;held[0]._last=k;}});
pad.addEventListener('pointermove',e=>{if(!e.buttons&&e.pointerType==='mouse')return;const el=document.elementFromPoint(e.clientX,e.clientY),b=el&&el.closest('.pt-dir button');if(b&&!held[0][b.dataset.k]){held[0]={};held[0][b.dataset.k]=true;held[0]._last=b.dataset.k;}});
for(const ev of ['pointerup','pointercancel'])pad.addEventListener(ev,e=>{const b=e.target.closest('button');if(!b||b.dataset.k!=='bomb')held[0]={};});
pad.addEventListener('pointerleave',()=>{held[0]={};});
pad.addEventListener('contextmenu',e=>e.preventDefault());
/* glisser sur le terrain : direction selon le geste, toucher bref = pétard */
let sw=null;
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||!running)return;sw={x:e.clientX,y:e.clientY,t:performance.now(),moved:false};cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointermove',e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(Math.hypot(dx,dy)<18)return;sw.moved=true;const k=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');held[0]={};held[0][k]=true;held[0]._last=k;sw.x=e.clientX-dx*.3;sw.y=e.clientY-dy*.3;});
cv.addEventListener('pointerup',()=>{if(!sw)return;if(!sw.moved&&performance.now()-sw.t<300)press[0].push('bomb');held[0]={};sw=null;});
cv.addEventListener('pointercancel',()=>{held[0]={};sw=null;});
cv.style.touchAction='none';

window.addEventListener('view',e=>{if(e.detail===VUE)size();else if(running&&!paused)togglePause();});
window.addEventListener('resize',size);
/* écran d'attente : une arène posée */
modeUI();S=load();size();hud();
window.__petarade={get S(){return S;},start,think,update};
}
