{
/* Empilo : jeu original de blocs qui tombent */
const W=10,H=20;
const SHAPES={
  I:{c:'#2ec4b6',m:[[0,1],[1,1],[2,1],[3,1]],n:4},
  O:{c:'#ffb400',m:[[1,0],[2,0],[1,1],[2,1]],n:4},
  T:{c:'#b388eb',m:[[1,0],[0,1],[1,1],[2,1]],n:3},
  S:{c:'#8ac926',m:[[1,0],[2,0],[0,1],[1,1]],n:3},
  Z:{c:'#ff5a5f',m:[[0,0],[1,0],[1,1],[2,1]],n:3},
  J:{c:'#3a86ff',m:[[0,0],[0,1],[1,1],[2,1]],n:3},
  L:{c:'#ff8c42',m:[[2,0],[0,1],[1,1],[2,1]],n:3}
};
const KEYS=Object.keys(SHAPES);
const rot=(cells,n,r)=>cells.map(([x,y])=>{let a=x,b=y;for(let i=0;i<r;i++){[a,b]=[n-1-b,a];}return [a,b];});

const root=document.getElementById('t-app');
root.innerHTML=`<div class="t-wrap">
  <div class="t-left">
    <div class="t-panel"><h3>De côté (C)</h3><canvas id="t-hold" width="120" height="72"></canvas></div>
    <div class="t-stats"><div><span>Score</span><b id="t-score">0</b></div><div><span>Lignes</span><b id="t-lines">0</b></div><div><span id="t-l3">Niveau</span><b id="t-level">1</b></div></div>
  </div>
  <div style="width:100%;display:grid;justify-items:center">
    <div class="t-well"><canvas id="t-cv" tabindex="0" aria-label="Puits de jeu Empilo"></canvas>
      <div class="t-over" id="t-over"><div><h3 id="t-ot">Empilo</h3><p id="t-op">Emboîtez les blocs pour remplir des lignes.</p><button class="btn" id="t-go">Jouer</button></div></div></div>
    <div class="t-pad" id="t-pad"><button data-k="left" aria-label="Gauche">◀</button><button data-k="rot" aria-label="Tourner">↻</button><button data-k="right" aria-label="Droite">▶</button><button data-k="soft" aria-label="Descendre">▼</button><button data-k="drop" aria-label="Lâcher">⤓</button></div>
  </div>
  <div class="t-right">
    <div class="t-panel"><h3>Suivantes</h3><canvas id="t-next" width="120" height="200"></canvas></div>
    <select id="t-mode" aria-label="Mode de jeu"><option value="marathon">Marathon</option><option value="sprint">Sprint 40 lignes</option></select>
    <button class="btn" id="t-pause">Pause</button>
    <div class="t-stats"><div><span>Record</span><b id="t-best">0</b></div></div>
  </div></div>`;
const $=id=>document.getElementById(id);
const cv=$('t-cv'),ctx=cv.getContext('2d');
let CS=28;
function size(){
  const vw=Math.min(window.innerWidth,document.documentElement.clientWidth||9999);
  const big=document.getElementById('v-blocs').classList.contains('jeu'),mob=vw<=760;
  const port=window.innerHeight>vw,wl=big?(mob?(port?vw-150:vw-28):vw-560):Math.min(vw-56,420),hl=big?(window.hauteurJeu?hauteurJeu(cv,window.innerHeight-(mob?210:90)):window.innerHeight-(mob?210:90)):window.innerHeight-200;
  CS=Math.max(14,Math.min(big?46:30,Math.floor(wl/W),Math.floor(hl/H)));
  const dpr=window.devicePixelRatio||1;
  cv.width=W*CS*dpr;cv.height=H*CS*dpr;cv.style.width=W*CS+'px';cv.style.height=H*CS+'px';
  ctx.setTransform(dpr,0,0,dpr,0,0);draw();
}
let st,raf=0,last=0,acc=0,bag=[],running=false,paused=false;
const bestKey=m=>'empilo-best-'+m;
const getBest=m=>{try{return +(localStorage.getItem(bestKey(m))||0);}catch(e){return 0;}};
const setBest=(m,v)=>{try{localStorage.setItem(bestKey(m),v);}catch(e){}};
function nextKey(){if(!bag.length)bag=KEYS.slice().sort(()=>Math.random()-.5);return bag.pop();}
function spawn(k){return {k,r:0,x:k==='O'?3:3,y:k==='I'?-1:0};}
const cells=p=>rot(SHAPES[p.k].m,SHAPES[p.k].n,p.r).map(([x,y])=>[x+p.x,y+p.y]);
const fits=p=>cells(p).every(([x,y])=>x>=0&&x<W&&y<H&&(y<0||!st.grid[y][x]));
function reset(){
  bag=[];
  st={grid:Array.from({length:H},()=>Array(W).fill(null)),cur:null,queue:[nextKey(),nextKey(),nextKey()],hold:null,canHold:true,score:0,lines:0,level:1,mode:$('t-mode').value,time:0,over:false,flash:null};
  st.cur=spawn(nextKey());
}
const speed=()=>Math.max(60,800-(st.level-1)*72);
function lock(){
  for(const [x,y] of cells(st.cur)){if(y<0){gameOver();return;}st.grid[y][x]=SHAPES[st.cur.k].c;}
  const full=[];for(let y=0;y<H;y++)if(st.grid[y].every(Boolean))full.push(y);
  if(full.length){
    for(const y of full){st.grid.splice(y,1);st.grid.unshift(Array(W).fill(null));}
    st.score+=[0,100,300,500,800][full.length]*st.level;st.lines+=full.length;
    st.level=1+Math.floor(st.lines/10);
    st.flash={n:full.length,t:600};
  }
  if(st.mode==='sprint'&&st.lines>=40){finish(true);return;}
  st.cur=spawn(st.queue.shift());st.queue.push(nextKey());st.canHold=true;
  if(!fits(st.cur))gameOver();
  hud();
}
function move(dx,dy){const p={...st.cur,x:st.cur.x+dx,y:st.cur.y+dy};if(fits(p)){st.cur=p;return true;}return false;}
function rotate(d){
  const r=(st.cur.r+d+4)%4;
  for(const [kx,ky] of [[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0]]){const p={...st.cur,r,x:st.cur.x+kx,y:st.cur.y+ky};if(fits(p)){st.cur=p;return;}}
}
function drop(){let n=0;while(move(0,1))n++;st.score+=2*n;lock();}
function hold(){
  if(!st.canHold)return;
  const k=st.cur.k;
  if(st.hold){st.cur=spawn(st.hold);}else{st.cur=spawn(st.queue.shift());st.queue.push(nextKey());}
  st.hold=k;st.canHold=false;
}
const fmtT=ms=>{const s=ms/1000;return Math.floor(s/60)+':'+(s%60).toFixed(1).padStart(4,'0');};
function hud(){
  $('t-score').textContent=st.score.toLocaleString('fr-FR');
  $('t-lines').textContent=st.mode==='sprint'?st.lines+' / 40':st.lines;
  $('t-l3').textContent=st.mode==='sprint'?'Temps':'Niveau';
  $('t-level').textContent=st.mode==='sprint'?fmtT(st.time):st.level;
  const b=getBest(st.mode);
  $('t-best').textContent=b?(st.mode==='sprint'?fmtT(b):b.toLocaleString('fr-FR')):'–';
}
function overlay(title,text,btn){$('t-ot').textContent=title;$('t-op').textContent=text;$('t-go').textContent=btn;$('t-over').hidden=false;}
function gameOver(){
  running=false;st.over=true;
  let rec='';
  if(st.mode==='marathon'&&st.score>getBest('marathon')){setBest('marathon',st.score);rec=' Nouveau record !';}
  overlay('Partie terminée',`${st.score.toLocaleString('fr-FR')} points, ${st.lines} lignes.${rec}`,'Rejouer');hud();draw();
  if(window.Profil)Profil.fin('blocs',st.mode==='sprint'?'p':null,st.mode==='sprint'?{}:{score:st.score,niv:'Marathon'});
}
function finish(){
  running=false;st.over=true;
  const b=getBest('sprint');let rec='';
  if(!b||st.time<b){setBest('sprint',Math.round(st.time));rec=' Nouveau record !';}
  if(window.Profil)Profil.fin('blocs','g',{score:st.time,mieux:'bas',u:'s',niv:'Sprint 40 lignes'});
  overlay('40 lignes !',`Temps : ${fmtT(st.time)}.${rec}`,'Rejouer');hud();draw();
}
function tile(c,x,y,s,col,alpha){
  c.globalAlpha=alpha||1;
  const r=Math.max(3,s*.2);
  c.fillStyle=col;c.beginPath();c.roundRect(x+1,y+1,s-2,s-2,r);c.fill();
  c.fillStyle='#ffffff55';c.beginPath();c.roundRect(x+3,y+3,s-6,Math.max(2,s*.18),r/2);c.fill();
  c.fillStyle='#10183a33';c.beginPath();c.roundRect(x+3,y+s*.72,s-6,s*.2,r/2);c.fill();
  c.globalAlpha=1;
}
function draw(){
  if(!st)return;
  ctx.fillStyle='#10183a';ctx.fillRect(0,0,W*CS,H*CS);
  ctx.fillStyle='#ffffff0d';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)ctx.fillRect(x*CS+CS/2-1.5,y*CS+CS/2-1.5,3,3);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(st.grid[y][x])tile(ctx,x*CS,y*CS,CS,st.grid[y][x]);
  if(st.cur&&!st.over){
    const g={...st.cur};while(fits({...g,y:g.y+1}))g.y++;
    for(const [x,y] of cells(g))if(y>=0){ctx.strokeStyle=SHAPES[g.k].c;ctx.globalAlpha=.55;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x*CS+3,y*CS+3,CS-6,CS-6,4);ctx.stroke();ctx.globalAlpha=1;}
    const cs=cells(st.cur);
    for(const [x,y] of cs)if(y>=0)tile(ctx,x*CS,y*CS,CS,SHAPES[st.cur.k].c);
    // petits yeux sur la pièce en cours
    const top=cs.filter(([,y])=>y>=0).sort((a,b)=>a[1]-b[1]||a[0]-b[0])[0];
    if(top){ctx.fillStyle='#10183a';ctx.beginPath();ctx.arc(top[0]*CS+CS*.36,top[1]*CS+CS*.48,CS*.08,0,7);ctx.arc(top[0]*CS+CS*.64,top[1]*CS+CS*.48,CS*.08,0,7);ctx.fill();}
  }
  if(st.flash){ctx.fillStyle='#ffb400';ctx.globalAlpha=Math.min(1,st.flash.t/300);ctx.font=`800 ${CS*1.1}px "Baloo 2",sans-serif`;ctx.textAlign='center';ctx.fillText(['','Ligne !','Double !','Triple !','Quadruple !'][st.flash.n],W*CS/2,H*CS*.35);ctx.globalAlpha=1;}
  mini($('t-hold'),st.hold?[st.hold]:[],!st.canHold);
  mini($('t-next'),st.queue,false);
}
function mini(c,list,dim){
  const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);
  list.forEach((k,i)=>{const s=16,m=SHAPES[k].m;const minx=Math.min(...m.map(a=>a[0])),maxx=Math.max(...m.map(a=>a[0])),miny=Math.min(...m.map(a=>a[1])),maxy=Math.max(...m.map(a=>a[1]));const ox=(c.width-(maxx-minx+1)*s)/2-minx*s,oy=12+i*64+(48-(maxy-miny+1)*s)/2-miny*s;for(const [a,b] of m)tile(x,ox+a*s,oy+b*s,s,SHAPES[k].c,dim?.35:1);});
}
function loop(t){
  if(!running){raf=0;return;}
  const dt=Math.min(100,t-(last||t));last=t;
  if(!paused){
    acc+=dt;if(st.mode==='sprint')st.time+=dt;
    if(st.flash){st.flash.t-=dt;if(st.flash.t<=0)st.flash=null;}
    while(acc>=speed()&&running){acc-=speed();if(!move(0,1))lock();}
    if(st.mode==='sprint')$('t-level').textContent=fmtT(st.time);
    draw();
  }
  raf=requestAnimationFrame(loop);
}
function start(){reset();running=true;paused=false;acc=0;last=0;$('t-over').hidden=true;$('t-pause').textContent='Pause';hud();cv.focus();if(!raf)raf=requestAnimationFrame(loop);}
function togglePause(){if(!running)return;paused=!paused;$('t-pause').textContent=paused?'Reprendre':'Pause';if(paused)overlay('Pause','La partie vous attend.','Reprendre');else $('t-over').hidden=true;}
function act(k){
  if(!running||paused||!st.cur)return;
  if(k==='left')move(-1,0);else if(k==='right')move(1,0);else if(k==='rot')rotate(1);else if(k==='ccw')rotate(-1);
  else if(k==='soft'){if(move(0,1))st.score+=1;else lock();acc=0;}else if(k==='drop')drop();else if(k==='hold')hold();
  hud();draw();
}
const KM={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'rot',x:'rot',X:'rot',z:'ccw',Z:'ccw',w:'ccw',ArrowDown:'soft',' ':'drop',c:'hold',C:'hold',Shift:'hold'};
document.addEventListener('keydown',e=>{
  if(location.hash!=='#blocs')return;
  if(e.target.closest&&e.target.closest('select,input,textarea'))return;
  if(e.key==='p'||e.key==='P'||e.key==='Escape'){togglePause();e.preventDefault();return;}
  const k=KM[e.key];if(!k||!running)return;
  e.preventDefault();act(k);
});
let rep=null;
$('t-pad').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();const k=b.dataset.k;act(k);clearInterval(rep);if(k==='left'||k==='right'||k==='soft'){rep=setInterval(()=>act(k),110);}});
for(const ev of ['pointerup','pointerleave','pointercancel'])$('t-pad').addEventListener(ev,()=>clearInterval(rep));
$('t-go').addEventListener('click',()=>{if(paused){togglePause();cv.focus();}else start();});
$('t-pause').addEventListener('click',()=>{if(!running){start();return;}togglePause();});
$('t-mode').addEventListener('change',()=>{reset();running=false;paused=false;overlay(st.mode==='sprint'?'Sprint':'Marathon',st.mode==='sprint'?'Effacez 40 lignes le plus vite possible.':'Tenez le plus longtemps possible.','Jouer');hud();draw();});
window.addEventListener('view',e=>{if(e.detail!=='blocs'&&running&&!paused)togglePause();if(e.detail==='blocs')size();});
window.addEventListener('resize',size);

/* Écran d'accueil : une partie posée en cours */
reset();
const demo=['..........','..........','LL........','LJJJ..TT..','LZZJ.TTSSI','OOZZ.SSS.I','OOIIII.OOI'];
const colOf={L:'#ff8c42',J:'#3a86ff',T:'#b388eb',Z:'#ff5a5f',S:'#8ac926',O:'#ffb400',I:'#2ec4b6'};
demo.forEach((row,i)=>[...row].forEach((ch,x)=>{if(ch!=='.')st.grid[H-demo.length+i][x]=colOf[ch];}));
st.cur={k:'T',r:2,x:4,y:9};
size();hud();
}
