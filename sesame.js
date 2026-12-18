{
/* Sésame : version originale sur la mécanique du « code à deviner » (Mastermind).
   Un coffre fermé par une combinaison de pierres précieuses. Clé d'or = pierre juste et bien placée,
   clé d'argent = pierre juste mais mal placée.
   Modes : je cherche le code de l'ordinateur, l'ordinateur cherche mon code, à deux sur cet écran (écran caché). */
const css=`
.ss-wrap{display:flex;gap:clamp(16px,3vw,36px);align-items:flex-start}
.ss-main{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:10px}
.ss-side{flex:0 1 330px;min-width:250px}
.ss-side .ctl{margin-top:10px}
.ss-board{--s:min(44px,calc((76svh - 150px)/(var(--n) + 1.4)),calc((100vw - 60px)/(var(--k) + 2.6)));
  background:linear-gradient(#3b2a20,#2c1f17);border-radius:18px;padding:calc(var(--s)*.3);box-shadow:inset 0 0 0 3px #6b4a2f,0 6px 18px #0003;
  display:flex;flex-direction:column;gap:calc(var(--s)*.12);user-select:none;-webkit-user-select:none;touch-action:manipulation}
.view.jeu .ss-board{--s:min(48px,calc((100svh - 190px)/(var(--n) + 1.6)),calc((100vw - 400px)/(var(--k) + 2.6)))}
.ss-row{display:grid;grid-template-columns:calc(var(--s)*.7) repeat(var(--k),var(--s)) calc(var(--s)*1.15);gap:calc(var(--s)*.14);align-items:center;
  padding:calc(var(--s)*.08) calc(var(--s)*.14);border-radius:calc(var(--s)*.3)}
.ss-row.cur{background:#ffffff1a;box-shadow:inset 0 0 0 2px #ffd23f}
.ss-row.ss-lid{background:#1d140e;margin-bottom:calc(var(--s)*.12);box-shadow:inset 0 0 0 2px #8a6a3a}
.ss-n{color:#c9a97a;font:800 calc(var(--s)*.36) Nunito,sans-serif;text-align:center}
.ss-h{width:var(--s);height:var(--s);border-radius:50%;border:0;padding:0;margin:0;background:radial-gradient(circle at 50% 40%,#140d09,#2a1d14 70%);
  box-shadow:inset 0 2px 4px #000a;position:relative;cursor:default;display:grid;place-items:center}
.ss-row.cur .ss-h,.ss-row.ss-lid.edit .ss-h{cursor:pointer}
.ss-h.sel{box-shadow:inset 0 2px 4px #000a,0 0 0 3px #ffd23f}
.ss-g{width:86%;height:86%;display:block}
.ss-k{display:grid;grid-template-columns:repeat(var(--kc),1fr);gap:calc(var(--s)*.08);width:calc(var(--s)*1.05);justify-items:center}
.ss-k i{width:calc(var(--s)*.3);height:calc(var(--s)*.3);border-radius:50%;background:#140d09;box-shadow:inset 0 1px 2px #000;display:block}
.ss-k i.or{background:radial-gradient(circle at 35% 35%,#fff3b0,#e0a800 60%,#9a6b00);box-shadow:0 0 3px #ffd23f88}
.ss-k i.ar{background:radial-gradient(circle at 35% 35%,#fff,#c9ced6 60%,#7d8590)}
.ss-cache{grid-column:2/span var(--k);height:calc(var(--s)*.9);border-radius:calc(var(--s)*.3);background:repeating-linear-gradient(90deg,#8a6a3a 0 6px,#7a5c30 6px 12px);
  display:grid;place-items:center;color:#fbe7bf;font:800 calc(var(--s)*.38) "Baloo 2",sans-serif;box-shadow:inset 0 0 0 2px #5b4022}
.ss-pal{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:100%}
.ss-pal button{width:var(--p,46px);height:var(--p,46px);border-radius:50%;border:2px solid var(--line);background:var(--bg);padding:3px;cursor:pointer;display:grid;place-items:center}
.ss-pal button:hover{border-color:var(--ink)}
.ss-pal button:disabled{opacity:.3;cursor:default}
.ss-pal .ss-g{width:100%;height:100%}
.ss-act{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.ss-cover{display:grid;place-items:center;text-align:center;align-content:center;gap:10px;min-height:min(60svh,420px);background:var(--bg);border:1px solid var(--line);border-radius:20px;padding:20px;width:100%}
.ss-cover p{max-width:52ch;margin:0}
.ss-tot{margin:2px 0 0;font-size:14px;color:var(--mut)}
.view.jeu .ss-side .q-legend,.view.jeu #ss-app~.note{display:none}
@media(max-width:900px){
 .ss-wrap{flex-direction:column;align-items:stretch;gap:12px}
 .ss-side{min-width:0;flex:none}
 .ss-board{--s:min(44px,calc((70svh - 150px)/(var(--n) + 1.4)),calc((100vw - 60px)/(var(--k) + 2.6)))}
 .view.jeu .ss-board{--s:min(44px,calc((100svh - 330px)/(var(--n) + 1.4)),calc((100vw - 50px)/(var(--k) + 2.6)))}
 .view.jeu .ss-pal button{--p:40px}
 .view.jeu .ss-side .q-status{font-size:18px;min-height:0;margin-bottom:6px}
 .view.jeu .ss-tot{display:none}
 .view.jeu .ss-side .ctl{margin-top:6px;gap:6px;flex-wrap:nowrap}
 .view.jeu .ss-side .ctl>*{flex:1 1 0;min-width:0}
 .view.jeu .ss-side .btn,.view.jeu .ss-side select{min-height:38px;padding:4px 8px;font-size:15px}
 .view.jeu .ss-side .pz-score{grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}
 .view.jeu .ss-side .pz-pl{padding:4px 10px}
}
.bmm{background:#2c1f17}.lmm{background:#3b2a20}`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));

const root=document.getElementById('ss-app');
/* huit pierres : couleur, reflet, nom, forme (taille différente pour aider à les distinguer) */
const GEMS=[
  {c:'#e63946',d:'#8e1b25',n:'rubis',f:'rond'},
  {c:'#3a86ff',d:'#1c4fa3',n:'saphir',f:'carre'},
  {c:'#2bb673',d:'#16683f',n:'émeraude',f:'goutte'},
  {c:'#ffd23f',d:'#a8820c',n:'citrine',f:'losange'},
  {c:'#9d4edd',d:'#5a2385',n:'améthyste',f:'hexa'},
  {c:'#f2f4f7',d:'#8d96a3',n:'diamant',f:'etoile'},
  {c:'#ff8c42',d:'#a84b0c',n:'ambre',f:'ovale'},
  {c:'#ff70a6',d:'#a8295a',n:'quartz rose',f:'coeur'}
];
const FACET={
  rond:'<circle cx="50" cy="50" r="30"/>',
  carre:'<rect x="24" y="24" width="52" height="52" rx="8"/>',
  goutte:'<path d="M50 16c14 20 26 32 26 46a26 26 0 0 1-52 0c0-14 12-26 26-46z"/>',
  losange:'<path d="M50 14l34 36-34 36-34-36z"/>',
  hexa:'<path d="M50 18l28 16v32L50 82 22 66V34z"/>',
  etoile:'<path d="M50 14l10 24 26 2-20 17 6 25-22-14-22 14 6-25-20-17 26-2z"/>',
  ovale:'<ellipse cx="50" cy="50" rx="22" ry="32"/>',
  coeur:'<path d="M50 80C26 62 18 50 18 38a16 16 0 0 1 32-6a16 16 0 0 1 32 6c0 12-8 24-32 42z"/>'
};
const gem=i=>{const g=GEMS[i];return `<svg class="ss-g" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="${g.d}"/><circle cx="50" cy="47" r="44" fill="${g.c}"/><g fill="${g.d}" opacity=".35">${FACET[g.f]}</g><ellipse cx="36" cy="30" rx="13" ry="8" fill="#fff" opacity=".55" transform="rotate(-30 36 30)"/></svg>`;};

const $=id=>document.getElementById(id);
const FORMATS={c:{k:4,c:6,r:10},g:{k:5,c:8,r:12}};
let G=null,score={0:0,1:0},manche=0,gen=0;

/* ---------- logique ---------- */
function marque(code,essai){
  let or=0,ar=0;const a=Array(8).fill(0),b=Array(8).fill(0);
  for(let i=0;i<code.length;i++){if(code[i]===essai[i])or++;else{a[code[i]]++;b[essai[i]]++;}}
  for(let c=0;c<8;c++)ar+=Math.min(a[c],b[c]);
  return [or,ar];
}
function tousLesCodes(k,c,dbl){
  const out=[];const cur=[];
  (function rec(){
    if(cur.length===k){out.push(cur.slice());return;}
    for(let x=0;x<c;x++){if(!dbl&&cur.includes(x))continue;cur.push(x);rec();cur.pop();}
  })();
  return out;
}
const hasard=(k,c,dbl)=>{const t=tousLesCodes(k,c,dbl);return t[Math.random()*t.length|0];};

/* l'ordinateur décodeur : il garde les codes encore possibles et choisit celui qui laisse le moins de cas au pire */
function ordiEssai(){
  const S=G.possibles,k=G.k;
  if(!G.essais.length){
    if(G.dbl)return k===4?[0,0,1,1]:[0,0,1,1,2];
    return Array.from({length:k},(_,i)=>i);
  }
  if(S.length<=2)return S[0];
  const budget=250000;
  let cand=S;
  if(S.length*S.length>budget){const m=Math.max(20,Math.floor(budget/S.length));cand=[];for(let i=0;i<m;i++)cand.push(S[Math.random()*S.length|0]);}
  let best=cand[0],bv=Infinity;
  for(const g of cand){
    const cnt={};let w=0;
    for(const s of S){const[o,a]=marque(s,g);const key=o*10+a;const v=(cnt[key]||0)+1;cnt[key]=v;if(v>w)w=v;if(w>=bv)break;}
    if(w<bv){bv=w;best=g;}
  }
  return best;
}

/* ---------- partie ---------- */
const opt=()=>({mode:$('ss-mode').value,fmt:FORMATS[$('ss-fmt').value],dbl:$('ss-dbl').value==='1'});
function nouvelle(){
  gen++;
  const o=opt();
  G={mode:o.mode,k:o.fmt.k,c:o.fmt.c,r:o.fmt.r,dbl:o.dbl,secret:null,essais:[],cur:[],sel:0,fini:false,trouve:false,phase:'jeu',msg:''};
  if(G.mode==='dec'){G.secret=hasard(G.k,G.c,G.dbl);G.codeur=1;}
  else if(G.mode==='cod'){G.phase='compose';G.codeur=0;}
  else{G.codeur=manche%2;G.phase='voile';G.suite='compose';}
  G.cur=Array(G.k).fill(-1);
  rendu();
}
const nom=p=>G.mode==='duo'?'Joueur '+(p+1):(p===0?'Vous':'L’ordinateur');
const decodeur=()=>1-G.codeur;

function poser(c){
  if(G.fini||!saisie())return;
  if(!G.dbl&&G.cur.includes(c)){const j=G.cur.indexOf(c);if(j!==G.sel){G.cur[j]=-1;}}
  G.cur[G.sel]=c;
  let n=G.cur.indexOf(-1,G.sel+1);if(n<0)n=G.cur.indexOf(-1);G.sel=n<0?G.sel:n;
  rendu();
}
function effacer(){
  if(!saisie())return;
  if(G.cur[G.sel]>=0)G.cur[G.sel]=-1;
  else{let j=G.sel-1;while(j>=0&&G.cur[j]<0)j--;if(j>=0){G.cur[j]=-1;G.sel=j;}}
  rendu();
}
const saisie=()=>!G.fini&&(G.phase==='compose'||(G.phase==='jeu'&&!(G.mode==='cod')));
function valider(){
  if(!saisie()||G.cur.includes(-1))return;
  if(G.phase==='compose'){
    G.secret=G.cur.slice();G.cur=Array(G.k).fill(-1);G.sel=0;
    if(G.mode==='cod'){G.phase='jeu';G.possibles=tousLesCodes(G.k,G.c,G.dbl);rendu();tourOrdi();}
    else{G.phase='voile';G.suite='jeu';rendu();}
    return;
  }
  jouer(G.cur.slice());
}
function jouer(e){
  const m=marque(G.secret,e);
  G.essais.push({e,m});
  G.cur=Array(G.k).fill(-1);G.sel=0;
  if(m[0]===G.k){G.fini=true;G.trouve=true;}
  else if(G.essais.length>=G.r)G.fini=true;
  if(G.fini){
    score[G.codeur]+=G.essais.length+(G.trouve?0:1);
    if(G.mode==='duo')manche++;
    if(window.Profil){
      if(G.mode==='dec')Profil.fin('mastermind',G.trouve?'g':'p',G.trouve?{score:G.essais.length,mieux:'bas',u:'essais',niv:G.k+' pierres, '+G.c+' couleurs'}:{});
      else Profil.fin('mastermind',G.mode==='cod'?(G.trouve?'p':'g'):null);
    }
  }
  rendu();
}
function tourOrdi(){
  if(G.fini||G.mode!=='cod')return;
  const my=gen;
  setTimeout(()=>{
    if(my!==gen||G.fini)return;
    const e=ordiEssai();
    jouer(e);
    G.possibles=G.possibles.filter(s=>{const m=marque(s,e),n=G.essais[G.essais.length-1].m;return m[0]===n[0]&&m[1]===n[1];});
    tourOrdi();
  },G.essais.length?900:500);
}

/* ---------- dessin ---------- */
function ligne(i){
  const e=G.essais[i],cur=G.phase==='jeu'&&!G.fini&&i===G.essais.length;
  const kc=G.k===4?2:3;
  let h=`<div class="ss-row${cur?' cur':''}"><span class="ss-n">${i+1}</span>`;
  for(let j=0;j<G.k;j++){
    const v=e?e.e[j]:cur?G.cur[j]:-1;
    h+=`<button type="button" class="ss-h${cur&&G.mode!=='cod'&&j===G.sel?' sel':''}" data-j="${cur?j:''}" aria-label="${v>=0?GEMS[v].n:'trou vide'}"${cur&&G.mode!=='cod'?'':' tabindex="-1"'}>${v>=0?gem(v):''}</button>`;
  }
  h+=`<span class="ss-k" style="--kc:${kc}" aria-label="${e?e.m[0]+' clé(s) d’or, '+e.m[1]+' clé(s) d’argent':''}">`;
  for(let j=0;j<G.k;j++)h+=`<i class="${e?(j<e.m[0]?'or':j<e.m[0]+e.m[1]?'ar':''):''}"></i>`;
  return h+'</span></div>';
}
function couvercle(){
  const edit=G.phase==='compose';
  const montrer=edit||G.fini||G.mode==='cod';
  let h=`<div class="ss-row ss-lid${edit?' edit':''}"><span class="ss-n">🔒</span>`;
  if(montrer){
    const code=edit?G.cur:G.secret;
    for(let j=0;j<G.k;j++)h+=`<button type="button" class="ss-h${edit&&j===G.sel?' sel':''}" data-j="${edit?j:''}" aria-label="${code[j]>=0?GEMS[code[j]].n:'trou vide'}"${edit?'':' tabindex="-1"'}>${code[j]>=0?gem(code[j]):''}</button>`;
  }else h+=`<span class="ss-cache">Coffre fermé</span>`;
  return h+'<span></span></div>';
}
function statut(){
  if(G.phase==='compose')return G.mode==='cod'?'Composez votre code secret.':nom(G.codeur)+' : composez le code secret.';
  if(G.fini){
    const n=G.essais.length;
    if(G.mode==='dec')return G.trouve?`Coffre ouvert en ${n} essai${n>1?'s':''} !`:'Le coffre reste fermé. Voici le code.';
    if(G.mode==='cod')return G.trouve?`L’ordinateur a trouvé en ${n} essai${n>1?'s':''}.`:'L’ordinateur n’a pas trouvé !';
    return G.trouve?`${nom(decodeur())} ouvre le coffre en ${n} essai${n>1?'s':''}.`:`${nom(decodeur())} n’a pas trouvé : ${nom(G.codeur)} marque un point de plus.`;
  }
  if(G.mode==='cod')return 'L’ordinateur cherche votre code…';
  return (G.mode==='duo'?nom(decodeur())+' : à vous.':'À vous de trouver le code.')+` Essai ${G.essais.length+1} sur ${G.r}.`;
}
function tableau(){
  const lab=G.mode==='duo'?['Joueur 1','Joueur 2']:['Vous','Ordinateur'];
  const role=p=>G.mode==='duo'?(p===G.codeur?'code':'cherche'):'';
  return lab.map((l,p)=>`<div class="pz-pl${!G.fini&&p===(G.phase==='compose'?G.codeur:decodeur())?' on':''}"><span class="pz-dot" style="background:${p?'#c9ced6':'#e0a800'}"></span><span>${l}${role(p)?` <small>(${role(p)})</small>`:''}</span><b>${score[p]}</b></div>`).join('');
}
function rendu(){
  const main=$('ss-main');
  if(G.phase==='voile'){
    const qui=G.suite==='compose'?G.codeur:decodeur();
    main.innerHTML=`<div class="ss-cover"><h3>${nom(qui)} : à vous</h3><p>${G.suite==='compose'
      ?`Passez l’appareil à ${nom(qui)}, qui va composer le code secret. ${nom(1-qui)} ne regarde pas l’écran.`
      :`Le code est caché dans le coffre. Passez l’appareil à ${nom(qui)}, qui doit le retrouver en ${G.r} essais au plus.`}</p><button class="btn" id="ss-go">Je suis ${nom(qui)}</button></div>`;
    $('ss-go').onclick=()=>{G.phase=G.suite;rendu();};
  }else{
    const pal=saisie();
    let h=`<div class="ss-board" style="--n:${G.r};--k:${G.k}">${couvercle()}`;
    for(let i=0;i<G.r;i++)h+=ligne(i);
    h+='</div>';
    if(pal||G.phase==='compose'){
      h+=`<div class="ss-pal" role="group" aria-label="Pierres">${GEMS.slice(0,G.c).map((g,i)=>`<button type="button" data-c="${i}" aria-label="${g.n} (touche ${i+1})">${gem(i)}</button>`).join('')}</div>
      <div class="ss-act"><button class="btn alt" id="ss-del">Effacer</button><button class="btn" id="ss-ok"${G.cur.includes(-1)?' disabled':''}>${G.phase==='compose'?'Fermer le coffre':'Proposer'}</button></div>`;
    }else if(G.fini&&G.mode==='duo'){
      h+=`<div class="ss-act"><button class="btn" id="ss-next">Manche suivante : les rôles s’échangent</button></div>`;
    }
    main.innerHTML=h;
    for(const b of main.querySelectorAll('.ss-pal button'))b.onclick=()=>poser(+b.dataset.c);
    for(const b of main.querySelectorAll('.ss-h[data-j]:not([data-j=""])'))b.onclick=()=>{const j=+b.dataset.j;if(G.sel===j&&G.cur[j]>=0)G.cur[j]=-1;G.sel=j;rendu();};
    if($('ss-del'))$('ss-del').onclick=effacer;
    if($('ss-ok'))$('ss-ok').onclick=valider;
    if($('ss-next'))$('ss-next').onclick=nouvelle;
  }
  $('ss-status').textContent=G.phase==='voile'?'Écran caché':statut();
  $('ss-score').innerHTML=tableau();
  $('ss-tot').textContent=G.mode==='duo'?'Le codeur marque un point par essai du décodeur, plus un s’il n’est pas trouvé. Jouez un nombre pair de manches.'
    :'Chacun marque un point par essai que l’autre a dû faire pour trouver son code.';
}

root.innerHTML=`<div class="ss-wrap">
  <div class="ss-main" id="ss-main"></div>
  <div class="ss-side">
    <div class="q-status" id="ss-status" aria-live="polite"></div>
    <div class="pz-score" id="ss-score"></div>
    <p class="ss-tot" id="ss-tot"></p>
    <div class="ctl"><button class="btn" id="ss-new">Nouvelle<span class="pz-l"> partie</span></button></div>
    <div class="ctl">
      <select id="ss-mode" aria-label="Mode de jeu"><option value="dec">Je cherche le code de l’ordinateur</option><option value="cod">L’ordinateur cherche mon code</option><option value="duo">À deux sur cet écran</option></select>
    </div>
    <div class="ctl">
      <select id="ss-fmt" aria-label="Taille du code"><option value="c">4 pierres, 6 couleurs, 10 essais</option><option value="g">5 pierres, 8 couleurs, 12 essais</option></select>
      <select id="ss-dbl" aria-label="Doublons"><option value="1">Doublons permis</option><option value="0">Sans doublon</option></select>
    </div>
    <p class="q-legend">Touchez une pierre pour la poser dans le trou en surbrillance, puis « Proposer ». Clé d’or : bonne pierre à la bonne place. Clé d’argent : bonne pierre à une autre place. Au clavier : chiffres 1 à 8, Retour arrière, Entrée.</p>
  </div>
</div>`;
$('ss-new').onclick=()=>{if(G&&G.mode==='duo'&&!G.fini&&G.phase!=='voile'&&G.phase!=='compose')manche++;nouvelle();};
for(const id of['ss-mode','ss-fmt','ss-dbl'])$(id).onchange=()=>{score={0:0,1:0};manche=0;nouvelle();};
document.addEventListener('keydown',e=>{
  if(!G||document.getElementById('v-mastermind').hidden)return;
  if(e.target.closest&&e.target.closest('input,select,textarea'))return;
  if(/^[1-8]$/.test(e.key)&&+e.key<=G.c){poser(+e.key-1);e.preventDefault();}
  else if(e.key==='Backspace'){effacer();e.preventDefault();}
  else if(e.key==='Enter'&&saisie()&&!e.target.closest('button')){valider();e.preventDefault();}
});
let started=false;
window.addEventListener('view',e=>{if(e.detail==='mastermind'&&!started){started=true;nouvelle();}});
if(location.hash.slice(1).split('/')[0]==='mastermind'){started=true;nouvelle();}
}
