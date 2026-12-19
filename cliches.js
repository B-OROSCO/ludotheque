{
/* Clichés : jeu d'ambiance original avec ses propres photos.
   Chaque joueur choisit autant de photos qu'il y a de joueurs et écrit une question.
   À chaque manche, on lit la question d'un joueur ; chacun y répond en proposant une de ses photos,
   puis chacun vote en secret pour la meilleure et la pire (jamais la sienne).
   Meilleure = +1 point, pire = −1 point.
   Deux façons de jouer : un seul appareil qu'on se passe, ou chacun son téléphone (reseau.js).
   À distance, une photo ne quitte le téléphone que lorsqu'elle est proposée, découpée en morceaux
   pour passer par le relais ; les photos pas encore jouées sont gardées dans IndexedDB. */
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=(a,rnd=Math.random)=>{for(let i=a.length-1;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const graine=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
const IDEES=['Ma tête le lundi matin','La pochette du prochain album de mon groupe','Ce que je ressens quand il reste une seule part de gâteau','Le résumé de mes dernières vacances','Mon plan pour devenir riche','Ce qu’il y a vraiment au fond de mon sac','La couverture de mon autobiographie','Le pire cadeau d’anniversaire','Quand le Wi-Fi coupe en pleine soirée','Ma tenue pour un premier rendez-vous','La photo qui ferait un bon timbre-poste','Mon humeur quand on me réveille trop tôt','Le nouveau monument de la ville','La preuve que les extraterrestres existent','Ce que je fais pendant les réunions','La carte postale idéale pour ma belle-famille','Le prochain sport olympique','L’affiche d’un film d’horreur','Ma réaction quand on me demande de ranger','Le logo de ma future entreprise','Le petit-déjeuner d’un dragon','Moi dans vingt ans','La raison de mon retard','L’animal de compagnie de mes rêves','Le dernier selfie avant la catastrophe','Ce que voit le chat quand on part travailler','Le cadeau parfait pour la fête des pères','Une œuvre d’art qui vaut des millions','Le décor de mon prochain clip','La photo à ne surtout pas montrer à ma grand-mère'];
const EMO='🐱🐶🦄🍕🌮🚀🏖️🎸🦖🐙🧀🥐🐸🦆🍩🎃👻🤖🧙🐌🦒🌋🛁🚲🧦🥦🐧🦔🍉👑🦩🐝🍔🎈🏰🧸🌵🦀🛸🐢'.match(/\p{Extended_Pictographic}\uFE0F?/gu);
const NOMS=['Alice','Bruno','Chloé','David','Emma','Farid','Gaëlle','Hugo'];
const root=document.getElementById('cl-app');
root.setAttribute('data-defile','');
root.innerHTML=`<style>
.view.jeu .band.play:has(#cl-app){overflow-y:auto;-webkit-overflow-scrolling:touch}
#cl-app [hidden]{display:none!important}
#cl-app textarea{font:inherit;font-size:16px;width:100%;min-height:64px;border:2px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--bg);color:var(--ink);resize:vertical}
.cl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;margin:10px 0}
.cl-grid.gr{grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
.cl-ph{position:relative;border-radius:12px;overflow:hidden;background:light-dark(#ece6dc,#2c2a30);border:3px solid transparent;margin:0}
.cl-ph img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;cursor:zoom-in}
.cl-grid.gr .cl-ph img{object-fit:contain;background:#111}
.cl-ph .cl-x{position:absolute;top:6px;right:6px;width:34px;height:34px;border-radius:50%;border:0;background:#000a;color:#fff;font-size:18px;cursor:pointer}
.cl-ph .cl-num{position:absolute;top:6px;left:6px;min-width:30px;height:30px;padding:0 6px;border-radius:15px;background:#000b;color:#fff;font:800 16px/30px "Baloo 2",sans-serif;text-align:center}
.cl-ph figcaption{padding:6px 8px;font-size:14px;display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.cl-ph.on{border-color:#e9a400}
.cl-ph.best{border-color:#2a9d4b}.cl-ph.worst{border-color:#d64545}
.cl-ph.mine img{opacity:.55}
.cl-pick{width:100%;border:0;padding:0;background:none;cursor:pointer;display:block}
.cl-pick img{cursor:pointer}
.cl-vb{flex:1;min-height:40px;border-radius:9px;border:2px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;font-weight:800;cursor:pointer}
.cl-vb.b[aria-pressed=true]{background:#2a9d4b;border-color:#2a9d4b;color:#fff}
.cl-vb.w[aria-pressed=true]{background:#d64545;border-color:#d64545;color:#fff}
.cl-q{font:800 clamp(20px,3vw,28px)/1.25 "Baloo 2",sans-serif;margin:6px 0 4px;padding:12px 16px;border-radius:14px;background:light-dark(#fff4d6,#3a3222);border-left:6px solid #e9a400}
.cl-tag{display:inline-block;padding:2px 8px;border-radius:8px;font-weight:800;font-size:13px}
.cl-tag.b{background:#2a9d4b;color:#fff}.cl-tag.w{background:#d64545;color:#fff}
.cl-who{color:var(--mut);font-size:13px;width:100%}
.cl-sc{width:100%;border-collapse:collapse}.cl-sc td{padding:4px 6px;border-bottom:1px solid var(--line)}.cl-sc td.n{text-align:right;font-weight:800}
.cl-wait{font-weight:700;color:var(--mut)}
.cl-zoom{position:fixed;inset:0;z-index:9999;background:#000e;display:grid;place-items:center;cursor:zoom-out}
.cl-zoom img{max-width:96vw;max-height:94vh;object-fit:contain}
</style>
<div class="ctl">
  <select id="cl-mode" aria-label="Façon de jouer"><option value="duo">À plusieurs sur cet appareil</option><option value="net">À distance, chacun son téléphone</option></select>
  <select id="cl-n" aria-label="Nombre de joueurs">${[3,4,5,6,7,8].map(n=>`<option value="${n}"${n===4?' selected':''}>${n} joueurs</option>`).join('')}</select>
</div>
<div id="cl-net" hidden></div>
<div class="d-wrap" style="margin-top:12px"><div class="d-main" id="cl-main"></div><div class="d-side" id="cl-side"></div></div>`;
const $=id=>document.getElementById(id);
const main=()=>$('cl-main');
let G=null,net=null,gen=0,cle='';
const salle=()=>$('cl-mode').value==='net'&&net&&net.salle;

/* ---------- photos ---------- */
function charger(file){
  return new Promise(ok=>{
    const u=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{URL.revokeObjectURL(u);ok(im);};
    im.onerror=()=>{URL.revokeObjectURL(u);ok(null);};
    im.src=u;
  });
}
function reduire(im,max,q){
  const k=Math.min(1,max/Math.max(im.naturalWidth||im.width,im.naturalHeight||im.height));
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round((im.naturalWidth||im.width)*k));c.height=Math.max(1,Math.round((im.naturalHeight||im.height)*k));
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',q);
}
/* image surprise : un dessin d'emojis sur un fond coloré, pour jouer sans photos */
function surprise(){
  const c=document.createElement('canvas');c.width=640;c.height=480;const x=c.getContext('2d');
  const h=Math.random()*360|0,g=x.createLinearGradient(0,0,640,480);
  g.addColorStop(0,`hsl(${h} 70% 62%)`);g.addColorStop(1,`hsl(${(h+70)%360} 65% 38%)`);
  x.fillStyle=g;x.fillRect(0,0,640,480);
  x.fillStyle='#ffffff18';for(let i=0;i<6;i++){x.beginPath();x.arc(Math.random()*640,Math.random()*480,30+Math.random()*90,0,7);x.fill();}
  x.textAlign='center';x.textBaseline='middle';
  const e=shuffle(EMO.slice());
  x.font='230px serif';x.fillText(e[0],320,250);
  x.font='90px serif';x.fillText(e[1],110,110);x.fillText(e[2],540,380);
  return c.toDataURL('image/jpeg',.8);
}
/* À distance : photos pas encore jouées gardées sur l'appareil (rechargement de la page) */
const IDB={
  db:null,
  ouvrir(){if(!this.db)this.db=new Promise((ok,ko)=>{try{const r=indexedDB.open('ludo-cliches',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error);}catch(e){ko(e);}});return this.db;},
  async lire(k){try{const db=await this.ouvrir();return await new Promise(ok=>{const r=db.transaction('p').objectStore('p').get(k);r.onsuccess=()=>ok(r.result||null);r.onerror=()=>ok(null);});}catch(e){return null;}},
  async ecrire(k,v){try{const db=await this.ouvrir();db.transaction('p','readwrite').objectStore('p').put(v,k);}catch(e){}}
};

/* ---------- état commun aux deux façons de jouer ---------- */
function nouvelEtat(n,names,netInfo){
  return {n,names,net:!!netInfo,me:netInfo?netInfo.place:-1,code:netInfo?netInfo.code:'',
    q:Array(n).fill(null),photos:Array.from({length:n},()=>null),used:Array.from({length:n},()=>new Set()),
    R:Array.from({length:n},()=>({prop:{},parts:{},idx:{},votes:{},order:null})),r:0,cle:Math.random().toString(36).slice(2),fini:false};
}
const auteur=r=>r; // la manche r pose la question du joueur r
function ordre(r){
  const R=G.R[r];
  if(!R.order)R.order=shuffle([...Array(G.n).keys()],G.net?graine(G.code+'/'+r):Math.random);
  return R.order;
}
const complet=r=>Object.keys(G.R[r].prop).length===G.n;
const nbVotes=r=>Object.keys(G.R[r].votes).length;
function compte(r){
  const R=G.R[r],b=Array(G.n).fill(0),w=Array(G.n).fill(0),pb=Array.from({length:G.n},()=>[]),pw=Array.from({length:G.n},()=>[]);
  for(const [v,x] of Object.entries(R.votes)){b[x.b]++;w[x.w]++;pb[x.b].push(+v);pw[x.w].push(+v);}
  return {b,w,pb,pw};
}
function totaux(){
  const t=Array(G.n).fill(0),b=Array(G.n).fill(0),w=Array(G.n).fill(0);
  for(let r=0;r<G.n;r++){if(nbVotes(r)<G.n)continue;const c=compte(r);for(let p=0;p<G.n;p++){t[p]+=c.b[p]-c.w[p];b[p]+=c.b[p];w[p]+=c.w[p];}}
  return {t,b,w};
}
const nom=p=>G.net&&p===G.me?G.names[p]+' (vous)':G.names[p];

/* ---------- morceaux d'écran ---------- */
function vignette(src,attrs=''){return `<img src="${src}" alt="" data-z="1" ${attrs}>`;}
function galerie(r,mode){
  /* mode : 'voir' (dévoilement), 'vote' (choix meilleure/pire), 'res' (résultats) */
  const R=G.R[r],o=ordre(r),c=mode==='res'?compte(r):null;
  let liste=o.map((p,i)=>({p,i}));
  if(c)liste.sort((a,z)=>(c.b[z.p]-c.w[z.p])-(c.b[a.p]-c.w[a.p])||c.b[z.p]-c.b[a.p]||a.i-z.i);
  const maxB=c?Math.max(...c.b):0,maxW=c?Math.max(...c.w):0;
  return `<div class="cl-grid gr">${liste.map(({p,i})=>{
    let cap='',cls='cl-ph';
    if(mode==='vote'){
      if(p===G.me)cls+=' mine',cap=`<span class="cl-who">Votre photo</span>`;
      else cap=`<button class="cl-vb b" data-b="${p}" aria-pressed="false">★ Meilleure</button><button class="cl-vb w" data-w="${p}" aria-pressed="false">✗ Pire</button>`;
    }else if(c){
      if(c.b[p]===maxB&&maxB>0)cls+=' best';else if(c.w[p]===maxW&&maxW>0)cls+=' worst';
      cap=`<b>${esc(nom(p))}</b><span class="cl-tag b">★ ${c.b[p]}</span><span class="cl-tag w">✗ ${c.w[p]}</span>
        ${c.b[p]===maxB&&maxB>0?'<span>Meilleure photo</span>':''}${c.w[p]===maxW&&maxW>0?'<span>Pire photo</span>':''}
        <span class="cl-who">${c.pb[p].length?'★ '+c.pb[p].map(v=>esc(G.names[v])).join(', '):''}${c.pb[p].length&&c.pw[p].length?' · ':''}${c.pw[p].length?'✗ '+c.pw[p].map(v=>esc(G.names[v])).join(', '):''}</span>`;
    }
    return `<figure class="${cls}">${vignette(R.prop[p])}<span class="cl-num">${i+1}</span>${cap?`<figcaption>${cap}</figcaption>`:''}</figure>`;
  }).join('')}</div>`;
}
function question(r){return `<p class="d-lab">Manche ${r+1} sur ${G.n} · question de ${esc(nom(auteur(r)))}</p><div class="cl-q">${esc(G.q[auteur(r)])}</div>`;}
function cacher(p,txt,then){
  main().innerHTML=`<div class="d-hide"><h3>Passez l’appareil à ${esc(G.names[p])}</h3><p>${txt} Les autres ne regardent pas l’écran.</p><button class="btn" id="cl-moi">C’est moi, ${esc(G.names[p])}</button></div>`;
  $('cl-moi').onclick=then;cote();
}

/* préparation : question + photos. need = nombre de photos à choisir ; avecQ = demander la question */
function preparer(p,need,avecQ,fini){
  let mes=[],occupe=false;
  main().innerHTML=`<h3>${esc(G.names[p])}, préparez votre manche</h3>
    ${avecQ?`<label class="d-lab" for="cl-q">Votre question : les autres y répondront avec une de leurs photos</label>
    <textarea id="cl-q" maxlength="140" placeholder="Par exemple : ma tête le lundi matin"></textarea>
    <div class="ctl"><button class="btn alt" id="cl-idee">Une idée de question</button></div>`:`<p>Votre question est déjà enregistrée. Cet appareil a oublié vos photos restantes : choisissez-en de nouveau ${need}.</p>`}
    <label class="d-lab" id="cl-lab"></label>
    <div class="ctl"><button class="btn alt" id="cl-add">Ajouter des photos</button><button class="btn alt" id="cl-surp">Images surprises</button></div>
    <input type="file" id="cl-file" accept="image/*" multiple hidden>
    <div class="cl-grid" id="cl-mine"></div>
    <p class="cl-wait" id="cl-msg" aria-live="polite"></p>
    <div class="ctl"><button class="btn" id="cl-ok" disabled>C’est prêt</button></div>`;
  const maj=()=>{
    $('cl-lab').textContent=`Choisissez ${need} photo${need>1?'s':''} (${mes.length} sur ${need}). Elles resteront secrètes jusqu’à ce que vous les jouiez.`;
    $('cl-mine').innerHTML=mes.map((s,i)=>`<figure class="cl-ph">${vignette(s)}<button class="cl-x" data-x="${i}" aria-label="Retirer cette photo">×</button></figure>`).join('');
    $('cl-ok').disabled=occupe||mes.length!==need||(avecQ&&!$('cl-q').value.trim());
    $('cl-add').disabled=$('cl-surp').disabled=occupe||mes.length>=need;
  };
  if(avecQ){
    $('cl-q').oninput=maj;
    $('cl-idee').onclick=()=>{const pris=new Set(G.q);const l=IDEES.filter(x=>!pris.has(x)&&x!==$('cl-q').value);$('cl-q').value=l[Math.random()*l.length|0];maj();};
  }
  $('cl-add').onclick=()=>$('cl-file').click();
  $('cl-surp').onclick=()=>{while(mes.length<need)mes.push(surprise());maj();};
  $('cl-file').onchange=async e=>{
    const fs=[...e.target.files];e.target.value='';if(!fs.length)return;
    const g=gen;occupe=true;$('cl-msg').textContent='Préparation des photos…';maj();
    let trop=0,rate=0;
    for(const f of fs){
      if(mes.length>=need){trop++;continue;}
      const im=await charger(f);if(g!==gen)return;
      if(!im){rate++;continue;}
      mes.push(G.net?reduire(im,720,.7):reduire(im,1280,.82));
    }
    occupe=false;
    $('cl-msg').textContent=[trop?`${trop} photo${trop>1?'s':''} en trop, pas gardée${trop>1?'s':''}.`:'',rate?`${rate} fichier${rate>1?'s':''} illisible${rate>1?'s':''}.`:''].filter(Boolean).join(' ');
    maj();
  };
  $('cl-mine').onclick=e=>{const b=e.target.closest('[data-x]');if(b){mes.splice(+b.dataset.x,1);maj();}};
  $('cl-ok').onclick=()=>{if(!$('cl-ok').disabled)fini(avecQ?$('cl-q').value.trim().replace(/\s+/g,' '):null,mes);};
  maj();cote();
}
/* choix de la photo à proposer */
function choisir(p,r,fini){
  const ph=G.photos[p],libres=ph.map((s,i)=>i).filter(i=>!G.used[p].has(i));
  let sel=libres.length===1?libres[0]:-1;
  main().innerHTML=`${question(r)}<h3>${esc(G.names[p])}, quelle photo proposez-vous ?</h3>
    <div class="cl-grid">${libres.map(i=>`<figure class="cl-ph${i===sel?' on':''}"><button class="cl-pick" data-i="${i}" aria-label="Photo ${i+1}"><img src="${ph[i]}" alt=""></button></figure>`).join('')}</div>
    <p class="cl-wait">${libres.length===1?'C’est votre dernière photo.':'Touchez une photo pour la choisir.'}</p>
    <div class="ctl"><button class="btn" id="cl-prop"${sel<0?' disabled':''}>Proposer cette photo</button></div>`;
  main().querySelector('.cl-grid').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;sel=+b.dataset.i;for(const f of main().querySelectorAll('.cl-grid .cl-ph'))f.classList.toggle('on',f.querySelector('[data-i]')===b);$('cl-prop').disabled=false;};
  $('cl-prop').onclick=()=>{if(sel>=0)fini(sel);};
  cote();
}
/* vote secret */
function voter(p,r,fini){
  let b=-1,w=-1;
  main().innerHTML=`${question(r)}<h3>${esc(G.names[p])}, votez pour la meilleure et la pire photo</h3>${galerie(r,'vote')}
    <div class="ctl"><button class="btn" id="cl-vote" disabled>Valider mon vote</button></div>`;
  main().querySelector('.cl-grid').onclick=e=>{
    const x=e.target.closest('[data-b],[data-w]');if(!x)return;
    if(x.dataset.b!=null){b=+x.dataset.b;if(w===b)w=-1;}else{w=+x.dataset.w;if(w===b)b=-1;}
    for(const y of main().querySelectorAll('[data-b]'))y.setAttribute('aria-pressed',+y.dataset.b===b);
    for(const y of main().querySelectorAll('[data-w]'))y.setAttribute('aria-pressed',+y.dataset.w===w);
    for(const f of main().querySelectorAll('.cl-grid .cl-ph')){const q=f.querySelector('[data-b]');const v=q?+q.dataset.b:-2;f.classList.toggle('best',v===b);f.classList.toggle('worst',v===w);}
    $('cl-vote').disabled=b<0||w<0;
  };
  $('cl-vote').onclick=()=>{if(b>=0&&w>=0)fini(b,w);};
  cote();
}
function resultats(r,suite){
  const c=compte(r),best=Math.max(...c.b);
  const gagnants=[...Array(G.n).keys()].filter(p=>c.b[p]===best);
  main().innerHTML=`${question(r)}<p class="d-big">${best>0?`${gagnants.map(p=>esc(nom(p))).join(' et ')} ${gagnants.length>1?'remportent':'remporte'} la manche avec ${best} vote${best>1?'s':''} « meilleure ».`:'Aucune photo n’a reçu de vote « meilleure ».'}</p>${galerie(r,'res')}
    <div class="ctl"><button class="btn" id="cl-suite">${r+1<G.n?'Question suivante':'Voir le classement'}</button></div>`;
  $('cl-suite').onclick=suite;cote();
}
function classement(){
  const t=totaux(),o=[...Array(G.n).keys()].sort((a,z)=>t.t[z]-t.t[a]||t.b[z]-t.b[a]);
  const top=t.t[o[0]],premiers=o.filter(p=>t.t[p]===top&&t.b[p]===t.b[o[0]]);
  const maxB=Math.max(...t.b),maxW=Math.max(...t.w);
  const oeil=o.filter(p=>t.b[p]===maxB),citron=o.filter(p=>t.w[p]===maxW);
  if(!G.fini){
    G.fini=true;
    if(window.Profil){
      if(G.net)Profil.duel('cliches',G.names.map((x,p)=>p===G.me?'Vous':x),premiers.length===1?premiers[0]:-1,{score:t.t[G.me],cle:'cliches-'+G.code});
      else Profil.fin('cliches',null,{});
    }
  }
  main().innerHTML=`<h3>Partie terminée</h3>
    <p class="d-big">${premiers.length>1?`Égalité entre ${premiers.map(p=>esc(nom(p))).join(' et ')} !`:`${esc(nom(premiers[0]))} gagne la partie avec ${top} point${Math.abs(top)>1?'s':''} !`}</p>
    <table class="cl-sc">${o.map((p,i)=>`<tr><td>${i+1}.</td><td>${esc(nom(p))}</td><td class="n">${t.t[p]} pt${Math.abs(t.t[p])>1?'s':''}</td><td class="n">★ ${t.b[p]}</td><td class="n">✗ ${t.w[p]}</td></tr>`).join('')}</table>
    <p><b>Œil d’or</b> (le plus de « meilleure ») : ${oeil.map(p=>esc(nom(p))).join(', ')} · <b>Prix citron</b> (le plus de « pire ») : ${maxW?citron.map(p=>esc(nom(p))).join(', '):'personne'}</p>
    <p class="d-lab">Les manches</p>
    ${G.R.map((R,r)=>{const c=compte(r),m=Math.max(...c.b),w=[...Array(G.n).keys()].find(p=>c.b[p]===m);return `<p>« ${esc(G.q[r])} » : ${vignette(R.prop[w],'style="width:72px;height:54px;object-fit:cover;border-radius:6px;vertical-align:middle"')} ${esc(nom(w))}</p>`;}).join('')}
    <div class="ctl"><button class="btn" id="cl-again">Rejouer</button></div>`;
  $('cl-again').onclick=()=>{if(G.net&&net){const p=$('cl-net').querySelector('[data-a=quitter]');if(p)p.click();else{G=null;setup();}}else{G=null;setup();}};
  cote();
}
function cote(){
  const s=$('cl-side');
  if(!G){s.innerHTML=`<p>Chacun choisit autant de photos qu’il y a de joueurs, et écrit une question. À chaque manche, on lit la question d’un joueur : tout le monde y répond avec une de ses photos, puis vote en secret pour la meilleure et la pire.</p><p>Meilleure : +1 point. Pire : −1 point. On ne vote jamais pour sa propre photo.</p>`;return;}
  const t=totaux(),o=[...Array(G.n).keys()].sort((a,z)=>t.t[z]-t.t[a]);
  s.innerHTML=`<div class="b-score"><div><span>Manche</span><b>${Math.min(G.r+1,G.n)} / ${G.n}</b></div></div>
    <div class="b-info"><b>Points</b><table class="cl-sc">${o.map(p=>`<tr><td>${esc(nom(p))}</td><td class="n">${t.t[p]}</td></tr>`).join('')}</table></div>
    ${G.net?'':'<button class="btn alt" id="cl-quit">Revenir aux joueurs</button>'}`;
  if($('cl-quit'))$('cl-quit').onclick=()=>{if(confirm('Arrêter la partie et revenir au choix des joueurs ?')){gen++;G=null;setup();}};
}

/* ---------- un seul appareil ---------- */
function setup(){
  gen++;
  const n=+$('cl-n').value||4;
  main().innerHTML=`<div class="d-setup"><h3>Qui joue ? (${n} joueurs)</h3><div id="cl-names">${Array.from({length:n},(_,i)=>`<input class="d-in" value="${esc((setup.noms||NOMS)[i]||'Joueur '+(i+1))}" maxlength="14" aria-label="Joueur ${i+1}">`).join('')}</div>
    <p>Chaque joueur va choisir ${n} photos dans cet appareil (ou prendre des « images surprises »), puis écrire une question. On se passe l’appareil à chaque étape.</p>
    <div class="ctl"><button class="btn" id="cl-start">Commencer</button></div></div>`;
  $('cl-start').onclick=demarrer;
  cote();
}
function demarrer(){
  const ins=[...document.querySelectorAll('#cl-names .d-in')];
  const names=ins.map((x,i)=>x.value.trim()||'Joueur '+(i+1));
  setup.noms=names;
  G=nouvelEtat(names.length,names,null);
  prepLocal(0);
}
function prepLocal(p){
  const g=gen;
  if(p>=G.n){manche();return;}
  cacher(p,'C’est à vous de choisir vos photos et votre question.',()=>preparer(p,G.n,true,(q,mes)=>{if(g!==gen)return;G.q[p]=q;G.photos[p]=mes;prepLocal(p+1);}));
}
function manche(){
  const r=G.r,a=auteur(r);
  main().innerHTML=`${question(r)}<p>Chacun va choisir en secret, parmi ses photos, celle qui répond le mieux à la question. ${esc(G.names[a])} joue aussi !</p><div class="ctl"><button class="btn" id="cl-go">Choisir les photos</button></div>`;
  $('cl-go').onclick=()=>propLocal(0);cote();
}
function propLocal(k){
  const r=G.r,p=(auteur(r)+1+k)%G.n;
  if(k>=G.n){devoiler();return;}
  cacher(p,'Choisissez votre photo pour cette question.',()=>choisir(p,r,i=>{G.used[p].add(i);G.R[r].prop[p]=G.photos[p][i];propLocal(k+1);}));
}
function devoiler(){
  const r=G.r;
  main().innerHTML=`${question(r)}<p>Voici les ${G.n} photos, dans le désordre. Regardez-les ensemble (touchez une photo pour l’agrandir), puis chacun votera en secret.</p>${galerie(r,'voir')}
    <div class="ctl"><button class="btn" id="cl-vt">Passer au vote</button></div>`;
  $('cl-vt').onclick=()=>voteLocal(0);cote();
}
function voteLocal(k){
  const r=G.r,p=(auteur(r)+k)%G.n;
  if(k>=G.n){resultats(r,()=>{G.r++;if(G.r>=G.n)classement();else manche();});return;}
  cacher(p,'Votez en secret pour la meilleure et la pire photo.',()=>{G.me=p;voter(p,r,(b,w)=>{G.me=-1;G.R[r].votes[p]={b,w};voteLocal(k+1);});});
}

/* ---------- à distance : chacun son téléphone ---------- */
const MORCEAU=15000;
function appliquer(d,place){
  if(!G||!G.net)return;
  if(d.t==='q'){if(typeof d.q==='string'&&place<G.n)G.q[place]=d.q.slice(0,140);}
  else if(d.t==='ph'){
    const R=G.R[d.r];if(!R||R.prop[place])return;
    const m=R.parts[place]||(R.parts[place]={nk:d.nk,a:[]});
    m.a[d.k]=d.d;
    if(place===G.me&&d.i!=null)G.used[place].add(d.i);
    if(m.a.filter(x=>x!=null).length===m.nk){R.prop[place]=m.a.join('');delete R.parts[place];}
  }
  else if(d.t==='v'){const R=G.R[d.r];if(R&&!R.votes[place]&&d.b!==place&&d.w!==place&&d.b!==d.w)R.votes[place]={b:d.b,w:d.w};}
}
function envoyer(d){const s=salle();if(!s||!G)return;appliquer(d,G.me);s.envoyer(d);}
const pretsQ=()=>G.q.filter(x=>x!=null).length;
function cleNet(){
  if(G.q[G.me]==null)return 'prep';
  if(G.photos[G.me]===null)return 'charge';
  if(G.photos[G.me]===false)return 'reprep';
  if(pretsQ()<G.n)return 'attq';
  const r=G.r;if(r>=G.n)return 'fin';
  const R=G.R[r];
  if(!R.prop[G.me]&&!R.parts[G.me])return 'pick'+r;
  if(!complet(r))return 'attph'+r;
  if(!R.votes[G.me])return 'vote'+r;
  if(nbVotes(r)<G.n)return 'attv'+r;
  return 'res'+r;
}
function attente(){
  const k=cleNet(),r=G.r;
  if(k==='attq')return `En attente de : ${G.names.filter((x,p)=>G.q[p]==null).map(esc).join(', ')}.`;
  if(k.startsWith('attph')){const R=G.R[r],l=[...Array(G.n).keys()].filter(p=>!R.prop[p]);return `Photos reçues : ${G.n-l.length} sur ${G.n}. En attente de : ${l.map(p=>{const m=R.parts[p];return esc(nom(p))+(m?` (envoi ${Math.round(m.a.filter(x=>x!=null).length/m.nk*100)} %)`:'');}).join(', ')}.`;}
  if(k.startsWith('attv'))return `Votes : ${nbVotes(r)} sur ${G.n}. En attente de : ${[...Array(G.n).keys()].filter(p=>!G.R[r].votes[p]).map(p=>esc(nom(p))).join(', ')}.`;
  return '';
}
function rendreNet(){
  if(!G||!G.net)return;
  const k=cleNet();
  if(k===cle){const w=$('cl-att');if(w)w.textContent=attente();cote();return;}
  cle=k;const r=G.r,g=gen;
  if(k==='prep'||k==='reprep'){
    const reste=G.n-G.used[G.me].size;
    preparer(G.me,k==='prep'?G.n:reste,k==='prep',(q,mes)=>{
      if(g!==gen)return;
      if(k==='prep'){G.photos[G.me]=mes;IDB.ecrire(G.code+'-'+G.me,{photos:mes});envoyer({t:'q',q});}
      else{const tout=Array(G.n).fill('');let j=0;for(let i=0;i<G.n;i++)if(!G.used[G.me].has(i))tout[i]=mes[j++];G.photos[G.me]=tout;IDB.ecrire(G.code+'-'+G.me,{photos:tout});}
      rendreNet();
    });
    if(k==='prep')$('cl-ok').textContent='C’est prêt, j’envoie ma question';
  }
  else if(k==='charge')main().innerHTML='<p class="cl-wait">Chargement de vos photos…</p>';
  else if(k==='attq')main().innerHTML=`<h3>Votre question est envoyée</h3><div class="cl-q">${esc(G.q[G.me])}</div><p class="cl-wait" id="cl-att">${attente()}</p>`;
  else if(k.startsWith('pick'))choisir(G.me,r,i=>{
    const src=G.photos[G.me][i],nk=Math.ceil(src.length/MORCEAU);
    for(let j=0;j<nk;j++)envoyer({t:'ph',r,i,k:j,nk,d:src.slice(j*MORCEAU,(j+1)*MORCEAU)});
    rendreNet();
  });
  else if(k.startsWith('attph'))main().innerHTML=`${question(r)}<p>Votre photo est envoyée.</p><p class="cl-wait" id="cl-att">${attente()}</p>`;
  else if(k.startsWith('vote'))voter(G.me,r,(b,w)=>{envoyer({t:'v',r,b,w});rendreNet();});
  else if(k.startsWith('attv'))main().innerHTML=`${question(r)}<p>Vote enregistré.</p>${galerie(r,'voir')}<p class="cl-wait" id="cl-att">${attente()}</p>`;
  else if(k.startsWith('res'))resultats(r,()=>{G.r++;rendreNet();});
  else if(k==='fin')classement();
  cote();
}
async function chargerMes(){
  const g=gen,code=G.code,me=G.me;
  const v=await IDB.lire(code+'-'+me);
  if(g!==gen||!G)return;
  G.photos[me]=v&&Array.isArray(v.photos)&&v.photos.length===G.n?v.photos:G.used[me].size>=G.n?Array(G.n).fill(''):false;
  rendreNet();
}
net=Reseau.brancher($('cl-mode'),$('cl-net'),{vue:'cliches',
  get places(){return +$('cl-n').value||4;},
  opts:()=>({n:+$('cl-n').value||4}),
  entree:()=>{gen++;G=null;cle='';main().innerHTML='<p class="cl-wait">Quand tout le monde a rejoint la partie, chacun choisit ses photos sur son téléphone.</p>';cote();},
  debut:s=>{
    gen++;cle='';
    G=nouvelEtat(s.places,Array.from({length:s.places},(_,p)=>s.nom(p)),s);
    G.photos[G.me]=null;
    /* le journal est rejoué juste après : on reprend à la première manche pas terminée */
    setTimeout(()=>{
      if(!G)return;
      while(G.r<G.n-1&&nbVotes(G.r)===G.n&&(G.R[G.r+1].prop[G.me]||G.R[G.r+1].parts[G.me]))G.r++;
      if(G.q[G.me]==null)G.photos[G.me]=[];else chargerMes();
      rendreNet();
    },0);
  },
  coup:(d,place)=>{appliquer(d,place);if(G&&G.photos[G.me]!==null)rendreNet();},
  fin:()=>{gen++;G=null;cle='';$('cl-mode').value='duo';$('cl-net').hidden=true;setup();}
});
/* noms à jour quand les joueurs arrivent */
setInterval(()=>{const s=salle();if(!s||!G||!G.net||!s.pret)return;let ch=false;for(let p=0;p<G.n;p++){const n=s.nom(p);if(G.names[p]!==n){G.names[p]=n;ch=true;}}if(ch){cle='';if(cleNet().startsWith('att'))rendreNet();else cote();}},2000);
$('cl-mode').addEventListener('change',()=>{if($('cl-mode').value!=='net'){gen++;G=null;setup();}else{gen++;G=null;cle='';main().innerHTML='<p class="cl-wait">Créez une partie ci-dessus et donnez le code aux autres joueurs : chacun choisira ses photos sur son propre téléphone.</p>';cote();}});
$('cl-n').addEventListener('change',()=>{if($('cl-mode').value!=='net'&&(!G||confirm('Changer le nombre de joueurs et recommencer ?')))setup();});

/* agrandir une photo */
root.addEventListener('click',e=>{
  const im=e.target.closest('img[data-z]');if(!im)return;
  const z=document.createElement('div');z.className='cl-zoom';z.innerHTML=`<img src="${im.src}" alt="">`;
  z.onclick=()=>z.remove();
  document.body.append(z);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')for(const z of document.querySelectorAll('.cl-zoom'))z.remove();});

window.__cliches={get G(){return G;},surprise};
if($('cl-mode').value!=='net')setup();
}
