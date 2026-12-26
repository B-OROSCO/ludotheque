/* Bandeau de navigation : menus par catégorie, recherche par critères, bandeau réductible.
   Le catalogue se lit sur l'étagère de l'accueil (chaque .box et sa légende « 2 à 4 joueurs · 15 min · dès 7 ans »),
   et sur le tableau « Sur l'étagère » pour le type de jeu. Un nouveau jeu posé sur l'étagère apparaît donc
   tout seul dans les menus et la recherche ; EXTRA ne fait qu'ajouter des mots-clés ou corriger une valeur. */
(function(){
  const EXTRA={
    quarto:{alias:'Les Seize',kw:'abstrait logique réflexion pièces alignement contre l’ordinateur à distance en ligne différé compte'},
    pente:{alias:'Galets',kw:'alignement captures gomoku réflexion pierres contre l’ordinateur à distance en ligne'},
    trigon:{alias:'Triangula',kw:'placement territoire triangles pièces réflexion contre l’ordinateur'},
    sheep:{alias:'Transhumance',kw:'tuiles territoire moutons hexagones réflexion contre l’ordinateur'},
    belote:{min:3,kw:'levées atout équipes contrée coinche annonces belote à 3 contre l’ordinateur'},
    tarot:{kw:'tarot 78 cartes levées atouts excuse bouts petit chien écart garde prise appel au roi tarot à 3 tarot à 5 poignée chelem contre l’ordinateur à plusieurs'},
    crapette:{kw:'rapidité réflexes solitaire contre l’ordinateur'},
    huit:{kw:'défausse famille uno joker contre l’ordinateur'},
    scopa:{kw:'prises calcul italie italiennes contre l’ordinateur'},
    dixit:{alias:'Rêveries',kw:'imagination images illustrations devinettes créativité'},
    pigeon:{alias:'Vrai ou Bobard',kw:'bluff culture générale équipes mensonge quiz'},
    treize:{alias:'Même idée',kw:'coopératif mots association idées'},
    blocs:{alias:'Empilo',kw:'tetris adresse réflexes solo arcade duel à deux télé tv téléphone lignes grises'},
    filon:{alias:'Filon',kw:'plateformes aventure solo arcade niveaux'},
    pong:{alias:'Rebond',kw:'raquettes adresse réflexes arcade contre l’ordinateur'},
    mahjong:{alias:'Mahjong solitaire',kw:'mahjong majong mah-jong tuiles paires shanghai tortue patience casse-tête solo chronomètre'},
    anagrammes:{alias:'Lettres en vrac',kw:'anagrammes mots lettres text express text twist wordscapes mot le plus long des chiffres et des lettres vocabulaire solo chronomètre'},
    scrabble:{alias:'Croisemots',kw:'scrabble mots croisés lettres jetons plateau vocabulaire dictionnaire contre l’ordinateur à distance'},
    codenames:{alias:'Les Taupes',min:4,max:12,kw:'codenames code names espions agents indices mots équipes taupes association d’idées'},
    invaders:{alias:'Pixelons',kw:'space invaders envahisseurs aliens extraterrestres tir arcade shoot them up pixel art dessin atelier éditeur solo'},
    bubble:{alias:'Bulles',kw:'bubble shooter puzzle bobble bulles tir couleurs arcade adresse solo'},
    demineur:{kw:'démineur minesweeper mines drapeaux logique grille casse-tête solo chronomètre'},
    abalone:{alias:'Pousse-pousse',kw:'abalone billes pousser hexagonal stratégie abstraite sumito contre l’ordinateur à deux à distance'},
    escrime:{alias:'Estoc',kw:'escrime duel épée fleuret sabre fente parade sixte quarte octave septime tierce quinte riposte feinte arrêt priorité phrase d’armes enchaînement choix simultanés original contre l’ordinateur à deux à distance réseau'},
    risk:{alias:'Archipels',kw:'risk conquête territoires armées dés stratégie carte îles continents monde europe médiéval galaxie espace fantasy légende contre l’ordinateur à plusieurs à distance'},
    sudoku:{kw:'logique chiffres grille casse-tête réflexion solo notes'},
    '421':{kw:'quatre cent vingt et un 421 dés bistrot café jetons charge décharge nénette zanzi contre l’ordinateur à plusieurs'},
    avenir:{alias:'Mesure par mesure',kw:'avenir en commun programme 2027 présidentielle élection politique la france insoumise lfi mélenchon propositions mesures quiz avis opinion compatibilité score adhésion sources débat'},
    quiz:{kw:'quiz politique française institutions élections présidentielle programme avenir en commun questions réponses culture générale thèmes savoir apprendre réviser révisions serious game pédagogique école fun facts anecdotes le saviez-vous histoire géographie sciences espace animaux santé premiers secours sport cuisine écologie numérique sécurité en ligne chrono défi à plusieurs'},
    blancmanger:{alias:'Bouche-Trou',kw:'phrases à trous cartes humour rire juge ados soirée ambiance blanc manger coco questions réponses téléphone à distance télé tv'},
    justone:{alias:'Doublons',kw:'just one indices un mot deviner mot mystère coopératif doublons annulés ambiance soirée famille téléphone télé tv'},
    cliches:{kw:'photos images vote meilleure pire question ambiance à plusieurs soirée téléphone à distance'},
    chouette:{kw:'cul de chouette dés kaamelott velute sirop grelottine civet cris ambiance à plusieurs contre l’ordinateur'},
    yams:{kw:'dés hasard combinaisons feuille de score yahtzee contre l’ordinateur'},
    backgammon:{kw:'dés plateau course stratégie jacquet trictrac contre l’ordinateur'},
    bomberman:{alias:'Pétarade',kw:'bombes pétards arène labyrinthe duel à deux arcade contre l’ordinateur télé télévision manette téléphone à quatre'},
    lemmings:{alias:'Pioupious',kw:'réflexion casse-tête poussins niveaux solo creuser construire'},
    awale:{kw:'awélé oware wari mancala semailles graines afrique calcul réflexion contre l’ordinateur'},
    echecs:{kw:'échecs chess roi dame stratégie réflexion abstrait mat contre l’ordinateur en ligne différé compte'},
    puissance4:{alias:'Cascade',kw:'puissance quatre connect four alignement jetons grille réflexion contre l’ordinateur'},
    mastermind:{alias:'Sésame',kw:'mastermind code secret déduction couleurs logique coffre bulls and cows taureaux et vaches réflexion contre l’ordinateur à deux'},
    regicide:{alias:'Douze Têtes',kw:'régicide regicide coopératif solo seul rois dames valets château combat boss jokers 54 cartes réflexion contre l’ordinateur à plusieurs à distance'},
    cluedo:{alias:'Détective',kw:'cluedo clue enquête détective policier meurtre vol saphir manoir suspects armes objets pièces hypothèses accusation déduction carnet contre l’ordinateur à plusieurs famille'},
    quiestce:{alias:'Trombines',kw:'déduction questions visages personnages devinette enfants guess who contre l’ordinateur à deux'},
    navale:{kw:'bataille navale déduction grille navires touché coulé battleship contre l’ordinateur à deux'},
    sixquiprend:{alias:'Piments',max:10,kw:'6 nimmt take 5 six qui prend cartes numérotées têtes de bœuf piments famille simultané contre l’ordinateur à distance en ligne'},
    poker:{max:10,kw:'texas hold’em holdem poker fermé bluff mises jetons cartes contre l’ordinateur'}
  };
  const CHIPS=['réflexion','coopératif','bluff','rapidité','équipes','contre l’ordinateur','à distance'];
  const norm=s=>(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’']/g,' ');
  const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);

  /* ---------- catalogue ---------- */
  const types={};
  for(const a of document.querySelectorAll('#v-accueil table a[href^="#"]')){
    const td=a.closest('tr')&&a.closest('tr').children[1];if(td)types[a.getAttribute('href').slice(1)]=td.textContent.trim();
  }
  const catOf=t=>{const n=norm(t);
    if(n.includes('plateau'))return {id:'plateau',label:'Plateau'};
    if(n.includes('carte'))return {id:'cartes',label:'Cartes',group:t.replace(/^Jeux de cartes\s*/i,'').replace(/^à\s*/,'').replace(/^./,c=>c.toUpperCase())};
    if(n.includes('ambiance'))return {id:'ambiance',label:'Ambiance'};
    if(n.includes('video'))return {id:'video',label:'Jeux vidéo'};
    return {id:n.replace(/[^a-z0-9]+/g,'-'),label:t.replace(/^Jeux (de |d’|d')?/i,'').replace(/^./,c=>c.toUpperCase())};
  };
  const games=[],cats=[];
  for(const sec of document.querySelectorAll('#v-accueil .cat')){
    const h=sec.querySelector('h2');const c=catOf(h?h.textContent.trim():'Autres');
    let cat=cats.find(x=>x.id===c.id);if(!cat){cat={id:c.id,label:c.label,groups:[]};cats.push(cat);}
    for(const b of sec.querySelectorAll('a.box[href^="#"]')){
      const id=b.getAttribute('href').slice(1),x=EXTRA[id]||{};
      const name=(b.querySelector('.cap b')||b).textContent.trim(),sub=(b.querySelector('.cap span')||{textContent:''}).textContent.trim();
      const p=sub.match(/(\d+)(?:\s*(?:à|ou|-)\s*(\d+))?\s*joueur/i),d=sub.match(/(\d+)(?:\s*(?:à|-)\s*(\d+))?\s*min/i),g=sub.match(/dès\s*(\d+)/i);
      const gm={id,name,sub,cat:cat.id,group:c.group||'',color:[...b.classList].filter(k=>k!=='box').join(' '),
        type:x.type||types[id]||'',alias:x.alias||'',kw:x.kw||'',
        min:x.min??(p?+p[1]:1),max:x.max??(p?+(p[2]||p[1]):99),
        dmin:x.dmin??(d?+d[1]:0),dmax:x.dmax??(d?+(d[2]||d[1]):999),age:x.age??(g?+g[1]:0)};
      gm.hay=norm([name,gm.alias,gm.type,gm.kw,cat.label,c.group||'',sub].join(' '));
      games.push(gm);
      let grp=cat.groups.find(x=>x.label===(c.group||''));if(!grp){grp={label:c.group||'',items:[]};cat.groups.push(grp);}
      grp.items.push(gm);
    }
  }
  window.LUDO_CATALOGUE=games;

  /* ---------- bandeau ---------- */
  const nav=document.querySelector('nav.top');if(!nav)return;
  const wrap=nav.querySelector('.wrap');
  const ICO={
    menu:'<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    find:'<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>',
    up:'<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>',
    down:'<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
    x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    auto:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>',
    light:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
    dark:'<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
    dice:'<svg class="n-de" viewBox="0 0 30 30" aria-hidden="true"><rect x="2" y="2" width="26" height="26" rx="6" fill="#c8102e"/><circle cx="9" cy="9" r="2.6" fill="#fff"/><circle cx="21" cy="21" r="2.6" fill="#fff"/><circle cx="15" cy="15" r="2.6" fill="#fff"/></svg>'
  };
  const oldLinks=wrap.querySelector('.links');if(oldLinks)oldLinks.remove();
  const bMenu=el('button','n-btn n-menu',ICO.menu+'<span>Jeux</span>');bMenu.type='button';bMenu.setAttribute('aria-expanded','false');bMenu.setAttribute('aria-controls','n-menus');
  const menus=el('div','menus');menus.id='n-menus';
  for(const cat of cats){
    const dd=el('div','dd');dd.dataset.cat=cat.id;
    const b=el('button','dd-b','<span>'+esc(cat.label)+'</span>'+ICO.down);b.type='button';b.setAttribute('aria-expanded','false');
    const p=el('div','dd-p');p.id='dd-'+cat.id;b.setAttribute('aria-controls',p.id);
    for(const grp of cat.groups){
      if(grp.label)p.append(el('div','dd-g',esc(grp.label)));
      for(const g of grp.items){
        const a=el('a','l dd-a','<i class="'+esc(g.color)+'"></i><span><b>'+esc(g.name)+'</b><small>'+esc(g.sub)+'</small></span>');a.href='#'+g.id;p.append(a);
      }
    }
    dd.append(b,p);menus.append(dd);
  }
  const bFind=el('button','n-btn n-find-b',ICO.find+'<span>Rechercher</span>');bFind.type='button';bFind.setAttribute('aria-expanded','false');bFind.setAttribute('aria-controls','n-find');
  const bMin=el('button','n-btn n-min',ICO.up);bMin.type='button';bMin.title='Réduire le bandeau';bMin.setAttribute('aria-label','Réduire le bandeau');
  /* thème : automatique (réglage de l'appareil) → clair → sombre ; le choix forcé est gardé dans localStorage ludo-theme */
  const bTheme=el('button','n-btn n-theme','');bTheme.type='button';
  const THEMES={auto:'automatique (comme l’appareil)',light:'clair',dark:'sombre'};
  const theme=t=>{
    if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;else{t='auto';delete document.documentElement.dataset.theme;}
    bTheme.innerHTML=ICO[t];bTheme.dataset.t=t;
    bTheme.title='Thème '+THEMES[t]+' : toucher pour changer';bTheme.setAttribute('aria-label',bTheme.title);
    return t;
  };
  let tSaved=null;try{tSaved=localStorage.getItem('ludo-theme');}catch(e){}
  theme(tSaved);
  bTheme.addEventListener('click',()=>{
    const t=theme({auto:'light',light:'dark',dark:'auto'}[bTheme.dataset.t]);
    try{if(t==='auto')localStorage.removeItem('ludo-theme');else localStorage.setItem('ludo-theme',t);}catch(e){}
  });
  window.addEventListener('storage',e=>{if(e.key==='ludo-theme')theme(e.newValue);});
  wrap.append(bMenu,menus,bFind,bTheme,bMin);

  /* recherche */
  const find=el('div','n-find');find.id='n-find';find.hidden=true;find.setAttribute('role','search');
  const opt=(v,t)=>'<option value="'+v+'">'+t+'</option>';
  find.innerHTML='<div class="wrap"><form class="f-form" autocomplete="off">'
    +'<label class="f-q"><span>Mots-clés</span><input type="search" name="q" placeholder="Nom, type, thème… ex. bluff, cartes, coopératif" enterkeyhint="search"></label>'
    +'<label><span>Joueurs</span><select name="n">'+opt('','Peu importe')+[1,2,3,4,5,6].map(n=>opt(n,n===1?'Seul':n+' joueurs')).join('')+opt('7','7 ou plus')+'</select></label>'
    +'<label><span>Durée</span><select name="d">'+opt('','Peu importe')+opt('10','10 min ou moins')+opt('20','20 min ou moins')+opt('30','30 min ou moins')+opt('45','45 min ou moins')+opt('long','Partie longue (45 min et plus)')+'</select></label>'
    +'<label><span>Âge du plus jeune</span><select name="a">'+opt('','Peu importe')+[6,7,8,10,12].map(n=>opt(n,n+' ans')).join('')+'</select></label>'
    +'</form><div class="f-chips"></div><div class="f-head"><b class="f-count" aria-live="polite"></b><button type="button" class="f-reset">Tout effacer</button></div><div class="f-res"></div></div>';
  nav.append(find);
  const form=find.querySelector('form'),res=find.querySelector('.f-res'),count=find.querySelector('.f-count'),chips=find.querySelector('.f-chips');
  for(const c of CHIPS){const b=el('button','f-chip',esc(c));b.type='button';b.dataset.q=c;chips.append(b);}
  function run(){
    const f=new FormData(form),words=norm(f.get('q')).split(/\s+/).filter(Boolean),n=f.get('n'),d=f.get('d'),a=f.get('a');
    const hit=games.filter(g=>{
      if(n){const k=+n;if(k>=7?g.max<7:(g.min>k||g.max<k))return false;}
      if(d){if(d==='long'?g.dmax<45:g.dmin>+d)return false;}
      if(a&&g.age>+a)return false;
      return words.every(w=>g.hay.includes(w));
    });
    for(const b of chips.children)b.setAttribute('aria-pressed',words.join(' ')===norm(b.dataset.q).trim().split(/\s+/).join(' '));
    count.textContent=hit.length===0?'Aucun jeu ne correspond':hit.length===1?'1 jeu':hit.length+' jeux';
    res.innerHTML=hit.length?'':'<p class="f-none">Essayez d’enlever un critère.</p>';
    for(const g of hit){
      const catL=cats.find(c=>c.id===g.cat).label+(g.group?' · '+g.group:'');
      const a=el('a','f-item','<i class="'+esc(g.color)+'"></i><span><b>'+esc(g.name)+'</b>'+(g.alias&&g.alias!==g.name?'<em>version jouable « '+esc(g.alias)+' »</em>':'')+'<small>'+esc(g.sub)+'</small><small>'+esc(catL)+(g.type?' · '+esc(g.type):'')+'</small></span>');
      a.href='#'+g.id;res.append(a);
    }
  }
  form.addEventListener('input',run);form.addEventListener('submit',e=>{e.preventDefault();const a=res.querySelector('a');if(a)a.click();});
  chips.addEventListener('click',e=>{const b=e.target.closest('.f-chip');if(!b)return;const q=form.elements.q;q.value=b.getAttribute('aria-pressed')==='true'?'':b.dataset.q;run();});
  find.querySelector('.f-reset').addEventListener('click',()=>{form.reset();run();form.elements.q.focus();});
  run();

  /* ouverture et fermeture : un seul menu ouvert à la fois (catégorie, liste « Jeux » ou recherche) */
  function closeAll(except){
    for(const dd of menus.querySelectorAll('.dd.open'))if(dd!==except){dd.classList.remove('open');dd.querySelector('.dd-b').setAttribute('aria-expanded','false');}
  }
  function setMenus(on){menus.classList.toggle('open',on);bMenu.setAttribute('aria-expanded',on);
    if(on&&!menus.querySelector('.dd.open')){const cur=menus.querySelector('.dd.on')||menus.querySelector('.dd');if(cur){cur.classList.add('open');cur.querySelector('.dd-b').setAttribute('aria-expanded','true');}}
    if(on)setFind(false);
  }
  function setFind(on){find.hidden=!on;bFind.setAttribute('aria-expanded',on);
    if(on){closeAll();setMenus(false);setTimeout(()=>{if(!matchMedia('(max-width:760px)').matches)form.elements.q.focus();},0);}
  }
  menus.addEventListener('click',e=>{
    const b=e.target.closest('.dd-b');if(!b)return;
    const dd=b.parentElement,on=!dd.classList.contains('open');
    closeAll(dd);
    dd.classList.toggle('open',on);b.setAttribute('aria-expanded',on);if(on)setFind(false);
  });
  bMenu.addEventListener('click',()=>setMenus(!menus.classList.contains('open')));
  bFind.addEventListener('click',()=>setFind(find.hidden));
  document.addEventListener('click',e=>{
    if(nav.contains(e.target)||e.target.closest('.n-pill,.x-menu'))return;
    closeAll();setMenus(false);setFind(false);
    if(nav.classList.contains('force'))setForce(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&(menus.querySelector('.dd.open')||menus.classList.contains('open')||!find.hidden)){
      const back=!find.hidden?bFind:(menus.querySelector('.dd.open .dd-b')||bMenu);
      closeAll();setMenus(false);setFind(false);back.focus();
    }else if(e.key==='/'&&!e.target.closest('input,textarea,select,[contenteditable]')&&!document.querySelector('.view.jeu:not([hidden])')){
      e.preventDefault();setMini(false);setFind(true);form.elements.q.focus();
    }
  });

  /* bandeau réduit : préférence mémorisée ; en partie (.view.jeu) il se cache tout seul */
  const pill=el('button','n-pill','<svg viewBox="0 0 30 30" aria-hidden="true"><rect x="2" y="2" width="26" height="26" rx="6" fill="#c8102e"/><circle cx="9" cy="9" r="2.6" fill="#fff"/><circle cx="21" cy="21" r="2.6" fill="#fff"/><circle cx="15" cy="15" r="2.6" fill="#fff"/></svg>'+ICO.down);
  pill.type='button';pill.title='Afficher le bandeau';pill.setAttribute('aria-label','Afficher le bandeau');
  nav.after(pill);
  let saved=null;try{saved=localStorage.getItem('ludo-bandeau');}catch(e){}
  function setMini(on,keep){
    document.body.classList.toggle('n-mini',on);
    if(on){closeAll();setMenus(false);setFind(false);}else ajuster();
    if(keep!==false)try{localStorage.setItem('ludo-bandeau',on?'mini':'');}catch(e){}
  }
  function setForce(on){nav.classList.toggle('force',on);if(!on){closeAll();setMenus(false);setFind(false);}else ajuster();}
  setMini(saved==='mini',false);
  bMin.addEventListener('click',()=>{if(nav.classList.contains('force'))setForce(false);else setMini(true);});
  pill.addEventListener('click',()=>setMini(false));

  /* bouton « Menu » dans la barre de partie, pour rouvrir le bandeau sans quitter le jeu */
  function addBarButtons(){
    for(const bar of document.querySelectorAll('.x-bar')){
      if(bar.querySelector('.x-menu'))continue;
      const b=el('button','x-menu',ICO.menu+'<span class="x-lb">Menu</span>');b.type='button';b.title='Afficher le menu du site';
      b.addEventListener('click',e=>{e.stopPropagation();
        /* en plein écran, le plateau couvre tout : on en sort avant d'afficher le bandeau */
        const v=bar.closest('.view');if(v&&v.querySelector('.band.play.fs')&&window.__xmode)window.__xmode.setFs(v,false);
        setForce(!nav.classList.contains('force'));});
      const big=bar.querySelector('[data-x=big]');bar.insertBefore(b,big||null);
    }
  }
  document.addEventListener('DOMContentLoaded',addBarButtons);

  /* ---------- bouton retour, en haut à gauche ----------
     En partie (vue agrandie ou plein écran) : retour à la fiche du jeu.
     Sur une fiche : retour à la page « menu » d'où l'on vient (Mes parties ou l'accueil), par l'historique du navigateur
     quand elle y est (history.go), sinon directement à l'accueil. Sur une page menu : retour à l'accueil. Absent sur l'accueil.
     Chaque entrée d'historique du site porte son numéro (history.state.ludo) ; PILE garde la page de chaque numéro. */
  const vueDe=h=>{const v=String(h||'').replace(/^#/,'').split('/')[0];return v&&document.getElementById('v-'+v)?v:'accueil';};
  const rang=v=>v==='accueil'?0:document.querySelector('#v-'+v+' .band.play')?2:1;
  const nomDe=v=>v==='accueil'?'l’accueil':((document.querySelector('#v-'+v+' h1')||{}).textContent||'la page précédente').trim();
  const PILE='ludo-pile';
  let pile=[],pos=0;
  try{pile=JSON.parse(sessionStorage.getItem(PILE))||[];}catch(e){}
  const numero=()=>history.state&&typeof history.state.ludo==='number'?history.state.ludo:null;
  const garder=()=>{try{sessionStorage.setItem(PILE,JSON.stringify(pile.slice(-200)));}catch(e){}};
  const rs=history.replaceState.bind(history);
  /* les jeux réécrivent leur lien (#quarto/d…) avec replaceState(null…) : on garde le numéro de l'entrée */
  history.replaceState=function(st,t,u){
    const i=numero();
    if(i!=null&&(st==null||(typeof st==='object'&&!('ludo' in st))))st=Object.assign({},st,{ludo:i});
    const r=rs(st,t,u);
    if(i!=null&&u!=null){try{pile[i]=vueDe(new URL(u,location.href).hash);garder();}catch(e){}}
    return r;
  };
  function noter(neuf){
    let i=numero();
    if(i==null){i=neuf?pos+1:0;pile.length=i;rs(Object.assign({},history.state,{ludo:i}),'');}
    pos=i;pile[i]=vueDe(location.hash);garder();
  }
  noter(false);
  function cible(){
    const v=vueDe(location.hash),r=rang(v);
    for(let k=pos-1;k>=0;k--){const p=pile[k];if(!p)break;if(p!==v&&rang(p)<r&&rang(p)<2)return {vue:p,pas:k-pos};}
    return {vue:'accueil',pas:0};
  }
  function retour(){
    const v=vueDe(location.hash);if(v==='accueil')return;
    const c=cible();
    if(c.pas)history.go(c.pas);else location.hash='#accueil';
  }
  /* l'icône du site (le dé du logo) sert de bouton retour ; sur l'accueil elle reste, sans effet de retour */
  const logo=wrap.querySelector('.logo');
  const de=logo&&logo.querySelector('svg');
  const bBack=el('button','n-btn n-back',ICO.dice);bBack.type='button';
  if(de)de.remove();
  wrap.prepend(bBack);
  const fBack=el('button','n-back-f',ICO.dice);fBack.type='button';
  pill.before(fBack);
  for(const b of [bBack,fBack])b.addEventListener('click',e=>{e.stopPropagation();setForce(false);
    if(vueDe(location.hash)==='accueil')window.scrollTo({top:0,behavior:'smooth'});else retour();});
  function majRetour(){
    const acc=vueDe(location.hash)==='accueil',t=acc?'La Ludothèque : accueil':'Revenir à '+nomDe(cible().vue);
    for(const b of [bBack,fBack]){b.classList.toggle('n-ret',!acc);b.title=t;b.setAttribute('aria-label',t);}
  }
  /* dans la barre de partie : quitter la partie agrandie, revenir à la fiche du jeu */
  function addBackButtons(){
    for(const bar of document.querySelectorAll('.x-bar')){
      if(bar.querySelector('.x-back'))continue;
      const b=el('button','x-back',ICO.dice+'<span class="x-lb">Retour</span>');b.type='button';
      b.title='Revenir à la fiche du jeu';b.setAttribute('aria-label','Revenir à la fiche du jeu');
      b.addEventListener('click',e=>{e.stopPropagation();
        const v=bar.closest('.view');if(!v)return;
        setForce(false);
        if(window.__xmode){window.__xmode.setFs(v,false);window.__xmode.setBig(v,false);}else v.classList.remove('jeu','pl');
        window.scrollTo({top:0,behavior:'instant'});ajuster();
        bBack.focus({preventScroll:true});
      });
      bar.prepend(b);
    }
  }
  document.addEventListener('DOMContentLoaded',addBackButtons);

  /* page courante */
  function onView(){
    const h=location.hash.slice(1).split('/')[0];
    for(const dd of menus.querySelectorAll('.dd'))dd.classList.toggle('on',!!dd.querySelector('a[href="#'+h+'"]'));
    closeAll();setMenus(false);setFind(false);setForce(false);
  }
  window.addEventListener('hashchange',()=>{noter(true);onView();majRetour();setTimeout(ajuster,0);});onView();majRetour();
  nav.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))setTimeout(onView,0);});

  /* place disponible : si tout ne tient pas sur une ligne, on retire d'abord le texte des boutons (icônes seules),
     on resserre les catégories, puis on regroupe les catégories sous un bouton « Jeux », on cache le nom du site, enfin on resserre les boutons.
     Les boutons ne rétrécissent jamais (flex:none) : ils ne peuvent donc plus se chevaucher. */
  var ETAPES=['n-icones','n-dd','n-compact','n-court','n-serre'],compact=null;
  function ajuster(){
    if(!ETAPES||!nav.offsetWidth)return; /* bandeau caché (réduit ou en partie) : on recalculera à l'affichage */
    nav.classList.remove(...ETAPES);
    for(const c of ETAPES){if(wrap.scrollWidth<=wrap.clientWidth+1)break;nav.classList.add(c);}
    const cp=nav.classList.contains('n-compact');
    if(cp!==compact){if(compact!==null){closeAll();setMenus(false);}compact=cp;}
  }
  window.__ajusterBandeau=ajuster;
  addEventListener('resize',ajuster);
  new MutationObserver(ajuster).observe(wrap,{childList:true});
  document.addEventListener('DOMContentLoaded',ajuster);addEventListener('load',ajuster);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(ajuster);
  ajuster();
})();
