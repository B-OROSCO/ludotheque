{
/* Le Cul de Chouette : trois dés (deux « chouettes » puis le « cul »), premier à 343 points.
   Règles « une étoile » des Wikilivres (Chouette, Velute, Chouette-Velute, Cul de Chouette, Suite, Néant,
   Grelottine, Sirop, Civet, Bévue) plus le Contre-Sirop. Les cris se jouent avec des boutons : le premier
   ou le dernier à crier compte, un mauvais cri est une bévue.
   G.phase : 'pre' (avant de lancer) · 'civet' · 'grelChoix' · 'cul' (chouettes lancées) · 'sirop' (choisir)
             · 'paris' · 'react' (cris) · 'grel' (défi en cours) · 'over'. */
const root=document.getElementById('cd-app');
const st=document.createElement('style');
st.textContent=`
#cd-app [hidden]{display:none!important}
#cd-app .cd-wrap{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:clamp(16px,3vw,36px);align-items:start}
#cd-app .cd-tray{background:#2b3a55;border-radius:18px;padding:clamp(12px,2.6vw,24px);box-shadow:inset 0 0 0 6px #1e2a40,0 14px 24px -12px #0006;margin-bottom:12px}
#cd-app .cd-dice{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(10px,3vw,28px);max-width:420px;margin:0 auto}
#cd-app .cd-die{appearance:none;border:0;background:none;padding:0;border-radius:16px;transition:transform .2s;touch-action:manipulation;cursor:default;color:#fff}
#cd-app .cd-die.pick{cursor:pointer}
#cd-app .cd-die svg{display:block;width:100%;height:auto}
#cd-app .cd-die small{display:block;text-align:center;font-weight:800;font-size:13px;margin-top:4px;opacity:.85}
#cd-app .cd-f{fill:#fffdf7;stroke:#0003;stroke-width:2}
#cd-app .cd-die.cul .cd-f{fill:#e9b872}
#cd-app .cd-f.vide{fill:#ffffff22;stroke:#ffffff55;stroke-dasharray:6 5}
#cd-app .cd-p{fill:#1a1a22}
#cd-app .cd-die.keep{transform:translateY(-8px)}
#cd-app .cd-die.keep .cd-f{fill:#ffe08a;stroke:#ffb400;stroke-width:5}
#cd-app .cd-die.fresh{animation:cd-roll .45s ease-out}
@keyframes cd-roll{0%{transform:rotate(-200deg) scale(.6);opacity:.3}100%{transform:none;opacity:1}}
#cd-app .cd-act{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:4px 0 8px}
#cd-app .cd-box{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin:8px 0}
#cd-app .cd-box h3{margin:0 0 6px;font-size:17px}
#cd-app .cd-chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}
#cd-app .cd-chip{border:0;border-radius:999px;padding:6px 12px;font-weight:700;cursor:pointer;background:var(--bg);color:inherit;box-shadow:inset 0 0 0 2px #2b3a55;touch-action:manipulation}
#cd-app .cd-chip[aria-pressed=true]{background:#2b3a55;color:#fff}
#cd-app .cd-chip:disabled{opacity:.45;cursor:default}
#cd-app .cd-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line)}
#cd-app .cd-row:first-of-type{border-top:0}
#cd-app .cd-row b{min-width:7em}
#cd-app .cd-cri{border:0;border-radius:12px;padding:12px 14px;font:800 16px/1.1 "Baloo 2",sans-serif;cursor:pointer;color:#fff;background:#c0392b;touch-action:manipulation}
#cd-app .cd-cri.b{background:#2a7f62}
#cd-app .cd-cri.c{background:#7b3fa0}
#cd-app .cd-cri:disabled{opacity:.4;cursor:default}
#cd-app .cd-ok{color:#2a7f62;font-weight:800}.cd-ko{color:#c0392b;font-weight:800}
#cd-app .cd-react{border:3px solid #ffb400;animation:cd-pulse .9s ease-in-out infinite alternate}
@keyframes cd-pulse{to{box-shadow:0 0 0 6px #ffb40044}}
#cd-app .cd-scores{background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:6px 10px}
#cd-app .cd-scores table{width:100%;font-size:15px;border-collapse:collapse}
#cd-app .cd-scores td{padding:4px 6px;vertical-align:middle}
#cd-app .cd-scores tr.on td{background:color-mix(in srgb,#ffb400 22%,transparent)}
#cd-app .cd-scores td.n{text-align:right;font:800 18px "Baloo 2",sans-serif}
#cd-app .cd-bar{height:6px;border-radius:3px;background:var(--line);margin-top:3px;overflow:hidden}
#cd-app .cd-bar i{display:block;height:100%;background:#2b3a55}
#cd-app .cd-tag{display:inline-block;font-size:11px;font-weight:800;border-radius:6px;padding:1px 6px;margin-left:4px;background:#ffe08a;color:#5a4300}
#cd-app .cd-tag.cv{background:#d9c2ef;color:#45216b}
#cd-app .cd-log{list-style:none;margin:10px 0 0;padding:0;font-size:14px;max-height:15em;overflow:auto}
#cd-app .cd-log li{padding:3px 0;border-top:1px dashed var(--line)}
#cd-app .cd-log li:first-child{font-weight:700}
#cd-app input.cd-mise{width:5.5em;font:inherit;padding:6px;border-radius:8px;border:1px solid var(--line)}
@media (max-width:760px){#cd-app .cd-wrap{grid-template-columns:1fr}}
.view.jeu #cd-app .cd-dice{max-width:min(420px,calc((100svh - 220px)*1.3))}
`;
document.head.append(st);
root.innerHTML=`<div class="cd-wrap">
  <div class="cd-main">
    <div class="q-status" id="cd-status" aria-live="polite"></div>
    <div class="cd-tray"><div class="cd-dice" id="cd-dice"></div></div>
    <div class="cd-act" id="cd-act"></div>
    <div id="cd-panel"></div>
    <div class="ctl" style="margin-top:12px">
      <select id="cd-mode" aria-label="Adversaires"><option value="ia">Contre l'ordinateur</option><option value="duo">À plusieurs sur cet écran</option></select>
      <select id="cd-n" aria-label="Nombre de joueurs">${[2,3,4,5,6,7,8,9,10].map(n=>`<option value="${n}"${n===3?' selected':''}>${n} joueurs</option>`).join('')}</select>
      <select id="cd-but" aria-label="Score à atteindre"><option value="343">Premier à 343 (règle)</option><option value="200">Partie courte : 200</option><option value="100">Partie éclair : 100</option></select>
      <select id="cd-neg" aria-label="Scores négatifs"><option value="0">Sans scores négatifs</option><option value="1">Avec scores négatifs</option></select>
      <button class="btn alt" id="cd-new">Nouvelle partie</button>
    </div>
    <p class="q-legend">Lancez les deux chouettes, puis le cul. Quand une Suite ou une Chouette-Velute tombe, chacun doit crier vite, avec le bon cri : un mauvais cri est une bévue (−5).</p>
  </div>
  <div class="cd-side">
    <div class="cd-scores"><table><tbody id="cd-scores"></tbody></table></div>
    <ul class="cd-log" id="cd-log" aria-label="Journal de la partie"></ul>
  </div>
</div>`;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rnd=()=>1+(Math.random()*6|0);
const OISEAUX=['','Linotte','Alouette','Fauvette','Mouette','Bergeronnette','Chouette'];
const NOMS_IA=['Hulotte','Effraie','Chevêche','Grand-duc','Harfang','Petit-duc','Moyen-duc','Chevêchette','Lapone'];
const CRI={suite:'Grelotte ça picote !',cv:'Pas mou le caillou !',contre:'J’apprécie les fruits au sirop !'};
const PIPS={1:[[50,50]],2:[[28,28],[72,72]],3:[[28,28],[50,50],[72,72]],4:[[28,28],[72,28],[28,72],[72,72]],5:[[28,28],[72,28],[50,50],[28,72],[72,72]],6:[[28,26],[72,26],[28,50],[72,50],[28,74],[72,74]]};
const dieSvg=v=>`<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="4" width="92" height="92" rx="18" class="cd-f${v?'':' vide'}"/>${v?PIPS[v].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" class="cd-p"/>`).join(''):''}</svg>`;

/* ---- combinaisons ---- */
function cls(d){
  const s=[...d].sort((a,b)=>a-b),[a,b,c]=s;
  if(a===c)return{t:'cul',v:a,pts:40+10*a,nom:'Cul de Chouette de '+a};
  if(b===a+1&&c===b+1)return{t:'suite',nom:'Suite '+a+'-'+b+'-'+c};
  const pair=a===b?a:b===c?b:0;
  if(a+b===c){
    if(pair)return{t:'cv',v:c,pts:2*c*c,nom:'Chouette-Velute de '+c};
    return{t:'velute',v:c,pts:2*c*c,nom:'Velute de '+c};
  }
  if(pair)return{t:'chouette',v:pair,pts:pair*pair,nom:'Chouette de '+pair};
  return{t:'neant',nom:'Néant'};
}
/* combinaisons qu'on peut annoncer (Civet) ou exiger (Grelottine) */
const COMBOS={
  chouette:{n:'Chouette',ok:c=>c.t==='chouette'||c.t==='cv',pct:.33},
  velute:{n:'Velute',ok:c=>c.t==='velute'||c.t==='cv',pct:.25},
  cul:{n:'Cul de Chouette',ok:c=>c.t==='cul',pct:.12},
  cv:{n:'Chouette-Velute',ok:c=>c.t==='cv',pct:.06},
  suite:{n:'Suite',ok:c=>c.t==='suite'},
  neant:{n:'Néant',ok:c=>c.t==='neant'}
};
const GREL=['chouette','velute','cul','cv'];
/* points rapportés au défié qui réussit sa Grelottine */
function ptsCombo(k,d){const c=cls(d);return k==='chouette'&&c.t==='cv'?(d[0]===d[1]?d[0]:d[2])**2:c.pts||0;}
/* défi de Grelottine : meilleurs dés à garder pour le second lancer, et chance de réussite */
function pKeep(k,d,m){
  let ok=0,n=0;
  for(let x=1;x<=6;x++)for(let y=1;y<=6;y++)for(let z=1;z<=6;z++){
    const r=[x,y,z];
    if(m&1&&r[0]!==d[0]||m&2&&r[1]!==d[1]||m&4&&r[2]!==d[2])continue;
    n++;if(COMBOS[k].ok(cls(r)))ok++;
  }
  return ok/n;
}
function bestKeep(k,d){let bm=0,bp=-1;for(let m=0;m<7;m++){const p=pKeep(k,d,m);if(p>bp+1e-9){bp=p;bm=m;}}return{m:bm,p:bp};}
const PGREL={};
function pGrel(k){
  if(PGREL[k]!=null)return PGREL[k];
  let t=0;
  for(let x=1;x<=6;x++)for(let y=1;y<=6;y++)for(let z=1;z<=6;z++){const d=[x,y,z];t+=COMBOS[k].ok(cls(d))?1:bestKeep(k,d).p;}
  return PGREL[k]=t/216;
}

/* ---- partie ---- */
let G=null,T=[];
const later=(f,ms)=>{const g=G,id=setTimeout(()=>{T=T.filter(x=>x!==id);if(G===g)f();},ms);T.push(id);};
const stop=()=>{T.forEach(clearTimeout);T=[];};
const P=i=>G.players[i];
const human=i=>!P(i).ai;
function log(t){G.log.unshift(t);G.log.length=Math.min(G.log.length,40);}
function add(i,n){const p=P(i);p.score+=n;if(!G.neg&&p.score<0)p.score=0;}
/* « Vous gagnez » ou « Hulotte gagne » */
const S=(i,v3,v2)=>G.mode==='ia'&&!P(i).ai?'Vous '+v2:P(i).name+' '+v3;
const pts=n=>(n>0?'+':n<0?'−':'')+Math.abs(n)+' pt'+(Math.abs(n)>1?'s':'');

function newGame(){
  stop();
  const mode=$('cd-mode').value,n=+$('cd-n').value;
  const players=[];
  for(let i=0;i<n;i++)players.push({name:mode==='duo'?'Joueur '+(i+1):i?NOMS_IA[i-1]:'Vous',ai:mode==='ia'&&i>0,score:0,grel:false,civet:false});
  G={players,cur:0,dice:[0,0,0],fresh:[],phase:'pre',msg:'',log:[],but:+$('cd-but').value,neg:$('cd-neg').value==='1',mode};
  /* qui commence : chacun lance un dé, le plus petit commence (on relance les ex æquo) */
  let cand=players.map((_,i)=>i),tour=[];
  while(cand.length>1){
    const r=cand.map(i=>({i,v:rnd()}));tour.push(r.map(x=>P(x.i).name+' '+x.v).join(', '));
    const m=Math.min(...r.map(x=>x.v));cand=r.filter(x=>x.v===m).map(x=>x.i);
  }
  G.cur=cand[0];
  log('Dé de départ : '+tour.join(' ; puis ')+'. '+P(G.cur).name+' commence.');
  startTurn();
}
function canGrel(i){return P(i).grel&&G.players.some((q,j)=>j!==i&&q.grel);}
const mise=(k,a,b)=>Math.ceil(COMBOS[k].pct*Math.max(0,Math.min(P(a).score,P(b).score)));

function startTurn(){
  G.phase='pre';G.dice=[0,0,0];G.fresh=[];G.civetBet=null;G.sel=null;
  const p=P(G.cur);
  G.msg=human(G.cur)?(G.mode==='ia'?'À vous':'À '+p.name)+' de lancer les chouettes.':p.name+' lance les chouettes…';
  render();
  /* un ordinateur qui tient une Grelottine peut défier avant le tour */
  for(let a=0;a<G.players.length;a++){
    if(!P(a).ai||!canGrel(a))continue;
    let best=null,bv=2;
    for(let b=0;b<G.players.length;b++){
      if(b===a||!P(b).grel)continue;
      for(const k of GREL){const s=mise(k,a,b),pr=pGrel(k),v=s*(1-2*pr)-pr*12;if(v>bv){bv=v;best={b,k};}}
    }
    if(best&&Math.random()<.75){later(()=>launchGrel(a,best.b,best.k),1100);return;}
  }
  if(p.ai)later(aiTurn,G.players.some((q,i)=>human(i)&&canGrel(i))?2200:950);
}
function aiTurn(){
  const p=P(G.cur);
  if(p.civet&&Math.random()<.4){
    const k=Math.random()<.7?'chouette':'neant',m=5+(Math.random()*16|0);
    p.civet=false;G.civetBet={k,m};log(p.name+' annonce un Civet de '+m+' sur '+(k==='neant'?'un Néant':'une Chouette')+'.');
  }
  throwChouettes();later(throwCul,850);
}
function throwChouettes(){
  if(G.phase!=='pre')return;
  G.dice=[rnd(),rnd(),0];G.fresh=[0,1];G.phase='cul';
  G.msg=(human(G.cur)?'Les chouettes sont lancées. ':P(G.cur).name+' a lancé les chouettes. ')+'Au cul !';
  render();
}
function throwCul(){
  if(G.phase!=='cul')return;
  G.dice[2]=rnd();G.fresh=[2];resolve();
}
function resolve(){
  const i=G.cur,p=P(i),c=cls(G.dice);G.combo=c;G.phase='attente';
  if(G.civetBet){
    const {k,m}=G.civetBet,ok=COMBOS[k].ok(c);
    add(i,ok?m:-m);log(S(i,ok?'gagne son':'perd son',ok?'gagnez votre':'perdez votre')+' Civet : '+pts(ok?m:-m)+'.');
  }
  switch(c.t){
    case 'cul':case 'velute':
      add(i,c.pts);G.msg=c.nom+' ! '+p.name+' : '+pts(c.pts)+'.';log(p.name+' : '+c.nom+', '+pts(c.pts)+'.');render();later(endTurn,1500);break;
    case 'neant':
      G.msg='Néant. '+(p.grel?S(i,'a','avez')+' déjà une Grelottine.':S(i,'prend','prenez')+' une Grelottine.');
      log(p.name+' : Néant'+(p.grel?'':', et une Grelottine')+'.');p.grel=true;render();later(endTurn,1500);break;
    case 'suite':startReact('suite',10,G.players.map((_,j)=>j));break;
    case 'cv':startReact('cv',c.pts,G.players.map((_,j)=>j));break;
    case 'chouette':
      G.phase='sirop';
      G.msg=c.nom+' ! '+(human(i)?(G.mode==='ia'?'Vous prenez':p.name+' prend')+' les '+c.pts+' points, ou sirote ?':p.name+' réfléchit…');
      render();
      if(p.ai){
        const v=c.v,go=v<=2||(v===3&&Math.random()<.35);
        later(()=>go?sirote():takeChouette(),1100);
      }
      break;
  }
}
function takeChouette(){
  if(G.phase!=='sirop')return;
  const c=G.combo;add(G.cur,c.pts);log(P(G.cur).name+' : '+c.nom+', '+pts(c.pts)+'.');
  G.msg=S(G.cur,'prend','prenez')+' la '+c.nom+' : '+pts(c.pts)+'.';render();later(endTurn,1100);
}
function sirote(){
  if(G.phase!=='sirop')return;
  G.phase='paris';G.bets={};
  G.players.forEach((q,j)=>{if(j===G.cur)return;
    if(q.ai){const r=Math.random();G.bets[j]=r<.45?'couche':r<.6?'beau':rnd();}
  });
  log(S(G.cur,'sirote sa','sirotez votre')+' '+G.combo.nom+'.');
  G.msg=S(G.cur,'sirote','sirotez')+' ! Pariez sur le dé (mise 5, gain 25), ou couchez-vous.';
  render();ready();
}
const betsDone=()=>G.players.every((_,j)=>j===G.cur||G.bets[j]!=null);
function ready(){if(G.phase==='paris'&&P(G.cur).ai&&betsDone())later(launchSirop,900);render();}
function launchSirop(){
  if(G.phase!=='paris'||!betsDone())return;
  const i=G.cur,p=P(i),v=G.combo.v,d=G.dice,k=d[0]===d[1]?2:d[0]===d[2]?1:0;
  const r=rnd();d[k]=r;G.fresh=[k];
  const ok=r===v,cul=40+10*v;let gagnant=false;
  const lignes=[];
  if(ok){add(i,cul);lignes.push(S(i,'réussit son','réussissez votre')+' sirop : Cul de Chouette de '+v+', '+pts(cul)+'.');}
  else{
    add(i,-v*v);lignes.push(S(i,'rate son','ratez votre')+' sirop ('+OISEAUX[r]+') : '+pts(-v*v)+'.');
    if(v===6){if(p.civet){add(i,-5);lignes.push(S(i,'a','avez')+' déjà un Civet : bévue, −5.');}else{p.civet=true;lignes.push(S(i,'reçoit','recevez')+' un Civet.');}}
  }
  for(const j in G.bets){
    const b=G.bets[j];if(b==='couche')continue;
    const f=b==='beau'?v:b;
    if(f===r){add(+j,25);gagnant=true;lignes.push(P(j).name+' : Sirop gagnant ! +25.');}
    else{add(+j,-5);lignes.push(P(j).name+' perd sa mise : −5.');}
  }
  lignes.forEach(log);
  G.msg=ok?'Sirop réussi : '+OISEAUX[r]+' ! '+pts(cul)+' pour '+p.name+'.':'Sirop raté : '+OISEAUX[r]+'. '+p.name+' : '+pts(-v*v)+'.';
  if(!ok&&!gagnant){
    const el=G.players.map((_,j)=>j).filter(j=>j!==i||G.players.length===2);
    G.phase='attente';render();later(()=>startReact('contre',cul/5,el),900);
  }else{G.phase='attente';render();later(endTurn,1700);}
}

/* ---- les cris ---- */
function startReact(type,val,el){
  G.phase='react';G.R={type,val,el,done:[],bev:{},over:false,t0:Date.now()};
  G.msg=type==='suite'?'Suite ! Tout le monde crie : le dernier perd 10 points.':type==='cv'?G.combo.nom+' ! Le premier qui crie gagne '+val+' points.':'Sirop raté et aucun pari gagnant : le premier qui apprécie les fruits au sirop gagne '+val+' points.';
  render();
  for(const j of el){
    if(!P(j).ai)continue;
    const base=type==='suite'?450:type==='cv'?750:900,spread=type==='suite'?1500:1600;
    if(type!=='contre'&&Math.random()<.05)later(()=>cri(j,type==='suite'?'cv':'suite'),300+Math.random()*700);
    later(()=>cri(j,type),base+Math.random()*spread);
  }
  if(type==='contre')later(()=>{if(G.phase==='react'&&!G.R.over){G.R.over=true;log('Personne n’a réclamé le Contre-Sirop.');G.msg='Personne n’a réclamé le Contre-Sirop.';render();later(endTurn,900);}},6000);
}
function cri(j,type){
  const R=G.R;if(G.phase!=='react'||R.over||!R.el.includes(j)||R.done.includes(j))return;
  if(type!==R.type){
    if(R.bev[j+type])return;R.bev[j+type]=1;add(j,-5);
    log(S(j,'crie','criez')+' « '+CRI[type]+' » : bévue, −5.');render();return;
  }
  R.done.push(j);
  if(R.type!=='suite'){
    R.over=true;add(j,R.val);
    const m=S(j,'crie','criez')+' le premier « '+CRI[R.type]+' » : '+pts(R.val)+'.';
    log(m);G.msg=m;render();later(endTurn,1600);return;
  }
  if(R.done.length===R.el.length){
    R.over=true;const l=R.done[R.done.length-1];add(l,-10);
    const m=S(l,'a','avez')+' crié en dernier : −10.';log((G.mode==='ia'&&!P(G.cur).ai?'Votre Suite':'Suite de '+P(G.cur).name)+'. '+m);G.msg=m;render();later(endTurn,1600);return;
  }
  render();
}

/* ---- Grelottine ---- */
function launchGrel(a,b,k){
  if(!P(a).grel||!P(b).grel)return;
  stop();
  const s=mise(k,a,b);P(a).grel=false;P(b).grel=false;
  G.phase='grel';G.GR={a,b,k,s,n:0,keep:[0,0,0]};G.dice=[0,0,0];G.fresh=[];
  log(P(a).name+' : « Grelottine ! » contre '+P(b).name+', '+COMBOS[k].n+' en deux lancers, mise '+s+'.');
  G.msg=S(a,'défie','défiez')+' '+(G.mode==='ia'&&!P(b).ai?'vous':P(b).name)+' : '+COMBOS[k].n+' en deux lancers, mise '+s+' points.';
  render();
  if(P(b).ai)later(grelThrow,1100);
}
function grelThrow(){
  const R=G.GR;if(G.phase!=='grel'||R.n>=2)return;
  G.fresh=[];G.dice=G.dice.map((v,i)=>{if(R.n&&R.keep[i])return v;G.fresh.push(i);return rnd();});R.n++;
  const ok=COMBOS[R.k].ok(cls(G.dice));
  if(ok||R.n===2){G.phase='attente';render();later(()=>grelEnd(ok),900);return;}
  const bk=bestKeep(R.k,G.dice);
  if(P(R.b).ai){R.keep=[1,2,4].map(b=>bk.m&b?1:0);G.msg=P(R.b).name+' garde '+(R.keep.some(x=>x)?'des dés':'rien')+' et relance.';render();later(grelThrow,1100);}
  else{R.keep=[0,0,0];G.msg='Raté pour ce lancer. Touchez les dés à garder, puis relancez.';render();}
}
function grelEnd(ok){
  const R=G.GR,a=P(R.a),b=P(R.b);
  if(ok){const g=ptsCombo(R.k,G.dice);add(R.b,R.s+g);add(R.a,-R.s);G.msg=S(R.b,'réussit','réussissez')+' : '+b.name+' '+pts(R.s+g)+', '+a.name+' '+pts(-R.s)+'.';}
  else{add(R.a,R.s);add(R.b,-R.s);G.msg=S(R.b,'échoue','échouez')+' : '+a.name+' '+pts(R.s)+', '+b.name+' '+pts(-R.s)+'.';}
  log(G.msg);render();
  later(()=>{if(!win())startTurn();},1800);
}

function win(){
  const top=Math.max(...G.players.map(p=>p.score));
  if(top<G.but)return false;
  const w=G.players.filter(p=>p.score===top);
  G.phase='over';
  G.msg=w.length>1?w.map(p=>p.name).join(' et ')+' finissent ex æquo avec '+top+' points : partie terminée.':(w[0].ai||G.mode==='duo'?w[0].name+' gagne la partie avec '+top+' points !':'Vous gagnez la partie avec '+top+' points !');
  log(G.msg);render();
  if(!G.compte&&window.Profil){G.compte=true;const moi=G.mode==='duo'?-1:0;Profil.fin('chouette',moi<0?null:G.players[0].score<top?'p':w.length>1?'n':'g',moi<0?{}:{score:G.players[0].score});}
  return true;
}
function endTurn(){if(win())return;G.cur=(G.cur+1)%G.players.length;startTurn();}

/* ---- affichage ---- */
function btn(txt,f,cls='btn',dis=false){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=txt;b.disabled=dis;b.onclick=f;return b;}
function render(){
  const cur=G.cur,me=human(cur);
  $('cd-status').textContent=G.msg;
  /* dés */
  const tray=$('cd-dice');tray.innerHTML='';
  const grel=G.phase==='grel',pick=grel&&human(G.GR.b)&&G.GR.n===1,gview=grel||!!(G.GR&&G.phase==='attente');
  G.dice.forEach((v,i)=>{
    const b=document.createElement('button');b.type='button';
    b.className='cd-die'+(i===2&&!gview?' cul':'')+(pick&&G.GR.keep[i]?' keep':'')+(pick?' pick':'')+(G.fresh.includes(i)?' fresh':'');
    b.innerHTML=dieSvg(v)+`<small>${gview?'Dé '+(i+1):i<2?'Chouette':'Cul'}</small>`;
    b.setAttribute('aria-label',(v?'Dé '+(i+1)+' : '+v:'Dé pas encore lancé')+(pick&&G.GR.keep[i]?', gardé':''));
    if(pick)b.onclick=()=>{G.GR.keep[i]^=1;G.fresh=[];render();};else b.tabIndex=-1;
    tray.appendChild(b);
  });
  G.fresh=[];
  if(G.phase!=='attente'&&G.phase!=='grel')G.GR=null;
  /* actions */
  const act=$('cd-act'),pan=$('cd-panel');act.innerHTML='';pan.innerHTML='';
  const nom=i=>G.mode==='ia'&&!P(i).ai?'vous':P(i).name;
  if(G.phase==='pre'&&me){
    act.append(btn('Lancer les chouettes',throwChouettes));
    if(P(cur).civet&&!G.civetBet)act.append(btn('Annoncer un Civet',()=>{G.phase='civet';G.sel={k:'chouette',m:20};render();},'btn alt'));
    G.players.forEach((q,i)=>{if(human(i)&&canGrel(i))act.append(btn(G.mode==='ia'?'Grelottine !':'Grelottine ! ('+q.name+')',()=>{stop();G.phase='grelChoix';G.sel={a:i,b:null,k:'chouette'};G.msg=q.name+' lance une Grelottine : choisissez qui défier et quoi exiger.';render();},'btn alt'));});
  }
  if(G.phase==='pre'&&!me)G.players.forEach((q,i)=>{if(human(i)&&canGrel(i))act.append(btn(G.mode==='ia'?'Grelottine !':'Grelottine ! ('+q.name+')',()=>{stop();G.phase='grelChoix';G.sel={a:i,b:null,k:'chouette'};render();},'btn alt'));});
  if(G.phase==='cul'&&me)act.append(btn('Lancer le cul',throwCul));
  if(G.phase==='sirop'&&me){
    act.append(btn('Prendre la chouette ('+pts(G.combo.pts)+')',takeChouette));
    act.append(btn('Je sirote !',sirote,'btn alt'));
    const v=G.combo.v;
    act.append(Object.assign(document.createElement('span'),{className:'cd-hint',textContent:'Sirop : on relance le cul ; un '+v+' donne un Cul de Chouette ('+pts(40+10*v)+'), sinon '+pts(-v*v)+(v===6?' et un Civet':'')+'.'}));
  }
  if(G.phase==='civet'){
    const box=document.createElement('div');box.className='cd-box';
    box.innerHTML=`<h3>Civet : sur quelle combinaison, et combien ?</h3>`;
    const ch=document.createElement('div');ch.className='cd-chips';
    for(const k of Object.keys(COMBOS)){const b=btn(COMBOS[k].n,()=>{G.sel.k=k;render();},'cd-chip');b.setAttribute('aria-pressed',G.sel.k===k);ch.append(b);}
    const l=document.createElement('label');l.textContent='Mise (1 à 102) : ';
    const inp=Object.assign(document.createElement('input'),{type:'number',min:1,max:102,value:G.sel.m,className:'cd-mise'});
    inp.oninput=()=>{G.sel.m=Math.max(1,Math.min(102,Math.round(+inp.value)||1));};l.append(inp);
    const row=document.createElement('div');row.className='cd-act';
    row.append(btn('Annoncer',()=>{const p=P(cur);p.civet=false;G.civetBet={k:G.sel.k,m:G.sel.m};log(S(cur,'annonce','annoncez')+' un Civet de '+G.sel.m+' sur '+COMBOS[G.sel.k].n+'.');G.phase='pre';G.msg='Civet annoncé : '+G.sel.m+' sur '+COMBOS[G.sel.k].n+'. Lancez les chouettes.';render();}),btn('Annuler',()=>{G.phase='pre';render();},'btn alt'));
    box.append(ch,l,row);pan.append(box);
  }
  if(G.phase==='grelChoix'){
    const s=G.sel,box=document.createElement('div');box.className='cd-box';
    box.innerHTML=`<h3>Grelottine de ${esc(P(s.a).name)}</h3><p style="margin:0">Défier :</p>`;
    const c1=document.createElement('div');c1.className='cd-chips';
    G.players.forEach((q,j)=>{if(j===s.a||!q.grel)return;if(s.b==null)s.b=j;const b=btn(q.name+' ('+q.score+')',()=>{s.b=j;render();},'cd-chip');b.setAttribute('aria-pressed',s.b===j);c1.append(b);});
    const p2=document.createElement('p');p2.style.margin='6px 0 0';p2.textContent='Combinaison exigée (mise = part du plus petit des deux scores) :';
    const c2=document.createElement('div');c2.className='cd-chips';
    for(const k of GREL){const b=btn(COMBOS[k].n+' · '+Math.round(COMBOS[k].pct*100)+' % = '+mise(k,s.a,s.b),()=>{s.k=k;render();},'cd-chip');b.setAttribute('aria-pressed',s.k===k);c2.append(b);}
    const row=document.createElement('div');row.className='cd-act';
    row.append(btn('Lancer le défi',()=>launchGrel(s.a,s.b,s.k),'btn',mise(s.k,s.a,s.b)<1),btn('Annuler',()=>startTurn(),'btn alt'));
    if(mise(s.k,s.a,s.b)<1)row.append(Object.assign(document.createElement('span'),{textContent:'Mise nulle : il faut des points des deux côtés.'}));
    box.append(c1,p2,c2,row);pan.append(box);
  }
  if(G.phase==='grel'&&human(G.GR.b)){
    const R=G.GR;
    act.append(btn(R.n===0?(G.mode==='ia'?'Lancer les trois dés':P(R.b).name+' : lancer les trois dés'):'Relancer',grelThrow));
  }
  if(G.phase==='paris'){
    const box=document.createElement('div');box.className='cd-box';
    box.innerHTML=`<h3>Paris sur le sirop de ${esc(P(cur).name)}</h3>`;
    G.players.forEach((q,j)=>{
      if(j===cur)return;
      const row=document.createElement('div');row.className='cd-row';
      row.append(Object.assign(document.createElement('b'),{textContent:q.name}));
      const b0=G.bets[j];
      if(q.ai){row.append(Object.assign(document.createElement('span'),{textContent:b0==='couche'?'Couche-Sirop':b0==='beau'?'Beau-Sirop !':OISEAUX[b0]+' ('+b0+')'}));}
      else{
        const ch=document.createElement('div');ch.className='cd-chips';
        const opt=[['couche','Couche-Sirop'],['beau','Beau-Sirop !'],...[1,2,3,4,5,6].map(v=>[v,OISEAUX[v]+' ('+v+')'])];
        for(const [v,t] of opt){const b=btn(t,()=>{G.bets[j]=v;ready();},'cd-chip');b.setAttribute('aria-pressed',b0===v);ch.append(b);}
        row.append(ch);
      }
      box.append(row);
    });
    pan.append(box);
    if(me)act.append(btn(betsDone()?'Lancer le sirop':'En attente des paris…',launchSirop,'btn',!betsDone()));
  }
  if(G.phase==='react'){
    const R=G.R,box=document.createElement('div');box.className='cd-box'+(R.over?'':' cd-react');
    box.innerHTML=`<h3>${R.type==='suite'?'Suite : tout le monde crie !':R.type==='cv'?'Chouette-Velute : le premier qui crie !':'Contre-Sirop : le premier qui crie !'}</h3>`;
    for(const j of R.el){
      const q=P(j),row=document.createElement('div');row.className='cd-row';
      row.append(Object.assign(document.createElement('b'),{textContent:q.name}));
      const rang=R.done.indexOf(j);
      if(rang>=0)row.append(Object.assign(document.createElement('span'),{className:'cd-ok',textContent:R.type==='suite'?'✓ '+(rang+1)+(rang?'e':'er'):'✓ le premier !'}));
      else if(q.ai)row.append(Object.assign(document.createElement('span'),{textContent:R.over?'—':'…'}));
      else{
        const types=R.type==='contre'?['contre']:['suite','cv'];
        /* au premier contact (pointerdown) : plus rapide, et le cri compte même si un autre joueur redessine le panneau */
        for(const t of types){const c=btn(CRI[t],e=>{if(e.detail===0)cri(j,t);},'cd-cri'+(t==='cv'?' b':t==='contre'?' c':''),R.over||!!R.bev[j+t]);c.onpointerdown=e=>{e.preventDefault();cri(j,t);};row.append(c);}
      }
      box.append(row);
    }
    pan.append(box);
  }
  if(G.phase==='over')act.append(btn('Rejouer',newGame));
  /* scores */
  const tb=$('cd-scores');tb.innerHTML='';
  G.players.forEach((q,i)=>{
    const tr=document.createElement('tr');if(i===cur&&G.phase!=='over')tr.className='on';
    const w=Math.max(0,Math.min(100,q.score/G.but*100));
    tr.innerHTML=`<td>${esc(q.name)}${q.grel?'<span class="cd-tag">Grelottine</span>':''}${q.civet?'<span class="cd-tag cv">Civet</span>':''}<div class="cd-bar"><i style="width:${w}%"></i></div></td><td class="n">${q.score}</td>`;
    tb.append(tr);
  });
  tb.insertAdjacentHTML('beforeend',`<tr><td colspan="2" style="font-size:13px;color:var(--mut)">Premier à ${G.but} points${G.neg?', scores négatifs permis':''}.</td></tr>`);
  $('cd-log').innerHTML=G.log.slice(0,14).map(t=>`<li>${esc(t)}</li>`).join('');
}
$('cd-new').onclick=newGame;
for(const id of ['cd-mode','cd-but','cd-neg'])$(id).onchange=newGame;
$('cd-n').onchange=newGame;
newGame();
}
