/* Accueil « À la une + de A à Z » : plus aucune rangée qui défile en largeur.
   Les boîtes restent écrites dans index.html, rangées par catégorie (navigation.js y lit le catalogue) ;
   ce script les recompose : un jeu à la une, les dernières parties de cet appareil, les nouveautés,
   puis tous les jeux en vignettes, triables.
   En tête, le menu « Par envie » (seul, à deux, en soirée, à la télé, à distance, rapide, au hasard).
   Nouveau jeu : ajouter son id (le #… de sa boîte) en tête de NOUVEAUTES,
   et dans TELE / DISTANCE s'il se joue à la télé ou à distance. */
(()=>{
  const NOUVEAUTES=['avenir','regicide','cluedo','justone','quiz','blancmanger','cliches','chouette','tarot','421','scrabble','codenames','anagrammes','invaders','escrime','bubble','mahjong','risk','abalone','demineur','sixquiprend','mastermind','quiestce','navale','poker','awale','echecs','puissance4','bomberman','lemmings'];
  const CLE='ludo-recents',NB_RECENTS=4,NB_NOUV=4;
  // jeux qui ont une page télé (tv.html) et jeux jouables à distance (en direct ou en différé)
  const TELE=['codenames','sixquiprend','scrabble','escrime','blocs','bomberman','cliches','blancmanger','justone'];
  const DISTANCE=['regicide','quarto','pente','abalone','echecs','risk','escrime','scrabble','sixquiprend','blancmanger','cliches'];

  const vue=document.getElementById('v-accueil');
  const wrap=vue&&vue.querySelector('.shelf .wrap');
  if(!wrap)return;
  const cats=[...wrap.querySelectorAll('.cat')];
  const jeux=[];
  for(const b of wrap.querySelectorAll('a.box[href^="#"]')){
    const id=b.getAttribute('href').slice(1);
    const nom=(b.querySelector('.cap b')||b).textContent.trim();
    const sub=(b.querySelector('.cap span')||{textContent:''}).textContent.trim();
    // le nom jouable est le texte en haut à gauche de l'image (y=42) ; les autres textes sont des décors
    const titre=[...b.querySelectorAll('svg text')].find(t=>t.getAttribute('y')==='42'&&t.textContent.trim().length>2);
    const p=sub.match(/(\d+)(?:\s*(?:à|ou)\s*(\d+))?\s*joueur/),d=sub.match(/(\d+)(?:\s*à\s*(\d+))?\s*min/);
    jeux.push({id,b,nom,sub,titre:titre?titre.textContent.trim():nom,
      min:p?+p[1]:1,max:p?+(p[2]||p[1]):1,dur:d?+(d[2]||d[1]):0,dmin:d?+d[1]:0,nouv:NOUVEAUTES.indexOf(id)});
  }
  const parId=id=>jeux.find(j=>j.id===id);
  const neuf=j=>j.nouv>=0;

  const st=document.createElement('style');
  st.textContent=`
#v-accueil .shelf .cat{display:none}
#v-accueil .shelf .wrap{display:block}
.ac-une{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:start;margin-bottom:34px}
.ac-une.sans-recents{grid-template-columns:minmax(0,1.25fr) minmax(0,2fr)}
.ac-une.sans-recents .ac-nouv .ac-l{grid-template-columns:repeat(2,minmax(0,1fr))}
.ac-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;border-bottom:2px solid light-dark(#d9c3a5,#5a4129);padding-bottom:4px;margin:0 0 12px}
.ac-h h2{font-size:21px;margin:0;color:light-dark(#5a4129,#d9c3a5)}
.ac-h h2 small{font-size:15px;color:var(--mut);font-weight:700}
.ac-h label{margin-left:auto;display:flex;align-items:center;gap:6px;font-weight:800;font-size:15px;color:light-dark(#8a5a2b,#d9c3a5)}
.ac-h select{min-height:36px;padding:2px 8px;font-size:15px;font-weight:700}
.ac-h button{margin-left:auto;border:0;background:none;color:var(--mut);font:700 13px Nunito,sans-serif;cursor:pointer;text-decoration:underline;min-height:32px}
#v-accueil .box{position:relative}
.ac-tag{font-style:normal;display:inline-block;vertical-align:middle;background:#ffd23f;color:#1a1a22;font:800 12px/1.5 Nunito,sans-serif;padding:0 8px;border-radius:999px;margin:0 0 5px;letter-spacing:0;text-transform:none}
.ac-grand .ac-tag{margin:0 0 0 8px}
.ac-grand .cap b{font-size:30px!important}.ac-grand .cap span{font-size:16px}
.ac-grand .ac-quand{display:block;font:800 13px Nunito,sans-serif;text-transform:uppercase;letter-spacing:.06em;opacity:.8;margin-bottom:4px}
.ac-l{display:grid;gap:8px}
.ac-l .box{flex-direction:row;align-items:center;box-shadow:0 4px 0 -1px #0000002a}
.ac-l .box:hover,.ac-l .box:focus-visible{transform:translateX(4px)}
.ac-l .box svg{width:86px;height:56px;flex:none}
.ac-l .box svg text{display:none}
.ac-l .box .cap{padding:6px 12px}
.ac-l .box .cap b{font-size:17px!important}
.ac-l .box .cap span{font-size:12px;line-height:1.3;display:block}
.ac-l .ac-tag{display:none}
.ac-mos .ac-tag{display:table}
.ac-mos{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}
.ac-mos .box svg{aspect-ratio:4/3;height:auto}
.ac-mos .box .cap{padding:8px 10px 10px}
.ac-mos .box .cap b{font-size:16px!important;line-height:1.1}
.ac-mos .box .cap span{display:none}
.ac-mos .box[hidden]{display:none}
.ac-env{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:12px;margin:0 0 24px}
.ac-env button{display:flex;flex-direction:column;align-items:center;gap:5px;padding:14px 6px 12px;border-radius:16px;background:light-dark(#fff,#2a2018);box-shadow:0 4px 0 -1px #0000002a;color:inherit;font:800 16px/1.15 Nunito,sans-serif;text-align:center;border:3px solid transparent;cursor:pointer;transition:transform .12s}
.ac-env button:hover,.ac-env button:focus-visible{transform:translateY(-2px)}
.ac-env button i{font-style:normal;font-size:32px;line-height:1}
.ac-env button small{font:700 12px Nunito,sans-serif;color:var(--mut)}
.ac-env button[aria-pressed="true"]{border-color:#c8102e;background:light-dark(#fff4f0,#3a2018)}
.ac-choix{margin:-6px 0 30px}
.ac-choix[hidden]{display:none}
.ac-ban{display:flex;gap:14px;align-items:center;background:#1d3557;color:#fff;border-radius:16px;padding:12px 18px;margin:0 0 14px;font:700 15px/1.35 Nunito,sans-serif}
.ac-ban>i{font-style:normal;font-size:36px}
.ac-ban b{font-size:19px;display:block}
.ac-ban .btn{margin-left:auto;white-space:nowrap;background:#ffd23f;color:#1a1a22;border-radius:999px;padding:8px 16px;font:800 15px Nunito,sans-serif;text-decoration:none;box-shadow:none}
.ac-ban button{margin-left:auto;border:0;background:none;color:#fff;font:700 13px Nunito,sans-serif;text-decoration:underline;cursor:pointer;min-height:32px}
.ac-ban .btn+button{margin-left:0}
@media(max-width:900px){.ac-env{grid-template-columns:repeat(4,minmax(0,1fr))}.ac-env button[data-k="hasard"]{grid-column:span 2}}
@media(max-width:600px){
  .ac-env{grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin-bottom:18px}
  .ac-env button{font-size:13px;padding:9px 2px 8px;gap:3px;border-radius:13px}.ac-env button i{font-size:24px}.ac-env button small{font-size:11px}
  .ac-env button[data-k="hasard"]{grid-column:span 2}
  .ac-ban{flex-wrap:wrap;padding:12px 14px;gap:10px}.ac-ban>i{display:none}.ac-ban .btn{margin-left:0}
}
@media(max-width:900px){.ac-une,.ac-une.sans-recents{grid-template-columns:minmax(0,1fr)}.ac-une.sans-recents .ac-nouv .ac-l{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){
  .ac-grand svg{max-height:180px}
  .ac-mos{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
  .ac-mos .box .cap{padding:6px 7px 8px}
  .ac-mos .box .cap b{font-size:13px!important}
  .ac-mos .box svg{max-height:none}
  .ac-mos .ac-tag{font-size:10px;padding:0 6px;margin-bottom:3px}
  .ac-l .box svg{width:70px;height:50px;max-height:none}
}`;
  document.head.append(st);

  const clone=(j,cls)=>{
    const c=j.b.cloneNode(true);
    if(cls)c.classList.add(cls);
    // garde le titre du jeu jouable (dessiné à gauche dans l'image) quand l'image est recadrée
    const s=c.querySelector('svg');if(s)s.setAttribute('preserveAspectRatio',cls==='ac-grand'?'xMidYMin slice':'xMinYMid slice');
    if(neuf(j))c.querySelector('.cap').insertAdjacentHTML('afterbegin','<em class="ac-tag">Nouveau</em>');
    return c;
  };
  const bloc=(titre,cls)=>{
    const s=document.createElement('section');s.className=cls;
    s.innerHTML=`<div class="ac-h"><h2>${titre}</h2></div><div class="ac-l"></div>`;
    return s;
  };

  /* ---------- à la une, reprendre, nouveautés ---------- */
  const une=document.createElement('div');une.className='ac-une';
  const nouv=NOUVEAUTES.map(parId).filter(Boolean);
  const jour=Math.floor(Date.now()/864e5);
  const vedette=nouv.length?nouv[jour%Math.min(nouv.length,6)]:jeux[jour%jeux.length];
  const grand=clone(vedette,'ac-grand');
  const tag=grand.querySelector('.ac-tag');grand.querySelector('.cap').insertAdjacentHTML('afterbegin','<span class="ac-quand">À la une</span>');if(tag)grand.querySelector('.ac-quand').append(tag);
  const reprendre=bloc('Reprendre','ac-rep');
  reprendre.querySelector('.ac-h').insertAdjacentHTML('beforeend','<button type="button">Effacer</button>');
  const nouveautes=bloc('Nouveautés','ac-nouv');
  for(const j of nouv.filter(j=>j!==vedette).slice(0,NB_NOUV))nouveautes.querySelector('.ac-l').append(clone(j));
  une.append(grand,reprendre,nouveautes);

  const lire=()=>{try{return (JSON.parse(localStorage.getItem(CLE))||[]).filter(parId);}catch(e){return [];}};
  const majRecents=()=>{
    const r=lire().slice(0,NB_RECENTS),l=reprendre.querySelector('.ac-l');
    l.replaceChildren(...r.map(id=>clone(parId(id))));
    reprendre.hidden=!r.length;une.classList.toggle('sans-recents',!r.length);
  };
  reprendre.querySelector('button').addEventListener('click',()=>{try{localStorage.removeItem(CLE);}catch(e){}majRecents();});
  window.addEventListener('view',e=>{
    const id=e.detail;
    if(id==='accueil'){majRecents();return;}
    if(!parId(id))return;
    try{localStorage.setItem(CLE,JSON.stringify([id,...lire().filter(x=>x!==id)].slice(0,8)));}catch(err){}
  });
  majRecents();

  /* ---------- menu « Par envie » ---------- */
  const liste=ids=>ids.map(parId).filter(Boolean);
  const ENVIES=[
    {k:'seul',i:'🧘',t:'Seul',jeux:jeux.filter(j=>j.min===1),
     txt:'Pour jouer tout seul, contre l’ordinateur ou contre la montre.'},
    {k:'deux',i:'👥',t:'À deux',jeux:jeux.filter(j=>j.min<=2&&j.max>=2),
     txt:'Pour jouer à deux sur le même écran, ou à deux contre l’ordinateur.'},
    {k:'soiree',i:'🎉',t:'En soirée',jeux:jeux.filter(j=>j.max>=5),
     txt:'Des jeux qui se jouent à cinq et plus.'},
    {k:'tele',i:'📺',t:'À la télé',jeux:liste(TELE),
     txt:'La télé affiche la partie, chacun joue avec son téléphone.',btn:'<a class="btn" href="tv.html">Ouvrir l’écran télé</a>'},
    {k:'distance',i:'🌍',t:'À distance',jeux:liste(DISTANCE),
     txt:'Chacun chez soi : choisissez « à distance » dans le mode de partie, ou jouez en différé avec votre compte.',btn:'<a class="btn" href="#parties">Mes parties</a>'},
    {k:'vite',i:'⏱️',t:'Vite fait',jeux:jeux.filter(j=>j.dmin&&j.dmin<=10),
     txt:'Des parties de moins d’un quart d’heure, pour une pause ou en attendant le repas.'},
    {k:'hasard',i:'🎲',t:'Au hasard',hasard:true}
  ];
  const env=document.createElement('nav');env.className='ac-env';env.setAttribute('aria-label','Choisir un jeu selon l’envie');
  env.innerHTML=ENVIES.map(e=>`<button type="button" data-k="${e.k}" aria-pressed="false"><i aria-hidden="true">${e.i}</i>${e.t}<small>${e.hasard?'une idée':e.jeux.length+' jeux'}</small></button>`).join('');
  const choix=document.createElement('section');choix.className='ac-choix';choix.hidden=true;choix.setAttribute('aria-live','polite');
  const montrer=k=>{
    const e=ENVIES.find(x=>x.k===k);
    for(const b of env.querySelectorAll('button'))b.setAttribute('aria-pressed',String(!!e&&b.dataset.k===k));
    try{e?sessionStorage.setItem('ludo-envie',k):sessionStorage.removeItem('ludo-envie');}catch(err){}
    if(!e){choix.hidden=true;choix.replaceChildren();return;}
    choix.innerHTML=`<div class="ac-ban"><i aria-hidden="true">${e.i}</i><div><b>${e.t} · ${e.jeux.length} jeux</b>${e.txt}</div>${e.btn||''}<button type="button">Fermer</button></div><div class="ac-mos"></div>`;
    choix.querySelector('.ac-mos').append(...[...e.jeux].sort(az).map(j=>clone(j)));
    choix.querySelector('.ac-ban>button').addEventListener('click',()=>montrer(null));
    choix.hidden=false;
  };
  env.addEventListener('click',ev=>{
    const b=ev.target.closest('button');if(!b)return;
    const e=ENVIES.find(x=>x.k===b.dataset.k);
    if(e.hasard){location.hash='#'+jeux[Math.floor(Math.random()*jeux.length)].id;return;}
    montrer(b.getAttribute('aria-pressed')==='true'?null:e.k);
  });

  /* ---------- tous les jeux ---------- */
  const tous=document.createElement('section');tous.className='ac-tous';
  tous.innerHTML=`<div class="ac-h"><h2>Tous les jeux <small>· ${jeux.length}</small></h2>
    <label>Trier <select aria-label="Trier les jeux">
      <option value="az">de A à Z</option><option value="nouv">nouveautés d’abord</option>
      <option value="joueurs">par nombre de joueurs</option><option value="duree">les plus courts d’abord</option>
    </select></label></div><div class="ac-mos"></div>`;
  const mos=tous.querySelector('.ac-mos');
  const tuiles=new Map(jeux.map(j=>[j,clone(j)]));
  const az=(a,b)=>a.titre.localeCompare(b.titre,'fr',{sensitivity:'base'});
  const TRIS={
    az,
    nouv:(a,b)=>(neuf(b)-neuf(a))||(neuf(a)?a.nouv-b.nouv:az(a,b)),
    joueurs:(a,b)=>a.min-b.min||a.max-b.max||az(a,b),
    duree:(a,b)=>a.dur-b.dur||az(a,b)
  };
  const sel=tous.querySelector('select');
  const trier=()=>{mos.replaceChildren(...[...jeux].sort(TRIS[sel.value]||az).map(j=>tuiles.get(j)));};
  try{const t=localStorage.getItem('ludo-tri');if(t&&TRIS[t])sel.value=t;}catch(e){}
  sel.addEventListener('change',()=>{try{localStorage.setItem('ludo-tri',sel.value);}catch(e){}trier();});
  trier();

  wrap.append(env,choix,une,tous);
  try{const k=sessionStorage.getItem('ludo-envie');if(k)montrer(k);}catch(e){}
})();
