{
/* 421 : trois dés, 21 jetons, une charge puis une décharge.
   Contre un à sept ordinateurs, ou à plusieurs (2 à 8) sur le même écran. */
const root=document.getElementById('qv-app');
const VUE='421',TOTAL=21;
const st=document.createElement('style');
st.textContent=`
.qv-wrap{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:clamp(16px,3vw,36px);align-items:start}
.qv-tray{position:relative;background:#1d5c45;border-radius:20px;padding:clamp(16px,3vw,28px) clamp(16px,4vw,40px);box-shadow:inset 0 0 0 7px #143f30,0 14px 24px -12px #0006;margin-bottom:12px}
.qv-pot{position:absolute;top:10px;right:14px;color:#e8f5ee;font-weight:800;font-size:14px;display:flex;align-items:center;gap:6px}
.qv-pot[hidden]{display:none!important}
.qv-who{color:#e8f5ee;font:800 clamp(17px,2.4vw,22px) "Baloo 2",sans-serif;margin:0 0 10px;min-height:1.3em;padding-right:90px}
.qv-dice{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(10px,3vw,26px);max-width:420px;margin:0 auto}
.qv-die{appearance:none;border:0;background:none;padding:0;cursor:pointer;border-radius:18px;transition:transform .2s;touch-action:manipulation}
.qv-die svg{display:block;width:100%;height:auto}
.qv-face{fill:#fffdf7;stroke:#0003;stroke-width:2}
.qv-pip{fill:#1a1a22}.qv-pip.r{fill:#c1121f}
.qv-die.held{transform:translateY(-8px)}
.qv-die.held .qv-face{fill:#ffe08a;stroke:#ffb400;stroke-width:5}
.qv-die:disabled{cursor:default}
.qv-dice.roll .qv-die.fresh{animation:qv-roll .45s ease-out}
@keyframes qv-roll{0%{transform:rotate(-200deg) scale(.6)}70%{transform:rotate(12deg) scale(1.05)}100%{transform:none}}
.qv-combo{color:#fff;text-align:center;font:800 clamp(16px,2.2vw,20px) "Baloo 2",sans-serif;margin:12px 0 0;min-height:1.3em}
.qv-combo small{font:600 14px Nunito,sans-serif;color:#cfe8dc;margin-left:6px}
.qv-act{margin-bottom:6px}.qv-left{font-weight:800;color:var(--mut)}
.qv-side{background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:6px 10px}
.qv-side table{font-size:15px;width:100%}
.qv-side th,.qv-side td{padding:4px 6px;vertical-align:middle}
.qv-side tr.on td{background:color-mix(in srgb,#1d5c45 14%,transparent)}
.qv-side tr.on td:first-child{box-shadow:inset 4px 0 0 #1d5c45}
.qv-side tr.out td{color:var(--mut)}
.qv-side tr.lose td{background:color-mix(in srgb,#c1121f 14%,transparent)}
.qv-side tr.win td{background:color-mix(in srgb,#2a9d8f 18%,transparent)}
.qv-side td.c{font-weight:800;white-space:nowrap}
.qv-chips{display:inline-flex;flex-wrap:wrap;gap:2px;max-width:150px;vertical-align:middle;margin-right:6px}
.qv-chip{width:9px;height:9px;border-radius:50%;background:#c1121f;box-shadow:inset 0 0 0 2px #fff8}
.qv-pot .qv-chip{background:#ffd166}
.qv-n{font:800 17px "Baloo 2",sans-serif}
.qv-log{margin:8px 0 2px;padding-left:18px;font-size:14px;color:var(--mut);max-height:9.5em;overflow:auto}
.qv-log li:first-child{color:var(--fg,inherit);font-weight:700}
.qv-side td:first-child{white-space:nowrap}
.qv-side td.n{white-space:nowrap}
@media(min-width:761px),(max-height:520px){.view.jeu .qv-wrap{grid-template-columns:minmax(0,1.2fr) minmax(220px,1fr);gap:14px}}
@media(max-width:760px){.qv-wrap{grid-template-columns:minmax(0,1fr)}.qv-chips{display:none}.qv-pot{position:static;justify-content:flex-end;margin:-4px 0 4px}.qv-who{padding-right:0}.qv-side table{font-size:14px}.qv-side small{display:none}}
.view.jeu .qv-dice{max-width:min(420px,calc((100svh - 220px)*1.6))}
`;
document.head.append(st);
root.innerHTML=`<div class="qv-wrap">
  <div class="qv-main">
    <div class="q-status" id="qv-status" aria-live="polite"></div>
    <div class="qv-tray">
      <div class="qv-pot" id="qv-pot"></div>
      <p class="qv-who" id="qv-who"></p>
      <div class="qv-dice" id="qv-dice"></div>
      <p class="qv-combo" id="qv-combo"></p>
    </div>
    <div class="ctl qv-act">
      <button class="btn" id="qv-roll">Lancer les dés</button>
      <button class="btn alt" id="qv-stop" hidden>Garder ce coup</button>
      <button class="btn" id="qv-next" hidden>Manche suivante</button>
      <span class="qv-left" id="qv-left"></span>
    </div>
    <p class="q-legend">Charge : un seul lancer chacun, le plus petit prend des jetons au pot. Décharge : le premier joueur lance jusqu’à trois fois, les autres pas plus que lui ; touchez un dé pour le garder. Le plus fort donne des jetons au plus faible. Celui qui finit avec les 21 jetons a perdu.</p>
    <div class="ctl" style="margin-top:12px">
      <select id="qv-mode" aria-label="Adversaires"><option value="ia">Contre l'ordinateur</option><option value="duo">À plusieurs sur cet écran</option></select>
      <select id="qv-n" aria-label="Nombre de joueurs">${[2,3,4,5,6,7,8].map(n=>`<option value="${n}"${n===4?' selected':''}>${n} joueurs</option>`).join('')}</select>
      <button class="btn alt" id="qv-new">Nouvelle partie</button>
    </div>
  </div>
  <div class="qv-side"><table id="qv-table"></table><ol class="qv-log" id="qv-log"></ol></div>
</div>`;
const $=id=>document.getElementById(id);
const PIPS={1:[[50,50]],2:[[28,28],[72,72]],3:[[28,28],[50,50],[72,72]],4:[[28,28],[72,28],[28,72],[72,72]],5:[[28,28],[72,28],[50,50],[28,72],[72,72]],6:[[28,26],[72,26],[28,50],[72,50],[28,74],[72,74]]};
const dieSvg=v=>`<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="4" width="92" height="92" rx="18" class="qv-face"/>${v?PIPS[v].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${v===1?13:9}" class="qv-pip${v===1?' r':''}"/>`).join(''):''}</svg>`;
const chips=(n,max=TOTAL)=>`<span class="qv-chips" aria-hidden="true">${'<i class="qv-chip"></i>'.repeat(Math.min(n,max))}</span>`;

/* ---------- combinaisons ---------- */
const NOMS={1:'as',2:'deux',3:'trois',4:'quatre',5:'cinq',6:'six'};
function combo(d){
  const s=[...d].sort((a,b)=>b-a),[a,b,c]=s,k=''+a+b+c;
  if(k==='421')return{f:1000,v:10,n:'421'};
  if(k==='111')return{f:900,v:7,n:'Trois as'};
  if(b===1&&c===1)return{f:800+2*a,v:a,n:`Deux as et un ${a}`};
  if(a===b&&b===c)return{f:799+2*a,v:a,n:`Brelan de ${NOMS[a]}`};
  if(a===b+1&&b===c+1)return{f:700+a,v:2,n:`Suite ${a}-${b}-${c}`};
  if(k==='221')return{f:100*a+10*b+c,v:1,n:'Nénette'};
  return{f:100*a+10*b+c,v:1,n:`${a}-${b}-${c}`};
}
const jet=n=>n+' jeton'+(n>1?'s':'');
/* force d'un lancer unique : P(un lancer au hasard fait strictement mieux) */
const ALL=[];for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)for(let c=1;c<=6;c++)ALL.push(combo([a,b,c]).f);
const MIEUX={};for(const f of new Set(ALL))MIEUX[f]=ALL.filter(x=>x>f).length/216;

/* ---------- ordinateur ---------- */
/* utilité d'un résultat final r pour le joueur, d'après les coups déjà joués de la manche et le nombre de joueurs qui restent */
function utilite(r,ctx){
  const {faits,reste,charge}=ctx,q=Math.min(.97,MIEUX[r.f]*1.15+.03);
  let pDernier,pPremier;
  if(!faits.length){pDernier=Math.pow(q,reste);pPremier=Math.pow(1-q,reste);}
  else{
    const w=Math.min(...faits.map(x=>x.f)),b=Math.max(...faits.map(x=>x.f));
    pDernier=r.f<w?1-(1-Math.pow(q,reste))*.85:r.f===w?.5:0;
    pPremier=r.f>b?Math.pow(1-q,reste):0;
  }
  const enjeu=Math.max(2,...ctx.faits.map(x=>x.v),r.v);
  return (charge?0:pPremier*r.v*.8)-pDernier*enjeu;
}
function esperance(d,held,left,ctx,memo){
  /* valeur de la main d avec left relances possibles : max(s'arrêter, meilleure relance) */
  const key=[...d].sort().join('')+left;
  if(memo[key]!=null)return memo[key];
  let best=utilite(combo(d),ctx);
  if(left>0)for(let m=0;m<7;m++)best=Math.max(best,relance(d,m,left,ctx,memo));
  return memo[key]=best;
}
function relance(d,m,left,ctx,memo){
  /* m : dés gardés (bits) ; les autres sont relancés */
  const libres=[0,1,2].filter(i=>!(m&1<<i)),n=libres.length;
  let tot=0,cnt=0;const r=Array(n).fill(1);
  for(;;){
    const e=[...d];libres.forEach((i,j)=>e[i]=r[j]);
    tot+=esperance(e,null,left-1,ctx,memo);cnt++;
    let i=0;while(i<n&&r[i]===6){r[i]=1;i++;}
    if(i===n)break;r[i]++;
  }
  return tot/cnt;
}
function choixIA(){
  /* renvoie null pour s'arrêter, sinon le masque des dés gardés */
  const left=G.limite-G.lancers;if(left<=0)return null;
  const ctx={faits:Object.values(G.res).map(x=>x.c),reste:G.ordre.length-G.ti-1,charge:G.phase==='charge'},memo={};
  let best=null,bv=utilite(combo(G.des),ctx)+.02;
  for(let m=0;m<7;m++){const v=relance(G.des,m,left,ctx,memo);if(v>bv){bv=v;best=m;}}
  return best;
}

/* ---------- partie ---------- */
let G=null,busy=0;
function newGame(){
  clearTimeout(busy);
  const mode=$('qv-mode').value,n=+$('qv-n').value;
  const players=[];
  for(let i=0;i<n;i++)players.push({
    name:mode==='duo'?'Joueur '+(i+1):i===0?'Vous':n===2?'Ordinateur':'Ordi '+i,
    ai:mode==='ia'&&i>0,j:0,out:false,rang:0
  });
  G={players,mode,phase:'charge',pot:TOTAL,log:[],etape:'jeu',sortis:0,perdant:-1,dernier:null};
  manche(Math.random()*n|0);
}
const actifs=()=>G.players.map((p,i)=>i).filter(i=>!G.players[i].out);
function manche(dep,barre){
  /* dep : premier joueur ; barre : liste des joueurs à départager (un seul lancer chacun) */
  const a=barre||actifs(),k=Math.max(0,a.indexOf(dep));
  G.ordre=a.slice(k).concat(a.slice(0,k));
  G.barre=!!barre;
  if(!barre){G.res={};G.mancheRes=null;}
  else G.resBarre={};
  G.limite=G.phase==='charge'||barre?1:3;
  G.ti=0;G.etape='jeu';
  tour();
}
const resCourant=()=>G.barre?G.resBarre:G.res;
function tour(){
  G.cur=G.ordre[G.ti];G.des=[0,0,0];G.held=[false,false,false];G.lancers=0;
  render();suite();
}
function lancer(){
  if(G.etape!=='jeu'||G.lancers>=G.limite)return;
  G.des=G.des.map((v,i)=>G.held[i]&&G.lancers?v:1+(Math.random()*6|0));
  G.lancers++;
  render(true);
  const t=$('qv-dice');t.classList.remove('roll');void t.offsetWidth;t.classList.add('roll');
  if(G.lancers>=G.limite&&!G.players[G.cur].ai){clearTimeout(busy);busy=setTimeout(arret,900);}
}
function garder(i){const p=G.players[G.cur];if(G.etape!=='jeu'||p.ai||!G.lancers||G.lancers>=G.limite)return;G.held[i]=!G.held[i];render();}
function arret(){
  if(G.etape!=='jeu'||!G.lancers)return;
  clearTimeout(busy);
  const c=combo(G.des);
  resCourant()[G.cur]={c,d:[...G.des].sort((a,b)=>b-a),l:G.lancers};
  /* le premier joueur de la décharge fixe le nombre de lancers des autres */
  if(G.ti===0&&!G.barre&&G.phase==='decharge')G.limite=G.lancers;
  G.ti++;
  if(G.ti<G.ordre.length)tour();else bilan();
}
function bilan(){
  const R=resCourant(),ids=G.ordre;
  const fs=ids.map(i=>R[i].c.f),min=Math.min(...fs);
  const bas=ids.filter(i=>R[i].c.f===min);
  if(!G.barre){
    const max=Math.max(...fs);
    G.meilleur=ids.find(i=>R[i].c.f===max);
    G.mise=R[G.meilleur].c.v;
  }
  if(bas.length>1){
    /* égalité pour la dernière place : on « barre », un lancer chacun entre les ex aequo */
    G.etape='barre';G.aBarrer=bas;
    G.msg=`${bas.map(i=>G.players[i].name).join(', ')} sont à égalité en bas : on barre, un lancer chacun.`;
    render();
    clearTimeout(busy);
    busy=setTimeout(()=>{if(G.etape==='barre')manche(bas[0],bas);},bas.some(i=>!G.players[i].ai)?1600:1300);
    return;
  }
  const L=bas[0],perd=G.players[L];
  let n,txt;
  const best=G.res[G.meilleur].c;
  if(G.phase==='charge'){
    n=Math.min(G.mise,G.pot);G.pot-=n;perd.j+=n;
    txt=`${perd.name} ${perd.name==='Vous'?'prenez':'prend'} ${jet(n)} au pot (meilleur coup : ${best.n} de ${G.players[G.meilleur].name}).`;
  }else{
    /* le meilleur coup donne ; s'il est aussi le perdant (tous à égalité), un autre ex aequo donne à sa place */
    let w=G.meilleur;
    if(w===L)w=G.ordre.find(i=>i!==L&&G.res[i].c.f===G.res[L].c.f&&G.players[i].j>0);
    const g=G.players[w];
    n=Math.min(G.mise,g.j);g.j-=n;perd.j+=n;
    txt=`${g.name} ${g.name==='Vous'?'donnez':'donne'} ${jet(n)} à ${perd.name==='Vous'?'vous':perd.name} (${best.n} contre ${G.res[L]?G.res[L].c.n:'la barre'}).`;
  }
  G.dernier=L;
  G.log.unshift(txt);
  /* fin de la charge, sorties, fin de partie */
  let fin='';
  if(G.phase==='charge'&&G.pot===0){
    G.phase='decharge';
    const z=G.players.filter(p=>!p.out&&p.j===0);
    for(const p of z){p.out=true;p.rang=++G.sortis;}
    fin=' Le pot est vide : la décharge commence.'+(z.length?` ${z.map(p=>p.name).join(', ')} ${z.length>1?'n’ont':(z[0].name==='Vous'?'n’avez':'n’a')} aucun jeton et ${z.length>1?'sortent':(z[0].name==='Vous'?'sortez':'sort')} gagnant${z.length>1?'s':''}.`:'');
  }else if(G.phase==='decharge'){
    for(const p of G.players)if(!p.out&&p.j===0){p.out=true;p.rang=++G.sortis;fin+=` ${p.name} ${p.name==='Vous'?'n’avez plus de jetons : vous sortez':'n’a plus de jetons et sort'}.`;}
  }
  const reste=actifs();
  if(G.phase==='decharge'&&reste.length===1){
    G.perdant=reste[0];G.etape='fin';
    const p=G.players[reste[0]];
    G.msg=`${txt}${fin} Partie terminée : ${p.name==='Vous'?'vous gardez les 21 jetons et perdez':p.name+' garde les 21 jetons et perd'}.`;
    G.log.unshift(`Partie terminée : ${p.name==='Vous'?'vous perdez':p.name+' perd'}.`);
    if(window.Profil)Profil.fin('421',G.players.some(q=>q.name==='Vous')?(p.name==='Vous'?'p':'g'):null);
  }else{
    G.etape='bilan';G.msg=txt+fin;
  }
  render();
  if(G.etape==='bilan'&&!G.players.some(p=>!p.ai&&!p.out)){clearTimeout(busy);busy=setTimeout(suivante,2200);}
}
function suivante(){
  if(G.etape!=='bilan')return;
  clearTimeout(busy);
  /* le perdant de la manche commence la suivante */
  let d=G.dernier;if(G.players[d].out)d=actifs()[0];
  manche(d);
}
function suite(){
  const p=G.players[G.cur];if(G.etape!=='jeu'||!p.ai)return;
  const step=()=>{
    if(G.etape!=='jeu'||G.players[G.cur]!==p)return;
    if(G.lancers===0){lancer();busy=setTimeout(step,800);return;}
    const m=choixIA();
    if(m==null){arret();return;}
    G.held=[0,1,2].map(i=>!!(m&1<<i));render();
    busy=setTimeout(()=>{lancer();busy=setTimeout(step,800);},500);
  };
  busy=setTimeout(step,G.phase==='charge'||G.barre?450:650);
}

/* ---------- affichage ---------- */
function render(rolled){
  const p=G.players[G.cur],jeu=G.etape==='jeu',human=jeu&&!p.ai;
  const tray=$('qv-dice');tray.innerHTML='';
  G.des.forEach((v,i)=>{
    const b=document.createElement('button');b.type='button';
    b.className='qv-die'+(G.held[i]&&G.lancers&&jeu?' held':'')+(rolled&&!G.held[i]?' fresh':'');
    b.innerHTML=dieSvg(v);b.disabled=!human||!G.lancers||G.lancers>=G.limite;
    b.setAttribute('aria-label',v?`Dé ${i+1} : ${v}${G.held[i]?', gardé':''}`:'Dé pas encore lancé');
    b.setAttribute('aria-pressed',!!G.held[i]);
    b.onclick=()=>garder(i);tray.appendChild(b);
  });
  const c=G.lancers?combo(G.des):null;
  $('qv-combo').innerHTML=c?`${c.n}<small>${c.v>1?'vaut '+jet(c.v):'1 jeton'}</small>`:'';
  const pot=$('qv-pot');pot.hidden=G.phase!=='charge';
  pot.innerHTML=`Pot ${chips(G.pot)}<span class="qv-n">${G.pot}</span>`;
  const phase=G.barre?'Barre':G.phase==='charge'?'Charge':'Décharge';
  $('qv-who').textContent=G.etape==='fin'?'Fin de la partie':`${phase} · ${p.name==='Vous'?'à vous':p.name}`;
  /* boutons */
  $('qv-roll').hidden=!jeu;
  $('qv-roll').disabled=!human||G.lancers>=G.limite;
  $('qv-roll').textContent=G.lancers===0||G.limite===1?'Lancer les dés':'Relancer';
  $('qv-stop').hidden=!jeu||G.limite===1;
  $('qv-stop').disabled=!human||!G.lancers||G.lancers>=G.limite;
  $('qv-next').hidden=G.etape!=='bilan';
  const left=G.limite-G.lancers;
  $('qv-left').textContent=!jeu?'':G.limite===1?'Un seul lancer':left>0?(left===G.limite?`${G.limite} lancer${G.limite>1?'s':''} au plus`:`${left} lancer${left>1?'s':''} restant${left>1?'s':''}`):'';
  /* tableau des joueurs */
  const R=G.res,RB=G.barre?G.resBarre:null;
  let h='<thead><tr><th>Joueur</th><th>Jetons</th><th>Coup</th></tr></thead><tbody>';
  G.players.forEach((q,i)=>{
    const r=RB&&RB[i]?RB[i]:R[i];
    const cls=i===G.perdant?' lose':q.out?' out win':jeu&&i===G.cur?' on':'';
    const coup=r?`${r.d.join('')} <small>${r.c.n===r.d.join('-')?'':r.c.n}</small>`:q.out?'Sorti':jeu&&G.ordre.includes(i)?'…':'';
    h+=`<tr class="${cls.trim()}"><td>${q.name}</td><td class="n">${chips(q.j)}<span class="qv-n">${q.j}</span></td><td class="c">${coup}</td></tr>`;
  });
  $('qv-table').innerHTML=h+'</tbody>';
  $('qv-log').innerHTML=G.log.slice(0,12).map(t=>`<li>${t}</li>`).join('');
  /* message */
  let msg;
  if(G.etape==='fin'||G.etape==='bilan'||G.etape==='barre')msg=G.msg;
  else if(p.ai)msg=`${p.name} lance…`;
  else{
    const who=p.name==='Vous'?'À vous':`À ${p.name}`;
    if(G.barre)msg=`${who} : lancer de barre, le plus petit prend les jetons.`;
    else if(G.phase==='charge')msg=`${who} : un lancer. Le plus petit coup prend au pot autant de jetons que vaut le meilleur.`;
    else if(G.ti===0)msg=`${who} de mener : jusqu’à trois lancers, les autres n’auront pas plus de lancers que vous.`;
    else msg=`${who} : ${G.limite} lancer${G.limite>1?'s':''} au plus. Battez le plus faible pour ne pas prendre de jetons.`;
  }
  $('qv-status').textContent=msg;
}
$('qv-roll').onclick=lancer;
$('qv-stop').onclick=arret;
$('qv-next').onclick=suivante;
$('qv-new').onclick=newGame;
$('qv-mode').onchange=newGame;
$('qv-n').onchange=newGame;
document.addEventListener('keydown',e=>{
  if(!G||location.hash.slice(1).split('/')[0]!==VUE||e.target.closest('input,select,textarea,button'))return;
  if(e.key===' '||e.key==='Enter'){
    if(G.etape==='bilan')suivante();else if(!$('qv-roll').disabled&&!$('qv-roll').hidden)lancer();
    e.preventDefault();
  }else if(/^[1-3]$/.test(e.key))garder(+e.key-1);
  else if(e.key==='g'&&!$('qv-stop').disabled&&!$('qv-stop').hidden)arret();
});
let started=false;
window.addEventListener('view',e=>{if(e.detail===VUE&&!started){started=true;newGame();}});
if(location.hash.slice(1).split('/')[0]===VUE&&!started){started=true;newGame();}
}
