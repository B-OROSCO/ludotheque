{
/* Démineur : une grille, des mines cachées, des chiffres qui disent combien de mines touchent chaque case.
   Grille g[i] (i = y*W + x) : {m:mine, n:voisines minées, o:ouverte, f:drapeau}. Le premier coup ne tombe jamais
   sur une mine (il ouvre une zone). Option « sans hasard » : la grille se résout sans jamais deviner. */
const root=document.getElementById('dm-app');
const st=document.createElement('style');
st.textContent=`
#dm-app .dm-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px}
#dm-app .dm-cpt{display:flex;gap:8px}
#dm-app .dm-cpt span{font:800 20px/1 "Baloo 2",sans-serif;background:#1f2a2e;color:#ffd166;border-radius:10px;padding:7px 12px;min-width:74px;text-align:center}
#dm-app .dm-flag[aria-pressed=true]{background:#e85d4a;color:#fff}
#dm-app .dm-best{font-size:14px;color:var(--mut);margin:8px 0 0}
#dm-app .pz-board svg{cursor:default;-webkit-touch-callout:none}
`;
document.head.append(st);
root.innerHTML=`<div class="pz-wrap" id="dm-wrap">
  <div class="pz-board"><svg id="dm-svg" role="img" aria-label="Grille du démineur"></svg></div>
  <div class="pz-side">
    <div class="q-status" id="dm-status" aria-live="polite"></div>
    <div class="dm-top"><div class="dm-cpt"><span id="dm-mines" title="Mines restantes (mines moins drapeaux)">0</span><span id="dm-time" title="Temps">0:00</span></div>
      <button class="btn alt dm-flag" id="dm-flag" aria-pressed="false" title="Basculer entre creuser et poser un drapeau">⚑ Drapeau</button></div>
    <div class="ctl"><button class="btn" id="dm-new">Nouvelle<span class="pz-l"> partie</span></button></div>
    <div class="ctl pz-opts">
      <select id="dm-lvl" aria-label="Niveau"><option value="0">Débutant : 9 × 9, 10 mines</option><option value="1" selected>Intermédiaire : 16 × 16, 40 mines</option><option value="2">Expert : 30 × 16, 99 mines</option></select>
      <label class="chk"><input type="checkbox" id="dm-sur" checked> Sans hasard (jamais besoin de deviner)</label>
    </div>
    <p class="dm-best" id="dm-best"></p>
    <p class="q-legend">Touchez une case pour la creuser. Un chiffre dit combien de mines touchent cette case, en comptant les diagonales. Posez un drapeau par un clic droit, un appui long ou le bouton Drapeau. Touchez un chiffre déjà entouré de tous ses drapeaux pour ouvrir d'un coup les cases voisines.</p>
  </div>
</div>`;
const $=id=>document.getElementById(id);
const svg=$('dm-svg'),NS='http://www.w3.org/2000/svg';
const LV=[[9,9,10],[16,16,40],[30,16,99]];
const NCOL=['','#2b6cb0','#2f855a','#c53030','#553c9a','#9c4221','#0f7c80','#1a202c','#718096'];
const CS=40;
let W,H,M,g,first,over,won,t0,tick,flagMode=false,lvl=1,timer=null;

const nb=i=>{const x=i%W,y=(i/W)|0,r=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const a=x+dx,b=y+dy;if(a>=0&&a<W&&b>=0&&b<H)r.push(b*W+a);}return r;};
function empty(){g=Array.from({length:W*H},()=>({m:false,n:0,o:false,f:false}));}
function poser(safe){
  const interdit=new Set([safe,...nb(safe)]);
  const libres=[];for(let i=0;i<W*H;i++)if(!interdit.has(i))libres.push(i);
  for(const c of g)c.m=false;
  for(let k=0;k<M;k++){const j=k+Math.floor(Math.random()*(libres.length-k));[libres[k],libres[j]]=[libres[j],libres[k]];g[libres[k]].m=true;}
  for(let i=0;i<W*H;i++)g[i].n=nb(i).filter(j=>g[j].m).length;
}
/* résolveur logique : règles simples + comparaison de deux chiffres voisins. Renvoie vrai si tout s'ouvre sans deviner. */
function resoluble(safe){
  const o=new Uint8Array(W*H),f=new Uint8Array(W*H);
  const ouvrir=i=>{const pile=[i];while(pile.length){const k=pile.pop();if(o[k])continue;o[k]=1;if(!g[k].n)for(const j of nb(k))if(!o[j]&&!f[j])pile.push(j);}};
  ouvrir(safe);
  let change=true;
  while(change){
    change=false;
    const front=[];
    for(let i=0;i<W*H;i++){
      if(!o[i]||!g[i].n)continue;
      const v=nb(i),inc=v.filter(j=>!o[j]&&!f[j]),fl=v.filter(j=>f[j]).length;
      if(!inc.length)continue;
      const reste=g[i].n-fl;
      if(reste===0){for(const j of inc)ouvrir(j);change=true;}
      else if(reste===inc.length){for(const j of inc)f[j]=1;change=true;}
      else front.push({inc,reste});
    }
    if(change)continue;
    /* deux contraintes dont l'une contient l'autre */
    for(let a=0;a<front.length&&!change;a++)for(let b=0;b<front.length&&!change;b++){
      if(a===b)continue;const A=front[a],B=front[b];
      if(A.inc.length>=B.inc.length||!A.inc.every(j=>B.inc.includes(j)))continue;
      const diff=B.inc.filter(j=>!A.inc.includes(j)),r=B.reste-A.reste;
      if(r===0){for(const j of diff)ouvrir(j);change=true;}
      else if(r===diff.length){for(const j of diff)f[j]=1;change=true;}
    }
    if(change)continue;
    /* nombre total de mines : s'il ne reste que des mines, ou plus aucune */
    let ferm=0,fl=0;for(let i=0;i<W*H;i++){if(f[i])fl++;else if(!o[i])ferm++;}
    if(ferm&&fl===M){for(let i=0;i<W*H;i++)if(!o[i]&&!f[i])ouvrir(i);change=true;}
  }
  for(let i=0;i<W*H;i++)if(!g[i].m&&!o[i])return false;
  return true;
}
function generer(safe){
  const fin=Date.now()+(lvl===2?1200:600);
  do{poser(safe);if(!$('dm-sur').checked||resoluble(safe))return true;}while(Date.now()<fin);
  return false;
}

/* ---------- dessin ---------- */
const el=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e;};
function mine(x,y,boum){
  const gr=el('g',{});
  if(boum)gr.append(el('rect',{x:x+2,y:y+2,width:CS-4,height:CS-4,rx:6,fill:'#e85d4a'}));
  const c=x+CS/2,d=y+CS/2;
  for(let k=0;k<4;k++){const a=k*Math.PI/4;gr.append(el('line',{x1:c-13*Math.cos(a),y1:d-13*Math.sin(a),x2:c+13*Math.cos(a),y2:d+13*Math.sin(a),stroke:'#1f2a2e','stroke-width':3,'stroke-linecap':'round'}));}
  gr.append(el('circle',{cx:c,cy:d,r:9,fill:'#1f2a2e'}),el('circle',{cx:c-3,cy:d-3,r:2.6,fill:'#fff'}));
  return gr;
}
function drapeau(x,y,faux){
  const gr=el('g',{});
  gr.append(el('line',{x1:x+15,y1:y+9,x2:x+15,y2:y+31,stroke:'#3b2f2f','stroke-width':3,'stroke-linecap':'round'}),
    el('path',{d:`M${x+16} ${y+9}l14 6l-14 6z`,fill:'#e85d4a'}),el('rect',{x:x+10,y:y+30,width:14,height:4,rx:2,fill:'#3b2f2f'}));
  if(faux)gr.append(el('path',{d:`M${x+8} ${y+8}L${x+32} ${y+32}M${x+32} ${y+8}L${x+8} ${y+32}`,stroke:'#c53030','stroke-width':3.5,'stroke-linecap':'round'}));
  return gr;
}
let boum=-1;
function draw(){
  svg.setAttribute('viewBox',`0 0 ${W*CS} ${H*CS}`);
  svg.textContent='';
  svg.append(el('rect',{x:0,y:0,width:W*CS,height:H*CS,fill:'#c9d8c5',rx:8}));
  for(let i=0;i<W*H;i++){
    const c=g[i],x=(i%W)*CS,y=((i/W)|0)*CS;
    if(c.o){
      svg.append(el('rect',{x:x+.5,y:y+.5,width:CS-1,height:CS-1,fill:(i%W+((i/W)|0))%2?'#f3ead7':'#ece1c9'}));
      if(c.m)svg.append(mine(x,y,i===boum));
      else if(c.n){const t=el('text',{x:x+CS/2,y:y+CS/2+9,'text-anchor':'middle','font-family':'Baloo 2,sans-serif','font-weight':800,'font-size':26,fill:NCOL[c.n]});t.textContent=c.n;svg.append(t);}
    }else{
      const alt=(i%W+((i/W)|0))%2;
      svg.append(el('rect',{x:x+1.5,y:y+1.5,width:CS-3,height:CS-3,rx:6,fill:alt?'#5d9b6b':'#67a876'}),
        el('rect',{x:x+4,y:y+3,width:CS-8,height:5,rx:2.5,fill:'#ffffff30'}));
      if(c.f)svg.append(drapeau(x,y,over&&!won&&!c.m));
      else if(over&&c.m)svg.append(mine(x,y,false));
    }
  }
}
function compteurs(){
  const f=g.filter(c=>c.f).length;
  $('dm-mines').textContent=M-f;
  const s=t0?Math.floor(((over?tick:Date.now())-t0)/1000):0;
  $('dm-time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
const cle=()=>'demineur-'+lvl;
function record(){let r=null;try{r=JSON.parse(localStorage.getItem('ludo-'+cle()));}catch(e){}return r;}
function status(msg){
  $('dm-status').textContent=msg||(won?'Grille terminée ! Toutes les mines sont trouvées.':over?'Boum ! Partie perdue.':first?'Touchez une case pour commencer.':flagMode?'Mode drapeau : touchez une case pour la marquer.':'Creusez prudemment…');
  const r=record();$('dm-best').textContent=r!=null?'Meilleur temps à ce niveau : '+Math.floor(r/60)+':'+String(r%60).padStart(2,'0'):'';
  compteurs();
}

/* ---------- jeu ---------- */
function ouvrir(i){
  const pile=[i];
  while(pile.length){const k=pile.pop(),c=g[k];if(c.o||c.f)continue;c.o=true;if(!c.m&&!c.n)for(const j of nb(k))if(!g[j].o)pile.push(j);}
}
function fin(gagne,i){
  over=true;won=gagne;tick=Date.now();clearInterval(timer);boum=i==null?-1:i;
  if(gagne){
    for(const c of g)if(c.m)c.f=true;
    const s=Math.floor((tick-t0)/1000),r=record();
    if(r==null||s<r)try{localStorage.setItem('ludo-'+cle(),JSON.stringify(s));}catch(e){}
  }else for(const c of g)if(c.m&&!c.f)c.o=true;
  if(window.Profil)Profil.fin('demineur',gagne?'g':'p',gagne?{score:Math.floor((tick-t0)/1000),mieux:'bas',u:'s',niv:['Débutant','Intermédiaire','Expert'][lvl]}:{});
}
function verifier(){if(g.every(c=>c.m||c.o))fin(true);}
function creuser(i){
  if(over)return;
  const c=g[i];
  if(first){
    first=false;
    const ok=generer(i);
    t0=Date.now();clearInterval(timer);timer=setInterval(compteurs,1000);
    ouvrir(i);verifier();draw();status(ok||!$('dm-sur').checked?null:'Pas de grille sans hasard trouvée à temps : celle-ci peut demander de deviner.');
    return;
  }
  if(c.f)return;
  if(c.o){
    /* chiffre entouré de ses drapeaux : on ouvre les voisines */
    if(!c.n)return;
    const v=nb(i);if(v.filter(j=>g[j].f).length!==c.n)return;
    for(const j of v)if(!g[j].o&&!g[j].f){if(g[j].m){g[j].o=true;fin(false,j);break;}ouvrir(j);}
  }else if(c.m){c.o=true;fin(false,i);}
  else ouvrir(i);
  if(!over)verifier();
  draw();status();
}
function marquer(i){
  if(over||first||g[i].o)return;
  g[i].f=!g[i].f;draw();status();
}
function newGame(){
  lvl=+$('dm-lvl').value;
  let[w,h,m]=LV[lvl];
  /* expert sur un écran en hauteur : la grille se met debout */
  if(w>h&&innerWidth<innerHeight&&innerWidth<900)[w,h]=[h,w];
  W=w;H=h;M=m;empty();first=true;over=false;won=false;t0=0;boum=-1;clearInterval(timer);
  $('dm-wrap').style.setProperty('--r',W/H);
  $('dm-wrap').classList.toggle('pz-col',W/H>1.4);
  draw();status();
}
const caseAt=e=>{const m=svg.getScreenCTM();if(!m)return -1;const x=Math.floor((e.clientX-m.e)/m.a/CS),y=Math.floor((e.clientY-m.f)/m.d/CS);return x<0||x>=W||y<0||y>=H?-1:y*W+x;};
let appui=null;
svg.addEventListener('pointerdown',e=>{
  if(e.button===2)return;
  const i=caseAt(e);if(i<0)return;
  clearTimeout(appui&&appui.t);
  appui={i,x:e.clientX,y:e.clientY,long:false,t:setTimeout(()=>{appui.long=true;if(navigator.vibrate)navigator.vibrate(25);marquer(i);},380)};
});
svg.addEventListener('pointermove',e=>{if(appui&&Math.hypot(e.clientX-appui.x,e.clientY-appui.y)>12){clearTimeout(appui.t);appui=null;}});
svg.addEventListener('pointerup',e=>{
  if(!appui)return;clearTimeout(appui.t);const a=appui;appui=null;
  if(a.long||e.button===2)return;
  const i=caseAt(e);if(i!==a.i)return;
  if(flagMode&&!g[i].o)marquer(i);else creuser(i);
});
svg.addEventListener('pointercancel',()=>{if(appui)clearTimeout(appui.t);appui=null;});
svg.addEventListener('contextmenu',e=>{e.preventDefault();const i=caseAt(e);if(i>=0)marquer(i);});
$('dm-flag').onclick=()=>{flagMode=!flagMode;$('dm-flag').setAttribute('aria-pressed',flagMode);status();};
$('dm-new').onclick=newGame;
$('dm-lvl').onchange=newGame;
$('dm-sur').onchange=()=>{if(first)status();};
let started=false;
window.addEventListener('view',e=>{if(e.detail==='demineur'&&!started){started=true;newGame();}});
if(location.hash.slice(1).split('/')[0]==='demineur'){started=true;newGame();}
window.__demineur={get g(){return g;},creuser,marquer,get W(){return W;},get H(){return H;},resoluble,newGame};
}
