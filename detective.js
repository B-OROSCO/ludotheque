{
/* Détective : jeu original d'enquête par hypothèses, dans l'esprit de Cluedo (fiche #cluedo, préfixe dt-).
   Le Saphir des Glycines a disparu : qui l'a dérobé, avec quel objet, et dans quelle pièce du manoir ?
   2 à 6 enquêteurs, chacun humain ou ordinateur (facile ou malin), sur un même écran avec écran caché entre humains.
   Cartes : 0-5 suspects, 6-11 objets, 12-20 pièces (pièce r = carte 12+r, plan 3×3 lu ligne par ligne).
   Le carnet de chaque joueur est recalculé à partir de ce qu'il sait (solve) : ses cartes, les cartes qu'on lui a montrées,
   les « je n'ai rien » publics, et (déductions complètes) les « montre une carte à un autre » et la taille des mains. */
const css=`
.dt-wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,340px);gap:clamp(12px,2vw,22px);align-items:start}
.dt-plan{width:100%;max-width:640px;margin:0 auto;display:block}
.dt-plan svg{display:block;width:100%;height:auto;border-radius:16px;box-shadow:0 4px 0 #0003}
.dt-room rect.f{transition:filter .2s}
.dt-room.ok{cursor:pointer}
.dt-room.ok rect.h{stroke:#ffd23f;stroke-width:5;stroke-dasharray:10 6;animation:dt-d 1s linear infinite}
.dt-room.ok:hover rect.f{filter:brightness(1.12)}
@keyframes dt-d{to{stroke-dashoffset:-32}}
.dt-pan{display:flex;flex-direction:column;gap:10px;min-width:0}
.dt-box{background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:10px 12px}
.dt-tour{display:flex;align-items:center;gap:8px;font:800 19px/1.2 "Baloo 2",sans-serif}
.dt-pi{display:inline-grid;place-items:center;width:1.5em;height:1.5em;border-radius:50%;color:#fff;font:800 12px/1 Nunito,sans-serif;flex:none;box-shadow:inset 0 -2px 0 #0004;vertical-align:middle}
.dt-act h4{margin:0 0 6px;font:800 17px/1.2 "Baloo 2",sans-serif}
.dt-act .dt-t{margin:0 0 8px;font-size:14px;color:var(--mut)}
.dt-ch{display:flex;flex-wrap:wrap;gap:5px;margin:0 0 8px}
.dt-ch button{display:inline-flex;align-items:center;gap:5px;border:2px solid var(--line);background:var(--panel);color:var(--ink);border-radius:999px;padding:3px 10px 3px 4px;min-height:36px;font:700 13.5px/1.1 Nunito,sans-serif;cursor:pointer}
.dt-ch button.on{border-color:var(--ink);background:light-dark(#fff3c4,#4a3f12)}
.dt-ch button.x{opacity:.5;text-decoration:line-through}
.dt-ch button .i{font-size:17px;width:1.4em;text-align:center}
.dt-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.dt-row .btn{padding:8px 14px;min-height:40px}
.dt-k{display:inline-flex;align-items:center;gap:6px;border-radius:10px;padding:4px 9px 4px 5px;font:800 13.5px/1.15 Nunito,sans-serif;background:var(--panel);border:1px solid var(--line);border-left:5px solid var(--c,#888);white-space:nowrap}
.dt-k .i{font-size:18px}
.dt-big{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:8px 0}
.dt-big .dt-k{font-size:17px;padding:10px 14px 10px 8px;border-left-width:8px}
.dt-big .dt-k .i{font-size:28px}
.dt-hand{display:flex;flex-wrap:wrap;gap:5px}
.dt-tabs{display:flex;gap:6px}
.dt-tabs button{flex:1;border:2px solid var(--line);background:var(--panel);color:var(--ink);border-radius:999px;min-height:38px;font:800 14px Nunito,sans-serif;cursor:pointer}
.dt-tabs button.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.dt-log{list-style:none;margin:0;padding:0;font-size:13.5px;max-height:11em;overflow:auto}
.dt-log li{padding:3px 0;border-bottom:1px dashed var(--line)}.dt-log li:last-child{border:0}
.dt-log b.n{color:#c8102e}.dt-log b.y{color:#2e7d32}
.dt-nb{width:100%;border-collapse:collapse;font-size:13px}
.dt-nb th,.dt-nb td{padding:2px 3px;border-bottom:1px solid var(--line);text-align:center}
.dt-nb td.c{text-align:left;white-space:nowrap;max-width:11em;overflow:hidden;text-overflow:ellipsis}
.dt-nb tr.g th{text-align:left;font:800 13px "Baloo 2",sans-serif;padding-top:6px;color:var(--mut)}
.dt-nb tr.x td.c{text-decoration:line-through;opacity:.5}
.dt-nb tr.e td{background:light-dark(#fff1b8,#4a3f12);font-weight:800}
.dt-nb td.m{cursor:pointer;min-width:1.8em;font-weight:800;user-select:none}
.dt-nb td.m:hover{background:var(--panel)}
.dt-nb .y{color:#2e7d32}.dt-nb .n{color:light-dark(#9a9aa5,#6b6c78)}.dt-nb .q{color:#d97706}.dt-nb .u{color:var(--ink)}
.dt-cover{display:grid;place-items:center;text-align:center;align-content:center;gap:10px;min-height:min(60svh,420px);background:var(--bg);border:1px solid var(--line);border-radius:20px;padding:20px}
.dt-cfg{display:grid;gap:8px;max-width:560px;margin:0 auto;text-align:left;width:100%}
.dt-pl{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.dt-pl input{flex:1;min-width:8em;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font:700 15px Nunito,sans-serif}
.dt-pl select,.dt-cfg select{padding:8px;border-radius:10px}
.dt-env{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
#dt-status{margin:0;font-weight:800}
@media(max-width:900px){.dt-wrap{grid-template-columns:minmax(0,1fr)}.dt-plan{max-width:560px}}
@media(max-width:520px){.dt-ch button{font-size:12.5px;padding:2px 8px 2px 3px;min-height:34px}.dt-k{font-size:12.5px}}`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));

/* ---------- les cartes ---------- */
const SUS=[['Baronne Grenat','#9b2226','G'],['Docteur Ardoise','#5c6f82','A'],['Mademoiselle Mimosa','#d4a20f','M'],['Capitaine Sauge','#4f8a3a','S'],['Maître Lilas','#8e6cc0','L'],['Madame Corail','#e8673f','C']];
const OBJ=[['le passe-partout','🗝️'],['la lampe de poche','🔦'],['la fiole de somnifère','🧪'],['le parapluie','☂️'],['l’aimant','🧲'],['le chat dressé','🐈']];
/* pièces : nom, article, icône, couleur du sol */
const PIE=[['Bibliothèque','la bibliothèque','📚','#7a5230'],['Observatoire','l’observatoire','🔭','#2f3e63'],['Serre','la serre','🌿','#3f7a4a'],
  ['Salon de musique','le salon de musique','🎻','#8a3b4f'],['Grand hall','le grand hall','🏛️','#6b6253'],['Cuisine','la cuisine','🍳','#a0662a'],
  ['Chapelle','la chapelle','🕯️','#56496e'],['Atelier de peinture','l’atelier de peinture','🎨','#2a7a78'],['Cave à vin','la cave à vin','🍷','#5a2a2e']];
const NC=21,cat=c=>c<6?0:c<12?1:2,CATS=[[0,1,2,3,4,5],[6,7,8,9,10,11],[12,13,14,15,16,17,18,19,20]];
const PASS={0:8,8:0,2:6,6:2};
const voisins=r=>{const x=r%3,y=r/3|0,v=[];if(x>0)v.push(r-1);if(x<2)v.push(r+1);if(y>0)v.push(r-3);if(y<2)v.push(r+3);if(r in PASS)v.push(PASS[r]);return v;};
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
const nomC=c=>c<6?SUS[c][0]:c<12?cap(OBJ[c-6][0]):PIE[c-12][0];
const icoC=c=>c<6?`<span class="dt-pi" style="background:${SUS[c][1]}">${SUS[c][2]}</span>`:`<span class="i">${c<12?OBJ[c-6][1]:PIE[c-12][2]}</span>`;
const colC=c=>c<6?SUS[c][1]:c<12?'#6b6c78':PIE[c-12][3];
const carte=c=>`<span class="dt-k" style="--c:${colC(c)}">${icoC(c)}${nomC(c)}</span>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const pick=a=>a[Math.random()*a.length|0];

const root=document.getElementById('dt-app');
const $=id=>document.getElementById(id);
const CLE='ludo-detective-reglages';
let R={n:4,types:['h','i','i','i','i','i'],noms:['Vous','','','','',''],niv:2,libre:false,carnet:'base'};
try{Object.assign(R,JSON.parse(localStorage.getItem(CLE))||{});}catch(e){}
const garder=()=>{try{localStorage.setItem(CLE,JSON.stringify(R));}catch(e){}};
let G=null,T=null,onglet='enq';

/* ---------- réglages ---------- */
function menu(){
  clearTimeout(T);G=null;
  let rows='';
  for(let i=0;i<R.n;i++){
    const s=SUS[i];
    rows+=`<div class="dt-pl"><span class="dt-pi" style="background:${s[1]}" title="${s[0]}">${s[2]}</span>
      <select data-t="${i}" aria-label="Joueur ${i+1}"><option value="h"${R.types[i]==='h'?' selected':''}>Humain</option><option value="i"${R.types[i]!=='h'?' selected':''}>Ordinateur</option></select>
      <input data-n="${i}" maxlength="16" value="${esc(R.types[i]==='h'?(R.noms[i]||(i?'Joueur '+(i+1):'Vous')):s[0])}" ${R.types[i]==='h'?'':'disabled'} aria-label="Nom du joueur ${i+1}"></div>`;
  }
  root.innerHTML=`<div class="dt-cover"><h3>Détective</h3>
  <p style="max-width:56ch;margin:0">Le Saphir des Glycines a disparu pendant la soirée au manoir. Trois cartes sont cachées dans l’enveloppe : <b>qui</b> l’a dérobé, <b>avec quel objet</b>, et <b>dans quelle pièce</b>. Allez de pièce en pièce, faites vos hypothèses, notez les cartes qu’on vous montre, et soyez le premier à porter la bonne accusation.</p>
  <div class="dt-cfg">
    <div class="ctl"><label>Enquêteurs <select id="dt-n">${[2,3,4,5,6].map(k=>`<option${k===R.n?' selected':''}>${k}</option>`).join('')}</select></label>
    <label>Ordinateurs <select id="dt-niv"><option value="1"${R.niv===1?' selected':''}>faciles</option><option value="2"${R.niv!==1?' selected':''}>malins</option></select></label></div>
    ${rows}
    <div class="ctl"><label>Déplacement <select id="dt-dep"><option value="v">pièce voisine ou passage secret</option><option value="l"${R.libre?' selected':''}>n’importe quelle pièce</option></select></label>
    <label>Carnet <select id="dt-car"><option value="base">notes de base</option><option value="aide"${R.carnet==='aide'?' selected':''}>déductions complètes</option><option value="main"${R.carnet==='main'?' selected':''}>à remplir soi-même</option></select></label></div>
  </div>
  <div class="dt-row" style="justify-content:center"><button class="btn" id="dt-go">Commencer l’enquête</button></div></div>`;
  const lire=()=>{R.niv=+$('dt-niv').value;R.libre=$('dt-dep').value==='l';R.carnet=$('dt-car').value;
    for(const s of root.querySelectorAll('[data-t]'))R.types[+s.dataset.t]=s.value;
    for(const e of root.querySelectorAll('[data-n]'))if(R.types[+e.dataset.n]==='h')R.noms[+e.dataset.n]=e.value.trim();};
  $('dt-n').onchange=()=>{lire();R.n=+$('dt-n').value;garder();menu();};
  for(const s of root.querySelectorAll('[data-t]'))s.onchange=()=>{lire();garder();menu();};
  $('dt-go').onclick=()=>{lire();garder();start();};
}

/* ---------- la partie ---------- */
function start(){
  clearTimeout(T);
  const n=R.n;
  const env=[pick(CATS[0]),pick(CATS[1]),pick(CATS[2])];
  const reste=shuffle([...Array(NC).keys()].filter(c=>!env.includes(c)));
  const pl=[...Array(n)].map((_,i)=>{const h=R.types[i]==='h';
    return {i,sus:i,ia:!h,nom:h?(R.noms[i]||(i?'Joueur '+(i+1):'Vous')):SUS[i][0],main:[],out:false,appele:false,marks:{},montre:[...Array(n)].map(()=>new Set())};});
  reste.forEach((c,k)=>pl[k%n].main.push(c));
  for(const p of pl)p.main.sort((a,b)=>a-b);
  const hum=pl.filter(p=>!p.ia);
  if(hum.length===1&&!R.noms[hum[0].i])hum[0].nom='Vous';
  G={n,pl,env,pos:Array(6).fill(4),ev:[],log:[],tour:Math.random()*n|0,phase:'',choix:{s:null,o:null,p:null},res:null,fin:null,niv:R.niv,libre:R.libre,carnet:R.carnet,nh:hum.length};
  G.log.unshift(`L’enquête commence. Tout le monde est réuni dans le grand hall. ${pj(G.pl[G.tour])} commence.`);
  onglet='enq';
  begin();
}
const cur=()=>G.pl[G.tour];
const pj=p=>`<span class="dt-pi" style="background:${SUS[p.sus][1]}">${SUS[p.sus][2]}</span> <b>${esc(p.nom)}</b>`;
const humainsEnJeu=()=>G.pl.filter(p=>!p.ia&&!p.out);
/* joueur dont on montre les cartes et le carnet : celui qui joue, ou le seul humain de la partie */
function viewer(){
  if(!G)return null;
  if(G.phase==='cover')return null;
  const p=cur();
  if(!p.ia&&['move','hyp','res','acc'].includes(G.phase))return p;
  if(G.nh===1)return G.pl.find(q=>!q.ia);
  return null;
}
function begin(){
  clearTimeout(T);
  const p=cur();G.res=null;G.choix={s:null,o:null,p:null};
  if(p.ia){G.phase='ia';render();T=setTimeout(iaTurn,humainsEnJeu().length?1300:350);}
  else if(G.nh>1){G.phase='cover';render();}
  else{G.phase='move';render();}
}
function next(){
  if(G.fin)return;
  const vivants=G.pl.filter(p=>!p.out);
  if(vivants.length===1){gagne(vivants[0],'dernier');return;}
  do G.tour=(G.tour+1)%G.n;while(G.pl[G.tour].out);
  begin();
}
function accessibles(p){
  const r=G.pos[p.sus];
  let a=G.libre?[...Array(9).keys()].filter(x=>x!==r):voisins(r);
  if(p.appele&&!a.includes(r))a=[r,...a];
  return a;
}
function aller(p,r){G.pos[p.sus]=r;p.appele=false;}

/* hypothèse : le suspect nommé est amené dans la pièce, puis on demande aux suivants dans l'ordre */
function hypothese(a,s,o){
  const r=G.pos[a.sus],set=[s,o,12+r];
  const q=G.pl.find(x=>x.sus===s);if(q&&q!==a&&G.pos[s]!==r)q.appele=true;
  G.pos[s]=r;
  const passes=[];let par=null,c=null;
  for(let k=1;k<G.n;k++){
    const j=G.pl[(a.i+k)%G.n],has=set.filter(x=>j.main.includes(x));
    if(!has.length){passes.push(j.i);continue;}
    const deja=has.filter(x=>j.montre[a.i].has(x));
    const ailleurs=has.filter(x=>j.montre.some(m=>m.has(x)));
    c=deja.length?pick(deja):(j.ia&&G.niv===2&&ailleurs.length)?pick(ailleurs):pick(has);
    j.montre[a.i].add(c);par=j.i;break;
  }
  G.ev.push({a:a.i,set,passes,par,c});
  let t=`${pj(a)} soupçonne <b>${SUS[s][0]}</b>, avec ${OBJ[o-6][0]}, dans ${PIE[r][1]}.`;
  const vous=x=>x.nom==='Vous';
  if(passes.length){const ps=passes.map(i=>G.pl[i]);t+=' '+ps.map(x=>esc(x.nom)).join(', ')+(ps.some(vous)?' : rien.':ps.length>1?' n’ont rien.':' n’a rien.');}
  if(par!=null){
    const j=G.pl[par];
    t+=vous(j)?` <b class="y">Vous</b> montrez une carte à ${esc(a.nom)}`:vous(a)?` <b class="y">${esc(j.nom)}</b> vous montre une carte`:` <b class="y">${esc(j.nom)}</b> montre une carte à ${esc(a.nom)}`;
    if(G.nh===1&&!j.ia&&a.ia)t+=` (${c>=6&&c<12?OBJ[c-6][0]:nomC(c)})`;
    t+='.';
  }else t+=' <b class="n">Personne ne peut répondre !</b>';
  G.log.unshift(t);
  return {set,passes,par,c};
}
function accuser(p,s,o,r){
  const ok=G.env[0]===s&&G.env[1]===o&&G.env[2]===12+r;
  const t=`${pj(p)} accuse <b>${SUS[s][0]}</b>, avec ${OBJ[o-6][0]}, dans ${PIE[r][1]}…`;
  if(ok){G.log.unshift(t+' <b class="y">C’est juste !</b>');gagne(p,'acc');return true;}
  p.out=true;
  G.log.unshift(t+` <b class="n">C’est faux.</b> ${esc(p.nom)} est éliminé de l’enquête mais continue de montrer ses cartes.`);
  return false;
}
function gagne(p,how){
  clearTimeout(T);
  G.fin={p:p.i,how};G.phase='over';render();
  const noms=G.pl.map(x=>x.nom);
  if(G.sim)return;
  if(window.Profil)Profil.duel('cluedo',noms,p.i);
  if(window.Tournoi)Tournoi.signaler('cluedo',{places:G.pl.map(x=>({nom:x.nom,ia:x.ia})),gagnant:p.i,texte:($('dt-status')||{}).textContent||''});
}

/* ---------- ce que sait un joueur ---------- */
/* M[c][j] : 1 le joueur j a la carte, -1 il ne l'a pas, 0 inconnu ; colonne n = l'enveloppe */
function solve(v,mode){
  const n=G.n,E=n,M=Array.from({length:NC},()=>Array(n+1).fill(0));
  let ch=false;
  const set=(c,j,x)=>{if(M[c][j]===0){M[c][j]=x;ch=true;}};
  for(let c=0;c<NC;c++)set(c,v.i,v.main.includes(c)?1:-1);
  const un=[];
  for(const e of G.ev){
    if(mode!=='main'&&mode!=='facile')for(const j of e.passes)for(const c of e.set)set(c,j,-1);
    if(e.par==null)continue;
    if(e.a===v.i)set(e.c,e.par,1);
    else if(e.par!==v.i&&mode==='aide')un.push([e.par,e.set]);
  }
  if(mode==='main')return M;
  const taille=G.pl.map(p=>p.main.length);
  for(let tour=0;tour<60;tour++){
    ch=false;
    for(let c=0;c<NC;c++){
      const row=M[c];
      if(row.includes(1)){for(let j=0;j<=n;j++)set(c,j,-1);continue;}
      const z=[];for(let j=0;j<=n;j++)if(row[j]===0)z.push(j);
      if(z.length===1&&row.every((x,j)=>x===-1||j===z[0]))set(c,z[0],1);
    }
    for(const k of CATS){
      if(k.some(c=>M[c][E]===1)){for(const c of k)set(c,E,-1);continue;}
      const z=k.filter(c=>M[c][E]!==-1);if(z.length===1)set(z[0],E,1);
    }
    if(mode==='aide'){
      for(let j=0;j<n;j++){
        let a=0,z=[];for(let c=0;c<NC;c++){if(M[c][j]===1)a++;else if(M[c][j]===0)z.push(c);}
        if(a===taille[j])for(const c of z)set(c,j,-1);
        else if(a+z.length===taille[j])for(const c of z)set(c,j,1);
      }
      for(const [j,s] of un){
        if(s.some(c=>M[c][j]===1))continue;
        const z=s.filter(c=>M[c][j]!==-1);if(z.length===1)set(z[0],j,1);
      }
    }
    if(!ch)break;
  }
  return M;
}
const solution=M=>CATS.map(k=>k.find(c=>M[c][G.n]===1));

/* ---------- l'ordinateur ---------- */
function iaTurn(){
  if(!G||G.fin)return;
  const p=cur(),M=solve(p,G.niv===2?'aide':'facile'),E=G.n,sol=solution(M);
  if(sol.every(c=>c!=null)){accuser(p,sol[0],sol[1],sol[2]-12);if(!G.fin){render();T=setTimeout(next,900);}return;}
  /* pièce : une pièce encore possible, sinon on se rapproche d'une pièce possible */
  const acc=accessibles(p),inc=r=>M[12+r][E]===0;
  const dist=(a,b)=>{const seen=new Set([a]);let f=[a],d=0;while(f.length){if(f.includes(b))return d;d++;const nf=[];for(const x of f)for(const y of voisins(x))if(!seen.has(y)){seen.add(y);nf.push(y);}f=nf;}return 9;};
  let r;
  if(G.niv===2){
    const vise=[...Array(9).keys()].filter(inc);
    const score=x=>(inc(x)?100:0)+(M[12+x][E]===1||M[12+x][p.i]===1?(vise.length?20:60):0)-(vise.length?Math.min(...vise.map(y=>dist(x,y))):0)+Math.random();
    r=acc.reduce((b,x)=>score(x)>score(b)?x:b,acc[0]);
  }else{const ok=acc.filter(x=>M[12+x][E]!==-1);r=pick(ok.length?ok:acc);}
  aller(p,r);
  const choisir=k=>{
    const z=k.filter(c=>M[c][E]===0);
    if(G.niv===2){
      if(sol[cat(k[0])]!=null||!z.length){const mien=k.filter(c=>M[c][p.i]===1);return Math.random()<.5&&mien.length?pick(mien):(sol[cat(k[0])]??pick(k));}
      /* préférer une carte dont on sait le moins de choses */
      const inco=c=>M[c].filter(x=>x===0).length;const m=Math.max(...z.map(inco));return pick(z.filter(c=>inco(c)===m));
    }
    const ok=k.filter(c=>M[c][E]!==-1);return pick(ok.length?ok:k);
  };
  hypothese(p,choisir(CATS[0]),choisir(CATS[1]));
  render();
  T=setTimeout(()=>{
    if(!G||G.fin)return;
    const M2=solve(p,G.niv===2?'aide':'facile'),s2=solution(M2);
    if(s2.every(c=>c!=null)){accuser(p,s2[0],s2[1],s2[2]-12);if(G.fin)return;render();T=setTimeout(next,900);return;}
    next();
  },humainsEnJeu().length?1500:300);
}

/* ---------- affichage ---------- */
function plan(clic){
  const W=120,H=100,v=viewer();
  let s=`<svg viewBox="0 0 ${W*3} ${H*3}" role="img" aria-label="Plan du manoir des Glycines"><rect width="${W*3}" height="${H*3}" fill="#2b241d"/>`;
  for(let r=0;r<9;r++){
    const x=(r%3)*W,y=(r/3|0)*H,p=PIE[r],ok=clic&&clic.includes(r);
    s+=`<g class="dt-room${ok?' ok':''}" data-r="${r}"><rect class="f" x="${x+3}" y="${y+3}" width="${W-6}" height="${H-6}" rx="8" fill="${p[3]}"/>`;
    s+=`<rect class="h" x="${x+5}" y="${y+5}" width="${W-10}" height="${H-10}" rx="7" fill="none" stroke="none"/>`;
    s+=`<text x="${x+W/2}" y="${y+58}" text-anchor="middle" font-size="38" opacity=".35">${p[2]}</text>`;
    s+=`<text x="${x+W/2}" y="${y+20}" text-anchor="middle" fill="#fff" font-family="Nunito,sans-serif" font-weight="800" font-size="${p[0].length>14?10.5:12.5}">${p[0]}</text>`;
    if(r in PASS){const cx=r%3===0?x+14:x+W-14,cy=(r/3|0)===0?y+H-14:y+14;s+=`<g opacity=".8"><title>Passage secret vers ${PIE[PASS[r]][1]}</title><circle cx="${cx}" cy="${cy}" r="8" fill="#0006"/><text x="${cx}" y="${cy+4}" text-anchor="middle" fill="#ffd23f" font-size="11" font-weight="800">⇄</text></g>`;}
    const ici=[0,1,2,3,4,5].filter(k=>G.pos[k]===r);
    ici.forEach((k,i)=>{const px=x+W/2+(i%3-1)*24,py=y+(ici.length>3?(i<3?62:84):76);
      const moi=G.phase!=='over'&&cur().sus===k,joueur=G.pl.some(q=>q.sus===k);
      s+=`<g><title>${SUS[k][0]}</title>${moi?`<circle cx="${px}" cy="${py}" r="14" fill="none" stroke="#ffd23f" stroke-width="3"/>`:''}<circle cx="${px}" cy="${py}" r="10" fill="${SUS[k][1]}" stroke="${joueur?'#fff':'#0008'}" stroke-width="2"/><text x="${px}" y="${py+4}" text-anchor="middle" fill="#fff" font-family="Nunito,sans-serif" font-weight="800" font-size="11">${SUS[k][2]}</text></g>`;});
    s+='</g>';
  }
  return s+'</svg>';
}
function marque(v,M,c){
  const E=G.n;
  return M[c][E]===1?'e':M[c][E]===-1?'x':'';
}
function carnet(v){
  const M=solve(v,G.carnet),n=G.n;
  let h=`<table class="dt-nb"><thead><tr><th></th>${G.pl.map(p=>`<th title="${esc(p.nom)}"><span class="dt-pi" style="background:${SUS[p.sus][1]}">${SUS[p.sus][2]}</span></th>`).join('')}</tr></thead><tbody>`;
  ['Suspects','Objets','Pièces'].forEach((t,k)=>{
    h+=`<tr class="g"><th colspan="${n+1}">${t}</th></tr>`;
    for(const c of CATS[k]){
      h+=`<tr class="${marque(v,M,c)}"><td class="c">${nomC(c)}${M[c][n]===1?' ★':''}</td>`;
      for(let j=0;j<n;j++){
        const x=M[c][j];
        if(x===1)h+=`<td class="y">✓</td>`;
        else if(x===-1)h+=`<td class="n">✗</td>`;
        else{const m=v.marks[c+'_'+j]||'';h+=`<td class="m ${m==='✓'?'y':m==='✗'?'n':m==='?'?'q':'u'}" data-m="${c}_${j}" title="Toucher pour noter">${m||'·'}</td>`;}
      }
      h+='</tr>';
    }
  });
  return h+`</tbody></table><p class="dt-t" style="font-size:12.5px;margin:6px 0 0">✓ a la carte · ✗ ne l’a pas · ★ dans l’enveloppe. Touchez une case grise pour y noter ✗, ✓ ou ? vous-même.</p>`;
}
function choix(k,v,sel,id){
  const M=v?solve(v,G.carnet):null;
  return `<div class="dt-ch" id="${id}">${CATS[k].map(c=>`<button type="button" data-c="${c}" class="${sel===c?'on':''}${M&&M[c][G.n]===-1?' x':''}">${icoC(c)}${nomC(c)}</button>`).join('')}</div>`;
}
function render(){
  if(!G)return;
  clearTimeout(render.t);
  const p=cur(),v=viewer();
  if(G.phase==='cover'){
    root.innerHTML=`<div class="dt-cover"><span class="dt-pi" style="background:${SUS[p.sus][1]};width:3em;height:3em;font-size:18px">${SUS[p.sus][2]}</span><h3>${esc(p.nom)} : à vous d’enquêter</h3><p style="margin:0">Passez l’appareil à ${esc(p.nom)} (${SUS[p.sus][0]}). Les autres ne regardent pas l’écran.</p>
    <button class="btn" id="dt-show">Je suis ${esc(p.nom)}, voir mes cartes</button><button class="btn alt" id="dt-quit">Arrêter l’enquête</button></div>`;
    $('dt-show').onclick=()=>{G.phase='move';render();};$('dt-quit').onclick=menu;return;
  }
  let clic=null,act='';
  const over=G.phase==='over';
  if(over){
    const w=G.pl[G.fin.p];
    act=`<p id="dt-status">${w.nom==='Vous'?'Vous gagnez la partie !':esc(w.nom)+' gagne la partie !'}</p>
      <p class="dt-t">${G.fin.how==='dernier'?'Tous les autres enquêteurs se sont trompés : dernier en lice, il remporte l’enquête. ':''}Dans l’enveloppe :</p>
      <div class="dt-env">${G.env.map(carte).join('')}</div>
      <div class="dt-row" style="margin-top:10px"><button class="btn" id="dt-again">Rejouer</button><button class="btn alt" id="dt-new">Changer les réglages</button></div>`;
  }else if(G.phase==='ia'){
    act=`<h4>${esc(p.nom)} enquête…</h4><p class="dt-t" id="dt-status">L’ordinateur se déplace et fait son hypothèse.</p>`;
  }else if(G.phase==='move'){
    clic=accessibles(p);
    act=`<h4>Où enquêter ?</h4><p class="dt-t">${p.appele?'On vous a amené ici : vous pouvez enquêter sur place ou partir. ':''}Touchez une pièce entourée sur le plan${G.libre?'':' (pièce voisine ou passage secret ⇄)'}.</p>
      <div class="dt-row">${p.appele?`<button class="btn" id="dt-ici">Enquêter ici</button>`:''}<button class="btn alt" id="dt-acc">Accuser</button></div>`;
  }else if(G.phase==='hyp'){
    const r=G.pos[p.sus];
    act=`<h4>Hypothèse dans ${PIE[r][1]}</h4><p class="dt-t">Qui, et avec quel objet ?</p>
      ${choix(0,v,G.choix.s,'dt-cs')}${choix(1,v,G.choix.o,'dt-co')}
      <div class="dt-row"><button class="btn" id="dt-hyp"${G.choix.s==null||G.choix.o==null?' disabled':''}>Je soupçonne…</button><button class="btn alt" id="dt-acc">Accuser</button></div>`;
  }else if(G.phase==='res'){
    const e=G.res;
    act=`<h4>Réponse</h4>`+(e.par!=null?`<div class="dt-big"><span>${pj(G.pl[e.par])} vous montre :</span>${carte(e.c)}</div>`:
      `<div class="dt-big"><b>Personne n’a pu répondre.</b><span class="dt-t">Les cartes nommées que vous n’avez pas sont peut-être dans l’enveloppe…</span></div>`)+
      `<div class="dt-row"><button class="btn" id="dt-fin">Fin du tour</button><button class="btn alt" id="dt-acc">Accuser</button></div>`;
  }else if(G.phase==='acc'){
    const c=G.choix;
    act=`<h4>Accusation</h4><p class="dt-t">Attention : une accusation fausse vous élimine de l’enquête.</p>
      ${choix(0,v,c.s,'dt-cs')}${choix(1,v,c.o,'dt-co')}${choix(2,v,c.p==null?null:12+c.p,'dt-cp')}
      <div class="dt-row"><button class="btn" id="dt-go-acc"${c.s==null||c.o==null||c.p==null?' disabled':''}>Ouvrir l’enveloppe</button><button class="btn alt" id="dt-ann">Annuler</button></div>`;
  }
  const tour=over?'':`<div class="dt-tour">${pj(p).replace(/<\/?b>/g,'')}<span style="font-size:14px;color:var(--mut);font-family:Nunito,sans-serif"> · ${SUS[p.sus][0]===p.nom?'':SUS[p.sus][0]+' · '}${PIE[G.pos[p.sus]][0]}</span></div>`;
  const main=v?`<div class="dt-box"><h4 style="margin:0 0 6px">${v===p||G.nh===1?'Vos cartes':'Cartes de '+esc(v.nom)}</h4><div class="dt-hand">${v.main.map(carte).join('')}</div></div>`:'';
  const tabs=v&&!over?`<div class="dt-tabs"><button type="button" data-o="enq" class="${onglet==='enq'?'on':''}">Enquête</button><button type="button" data-o="car" class="${onglet==='car'?'on':''}">Carnet</button></div>`:'';
  const journal=`<div class="dt-box"><h4 style="margin:0 0 4px">Journal</h4><ul class="dt-log">${G.log.slice(0,14).map(t=>`<li>${t}</li>`).join('')}</ul></div>`;
  const corps=v&&onglet==='car'?`<div class="dt-box">${carnet(v)}</div>`:`<div class="dt-box dt-act">${tour}${act}</div>${main}${journal}`;
  const lecture=over?`<details class="dt-box"><summary style="cursor:pointer;font-weight:800">Les cartes de chacun</summary>${G.pl.map(q=>`<div style="margin:0 0 6px">${pj(q)}${q.out?' <span class="dt-t">(éliminé)</span>':''}<div class="dt-hand" style="margin-top:3px">${q.main.map(carte).join('')}</div></div>`).join('')}</details>`:'';
  root.innerHTML=`<div class="dt-wrap"><div class="dt-plan">${plan(clic)}</div><div class="dt-pan">${tabs}${over?`<div class="dt-box dt-act">${act}</div>${journal}${lecture}`:corps}</div></div>`;

  for(const b of root.querySelectorAll('[data-o]'))b.onclick=()=>{onglet=b.dataset.o;render();};
  for(const td of root.querySelectorAll('td[data-m]'))td.onclick=()=>{const k=td.dataset.m,o=['','✗','✓','?'];v.marks[k]=o[(o.indexOf(v.marks[k]||'')+1)%4];render();};
  if(clic)for(const g of root.querySelectorAll('.dt-room.ok'))g.onclick=()=>{aller(p,+g.dataset.r);G.phase='hyp';render();};
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f;};
  on('dt-ici',()=>{p.appele=false;G.phase='hyp';render();});
  on('dt-acc',()=>{G.retour=G.phase;G.choix={s:null,o:null,p:null};G.phase='acc';render();});
  on('dt-ann',()=>{G.phase=G.retour||'move';G.choix={s:null,o:null,p:null};render();});
  on('dt-hyp',()=>{G.res=hypothese(p,G.choix.s,G.choix.o);G.phase='res';render();});
  on('dt-fin',next);
  on('dt-go-acc',()=>{const c=G.choix;if(accuser(p,c.s,c.o,c.p))return;G.phase='faux';renderFaux();});
  on('dt-again',start);on('dt-new',menu);
  const pickIn=(id,k)=>{const d=$(id);if(d)for(const b of d.querySelectorAll('button'))b.onclick=()=>{const c=+b.dataset.c;G.choix[k]=k==='p'?c-12:c;render();};};
  pickIn('dt-cs','s');pickIn('dt-co','o');pickIn('dt-cp','p');
}
function renderFaux(){
  const p=cur();
  root.innerHTML=`<div class="dt-cover"><h3>Accusation fausse</h3><p style="max-width:50ch;margin:0">${esc(p.nom)}, ce n’est pas la bonne solution. Vous êtes éliminé de l’enquête : vous ne jouez plus, mais vous continuez à montrer vos cartes aux autres.</p>
  <button class="btn" id="dt-suite">Continuer</button></div>`;
  $('dt-suite').onclick=next;
}

/* outil de test : window.__detective.sim(n, parties) fait jouer des ordinateurs entre eux */
window.__detective={get G(){return G;},solve,sim(n=4,k=50,niv=2){
  const sv={...R,types:[...R.types]};R.n=n;R.types=Array(6).fill('i');R.niv=niv;
  const st={tours:0,ok:0,faux:0,parties:0};
  const setT=window.setTimeout;
  for(let g=0;g<k;g++){
    let q=[];window.setTimeout=(f)=>{q.push(f);return 0;};
    start();G.sim=true;let i=0;while(q.length&&!G.fin&&i<5000){const f=q.shift();f();i++;}
    window.setTimeout=setT;
    st.parties++;st.tours+=G.ev.length;if(G.fin&&G.fin.how==='acc')st.ok++;st.faux+=G.pl.filter(p=>p.out).length;
  }
  Object.assign(R,sv);G=null;menu();
  return {...st,toursMoyens:st.tours/st.parties};
}};
menu();
}
