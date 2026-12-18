{
/* Bulles : jeu original de tir de bulles (genre « bubble shooter »).
   Grille hexagonale : rangée r, colonne c. Une rangée sur deux est décalée d'un demi-diamètre et compte une case de moins.
   Le décalage dépend de (r + dec) % 2, pour pouvoir ajouter une rangée en haut (mode sans fin) sans tout recalculer.
   On vise, on tire : la bulle rebondit sur les murs, se colle à la grille ; 3 bulles de même couleur ou plus éclatent,
   et tout ce qui ne tient plus au plafond tombe. */
const root=document.getElementById('bu-app');
const st=document.createElement('style');
st.textContent=`
#bu-app .bu-screen{position:relative;border-radius:14px;padding:6px;background:#140f2b;box-shadow:0 0 0 4px #3b2d6b,0 18px 30px -14px #000;max-width:100%}
#bu-app canvas{display:block;outline:none;touch-action:none;cursor:crosshair}
#bu-app .t-over{background:#140f2bdd}
#bu-app .t-over h3{color:#ffd166}
#bu-app .t-over p{color:#e9e4ff;margin:8px 0 14px}
#bu-app .t-over .btn{background:#ffd166;color:#21184a}
#bu-app .bu-hud{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px}
#bu-app .bu-hud span{font:800 16px/1 "Baloo 2",sans-serif;background:#21184a;color:#ffd166;border-radius:10px;padding:7px 12px}
#bu-app .ctl select{background:#21184a;color:#fff;border-color:#3b2d6b}
`;
document.head.append(st);
root.innerHTML=`<div class="f-wrap">
  <div class="bu-screen"><canvas id="bu-cv" tabindex="0" aria-label="Terrain de Bulles"></canvas>
    <div class="t-over" id="bu-over"><div><h3 id="bu-ot">Bulles</h3><p id="bu-op">Visez, tirez, et réunissez au moins trois bulles de la même couleur pour les faire éclater.</p><button class="btn" id="bu-go">Jouer</button></div></div></div>
  <div class="bu-hud"><span id="bu-score">0</span><span id="bu-lvl">Niveau 1</span><span id="bu-best"></span></div>
  <div class="ctl" style="justify-content:center;margin-top:10px">
    <select id="bu-mode" aria-label="Mode"><option value="niv">Niveaux : videz le tableau</option><option value="fin">Sans fin : les rangées descendent</option></select>
    <select id="bu-nc" aria-label="Couleurs"><option value="4">4 couleurs</option><option value="5" selected>5 couleurs</option><option value="6">6 couleurs</option></select>
    <button class="btn alt" id="bu-pause" style="color:#fff">Pause</button>
    <label class="chk" style="color:#fff"><input type="checkbox" id="bu-snd" checked> Sons</label>
  </div></div>`;
const $=id=>document.getElementById(id);
const cv=$('bu-cv'),ctx=cv.getContext('2d');
const COLS=12,R=20,D=40,RH=D*Math.sqrt(3)/2,VW=COLS*D,VH=660,SX=VW/2,SY=VH-46,LIGNE=VH-104,VIT=980;
const COUL=[['#ff5a5f','#ffb3b5','#a3242a'],['#ffd166','#fff1c2','#b5871a'],['#3ddc97','#bdf7dc','#1d8a5b'],['#4ea8ff','#c4e2ff','#1d5fa8'],['#b78cff','#e7d9ff','#6b3fbf'],['#ff9f43','#ffd9b3','#b0601a']];
let S=null,running=false,paused=false,raf=0,last=0,scale=1,AC=null,keys={},visee=-Math.PI/2;

function beep(f,d,type){if(!$('bu-snd').checked)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type||'sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.6,t+d);g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d);}catch(e){}}
function size(){
  const big=$('v-bubble').classList.contains('jeu');
  const boxW=Math.min((root.clientWidth||VW)-12,big?(window.largeurJeu?largeurJeu(cv,9999):9999):560);
  const h=big?(window.hauteurJeu?hauteurJeu(cv,innerHeight-160):innerHeight-160):Math.max(380,innerHeight*.78);
  scale=Math.max(.4,Math.min(boxW/VW,h/VH));
  const d=window.devicePixelRatio||1;
  cv.width=Math.round(VW*scale*d);cv.height=Math.round(VH*scale*d);cv.style.width=VW*scale+'px';cv.style.height=VH*scale+'px';
  ctx.setTransform(scale*d,0,0,scale*d,0,0);draw();
}

/* ---------- grille ---------- */
const dec=r=>(r+S.dec)%2===1;
const nCol=r=>dec(r)?COLS-1:COLS;
const cx=(r,c)=>R+c*D+(dec(r)?R:0);
const cy=r=>S.top+R+r*RH;
function voisins(r,c){
  const v=[[r,c-1],[r,c+1]],d=dec(r)?0:-1;
  for(const rr of [r-1,r+1])v.push([rr,c+d],[rr,c+d+1]);
  return v.filter(([a,b])=>a>=0&&b>=0&&b<nCol(a));
}
const get=(r,c)=>S.g[r]&&S.g[r][c];
function couleursPresentes(){const s=new Set();for(const row of S.g)for(const b of row)if(b!=null)s.add(b);return [...s];}
function tirer(){const p=couleursPresentes();const c=p.length?p:[...Array(S.nc).keys()];return c[Math.floor(Math.random()*c.length)];}
function rangee(r){return Array.from({length:nCol(r)},()=>Math.floor(Math.random()*S.nc));}

function nouvellePartie(){
  S={mode:$('bu-mode').value,nc:+$('bu-nc').value,niv:1,score:0,dec:0,top:0,g:[],vol:null,act:null,suiv:0,tirs:0,rates:0,parts:[],chute:[],secousse:0,fini:false};
  niveau();
}
function niveau(){
  S.top=0;S.dec=0;S.tirs=0;S.rates=0;S.g=[];S.parts=[];S.chute=[];S.vol=null;
  const n=S.mode==='fin'?6:Math.min(10,4+S.niv);
  for(let r=0;r<n;r++){
    const row=rangee(r);
    /* quelques paires pour que les premiers tirs servent */
    for(let c=1;c<row.length;c++)if(Math.random()<.45)row[c]=row[c-1];
    if(r>0&&Math.random()<.5)for(let c=0;c<row.length;c++)if(Math.random()<.3&&S.g[r-1][c]!=null)row[c]=S.g[r-1][c];
    S.g.push(row);
  }
  S.act=tirer();S.suiv=tirer();
  hud();
}
/* délai avant que le plafond descende (niveaux) ou qu'une rangée arrive (sans fin) */
const delai=()=>S.mode==='fin'?Math.max(3,6-Math.floor(S.score/3000)):Math.max(5,9-Math.floor(S.niv/2));

function ajouterRangee(){
  S.dec=(S.dec+1)%2;
  /* la nouvelle rangée 0 a le décalage de l'ancienne rangée -1 : on la crée après avoir changé dec */
  S.g.unshift(null);S.g[0]=rangee(0);
  for(const p of S.parts)p.y+=RH;
}
function descendre(){
  S.secousse=0;
  if(S.mode==='fin')ajouterRangee();else S.top+=RH;
  beep(140,.25,'triangle');
}

/* collage de la bulle en vol : case libre la plus proche, à côté d'une bulle ou au plafond */
function coller(x,y){
  let best=null,bd=1e9;
  const r0=Math.max(0,Math.round((y-S.top-R)/RH));
  for(let r=Math.max(0,r0-1);r<=r0+1;r++){
    while(S.g.length<=r)S.g.push(Array(nCol(S.g.length)).fill(null));
    for(let c=0;c<nCol(r);c++){
      if(get(r,c)!=null)continue;
      const tient=r===0||voisins(r,c).some(([a,b])=>get(a,b)!=null);
      if(!tient)continue;
      const d=Math.hypot(cx(r,c)-x,cy(r)-y);if(d<bd){bd=d;best=[r,c];}
    }
  }
  if(!best){/* filet de sécurité : n'importe quelle case libre de la rangée du haut */for(let c=0;c<nCol(0);c++)if(get(0,c)==null){best=[0,c];break;}}
  if(!best)return;
  const[r,c]=best;S.g[r][c]=S.vol.c;
  const groupe=amas(r,c,(a,b)=>get(a,b)===S.vol.c);
  S.tirs++;
  if(groupe.length>=3){
    for(const[a,b]of groupe){eclat(cx(a,b),cy(a),S.g[a][b]);S.g[a][b]=null;}
    const tombe=flottantes();
    for(const[a,b]of tombe){S.chute.push({x:cx(a,b),y:cy(a),c:S.g[a][b],vx:(Math.random()-.5)*120,vy:-60-Math.random()*80});S.g[a][b]=null;}
    const pts=groupe.length*10+(tombe.length?Math.pow(2,Math.min(tombe.length,10))*10:0);
    S.score+=pts;S.flash={x:cx(r,c),y:cy(r),t:1,txt:'+'+pts};
    beep(520+groupe.length*40,.12);if(tombe.length)setTimeout(()=>beep(300,.3,'triangle'),90);
  }else{
    S.rates++;beep(220,.06,'square');
    if(S.rates>=delai()){S.rates=0;descendre();}
  }
  while(S.g.length&&S.g[S.g.length-1].every(b=>b==null))S.g.pop();
  S.vol=null;
  S.act=S.suiv;S.suiv=tirer();
  if(!couleursPresentes().includes(S.act))S.act=tirer();
  verifier();hud();
}
function amas(r,c,ok){
  const vu=new Set([r+','+c]),pile=[[r,c]],res=[];
  while(pile.length){const p=pile.pop();res.push(p);for(const[a,b]of voisins(p[0],p[1])){const k=a+','+b;if(!vu.has(k)&&ok(a,b)){vu.add(k);pile.push([a,b]);}}}
  return res;
}
function flottantes(){
  const tenu=new Set(),pile=[];
  if(S.g[0])for(let c=0;c<S.g[0].length;c++)if(S.g[0][c]!=null){tenu.add('0,'+c);pile.push([0,c]);}
  while(pile.length){const[r,c]=pile.pop();for(const[a,b]of voisins(r,c)){const k=a+','+b;if(!tenu.has(k)&&get(a,b)!=null){tenu.add(k);pile.push([a,b]);}}}
  const res=[];S.g.forEach((row,r)=>row.forEach((b,c)=>{if(b!=null&&!tenu.has(r+','+c))res.push([r,c]);}));
  return res;
}
function eclat(x,y,c){for(let k=0;k<8;k++){const a=k*Math.PI/4+Math.random()*.4;S.parts.push({x,y,vx:Math.cos(a)*160,vy:Math.sin(a)*160,t:.45,c});}}
function verifier(){
  let bas=false;S.g.forEach((row,r)=>{if(row.some(b=>b!=null)&&cy(r)+R>LIGNE)bas=true;});
  if(bas){fin(false);return;}
  if(!S.g.some(row=>row.some(b=>b!=null))){
    if(S.mode==='fin'){S.score+=1000;for(let r=0;r<4;r++)S.g.push(rangee(S.g.length));S.act=tirer();S.suiv=tirer();return;}
    S.score+=500+S.niv*100;
    S.fini=true;
    setTimeout(()=>{running=false;record();$('bu-ot').textContent='Tableau vidé !';$('bu-op').textContent=`Niveau ${S.niv} réussi. Score : ${S.score}. Le niveau ${S.niv+1} vous attend.`;$('bu-go').textContent='Continuer';$('bu-over').hidden=false;},500);
  }
}
function fin(gagne){
  running=false;S.fini=true;
  if(window.Profil)Profil.fin('bubble',null,{score:S.score,niv:(S.mode==='fin'?'Sans fin':'Niveaux')+', '+S.nc+' couleurs'});
  record();
  beep(160,.5,'sawtooth');
  $('bu-ot').textContent='Partie perdue';$('bu-op').textContent=`Les bulles ont touché la ligne. Score : ${S.score}${S.score>=best()&&S.score>0?' : nouveau record !':'.'}`;
  $('bu-go').textContent='Rejouer';$('bu-over').hidden=false;draw();
}
const cle=()=>'ludo-bulles-'+S.mode+'-'+S.nc;
function best(){try{return +localStorage.getItem(cle())||0;}catch(e){return 0;}}
function record(){if(S.score>best())try{localStorage.setItem(cle(),S.score);}catch(e){}hud();}
function hud(){
  if(!S)return;
  $('bu-score').textContent='Score : '+S.score;
  $('bu-lvl').textContent=S.mode==='fin'?'Sans fin':'Niveau '+S.niv;
  const b=best();$('bu-best').textContent='Record : '+Math.max(b,0);
}

/* ---------- tir ---------- */
function tir(){
  if(!running||paused||S.vol||S.fini)return;
  const a=visee;
  S.vol={x:SX,y:SY,vx:Math.cos(a)*VIT,vy:Math.sin(a)*VIT,c:S.act};
  S.act=null;beep(440,.05,'square');
}
function echanger(){if(!running||paused||S.vol||S.act==null)return;[S.act,S.suiv]=[S.suiv,S.act];beep(660,.04);}
function update(dt){
  if(keys.ArrowLeft)visee-=1.6*dt;if(keys.ArrowRight)visee+=1.6*dt;
  visee=Math.max(-Math.PI+.12,Math.min(-.12,visee));
  for(const p of S.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt;}S.parts=S.parts.filter(p=>p.t>0);
  for(const p of S.chute){p.vy+=1400*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}S.chute=S.chute.filter(p=>p.y<VH+R);
  if(S.flash){S.flash.t-=dt*1.2;S.flash.y-=30*dt;if(S.flash.t<=0)S.flash=null;}
  S.secousse=S.rates>=delai()-1?S.secousse+dt:0;
  const v=S.vol;if(!v)return;
  const n=Math.ceil(VIT*dt/(R/2));
  for(let k=0;k<n&&S.vol;k++){
    v.x+=v.vx*dt/n;v.y+=v.vy*dt/n;
    if(v.x<R){v.x=2*R-v.x;v.vx=-v.vx;beep(800,.02);}
    if(v.x>VW-R){v.x=2*(VW-R)-v.x;v.vx=-v.vx;beep(800,.02);}
    if(v.y-R<=S.top){coller(v.x,v.y);break;}
    let touche=false;
    const r0=Math.round((v.y-S.top-R)/RH);
    for(let r=Math.max(0,r0-1);r<=r0+1&&!touche;r++){const row=S.g[r];if(!row)continue;
      for(let c=0;c<row.length;c++)if(row[c]!=null&&Math.hypot(cx(r,c)-v.x,cy(r)-v.y)<D*.86){touche=true;break;}}
    if(touche)coller(v.x,v.y);
  }
}

/* ---------- dessin ---------- */
const SYMB=[
  (x,y,s)=>{ctx.arc(x,y,s*.38,0,7);},
  (x,y,s)=>{ctx.moveTo(x,y-s*.5);ctx.lineTo(x+s*.45,y+s*.32);ctx.lineTo(x-s*.45,y+s*.32);ctx.closePath();},
  (x,y,s)=>{ctx.rect(x-s*.36,y-s*.36,s*.72,s*.72);},
  (x,y,s)=>{ctx.moveTo(x,y-s*.5);ctx.lineTo(x+s*.4,y);ctx.lineTo(x,y+s*.5);ctx.lineTo(x-s*.4,y);ctx.closePath();},
  (x,y,s)=>{for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?s*.22:s*.5;k?ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):ctx.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}ctx.closePath();},
  (x,y,s)=>{ctx.moveTo(x,y+s*.42);ctx.bezierCurveTo(x-s*.7,y-s*.05,x-s*.25,y-s*.6,x,y-s*.2);ctx.bezierCurveTo(x+s*.25,y-s*.6,x+s*.7,y-s*.05,x,y+s*.42);}
];
function bulle(x,y,c,rr){
  rr=rr||R;const[k,cl,fo]=COUL[c];
  const g=ctx.createRadialGradient(x-rr*.35,y-rr*.4,rr*.1,x,y,rr);
  g.addColorStop(0,cl);g.addColorStop(.45,k);g.addColorStop(1,fo);
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,rr-1,0,7);ctx.fill();
  ctx.fillStyle='#ffffff38';ctx.beginPath();SYMB[c](x,y+1,rr*.62);ctx.fill();
  ctx.fillStyle='#ffffffb0';ctx.beginPath();ctx.ellipse(x-rr*.38,y-rr*.42,rr*.2,rr*.12,-.6,0,7);ctx.fill();
}
function draw(){
  ctx.fillStyle='#1b1538';ctx.fillRect(0,0,VW,VH);
  /* fond : quelques reflets ronds */
  ctx.fillStyle='#ffffff07';for(let k=0;k<7;k++){ctx.beginPath();ctx.arc((k*137)%VW,90+(k*211)%(VH-200),40+(k*29)%60,0,7);ctx.fill();}
  if(!S){return;}
  const sx=S.secousse?Math.sin(S.secousse*40)*1.6:0;
  /* plafond */
  if(S.top>0){ctx.fillStyle='#3b2d6b';ctx.fillRect(0,0,VW,S.top);ctx.fillStyle='#5a479a';for(let x=0;x<VW;x+=24)ctx.fillRect(x+4,S.top-8,14,6);}
  ctx.fillStyle='#ffd16633';ctx.fillRect(0,S.top,VW,3);
  /* ligne à ne pas franchir */
  ctx.strokeStyle='#ff5a5f88';ctx.lineWidth=2;ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(0,LIGNE);ctx.lineTo(VW,LIGNE);ctx.stroke();ctx.setLineDash([]);
  ctx.save();ctx.translate(sx,0);
  S.g.forEach((row,r)=>row.forEach((b,c)=>{if(b!=null)bulle(cx(r,c),cy(r),b);}));
  ctx.restore();
  for(const p of S.chute)bulle(p.x,p.y,p.c);
  for(const p of S.parts){ctx.fillStyle=COUL[p.c][0];ctx.globalAlpha=Math.max(0,p.t/.45);ctx.beginPath();ctx.arc(p.x,p.y,4,0,7);ctx.fill();}
  ctx.globalAlpha=1;
  /* visée : pointillés avec un rebond */
  if(running&&!paused&&!S.vol&&S.act!=null){
    let x=SX,y=SY,vx=Math.cos(visee),vy=Math.sin(visee),reste=520;
    ctx.fillStyle='#ffffffaa';
    for(let s=0;s<reste;s+=16){x+=vx*16;y+=vy*16;if(x<R||x>VW-R){vx=-vx;x=Math.max(R,Math.min(VW-R,x));}if(y<S.top+R)break;ctx.globalAlpha=1-s/reste;ctx.beginPath();ctx.arc(x,y,2.6,0,7);ctx.fill();}
    ctx.globalAlpha=1;
  }
  /* lanceur */
  ctx.save();ctx.translate(SX,SY);ctx.rotate(visee+Math.PI/2);
  ctx.fillStyle='#5a479a';ctx.beginPath();ctx.roundRect(-9,-50,18,40,6);ctx.fill();
  ctx.restore();
  ctx.fillStyle='#3b2d6b';ctx.beginPath();ctx.arc(SX,SY,30,0,7);ctx.fill();
  if(S.act!=null)bulle(SX,SY,S.act);
  if(S.vol)bulle(S.vol.x,S.vol.y,S.vol.c);
  /* bulle suivante (touchez-la pour échanger) */
  ctx.fillStyle='#2b2153';ctx.beginPath();ctx.arc(SX-90,SY+8,22,0,7);ctx.fill();
  bulle(SX-90,SY+8,S.suiv,15);
  ctx.font='600 13px Nunito,sans-serif';ctx.fillStyle='#b9addf';ctx.textAlign='center';ctx.fillText('suivante',SX-90,SY+42);
  /* tirs avant descente */
  const n=delai()-S.rates;
  ctx.textAlign='left';ctx.fillText(S.mode==='fin'?'nouvelle rangée dans':'le plafond descend dans',SX+48,SY+2);
  for(let k=0;k<delai();k++){ctx.fillStyle=k<n?'#ffd166':'#ffffff22';ctx.beginPath();ctx.arc(SX+54+k*14,SY+16,5,0,7);ctx.fill();}
  if(S.flash){ctx.globalAlpha=Math.max(0,S.flash.t);ctx.font='800 26px "Baloo 2",sans-serif';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(S.flash.txt,S.flash.x,S.flash.y);ctx.globalAlpha=1;}
}
function loop(t){
  if(!running&&!(S&&(S.chute.length||S.parts.length))){raf=0;draw();return;}
  const dt=Math.min(.04,(t-(last||t))/1000);last=t;
  if(!paused)update(dt);draw();raf=requestAnimationFrame(loop);
}
function go(){
  if(!raf){last=0;raf=requestAnimationFrame(loop);}
}
function start(){
  if(paused){togglePause();return;}
  if(S&&S.fini&&!S.g.some(row=>row.some(b=>b!=null))&&S.mode==='niv'&&$('bu-go').textContent==='Continuer'){S.niv++;S.fini=false;niveau();}
  else nouvellePartie();
  running=true;paused=false;$('bu-over').hidden=true;$('bu-pause').textContent='Pause';cv.focus({preventScroll:true});go();
}
function togglePause(){
  if(!running)return;paused=!paused;$('bu-pause').textContent=paused?'Reprendre':'Pause';
  if(paused){$('bu-ot').textContent='Pause';$('bu-op').textContent='La partie attend.';$('bu-go').textContent='Reprendre';$('bu-over').hidden=false;}
  else{$('bu-over').hidden=true;last=0;go();}
}
$('bu-go').addEventListener('click',start);
$('bu-pause').addEventListener('click',togglePause);
const reglage=()=>{running=false;paused=false;S=null;$('bu-ot').textContent='Bulles';$('bu-op').textContent='Visez, tirez, et réunissez au moins trois bulles de la même couleur pour les faire éclater.';$('bu-go').textContent='Jouer';$('bu-over').hidden=false;$('bu-pause').textContent='Pause';
  S={mode:$('bu-mode').value,nc:+$('bu-nc').value,niv:1,score:0,dec:0,top:0,g:[],parts:[],chute:[],rates:0};hud();S=null;draw();};
$('bu-mode').addEventListener('change',reglage);
$('bu-nc').addEventListener('change',reglage);

/* visée à la souris ou au doigt : on vise en glissant, on tire en relâchant (au doigt) ou en cliquant (souris) */
const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*VW,(e.clientY-r.top)/r.height*VH];};
const viser=(x,y)=>{if(y>SY-8)y=SY-8;visee=Math.max(-Math.PI+.12,Math.min(-.12,Math.atan2(y-SY,x-SX)));};
let appui=null;
cv.addEventListener('pointerdown',e=>{
  if(!running||paused)return;
  const[x,y]=pos(e);
  if(Math.hypot(x-(SX-90),y-(SY+8))<30){echanger();return;}
  if(y>SY+20)return;
  appui={id:e.pointerId};try{cv.setPointerCapture(e.pointerId);}catch(_){}
  viser(x,y);e.preventDefault();
});
cv.addEventListener('pointermove',e=>{if(!running||paused)return;if(e.pointerType==='mouse'||appui){const[x,y]=pos(e);viser(x,y);}});
cv.addEventListener('pointerup',e=>{if(!appui)return;appui=null;const[x,y]=pos(e);viser(x,y);tir();});
cv.addEventListener('pointercancel',()=>{appui=null;});
document.addEventListener('keydown',e=>{
  if(location.hash!=='#bubble'||(e.target.closest&&e.target.closest('select,input,textarea')))return;
  if(e.key==='p'||e.key==='P'||e.key==='Escape'){togglePause();e.preventDefault();return;}
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){keys[e.code]=true;if(running)e.preventDefault();}
  if((e.code==='Space'||e.code==='ArrowUp')&&running){tir();e.preventDefault();}
  if((e.code==='KeyX'||e.code==='ArrowDown')&&running){echanger();e.preventDefault();}
});
document.addEventListener('keyup',e=>{keys[e.code]=false;});

window.addEventListener('resize',()=>{if(!$('v-bubble').hidden)size();});
let started=false;
const ouvrir=()=>{requestAnimationFrame(size);if(!started){started=true;reglage();}};
window.addEventListener('view',e=>{if(e.detail==='bubble')ouvrir();else if(running&&!paused)togglePause();});
if(location.hash.slice(1).split('/')[0]==='bubble')ouvrir();
new MutationObserver(()=>{if(!$('v-bubble').hidden)size();}).observe($('v-bubble'),{attributes:true,attributeFilter:['class']});
window.__bulles={get S(){return S;},tir,set visee(v){visee=v;},start};
}
