{
/* Quiz des curieux : quiz par thème, jeu original de la Ludothèque.
   Deux ambiances : « Apprendre » (serious game : savoirs utiles, explication après chaque réponse,
   suivi des erreurs à revoir et maîtrise par thème) et « Le saviez-vous ? » (anecdotes surprenantes,
   chrono et bonus de rapidité), ou un mélange des deux.
   Seul ou à plusieurs sur un écran (chacun son tour), défi par lien (mêmes questions, même ordre),
   thèmes personnels écrits en texte simple et partageables par lien.
   Questions : quiz-questions.js (window.QUIZ_THEMES).
   Stockage : ludo-quiz-reglages, ludo-quiz-suivi (dernière réponse à chaque question), ludo-quiz-themes (thèmes perso). */
const BASE_TH=window.QUIZ_THEMES||[];
const root=document.getElementById('qz-app');
root.setAttribute('data-defile','');
const CLE_R='ludo-quiz-reglages',CLE_S='ludo-quiz-suivi',CLE_P='ludo-quiz-themes';
const lire=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
const ecrire=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const NOMS=['Alice','Bruno','Chloé','David','Emma','Farid'];
const MODES={S:{ico:'🎓',nom:'Apprendre',txt:'Des savoirs utiles, une explication après chaque réponse, vos erreurs gardées pour les revoir.'},
  F:{ico:'💡',nom:'Le saviez-vous ?',txt:'Des anecdotes étonnantes et des idées reçues à démonter, pour le plaisir.'},
  M:{ico:'🎲',nom:'Mélange',txt:'Un peu des deux, au hasard.'}};

let R=Object.assign({th:BASE_TH.map(t=>t.id),m:'S',n:10,chrono:0,nb:1,noms:NOMS.slice(),chronoF:20},lire(CLE_R,{}));
let SUIVI=lire(CLE_S,{});
let PERSO=lire(CLE_P,[]);
let phase='cfg',G=null,defi=null,importe=null,edition=null,timer=null;

const themes=()=>BASE_TH.concat(PERSO.map(p=>Object.assign({perso:true,c:'#555b6e'},p)));
const POLITIQUE=['po','av'];  // raccourci « Quiz politique » et lien #quiz/politique
const theme=id=>themes().find(t=>t.id===id);
const qid=(t,i)=>t+':'+i;

/* ---------- hasard reproductible (défis) ---------- */
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
const melanger=(l,r)=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]];}return l;};

/* ---------- choix des questions ---------- */
function pioche(o){
  const r=rng(o.seed);
  let lots=[];
  for(const id of o.th){
    const t=theme(id);if(!t)continue;
    let l=t.q.map((q,i)=>({t,i,q})).filter(x=>o.m==='M'||t.perso||x.q[0]===o.m);
    if(o.seuls)l=l.filter(x=>o.seuls.includes(qid(t.id,x.i)));
    if(l.length)lots.push(melanger(l,r));
  }
  lots=melanger(lots,r);
  /* un thème après l'autre, pour varier */
  const out=[];let k=0;
  while(out.length<o.total&&lots.some(l=>l.length)){const l=lots[k++%lots.length];if(l.length)out.push(l.shift());}
  return out.map(({t,i,q})=>{
    const ch=melanger([q[2]].concat(q[3]),r);
    return {th:t.id,i,type:t.perso?'P':q[0],q:q[1],ok:q[2],ch,bon:ch.indexOf(q[2]),ex:q[4]||''};
  });
}
function nbDispo(th,m){let n=0;for(const id of th){const t=theme(id);if(t)n+=t.q.filter(q=>m==='M'||t.perso||q[0]===m).length;}return n;}
const erreurs=()=>Object.keys(SUIVI).filter(k=>SUIVI[k]&&SUIVI[k].ok===false&&(()=>{const[t,i]=k.split(':');const x=theme(t);return x&&x.q[+i];})());
function maitrise(t){let ok=0;for(let i=0;i<t.q.length;i++){const s=SUIVI[qid(t.id,i)];if(s&&s.ok)ok++;}return t.q.length?ok/t.q.length:0;}

/* ---------- liens (défi, thème perso) : JSON en base64url, compressé si possible ---------- */
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const deb64=s=>{const b=atob(s.replace(/-/g,'+').replace(/_/g,'/'));const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
async function flux(u8,T){const s=new Blob([u8]).stream().pipeThrough(new T('deflate-raw'));return new Uint8Array(await new Response(s).arrayBuffer());}
async function coder(o){const u=new TextEncoder().encode(JSON.stringify(o));
  if(window.CompressionStream){try{return 'z'+b64(await flux(u,CompressionStream));}catch(e){}}return 'j'+b64(u);}
async function decoder(s){let u=deb64(s.slice(1));if(s[0]==='z')u=await flux(u,DecompressionStream);return JSON.parse(new TextDecoder().decode(u));}
const adresse=h=>location.href.split('#')[0]+'#quiz/'+h;

/* ---------- thèmes perso : texte simple ---------- */
const AIDE_TXT=`Une question par bloc, séparés par une ligne vide :
Quelle est la capitale du Canada ?
* Ottawa
- Toronto
- Montréal
> Ottawa a été choisie en 1857 par la reine Victoria.

« * » = bonne réponse, « - » = mauvaise (1 à 5), « > » = explication (facultative).`;
function lireTexte(txt){
  const q=[],err=[];
  const blocs=txt.replace(/\r/g,'').split(/\n\s*\n/).map(b=>b.split('\n').map(l=>l.trim()).filter(Boolean)).filter(b=>b.length);
  blocs.forEach((b,k)=>{
    let qu='',bon=null,faux=[],ex=[];
    for(const l of b){
      if(/^\*/.test(l)){if(bon==null)bon=l.replace(/^\*\s*/,'');else faux.push(l.replace(/^\*\s*/,''));}
      else if(/^[-–]/.test(l))faux.push(l.replace(/^[-–]\s*/,''));
      else if(/^>/.test(l))ex.push(l.replace(/^>\s*/,''));
      else qu+=(qu?' ':'')+l;
    }
    faux=faux.filter(Boolean).slice(0,5);
    if(!qu||!bon||!faux.length)err.push(k+1);else q.push(['S',qu.slice(0,300),bon.slice(0,160),faux.map(f=>f.slice(0,160)),ex.join(' ').slice(0,600)]);
  });
  return {q,err};
}
const versTexte=t=>t.q.map(q=>[q[1],'* '+q[2]].concat(q[3].map(f=>'- '+f),q[4]?['> '+q[4]]:[]).join('\n')).join('\n\n');

/* ---------- styles ---------- */
const CSS=`<style>
#qz-app [hidden]{display:none!important}
#qz-app{max-width:880px;margin:0 auto}
.qz-h{font:800 22px/1.2 "Baloo 2",sans-serif;margin:4px 0 10px}
.qz-lab{font-weight:800;color:var(--mut);margin:16px 0 8px;font-size:15px}
.qz-modes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.qz-mode{display:flex;flex-direction:column;gap:4px;text-align:left;border:3px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink);padding:12px 14px;cursor:pointer;font:inherit}
.qz-mode b{font:800 18px/1.2 "Baloo 2",sans-serif}.qz-mode span{font-size:14px;color:var(--mut)}
.qz-mode.on{border-color:#f2a541;background:light-dark(#fff4e0,#33291a)}
.qz-ths{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
.qz-th{position:relative;display:flex;align-items:center;gap:8px;text-align:left;border:3px solid var(--line);border-radius:14px;background:var(--bg);color:var(--ink);padding:9px 10px 14px;cursor:pointer;font:700 15px/1.2 Nunito,sans-serif;min-height:56px}
.qz-th .qz-ico{font-size:24px;line-height:1}
.qz-th.on{border-color:var(--c);background:light-dark(color-mix(in srgb,var(--c) 12%,#fff),color-mix(in srgb,var(--c) 30%,#121318))}
.qz-th:not(.on){opacity:.6}
.qz-th .qz-m{position:absolute;left:10px;right:10px;bottom:5px;height:4px;border-radius:3px;background:var(--line);overflow:hidden}
.qz-th .qz-m i{display:block;height:100%;background:#2a9d4b}
.qz-th.qz-add{opacity:1;border-style:dashed;justify-content:center;color:var(--mut)}
.qz-th .qz-ed{margin-left:auto;font-size:13px;color:var(--mut);padding:2px 4px}
.qz-seg{display:inline-flex;flex-wrap:wrap;gap:6px}
.qz-seg button{border:2px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;padding:6px 14px;min-height:40px;font:800 15px Nunito,sans-serif;cursor:pointer}
.qz-seg button.on{border-color:#f2a541;background:light-dark(#fff4e0,#33291a)}
.qz-row{display:flex;flex-wrap:wrap;gap:8px 22px;align-items:flex-start}
.qz-noms{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.qz-noms .d-in{width:140px;margin:0}
.qz-go{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;margin-top:12px;position:sticky;bottom:0;z-index:2;box-shadow:0 24px 0 var(--panel);padding:10px 0;background:var(--panel);border-top:1px solid var(--line)}
.qz-dispo{color:var(--mut);font-weight:700;font-size:14px}
.qz-banner{border-radius:14px;padding:12px 14px;margin:0 0 14px;background:light-dark(#eef6ff,#1b2636);border:2px solid #4a90d9}
.qz-banner p{margin:0 0 8px}
.qz-top{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin-bottom:8px;font-weight:800}
.qz-pill{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:3px 12px;color:#fff;background:var(--c);font-size:14px}
.qz-cpt{color:var(--mut);font-size:15px}
.qz-tour{margin-left:auto;font-size:16px}
.qz-bar{height:8px;border-radius:5px;background:var(--line);overflow:hidden;margin:0 0 12px}
.qz-bar i{display:block;height:100%;background:#f2a541;transition:width .1s linear}
.qz-bar.vite i{background:#d64545}
.qz-card{border-radius:18px;padding:18px 20px;background:var(--c);color:#fff;box-shadow:0 10px 20px -14px #000a;margin-bottom:14px}
.qz-card .qz-kind{font:800 13px Nunito,sans-serif;opacity:.85;text-transform:uppercase;letter-spacing:.5px}
.qz-card .qz-qq{font:800 clamp(20px,2.8vw,27px)/1.3 "Baloo 2",sans-serif;margin-top:6px}
.qz-ch{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.qz-ch.deux{grid-template-columns:minmax(0,1fr)}
.qz-r{display:flex;gap:10px;align-items:center;text-align:left;border:3px solid var(--line);border-radius:14px;background:var(--bg);color:var(--ink);padding:12px 14px;min-height:60px;font:700 17px/1.3 Nunito,sans-serif;cursor:pointer}
.qz-r .qz-l{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--panel);border:2px solid var(--line);font:800 15px "Baloo 2",sans-serif}
.qz-r:hover:not(:disabled){border-color:var(--c)}
.qz-r:disabled{cursor:default}
.qz-r.bon{border-color:#2a9d4b;background:light-dark(#e2f5e7,#1d3a26)}.qz-r.bon .qz-l{background:#2a9d4b;border-color:#2a9d4b;color:#fff}
.qz-r.faux{border-color:#d64545;background:light-dark(#fde6e6,#3d1f22)}.qz-r.faux .qz-l{background:#d64545;border-color:#d64545;color:#fff}
.qz-r.off{opacity:.35}
.qz-ex{margin-top:14px;border-radius:14px;padding:12px 14px;background:var(--panel);border:2px solid var(--line)}
.qz-ex .qz-v{font:800 19px "Baloo 2",sans-serif;margin-bottom:4px}
.qz-ex .qz-v.oui{color:#2a9d4b}.qz-ex .qz-v.non{color:#d64545}
.qz-ex p{margin:0}
.qz-act{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:12px}
.qz-sc{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 0;padding:0;list-style:none}
.qz-sc li{border:2px solid var(--line);border-radius:999px;padding:3px 12px;font-weight:800;font-size:14px}
.qz-sc li.on{border-color:#f2a541}
.qz-serie{color:#d9480f}
.qz-res{font:800 clamp(22px,3vw,30px)/1.2 "Baloo 2",sans-serif;margin:0 0 6px}
.qz-big{font:800 46px/1 "Baloo 2",sans-serif;color:#f2a541}
.qz-cl{list-style:none;padding:0;margin:10px 0;display:grid;gap:6px}
.qz-cl li{display:flex;justify-content:space-between;gap:10px;border:2px solid var(--line);border-radius:12px;padding:8px 12px;font-weight:800}
.qz-cl li:first-child{border-color:#f2a541}
.qz-bt{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px;margin:8px 0}
.qz-bt div{border-radius:10px;padding:6px 10px;border-left:6px solid var(--c);background:var(--panel);font-weight:700;font-size:14px}
.qz-ret{display:grid;gap:8px;margin:8px 0}
.qz-ret div{border-radius:12px;padding:10px 12px;border:2px solid var(--line);background:var(--bg)}
.qz-ret b{display:block}.qz-ret .qz-ok{color:#2a9d4b;font-weight:800}.qz-ret .qz-ko{color:#d64545;text-decoration:line-through}
.qz-ret p{margin:4px 0 0;color:var(--mut);font-size:15px}
.qz-lien{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.qz-lien .d-in{flex:1;min-width:220px;width:auto;margin:0}
.qz-edit textarea{width:100%;min-height:260px;font:15px/1.4 ui-monospace,Menlo,Consolas,monospace;border:2px solid var(--line);border-radius:10px;padding:10px;background:var(--bg);color:var(--ink);box-sizing:border-box}
.qz-edit pre{white-space:pre-wrap;background:var(--panel);border-radius:10px;padding:10px;font-size:13px;margin:6px 0 10px}
.qz-pb{color:#d64545;font-weight:700}
@media (max-width:640px){.qz-modes{grid-template-columns:minmax(0,1fr)}.qz-mode span{display:none}.qz-ch{grid-template-columns:minmax(0,1fr)}.qz-tour{margin-left:0}}
</style>`;

/* ---------- écran de préparation ---------- */
function rendreCfg(){
  arreterChrono();
  const ths=themes(),err=erreurs();
  R.th=R.th.filter(id=>theme(id));
  const dispo=nbDispo(R.th,R.m);
  const total=Math.min(R.n*R.nb,dispo-dispo%R.nb);
  root.innerHTML=CSS+`
  ${importe?`<div class="qz-banner"><p><b>Thème partagé : ${esc(importe.ico||'❓')} ${esc(importe.nom)}</b> (${importe.q.length} question${importe.q.length>1?"s":""})</p>
    <div class="qz-act" style="margin:0"><button class="btn" data-a="imp-ok">Ajouter à mes thèmes</button><button class="btn alt" data-a="imp-non">Non merci</button></div></div>`:''}
  ${defi?`<div class="qz-banner"><p><b>${esc(defi.nom||'Un ami')} vous défie !</b> ${defi.sc} bonne${defi.sc>1?'s':''} réponse${defi.sc>1?'s':''} sur ${defi.t}, ${defi.pts} points, en mode « ${esc(MODES[defi.m].nom)} »${defi.c?', chrono '+defi.c+' s':''}. Mêmes questions, dans le même ordre : à vous de faire mieux.</p>
    <div class="qz-act" style="margin:0"><button class="btn" data-a="defi-go">Relever le défi</button><button class="btn alt" data-a="defi-non">Plus tard</button></div></div>`:''}
  <div class="qz-h">Préparer le quiz</div>
  <div class="qz-lab">Ambiance</div>
  <div class="qz-modes">${Object.keys(MODES).map(k=>`<button class="qz-mode${R.m===k?' on':''}" data-m="${k}" aria-pressed="${R.m===k}"><b>${MODES[k].ico} ${MODES[k].nom}</b><span>${MODES[k].txt}</span></button>`).join('')}</div>
  <div class="qz-lab">Thèmes <span class="qz-seg" style="margin-left:8px;vertical-align:middle"><button data-a="tous">Tous</button><button data-a="aucun">Aucun</button><button data-a="politique">🗳️ Quiz politique</button></span></div>
  <div class="qz-ths">${ths.map(t=>{const m=maitrise(t);return `<button class="qz-th${R.th.includes(t.id)?' on':''}" data-t="${esc(t.id)}" style="--c:${esc(t.c)}" aria-pressed="${R.th.includes(t.id)}" title="${Math.round(m*100)} % de bonnes réponses la dernière fois"><span class="qz-ico">${esc(t.ico||'❓')}</span><span>${esc(t.nom)}</span>${t.perso?`<span class="qz-ed" data-e="${esc(t.id)}" role="button" aria-label="Modifier">✎</span>`:''}<span class="qz-m"><i style="width:${Math.round(m*100)}%"></i></span></button>`;}).join('')}
    <button class="qz-th qz-add" data-a="creer">＋ Créer un thème</button></div>
  <div class="qz-row">
    <div><div class="qz-lab">${R.nb>1?'Questions par joueur':'Questions'}</div><div class="qz-seg">${[5,10,15,20].map(n=>`<button data-n="${n}" class="${R.n===n?'on':''}">${n}</button>`).join('')}</div></div>
    <div><div class="qz-lab">Chrono</div><div class="qz-seg">${[[0,'Sans'],[30,'30 s'],[20,'20 s'],[10,'10 s']].map(([c,l])=>`<button data-c="${c}" class="${R.chrono===c?'on':''}">${l}</button>`).join('')}</div></div>
    <div><div class="qz-lab">Joueurs, chacun son tour</div><div class="qz-seg">${[1,2,3,4,5,6].map(n=>`<button data-j="${n}" class="${R.nb===n?'on':''}">${n}</button>`).join('')}</div></div>
  </div>
  ${R.nb>1?`<div class="qz-noms">${Array.from({length:R.nb},(_,i)=>`<input class="d-in" data-nom="${i}" maxlength="14" value="${esc(R.noms[i]||NOMS[i])}" aria-label="Nom du joueur ${i+1}">`).join('')}</div>`:''}
  <div class="qz-go">
    <button class="btn" data-a="go"${total?'':' disabled'}>Commencer le quiz</button>
    ${err.length?`<button class="btn alt" data-a="revoir">Revoir mes erreurs (${err.length})</button>`:''}
    <span class="qz-dispo">${total?`${total} question${total>1?'s':''}${dispo<R.n*R.nb?` (toutes celles de ces thèmes)`:''}`:'Choisissez au moins un thème qui a des questions dans cette ambiance.'}</span>
  </div>`;
}

/* ---------- éditeur de thème perso ---------- */
function rendreEdit(){
  arreterChrono();
  const e=edition;
  const {q,err}=lireTexte(e.txt);
  root.innerHTML=CSS+`<div class="qz-edit">
  <div class="qz-h">${e.id?'Modifier mon thème':'Créer un thème'}</div>
  <p>Pour réviser un cours, préparer une formation ou faire deviner des souvenirs de famille : écrivez vos questions, elles se jouent comme les autres thèmes. Elles restent sur cet appareil ; le bouton « Partager » donne un lien pour les envoyer.</p>
  <div class="qz-row"><div><div class="qz-lab">Nom</div><input class="d-in" id="qz-enom" maxlength="30" value="${esc(e.nom)}" placeholder="Ex. : Révisions du brevet"></div>
  <div><div class="qz-lab">Icône</div><input class="d-in" id="qz-eico" maxlength="4" style="width:70px" value="${esc(e.ico)}"></div></div>
  <div class="qz-lab">Questions</div>
  <pre>${esc(AIDE_TXT)}</pre>
  <textarea id="qz-etxt" spellcheck="true" aria-label="Questions du thème">${esc(e.txt)}</textarea>
  <p id="qz-eetat" class="${err.length?'qz-pb':'qz-dispo'}">${etatEdit(q,err)}</p>
  <div class="qz-act">
    <button class="btn" data-a="e-ok">Enregistrer</button>
    ${e.id?`<button class="btn alt" data-a="e-part">Partager</button><button class="btn alt" data-a="e-sup">Supprimer</button>`:''}
    <button class="btn alt" data-a="e-annule">Retour</button>
  </div>
  <div id="qz-elien"></div></div>`;
}
const etatEdit=(q,err)=>`${q.length} question${q.length>1?'s':''} prête${q.length>1?'s':''}`+(err.length?` · bloc${err.length>1?'s':''} incomplet${err.length>1?'s':''} : n° ${err.join(', ')} (il faut une question, une « * » et au moins une « - »)`:'');

/* ---------- partie ---------- */
function lancer(o){
  G={o,qs:pioche(o),k:0,pl:o.noms.map(nom=>({nom,pts:0,bon:0,serie:0,joker:1})),rep:[],fini:false};
  if(!G.qs.length){G=null;rendreCfg();return;}
  phase='jeu';rendreQ();enHaut();
}
/* nouvel écran : on le montre depuis le haut, même si l'écran d'avant avait défilé */
function enHaut(){
  const b=root.closest('.band.play');if(b)b.scrollTop=0;
  if(root.getBoundingClientRect().top<0)root.scrollIntoView({block:'start'});
}
const joueur=()=>G.pl[G.k%G.pl.length];
function rendreQ(){
  const x=G.qs[G.k],t=theme(x.th)||{nom:'?',ico:'❓',c:'#555'},j=joueur(),r=G.rep[G.k];
  const kind=x.type==='S'?'🎓 À savoir':x.type==='F'?'💡 Le saviez-vous ?':'✎ '+t.nom;
  root.innerHTML=CSS+`<div style="--c:${esc(t.c)}">
  <div class="qz-top"><span class="qz-pill">${esc(t.ico)} ${esc(t.nom)}</span><span class="qz-cpt">Question ${G.k+1} sur ${G.qs.length}</span>
    ${G.pl.length>1?`<span class="qz-tour">À ${esc(j.nom)} de répondre</span>`:`<span class="qz-tour">${j.pts} pts${j.serie>=2?` <span class="qz-serie">🔥 ${j.serie}</span>`:''}</span>`}</div>
  ${G.o.chrono?`<div class="qz-bar" id="qz-bar"><i style="width:100%"></i></div>`:''}
  <div class="qz-card"><div class="qz-kind">${kind}</div><div class="qz-qq">${esc(x.q)}</div></div>
  <div class="qz-ch${x.ch.length<=2?' deux':''}">${x.ch.map((c,i)=>`<button class="qz-r" data-r="${i}"><span class="qz-l">${'ABCDEF'[i]}</span><span>${esc(c)}</span></button>`).join('')}</div>
  <div id="qz-apres"></div>
  <div class="qz-act" id="qz-avant">${x.ch.length>2?`<button class="btn alt" data-a="joker"${j.joker?'':' disabled'}>50/50${G.pl.length>1?' ('+esc(j.nom)+')':''}</button>`:''}<button class="btn alt" id="qz-quit" data-a="quit">Arrêter</button></div>
  ${G.pl.length>1?`<ul class="qz-sc">${G.pl.map(p=>`<li class="${p===j?'on':''}">${esc(p.nom)} : ${p.pts}${p.serie>=2?' 🔥':''}</li>`).join('')}</ul>`:''}
  </div>`;
  if(r)montrer();else if(G.o.chrono)demarrerChrono();
}
function demarrerChrono(){
  arreterChrono();
  const tot=G.o.chrono*1000;let reste=tot,av=performance.now();
  G.t0={tot,reste:()=>reste};
  timer=setInterval(()=>{
    const n=performance.now(),dt=n-av;av=n;
    if(root.offsetParent===null||document.hidden)return;  // vue cachée : pause
    reste-=dt;
    const b=document.getElementById('qz-bar');
    if(b){b.firstElementChild.style.width=Math.max(0,reste/tot*100)+'%';b.classList.toggle('vite',reste<tot*.3);}
    if(reste<=0)repondre(-1);
  },100);
}
function arreterChrono(){if(timer){clearInterval(timer);timer=null;}}
function repondre(i){
  if(!G||G.rep[G.k])return;
  const x=G.qs[G.k],j=joueur(),ok=i===x.bon;
  let pts=0;
  if(ok){
    pts=10;
    if(G.o.chrono&&G.t0)pts+=Math.round(10*Math.max(0,G.t0.reste())/G.t0.tot);
    j.serie++;if(j.serie>=3)pts+=5;
    j.bon++;j.pts+=pts;
  }else j.serie=0;
  arreterChrono();
  G.rep[G.k]={i,ok,pts,j:G.k%G.pl.length};
  {const k=qid(x.th,x.i),s=SUIVI[k]||{n:0,b:0};s.n++;if(ok)s.b++;s.ok=ok;s.d=Date.now();SUIVI[k]=s;ecrire(CLE_S,SUIVI);}
  rendreQ();
}
function montrer(){
  const x=G.qs[G.k],r=G.rep[G.k],t=theme(x.th)||{};
  root.querySelectorAll('.qz-r').forEach((b,i)=>{b.disabled=true;if(i===x.bon)b.classList.add('bon');else if(i===r.i)b.classList.add('faux');else if(G.off&&G.off.includes(i))b.classList.add('off');});
  const av=document.getElementById('qz-avant');if(av)av.hidden=true;
  const der=G.k+1>=G.qs.length;
  const v=r.ok?`Bonne réponse !${r.pts>10?` +${r.pts} pts`:''}`:r.i<0?`Temps écoulé ! C’était : ${x.ok}`:`Raté ! C’était : ${x.ok}`;
  document.getElementById('qz-apres').innerHTML=`<div class="qz-ex"><div class="qz-v ${r.ok?'oui':'non'}">${esc(v)}</div>${x.ex?`<p>${esc(x.ex)}</p>`:''}</div>
  <div class="qz-act"><button class="btn" data-a="suite">${der?'Voir le bilan':G.pl.length>1?`Question suivante (${esc(G.pl[(G.k+1)%G.pl.length].nom)})`:'Question suivante'}</button><button class="btn alt" id="qz-quit" data-a="quit">Arrêter</button></div>`;
  const s=root.querySelector('[data-a="suite"]');if(s)s.focus({preventScroll:true});
}
function joker(){
  const x=G.qs[G.k],j=joueur();if(!j.joker||G.rep[G.k]||x.ch.length<=2)return;
  j.joker=0;
  const faux=x.ch.map((_,i)=>i).filter(i=>i!==x.bon);
  const r=rng(G.o.seed+G.k*7919);const off=melanger(faux,r).slice(0,x.ch.length-2);
  G.off=off;
  root.querySelectorAll('.qz-r').forEach((b,i)=>{if(off.includes(i)){b.disabled=true;b.classList.add('off');}});
  const jb=root.querySelector('[data-a="joker"]');if(jb)jb.disabled=true;
}
function suite(){
  G.off=null;
  if(G.k+1>=G.qs.length){fin();return;}
  G.k++;rendreQ();
}

/* ---------- bilan ---------- */
function fin(){
  arreterChrono();
  G.fini=true;phase='fin';
  const pl=G.pl,solo=pl.length===1,j=pl[0];
  const parTh={};
  G.qs.forEach((x,k)=>{const a=parTh[x.th]||(parTh[x.th]={n:0,b:0});a.n++;if(G.rep[k]&&G.rep[k].ok)a.b++;});
  const rates=G.qs.map((x,k)=>({x,r:G.rep[k]})).filter(o=>o.r&&!o.r.ok);
  const classes=pl.map((p,i)=>({p,i})).sort((a,b)=>b.p.pts-a.p.pts||b.p.bon-a.p.bon);
  const hi=classes[0].p.pts,ex=classes.filter(c=>c.p.pts===hi).length>1;
  let titre;
  if(solo)titre=`Partie terminée : ${j.bon} bonne${j.bon>1?'s':''} réponse${j.bon>1?'s':''} sur ${G.qs.length}`;
  else titre=ex?`Partie terminée : égalité en tête à ${hi} points`:`Partie terminée : ${classes[0].p.nom} gagne avec ${hi} points !`;
  let vsDefi='';
  if(G.o.defi){const d=G.o.defi;vsDefi=j.pts>d.pts?`Défi relevé : vous battez ${d.nom||'votre ami'} (${d.pts} points) !`:j.pts===d.pts?`Égalité parfaite avec ${d.nom||'votre ami'} !`:`${d.nom||'Votre ami'} garde l’avantage avec ${d.pts} points.`;}
  const pct=Math.round(j.bon/G.qs.length*100);
  const mot=pct===100?'Sans faute, bravo !':pct>=80?'Excellent !':pct>=60?'Bien joué !':pct>=40?'Pas mal, on progresse.':'De quoi apprendre plein de choses !';
  const err=erreurs().length;
  root.innerHTML=CSS+`<div>
  <h3 class="qz-res qz-status">${esc(titre)}</h3>
  ${solo?`<p><span class="qz-big">${j.pts}</span> points · ${pct} % · ${esc(mot)}</p>`:`<ol class="qz-cl">${classes.map(c=>`<li><span>${esc(c.p.nom)}</span><span>${c.p.pts} pts · ${c.p.bon}/${G.qs.length/pl.length}</span></li>`).join('')}</ol>`}
  ${vsDefi?`<p><b>${esc(vsDefi)}</b></p>`:''}
  <div class="qz-bt">${Object.keys(parTh).map(id=>{const t=theme(id)||{nom:id,ico:'',c:'#555'},a=parTh[id];return `<div style="--c:${esc(t.c)}">${esc(t.ico)} ${esc(t.nom)} : ${a.b}/${a.n}</div>`;}).join('')}</div>
  <div class="qz-act">
    <button class="btn" data-a="rejouer">Rejouer</button>
    <button class="btn alt" data-a="cfg">Changer de thèmes</button>
    ${solo&&!G.o.seuls&&G.o.th.every(id=>!(theme(id)||{}).perso)?`<button class="btn alt" data-a="defier">Défier un ami</button>`:''}
    ${err?`<button class="btn alt" data-a="revoir">Revoir mes erreurs (${err})</button>`:''}
  </div>
  <div id="qz-lien"></div>
  ${rates.length?`<div class="qz-lab">${G.o.m==='F'?'Les anecdotes à retenir':'À retenir'}</div>
  <div class="qz-ret">${rates.map(({x,r})=>`<div><b>${esc(x.q)}</b>${r.i>=0?`<span class="qz-ko">${esc(x.ch[r.i])}</span> `:''}<span class="qz-ok">✓ ${esc(x.ok)}</span>${x.ex?`<p>${esc(x.ex)}</p>`:''}${pl.length>1?`<p>(${esc(pl[r.j].nom)})</p>`:''}</div>`).join('')}</div>`:''}
  </div>`;
  {
    if(window.Profil)Profil.fin('quiz',G.o.defi?(j.pts>G.o.defi.pts?'g':j.pts===G.o.defi.pts?'n':'p'):null,solo?{score:j.pts}:{});
    if(window.Tournoi&&!solo)Tournoi.signaler('quiz',{places:pl.map(p=>({nom:p.nom,score:p.pts})),gagnant:ex?undefined:classes[0].i});
  }
  enHaut();
}

/* ---------- actions ---------- */
function opts(extra){
  const total=Math.min(R.n*R.nb,(()=>{const d=nbDispo(R.th,R.m);return d-d%R.nb;})());
  return Object.assign({seed:(Math.random()*2**31)>>>0,th:R.th.slice(),m:R.m,total,chrono:R.chrono,noms:R.nb>1?R.noms.slice(0,R.nb).map((n,i)=>n||NOMS[i]):['Vous']},extra||{});
}
const garder=()=>ecrire(CLE_R,R);
root.addEventListener('click',async e=>{
  const ed=e.target.closest('[data-e]');
  if(ed){e.stopPropagation();const t=PERSO.find(p=>p.id===ed.dataset.e);if(t){edition={id:t.id,nom:t.nom,ico:t.ico||'✎',txt:versTexte(t)};phase='edit';rendreEdit();}return;}
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.m){R.m=b.dataset.m;if(R.m==='F'&&!R.chrono)R.chrono=R.chronoF||20;else if(R.m==='S')R.chrono=0;garder();rendreCfg();return;}
  if(b.dataset.t){const id=b.dataset.t;R.th=R.th.includes(id)?R.th.filter(x=>x!==id):R.th.concat(id);garder();rendreCfg();return;}
  if(b.dataset.n){R.n=+b.dataset.n;garder();rendreCfg();return;}
  if(b.dataset.c){R.chrono=+b.dataset.c;if(R.chrono)R.chronoF=R.chrono;garder();rendreCfg();return;}
  if(b.dataset.j){R.nb=+b.dataset.j;garder();rendreCfg();return;}
  if(b.dataset.r!=null){repondre(+b.dataset.r);return;}
  switch(b.dataset.a){
    case 'tous':R.th=themes().map(t=>t.id);garder();rendreCfg();break;
    case 'politique':R.th=POLITIQUE.slice();garder();rendreCfg();break;
    case 'aucun':R.th=[];garder();rendreCfg();break;
    case 'go':defi=null;lancer(opts());break;
    case 'revoir':{const l=erreurs();defi=null;lancer(opts({th:[...new Set(l.map(k=>k.split(':')[0]))],m:'M',seuls:l,total:Math.min(20,l.length),chrono:0,noms:['Vous']}));break;}
    case 'joker':joker();break;
    case 'suite':suite();break;
    case 'quit':arreterChrono();G=null;phase='cfg';rendreCfg();break;
    case 'rejouer':{const o=G.o;lancer(o.seuls?opts({th:o.th,m:'M',seuls:erreurs(),total:Math.min(20,erreurs().length),chrono:0,noms:['Vous']}):Object.assign({},o,{seed:(Math.random()*2**31)>>>0,defi:null}));if(!G){phase='cfg';rendreCfg();}break;}
    case 'cfg':G=null;phase='cfg';rendreCfg();break;
    case 'defier':{
      const j=G.pl[0];const nom=(window.Profil&&Profil.actif&&Profil.actif())||'';
      const code=await coder({s:G.o.seed,th:G.o.th,m:G.o.m,t:G.o.total,c:G.o.chrono,sc:j.bon,pts:j.pts,nom});
      montrerLien(document.getElementById('qz-lien'),adresse('defi='+code),'Envoyez ce lien : votre ami aura les mêmes questions, dans le même ordre, et verra votre score.');
      break;}
    case 'defi-go':{const d=defi;defi=null;lancer({seed:d.s,th:d.th.filter(id=>theme(id)),m:d.m,total:d.t,chrono:d.c,noms:['Vous'],defi:d});break;}
    case 'defi-non':defi=null;rendreCfg();break;
    case 'imp-ok':{const t={id:'p'+Date.now().toString(36),nom:importe.nom,ico:importe.ico||'✎',q:importe.q};PERSO.push(t);ecrire(CLE_P,PERSO);R.th.push(t.id);garder();importe=null;rendreCfg();break;}
    case 'imp-non':importe=null;rendreCfg();break;
    case 'creer':edition={id:null,nom:'',ico:'✎',txt:''};phase='edit';rendreEdit();break;
    case 'e-annule':edition=null;phase='cfg';rendreCfg();break;
    case 'e-ok':{
      const nom=document.getElementById('qz-enom').value.trim()||'Mon thème',ico=document.getElementById('qz-eico').value.trim()||'✎';
      const {q}=lireTexte(document.getElementById('qz-etxt').value);
      if(!q.length){document.getElementById('qz-eetat').textContent='Il faut au moins une question complète pour enregistrer.';document.getElementById('qz-eetat').className='qz-pb';break;}
      let t=edition.id&&PERSO.find(p=>p.id===edition.id);
      if(t){/* questions changées : l'ancien suivi ne correspond plus */for(const k of Object.keys(SUIVI))if(k.startsWith(t.id+':'))delete SUIVI[k];ecrire(CLE_S,SUIVI);Object.assign(t,{nom,ico,q});}
      else{t={id:'p'+Date.now().toString(36),nom,ico,q};PERSO.push(t);R.th.push(t.id);garder();}
      ecrire(CLE_P,PERSO);edition=null;phase='cfg';rendreCfg();break;}
    case 'e-sup':{const id=edition.id;PERSO=PERSO.filter(p=>p.id!==id);ecrire(CLE_P,PERSO);R.th=R.th.filter(x=>x!==id);garder();edition=null;phase='cfg';rendreCfg();break;}
    case 'e-part':{const t=PERSO.find(p=>p.id===edition.id);if(!t)break;
      const code=await coder({nom:t.nom,ico:t.ico,q:t.q.map(q=>[q[1],q[2],q[3],q[4]])});
      montrerLien(document.getElementById('qz-elien'),adresse('t='+code),'Qui ouvre ce lien pourra ajouter ce thème à ses propres thèmes.');break;}
    case 'copier':{const i=b.parentElement.querySelector('input');try{await navigator.clipboard.writeText(i.value);b.textContent='Copié !';}catch(_){i.select();document.execCommand&&document.execCommand('copy');b.textContent='Copié !';}break;}
    case 'envoyer':{const i=b.parentElement.querySelector('input');try{await navigator.share({title:'Quiz des curieux',url:i.value});}catch(_){}break;}
  }
});
function montrerLien(box,url,txt){
  if(!box)return;
  box.innerHTML=`<p class="qz-dispo" style="margin:10px 0 0">${esc(txt)}</p><div class="qz-lien"><input class="d-in" readonly value="${esc(url)}" aria-label="Lien"><button class="btn" data-a="copier">Copier</button>${navigator.share?'<button class="btn alt" data-a="envoyer">Envoyer…</button>':''}</div>`;
  const i=box.querySelector('input');i.addEventListener('focus',()=>i.select());
}
root.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset.nom!=null){R.noms[+t.dataset.nom]=t.value.trim();garder();}
  else if(t.id==='qz-etxt'){edition.txt=t.value;const {q,err}=lireTexte(t.value);const p=document.getElementById('qz-eetat');p.textContent=etatEdit(q,err);p.className=err.length?'qz-pb':'qz-dispo';}
  else if(t.id==='qz-enom'&&edition)edition.nom=t.value;
  else if(t.id==='qz-eico'&&edition)edition.ico=t.value;
});
/* clavier : 1-4 ou A-D pour répondre, Entrée pour continuer */
document.addEventListener('keydown',e=>{
  if(location.hash.slice(1).split('/')[0]!=='quiz'||phase!=='jeu'||!G||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.target.closest&&e.target.closest('input,textarea,select'))return;
  const x=G.qs[G.k];
  if(!G.rep[G.k]){
    let i='1234'.indexOf(e.key);if(i<0)i='abcd'.indexOf(e.key.toLowerCase());
    if(i>=0&&i<x.ch.length&&!(G.off&&G.off.includes(i))){e.preventDefault();repondre(i);}
  }else if(e.key==='Enter'&&!(e.target.closest&&e.target.closest('button'))){e.preventDefault();suite();}
});

/* ---------- liens reçus : #quiz/defi=… et #quiz/t=…, #quiz/politique ---------- */
async function lireLien(){
  if(/^#quiz\/politique$/.test(location.hash)){
    R.th=POLITIQUE.slice();garder();
    try{history.replaceState(history.state,'','#quiz');}catch(e){}
    G=null;phase='cfg';rendreCfg();return;
  }
  const m=location.hash.match(/^#quiz\/(defi|t)=([jz][A-Za-z0-9_-]+)/);if(!m)return;
  try{
    const o=await decoder(m[2]);
    if(m[1]==='defi'&&o&&o.th&&MODES[o.m]){defi=o;}
    else if(m[1]==='t'&&o&&Array.isArray(o.q)){
      const q=o.q.filter(x=>Array.isArray(x)&&x[0]&&x[1]&&Array.isArray(x[2])&&x[2].length).slice(0,300).map(x=>['S',String(x[0]).slice(0,300),String(x[1]).slice(0,160),x[2].slice(0,5).map(f=>String(f).slice(0,160)),String(x[3]||'').slice(0,600)]);
      if(q.length)importe={nom:String(o.nom||'Thème partagé').slice(0,30),ico:String(o.ico||'✎').slice(0,4),q};
    }
  }catch(e){}
  try{history.replaceState(history.state,'','#quiz');}catch(e){}
  G=null;phase='cfg';rendreCfg();
}
window.addEventListener('hashchange',lireLien);

rendreCfg();
lireLien();
window.__quiz={pioche,lireTexte,themes,get G(){return G;}};
}
