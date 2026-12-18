{
/* Pioupious : jeu original de guidage de poussins. Personnages, décors, niveaux et sons créés pour ce site. */
const LW=256,LH=160,TICK=50,FATAL=58,VUE='lemmings';
const SK=[
  {id:'climb',nom:'Grimpeur',aide:'escalade les murs'},
  {id:'float',nom:'Planeur',aide:'descend doucement avec une feuille'},
  {id:'block',nom:'Bloqueur',aide:'arrête les autres et les fait demi-tour'},
  {id:'build',nom:'Bâtisseur',aide:'pose un escalier de 12 marches'},
  {id:'bash',nom:'Tunnelier',aide:'creuse droit devant lui'},
  {id:'dig',nom:'Creuseur',aide:'creuse vers le bas'}
];
/* Niveaux : r = rectangle, e = ellipse, x = on creuse (rectangle), xe = on creuse (ellipse) ; matière 1 = terre, 2 = roche (incassable) ; w = eau */
const LEVELS=[
  {name:'Premiers pas',tip:'Un creuseur ouvre un passage vers le bas.',n:20,need:10,rate:2,nest:[40,30],exit:[210,129],
   sk:{dig:2},shapes:[['r',0,80,256,12,1],['r',0,130,256,30,1]]},
  {name:'Le mur',tip:'Un tunnelier traverse la colline.',n:20,need:15,rate:2,nest:[30,70],exit:[225,119],
   sk:{bash:2},shapes:[['r',0,120,256,40,1],['e',130,120,34,64,1]]},
  {name:'Le fossé',tip:'Construisez un escalier juste avant le bord. Ralentir les sorties aide.',n:20,need:15,rate:2,nest:[24,60],exit:[220,109],
   sk:{build:3},shapes:[['r',0,110,118,50,1],['r',140,110,116,50,1],['w',118,132,22,28]]},
  {name:'Le grand saut',tip:'Seuls les planeurs survivent à une telle chute.',n:20,need:16,rate:3,nest:[30,20],exit:[200,139],
   sk:{float:20},shapes:[['r',0,50,100,110,1],['r',100,140,156,20,1]]},
  {name:'L’escalade',tip:'Les grimpeurs franchissent la paroi de roche.',n:20,need:14,rate:2,nest:[30,90],exit:[228,69],
   sk:{climb:20},shapes:[['r',0,130,256,30,1],['r',150,40,20,90,2],['r',170,70,86,60,1]]},
  {name:'Sous la colline',tip:'La roche protège la grotte : il faut passer par le côté.',n:20,need:17,rate:2,nest:[30,60],exit:[196,149],
   sk:{dig:2,bash:2},shapes:[['r',0,100,256,60,1],['xe',196,132,50,20],['r',146,100,100,6,2],['r',0,150,256,10,2]]},
  {name:'Deux rives',tip:'D’abord le tunnel, ensuite le pont.',n:20,need:14,rate:2,nest:[20,70],exit:[225,109],
   sk:{bash:2,build:3,block:1},shapes:[['r',0,110,122,50,1],['e',70,110,20,52,1],['r',142,110,114,50,1],['w',122,130,20,30]]},
  {name:'Le grand voyage',tip:'Plusieurs chemins mènent au poulailler.',n:24,need:16,rate:2,nest:[24,10],exit:[232,149],
   sk:{float:6,dig:2,build:3,block:1},shapes:[['r',0,45,92,10,1],['r',0,88,140,10,1],['r',96,124,40,6,1],['r',0,150,170,10,1],['r',188,150,68,10,1],['w',170,152,18,8]]}
];
const root=document.getElementById('pp-app');
root.innerHTML=`<div class="f-wrap pp-wrap">
  <div class="f-hud pp-hud"><div><span>Niveau</span><b id="pp-lv">1</b></div><div><span>Dehors</span><b id="pp-out">0</b></div><div><span>Sauvés</span><b id="pp-in">0 / 0</b></div><div><span>Temps</span><b id="pp-tm">0:00</b></div></div>
  <div class="f-screen pp-screen"><canvas id="pp-cv" tabindex="0" aria-label="Terrain de Pioupious"></canvas>
    <div class="t-over" id="pp-over"><div><h3 id="pp-ot">Pioupious</h3><p id="pp-op">Les poussins marchent tout droit sans réfléchir. Donnez-leur des métiers pour qu’ils rejoignent le poulailler.</p><button class="btn" id="pp-go">Jouer</button></div></div></div>
  <div class="pp-skills" id="pp-skills" role="toolbar" aria-label="Métiers"></div>
  <div class="pp-tools"><button type="button" data-t="slow" aria-label="Moins de sorties">−</button><span id="pp-rate" title="Écart entre deux sorties">2 s</span><button type="button" data-t="fast" aria-label="Plus de sorties">+</button><button type="button" data-t="speed" id="pp-speed" aria-pressed="false">Accélérer</button><button type="button" data-t="pause" id="pp-pause">Pause</button><button type="button" data-t="retry">Recommencer</button></div>
  <div class="ctl" style="justify-content:center;margin-top:10px;color:#fff"><select id="pp-lvsel" aria-label="Choisir le niveau"></select><label class="chk"><input type="checkbox" id="pp-snd" checked> Sons</label></div>
</div>`;
const $=id=>document.getElementById(id);
const cv=$('pp-cv'),ctx=cv.getContext('2d');
$('pp-lvsel').innerHTML=LEVELS.map((l,i)=>`<option value="${i}">Niveau ${i+1} : ${l.name}</option>`).join('');
$('pp-skills').innerHTML=SK.map(s=>`<button type="button" data-s="${s.id}" title="${s.nom} : ${s.aide}"><i class="pp-ic pp-${s.id}"></i><span>${s.nom}</span><b>0</b></button>`).join('');
let sc=3,S=null,running=false,paused=false,raf=0,last=0,acc=0,fast=false,sel='dig',hover=null,mouse=null,lvl=0;

/* ---------- sons ---------- */
let AC=null;
function beep(f1,f2,dur,type='triangle',vol=.05){if(!$('pp-snd').checked)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+dur);}catch(e){}}
const SND={pip:()=>beep(1800,2400,.06,'sine',.04),job:()=>beep(700,1100,.08),home:()=>{beep(1200,1800,.08,'sine',.05);setTimeout(()=>beep(1600,2200,.08,'sine',.04),80);},splat:()=>beep(300,60,.25,'sawtooth',.05),plouf:()=>beep(500,120,.3,'sine',.06),open:()=>[600,800,1000].forEach((f,i)=>setTimeout(()=>beep(f,f,.1),i*90))};

/* ---------- terrain ---------- */
let ter,img,col,water=[];
const idx=(x,y)=>y*LW+x;
const solid=(x,y)=>x<0||x>=LW||(y>=0&&y<LH&&ter[idx(x,y)]>0);
const steel=(x,y)=>x>=0&&x<LW&&y>=0&&y<LH&&ter[idx(x,y)]===2;
function hash(x,y){let h=x*374761393+y*668265263;h=(h^(h>>>13))*1274126177;return ((h^(h>>>16))>>>0)/4294967296;}
function paint(x,y){
  const i=idx(x,y),m=ter[i];
  if(!m){col[i]=0;return;}
  let r,g,b;const n=hash(x,y);
  if(m===2){const e=(x%10===0||y%10===0),rv=(x%10===5&&y%10===5);[r,g,b]=e?[88,96,110]:rv?[200,206,214]:[140,148,160];const k=(n-.5)*14;r+=k;g+=k;b+=k;}
  else if(m===3){const e=(y%2===0&&x%6===0);[r,g,b]=e?[150,96,50]:[214,160,96];}
  else{
    const top=y>0&&!ter[idx(x,y-1)],top2=y>1&&!ter[idx(x,y-2)]&&!top;
    if(top||top2&&n>.4){[r,g,b]=[98+n*30,176+n*30,72];}
    else{[r,g,b]=n>.97?[150,140,128]:[132-n*30,86-n*20,52-n*14];}
  }
  col[i]=(255<<24)|(Math.max(0,Math.min(255,b|0))<<16)|(Math.max(0,Math.min(255,g|0))<<8)|Math.max(0,Math.min(255,r|0));
}
function repaint(x0,y0,x1,y1){for(let y=Math.max(0,y0-2);y<=Math.min(LH-1,y1+2);y++)for(let x=Math.max(0,x0);x<=Math.min(LW-1,x1);x++)paint(x,y);dirty=true;}
let off,offc,dirty=true;
function build(L){
  ter=new Uint8Array(LW*LH);water=[];
  for(const s of L.shapes){
    const [k,a,b,c,d,m]=s;
    if(k==='w'){water.push([a,b,c,d]);continue;}
    for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){
      const inR=x>=a&&x<a+c&&y>=b&&y<b+d,inE=((x-a)/c)**2+((y-b)/d)**2<=1;
      if(k==='r'&&inR)ter[idx(x,y)]=m;else if(k==='e'&&inE)ter[idx(x,y)]=m;else if(k==='x'&&inR)ter[idx(x,y)]=0;else if(k==='xe'&&inE&&ter[idx(x,y)]!==2)ter[idx(x,y)]=0;
    }
  }
  off=off||document.createElement('canvas');off.width=LW;off.height=LH;offc=off.getContext('2d');
  img=offc.createImageData(LW,LH);col=new Uint32Array(img.data.buffer);
  for(let y=0;y<LH;y++)for(let x=0;x<LW;x++)paint(x,y);dirty=true;
}
function clear(x,y){if(x<0||x>=LW||y<0||y>=LH)return false;const i=idx(x,y);if(ter[i]===1||ter[i]===3){ter[i]=0;return true;}return false;}
const inWater=(x,y)=>water.some(([a,b,c,d])=>x>=a&&x<a+c&&y>=b+2&&y<b+d);

/* ---------- poussins ---------- */
function load(i){
  const L=LEVELS[i];lvl=i;build(L);
  S={L,lv:i,chicks:[],out:0,saved:0,left:L.n,rate:L.rate,next:20,sk:Object.assign({},L.sk),time:(L.time||4*60)*1000/TICK,tick:0,open:0,done:false};
  for(const s of SK)if(!S.sk[s.id])S.sk[s.id]=0;
  if(!S.sk[sel])sel=SK.find(s=>S.sk[s.id])?.id||'dig';
  skills();hud();
}
function spawn(){const [x,y]=S.L.nest;S.chicks.push({x,y:y+8,dir:1,st:'fall',fall:0,t:0,climber:false,floater:false,n:0,f:0});S.out++;S.left--;SND.pip();}
function blockerNear(c,nx){return S.chicks.some(b=>b!==c&&b.st==='block'&&Math.abs(b.x-nx)<=3&&Math.abs(b.y-c.y)<=7&&(b.x-c.x)*c.dir>0);}
function toWalk(c){c.st='walk';c.t=0;}
function startFall(c){c.st='fall';c.fall=0;c.t=0;}
function walk(c){
  const nx=c.x+c.dir;
  if(blockerNear(c,nx)){c.dir=-c.dir;return;}
  let ny=c.y;
  if(solid(nx,c.y)){let u=1;while(u<=6&&solid(nx,c.y-u))u++;
    if(u>6){if(c.climber&&nx>=0&&nx<LW){c.st='climb';c.t=0;}else c.dir=-c.dir;return;}
    ny=c.y-u;}
  c.x=nx;c.y=ny;
  if(!solid(c.x,c.y+1)){let d=1;while(d<=3&&!solid(c.x,c.y+1+d))d++;if(d<=3)c.y+=d;else startFall(c);}
}
function fall(c){
  const sp=c.st==='float'?1:3;
  for(let i=0;i<sp;i++){
    if(solid(c.x,c.y+1)){if(c.fall>FATAL&&c.st!=='float'){c.st='splat';c.t=0;SND.splat();}else toWalk(c);return;}
    c.y++;c.fall++;
    if(c.floater&&c.st==='fall'&&c.fall>=14){c.st='float';}
  }
}
function climb(c){
  if(c.t%2)return;
  if(solid(c.x,c.y-8)){c.dir=-c.dir;c.x+=c.dir;startFall(c);return;}
  c.y--;
  if(!solid(c.x+c.dir,c.y)){c.x+=c.dir;toWalk(c);}
}
function doBuild(c){
  if(c.t%8!==7)return;
  for(let i=0;i<6;i++){const x=c.x+c.dir*i;if(x>=0&&x<LW&&c.y>=0&&c.y<LH&&!ter[idx(x,c.y)])ter[idx(x,c.y)]=3;}
  repaint(Math.min(c.x,c.x+c.dir*5),c.y,Math.max(c.x,c.x+c.dir*5),c.y);
  c.n--;beep(400+c.n*30,400+c.n*30,.05,'square',.02);
  const wall=solid(c.x+c.dir,c.y-1)||solid(c.x+c.dir*2,c.y-1)||solid(c.x+c.dir*2,c.y-8)||solid(c.x,c.y-9);
  if(wall){c.dir=-c.dir;toWalk(c);return;}
  c.x+=c.dir*2;c.y-=1;
  if(c.n<=0)toWalk(c);
}
function doBash(c){
  if(c.t%2)return;
  for(let k=1;k<=4;k++)for(let y=c.y-8;y<=c.y;y++)if(steel(c.x+c.dir*k,y)){c.dir=-c.dir;toWalk(c);SND.job();return;}
  let any=false;
  for(let k=1;k<=4;k++)for(let y=c.y-8;y<=c.y;y++)if(clear(c.x+c.dir*k,y))any=true;
  if(any)repaint(Math.min(c.x+c.dir,c.x+c.dir*4),c.y-9,Math.max(c.x+c.dir,c.x+c.dir*4),c.y);
  let ahead=false;for(let k=1;k<=10;k++)for(let y=c.y-6;y<=c.y;y++)if(solid(c.x+c.dir*k,y)&&c.x+c.dir*k>=0&&c.x+c.dir*k<LW)ahead=true;
  c.x+=c.dir;
  if(!solid(c.x,c.y+1)){let d=1;while(d<=2&&!solid(c.x,c.y+1+d))d++;if(d<=2)c.y+=d;else{startFall(c);return;}}
  if(!ahead)toWalk(c);
}
function doDig(c){
  if(c.t%3)return;
  const y=c.y+1;
  if(steel(c.x,y)||y>=LH){toWalk(c);return;}
  let any=false;for(let x=c.x-4;x<=c.x+4;x++)if(clear(x,y))any=true;
  if(any)repaint(c.x-4,y,c.x+4,y);
  if(!any){startFall(c);return;}
  c.y++;
}
function step(){
  S.tick++;S.time--;
  if(S.open<20){S.open++;if(S.open===20)SND.open();}
  else if(S.left>0&&--S.next<=0){spawn();S.next=S.rate*1000/TICK;}
  const [ex,ey]=S.L.exit;
  for(const c of S.chicks){
    c.t++;
    if(c.st==='dead'||c.st==='home')continue;
    if(c.st==='splat'||c.st==='drown'||c.st==='enter'){if(c.t>14)c.st=c.st==='enter'?'home':'dead';continue;}
    if(c.st==='walk')walk(c);
    else if(c.st==='fall'||c.st==='float')fall(c);
    else if(c.st==='climb')climb(c);
    else if(c.st==='build')doBuild(c);
    else if(c.st==='bash')doBash(c);
    else if(c.st==='dig')doDig(c);
    if(c.st==='block'&&!solid(c.x,c.y+1))startFall(c);
    if(c.y>LH+6){c.st='dead';continue;}
    if(inWater(c.x,c.y)){c.st='drown';c.t=0;SND.plouf();continue;}
    if(['walk','fall','float','build','bash','dig'].includes(c.st)&&Math.abs(c.x-ex)<=3&&c.y>=ey-4&&c.y<=ey+1){c.st='enter';c.t=0;S.saved++;SND.home();}
  }
  const active=S.chicks.filter(c=>!['dead','home','block'].includes(c.st)).length;
  if((S.left<=0&&active===0)||S.time<=0)finish();
}
function finish(){
  if(S.done)return;S.done=true;running=false;
  const L=S.L,ok=S.saved>=L.need,lost=S.chicks.filter(c=>c.st==='block').length;
  if(ok){try{const b=+(localStorage.getItem('pioupious-niveau')||0);if(S.lv+1>b)localStorage.setItem('pioupious-niveau',S.lv+1);}catch(e){}}
  const msg=`${S.saved} poussin${S.saved>1?'s':''} sauvé${S.saved>1?'s':''} sur ${L.n} (il en fallait ${L.need}).`+(S.time<=0?' Le temps est écoulé.':'')+(lost?` ${lost} bloqueur${lost>1?'s':''} reste${lost>1?'nt':''} dehors.`:'');
  if(window.Profil)Profil.fin('lemmings',ok?'g':'p',ok?{score:S.lv+1,u:'niveaux réussis'}:{});
  if(ok&&S.lv+1>=LEVELS.length)overlay('Tous les poulaillers sont pleins !',msg+' Bravo, vous avez fini tous les niveaux.','Rejouer depuis le début',0);
  else if(ok)overlay(`Niveau ${S.lv+1} réussi`,msg+` Prochain niveau : ${LEVELS[S.lv+1].name}.`,'Niveau suivant',S.lv+1);
  else overlay('Pas assez de poussins…',msg+' Astuce : '+L.tip,'Réessayer',S.lv);
}
let nextLv=0;
function overlay(t,p,b,n){$('pp-ot').textContent=t;$('pp-op').textContent=p;$('pp-go').textContent=b;$('pp-over').hidden=false;if(n!==undefined)nextLv=n;}
function assign(c){
  const s=sel;if(!c||!S.sk[s])return false;
  const busy=['walk','build','bash','dig'],k=c.st;
  if(s==='climb'){if(c.climber||['splat','drown','enter','block'].includes(k))return false;c.climber=true;}
  else if(s==='float'){if(c.floater||['splat','drown','enter','block'].includes(k))return false;c.floater=true;if(k==='fall'&&c.fall>=14)c.st='float';}
  else{if(!busy.includes(k)||k===s)return false;c.st=s;c.t=0;if(s==='build')c.n=12;if(s==='dig'){c.x=c.x;}}
  S.sk[s]--;SND.job();skills();return true;
}
function pick(px,py,r){
  let best=null,bd=r*r;
  for(const c of S.chicks){if(['dead','home','splat','drown','enter'].includes(c.st))continue;const dx=c.x-px,dy=(c.y-4)-py,d=dx*dx+dy*dy;
    const pref=(sel==='climb'&&c.climber)||(sel==='float'&&c.floater)||c.st===sel?40:0;if(d+pref<bd){bd=d+pref;best=c;}}
  return best;
}

/* ---------- affichage ---------- */
function hud(){
  $('pp-lv').textContent=S.lv+1;$('pp-out').textContent=S.chicks.filter(c=>!['dead','home'].includes(c.st)).length;
  $('pp-in').textContent=`${S.saved} / ${S.L.need}`;
  const s=Math.max(0,Math.ceil(S.time*TICK/1000));$('pp-tm').textContent=`${(s/60)|0}:${String(s%60).padStart(2,'0')}`;
  $('pp-rate').textContent=S.rate+' s';$('pp-speed').setAttribute('aria-pressed',fast);$('pp-pause').textContent=paused?'Reprendre':'Pause';
}
function skills(){for(const b of $('pp-skills').children){const n=S?S.sk[b.dataset.s]:0;b.querySelector('b').textContent=n;b.disabled=!n;b.classList.toggle('on',b.dataset.s===sel);b.setAttribute('aria-pressed',b.dataset.s===sel);}}
function size(){
  let box=cv.parentElement.parentElement.clientWidth||700;if(window.largeurJeu)box=largeurJeu(cv,box-16)+16;
  const big=document.getElementById('v-'+VUE).classList.contains('jeu'),mob=window.innerWidth<=760||matchMedia('(pointer:coarse)').matches;
  const w=big?Math.min(box-16,(window.hauteurJeu?hauteurJeu(cv,window.innerHeight-(mob?260:190)):window.innerHeight-(mob?260:190))*LW/LH):Math.min(box-16,900);
  sc=Math.max(1,w/LW);
  const d=window.devicePixelRatio||1;cv.width=Math.round(LW*sc*d);cv.height=Math.round(LH*sc*d);cv.style.width=LW*sc+'px';cv.style.height=LH*sc+'px';ctx.setTransform(sc*d,0,0,sc*d,0,0);draw();
}
let sky=null;
function backdrop(){
  const g=ctx.createLinearGradient(0,0,0,LH);g.addColorStop(0,'#2b1d4a');g.addColorStop(.55,'#6b3f6e');g.addColorStop(1,'#d9846a');ctx.fillStyle=g;ctx.fillRect(0,0,LW,LH);
  if(!sky){sky=[];for(let i=0;i<40;i++)sky.push([hash(i,7)*LW,hash(i,9)*LH*.45,hash(i,3)]);}
  ctx.fillStyle='#fff';for(const [x,y,s] of sky){ctx.globalAlpha=.3+s*.5;ctx.fillRect(x,y,s>.8?1.2:.7,s>.8?1.2:.7);}ctx.globalAlpha=1;
  ctx.fillStyle='#4a2f55';ctx.beginPath();ctx.moveTo(0,LH);for(let x=0;x<=LW;x+=8)ctx.lineTo(x,LH*.62-Math.sin(x/37)*12-Math.sin(x/13)*4);ctx.lineTo(LW,LH);ctx.fill();
}
function nest(t){
  const [x,y]=S.L.nest,o=Math.min(1,S.open/20);
  ctx.fillStyle='#7a4b2a';ctx.fillRect(x-1,y-22,2,10);
  ctx.fillStyle='#a0522d';ctx.beginPath();ctx.moveTo(x-13,y-10);ctx.lineTo(x,y-20);ctx.lineTo(x+13,y-10);ctx.fill();
  ctx.fillStyle='#e9c46a';ctx.fillRect(x-10,y-10,20,16);
  ctx.fillStyle='#3b2a1a';ctx.beginPath();ctx.arc(x,y-2,3.5,0,7);ctx.fill();
  ctx.fillStyle='#7a4b2a';ctx.save();ctx.translate(x-8,y+6);ctx.rotate(o*1.3);ctx.fillRect(0,0,8,1.5);ctx.restore();ctx.save();ctx.translate(x+8,y+6);ctx.rotate(-o*1.3);ctx.fillRect(-8,0,8,1.5);ctx.restore();
}
function coop(t){
  const [x,y]=S.L.exit,b=y+1;
  ctx.fillStyle='#b23a48';ctx.fillRect(x-11,b-14,22,14);
  ctx.fillStyle='#7d1d2d';ctx.beginPath();ctx.moveTo(x-14,b-14);ctx.lineTo(x,b-24);ctx.lineTo(x+14,b-14);ctx.fill();
  ctx.fillStyle='#f6e7c1';for(let i=-10;i<=8;i+=4)ctx.fillRect(x+i,b-13,.6,13);
  ctx.fillStyle='#2b1d14';ctx.beginPath();ctx.moveTo(x-4,b);ctx.lineTo(x-4,b-8);ctx.arc(x,b-8,4,Math.PI,0);ctx.lineTo(x+4,b);ctx.fill();
  ctx.fillStyle='#ffd23f';const f=Math.sin(t/200);ctx.fillRect(x+9,b-32,.8,10);ctx.beginPath();ctx.moveTo(x+9.8,b-32);ctx.lineTo(x+16,b-30+f);ctx.lineTo(x+9.8,b-28);ctx.fill();
}
function chick(c,t){
  if(c.st==='dead'||c.st==='home')return;
  const x=c.x,y=c.y+1,d=c.dir;
  if(c.st==='splat'){ctx.fillStyle='#ffd23f';ctx.globalAlpha=1-c.t/15;ctx.fillRect(x-4,y-1.5,8,1.5);ctx.fillRect(x-2,y-3,4,1.5);ctx.globalAlpha=1;return;}
  if(c.st==='drown'){ctx.fillStyle='#bde0fe';ctx.globalAlpha=1-c.t/15;ctx.beginPath();ctx.arc(x,y-2-c.t*.3,1.5,0,7);ctx.arc(x+2,y-4-c.t*.4,1,0,7);ctx.fill();ctx.globalAlpha=1;return;}
  if(c.st==='enter'){ctx.globalAlpha=1-c.t/15;}
  const bob=c.st==='walk'&&(c.t>>1)%2?-.4:0;
  if(c.st==='float'){ctx.fillStyle='#52b788';ctx.beginPath();ctx.ellipse(x,y-10.5,5,1.8,0,0,7);ctx.fill();ctx.strokeStyle='#2d6a4f';ctx.lineWidth=.4;ctx.beginPath();ctx.moveTo(x-5,y-10.5);ctx.lineTo(x+5,y-10.5);ctx.moveTo(x,y-9);ctx.lineTo(x,y-6);ctx.stroke();}
  ctx.fillStyle='#f4a261';
  if(c.st==='walk'){const p=(c.t>>1)%2;ctx.fillRect(x-1.4+p*.6,y-1.5,.8,1.5);ctx.fillRect(x+.6-p*.6,y-1.5,.8,1.5);}else ctx.fillRect(x-1.2,y-1.5,2.4,1.5);
  ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.ellipse(x,y-3.8+bob,2.8,2.4,0,0,7);ctx.fill();
  ctx.beginPath();ctx.arc(x+d*.9,y-6.6+bob,1.9,0,7);ctx.fill();
  ctx.fillStyle='#f77f00';ctx.beginPath();ctx.moveTo(x+d*2.6,y-7.2+bob);ctx.lineTo(x+d*4,y-6.6+bob);ctx.lineTo(x+d*2.6,y-6+bob);ctx.fill();
  ctx.fillStyle='#1a1a22';ctx.fillRect(x+d*1.3-.4,y-7.6+bob,.8,.8);
  if(c.st==='block'){ctx.fillStyle='#ffd23f';ctx.fillRect(x-5,y-5,10,1.2);ctx.fillStyle='#e63946';ctx.fillRect(x-2,y-9.2,4,1.2);}
  else{ctx.fillStyle='#e9b500';ctx.beginPath();ctx.ellipse(x-d*.8,y-3.8+bob,1.4,1,-.3*d,0,7);ctx.fill();}
  const hat={build:'#f77f00',bash:'#8d99ae',dig:'#8b5e34'}[c.st];
  if(hat){ctx.fillStyle=hat;ctx.beginPath();ctx.arc(x+d*.9,y-7.6+bob,2,Math.PI,0);ctx.fill();}
  if(c.st==='build'){ctx.fillStyle='#d6a060';ctx.fillRect(x+d*2,y-4,d*2.5,1.4);}
  if(c.st==='bash'&&c.t%4<2){ctx.fillStyle='#c9b48a';ctx.fillRect(x+d*4,y-5+Math.random()*3,1,1);}
  if(c.st==='dig'&&c.t%4<2){ctx.fillStyle='#c9b48a';ctx.fillRect(x+(Math.random()*6-3),y-1,1,1);}
  if(c.st==='climb'){ctx.fillStyle='#f4a261';ctx.fillRect(x+d*2,y-5,.8,.8);}
  if(c.climber&&c.st!=='climb'){ctx.fillStyle='#80ed99';ctx.fillRect(x-d*2.8,y-6,1,1);}
  ctx.globalAlpha=1;
}
function draw(){
  if(!S)return;
  const t=performance.now();
  backdrop();
  if(dirty){offc.putImageData(img,0,0);dirty=false;}
  ctx.imageSmoothingEnabled=false;ctx.drawImage(off,0,0);
  for(const [a,b,c,d] of water){ctx.fillStyle='#1d6fa5cc';ctx.beginPath();ctx.moveTo(a,b+d);for(let x=0;x<=c;x+=2)ctx.lineTo(a+x,b+2+Math.sin((x+t/90)/3)*1);ctx.lineTo(a+c,b+d);ctx.fill();ctx.fillStyle='#8ecae6';for(let x=2;x<c;x+=6)ctx.fillRect(a+x,b+2+Math.sin((x+t/90)/3),2,.6);}
  coop(t);nest(t);
  for(const c of S.chicks)chick(c,t);
  if(hover&&!['dead','home'].includes(hover.st)){ctx.strokeStyle='#fff';ctx.lineWidth=.5;ctx.strokeRect(hover.x-5,hover.y-10,10,12);}
  else if(mouse){ctx.strokeStyle='#fff8';ctx.lineWidth=.4;ctx.beginPath();ctx.moveTo(mouse[0]-4,mouse[1]);ctx.lineTo(mouse[0]+4,mouse[1]);ctx.moveTo(mouse[0],mouse[1]-4);ctx.lineTo(mouse[0],mouse[1]+4);ctx.stroke();}
  if(S.open<20&&!S.done){ctx.fillStyle='#fff';ctx.font='700 7px Nunito,sans-serif';ctx.textAlign='center';ctx.fillText(`${S.L.name} : sauvez ${S.L.need} poussins sur ${S.L.n}`,LW/2,12);}
}
function loop(now){
  if(!running){raf=0;draw();return;}
  const dt=Math.min(200,now-(last||now));last=now;
  if(!paused){acc+=dt*(fast?3:1);while(acc>=TICK&&running){acc-=TICK;step();}if(mouse)hover=pick(mouse[0],mouse[1],9);hud();}
  draw();
  raf=requestAnimationFrame(loop);
}
function start(i){load(i);running=true;paused=false;last=0;acc=0;$('pp-over').hidden=true;$('pp-lvsel').value=i;hud();cv.focus({preventScroll:true});if(!raf)raf=requestAnimationFrame(loop);}
function togglePause(){if(!running&&!paused)return;paused=!paused;hud();}
$('pp-go').addEventListener('click',()=>start(nextLv));
$('pp-lvsel').addEventListener('change',()=>start(+$('pp-lvsel').value));
$('pp-skills').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;sel=b.dataset.s;skills();cv.focus({preventScroll:true});});
document.querySelector('#pp-app .pp-tools').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!S)return;const t=b.dataset.t;
  if(t==='slow')S.rate=Math.min(5,S.rate+1);else if(t==='fast')S.rate=Math.max(1,S.rate-1);else if(t==='speed')fast=!fast;else if(t==='pause')togglePause();else if(t==='retry'){if(running||S.done||paused)start(S.lv);}
  hud();});
function logical(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*LW,(e.clientY-r.top)/r.height*LH];}
cv.addEventListener('pointermove',e=>{mouse=logical(e);if(S&&(running||paused))hover=pick(mouse[0],mouse[1],9);});
cv.addEventListener('pointerleave',()=>{mouse=null;hover=null;});
cv.addEventListener('pointerdown',e=>{if(!running)return;const [x,y]=logical(e);const c=pick(x,y,e.pointerType==='mouse'?9:16);if(c){assign(c);hover=c;e.preventDefault();draw();}});
document.addEventListener('keydown',e=>{
  if(location.hash.slice(1).split('/')[0]!==VUE||(e.target.closest&&e.target.closest('select,input,textarea')))return;
  const n=+e.key;if(n>=1&&n<=6){const s=SK[n-1].id;if(S&&S.sk[s]){sel=s;skills();}e.preventDefault();return;}
  if(e.key==='p'||e.key==='P'||e.key==='Escape'){togglePause();e.preventDefault();}
  else if(e.key==='f'||e.key==='F'){fast=!fast;hud();e.preventDefault();}
  else if(e.key==='-'){S.rate=Math.min(5,S.rate+1);hud();}else if(e.key==='+'||e.key==='='){S.rate=Math.max(1,S.rate-1);hud();}
});
window.addEventListener('view',e=>{if(e.detail===VUE)size();else if(running&&!paused)togglePause();});
window.addEventListener('resize',size);
/* écran d'attente : premier niveau affiché */
load(0);size();
window.__pioupious={get S(){return S;},start,assign,step,pick,set sel(v){sel=v;},LEVELS};
}
