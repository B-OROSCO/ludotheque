{
/* Rebond : jeu original de raquettes et de balle. */
const root=document.getElementById('r-app');
root.innerHTML=`<div class="f-wrap">
  <div class="r-screen"><canvas id="r-cv" tabindex="0" aria-label="Terrain de Rebond"></canvas>
    <div class="t-over" id="r-over"><div><h3 id="r-ot">Rebond</h3><p id="r-op">Renvoyez la balle, le premier à 11 points gagne.</p><button class="btn" id="r-go">Jouer</button></div></div></div>
  <div class="ctl" style="justify-content:center;margin-top:10px">
    <select id="r-mode" aria-label="Mode"><option value="ia1">Contre l'ordinateur : facile</option><option value="ia2" selected>Contre l'ordinateur : moyen</option><option value="ia3">Contre l'ordinateur : expert</option><option value="duo">À deux sur ce clavier</option></select>
    <button class="btn alt" id="r-pause" style="color:#fff">Pause</button>
    <label class="chk" style="color:#fff"><input type="checkbox" id="r-snd" checked> Sons</label>
  </div></div>`;
const $=id=>document.getElementById(id);
const cv=$('r-cv'),ctx=cv.getContext('2d');
const VW=800,VH=480,PH=80,PW=12,BR=8,WIN=11;
let S,running=false,paused=false,raf=0,last=0,keys={},scale=1,AC=null;
function beep(f,d){if(!$('r-snd').checked)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d);}catch(e){}}
function size(){const box=cv.parentElement.parentElement.clientWidth||800,big=document.getElementById('v-pong').classList.contains('jeu');const w=big?Math.min(box-12,(window.hauteurJeu?hauteurJeu(cv,window.innerHeight-150):window.innerHeight-150)*VW/VH):Math.min(box,900)-12;scale=Math.max(.35,w/VW);const d=window.devicePixelRatio||1;cv.width=VW*scale*d;cv.height=VH*scale*d;cv.style.width=VW*scale+'px';cv.style.height=VH*scale+'px';ctx.setTransform(scale*d,0,0,scale*d,0,0);draw();}
function reset(){S={l:VH/2,r:VH/2,sc:[0,0],ball:null,serve:Math.random()<.5?-1:1,wait:700,trail:[],mode:$('r-mode').value,flash:0};}
function serve(){const a=(Math.random()*.6-.3);S.ball={x:VW/2,y:VH/2,vx:Math.cos(a)*330*S.serve,vy:Math.sin(a)*330};}
function update(dt){
  const sp=420*dt;
  if(S.mode==='duo'){if(keys.KeyW||keys.KeyZ)S.l-=sp;if(keys.KeyS)S.l+=sp;}
  else{ // ordinateur à gauche
    const lvl={ia1:[210,60],ia2:[300,28],ia3:[430,8]}[S.mode];
    const b=S.ball,target=b&&b.vx<0?b.y+Math.sin(performance.now()/400)*lvl[1]:VH/2;
    const d=target-S.l;S.l+=Math.sign(d)*Math.min(Math.abs(d),lvl[0]*dt);
  }
  if(keys.ArrowUp)S.r-=sp;if(keys.ArrowDown)S.r+=sp;
  S.l=Math.max(PH/2,Math.min(VH-PH/2,S.l));S.r=Math.max(PH/2,Math.min(VH-PH/2,S.r));
  if(S.flash>0)S.flash-=dt;
  if(!S.ball){S.wait-=dt*1000;if(S.wait<=0)serve();return;}
  const b=S.ball;b.x+=b.vx*dt;b.y+=b.vy*dt;
  S.trail.push([b.x,b.y]);if(S.trail.length>10)S.trail.shift();
  if(b.y<BR){b.y=BR;b.vy=-b.vy;beep(300,.05);}if(b.y>VH-BR){b.y=VH-BR;b.vy=-b.vy;beep(300,.05);}
  const hit=(px,py,dir)=>{if(Math.abs(b.y-py)<=PH/2+BR&&((dir>0&&b.vx<0&&b.x-BR<=px+PW&&b.x>px)||(dir<0&&b.vx>0&&b.x+BR>=px&&b.x<px+PW))){const off=(b.y-py)/(PH/2),sp2=Math.min(900,Math.hypot(b.vx,b.vy)*1.06),ang=off*1.0;b.vx=Math.cos(ang)*sp2*dir;b.vy=Math.sin(ang)*sp2;b.x=dir>0?px+PW+BR:px-BR;beep(dir>0?520:640,.06);}};
  hit(24,S.l,1);hit(VW-24-PW,S.r,-1);
  if(b.x<-20||b.x>VW+20){const w=b.x<0?1:0;S.sc[w]++;S.ball=null;S.trail=[];S.serve=w===1?-1:1;S.wait=900;S.flash=.5;beep(w===1?880:180,.25);
    if(S.sc[w]>=WIN&&S.sc[w]-S.sc[1-w]>=2){running=false;const you=S.mode!=='duo'?w===1:null;$('r-ot').textContent=you===null?`Victoire du joueur ${w===0?'de gauche':'de droite'}`:you?'Vous gagnez !':'L’ordinateur gagne';$('r-op').textContent=`${S.sc[0]} à ${S.sc[1]}.`;$('r-go').textContent='Rejouer';$('r-over').hidden=false;if(window.Profil)Profil.fin('pong',you===null?null:you?'g':'p',you===null?{}:{score:S.sc[1]-S.sc[0],u:'pts d’écart'});}}
}
function draw(){
  if(!S)return;
  ctx.fillStyle='#0d2b2a';ctx.fillRect(0,0,VW,VH);
  ctx.fillStyle='#123b39';for(let y=0;y<VH;y+=40)ctx.fillRect(0,y,VW,20);
  ctx.strokeStyle='#e8f5e9';ctx.lineWidth=3;ctx.strokeRect(6,6,VW-12,VH-12);ctx.setLineDash([12,12]);ctx.beginPath();ctx.moveTo(VW/2,10);ctx.lineTo(VW/2,VH-10);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle=S.flash>0?'#ffd23f':'#e8f5e9';ctx.font='800 64px "Baloo 2",sans-serif';ctx.textAlign='center';ctx.fillText(S.sc[0],VW/2-90,80);ctx.fillText(S.sc[1],VW/2+90,80);
  const pad=(x,y,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y-PH/2,PW,PH,6);ctx.fill();};
  pad(24,S.l,'#ff7a59');pad(VW-24-PW,S.r,'#4fc3f7');
  S.trail.forEach(([x,y],i)=>{ctx.fillStyle=`rgba(255,210,63,${i/22})`;ctx.beginPath();ctx.arc(x,y,BR*i/10,0,7);ctx.fill();});
  if(S.ball){ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(S.ball.x,S.ball.y,BR,0,7);ctx.fill();}
  ctx.font='600 15px Nunito,sans-serif';ctx.fillStyle='#a5d6a7';ctx.textAlign='left';ctx.fillText(S.mode==='duo'?'Gauche : Z/W et S':'Ordinateur',20,VH-18);ctx.textAlign='right';ctx.fillText(S.mode==='duo'?'Droite : ↑ et ↓':'Vous : ↑ ↓, souris ou doigt',VW-20,VH-18);
}
function loop(t){if(!running){raf=0;draw();return;}const dt=Math.min(.05,(t-(last||t))/1000);last=t;if(!paused)update(dt);draw();raf=requestAnimationFrame(loop);}
function start(){reset();running=true;paused=false;last=0;$('r-over').hidden=true;$('r-pause').textContent='Pause';cv.focus();if(!raf)raf=requestAnimationFrame(loop);}
function togglePause(){if(!running)return;paused=!paused;$('r-pause').textContent=paused?'Reprendre':'Pause';if(paused){$('r-ot').textContent='Pause';$('r-op').textContent='La partie attend.';$('r-go').textContent='Reprendre';$('r-over').hidden=false;}else $('r-over').hidden=true;}
$('r-go').addEventListener('click',()=>{if(paused)togglePause();else start();});
$('r-pause').addEventListener('click',togglePause);
$('r-mode').addEventListener('change',()=>{reset();running=false;$('r-ot').textContent='Rebond';$('r-op').textContent='Renvoyez la balle, le premier à 11 points gagne.';$('r-go').textContent='Jouer';$('r-over').hidden=false;draw();});
document.addEventListener('keydown',e=>{if(location.hash!=='#pong'||(e.target.closest&&e.target.closest('select,input')))return;if(e.key==='p'||e.key==='P'||e.key==='Escape'){togglePause();e.preventDefault();return;}if(['ArrowUp','ArrowDown'].includes(e.code)||['KeyW','KeyZ','KeyS'].includes(e.code)){keys[e.code]=true;if(running)e.preventDefault();}});
document.addEventListener('keyup',e=>{keys[e.code]=false;});
const pointer=e=>{if(!running||paused)return;const r=cv.getBoundingClientRect();const y=(e.clientY-r.top)/r.height*VH;S.r=y;};
cv.addEventListener('pointermove',pointer);cv.addEventListener('pointerdown',pointer);
window.addEventListener('view',e=>{if(e.detail==='pong')size();else if(running&&!paused)togglePause();});
window.addEventListener('resize',size);
reset();S.ball={x:VW*.62,y:VH*.36,vx:0,vy:0};S.sc=[4,6];S.trail=[[VW*.56,VH*.45],[VW*.58,VH*.42],[VW*.6,VH*.39]];size();
}
