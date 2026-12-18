{
/* Trombines : jeu original de déduction par questions fermées, dans l'esprit de Qui est-ce ?
   24 visages dessinés par le code, noms et visuel propres au site.
   Contre l'ordinateur (facile ou malin) ou à deux sur le même écran, avec écran caché entre les tours. */
const css=`
.tb-wrap{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:clamp(12px,2vw,24px);align-items:start}
.tb-board{background:#3d6b5a;border-radius:20px;padding:clamp(8px,1.4vw,14px);box-shadow:inset 0 -6px 0 #0003;width:min(100%,calc((100svh - 260px)*1.16));margin:0 auto}
.view.jeu .tb-board{width:min(100%,calc((100svh - 150px)*1.16))}
.band.play.fs .tb-board{width:min(100%,calc((100svh - 110px)*1.16))}
.tb-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:clamp(4px,.8vw,8px)}
.tb-c{position:relative;border:0;padding:0;margin:0;border-radius:10px;overflow:hidden;background:#fff;cursor:pointer;aspect-ratio:5/6;box-shadow:0 3px 0 #0004;transition:transform .2s,filter .2s;color:#1a1a22}
.tb-c svg{display:block;width:100%;height:auto}
.tb-c .tb-n{position:absolute;left:0;right:0;bottom:0;background:#fffe;font:800 clamp(10px,1.2vw,14px)/1.5 Nunito,sans-serif;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tb-c.down{transform:perspective(300px) rotateX(58deg) translateY(10%);filter:grayscale(1) brightness(.55)}
.tb-c.down .tb-n{opacity:.2}
.tb-c.mine{box-shadow:0 0 0 4px #ffd23f}
.tb-guess .tb-c:not(.down){box-shadow:0 0 0 3px #ff7a59;animation:tb-p 1s infinite alternate}
@keyframes tb-p{to{transform:translateY(-3px)}}
.tb-side{display:flex;flex-direction:column;gap:10px}
.tb-me{display:flex;gap:10px;align-items:center;background:var(--bg);border:1px solid var(--line);border-radius:14px;padding:8px}
.tb-me .tb-c{width:70px;flex:none;cursor:default}
.tb-me span{font-size:13px;color:var(--mut)}.tb-me b{display:block;font:800 20px/1.1 "Baloo 2",sans-serif}
.tb-qs{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-bottom:6px}.tb-gl{font-weight:800;font-size:14px;margin-right:2px}
.tb-qs button{border:2px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;padding:3px 10px;min-height:36px;font-weight:700;cursor:pointer;font-size:14px}
.tb-qs button:hover:not(:disabled){border-color:var(--ink)}
.tb-qs button:disabled{opacity:.35;cursor:default}
.tb-log{font-size:14px;max-height:9.5em;overflow:auto;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:6px 10px;margin:0;list-style:none}
.tb-log li{margin:0 0 3px}.tb-log .y{color:#2e7d32;font-weight:800}.tb-log .n{color:#c8102e;font-weight:800}
.tb-ans{font:800 20px/1.25 "Baloo 2",sans-serif}
.tb-cover{display:grid;place-items:center;text-align:center;align-content:center;gap:10px;min-height:min(60svh,420px);background:var(--bg);border:1px solid var(--line);border-radius:20px;padding:20px}
.view.jeu .tb-side .q-legend{display:none}
@media(max-width:900px){.tb-wrap{grid-template-columns:minmax(0,1fr)}.tb-board{width:min(100%,calc((100svh - 330px)*1.16),640px)}}
@media(max-width:520px){.tb-grid{grid-template-columns:repeat(6,minmax(0,1fr));gap:3px}.tb-c{border-radius:6px}.tb-board{padding:6px;border-radius:12px;width:100%}}
.btq{background:#3d6b5a}.ltq{background:#2f5a4a}`;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));

/* nom, peau 0-4, cheveux (couleur ou '' = chauve), coupe, yeux, signes : L lunettes, C chapeau, B barbe, M moustache, O boucles d'oreilles */
const P=[
['Agathe',1,'roux','long','v','LO'],['Basile',2,'brun','court','m','B'],['Capucine',0,'blond','boucle','b','O'],['Dimitri',3,'noir','court','m','LM'],
['Elsa',4,'noir','long','m','CO'],['Fanch',0,'roux','court','b','BM'],['Gaspard',1,'blanc','court','b','LM'],['Hortense',2,'blanc','long','v','L'],
['Ilyes',3,'noir','boucle','m','B'],['Jade',1,'brun','long','m','C'],['Kofi',4,'','','m','L'],['Lison',0,'blond','long','b','C'],
['Marius',2,'brun','court','v','CM'],['Nadia',3,'brun','boucle','v','OL'],['Oscar',1,'','','b','M'],['Pia',4,'noir','court','v','O'],
['Quentin',0,'blond','court','v','L'],['Rosalie',2,'roux','boucle','m',''],['Samir',3,'noir','court','b','CB'],['Thaïs',1,'blond','boucle','m','LO'],
['Ulysse',2,'blanc','court','m','B'],['Violette',0,'roux','long','b','C'],['Wassim',4,'brun','court','m','ML'],['Yvonne',1,'blond','long','v','O']
].map(([n,peau,ch,coupe,yeux,s],i)=>({i,n,peau,ch,coupe,yeux,s}));
const has=(p,f)=>p.s.includes(f);
const Q=[
 ['Porte des lunettes ?',p=>has(p,'L'),'Porte…','des lunettes'],['Porte un chapeau ?',p=>has(p,'C'),'Porte…','un chapeau'],['Porte des boucles d’oreilles ?',p=>has(p,'O'),'Porte…','des boucles d’oreilles'],
 ['A une barbe ?',p=>has(p,'B'),'A…','une barbe'],['A une moustache ?',p=>has(p,'M'),'A…','une moustache'],['Est chauve ?',p=>!p.ch,'A…','le crâne chauve'],
 ['A les cheveux noirs ?',p=>p.ch==='noir','Cheveux…','noirs'],['A les cheveux bruns ?',p=>p.ch==='brun','Cheveux…','bruns'],['A les cheveux roux ?',p=>p.ch==='roux','Cheveux…','roux'],
 ['A les cheveux blonds ?',p=>p.ch==='blond','Cheveux…','blonds'],['A les cheveux blancs ?',p=>p.ch==='blanc','Cheveux…','blancs'],
 ['A les cheveux longs ?',p=>p.coupe==='long','Cheveux…','longs'],['A les cheveux bouclés ?',p=>p.coupe==='boucle','Cheveux…','bouclés'],['A les cheveux courts ?',p=>p.coupe==='court','Cheveux…','courts'],
 ['A les yeux bleus ?',p=>p.yeux==='b','Yeux…','bleus'],['A les yeux marron ?',p=>p.yeux==='m','Yeux…','marron'],['A les yeux verts ?',p=>p.yeux==='v','Yeux…','verts']
];
const GROUPS=[...new Set(Q.map(q=>q[2]))];
const SKIN=['#f6d7bf','#e8b98f','#c98d5e','#9a6440','#6b4228'],HAIR={noir:'#2b2321',brun:'#6b4226',roux:'#c4541f',blond:'#e8c35a',blanc:'#e4e1da'};
const EYE={b:'#3b82c4',m:'#5a3418',v:'#3f8f4a'},BG=['#ffe3d3','#dcefff','#e5f6d8','#fff2c2','#efe0ff','#d8f3f0'],SHIRT=['#e76f51','#2a9d8f','#577590','#f4a261','#9b5de5','#43aa8b','#f15bb5','#277da1'];
function face(p){
  const sk=SKIN[p.peau],hc=HAIR[p.ch]||'#3a2a22',dark=p.peau>=3?'#0006':'#0003';
  let s=`<svg viewBox="0 0 100 120" aria-hidden="true"><rect width="100" height="120" fill="${BG[p.i%6]}"/>`;
  if(p.coupe==='long')s+=`<path d="M24 50 Q22 22 50 18 Q78 22 76 50 L80 98 Q50 106 20 98z" fill="${hc}"/>`;
  s+=`<path d="M14 120 Q16 92 50 90 Q84 92 86 120z" fill="${SHIRT[(p.i*3)%8]}"/><rect x="43" y="74" width="14" height="18" fill="${sk}"/><path d="M43 86 q7 6 14 0v4h-14z" fill="${dark}"/>`;
  s+=`<circle cx="27" cy="55" r="6" fill="${sk}"/><circle cx="73" cy="55" r="6" fill="${sk}"/>`;
  s+=`<ellipse cx="50" cy="52" rx="23" ry="27" fill="${sk}"/>`;
  if(has(p,'O'))s+=`<circle cx="26" cy="64" r="3" fill="#f2c200" stroke="#a07800"/><circle cx="74" cy="64" r="3" fill="#f2c200" stroke="#a07800"/>`;
  if(p.coupe==='court')s+=`<path d="M27 50 Q25 24 50 23 Q76 24 73 50 Q70 36 58 34 Q44 38 30 36 Q28 42 27 50z" fill="${hc}"/>`;
  if(p.coupe==='long')s+=`<path d="M27 52 Q26 24 50 24 Q74 24 73 52 Q66 34 50 33 Q36 34 27 52z" fill="${hc}"/>`;
  if(p.coupe==='boucle'){s+=`<g fill="${hc}">`;for(const [x,y,r] of [[30,40,8],[38,30,9],[50,26,9],[62,30,9],[70,40,8],[27,51,6],[73,51,6],[44,33,7],[56,33,7]])s+=`<circle cx="${x}" cy="${y}" r="${r}"/>`;s+=`</g>`;}
  if(!p.ch)s+=`<path d="M30 40 Q34 30 42 28" stroke="#fff6" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  s+=`<path d="M35 45 q5 -3 10 0 M55 45 q5 -3 10 0" stroke="${p.ch?hc:'#3a2a22'}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  s+=`<ellipse cx="40" cy="53" rx="5" ry="4" fill="#fff"/><ellipse cx="60" cy="53" rx="5" ry="4" fill="#fff"/><circle cx="40.5" cy="53.3" r="2.7" fill="${EYE[p.yeux]}"/><circle cx="60.5" cy="53.3" r="2.7" fill="${EYE[p.yeux]}"/><circle cx="40.5" cy="53.3" r="1.1" fill="#111"/><circle cx="60.5" cy="53.3" r="1.1" fill="#111"/>`;
  s+=`<path d="M50 56 q-3 8 0 9 q2 0 3 -1" stroke="${dark}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  if(has(p,'B'))s+=`<path d="M28 58 Q30 84 50 86 Q70 84 72 58 Q66 72 50 72 Q34 72 28 58z" fill="${hc}"/>`;
  s+=`<path d="M42 70 q8 6 16 0" stroke="#8c3b3b" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  if(has(p,'M'))s+=`<path d="M38 68 Q44 62 50 66 Q56 62 62 68 Q56 66 50 69 Q44 66 38 68z" fill="${hc}" stroke="${hc}" stroke-width="1.5"/>`;
  if(has(p,'L'))s+=`<g fill="#ffffff30" stroke="#1a1a22" stroke-width="2.2"><circle cx="40" cy="53" r="8"/><circle cx="60" cy="53" r="8"/><path d="M48 52 q2 -2 4 0 M32 51 l-5 -2 M68 51 l5 -2" fill="none"/></g>`;
  if(has(p,'C')){const hcol=['#264653','#9b2226','#6a4c93','#bc6c25'][p.i%4];s+=`<ellipse cx="50" cy="31" rx="34" ry="7" fill="${hcol}"/><path d="M30 31 Q30 8 50 8 Q70 8 70 31z" fill="${hcol}"/><rect x="30" y="24" width="40" height="5" fill="#fff5"/>`;}
  return s+'</svg>';
}
const card=(p,cls='',attr='')=>`<button type="button" class="tb-c ${cls}" ${attr} aria-label="${p.n}">${face(p)}<span class="tb-n">${p.n}</span></button>`;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const root=document.getElementById('tb-app');
const $=id=>document.getElementById(id);
let G=null,T=null;

function menu(){
  clearTimeout(T);G=null;
  root.innerHTML=`<div class="tb-wrap"><div class="tb-cover"><h3>Trombines</h3><p style="max-width:52ch">Chaque joueur a un personnage secret parmi les 24 visages. À tour de rôle, posez une question à laquelle on répond par oui ou par non, baissez les visages qui ne conviennent plus, et soyez le premier à nommer le personnage de l’autre.</p>
  <div class="ctl" style="justify-content:center"><select id="tb-mode" aria-label="Adversaire"><option value="ia1">Contre l’ordinateur facile</option><option value="ia2" selected>Contre l’ordinateur malin</option><option value="duo">À deux sur cet écran</option></select>
  <label class="chk"><input type="checkbox" id="tb-auto" checked> Baisser les visages tout seul</label>
  <button class="btn" id="tb-go">Commencer</button></div></div>
  <div class="tb-side"><p class="q-legend">À deux, l’écran se cache entre chaque tour : passez l’appareil sans regarder le plateau de l’autre.</p></div></div>`;
  $('tb-go').onclick=start;
}
function start(){
  const mode=$('tb-mode').value,auto=$('tb-auto').checked;
  const pl=[0,1].map(k=>({name:mode==='duo'?'Joueur '+(k+1):k?'L’ordinateur':'Vous',secret:P[Math.random()*24|0],down:new Set(),log:[],ia:mode!=='duo'&&k===1}));
  G={mode,auto,pl,turn:Math.random()<.5?0:1,phase:'cover',asked:false,guess:false,over:null,lvl:mode==='ia1'?1:2};
  if(mode!=='duo'){G.turn=0;G.phase='play';}
  render();
}
const opp=k=>G.pl[1-k];
function ask(k,qi){
  const a=Q[qi][1](opp(k).secret);
  const pl=G.pl[k];
  pl.log.unshift({q:Q[qi][0],a});pl.used=pl.used||new Set();pl.used.add(qi);
  if(G.auto||pl.ia)for(const p of P)if(Q[qi][1](p)!==a)pl.down.add(p.i);
  G.asked={q:Q[qi][0],a};
  return a;
}
function guess(k,i){
  const ok=opp(k).secret.i===i;
  G.over={win:ok?k:1-k,who:k,name:P[i].n};
  G.phase='over';render();
  if(window.Profil)Profil.duel('quiestce',G.pl.map(p=>p.name),G.over.win);
}
function endTurn(){
  G.asked=false;G.guess=false;G.turn=1-G.turn;
  if(G.mode==='duo'){G.phase='cover';render();return;}
  render();
  if(G.turn===1)T=setTimeout(iaTurn,900);
}
function iaTurn(){
  const me=G.pl[1],cand=P.filter(p=>!me.down.has(p.i));
  if(cand.length===1||(G.lvl===2&&cand.length===2&&Math.random()<.5)){guess(1,cand[Math.random()*cand.length|0].i);return;}
  let best=[],bv=1e9;
  Q.forEach((q,qi)=>{
    if(me.used&&me.used.has(qi))return;
    const y=cand.filter(q[1]).length;if(!y||y===cand.length)return;
    const v=G.lvl===2?Math.abs(cand.length/2-y):(Math.random()*10);
    if(v<bv-1e-9){bv=v;best=[qi];}else if(Math.abs(v-bv)<1e-9)best.push(qi);
  });
  const qi=best[Math.random()*best.length|0];
  const a=ask(1,qi);
  G.iaMsg=`L’ordinateur demande si votre personnage ${Q[qi][0].replace(' ?','').replace(/^./,c=>c.toLowerCase())}. Réponse : <b class="${a?'y':'n'}">${a?'oui':'non'}</b>.`;
  endTurn();
}
function render(){
  if(!G)return;
  const k=G.mode==='duo'?G.turn:0,me=G.pl[k];
  if(G.phase==='cover'){
    root.innerHTML=`<div class="tb-cover"><h3>${G.pl[G.turn].name} : à vous de jouer</h3><p>Passez l’appareil à ${G.pl[G.turn].name}. L’autre joueur ne regarde pas l’écran.</p><button class="btn" id="tb-show">Je suis ${G.pl[G.turn].name}, voir mon plateau</button><button class="btn alt" id="tb-quit">Arrêter la partie</button></div>`;
    $('tb-show').onclick=()=>{G.phase='play';render();};$('tb-quit').onclick=menu;return;
  }
  const over=G.phase==='over',myTurn=!over&&(G.mode==='duo'||G.turn===0);
  const left=24-me.down.size;
  let status;
  if(over){const o=G.over,w=G.pl[o.win];
    status=o.win===o.who?`${G.pl[o.who].name==='Vous'?'Vous avez':G.pl[o.who].name+' a'} trouvé : c’était ${o.name} ! ${w.name==='Vous'?'Vous gagnez.':w.name+' gagne.'}`:`${G.pl[o.who].name==='Vous'?'Raté':G.pl[o.who].name+' se trompe'} : ce n’était pas ${o.name}. ${w.name==='Vous'?'Vous gagnez.':w.name+' gagne.'}`;}
  else if(!myTurn)status='L’ordinateur réfléchit…';
  else if(G.guess)status='Touchez le visage que vous désignez. Attention : une erreur fait perdre la partie.';
  else if(G.asked)status=G.auto?`Réponse : ${G.asked.a?'oui':'non'}. Les visages qui ne conviennent plus sont baissés.`:`Réponse : ${G.asked.a?'oui':'non'}. Baissez les visages qui ne conviennent plus, puis finissez votre tour.`;
  else status=`${G.mode==='duo'?me.name+', posez':'Posez'} une question ou désignez un personnage.`;
  const reveal=over?`<div class="tb-me">${card(G.pl[1-k].secret)}<div><span>Personnage ${G.mode==='duo'?'de '+G.pl[1-k].name:'de l’ordinateur'}</span><b>${G.pl[1-k].secret.n}</b></div></div>`:'';
  root.innerHTML=`<div class="tb-wrap"><div><div class="q-status" aria-live="polite">${status}</div>
    <div class="tb-board ${G.guess?'tb-guess':''}"><div class="tb-grid">${P.map(p=>card(p,me.down.has(p.i)?'down':'','data-i="'+p.i+'"')).join('')}</div></div></div>
    <div class="tb-side">
      <div class="tb-me">${card(me.secret,'mine')}<div><span>${G.mode==='duo'?'Personnage de '+me.name:'Votre personnage'}</span><b>${me.secret.n}</b><span>${left} visage${left>1?'s':''} encore debout</span></div></div>
      ${reveal}
      ${G.iaMsg&&G.mode!=='duo'?`<p class="tb-ans" style="font-size:16px;margin:0">${G.iaMsg}</p>`:''}
      ${G.mode!=='duo'&&!over?`<span style="font-size:14px;color:var(--mut)">Visages encore debout chez l’ordinateur : ${24-G.pl[1].down.size}</span>`:''}
      ${myTurn&&!G.asked&&!G.guess?`<div id="tb-qs">${GROUPS.map(g=>`<div class="tb-qs"><span class="tb-gl">${g}</span>${Q.map((q,i)=>q[2]!==g?'':`<button type="button" data-q="${i}" ${me.used&&me.used.has(i)?'disabled':''} title="${q[0]}">${q[3]}</button>`).join('')}</div>`).join('')}</div>`:''}
      <div class="ctl">${myTurn&&!G.asked?`<button class="btn ${G.guess?'':'alt'}" id="tb-g">${G.guess?'Revenir aux questions':'Désigner un personnage'}</button>`:''}
      ${myTurn&&G.asked?`<button class="btn" id="tb-end">${G.mode==='duo'?'Finir mon tour et cacher l’écran':'Finir mon tour'}</button>`:''}
      ${over?'<button class="btn" id="tb-again">Rejouer</button>':''}<button class="btn alt" id="tb-quit">Menu</button></div>
      ${me.log.length?`<ul class="tb-log">${me.log.map(l=>`<li>${l.q} <span class="${l.a?'y':'n'}">${l.a?'Oui':'Non'}</span></li>`).join('')}</ul>`:''}
      <p class="q-legend">Touchez un visage pour le baisser ou le relever. ${G.mode==='duo'?'Chacun voit son propre plateau.':''}</p>
    </div></div>`;
  const qs=$('tb-qs');if(qs)qs.onclick=e=>{const b=e.target.closest('button[data-q]');if(!b||b.disabled)return;ask(k,+b.dataset.q);G.iaMsg=G.mode==='duo'?'':G.iaMsg;render();};
  if($('tb-g'))$('tb-g').onclick=()=>{G.guess=!G.guess;render();};
  if($('tb-end'))$('tb-end').onclick=endTurn;
  if($('tb-again'))$('tb-again').onclick=menu;
  $('tb-quit').onclick=menu;
  root.querySelector('.tb-grid').onclick=e=>{
    const b=e.target.closest('.tb-c');if(!b||over)return;const i=+b.dataset.i;
    if(G.guess&&myTurn){if(me.down.has(i))return;guess(k,i);return;}
    me.down.has(i)?me.down.delete(i):me.down.add(i);b.classList.toggle('down');
    const sp=root.querySelector('.tb-me span:last-child');if(sp){const l=24-me.down.size;sp.textContent=`${l} visage${l>1?'s':''} encore debout`;}
  };
}
menu();
window.Trombines={face,P};
}
