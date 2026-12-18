{
/* Lettres en vrac : retrouver les mots cachés dans un tirage de lettres.
   Trois façons de jouer :
   - par niveaux : toutes les cases d'une grille de mots à remplir avec les lettres d'un mot mélangé (niveaux fixes, les mêmes pour tous) ;
   - contre la montre : 3 minutes pour trouver le plus de mots possible dans sept lettres ;
   - le mot le plus long : neuf lettres tirées (voyelles ou consonnes au choix), le plus long mot possible.
   Dictionnaire : mots.js (mots-fr.txt). Les mots à trouver sont des mots courants ; tout autre mot du dictionnaire compte en bonus. */
const root=document.getElementById('lt-app');
const st=document.createElement('style');
st.textContent=`
#lt-app{--lt-ink:#2a1f45;--lt-tile:#fff7e0;--lt-acc:#e0533d;max-width:1000px;margin:0 auto}
#lt-app [hidden]{display:none!important}
#lt-app .lt-wrap{display:flex;gap:clamp(14px,3vw,32px);align-items:flex-start}
#lt-app .lt-play{flex:0 1 420px;min-width:260px;display:flex;flex-direction:column;align-items:center;gap:10px}
#lt-app .lt-grid{flex:1 1 0;min-width:0}
#lt-app .lt-top{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
#lt-app .lt-top span{font:800 16px/1 "Baloo 2",sans-serif;background:#3b2d6b;color:#fff3c4;border-radius:10px;padding:7px 11px}
#lt-app .lt-cur{min-height:52px;display:flex;gap:4px;justify-content:center;align-items:center;flex-wrap:wrap}
#lt-app .lt-cur i{font:800 26px/1 "Baloo 2",sans-serif;font-style:normal;background:var(--lt-tile);color:var(--lt-ink);border-radius:8px;width:38px;height:44px;display:grid;place-items:center;box-shadow:0 3px 0 #0003}
#lt-app .lt-cur.ok i{background:#bff0c8}#lt-app .lt-cur.bad{animation:lt-non .3s}
#lt-app .lt-cur.deja i{background:#ffe08a}
@keyframes lt-non{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
#lt-app .lt-roue{width:min(100%,300px);aspect-ratio:1;position:relative;touch-action:none;user-select:none;-webkit-user-select:none}
#lt-app .lt-roue .lt-fond{position:absolute;inset:6%;border-radius:50%;background:radial-gradient(circle at 40% 35%,#5a47a0,#2e2257)}
#lt-app .lt-roue svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#lt-app .lt-l{position:absolute;width:22%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:0;background:var(--lt-tile);color:var(--lt-ink);
  font:800 clamp(22px,7vw,34px)/1 "Baloo 2",sans-serif;cursor:pointer;box-shadow:0 4px 0 #0004;display:grid;place-items:center;padding:0}
#lt-app .lt-l.on{background:#ffd23f;transform:translate(-50%,-50%) scale(1.06)}
#lt-app .lt-l.mid{background:#fff;}
#lt-app .lt-msg{min-height:24px;font-weight:700;text-align:center;margin:0}
#lt-app .lt-ctl{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
#lt-app .lt-groupe{margin:0 0 12px}
#lt-app .lt-groupe h4{margin:0 0 6px;font:800 15px/1.2 Nunito,sans-serif;color:var(--mut,#666)}
#lt-app .lt-mots{display:flex;flex-wrap:wrap;gap:6px 12px}
#lt-app .lt-mot{display:flex;gap:2px}
#lt-app .lt-mot b{width:24px;height:28px;border-radius:5px;background:#e9e4f5;display:grid;place-items:center;font:800 17px/1 "Baloo 2",sans-serif;color:var(--lt-ink)}
#lt-app .lt-mot.trouve b{background:#bff0c8}
#lt-app .lt-mot.vu b{background:#ffd9cf}
#lt-app .lt-mot.neuf b{animation:lt-pop .5s}
@keyframes lt-pop{40%{transform:scale(1.25)}}
#lt-app .lt-bonus{font-size:14px;color:var(--mut,#666);margin:6px 0 0}
#lt-app .lt-tir{display:flex;gap:5px;justify-content:center;flex-wrap:wrap;min-height:50px}
#lt-app .lt-tir button{font:800 26px/1 "Baloo 2",sans-serif;background:var(--lt-tile);color:var(--lt-ink);border:0;border-radius:8px;width:40px;height:48px;box-shadow:0 3px 0 #0003;cursor:pointer;padding:0}
#lt-app .lt-tir button:disabled{opacity:.25;cursor:default}
#lt-app .lt-tir .vide{background:#ece6f7;box-shadow:none}
#lt-app .lt-res{margin:8px 0 0;padding:0;list-style:none}
#lt-app .lt-res li{padding:3px 0}
#lt-app .lt-res b{font-family:"Baloo 2",sans-serif;letter-spacing:1px}
#lt-app .lt-chrono{font:800 22px/1 "Baloo 2",sans-serif}
#lt-app .lt-chrono.fin{color:var(--lt-acc)}
#lt-app .lt-in{position:absolute;opacity:0;width:1px;height:1px;pointer-events:none}
@media (max-width:760px){#lt-app .lt-wrap{flex-direction:column;align-items:stretch}#lt-app .lt-play{flex:none;min-width:0}}
.view.jeu #lt-app~.note{display:none}
`;
document.head.append(st);
root.innerHTML=`
<div class="ctl" style="justify-content:center;margin-bottom:10px">
  <select id="lt-mode" aria-label="Façon de jouer"><option value="niv">Par niveaux : remplir la grille</option><option value="chrono">Contre la montre : 3 minutes</option><option value="long">Le mot le plus long</option></select>
</div>
<div class="lt-wrap">
  <div class="lt-play">
    <div class="lt-top" id="lt-top"></div>
    <div class="lt-cur" id="lt-cur" aria-live="polite"></div>
    <p class="lt-msg" id="lt-msg" aria-live="polite"></p>
    <div class="lt-roue" id="lt-roue"><div class="lt-fond"></div><svg id="lt-trait" viewBox="0 0 100 100"></svg></div>
    <div class="lt-tir" id="lt-tir" hidden></div>
    <div class="lt-ctl" id="lt-ctl"></div>
    <input class="lt-in" id="lt-in" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Taper un mot">
  </div>
  <div class="lt-grid" id="lt-grid"><p class="lt-msg">Chargement du dictionnaire…</p></div>
</div>`;
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CLE='ludo-lettres';
const sauve=()=>{try{localStorage.setItem(CLE,JSON.stringify(S));}catch(e){}};
let S={niveau:1,record:0,long:0};
try{Object.assign(S,JSON.parse(localStorage.getItem(CLE))||{});}catch(e){}
let D=null,parLong=null,G=null,minuteur=0;

/* hasard réglable : les niveaux sont les mêmes pour tout le monde */
const alea=g=>()=>{g|=0;g=g+0x6D2B79F5|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const melange=(a,r=Math.random)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const compte=m=>{const c=new Uint8Array(26);for(let i=0;i<m.length;i++)c[m.charCodeAt(i)-65]++;return c;};
const dans=(m,c)=>{const k=new Uint8Array(26);for(let i=0;i<m.length;i++){const x=m.charCodeAt(i)-65;if(++k[x]>c[x])return false;}return true;};

/* mots courants de 3 lettres ou plus qu'on peut écrire avec ces lettres */
function sousMots(lettres,courants){
  const c=compte(lettres),src=courants?D.courants():D.liste,r=[];
  for(const m of src)if(m.length>=3&&m.length<=lettres.length&&dans(m,c))r.push(m);
  return r;
}
function indexer(){
  parLong={};
  for(const m of D.courants()){(parLong[m.length]||(parLong[m.length]=[])).push(m);}
}
/* niveau n : un mot de 5, 6 ou 7 lettres et ses mots cachés, entre 5 et 24 mots à trouver */
function niveau(n){
  const L=n<=6?5:n<=20?6:7,r=alea(n*7919+L),cand=parLong[L];
  for(let essai=0;essai<400;essai++){
    const base=cand[r()*cand.length|0];
    if(/(.)\1\1/.test(base))continue;
    const m=sousMots(base,true);
    if(m.length>=(L===5?5:7)&&m.length<=(L===5?14:24))return {base,mots:m};
  }
  const base=cand[0];return {base,mots:sousMots(base,true)};
}
function tirageChrono(){
  const cand=parLong[7];
  for(let essai=0;essai<200;essai++){
    const base=cand[Math.random()*cand.length|0];
    const m=sousMots(base,true);
    if(m.length>=14&&m.length<=40)return {base,mots:m};
  }
  const base=cand[Math.random()*cand.length|0];return {base,mots:sousMots(base,true)};
}
const points=(m,courant)=>(courant?10:5)*(m.length-2);

/* ---------- partie ---------- */
function nouvelle(){
  clearInterval(minuteur);
  const mode=$('lt-mode').value;
  if(!D)return;
  if(mode==='long'){nouveauTirage();return;}
  const t=mode==='niv'?niveau(S.niveau):tirageChrono();
  t.mots.sort((a,b)=>a.length-b.length||a.localeCompare(b));
  G={mode,base:t.base,mots:t.mots,lettres:melange(t.base.split('')),trouves:new Set(),bonus:new Set(),choix:[],score:0,indices:0,vus:new Set(),fini:false,neuf:null,fin:0};
  if(mode==='chrono'){G.fin=Date.now()+180000;minuteur=setInterval(tic,250);}
  msg('');dessiner();
}
function tic(){
  if(!G||G.mode!=='chrono'||G.fini){clearInterval(minuteur);return;}
  const r=Math.max(0,G.fin-Date.now());
  const e=document.querySelector('#lt-app .lt-chrono');
  const s=Math.ceil(r/1000);
  if(e){e.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');e.classList.toggle('fin',r<20000);}
  if(!r)terminer();
}
function terminer(){
  if(!G||G.fini)return;
  G.fini=true;clearInterval(minuteur);G.choix=[];
  if(G.mode==='chrono'&&G.score>S.record){S.record=G.score;sauve();}
  if(window.Profil){if(G.mode==='chrono')Profil.fin('anagrammes',null,{score:G.score,niv:'Chrono'});else if(G.mode==='niv')Profil.fin('anagrammes','g',{score:S.niveau,u:'niveaux',niv:'Niveaux'});}
  if(G.mode==='niv'){S.niveau++;sauve();}
  dessiner();
}
function msg(t,cls){const m=$('lt-msg');m.textContent=t;m.className='lt-msg'+(cls?' '+cls:'');}
const mot=()=>G.choix.map(i=>G.lettres[i]).join('');
function proposer(){
  if(!G||G.fini)return;
  const m=mot();
  if(m.length<3){if(m.length)secouer('Trois lettres au moins.');return;}
  G.choix=[];
  if(G.trouves.has(m)||G.bonus.has(m)){montrer(m,'deja');msg('« '+m+' » : déjà trouvé.');dessiner(true);return;}
  if(G.mots.includes(m)){
    G.trouves.add(m);G.score+=points(m,true);G.neuf=m;montrer(m,'ok');
    msg(m.length===G.base.length?'Le grand mot ! +'+points(m,true):'Bravo : « '+m+' » +'+points(m,true));
    if(G.trouves.size===G.mots.length){if(G.mode==='niv')G.score+=20;terminer();return;}
  }else if(D.existe(m)){
    G.bonus.add(m);G.score+=points(m,false);montrer(m,'ok');msg('Mot bonus : « '+m+' » +'+points(m,false)+' (il n’est pas dans la grille)');
  }else{secouer('« '+m+' » n’est pas dans le dictionnaire.');dessiner(true);return;}
  dessiner();
}
function montrer(m,cls){const c=$('lt-cur');c.innerHTML=[...m].map(l=>`<i>${l}</i>`).join('');c.className='lt-cur '+cls;setTimeout(()=>{if(!G||!G.choix.length){c.className='lt-cur';}},700);}
function secouer(t){const c=$('lt-cur');c.classList.remove('bad');void c.offsetWidth;c.classList.add('bad');msg(t);}
function indice(){
  if(!G||G.fini)return;
  const reste=G.mots.filter(m=>!G.trouves.has(m)&&!G.vus.has(m));
  if(!reste.length)return;
  /* on dévoile une lettre de plus d'un mot pas encore trouvé */
  G.indices++;G.score=Math.max(0,G.score-5);
  const m=reste.sort((a,b)=>a.length-b.length)[Math.random()*Math.min(3,reste.length)|0];
  G.devoile=G.devoile||{};G.devoile[m]=(G.devoile[m]||0)+1;
  if(G.devoile[m]>=m.length)G.vus.add(m);
  msg('Indice : une lettre de plus (−5 points).');dessiner();
}
function abandon(){
  if(!G||G.fini)return;
  for(const m of G.mots)if(!G.trouves.has(m))G.vus.add(m);
  G.abandon=true;terminer();
}

/* ---------- dessin ---------- */
function dessiner(garder){
  const mode=$('lt-mode').value;
  $('lt-roue').hidden=mode==='long';$('lt-tir').hidden=mode!=='long';
  if(mode==='long'){dessinerLong();return;}
  if(!G)return;
  const top=[];
  if(G.mode==='niv')top.push(`<span>Niveau ${G.fini?S.niveau-1:S.niveau}</span>`);
  top.push(`<span>${G.trouves.size} / ${G.mots.length} mots</span>`,`<span>${G.score} points</span>`);
  if(G.mode==='chrono')top.push(`<span class="lt-chrono">3:00</span>`);
  $('lt-top').innerHTML=top.join('');
  if(G.mode==='chrono')tic();
  if(!garder||G.choix.length){const c=$('lt-cur');c.innerHTML=G.choix.map(i=>`<i>${G.lettres[i]}</i>`).join('');if(G.choix.length)c.className='lt-cur';}
  /* roue de lettres */
  const r=$('lt-roue');r.querySelectorAll('.lt-l').forEach(b=>b.remove());
  const n=G.lettres.length;
  G.pos=G.lettres.map((_,i)=>{const a=i/n*Math.PI*2-Math.PI/2;return[50+Math.cos(a)*31,50+Math.sin(a)*31];});
  G.lettres.forEach((l,i)=>{
    const b=document.createElement('button');b.type='button';b.className='lt-l'+(G.choix.includes(i)?' on':'');b.textContent=l;b.dataset.i=i;
    b.style.left=G.pos[i][0]+'%';b.style.top=G.pos[i][1]+'%';b.disabled=G.fini;
    b.setAttribute('aria-label','Lettre '+l);r.append(b);
  });
  trait();
  /* boutons */
  $('lt-ctl').innerHTML=G.fini
    ?`<button class="btn" id="lt-next">${G.mode==='niv'?'Continuer : niveau '+S.niveau:'Rejouer'}</button>`
    :`<button class="btn alt" id="lt-mix" title="Mélanger les lettres">Mélanger</button><button class="btn alt" id="lt-del">Effacer</button><button class="btn" id="lt-ok">Valider</button>`+
     (G.mode==='niv'?`<button class="btn alt" id="lt-ind">Indice</button>`:'')+`<button class="btn alt" id="lt-stop">${G.mode==='niv'?'Solution':'Arrêter'}</button>`;
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f;};
  on('lt-next',nouvelle);on('lt-ok',proposer);on('lt-ind',indice);on('lt-stop',G.mode==='niv'?abandon:terminer);
  on('lt-del',()=>{G.choix=[];msg('');dessiner();});
  on('lt-mix',()=>{const garde=G.choix.map(i=>G.lettres[i]);melange(G.lettres);G.choix=[];
    /* les lettres déjà choisies restent choisies */
    for(const l of garde){const i=G.lettres.findIndex((x,k)=>x===l&&!G.choix.includes(k));if(i>=0)G.choix.push(i);}dessiner();});
  /* grille des mots */
  const groupes={};for(const m of G.mots)(groupes[m.length]||(groupes[m.length]=[])).push(m);
  let h='';
  if(G.fini){
    const tout=G.trouves.size===G.mots.length;
    h+=`<p class="lt-msg" style="text-align:left;margin-bottom:10px">${G.mode==='niv'?(tout?'Grille terminée ! Tous les mots sont trouvés'+(G.indices?' ('+G.indices+' indice'+(G.indices>1?'s':'')+')':'')+'.':'Grille terminée : voici les mots qui manquaient.'):'Temps écoulé : '+G.trouves.size+' mot'+(G.trouves.size>1?'s':'')+' sur '+G.mots.length+', '+G.score+' points'+(G.score>=S.record&&G.score?' (record !)':' (record : '+S.record+')')+'.'}</p>`;
  }
  for(const L of Object.keys(groupes).sort((a,b)=>a-b)){
    h+=`<div class="lt-groupe"><h4>${L} lettres</h4><div class="lt-mots">`;
    for(const m of groupes[L]){
      const t=G.trouves.has(m),v=G.vus.has(m),k=t||v||G.fini?m.length:((G.devoile||{})[m]||0);
      h+=`<span class="lt-mot${t?' trouve':v||G.fini?' vu':''}${m===G.neuf?' neuf':''}">${[...m].map((l,i)=>`<b>${i<k?l:''}</b>`).join('')}</span>`;
    }
    h+='</div></div>';
  }
  if(G.bonus.size)h+=`<p class="lt-bonus">Mots bonus : ${[...G.bonus].sort().map(esc).join(', ')}</p>`;
  if(!G.fini)h+=`<p class="lt-bonus">Touchez les lettres dans l’ordre (ou glissez le doigt de l’une à l’autre, ou tapez au clavier), puis Valider ou Entrée. Les mots d’au moins 3 lettres comptent ; les mots rares, conjugaisons et pluriels hors grille rapportent des points bonus.</p>`;
  $('lt-grid').innerHTML=h;G.neuf=null;
}
function trait(){
  const s=$('lt-trait');
  if(!G||!G.pos||G.choix.length<2){s.innerHTML='';return;}
  s.innerHTML=`<polyline points="${G.choix.map(i=>G.pos[i].join(',')).join(' ')}" fill="none" stroke="#ffd23f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`;
}
function toucher(i){
  if(!G||G.fini)return;
  const k=G.choix.indexOf(i);
  if(k<0)G.choix.push(i);
  else if(k===G.choix.length-1)G.choix.pop();
  else G.choix.length=k+1;
  majChoix();
}
function majChoix(){
  const c=$('lt-cur');c.className='lt-cur';c.innerHTML=G.choix.map(i=>`<i>${G.lettres[i]}</i>`).join('');
  $('lt-roue').querySelectorAll('.lt-l').forEach(b=>b.classList.toggle('on',G.choix.includes(+b.dataset.i)));
  trait();
}
/* glisser d'une lettre à l'autre : on lâche, le mot est proposé */
let glisse=null;
$('lt-roue').addEventListener('pointerdown',e=>{
  const b=e.target.closest('.lt-l');if(!b||!G||G.fini)return;
  e.preventDefault();
  glisse={id:e.pointerId,bouge:false,depart:+b.dataset.i};
  if(!G.choix.length||G.choix[G.choix.length-1]!==+b.dataset.i){toucher(+b.dataset.i);glisse.ajoute=true;}
});
$('lt-roue').addEventListener('pointermove',e=>{
  if(!glisse||e.pointerId!==glisse.id)return;
  const el=document.elementFromPoint(e.clientX,e.clientY),b=el&&el.closest&&el.closest('#lt-roue .lt-l');
  if(!b)return;const i=+b.dataset.i;
  if(i===glisse.depart&&!glisse.bouge)return;
  glisse.bouge=true;
  if(!G.choix.includes(i)){G.choix.push(i);majChoix();}
  else if(G.choix.length>1&&G.choix[G.choix.length-2]===i){G.choix.pop();majChoix();}
});
const lacher=e=>{
  if(!glisse||e.pointerId!==glisse.id)return;
  const g=glisse;glisse=null;
  if(g.bouge){if(G.choix.length>=3)proposer();}
  else if(!g.ajoute){toucher(g.depart);}
};
$('lt-roue').addEventListener('pointerup',lacher);
$('lt-roue').addEventListener('pointercancel',lacher);

/* ---------- le mot le plus long ---------- */
const VOY='AAAAAAAAAEEEEEEEEEEEEEEIIIIIIIIOOOOOOUUUUUUY',CONS='BBCCDDDFFGGHHJKLLLLLMMMNNNNNNPPQRRRRRRSSSSSSTTTTTTVVWXZ';
let L=null;
function nouveauTirage(){
  clearInterval(minuteur);
  L={lettres:[],choix:[],etape:'tirage',chrono:!!S.chronoLong,fin:0,rep:null,manches:(L&&L.manches)||0,total:(L&&L.total)||0};
  msg('');dessinerLong();
}
function piocher(t){
  if(!L||L.etape!=='tirage'||L.lettres.length>=9)return;
  const src=t==='v'?VOY:CONS;L.lettres.push(src[Math.random()*src.length|0]);
  if(L.lettres.length===9)commencer();else dessinerLong();
}
function auHasard(){
  if(!L||L.etape!=='tirage')return;
  const nv=3+(Math.random()*2|0);
  while(L.lettres.length<9){const v=L.lettres.filter(l=>VOY.includes(l)).length;const reste=9-L.lettres.length;
    const t=v<nv&&(reste<=nv-v||Math.random()<.45)?'v':'c';const src=t==='v'?VOY:CONS;L.lettres.push(src[Math.random()*src.length|0]);}
  commencer();
}
function commencer(){
  L.etape='jeu';L.choix=[];
  if(L.chrono){L.fin=Date.now()+45000;minuteur=setInterval(()=>{const r=Math.max(0,L.fin-Date.now());const e=document.querySelector('#lt-app .lt-chrono');if(e){e.textContent=Math.ceil(r/1000)+' s';e.classList.toggle('fin',r<10000);}if(!r)verdict();},250);}
  dessinerLong();
}
function verdict(){
  if(!L||L.etape!=='jeu')return;
  clearInterval(minuteur);
  const m=L.choix.map(i=>L.lettres[i]).join('');
  const tous=sousMots(L.lettres.join(''),false).sort((a,b)=>b.length-a.length||(D.courant(b)-D.courant(a))||a.localeCompare(b));
  const max=tous.length?tous[0].length:0;
  const ok=m.length>=2&&D.existe(m);
  const pts=ok?(m.length===9?18:m.length):0;
  L.rep={m,ok,pts,max,meilleurs:tous.filter(x=>x.length>=max-1).slice(0,12)};
  L.etape='fin';L.manches++;L.total+=pts;
  if(ok&&m.length>(S.long||0)){S.long=m.length;sauve();}
  dessinerLong();
}
function dessinerLong(){
  if(!L){nouveauTirage();return;}
  $('lt-roue').hidden=true;$('lt-tir').hidden=false;
  $('lt-top').innerHTML=`<span>Tirage ${L.manches+(L.etape==='fin'?0:1)}</span><span>${L.total} points</span>`+(L.chrono&&L.etape==='jeu'?'<span class="lt-chrono">45 s</span>':'')+(S.long?`<span>Record : ${S.long} lettres</span>`:'');
  const c=$('lt-cur');c.className='lt-cur';
  c.innerHTML=L.etape==='fin'?(L.rep.m?[...L.rep.m].map(l=>`<i>${l}</i>`).join(''):''):L.choix.map(i=>`<i>${L.lettres[i]}</i>`).join('');
  if(L.etape==='fin'&&L.rep.ok)c.className='lt-cur ok';
  const t=$('lt-tir');
  t.innerHTML=Array.from({length:9},(_,i)=>i<L.lettres.length?`<button type="button" data-i="${i}"${L.etape!=='jeu'||L.choix.includes(i)?' disabled':''}>${L.lettres[i]}</button>`:'<button type="button" class="vide" disabled></button>').join('');
  let b='';
  if(L.etape==='tirage')b=`<button class="btn" id="lt-v">Voyelle</button><button class="btn" id="lt-c">Consonne</button><button class="btn alt" id="lt-h">Au hasard</button>`;
  else if(L.etape==='jeu')b=`<button class="btn alt" id="lt-del">Effacer</button><button class="btn alt" id="lt-back">←</button><button class="btn" id="lt-ok">Proposer</button>`;
  else b=`<button class="btn" id="lt-next">Continuer : nouveau tirage</button>`;
  b+=`<label class="chk" style="flex-basis:100%;justify-content:center;display:flex;gap:6px"><input type="checkbox" id="lt-chr"${L.chrono?' checked':''}${L.etape==='jeu'?' disabled':''}> Chrono de 45 secondes</label>`;
  $('lt-ctl').innerHTML=b;
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f;};
  on('lt-v',()=>piocher('v'));on('lt-c',()=>piocher('c'));on('lt-h',auHasard);on('lt-ok',verdict);on('lt-next',nouveauTirage);
  on('lt-del',()=>{L.choix=[];dessinerLong();});on('lt-back',()=>{L.choix.pop();dessinerLong();});
  $('lt-chr').onchange=e=>{S.chronoLong=e.target.checked;L.chrono=e.target.checked;sauve();};
  let h='';
  if(L.etape==='tirage')h=`<p>Choisissez neuf lettres une à une : voyelle ou consonne. Puis composez le mot le plus long possible avec ces lettres, chacune une seule fois.</p><p class="lt-bonus">Un mot vaut autant de points que de lettres ; un mot de neuf lettres en vaut le double. Les conjugaisons et pluriels sont acceptés.</p>`;
  else if(L.etape==='jeu')h=`<p>Touchez les lettres ou tapez au clavier, puis « Proposer » (ou Entrée).</p>`;
  else{
    const r=L.rep;
    h=`<p class="lt-msg" style="text-align:left">${!r.m?'Pas de mot proposé.':r.ok?`« ${esc(r.m)} » est valable : ${r.pts} point${r.pts>1?'s':''}.`:`« ${esc(r.m)} » n’est pas dans le dictionnaire : 0 point.`}${r.max?(r.ok&&r.m.length===r.max?' C’est le plus long possible !':''):''}</p>
      <h4 style="margin:10px 0 4px">${r.max?'Les plus longs mots possibles ('+r.max+' lettres) :':'Aucun mot possible avec ce tirage.'}</h4>
      <ul class="lt-res">${r.meilleurs.map(x=>`<li><b>${x}</b> · ${x.length} lettres${D.courant(x)?'':' <small>(rare)</small>'}</li>`).join('')}</ul>`;
  }
  $('lt-grid').innerHTML=h;
  msg('');
}
$('lt-tir').addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b||!L||L.etape!=='jeu')return;L.choix.push(+b.dataset.i);dessinerLong();});

/* ---------- clavier ---------- */
document.addEventListener('keydown',e=>{
  if($('v-anagrammes').hidden||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.target.closest&&e.target.closest('input:not(#lt-in),select,textarea'))return;
  const mode=$('lt-mode').value,k=e.key;
  if(mode==='long'){
    if(!L||L.etape!=='jeu'){if(k==='Enter'&&L&&L.etape==='fin'){e.preventDefault();nouveauTirage();}return;}
    if(k==='Enter'){e.preventDefault();verdict();return;}
    if(k==='Backspace'){e.preventDefault();L.choix.pop();dessinerLong();return;}
    const l=Mots.forme(k);if(l.length!==1)return;
    const i=L.lettres.findIndex((x,j)=>x===l&&!L.choix.includes(j));if(i>=0){e.preventDefault();L.choix.push(i);dessinerLong();}
    return;
  }
  if(!G)return;
  if(G.fini){if(k==='Enter'){e.preventDefault();nouvelle();}return;}
  if(k==='Enter'){e.preventDefault();proposer();return;}
  if(k==='Backspace'){e.preventDefault();G.choix.pop();majChoix();return;}
  if(k==='Escape'){G.choix=[];majChoix();return;}
  if(k===' '){e.preventDefault();$('lt-mix')&&$('lt-mix').click();return;}
  const l=Mots.forme(k);if(l.length!==1)return;
  const i=G.lettres.findIndex((x,j)=>x===l&&!G.choix.includes(j));
  if(i>=0){e.preventDefault();G.choix.push(i);majChoix();}
});

$('lt-mode').addEventListener('change',()=>{clearInterval(minuteur);G=null;if($('lt-mode').value==='long')nouveauTirage();else nouvelle();});
let lance=false;
function lancer(){
  if(lance)return;lance=true;
  Mots.charger().then(d=>{D=d;indexer();if($('lt-mode').value==='long')nouveauTirage();else nouvelle();})
    .catch(()=>{lance=false;$('lt-grid').innerHTML='<p class="lt-msg">Le dictionnaire n’a pas pu être chargé. Vérifiez la connexion puis rouvrez la page.</p>';});
}
window.addEventListener('view',e=>{if(e.detail==='anagrammes')lancer();});
if(location.hash.slice(1).split('/')[0]==='anagrammes')lancer();
}
