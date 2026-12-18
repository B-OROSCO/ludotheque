{
/* Pixelons : jeu de tir original du genre « shoot them up » à formation (fiche #invaders).
   Une formation d'envahisseurs descend en zigzag ; un canon, abrité derrière quatre abris qui s'effritent, la repousse.
   Tous les personnages (trois envahisseurs à deux images, la soucoupe, le canon) se dessinent dans l'Atelier pixel :
   les dessins sont gardés dans le navigateur (localStorage) et se partagent par un lien #invaders/d=CODE. */
const root=document.getElementById('px-app');
const st=document.createElement('style');
st.textContent=`
#px-app [hidden]{display:none!important}
#px-app{--px-bg:#07091a;--px-ink:#e9ecff;--px-acc:#7cf29c}
#px-app .px-tabs{display:flex;gap:6px;justify-content:center;margin-bottom:10px}
#px-app .px-tabs button{font:800 15px/1 "Baloo 2",sans-serif;padding:9px 16px;border-radius:999px;border:2px solid #2b3366;background:#11163a;color:#c9cff7;cursor:pointer}
#px-app .px-tabs button[aria-pressed="true"]{background:var(--px-acc);border-color:var(--px-acc);color:#07140c}
#px-app .px-screen{position:relative;border-radius:14px;padding:6px;background:var(--px-bg);box-shadow:0 0 0 4px #2b3366,0 18px 30px -14px #000;max-width:100%}
#px-app canvas{display:block}
#px-app #px-cv{outline:none;touch-action:none;cursor:crosshair}
#px-app .t-over{background:#07091ae0}
#px-app .t-over h3{color:var(--px-acc)}
#px-app .t-over p{color:var(--px-ink);margin:8px 0 14px;max-width:34ch}
#px-app .t-over .btn{background:var(--px-acc);color:#07140c}
#px-app .px-hud{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px}
#px-app .px-hud span{font:800 16px/1 "Baloo 2",sans-serif;background:#11163a;color:var(--px-acc);border-radius:10px;padding:7px 12px}
#px-app .ctl select{background:#11163a;color:#fff;border-color:#2b3366}
#px-app .px-at{color:var(--px-ink)}
#px-app .px-spr{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:12px}
#px-app .px-spr button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 10px;border-radius:12px;border:2px solid #2b3366;background:#11163a;color:#c9cff7;font:700 13px/1.1 "Nunito",sans-serif;cursor:pointer;min-width:84px}
#px-app .px-spr button[aria-pressed="true"]{border-color:var(--px-acc);color:#fff;box-shadow:0 0 0 2px var(--px-acc) inset}
#px-app .px-spr canvas{image-rendering:pixelated;width:48px;height:40px}
#px-app .px-ed{display:flex;gap:18px;flex-wrap:wrap;justify-content:center;align-items:flex-start}
#px-app .px-gridbox{background:#11163a;border-radius:14px;padding:10px;box-shadow:0 0 0 3px #2b3366}
#px-app #px-grid{touch-action:none;cursor:crosshair;border-radius:4px}
#px-app .px-side{display:flex;flex-direction:column;gap:12px;max-width:300px;min-width:230px;flex:1}
#px-app .px-sym{display:inline-flex;gap:6px;align-items:center;font-size:14px;color:#e9ecff;cursor:pointer}
#px-app .px-side h4{margin:0 0 6px;font:800 14px/1 "Baloo 2",sans-serif;color:#9fa8e8;text-transform:uppercase;letter-spacing:.06em}
#px-app .px-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
#px-app .px-row button{font:700 13px/1 "Nunito",sans-serif;padding:8px 10px;border-radius:9px;border:2px solid #2b3366;background:#11163a;color:#e9ecff;cursor:pointer}
#px-app .px-row button[aria-pressed="true"]{background:#e9ecff;color:#07091a;border-color:#e9ecff}
#px-app .px-row button:disabled{opacity:.4;cursor:default}
#px-app .px-pal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
#px-app .px-pal button{aspect-ratio:1;border-radius:8px;border:2px solid #2b3366;cursor:pointer;padding:0}
#px-app .px-pal button[aria-pressed="true"]{outline:3px solid #fff;outline-offset:1px}
#px-app .px-pal .px-vide{background:repeating-conic-gradient(#2a2f55 0 25%,#1a1e40 0 50%) 0 0/10px 10px}
#px-app .px-prev{background:var(--px-bg);border-radius:10px;box-shadow:0 0 0 3px #2b3366;image-rendering:pixelated;width:100%;max-width:330px}
#px-app .px-msg{font-size:14px;color:#c9cff7;min-height:1.2em}
#px-app .px-lien{width:100%;font:13px monospace;background:#11163a;color:#e9ecff;border:2px solid #2b3366;border-radius:8px;padding:6px}
#px-app .px-recu{background:#1b3a2a;border:2px solid var(--px-acc);color:#e9ffe9;border-radius:12px;padding:10px 14px;margin:0 auto 12px;max-width:640px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center}
#px-app .px-recu button{font:800 14px/1 "Nunito",sans-serif;padding:8px 12px;border-radius:9px;border:0;cursor:pointer}
`;
document.head.append(st);

/* ---------- palette et dessins d'origine ---------- */
const PAL=[null,'#ffffff','#1b1b2f','#ff5a5f','#ff9f43','#ffd166','#3ddc97','#2ec4b6','#4ea8ff','#5b6cff','#b78cff','#ff7ab6','#8d6e63','#9aa0a6'];
const NOMS_COUL=['transparent','blanc','nuit','rouge','orange','jaune','vert','turquoise','bleu','indigo','violet','rose','brun','gris'];
const LET={'.':0,w:1,k:2,c:3,r:4,y:5,b:6,g:7,u:8,i:9,v:10,a:11,m:12,s:13};
const dessin=rows=>rows.join('').split('').map(ch=>LET[ch]||0);
const ORIG=[
  {nom:'Méduse',pts:30,w:12,h:10,f:[dessin([
    '....aaaa....','..aaaaaaaa..','.aaawwwwaaa.','.aawwkkwwaa.','.aaawwwwaaa.','..aaaaaaaa..','..a.a..a.a..','.a..a..a..a.','.a...aa...a.','..a......a..']),dessin([
    '....aaaa....','..aaaaaaaa..','.aaawwwwaaa.','.aawkkwwwaa.','.aaawwwwaaa.','..aaaaaaaa..','..a.a..a.a..','..a.a..a.a..','.a..a..a..a.','a...a..a...a'])]},
  {nom:'Scarabée',pts:20,w:12,h:10,f:[dessin([
    '.b........b.','..b......b..','...bbbbbb...','..bbybbybb..','.bbbbbbbbbb.','bb.bbbbbb.bb','b..bbbbbb..b','...b....b...','..b......b..','.b........b.']),dessin([
    'b..........b','.b........b.','...bbbbbb...','..bbybbybb..','.bbbbbbbbbb.','bb.bbbbbb.bb','...bbbbbb...','..b.b..b.b..','..b......b..','...b....b...'])]},
  {nom:'Robot',pts:10,w:12,h:10,f:[dessin([
    '.....y......','.....r......','...rrrrrr...','..rrrrrrrr..','..rwkrrwkr..','..rrrrrrrr..','...rr..rr...','..rrrrrrrr..','..r..rr..r..','.rr......rr.']),dessin([
    '......y.....','......r.....','...rrrrrr...','..rrrrrrrr..','..rkwrrkwr..','..rrrrrrrr..','...rrrrrr...','..rrrrrrrr..','..r..rr..r..','..rr....rr..'])]},
  {nom:'Soucoupe',pts:0,w:16,h:7,f:[dessin([
    '......uuuu......','....cccccccc....','..cccccccccccc..','.ccyccyccyccycc.','cccccccccccccccc','..ccc..cc..ccc..','...c........c...'])]},
  {nom:'Canon',pts:0,w:13,h:8,f:[dessin([
    '......w......','.....ggg.....','.....ggg.....','.ggggggggggg.','ggggggggggggg','gggwgggggwggg','ggggggggggggg','gg.........gg'])]}
];
const NB_ENV=3,SOUC=3,CANON=4;
let SP=ORIG.map(s=>({...s,f:s.f.map(a=>a.slice())}));

/* code de partage : un caractère par pixel (0-9, a-d), images séparées par -, personnages par . */
const encoder=()=>SP.map(s=>s.f.map(a=>a.map(v=>v.toString(14)).join('')).join('-')).join('.');
function decoder(code){
  const parts=String(code||'').split('.');if(parts.length!==ORIG.length)return null;
  const out=[];
  for(let i=0;i<ORIG.length;i++){
    const o=ORIG[i],fr=parts[i].split('-');if(fr.length!==o.f.length)return null;
    const f=[];
    for(const s of fr){if(s.length!==o.w*o.h||!/^[0-9a-d]+$/.test(s))return null;f.push(s.split('').map(ch=>parseInt(ch,14)));}
    out.push({...o,f});
  }
  return out;
}
const CLE='ludo-pixelons-dessins';
try{const d=decoder(localStorage.getItem(CLE));if(d)SP=d;}catch(e){}
const sauver=()=>{try{localStorage.setItem(CLE,encoder());}catch(e){}};

/* images prêtes à dessiner : une petite toile par image de personnage, et la zone réellement dessinée (pour toucher) */
let IMG=[],BOX=[];
function preparer(){
  IMG=SP.map(s=>s.f.map(a=>{
    const c=document.createElement('canvas');c.width=s.w;c.height=s.h;const g=c.getContext('2d');
    a.forEach((v,k)=>{if(v){g.fillStyle=PAL[v];g.fillRect(k%s.w,Math.floor(k/s.w),1,1);}});
    return c;
  }));
  BOX=SP.map(s=>{
    let x0=s.w,y0=s.h,x1=-1,y1=-1;
    for(const a of s.f)a.forEach((v,k)=>{if(!v)return;const x=k%s.w,y=Math.floor(k/s.w);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);});
    return x1<0?{x0:0,y0:0,x1:s.w-1,y1:s.h-1}:{x0,y0,x1,y1};
  });
}
preparer();

/* ---------- interface ---------- */
root.innerHTML=`<div class="px-tabs" role="group" aria-label="Pixelons"><button id="px-t1" aria-pressed="true">Partie</button><button id="px-t2" aria-pressed="false">Atelier pixel</button></div>
<div id="px-recu" class="px-recu" hidden><span>On vous a envoyé des envahisseurs dessinés.</span><button id="px-rok" style="background:var(--px-acc);color:#07140c">Les charger</button><button id="px-rno" style="background:#11163a;color:#fff">Garder les miens</button></div>
<div class="f-wrap" id="px-jeu">
  <div class="px-screen"><canvas id="px-cv" tabindex="0" aria-label="Terrain de Pixelons"></canvas>
    <div class="t-over" id="px-over"><div><h3 id="px-ot">Pixelons</h3><p id="px-op">Repoussez la formation qui descend. Vos envahisseurs, vous pouvez les dessiner vous-même dans l’Atelier pixel.</p><button class="btn" id="px-go">Jouer</button></div></div></div>
  <div class="px-hud"><span id="px-score">0</span><span id="px-vague">Vague 1</span><span id="px-best"></span></div>
  <div class="ctl" style="justify-content:center;margin-top:10px">
    <select id="px-niv" aria-label="Difficulté"><option value="0">Tranquille</option><option value="1" selected>Normal</option><option value="2">Infernal</option></select>
    <button class="btn alt" id="px-pause" style="color:#fff">Pause</button>
    <label class="chk" style="color:#fff"><input type="checkbox" id="px-snd" checked> Sons</label>
  </div>
</div>
<div class="px-at" id="px-at" hidden>
  <div class="px-spr" id="px-spr"></div>
  <div class="px-ed">
    <div class="px-gridbox"><canvas id="px-grid" aria-label="Grille de dessin"></canvas></div>
    <div class="px-side">
      <div><h4>Image</h4><div class="px-row" id="px-fr"></div></div>
      <div><h4>Couleur</h4><div class="px-pal" id="px-pal"></div></div>
      <div><h4>Outil</h4><div class="px-row" id="px-tools">
        <button data-o="crayon" aria-pressed="true">Crayon</button><button data-o="gomme">Gomme</button><button data-o="seau">Seau</button><button data-o="pipette">Pipette</button>
        <label class="px-sym"><input type="checkbox" id="px-sym"> Symétrie</label></div></div>
      <div><h4>Retouches</h4><div class="px-row">
        <button id="px-undo" disabled>Annuler</button><button id="px-copy">Copier sur l’autre image</button>
        <button data-d="-1,0" aria-label="Décaler à gauche">←</button><button data-d="1,0" aria-label="Décaler à droite">→</button><button data-d="0,-1" aria-label="Décaler en haut">↑</button><button data-d="0,1" aria-label="Décaler en bas">↓</button>
        <button id="px-flip">Miroir</button><button id="px-clear">Tout effacer</button><button id="px-reset">Dessin d’origine</button></div></div>
    </div>
    <div class="px-side">
      <div><h4>Aperçu</h4><canvas class="px-prev" id="px-prev" width="220" height="120"></canvas></div>
      <div><h4>Partager</h4><div class="px-row"><button id="px-share">Copier le lien de mes envahisseurs</button><button id="px-all">Tout remettre d’origine</button></div>
        <input class="px-lien" id="px-lien" readonly hidden aria-label="Lien de partage"><div class="px-msg" id="px-msg"></div></div>
    </div>
  </div>
</div>`;
const $=id=>document.getElementById(id);
const cv=$('px-cv'),ctx=cv.getContext('2d');
const VW=600,VH=660,P=3,CW=44,RH=40,COLS=11,ROWS=5,PY=VH-74,SOL=VH-40,ABRI_Y=VH-160,CELL=3;
const TYPE_RANG=[0,1,1,2,2];
const NIV=[{v:.8,b:.7,nb:2},{v:1,b:1,nb:3},{v:1.3,b:1.45,nb:4}];
let S=null,running=false,paused=false,raf=0,last=0,scale=1,AC=null,keys={};

function son(f,d,type,vol,f2){if(!$('px-snd').checked)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type||'square';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2||f*.5,t+d);g.gain.setValueAtTime(vol||.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d);}catch(e){}}
function size(){
  const v=$('v-invaders');if(v.hidden||$('px-jeu').hidden)return;
  const big=v.classList.contains('jeu');
  const boxW=Math.min((root.clientWidth||VW)-12,big?(window.largeurJeu?largeurJeu(cv,9999):9999):620);
  const h=big?(window.hauteurJeu?hauteurJeu(cv,innerHeight-160):innerHeight-160):Math.max(380,innerHeight*.78);
  scale=Math.max(.4,Math.min(boxW/VW,h/VH));
  const d=window.devicePixelRatio||1;
  cv.width=Math.round(VW*scale*d);cv.height=Math.round(VH*scale*d);cv.style.width=VW*scale+'px';cv.style.height=VH*scale+'px';
  ctx.setTransform(scale*d,0,0,scale*d,0,0);draw();
}

/* ---------- partie ---------- */
function abris(){
  /* quatre abris en arche, en cellules de 3 px */
  const out=[],w=22,h=16;
  for(let i=0;i<4;i++){
    const x0=Math.round(VW*(i+1)/5-w*CELL/2),cells=[];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const coin=(y<4&&(x+y<4||(w-1-x)+y<4));
      const porte=(y>=10&&x>=6&&x<w-6)||(y>=8&&x>=8&&x<w-8&&(y-8)>=Math.abs(x-10.5)-1.5);
      cells.push(!coin&&!porte);
    }
    out.push({x:x0,y:ABRI_Y,w,h,cells});
  }
  return out;
}
function nouvelleVague(){
  const n=NIV[S.niv];
  S.al=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)S.al.push({r,c,t:TYPE_RANG[r],vie:true});
  S.F={x:(VW-COLS*CW)/2,y:86+Math.min(5,S.vague-1)*16,dir:1,tic:0,img:0,note:0};
  S.ab=abris();S.bombes=[];S.tir=null;S.souc=null;S.soucT=14+Math.random()*10;
  S.bombT=1.2/n.b;S.annonce=1.6;
}
function nouvellePartie(){
  S={niv:+$('px-niv').value,score:0,vies:3,vague:1,bonus:false,x:VW/2,mort:0,parts:[],fin:false,flash:0};
  nouvelleVague();hud();
}
const vivants=()=>S.al.filter(a=>a.vie);
const ax=a=>S.F.x+a.c*CW+(CW-SP[a.t].w*P)/2;
const ay=a=>S.F.y+a.r*RH;
function boite(a){const b=BOX[a.t],x=ax(a),y=ay(a);return{x:x+b.x0*P,y:y+b.y0*P,X:x+(b.x1+1)*P,Y:y+(b.y1+1)*P};}
function boiteCanon(){const s=SP[CANON],b=BOX[CANON],x=S.x-s.w*P/2,y=PY;return{x:x+b.x0*P,y:y+b.y0*P,X:x+(b.x1+1)*P,Y:y+(b.y1+1)*P};}
const touche=(b,x,y,w,h)=>x<b.X&&x+w>b.x&&y<b.Y&&y+h>b.y;
function eclater(i,f,x,y,p){
  const s=SP[i],a=s.f[f];
  a.forEach((v,k)=>{if(!v||Math.random()<.35)return;const px=x+(k%s.w)*P,py=y+Math.floor(k/s.w)*P,an=Math.atan2(py-(y+s.h*P/2),px-(x+s.w*P/2))+(Math.random()-.5)*.8,sp=(p||1)*(60+Math.random()*140);
    S.parts.push({x:px,y:py,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,t:.5+Math.random()*.4,c:PAL[v]});});
}
function texte(x,y,s,c){S.parts.push({x,y,vx:0,vy:-30,t:1,txt:s,c:c||'#fff'});}
function abriTouche(x,y,w,h,rayon){
  for(const ab of S.ab){
    if(x+w<ab.x||x>ab.x+ab.w*CELL||y+h<ab.y||y>ab.y+ab.h*CELL)continue;
    const c0=Math.max(0,Math.floor((x-ab.x)/CELL)),c1=Math.min(ab.w-1,Math.floor((x+w-ab.x)/CELL));
    const r0=Math.max(0,Math.floor((y-ab.y)/CELL)),r1=Math.min(ab.h-1,Math.floor((y+h-ab.y)/CELL));
    for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(ab.cells[r*ab.w+c]){
      if(rayon){for(let dy=-rayon;dy<=rayon;dy++)for(let dx=-rayon;dx<=rayon;dx++){const rr=r+dy,cc=c+dx;if(rr>=0&&rr<ab.h&&cc>=0&&cc<ab.w&&dx*dx+dy*dy<=rayon*rayon+1&&Math.random()<.8)ab.cells[rr*ab.w+cc]=false;}}
      else ab.cells[r*ab.w+c]=false;
      return true;
    }
  }
  return false;
}
function abriEfface(b){
  /* un envahisseur qui descend sur un abri le ronge entièrement là où il passe */
  for(const ab of S.ab)for(let k=0;k<ab.cells.length;k++)if(ab.cells[k]){const x=ab.x+(k%ab.w)*CELL,y=ab.y+Math.floor(k/ab.w)*CELL;if(x+CELL>b.x&&x<b.X&&y+CELL>b.y&&y<b.Y)ab.cells[k]=false;}
}
function points(n){
  S.score+=n;
  if(!S.bonus&&S.score>=1500){S.bonus=true;S.vies++;son(880,.3,'triangle',.06,1760);texte(VW/2,PY-30,'Vie en plus !','#7cf29c');}
  hud();
}
function perdreVie(){
  eclater(CANON,0,S.x-SP[CANON].w*P/2,PY,1.4);son(160,.6,'sawtooth',.08,40);
  S.vies--;S.mort=1.6;S.tir=null;S.bombes=[];S.flash=.25;hud();
  if(S.vies<=0)setTimeout(()=>fin(),900);
}
function fin(){
  if(!running)return;
  running=false;S.fin=true;
  if(window.Profil)Profil.fin('invaders',null,{score:S.score,niv:['Tranquille','Normal','Infernal'][S.niv]});
  record();
  $('px-ot').textContent='Partie terminée';
  $('px-op').textContent=`${S.score} points, jusqu’à la vague ${S.vague}.`+(S.score>=best()&&S.score>0?' Nouveau record !':'');
  $('px-go').textContent='Rejouer';$('px-over').hidden=false;
}
const cleRec=()=>'ludo-pixelons-record-'+(S?S.niv:+$('px-niv').value);
function best(){try{return +localStorage.getItem(cleRec())||0;}catch(e){return 0;}}
function record(){if(S&&S.score>best())try{localStorage.setItem(cleRec(),S.score);}catch(e){}hud();}
function hud(){
  $('px-score').textContent=(S?S.score:0)+' pts';
  $('px-vague').textContent='Vague '+(S?S.vague:1);
  const b=best();$('px-best').textContent=b?'Record '+b:'';$('px-best').hidden=!b;
}
function tirer(){
  if(!running||paused||S.mort>0||S.tir||S.annonce>0)return;
  S.tir={x:S.x-1.5,y:PY-12};son(1200,.12,'square',.035,300);
}
function update(dt){
  const n=NIV[S.niv];
  S.flash=Math.max(0,S.flash-dt);
  for(const p of S.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;if(!p.txt)p.vy+=220*dt;p.t-=dt;}
  S.parts=S.parts.filter(p=>p.t>0);
  if(S.annonce>0){S.annonce-=dt;return;}
  if(S.mort>0){S.mort-=dt;if(S.mort<=0&&S.vies>0)S.x=VW/2;return;}
  /* canon */
  const g=keys.ArrowLeft||keys.KeyA||keys.KeyQ,d=keys.ArrowRight||keys.KeyD;
  const demi=SP[CANON].w*P/2;
  if(g)S.x-=270*dt;if(d)S.x+=270*dt;
  if(S.cible!=null&&!g&&!d){const e=S.cible-S.x;S.x+=Math.sign(e)*Math.min(Math.abs(e),330*dt);}
  S.x=Math.max(demi+6,Math.min(VW-demi-6,S.x));
  if(keys.Space||S.appui)tirer();
  /* tir du canon */
  if(S.tir){
    S.tir.y-=640*dt;const t=S.tir;
    if(t.y<30)S.tir=null;
    else if(abriTouche(t.x,t.y,3,12,1))S.tir=null;
    else{
      for(const a of S.al)if(a.vie&&touche(boite(a),t.x,t.y,3,12)){
        a.vie=false;S.tir=null;eclater(a.t,S.F.img,ax(a),ay(a));son(420,.18,'square',.05,90);points(SP[a.t].pts);break;
      }
      if(S.tir&&S.souc){const s=S.souc,b=BOX[SOUC],bx={x:s.x+b.x0*P,y:s.y+b.y0*P,X:s.x+(b.x1+1)*P,Y:s.y+(b.y1+1)*P};
        if(touche(bx,t.x,t.y,3,12)){const v=[50,100,150,300][Math.floor(Math.random()*4)];eclater(SOUC,0,s.x,s.y,1.3);texte(s.x+SP[SOUC].w*P/2,s.y+8,v+'',PAL[5]);S.souc=null;S.tir=null;son(240,.5,'sawtooth',.07,60);points(v);}}
      if(S.tir)for(const b of S.bombes)if(Math.abs(b.x-t.x)<6&&Math.abs(b.y-t.y)<14&&Math.random()<.5){b.mort=true;S.tir=null;texte(b.x,b.y,'✦','#fff');break;}
    }
  }
  /* formation : avance par à-coups, d'autant plus vite qu'il en reste peu */
  const viv=vivants();
  if(!viv.length){S.vague++;hud();son(660,.15,'triangle',.06,990);setTimeout(()=>son(990,.25,'triangle',.06,1320),150);nouvelleVague();return;}
  const F=S.F,frac=viv.length/(ROWS*COLS);
  const per=(.04+.62*Math.pow(frac,1.25))/n.v/Math.min(1.35,1+(S.vague-1)*.06);
  F.tic-=dt;
  if(F.tic<=0){
    F.tic+=per;if(F.tic<0)F.tic=0;
    let xmin=1e9,xmax=-1e9;for(const a of viv){const b=boite(a);xmin=Math.min(xmin,b.x);xmax=Math.max(xmax,b.X);}
    const pas=8;
    if((F.dir>0&&xmax+pas>VW-10)||(F.dir<0&&xmin-pas<10)){F.y+=14;F.dir*=-1;}else F.x+=pas*F.dir;
    F.img=SP[0].f.length>1?1-F.img:0;
    son([110,98,87,82][F.note=(F.note+1)%4],.09,'square',.045,[110,98,87,82][F.note]*.9);
    for(const a of viv){const b=boite(a);abriEfface(b);
      if(b.Y>=PY+4){S.vies=1;perdreVie();return;}}
  }
  /* bombes */
  S.bombT-=dt;
  if(S.bombT<=0&&S.bombes.length<n.nb+Math.floor((S.vague-1)/2)){
    S.bombT=(.5+Math.random()*1.1)/n.b/Math.min(1.6,1+(S.vague-1)*.1);
    const cols={};for(const a of viv)if(!cols[a.c]||a.r>cols[a.c].r)cols[a.c]=a;
    const bas=Object.values(cols);let a;
    if(Math.random()<.4){a=bas.reduce((m,x)=>Math.abs(ax(x)+18-S.x)<Math.abs(ax(m)+18-S.x)?x:m);}else a=bas[Math.floor(Math.random()*bas.length)];
    const b=boite(a);S.bombes.push({x:(b.x+b.X)/2-2,y:b.Y,v:(170+Math.random()*80)*Math.sqrt(n.b),k:Math.random()<.5?0:1,ph:0});
  }
  const cb=boiteCanon();
  for(const b of S.bombes){
    b.y+=b.v*dt;b.ph+=dt*14;
    if(b.y>SOL-10){b.mort=true;texte(b.x,SOL-12,'·','#ffd166');}
    else if(abriTouche(b.x,b.y,4,12,2))b.mort=true;
    else if(touche(cb,b.x,b.y,4,12)){b.mort=true;perdreVie();break;}
  }
  S.bombes=S.bombes.filter(b=>!b.mort);
  /* soucoupe */
  if(S.souc){S.souc.x+=S.souc.v*dt;if(S.souc.x<-80||S.souc.x>VW+20)S.souc=null;else if(Math.random()<dt*3)son(S.souc.s=(S.souc.s===520?620:520),.12,'sine',.025,S.souc.s);}
  else{S.soucT-=dt;if(S.soucT<=0&&viv.length>6){S.soucT=16+Math.random()*12;const g2=Math.random()<.5;S.souc={x:g2?-SP[SOUC].w*P:VW,y:44,v:g2?120:-120,s:520};}}
}
function grille(img,x,y,s){ctx.drawImage(img,Math.round(x),Math.round(y),img.width*s,img.height*s);}
function draw(){
  ctx.imageSmoothingEnabled=false;
  ctx.fillStyle='#07091a';ctx.fillRect(0,0,VW,VH);
  /* ciel étoilé fixe */
  ctx.fillStyle='#3a4180';for(let i=0;i<60;i++){const x=(i*97)%VW,y=(i*53+i*i*7)%(SOL-40);ctx.fillRect(x,y,i%5?1:2,i%5?1:2);}
  /* sol */
  ctx.fillStyle='#7cf29c';ctx.fillRect(0,SOL,VW,2);
  if(!S){
    /* écran d'accueil : la formation dessinée */
    for(let t=0;t<NB_ENV;t++){const s=SP[t];for(let k=0;k<5;k++)grille(IMG[t][0],VW/2-(5*CW)/2+k*CW+(CW-s.w*P)/2,120+t*48,P);}
    grille(IMG[SOUC][0],VW/2-SP[SOUC].w*P/2,60,P);grille(IMG[CANON][0],VW/2-SP[CANON].w*P/2,PY,P);
    return;
  }
  /* bandeau du haut */
  ctx.fillStyle='#e9ecff';ctx.font='800 18px "Baloo 2",sans-serif';ctx.textBaseline='top';
  ctx.textAlign='left';ctx.fillText('Score '+S.score,14,10);
  ctx.textAlign='right';ctx.fillText('Vague '+S.vague,VW-14,10);
  /* abris */
  ctx.fillStyle='#7cf29c';
  for(const ab of S.ab)for(let k=0;k<ab.cells.length;k++)if(ab.cells[k])ctx.fillRect(ab.x+(k%ab.w)*CELL,ab.y+Math.floor(k/ab.w)*CELL,CELL,CELL);
  /* formation */
  for(const a of S.al)if(a.vie){const f=Math.min(S.F.img,SP[a.t].f.length-1);grille(IMG[a.t][f],ax(a),ay(a),P);}
  if(S.souc)grille(IMG[SOUC][0],S.souc.x,S.souc.y,P);
  /* canon */
  if(S.mort<=0&&!S.fin)grille(IMG[CANON][0],S.x-SP[CANON].w*P/2,PY,P);
  if(S.tir){ctx.fillStyle='#fff';ctx.fillRect(S.tir.x,S.tir.y,3,12);}
  /* bombes en zigzag ou en flèche */
  ctx.fillStyle='#ffd166';
  for(const b of S.bombes){
    if(b.k){const o=Math.round(Math.sin(b.ph))*2;for(let i=0;i<4;i++)ctx.fillRect(b.x+(i%2?o:-o),b.y+i*3,3,3);}
    else{ctx.fillRect(b.x+1,b.y,2,12);ctx.fillRect(b.x-1,b.y+(Math.floor(b.ph)%2?2:7),6,2);}
  }
  /* éclats */
  for(const p of S.parts){
    ctx.globalAlpha=Math.min(1,p.t*2);
    if(p.txt){ctx.fillStyle=p.c;ctx.font='800 18px "Baloo 2",sans-serif';ctx.textAlign='center';ctx.fillText(p.txt,p.x,p.y);}
    else{ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,P,P);}
  }
  ctx.globalAlpha=1;
  /* vies */
  const ic=IMG[CANON][0];for(let i=0;i<S.vies-1&&i<6;i++)grille(ic,14+i*(ic.width*2+8),SOL+10,2);
  if(S.flash>0){ctx.fillStyle=`rgba(255,90,95,${S.flash})`;ctx.fillRect(0,0,VW,VH);}
  if(S.annonce>0&&!S.fin&&!paused){ctx.fillStyle='#7cf29c';ctx.font='800 40px "Baloo 2",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Vague '+S.vague,VW/2,VH/2+20);}
  if(paused){ctx.fillStyle='#07091acc';ctx.fillRect(0,0,VW,VH);ctx.fillStyle='#fff';ctx.font='800 40px "Baloo 2",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Pause',VW/2,VH/2);}
}
function loop(t){
  raf=requestAnimationFrame(loop);
  if($('v-invaders').hidden||$('px-jeu').hidden){last=0;return;}
  const dt=Math.min(.05,(t-(last||t))/1000);last=t;
  if(running&&!paused)update(dt);
  else if(S&&S.parts.length){for(const p of S.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt;}S.parts=S.parts.filter(p=>p.t>0);}
  draw();
}
function start(){
  nouvellePartie();running=true;paused=false;$('px-over').hidden=true;$('px-pause').textContent='Pause';
  cv.focus({preventScroll:true});last=0;if(!raf)raf=requestAnimationFrame(loop);
}
function togglePause(){if(!running)return;paused=!paused;$('px-pause').textContent=paused?'Reprendre':'Pause';}
$('px-go').addEventListener('click',start);
$('px-pause').addEventListener('click',togglePause);
$('px-niv').addEventListener('change',()=>{running=false;paused=false;S=null;$('px-ot').textContent='Pixelons';$('px-go').textContent='Jouer';$('px-over').hidden=false;hud();draw();});

/* au doigt ou à la souris : le canon suit le pointeur, et tire tant qu'on appuie */
const pos=e=>{const r=cv.getBoundingClientRect();return(e.clientX-r.left)/r.width*VW;};
cv.addEventListener('pointerdown',e=>{if(running&&paused){togglePause();e.preventDefault();return;}if(!running)return;S.cible=pos(e);S.appui=true;try{cv.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();});
cv.addEventListener('pointermove',e=>{if(running&&S&&S.appui)S.cible=pos(e);});
const lacher=()=>{if(S){S.appui=false;S.cible=null;}};
cv.addEventListener('pointerup',lacher);cv.addEventListener('pointercancel',lacher);
document.addEventListener('keydown',e=>{
  if(location.hash.split('/')[0]!=='#invaders'||$('px-jeu').hidden||(e.target.closest&&e.target.closest('select,input,textarea')))return;
  if(e.key==='p'||e.key==='P'||e.key==='Escape'){togglePause();e.preventDefault();return;}
  if(['ArrowLeft','ArrowRight','KeyA','KeyQ','KeyD','Space','ArrowUp'].includes(e.code)){keys[e.code==='ArrowUp'?'Space':e.code]=true;if(running)e.preventDefault();}
});
document.addEventListener('keyup',e=>{keys[e.code==='ArrowUp'?'Space':e.code]=false;});

/* ---------- Atelier pixel ---------- */
let cur=0,img=0,coul=11,outil='crayon',hist=[],trace=null;
const gcv=$('px-grid'),gx=gcv.getContext('2d');
const spr=()=>SP[cur];
function onglets(atelier){
  $('px-t1').setAttribute('aria-pressed',!atelier);$('px-t2').setAttribute('aria-pressed',atelier);
  $('px-jeu').hidden=atelier;$('px-at').hidden=!atelier;
  if(atelier){if(running&&!paused)togglePause();majAtelier();}else{preparer();requestAnimationFrame(size);}
}
$('px-t1').addEventListener('click',()=>onglets(false));
$('px-t2').addEventListener('click',()=>onglets(true));
function vignettes(){
  const box=$('px-spr');box.innerHTML='';
  SP.forEach((s,i)=>{
    const b=document.createElement('button');b.setAttribute('aria-pressed',i===cur);
    const c=document.createElement('canvas');c.width=s.w;c.height=s.h;c.getContext('2d').drawImage(IMG[i][0],0,0);
    const lab=document.createElement('span');lab.textContent=i<NB_ENV?`${s.nom} · ${s.pts} pts`:s.nom;
    b.append(c,lab);b.addEventListener('click',()=>{cur=i;img=0;hist=[];majAtelier();});box.append(b);
  });
}
function cote(){
  const s=spr(),big=$('v-invaders').classList.contains('jeu');
  const h=big?Math.max(200,innerHeight-230):480;
  return Math.max(12,Math.min(32,Math.floor(Math.min(root.clientWidth-60,420)/s.w),Math.floor(h/s.h)));
}
function dessinerGrille(){
  const s=spr(),k=cote(),d=window.devicePixelRatio||1;
  gcv.width=s.w*k*d;gcv.height=s.h*k*d;gcv.style.width=s.w*k+'px';gcv.style.height=s.h*k+'px';
  gx.setTransform(d,0,0,d,0,0);
  const a=s.f[img];
  for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){
    const v=a[y*s.w+x];
    if(v){gx.fillStyle=PAL[v];gx.fillRect(x*k,y*k,k,k);}
    else{gx.fillStyle=(x+y)%2?'#1a1e40':'#232852';gx.fillRect(x*k,y*k,k,k);
      /* image fantôme : l'autre image en transparence, pour animer facilement */
      if(s.f.length>1){const o=s.f[1-img][y*s.w+x];if(o){gx.globalAlpha=.22;gx.fillStyle=PAL[o];gx.fillRect(x*k+k*.25,y*k+k*.25,k*.5,k*.5);gx.globalAlpha=1;}}}
  }
  gx.strokeStyle='#00000055';gx.lineWidth=1;gx.beginPath();
  for(let x=0;x<=s.w;x++){gx.moveTo(x*k+.5,0);gx.lineTo(x*k+.5,s.h*k);}
  for(let y=0;y<=s.h;y++){gx.moveTo(0,y*k+.5);gx.lineTo(s.w*k,y*k+.5);}
  gx.stroke();
  if($('px-sym').checked){gx.strokeStyle='#7cf29c';gx.setLineDash([4,4]);gx.beginPath();gx.moveTo(s.w*k/2,0);gx.lineTo(s.w*k/2,s.h*k);gx.stroke();gx.setLineDash([]);}
}
function majAtelier(){
  preparer();vignettes();
  const s=spr(),fr=$('px-fr');fr.innerHTML='';
  s.f.forEach((_,i)=>{const b=document.createElement('button');b.textContent=s.f.length>1?`Image ${i+1}`:'Image unique';b.setAttribute('aria-pressed',i===img);b.addEventListener('click',()=>{img=i;majAtelier();});fr.append(b);});
  $('px-copy').disabled=s.f.length<2;$('px-undo').disabled=!hist.length;
  for(const b of $('px-pal').children)b.setAttribute('aria-pressed',+b.dataset.c===coul);
  for(const b of $('px-tools').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.o===outil);
  dessinerGrille();
}
PAL.forEach((c,i)=>{const b=document.createElement('button');b.dataset.c=i;b.title=b.ariaLabel=NOMS_COUL[i];if(c)b.style.background=c;else b.className='px-vide';
  b.addEventListener('click',()=>{coul=i;if(outil==='gomme'||outil==='pipette')outil='crayon';majAtelier();});$('px-pal').append(b);});
for(const b of $('px-tools').querySelectorAll('button'))b.addEventListener('click',()=>{outil=b.dataset.o;majAtelier();});
$('px-sym').addEventListener('change',dessinerGrille);
const memo=()=>{hist.push(spr().f.map(a=>a.slice()));if(hist.length>60)hist.shift();$('px-undo').disabled=false;};
const fini=()=>{sauver();preparer();vignettes();};
function poser(x,y,v){
  const s=spr(),a=s.f[img];if(x<0||y<0||x>=s.w||y>=s.h)return;
  a[y*s.w+x]=v;if($('px-sym').checked)a[y*s.w+(s.w-1-x)]=v;
}
function remplir(x,y,v){
  const s=spr(),a=s.f[img],ori=a[y*s.w+x];if(ori===v)return;
  const pile=[[x,y]];
  while(pile.length){const[px,py]=pile.pop();if(px<0||py<0||px>=s.w||py>=s.h||a[py*s.w+px]!==ori)continue;a[py*s.w+px]=v;pile.push([px+1,py],[px-1,py],[px,py+1],[px,py-1]);}
}
const cellule=e=>{const r=gcv.getBoundingClientRect(),s=spr();return[Math.floor((e.clientX-r.left)/r.width*s.w),Math.floor((e.clientY-r.top)/r.height*s.h)];};
gcv.addEventListener('contextmenu',e=>e.preventDefault());
gcv.addEventListener('pointerdown',e=>{
  e.preventDefault();const[x,y]=cellule(e),s=spr();if(x<0||y<0||x>=s.w||y>=s.h)return;
  if(outil==='pipette'){coul=s.f[img][y*s.w+x];outil='crayon';majAtelier();return;}
  memo();
  if(outil==='seau'){remplir(x,y,e.button===2?0:coul);dessinerGrille();fini();return;}
  const v=(outil==='gomme'||e.button===2)?0:coul;
  trace={v,x,y};poser(x,y,v);dessinerGrille();try{gcv.setPointerCapture(e.pointerId);}catch(_){}
});
gcv.addEventListener('pointermove',e=>{
  if(!trace)return;const[x,y]=cellule(e);
  /* trait continu entre deux positions, même si le pointeur va vite */
  const n=Math.max(Math.abs(x-trace.x),Math.abs(y-trace.y));
  for(let i=1;i<=n;i++)poser(Math.round(trace.x+(x-trace.x)*i/n),Math.round(trace.y+(y-trace.y)*i/n),trace.v);
  if(n){trace.x=x;trace.y=y;dessinerGrille();}
});
const finTrace=()=>{if(trace){trace=null;fini();}};
gcv.addEventListener('pointerup',finTrace);gcv.addEventListener('pointercancel',finTrace);
$('px-undo').addEventListener('click',()=>{if(!hist.length)return;spr().f=hist.pop();sauver();majAtelier();});
$('px-copy').addEventListener('click',()=>{const s=spr();if(s.f.length<2)return;memo();s.f[1-img]=s.f[img].slice();fini();msg(`Image ${img+1} copiée sur l’image ${2-img}.`);majAtelier();});
for(const b of document.querySelectorAll('#px-app [data-d]'))b.addEventListener('click',()=>{
  const[dx,dy]=b.dataset.d.split(',').map(Number),s=spr(),a=s.f[img],n=a.map(()=>0);memo();
  for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<s.w&&Y<s.h)n[Y*s.w+X]=a[y*s.w+x];}
  s.f[img]=n;fini();majAtelier();
});
$('px-flip').addEventListener('click',()=>{const s=spr(),a=s.f[img];memo();s.f[img]=a.map((_,k)=>a[Math.floor(k/s.w)*s.w+(s.w-1-k%s.w)]);fini();majAtelier();});
$('px-clear').addEventListener('click',()=>{memo();spr().f[img].fill(0);fini();majAtelier();});
$('px-reset').addEventListener('click',()=>{memo();spr().f=ORIG[cur].f.map(a=>a.slice());fini();majAtelier();msg(`${spr().nom} : dessin d’origine remis.`);});
$('px-all').addEventListener('click',()=>{
  const b=$('px-all');if(b.dataset.sur!=='1'){b.dataset.sur='1';b.textContent='Sûr ? Cliquer encore';setTimeout(()=>{b.dataset.sur='';b.textContent='Tout remettre d’origine';},3000);return;}
  b.dataset.sur='';b.textContent='Tout remettre d’origine';hist=[];
  SP=ORIG.map(s=>({...s,f:s.f.map(a=>a.slice())}));sauver();majAtelier();msg('Tous les dessins d’origine sont revenus.');
});
let msgT=0;function msg(t){$('px-msg').textContent=t;clearTimeout(msgT);msgT=setTimeout(()=>$('px-msg').textContent='',5000);}
$('px-share').addEventListener('click',async()=>{
  const url=location.href.split('#')[0]+'#invaders/d='+encoder(),l=$('px-lien');
  l.value=url;l.hidden=false;l.select();
  try{await navigator.clipboard.writeText(url);msg('Lien copié : envoyez-le, la personne verra vos envahisseurs dans son Atelier.');}
  catch(e){msg('Copiez le lien ci-dessus pour l’envoyer.');}
});
/* aperçu animé : le personnage choisi en grand, et la petite formation */
const pcv=$('px-prev'),pg=pcv.getContext('2d');let pImg=0,pT=0;
function apercu(t){
  if(!$('px-at').hidden&&!$('v-invaders').hidden){
    if(t-pT>450){pT=t;pImg=1-pImg;
      pg.imageSmoothingEnabled=false;pg.fillStyle='#07091a';pg.fillRect(0,0,220,120);
      const s=spr(),f=Math.min(pImg,s.f.length-1),k=Math.floor(Math.min(90/s.w,90/s.h));
      pg.drawImage(IMG[cur][f],15+(90-s.w*k)/2,15+(90-s.h*k)/2,s.w*k,s.h*k);
      for(let t2=0;t2<NB_ENV;t2++)for(let c=0;c<3;c++){const q=SP[t2],fq=Math.min(pImg,q.f.length-1);pg.drawImage(IMG[t2][fq],120+c*32+(pImg?3:0),12+t2*28,q.w*2,q.h*2);}
      pg.fillStyle='#7cf29c';pg.fillRect(110,108,110,2);
    }
  }
  requestAnimationFrame(apercu);
}
requestAnimationFrame(apercu);
addEventListener('resize',()=>{if(!$('px-at').hidden)dessinerGrille();});

/* dessins reçus par lien */
let recus=null;
function lireLien(){
  const m=location.hash.match(/^#invaders\/d=([0-9a-d.\-]+)/);if(!m)return;
  const d=decoder(m[1]);if(!d)return;
  if(encoder()===m[1])return;
  recus=d;$('px-recu').hidden=false;
}
$('px-rok').addEventListener('click',()=>{if(recus){SP=recus;recus=null;sauver();preparer();hist=[];}$('px-recu').hidden=true;history.replaceState(null,'','#invaders');onglets(true);msg('Envahisseurs reçus chargés. Bonne partie !');});
$('px-rno').addEventListener('click',()=>{recus=null;$('px-recu').hidden=true;history.replaceState(null,'','#invaders');});

window.addEventListener('resize',()=>{if(!$('v-invaders').hidden)size();});
let started=false;
const ouvrir=()=>{lireLien();requestAnimationFrame(size);if(!started){started=true;hud();if(!raf)raf=requestAnimationFrame(loop);}};
window.addEventListener('view',e=>{if(e.detail==='invaders')ouvrir();else if(running&&!paused)togglePause();});
if(location.hash.slice(1).split('/')[0]==='invaders')ouvrir();
new MutationObserver(()=>{if(!$('v-invaders').hidden)size();}).observe($('v-invaders'),{attributes:true,attributeFilter:['class']});
window.__pixelons={get S(){return S;},start,encoder,decoder,get SP(){return SP;}};
}
