{
/* Filon : jeu original de plateformes et de creusage. Niveaux, dessins et sons créés pour ce site. */
const LEVELS=[{"name": "Premier filon", "map": ["                         S  ", "  $                      S $", "#####H#######-------###H####", "     H                 H    ", "     H   $      E      H    ", "##H######H######=####H######", "  H      H           H      ", "  H  $   H    $      H   $  ", "######H##########H#####H####", "      H          H     H    ", "  P   H    $     H     H  $ ", "#####################H######", "   $        $        H      ", "============================"]}, {"name": "Les cordes", "map": ["    S                       ", "    S                       ", "    S     $   E  $          ", "    ###H############H###    ", "       H            H       ", " $     H            H     $ ", "###H#####----$-----#####H###", "   H                    H   ", "   H                    H   ", "   HP        $          H   ", "#H#######==========#######H#", " H           E            H ", " H    $      $       $    H ", "============================"]}, {"name": "La tour", "map": ["  H$         S              ", "--H---       S        ------", "  H          S              ", "  H          S $            ", "  H       H######H          ", "  H       H      H          ", " $H       H E    H        $ ", "##H#   H############H   #H##", "  H    H            H    H  ", "  H    H     $      H    H  ", "  H H##################H H  ", "  H H                  H H  ", " PH H   $          $   H HE ", "============================"]}, {"name": "Galeries profondes", "map": ["             S              ", "$            S             $", "####H####----S-----###H#####", "    H                 H     ", "    H   E     $       H     ", "#H####====##H#####====####H#", " H          H             H ", " H     $    H   E   $     H ", "###H##########H#########H###", "   H          H         H   ", " P H    $     H    E    H   ", "H#########===##############H", "H    $          $     $    H", "============================"]}, {"name": "Le grand filon", "map": ["             S              ", "-----        S         -----", "             S              ", "     $     E S        $     ", "   #####H###====###H#####   ", "        H          H        ", " $      H          H      $ ", "####H#####--------#####H####", "    H        $         H    ", "  E H        P         H E  ", "######==#####H######==######", "             H              ", "  $      $   H  E $      $  ", "============================"]}];
const W=28,H=14,HOLE_MS=5200,TRAP_MS=2600,P_STEP=115;
const root=document.getElementById('f-app');
root.innerHTML=`<div class="f-wrap">
  <div class="f-hud"><div><span>Niveau</span><b id="f-lv">1</b></div><div><span>Cristaux</span><b id="f-gm">0</b></div><div><span>Score</span><b id="f-sc">0</b></div><div><span>Vies</span><b id="f-lf">3</b></div></div>
  <div class="f-screen"><canvas id="f-cv" tabindex="0" aria-label="Écran de jeu Filon"></canvas>
    <div class="t-over" id="f-over"><div><h3 id="f-ot">Filon</h3><p id="f-op">Ramassez tous les cristaux, échappez aux taupes, puis grimpez l'échelle de sortie.</p><button class="btn" id="f-go">Jouer</button></div></div></div>
  <div class="f-pad" id="f-pad"><button data-k="digL" aria-label="Creuser à gauche">⇙</button><button data-k="left" aria-label="Gauche">◀</button><button data-k="up" aria-label="Monter">▲</button><button data-k="down" aria-label="Descendre">▼</button><button data-k="right" aria-label="Droite">▶</button><button data-k="digR" aria-label="Creuser à droite">⇘</button></div>
  <div class="ctl" style="justify-content:center;margin-top:10px"><select id="f-lvsel" aria-label="Choisir le niveau"></select><button class="btn alt" id="f-pause" style="color:#fff">Pause</button><label class="chk" style="color:#fff"><input type="checkbox" id="f-snd" checked> Sons</label></div>
</div>`;
const $=id=>document.getElementById(id);
const cv=$('f-cv'),ctx=cv.getContext('2d');
$('f-lvsel').innerHTML=LEVELS.map((l,i)=>`<option value="${i}">Niveau ${i+1} : ${l.name}</option>`).join('');
let T=24,S=null,running=false,paused=false,raf=0,last=0,held={},queued=null;

/* ---------- sons (synthétisés) ---------- */
let AC=null;
function beep(f1,f2,dur,type='square',vol=.06){
  if(!$('f-snd').checked)return;
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+dur);}catch(e){}
}
const SND={gem:()=>{beep(880,1760,.12,'triangle',.08);setTimeout(()=>beep(1320,2640,.1,'triangle',.06),70);},dig:()=>beep(220,90,.15,'sawtooth',.05),trap:()=>beep(500,250,.2,'square',.04),die:()=>beep(400,60,.6,'sawtooth',.07),exit:()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,f*1.01,.15,'triangle',.07),i*110));}};

/* ---------- état ---------- */
function load(i,keep){
  const L=LEVELS[i];
  const st={lv:i,base:[],gems:new Set(),holes:new Map(),enemies:[],exit:false,score:keep?keep.score:0,lives:keep?keep.lives:3,acc:0,eacc:0,dead:0,won:0,t:0};
  for(let y=0;y<H;y++){st.base.push([]);for(let x=0;x<W;x++){let c=L.map[y][x];
    if(c==='$'){st.gems.add(y*W+x);c=' ';}
    if(c==='P'){st.p={x,y,dir:1,sx:x,sy:y,fx:x,fy:y};c=' ';}
    if(c==='E'){st.enemies.push({x,y,sx:x,sy:y,trap:0,fx:x,fy:y,dir:-1});c=' ';}
    st.base[y].push(c);}}
  st.total=st.gems.size;
  return st;
}
const key=(x,y)=>y*W+x;
const isHole=(x,y)=>S.holes.has(key(x,y));
const solid=(x,y)=>{if(x<0||x>=W||y>=H)return true;if(y<0)return false;const c=S.base[y][x];return (c==='#'&&!isHole(x,y))||c==='=';};
const ladder=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&(S.base[y][x]==='H'||(S.exit&&S.base[y][x]==='S'));
const rope=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&S.base[y][x]==='-';
const enemyAt=(x,y,not)=>S.enemies.find(e=>e!==not&&e.x===x&&e.y===y);
const supported=(x,y,self)=>ladder(x,y)||rope(x,y)||y+1>=H||solid(x,y+1)||ladder(x,y+1)||!!enemyAt(x,y+1,self);

/* ---------- joueur ---------- */
function stepPlayer(){
  const p=S.p;p.fx=p.x;p.fy=p.y;
  if(!supported(p.x,p.y)){p.y++;afterMove();return;}
  const k=queued||(held.left?'left':held.right?'right':held.up?'up':held.down?'down':null);queued=null;
  if(!k)return;
  if(k==='left'||k==='right'){const dx=k==='left'?-1:1;p.dir=dx;if(!solid(p.x+dx,p.y))p.x+=dx;}
  else if(k==='up'){if(ladder(p.x,p.y)&&!solid(p.x,p.y-1)&&p.y>0)p.y--;}
  else if(k==='down'){if((ladder(p.x,p.y+1)||ladder(p.x,p.y)||rope(p.x,p.y))&&!solid(p.x,p.y+1))p.y++;}
  else if(k==='digL'||k==='digR'){
    const dx=k==='digL'?-1:1,tx=p.x+dx,ty=p.y+1;p.dir=dx;
    if(ty<H&&tx>=0&&tx<W&&S.base[ty][tx]==='#'&&!isHole(tx,ty)&&!solid(tx,p.y)&&!ladder(tx,p.y)&&!enemyAt(tx,p.y)&&!enemyAt(tx,ty)){S.holes.set(key(tx,ty),{t:HOLE_MS});SND.dig();}
  }
  afterMove();
}
function afterMove(){
  const p=S.p,k=key(p.x,p.y);
  if(S.gems.has(k)){S.gems.delete(k);S.score+=250;SND.gem();if(!S.gems.size){S.exit=true;SND.exit();}}
  if(S.exit&&p.y===0){levelDone();return;}
  if(enemyAt(p.x,p.y))die();
}
/* ---------- taupes ---------- */
function canStand(x,y){return ladder(x,y)||rope(x,y)||y+1>=H||solid(x,y+1)||ladder(x,y+1)||isHole(x,y+1);}
function nextStep(e){
  const tx=S.p.x,ty=S.p.y,start=key(e.x,e.y),prev=new Map([[start,-1]]),q=[[e.x,e.y]];
  let found=null;
  while(q.length){
    const [x,y]=q.shift();
    if(x===tx&&y===ty){found=key(x,y);break;}
    const nb=[];
    if(!canStand(x,y))nb.push([x,y+1]);
    else{
      for(const dx of [-1,1])if(!solid(x+dx,y))nb.push([x+dx,y]);
      if(ladder(x,y)&&y>0&&!solid(x,y-1))nb.push([x,y-1]);
      if((ladder(x,y+1)||ladder(x,y)||rope(x,y))&&!solid(x,y+1))nb.push([x,y+1]);
    }
    for(const [a,b] of nb){const kk=key(a,b);if(b<0||b>=H||prev.has(kk))continue;prev.set(kk,key(x,y));q.push([a,b]);}
  }
  if(found===null){const dx=Math.sign(tx-e.x);return dx&&!solid(e.x+dx,e.y)?[e.x+dx,e.y]:null;}
  let c=found;while(prev.get(c)!==start&&prev.get(c)!==-1)c=prev.get(c);
  if(c===start)return null;
  return [c%W,(c/W)|0];
}
function stepEnemies(dt){
  for(const e of S.enemies){
    e.fx=e.x;e.fy=e.y;
    if(e.trap>0){e.trap-=dt;if(e.trap<=0){if(!solid(e.x,e.y-1)&&!enemyAt(e.x,e.y-1,e)){e.y--;const dx=Math.sign(S.p.x-e.x)||1;if(!solid(e.x+dx,e.y))e.x+=dx;}else e.trap=300;}continue;}
    if(isHole(e.x,e.y)){e.trap=TRAP_MS;continue;}
    if(!supported(e.x,e.y,e)){if(!enemyAt(e.x,e.y+1,e)){e.y++;if(isHole(e.x,e.y)){e.trap=TRAP_MS;S.score+=75;SND.trap();}}continue;}
    const n=nextStep(e);
    if(n&&!enemyAt(n[0],n[1],e)){e.dir=Math.sign(n[0]-e.x)||e.dir;e.x=n[0];e.y=n[1];if(isHole(e.x,e.y)&&e.y>e.fy){e.trap=TRAP_MS;S.score+=75;SND.trap();}}
    if(e.x===S.p.x&&e.y===S.p.y){die();return;}
  }
}
function stepHoles(dt){
  for(const [k,h] of S.holes){
    h.t-=dt;
    if(h.t<=0){
      S.holes.delete(k);const x=k%W,y=(k/W)|0;
      if(S.p.x===x&&S.p.y===y){die();return;}
      const e=enemyAt(x,y);
      if(e){e.x=e.sx;e.y=0;while(solid(e.x,e.y)&&e.y<H-1)e.y++;e.trap=0;e.fx=e.x;e.fy=e.y;S.score+=75;}
    }
  }
}
function die(){if(S.dead)return;S.dead=1;SND.die();running=false;S.lives--;
  if(S.lives<=0){overlay('Partie terminée',`Score : ${S.score.toLocaleString('fr-FR')} points.`,'Recommencer au niveau 1');S.over=true;if(window.Profil)Profil.fin('filon','p',{score:S.score});}
  else overlay('Aïe, une taupe !',`Il vous reste ${S.lives} vie${S.lives>1?'s':''}. Le niveau recommence.`,'Continuer');
  draw();hud();}
function levelDone(){running=false;S.score+=1500;S.won=1;
  try{const b=+(localStorage.getItem('filon-niveau')||0);if(S.lv+1>b)localStorage.setItem('filon-niveau',S.lv+1);}catch(e){}
  if(S.lv+1>=LEVELS.length){overlay('Toute la mine est vidée !',`Bravo : ${S.score.toLocaleString('fr-FR')} points.`,'Rejouer depuis le début');S.over=true;if(window.Profil)Profil.fin('filon','g',{score:S.score});}
  else overlay(`Niveau ${S.lv+1} réussi`,`+1 500 points. Prochain niveau : ${LEVELS[S.lv+1].name}.`,'Niveau suivant');
  hud();}
function overlay(t,p,b){$('f-ot').textContent=t;$('f-op').textContent=p;$('f-go').textContent=b;$('f-over').hidden=false;}
function hud(){$('f-lv').textContent=S.lv+1;$('f-gm').textContent=`${S.total-S.gems.size} / ${S.total}`;$('f-sc').textContent=S.score.toLocaleString('fr-FR');$('f-lf').textContent=S.lives;}

/* ---------- dessin ---------- */
function size(){
  let box=cv.parentElement.parentElement.clientWidth||700;if(window.largeurJeu)box=largeurJeu(cv,box-16)+16;
  const big=document.getElementById('v-filon').classList.contains('jeu'),mob=window.innerWidth<=760||matchMedia('(pointer:coarse)').matches;
  T=big?Math.max(10,Math.min(60,Math.floor((box-16)/W),Math.floor((window.hauteurJeu?hauteurJeu(cv,window.innerHeight-(mob?250:170)):window.innerHeight-(mob?250:170))/H))):Math.max(12,Math.min(32,Math.floor(Math.min(box-4,980)/W)));
  const d=window.devicePixelRatio||1;cv.width=W*T*d;cv.height=H*T*d;cv.style.width=W*T+'px';cv.style.height=H*T+'px';ctx.setTransform(d,0,0,d,0,0);draw();
}
function brick(x,y){const X=x*T,Y=y*T;ctx.fillStyle='#b5602c';ctx.fillRect(X,Y,T,T);ctx.fillStyle='#8a4420';const h=T/2;ctx.fillRect(X,Y+h-1,T,2);ctx.fillRect(X+T/2-1,Y,2,h);ctx.fillRect(X+T/4-1,Y+h,2,h);ctx.fillRect(X+3*T/4-1,Y+h,2,h);ctx.fillStyle='#d98a4e';ctx.fillRect(X+2,Y+2,T/2-5,2);ctx.fillRect(X+T/2+2,Y+h+2,T/4-4,2);}
function stone(x,y){const X=x*T,Y=y*T;ctx.fillStyle='#5d5a6e';ctx.fillRect(X,Y,T,T);ctx.fillStyle='#77748a';ctx.beginPath();ctx.roundRect(X+2,Y+2,T-4,T-4,T/5);ctx.fill();ctx.fillStyle='#4a4758';ctx.fillRect(X+T*.55,Y+T*.6,T*.3,T*.15);}
function ladderT(x,y,exit){const X=x*T,Y=y*T;ctx.strokeStyle=exit?'#ffd23f':'#e0b56a';ctx.lineWidth=Math.max(2,T/9);ctx.beginPath();ctx.moveTo(X+T*.22,Y);ctx.lineTo(X+T*.22,Y+T);ctx.moveTo(X+T*.78,Y);ctx.lineTo(X+T*.78,Y+T);for(const f of [.25,.75]){ctx.moveTo(X+T*.22,Y+T*f);ctx.lineTo(X+T*.78,Y+T*f);}ctx.stroke();}
function ropeT(x,y){const X=x*T,Y=y*T;ctx.strokeStyle='#c9b48a';ctx.lineWidth=Math.max(2,T/10);ctx.beginPath();ctx.moveTo(X,Y+T*.18);ctx.quadraticCurveTo(X+T/2,Y+T*.28,X+T,Y+T*.18);ctx.stroke();}
function gem(x,y,t){const X=x*T+T/2,Y=y*T+T*.58,r=T*.3,b=Math.sin(t/300+x)*T*.04;ctx.fillStyle='#4fe3d0';ctx.beginPath();ctx.moveTo(X,Y-r+b);ctx.lineTo(X+r*.8,Y-r*.2+b);ctx.lineTo(X,Y+r+b);ctx.lineTo(X-r*.8,Y-r*.2+b);ctx.closePath();ctx.fill();ctx.fillStyle='#b8fff5';ctx.beginPath();ctx.moveTo(X,Y-r+b);ctx.lineTo(X+r*.35,Y-r*.2+b);ctx.lineTo(X,Y+b);ctx.lineTo(X-r*.35,Y-r*.2+b);ctx.closePath();ctx.fill();}
function miner(px,py,dir,t,onRope){
  const X=px*T,Y=py*T,s=T,leg=Math.sin(t/60)*s*.08;
  ctx.fillStyle='#2b6cb0';ctx.fillRect(X+s*.3,Y+s*.45,s*.4,s*.32);// corps
  ctx.fillStyle='#1d3f6e';ctx.fillRect(X+s*.32,Y+s*.77,s*.13,s*.2+leg);ctx.fillRect(X+s*.55,Y+s*.77,s*.13,s*.2-leg);
  ctx.fillStyle='#f2c7a0';ctx.beginPath();ctx.arc(X+s*.5,Y+s*.34,s*.15,0,7);ctx.fill();// tête
  ctx.fillStyle='#ffc21a';ctx.beginPath();ctx.arc(X+s*.5,Y+s*.28,s*.18,Math.PI,0);ctx.fill();ctx.fillRect(X+s*.3,Y+s*.27,s*.4,s*.05);// casque
  ctx.fillStyle='#fffbe0';ctx.beginPath();ctx.arc(X+s*.5+dir*s*.12,Y+s*.2,s*.05,0,7);ctx.fill();
  ctx.fillStyle='#fff6';ctx.beginPath();ctx.moveTo(X+s*.5+dir*s*.14,Y+s*.2);ctx.lineTo(X+s*.5+dir*s*.6,Y+s*.05);ctx.lineTo(X+s*.5+dir*s*.6,Y+s*.38);ctx.closePath();ctx.fill();// faisceau
  if(onRope){ctx.fillStyle='#f2c7a0';ctx.fillRect(X+s*.28,Y+s*.12,s*.08,s*.35);ctx.fillRect(X+s*.64,Y+s*.12,s*.08,s*.35);}
}
function mole(px,py,dir,trapped){
  const X=px*T,Y=py*T,s=T;
  ctx.fillStyle=trapped?'#7a5a48':'#6b4a3a';ctx.beginPath();ctx.ellipse(X+s*.5,Y+s*.62,s*.36,s*.32,0,0,7);ctx.fill();
  ctx.fillStyle='#8c6a56';ctx.beginPath();ctx.ellipse(X+s*.5,Y+s*.7,s*.22,s*.18,0,0,7);ctx.fill();
  ctx.fillStyle='#ff8fa3';ctx.beginPath();ctx.arc(X+s*.5+dir*s*.3,Y+s*.5,s*.08,0,7);ctx.fill();// museau
  ctx.fillStyle='#111';ctx.beginPath();ctx.arc(X+s*.5+dir*s*.12,Y+s*.42,s*.04,0,7);ctx.arc(X+s*.5+dir*s*.26,Y+s*.4,s*.04,0,7);ctx.fill();
  ctx.fillStyle='#e8e0d0';ctx.fillRect(X+s*.2,Y+s*.88,s*.16,s*.08);ctx.fillRect(X+s*.64,Y+s*.88,s*.16,s*.08);// griffes
}
function draw(){
  if(!S)return;
  const t=performance.now();
  const g=ctx.createLinearGradient(0,0,0,H*T);g.addColorStop(0,'#1e1630');g.addColorStop(1,'#120d1c');ctx.fillStyle=g;ctx.fillRect(0,0,W*T,H*T);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=S.base[y][x];
    if(c==='#'){if(isHole(x,y)){const h=S.holes.get(key(x,y));if(h.t<900){ctx.globalAlpha=1-h.t/900;brick(x,y);ctx.globalAlpha=1;}else{ctx.fillStyle='#2a1d18';ctx.fillRect(x*T,y*T+T*.7,T,T*.3);}}else brick(x,y);}
    else if(c==='=')stone(x,y);else if(c==='H')ladderT(x,y);else if(c==='-')ropeT(x,y);else if(c==='S'&&S.exit)ladderT(x,y,true);}
  for(const k of S.gems)gem(k%W,(k/W)|0,t);
  const fr=running&&!paused?Math.min(1,S.acc/P_STEP):1,er=running&&!paused?Math.min(1,S.eacc/S.eStep):1;
  for(const e of S.enemies)mole(e.fx+(e.x-e.fx)*er,e.fy+(e.y-e.fy)*er,e.dir,e.trap>0);
  const p=S.p;miner(p.fx+(p.x-p.fx)*fr,p.fy+(p.y-p.fy)*fr,p.dir,running&&(held.left||held.right)?t:0,rope(p.x,p.y));
  if(S.exit&&!S.won){ctx.fillStyle='#ffd23f';ctx.font=`800 ${Math.max(12,T*.6)}px "Baloo 2",sans-serif`;ctx.textAlign='center';ctx.fillText('La sortie est ouverte : grimpez tout en haut !',W*T/2,T*.75);}
}
function loop(now){
  if(!running){raf=0;draw();return;}
  const dt=Math.min(80,now-(last||now));last=now;
  if(!paused){
    S.acc+=dt;S.eacc+=dt;
    stepHoles(dt);
    while(running&&S.acc>=P_STEP){S.acc-=P_STEP;stepPlayer();}
    while(running&&S.eacc>=S.eStep){S.eacc-=S.eStep;stepEnemies(S.eStep);}
    hud();draw();
  }
  raf=requestAnimationFrame(loop);
}
function start(lv,keep){S=load(lv,keep);S.eStep=Math.max(150,240-lv*16);running=true;paused=false;last=0;$('f-over').hidden=true;$('f-pause').textContent='Pause';$('f-lvsel').value=lv;hud();cv.focus();if(!raf)raf=requestAnimationFrame(loop);}
$('f-go').addEventListener('click',()=>{
  if(paused){togglePause();return;}
  if(!S||S.over){start(S&&S.won&&S.lv+1<LEVELS.length?S.lv+1:0);return;}
  if(S.won){start(S.lv+1,{score:S.score,lives:S.lives});return;}
  if(S.dead){start(S.lv,{score:S.score,lives:S.lives});return;}
  start(S.lv,{score:S.score,lives:S.lives});
});
function togglePause(){if(!running&&!paused)return;paused=!paused;$('f-pause').textContent=paused?'Reprendre':'Pause';if(paused)overlay('Pause','La mine vous attend.','Reprendre');else{$('f-over').hidden=true;cv.focus();}}
$('f-pause').addEventListener('click',togglePause);
$('f-lvsel').addEventListener('change',()=>start(+$('f-lvsel').value));
const KM={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',z:'digL',Z:'digL',w:'digL',W:'digL',q:'digL',Q:'digL',x:'digR',X:'digR',d:'digR',D:'digR'};
document.addEventListener('keydown',e=>{
  if(location.hash!=='#filon'||(e.target.closest&&e.target.closest('select,input')))return;
  if(e.key==='p'||e.key==='P'||e.key==='Escape'){togglePause();e.preventDefault();return;}
  const k=KM[e.key];if(!k||!running)return;e.preventDefault();
  if(k.startsWith('dig'))queued=k;else held[k]=true;
});
document.addEventListener('keyup',e=>{const k=KM[e.key];if(k&&!k.startsWith('dig'))held[k]=false;});
$('f-pad').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();const k=b.dataset.k;if(k.startsWith('dig'))queued=k;else{held={};held[k]=true;}});
for(const ev of ['pointerup','pointerleave','pointercancel'])$('f-pad').addEventListener(ev,()=>{held={};});
window.addEventListener('view',e=>{if(e.detail==='filon')size();else if(running&&!paused)togglePause();});
window.addEventListener('resize',size);
/* écran d'attente : le premier niveau posé */
S=load(0);S.eStep=240;size();hud();
}
