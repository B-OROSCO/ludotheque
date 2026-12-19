/* Accueil « À la une + de A à Z » : plus aucune rangée qui défile en largeur.
   Les boîtes restent écrites dans index.html, rangées par catégorie (navigation.js y lit le catalogue) ;
   ce script les recompose : un jeu à la une, les dernières parties de cet appareil, les nouveautés,
   puis tous les jeux en vignettes, triables.
   Nouveau jeu : ajouter son id (le #… de sa boîte) en tête de NOUVEAUTES. */
(()=>{
  const NOUVEAUTES=['blancmanger','cliches','chouette','tarot','421','scrabble','codenames','anagrammes','invaders','escrime','bubble','mahjong','risk','abalone','demineur','sixquiprend','mastermind','quiestce','navale','poker','awale','echecs','puissance4','bomberman','lemmings'];
  const CLE='ludo-recents',NB_RECENTS=4,NB_NOUV=4;

  const vue=document.getElementById('v-accueil');
  const wrap=vue&&vue.querySelector('.shelf .wrap');
  if(!wrap)return;
  const cats=[...wrap.querySelectorAll('.cat')];
  const jeux=[];
  for(const b of wrap.querySelectorAll('a.box[href^="#"]')){
    const id=b.getAttribute('href').slice(1);
    const nom=(b.querySelector('.cap b')||b).textContent.trim();
    const sub=(b.querySelector('.cap span')||{textContent:''}).textContent.trim();
    const titre=b.querySelector('svg text');
    const p=sub.match(/(\d+)(?:\s*(?:à|ou)\s*(\d+))?\s*joueur/),d=sub.match(/(\d+)(?:\s*à\s*(\d+))?\s*min/);
    jeux.push({id,b,nom,sub,titre:titre?titre.textContent.trim():nom,
      min:p?+p[1]:1,max:p?+(p[2]||p[1]):1,dur:d?+(d[2]||d[1]):0,nouv:NOUVEAUTES.indexOf(id)});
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

  /* ---------- tous les jeux ---------- */
  const tous=document.createElement('section');tous.className='ac-tous';
  tous.innerHTML=`<div class="ac-h"><h2>Tous les jeux <small>· ${jeux.length}</small></h2>
    <label>Trier <select aria-label="Trier les jeux">
      <option value="az">de A à Z</option><option value="nouv">nouveautés d’abord</option>
      <option value="joueurs">par nombre de joueurs</option><option value="duree">les plus courts d’abord</option>
    </select></label></div><div class="ac-mos"></div>`;
  const mos=tous.querySelector('.ac-mos');
  const tuiles=new Map(jeux.map(j=>[j,clone(j)]));
  const az=(a,b)=>a.nom.localeCompare(b.nom,'fr',{sensitivity:'base'});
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

  wrap.append(une,tous);
})();
