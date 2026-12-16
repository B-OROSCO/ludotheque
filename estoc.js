{
/* Estoc : duel d'escrime original de la Ludothèque, à deux.
   Chaque tireur prépare en secret une phrase d'armes de 1 à 3 temps (marche, rompue, parade dans une ligne,
   attaque, fente, feinte, coup d'arrêt…), puis les deux phrases se dévoilent et se jouent temps par temps.
   Trois armes : fleuret, épée, sabre, avec leurs lignes, leurs surfaces valables et la priorité (convention) ou non.
   Piste de 13 cases (0 à 12) ; Rouge à gauche (côté 0) regarde vers la droite, Vert à droite (côté 1).
   À distance : chaque phrase est d'abord envoyée scellée (empreinte), puis dévoilée quand les deux sont prêtes. */
const ARMES={
  fleuret:{nom:'Fleuret',lignes:['sixte','quarte','octave','septime'],conv:true,arret:['la ','contre-attaque'],arretNom:'Contre-attaque',
    touches:'pointe seulement, sur le tronc',
    regle:'Fleuret : on touche de la pointe, sur le tronc seulement. Convention : celui qui attaque le premier a la priorité, la parade la lui prend ; deux touches sans priorité sont annulées.',
    cible:{sixte:'à la poitrine, en dehors',quarte:'à la poitrine',octave:'au flanc',septime:'au ventre'},arretCible:'au tronc'},
  epee:{nom:'Épée',lignes:['sixte','quarte','octave','septime'],conv:false,arret:['l’','arrêt au bras'],arretNom:'Arrêt au bras',
    touches:'pointe seulement, sur tout le corps',
    regle:'Épée : on touche de la pointe, partout, du masque au pied. Pas de priorité : deux touches dans le même temps font un coup double, un point chacun. L’arrêt au bras devance la fente.',
    cible:{sixte:'à l’épaule',quarte:'à la poitrine',octave:'à la cuisse',septime:'au ventre'},arretCible:'à l’avant-bras'},
  sabre:{nom:'Sabre',lignes:['tierce','quarte','quinte'],conv:true,arret:['le ','coupé au bras'],arretNom:'Coupé au bras',
    touches:'pointe et tranchant, au-dessus de la ceinture',
    regle:'Sabre : on touche de la pointe ou du tranchant, au-dessus de la ceinture (tête, bras, tronc). Trois lignes : tierce (flanc), quarte (poitrine), quinte (tête). Convention comme au fleuret.',
    cible:{tierce:'au flanc',quarte:'à la poitrine',quinte:'à la tête'},arretCible:'à l’avant-bras'}
};
const LIGNE_AIDE={sixte:'haut, dehors',quarte:'haut, dedans',octave:'bas, dehors',septime:'bas, dedans',tierce:'flanc',quinte:'tête'};
const KINDS=['garde','marcher','rompre','arret','attaque','fente','feinte','parade'];
const LIGNEE=new Set(['attaque','fente','feinte','parade']);
const NOMK={garde:'Garde',marcher:'Marcher',rompre:'Rompre',attaque:'Attaque',fente:'Fente',feinte:'Feinte',parade:'Parade'};
const AIDE={garde:'attend',marcher:'avance d’une case',rompre:'recule d’une case',arret:'touche qui avance, à 2 cases',attaque:'touche à 2 cases',fente:'touche à 4 cases',feinte:'attire la parade',parade:'arrête l’attaque de sa ligne'};
const COUT={garde:-1,marcher:-1,rompre:-1,arret:1,attaque:1,fente:2,feinte:1,parade:1};
const PORTEE={attaque:2,feinte:2,fente:4,arret:2};
const MAXS=6,DEP=[3,9],FIN=12;
const COUL=['#e63946','#2bb673'],NOMS=['Rouge','Vert'];
const de_=l=>/^[aeiouy]/.test(l)?'d’'+l:'de '+l;
const maj=t=>t[0].toUpperCase()+t.slice(1);
/* nom d'une action (jeton « parade:sixte », « marcher »…) */
function libelle(arme,t){
  const [k,l]=t.split(':');
  if(k==='arret')return ARMES[arme].arretNom;
  if(k==='attaque')return 'Attaque en '+l;
  if(k==='fente')return 'Fente en '+l;
  if(k==='feinte')return 'Feinte '+de_(l);
  if(k==='parade')return 'Parade '+de_(l);
  return {garde:'Garde',marcher:'Marche',rompre:'Rompue'}[k]||k;
}
/* enchaînements tout prêts, par arme */
const PRETS={
  fleuret:[
    ['Coup droit',['attaque:sixte']],
    ['Marche-fente',['marcher','fente:sixte']],
    ['Feinte de quarte, dégagement en sixte',['feinte:quarte','attaque:sixte']],
    ['Une-deux',['feinte:sixte','attaque:quarte']],
    ['Parade de sixte, riposte',['parade:sixte','attaque:sixte']],
    ['Parade de quarte, riposte',['parade:quarte','attaque:quarte']],
    ['Parade de septime, riposte basse',['parade:septime','attaque:septime']],
    ['Double parade quarte-sixte',['parade:quarte','parade:sixte']],
    ['Rompre et contre-attaque',['rompre','arret']],
    ['Marche, feinte basse, attaque haute',['marcher','feinte:octave','attaque:sixte']],
    ['Une-deux-trois',['feinte:sixte','feinte:quarte','attaque:sixte']],
    ['Parade, riposte, contre-parade',['parade:sixte','attaque:sixte','parade:quarte']]
  ],
  epee:[
    ['Coup droit',['attaque:quarte']],
    ['Arrêt au bras en attendant',['garde','arret']],
    ['Marche-fente',['marcher','fente:sixte']],
    ['Feinte basse, attaque à l’épaule',['feinte:octave','attaque:sixte']],
    ['Parade de sixte, riposte',['parade:sixte','attaque:sixte']],
    ['Parade d’octave, riposte à la cuisse',['parade:octave','attaque:octave']],
    ['Double parade sixte-octave',['parade:sixte','parade:octave']],
    ['Rompre et arrêt au bras',['rompre','arret']],
    ['Marche, marche, fente',['marcher','marcher','fente:quarte']],
    ['Une-deux-trois',['feinte:sixte','feinte:quarte','attaque:sixte']],
    ['Rompre, parade de sixte, riposte',['rompre','parade:sixte','attaque:sixte']]
  ],
  sabre:[
    ['Coup de tête',['attaque:quinte']],
    ['Marche-fente au flanc',['marcher','fente:tierce']],
    ['Feinte de tête, coup de flanc',['feinte:quinte','attaque:tierce']],
    ['Parade de quinte, riposte à la tête',['parade:quinte','attaque:quinte']],
    ['Parade de tierce, riposte',['parade:tierce','attaque:tierce']],
    ['Parade de quarte, riposte à la tête',['parade:quarte','attaque:quinte']],
    ['Double parade tierce-quinte',['parade:tierce','parade:quinte']],
    ['Rompre et coupé au bras',['rompre','arret']],
    ['Feinte, feinte, coup de tête',['feinte:tierce','feinte:quarte','attaque:quinte']],
    ['Marche, marche, fente à la tête',['marcher','marcher','fente:quinte']]
  ]
};

const css=document.createElement('style');
css.textContent=`
#es-app [hidden]{display:none!important}
.es-wrap{display:grid;grid-template-columns:minmax(0,1fr);gap:12px 22px;max-width:1120px;margin:0 auto;align-items:start}
.view.jeu .es-wrap{max-width:none}
.es-scene{display:flex;flex-direction:column;gap:6px;min-width:0;container-type:inline-size}
.es-board{width:100%;max-width:min(1000px,calc(52svh*${800/290}));margin:0 auto}
.view.jeu .es-board{max-width:none}
.es-board svg{display:block;width:100%;height:auto;user-select:none;-webkit-user-select:none}
.es-f{transition:transform .38s cubic-bezier(.3,.7,.3,1)}
.es-lab{font:800 17px "Baloo 2",sans-serif;text-anchor:middle;paint-order:stroke;stroke:#14161c;stroke-width:5px;fill:#fff}
/* sous la piste : les tireurs et leur souffle, puis le type de duel */
.es-bande{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:2px 12px;align-items:center}
.es-j{display:flex;align-items:center;gap:6px;min-width:0}
.es-j.d{flex-direction:row-reverse;text-align:right}
.es-j .pz-dot{width:16px;height:16px;flex:none}
.es-j b{font:800 17px/1.1 "Baloo 2",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:0 1 auto}
.es-souf{display:inline-flex;gap:3px;flex:none}
.es-souf i{width:10px;height:10px;border-radius:50%;background:var(--line);box-shadow:inset 0 0 0 1px #0001}
.es-souf i.on{background:#4aa3df}
.es-j em{font-style:normal;font-size:12px;font-weight:800;color:#b5522b}
.es-ok{font-size:12px;font-weight:800;color:#fff;background:#2b2f3a;border-radius:8px;padding:1px 7px}
@container (max-width:470px){.es-j{flex-wrap:wrap;row-gap:3px}.es-j .es-souf{flex-basis:100%;padding:0 22px}.es-j.d .es-souf{justify-content:flex-end}}
.es-type{grid-column:1/-1;text-align:center;font-size:13.5px;font-weight:700;color:var(--mut)}
.es-type b{color:var(--ink)}
#es-app .q-status{font-size:18px;min-height:2.4em;margin:2px 0 0}
/* panneau de droite (ou du dessous) */
.es-pan{display:flex;flex-direction:column;gap:10px;min-width:0}
.es-h{margin:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font:800 18px/1.2 "Baloo 2",sans-serif}
.es-h small{font:600 13px Nunito,sans-serif;color:var(--mut)}
/* --- configuration du duel --- */
.es-cfg{display:flex;flex-direction:column;gap:12px;background:var(--bg);border:1px solid var(--line);border-radius:16px;padding:14px}
.es-opt{display:flex;flex-direction:column;gap:5px}
.es-opt>span{font-size:13px;font-weight:800;color:var(--mut);text-transform:uppercase;letter-spacing:.04em}
.es-seg{display:flex;flex-wrap:wrap;gap:6px}
.es-seg button,.es-armes button{font:inherit;font-weight:800;border:2px solid var(--line);background:var(--panel);color:var(--ink);border-radius:12px;padding:7px 12px;min-height:42px;cursor:pointer;flex:1 1 0;touch-action:manipulation}
.es-seg button[aria-pressed=true],.es-armes button[aria-pressed=true]{border-color:var(--ink);background:var(--ink);color:var(--bg)}
.es-armes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.es-armes button{text-align:left;padding:8px 10px}
.es-armes button b{display:block;font:800 18px/1.1 "Baloo 2",sans-serif}
.es-armes button small{display:block;font-size:12px;font-weight:600;line-height:1.25;opacity:.8;margin-top:2px}
.es-cfg #es-start{align-self:stretch;font-size:18px;min-height:50px}
/* --- phrase d'armes --- */
.es-jeu{display:flex;flex-direction:column;gap:9px}
.es-tps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(var(--es-nt,3),minmax(0,1fr));gap:14px}
.es-tps li{position:relative}
.es-tps li+li::before{content:"›";position:absolute;left:-12px;top:50%;transform:translateY(-55%);font:800 20px "Baloo 2",sans-serif;color:var(--mut)}
.es-slot{width:100%;font:inherit;border:2px dashed var(--line);border-radius:12px;background:var(--bg);color:var(--ink);padding:4px 6px 5px;min-height:56px;cursor:pointer;text-align:center;touch-action:manipulation;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
.es-slot i{font-style:normal;font-size:11px;font-weight:800;color:var(--mut);text-transform:uppercase;letter-spacing:.04em}
.es-slot b{font:800 15.5px/1.1 "Baloo 2",sans-serif}
.es-slot.plein{border-style:solid}
.es-slot.cur{border-style:solid;border-color:var(--es-c,#2b2f3a);box-shadow:inset 0 0 0 2px var(--es-c,#2b2f3a)}
.es-slot:disabled{cursor:default;opacity:.6}
.es-pad{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.es-pad button{position:relative;font:inherit;border:2px solid var(--line);border-top:4px solid var(--es-f);background:var(--bg);color:var(--ink);border-radius:12px;padding:13px 3px 5px;cursor:pointer;text-align:center;min-height:52px;touch-action:manipulation}
.es-pad button.dep{--es-f:#7d8aa0}.es-pad button.def{--es-f:#2bb673}.es-pad button.off{--es-f:#e0703a}
.es-pad b{display:block;font:800 15.5px/1.1 "Baloo 2",sans-serif}
.es-pad small{display:block;font-size:10.5px;color:var(--mut);line-height:1.15;margin-top:2px}
.es-pad kbd{position:absolute;top:2px;left:5px;font:700 9.5px sans-serif;color:var(--mut);opacity:.7}
.es-c{position:absolute;top:2px;right:4px;font:800 10.5px Nunito,sans-serif;color:#2f7fb6}
.es-c.m{color:#b5522b}
.es-pad button:hover:not(:disabled),.es-lig button:hover:not(:disabled){border-color:var(--ink)}
.es-pad button:disabled{opacity:.3;cursor:default}
.es-lig{display:grid;grid-template-columns:repeat(var(--es-nl,4),minmax(0,1fr));gap:6px;align-items:stretch}
.es-lig>p{grid-column:1/-1;margin:0;font-weight:800;display:flex;align-items:center;gap:8px;line-height:1.2}
.es-lig>p>span{flex:1;min-width:0}
.es-lig>p small{font-weight:600;color:var(--mut)}
.es-lig button{font:inherit;border:2px solid var(--es-c,#2b2f3a);background:var(--bg);color:var(--ink);border-radius:12px;padding:5px 4px;cursor:pointer;text-align:center;min-height:52px;display:flex;flex-direction:column;align-items:center;gap:1px;touch-action:manipulation;position:relative}
.es-lig button svg{width:22px;height:26px}
.es-lig button b{font:800 15px/1.05 "Baloo 2",sans-serif}
.es-lig button small{font-size:10.5px;color:var(--mut);line-height:1.1}
.es-lig kbd{position:absolute;top:2px;left:5px;font:700 9.5px sans-serif;color:var(--mut);opacity:.7}
.es-lig .es-back{flex:none;min-height:34px!important;border-color:var(--line);font-weight:800;padding:3px 12px;border-radius:999px}
.es-go{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.es-go select{flex:1 1 150px;min-width:0;min-height:44px}
.es-go .btn{white-space:nowrap;padding:8px 14px;flex:none}
.es-go #es-ok{flex:1 1 130px;font-size:17px;padding:8px 18px;background:var(--es-c,#2b2f3a);color:#fff}
.es-go #es-ok:disabled,.es-go .btn:disabled{opacity:.4;cursor:default}
.es-fin{display:flex;flex-direction:column;gap:8px;align-items:stretch;background:var(--bg);border:1px solid var(--line);border-radius:16px;padding:14px;text-align:center}
.es-fin p{margin:0;font:800 22px/1.2 "Baloo 2",sans-serif}
.es-fin div{display:flex;gap:8px}.es-fin .btn{flex:1}
.es-bas{display:flex;flex-direction:column;gap:6px}
.es-hist summary{cursor:pointer;font-weight:800;font-size:14px;color:var(--mut)}
.es-log{margin:4px 0 0;padding:0;list-style:none;font-size:13.5px;color:var(--mut)}
.es-log li{padding:2px 0;border-top:1px dashed var(--line)}
.es-log li:first-child{border-top:0;color:var(--ink)}
.es-bas .q-legend{margin:0;font-size:13px}
.es-bas #es-quit{align-self:flex-start}
/* écran large ou couché : la piste à gauche, la phrase d'armes à droite */
@media (min-aspect-ratio:5/4) and (min-width:620px){
 .es-wrap{grid-template-columns:minmax(0,1.55fr) minmax(290px,1fr)}
 .es-wrap.cfg{grid-template-columns:minmax(0,1.2fr) minmax(320px,1fr)}
 .view.jeu .es-wrap{grid-template-columns:minmax(0,1.9fr) minmax(290px,1fr)}
 .view.jeu .es-wrap.cfg{grid-template-columns:minmax(0,1.3fr) minmax(320px,1fr)}
 .es-board{max-width:none}
}
@media (max-width:520px){
 .es-pad small,.es-lig button small{font-size:9.5px}
 .es-souf{gap:2px}.es-souf i{width:8px;height:8px}
 .es-j b{font-size:15.5px}
 .es-armes button small{font-size:11px}
 .es-go #es-ret{display:none}
}
.view.jeu #es-app~.note{display:none}
.view.jeu #es-app .q-legend{display:none}
/* mode plateau : seulement la piste, les tireurs, la phrase d'armes */
.view.pl #es-app .es-bas,.view.pl #es-net{display:none}
.view.pl #es-app .es-pad small{display:none}
.view.pl #es-app .es-pad button,.view.pl #es-app .es-lig button{min-height:44px}
.view.pl #es-app .es-h small{display:none}
.view.pl #es-app #es-ench{display:block!important}
@media (max-height:520px){
 .view.jeu #es-app .es-wrap{gap:6px 14px}
 .view.jeu #es-app .q-status{font-size:15px;min-height:0}
 .view.jeu #es-app .es-pad small{display:none}
 .view.jeu #es-app .es-pad button,.view.jeu #es-app .es-lig button{min-height:42px}
 .view.jeu #es-app .es-slot{min-height:46px}
 .view.jeu #es-app .es-cfg{padding:10px;gap:8px}
 .view.jeu #es-app .es-armes button small{display:none}
 .view.jeu #es-app .es-lig button small,.view.jeu #es-app .es-lig>p small{display:none}
 .view.jeu #es-app .es-tps{gap:12px}
 .view.jeu #es-app .es-wrap{grid-template-columns:minmax(0,2.1fr) minmax(250px,1fr)}
 .view.jeu #es-app .es-wrap.cfg{grid-template-columns:minmax(0,1fr) minmax(0,1.35fr)}
 .view.jeu #es-app .es-cfg>.es-h{display:none}
 .view.jeu #es-app .es-seg button,.view.jeu #es-app .es-armes button{min-height:36px;padding:4px 6px;font-size:14px}
 .view.jeu #es-app .es-armes button b{font-size:16px}
 .view.jeu #es-app .es-opt{flex-direction:row;align-items:center;gap:8px}
 .view.jeu #es-app .es-opt>span{flex:0 0 92px;font-size:11px;line-height:1.15}
 .view.jeu #es-app .es-opt>div{flex:1}
 .view.jeu #es-app .es-pad b{font-size:14px}
 .view.jeu #es-app .es-pad button{padding-left:1px;padding-right:1px}
 .view.jeu #es-app #es-qui,.view.jeu #es-app #es-ret{display:none}
 .view.jeu #es-app .es-go select{flex-basis:90px}
 .view.jeu #es-app .es-go #es-ok{flex-basis:100px}
 .view.jeu #es-app .es-pad button{padding-top:12px}
}
`;
document.head.append(css);

const root=document.getElementById('es-app');
root.innerHTML=`<div class="es-wrap">
  <div class="es-scene">
    <div class="es-board"><svg id="es-svg" viewBox="0 0 800 290" role="img" aria-label="Piste d’escrime d’Estoc"></svg></div>
    <div class="es-bande" id="es-bande"></div>
    <div class="q-status" id="es-status" aria-live="polite"></div>
  </div>
  <div class="es-pan">
    <section class="es-cfg" id="es-cfg" aria-label="Réglages du duel">
      <h3 class="es-h">Préparer le duel</h3>
      <div class="es-opt"><span>Adversaire</span><div class="es-seg" data-o="mode">
        <button data-v="ia">L’ordinateur</button><button data-v="duo">À deux sur cet écran</button><button data-v="net">À distance</button></div></div>
      <div class="es-opt" id="es-o-niv"><span>Niveau de l’ordinateur</span><div class="es-seg" data-o="niv">
        <button data-v="0">Débutant</button><button data-v="1">Fine lame</button><button data-v="2">Maître d’armes</button></div></div>
      <div class="es-opt"><span>Arme</span><div class="es-armes" data-o="arme">
        <button data-v="fleuret"><b>Fleuret</b><small>Pointe, sur le tronc · priorité</small></button>
        <button data-v="epee"><b>Épée</b><small>Pointe, tout le corps · coup double</small></button>
        <button data-v="sabre"><b>Sabre</b><small>Pointe et tranchant, haut du corps · priorité</small></button></div></div>
      <div class="es-opt"><span>Longueur des phrases d’armes</span><div class="es-seg" data-o="nT">
        <button data-v="1">1 temps</button><button data-v="2">2 temps</button><button data-v="3">3 temps</button></div></div>
      <div class="es-opt"><span>Touches pour gagner</span><div class="es-seg" data-o="but">
        <button data-v="3">3</button><button data-v="5">5</button><button data-v="10">10</button><button data-v="15">15</button></div></div>
      <div id="es-net" hidden></div>
      <button class="btn" id="es-start">Commencer le duel</button>
      <select id="es-mode" hidden aria-hidden="true" tabindex="-1"><option value="ia">Contre l'ordinateur</option><option value="duo">À deux sur cet écran</option><option value="net">À distance</option></select>
    </section>
    <section class="es-jeu" id="es-jeu" aria-label="Phrase d’armes">
      <h3 class="es-h" id="es-qui"></h3>
      <ol class="es-tps" id="es-slots"></ol>
      <div class="es-pad" id="es-pad"></div>
      <div class="es-lig" id="es-lig" hidden></div>
      <div class="es-go" id="es-go">
        <select id="es-ench" aria-label="Enchaînements tout prêts"></select>
        <button class="btn alt" id="es-ret" title="Garder cette phrase dans vos enchaînements">Retenir</button>
        <button class="btn alt" id="es-eff" title="Effacer la phrase">Effacer</button>
        <button class="btn" id="es-ok">En garde !</button>
      </div>
      <div class="es-fin" id="es-fin" hidden><p id="es-fin-t"></p><div><button class="btn" id="es-again">Rejouer</button><button class="btn alt" id="es-new">Nouveau duel</button></div></div>
      <div class="es-bas">
        <details class="es-hist"><summary>Déroulé des assauts</summary><ol class="es-log" id="es-log"></ol></details>
        <p class="q-legend" id="es-legende"></p>
        <button class="btn alt" id="es-quit">Changer d’arme ou d’adversaire</button>
      </div>
    </section>
  </div>
</div>`;
const $=id=>document.getElementById(id);
const svg=$('es-svg');

/* ---------- règles (fonctions pures, partagées par le jeu, l'ordinateur et le réseau) ---------- */
const BUTS=[3,5,10,15];
const neuf=o=>({pos:DEP.slice(),souf:[MAXS,MAXS],des:[false,false],score:[0,0],but:o.but,arme:o.arme,nT:o.nT,k:0,calme:0});
const dir=s=>s?-1:1;
const allez=st=>st.calme>=(st.nT===1?4:2); // « Allez ! » : plus de rompue jusqu'à la prochaine touche
/* souffle restant avant le temps i d'une phrase (les temps vides comptent pour une garde) */
function soufAvant(st,s,ph,i){
  let sf=st.souf[s];
  for(let j=0;j<i;j++){const k=(ph[j]||'garde').split(':')[0];sf=Math.min(MAXS,sf-COUT[k]);}
  return sf;
}
/* actions possibles au temps i, sachant ce qui précède */
function possibles(st,s,ph,i){
  if(i===0&&st.des[s])return ['garde'];
  const sf=soufAvant(st,s,ph,i);
  return KINDS.filter(k=>COUT[k]<=sf&&!((k==='rompre'||k==='garde')&&allez(st)));
}
function valide(st,s,ph){
  if(!Array.isArray(ph)||ph.length!==st.nT)return false;
  const L=ARMES[st.arme].lignes;
  for(let i=0;i<ph.length;i++){
    const t=ph[i];if(typeof t!=='string')return false;
    const [k,l,x]=t.split(':');
    if(x!==undefined||!KINDS.includes(k))return false;
    if(LIGNEE.has(k)?!L.includes(l):l!==undefined)return false;
    if(!possibles(st,s,ph,i).includes(k))return false;
  }
  return true;
}
/* une phrase d'armes de chaque côté, jouée temps par temps */
function assaut(st,ph){
  const conv=ARMES[st.arme].conv,nT=st.nT;
  const n={...st,pos:st.pos.slice(),souf:st.souf.slice(),des:[false,false],score:st.score.slice(),k:st.k+1};
  let pos=st.pos.slice(),des=st.des.slice(),trompe=[false,false],prio=-1,parePrec=-1;
  const T=[];let hit=-1,how='';
  for(let t=0;t<nT;t++){
    const force=des.slice();
    const k=[0,1].map(s=>force[s]?'garde':ph[s][t].split(':')[0]);
    const l=[0,1].map(s=>force[s]?'':ph[s][t].split(':')[1]||'');
    for(const s of[0,1]){
      if(COUT[k[s]]>n.souf[s]){k[s]='garde';l[s]='';}
      n.souf[s]=Math.min(MAXS,n.souf[s]-COUT[k[s]]);
    }
    // déplacements
    const mv=s=>k[s]==='marcher'?dir(s):k[s]==='rompre'?-dir(s):0;
    const q=[pos[0]+mv(0),pos[1]+mv(1)];
    if(q[1]-q[0]<1){ // les tireurs ne se traversent pas
      const m0=k[0]==='marcher',m1=k[1]==='marcher';
      if(m0&&m1){q[0]=pos[0];q[1]=pos[1];}
      else if(m0)q[0]=q[1]-1;else if(m1)q[1]=q[0]+1;
    }
    q[0]=Math.max(0,q[0]);q[1]=Math.min(FIN,q[1]);
    const D=q[1]-q[0];
    const off=s=>k[s]==='attaque'||k[s]==='fente'||k[s]==='feinte';
    const porte=s=>PORTEE[k[s]]!=null&&D<=PORTEE[k[s]];
    // priorité (fleuret, sabre) : la première attaque lancée la prend
    if(conv&&prio<0){if(off(0)&&!off(1))prio=0;else if(off(1)&&!off(0))prio=1;}
    const ev=[],land=[false,false],nd=[false,false],nt=[false,false],tard=[false,false];
    for(const s of[0,1])if(k[s]==='parade'&&trompe[s])tard[s]=true;
    let pare=-1;
    for(const s of[0,1]){
      const o=1-s;
      if(k[s]==='attaque'||k[s]==='fente'){
        if(porte(s)){
          if(k[o]==='parade'&&!trompe[o]&&l[o]===l[s]){ev.push({t:'pare',s:o,o:s});pare=o;if(conv)prio=o;if(k[s]==='fente')nd[s]=true;}
          else land[s]=true;
        }else{ev.push({t:'court',s});if(k[s]==='fente')nd[s]=true;if(conv&&prio===s)prio=-1;}
      }
      if(k[s]==='feinte'&&porte(s)&&k[o]==='parade'&&!trompe[o]&&l[o]===l[s]){nt[o]=true;ev.push({t:'mord',s:o,o:s});}
      if(k[s]==='arret'&&porte(s)&&(k[o]==='marcher'||off(o)))land[s]=true;
    }
    if(!conv)for(const s of[0,1])if(k[s]==='arret'&&land[s]&&k[1-s]==='fente'&&land[1-s]){land[1-s]=false;ev.push({t:'devance',s});}
    if(pare>=0&&t===nT-1&&!land[0]&&!land[1]){land[pare]=true;ev.push({t:'riposte',s:pare});} // riposte immédiate en fin de phrase
    let h=-1;
    if(land[0]&&land[1]){
      if(!conv)h=2;
      else if(prio>=0){h=prio;ev.push({t:'prio',s:prio});}
      else h=3;
    }else if(land[0])h=0;else if(land[1])h=1;
    pos=q.slice();
    const vis=q.slice();
    if(h<0){
      for(const s of[0,1])if(k[s]==='fente'&&nd[s]&&pare!==1-s){ // fente trop courte : le tireur atterrit plus près
        const pas=Math.max(0,Math.min(2,D-1-(k[1-s]==='fente'?1:0)));
        pos[s]+=dir(s)*pas;
      }
      vis[0]=pos[0];vis[1]=pos[1];
    }else for(const s of[0,1])if(k[s]==='fente'&&land[s]){const g=vis[1]-vis[0];vis[s]+=dir(s)*Math.max(0,g-2);}
    T.push({k,l,vis,ev,hit:h,prio,D,force,tard,rip:[parePrec===0,parePrec===1],land:land.slice()});
    if(h>=0){
      hit=h;
      how=h===2?'double':h===3?'simult':ev.some(e=>e.t==='riposte')||parePrec===h?'riposte':ev.some(e=>e.t==='prio')?'prio':k[h];
      break;
    }
    des=nd;trompe=nt;parePrec=pare;
  }
  if(hit===0||hit===1)n.score[hit]++;
  else if(hit===2){
    if(n.score[0]+1>=st.but&&n.score[1]+1>=st.but)how='annule';
    else{n.score[0]++;n.score[1]++;}
  }
  if(hit>=0){
    n.pos=DEP.slice();n.des=[false,false];n.calme=0;
    for(const s of[0,1])n.souf[s]=Math.min(MAXS,n.souf[s]+2);
  }else{n.pos=pos;n.des=des;n.calme=st.calme+1;}
  return {st:n,ph:[ph[0].slice(),ph[1].slice()],T,hit,how,avant:st.pos[1]-st.pos[0]};
}
const fini=st=>st.score[0]>=st.but||st.score[1]>=st.but;

/* ---------- récit ---------- */
function recitTemps(r,f,nm,arme){
  const A=ARMES[arme],fr=r.T[f];
  const vous=s=>nm[s]==='Vous';
  const ordi=s=>nm[s]==='L’ordinateur';
  const de=s=>ordi(s)?'de l’ordinateur':'de '+nm[s];
  const sa=(s,art,nom)=>vous(s)?'votre '+nom:art+nom+' '+de(s);
  const pour=s=>vous(s)?'pour vous':ordi(s)?'pour l’ordinateur':'pour '+nm[s];
  const qui=s=>vous(s)?'vous':ordi(s)?'l’ordinateur':nm[s];
  const coup=s=>{
    const k=fr.k[s],l=fr.l[s];
    if(fr.force[s])return sa(s,'la ','remise en garde');
    if(k==='arret')return sa(s,A.arret[0],A.arret[1]);
    if(k==='attaque')return fr.rip[s]?sa(s,'la ','riposte en '+l):sa(s,'l’','attaque en '+l);
    if(k==='fente')return sa(s,'la ','fente en '+l);
    if(k==='feinte')return sa(s,'la ','feinte '+de_(l));
    if(k==='parade')return sa(s,'la ','parade '+de_(l));
    return '';
  };
  const t=[];
  for(const e of fr.ev){
    if(e.t==='pare')t.push(`${coup(e.s)} arrête ${coup(e.o)}`);
    else if(e.t==='mord')t.push(`${coup(e.s)} part sur ${coup(e.o)}`);
    else if(e.t==='court')t.push(`${coup(e.s)} tombe court${fr.k[e.s]==='fente'?(vous(e.s)?', vous voilà déséquilibré':', '+qui(e.s)+' est déséquilibré'):''}`);
  }
  for(const s of[0,1])if(fr.tard[s])t.push(`${coup(s)} arrive trop tard`);
  const h=fr.hit;
  if(h===2)t.push(r.how==='annule'?'coup double sur la dernière touche : il est annulé':'coup double, un point chacun !');
  else if(h===3)t.push('les deux touchent sans priorité : attaques simultanées, la touche est annulée');
  else if(h>=0){
    const rip=fr.ev.some(e=>e.t==='riposte');
    let s=rip?`${sa(h,'la ','riposte')} touche ${A.cible[fr.l[h]]||''}`.replace(/ $/,''):`${coup(h)} touche ${fr.k[h]==='arret'?A.arretCible:A.cible[fr.l[h]]}`;
    if(fr.ev.some(e=>e.t==='prio'))s+=', avec la priorité';
    if(fr.ev.some(e=>e.t==='devance'))s+=', avant la fente';
    t.push(`${s} : touche ${pour(h)} !`);
  }
  if(!t.length){
    for(const s of[0,1]){
      if(fr.force[s])t.push(vous(s)?'vous vous remettez en garde':`${qui(s)} se remet en garde`);
      else if(fr.k[s]==='arret')t.push(`${coup(s)} ne trouve rien`);
      else if(fr.k[s]==='parade')t.push(`${coup(s)} dans le vide`);
      else if(fr.k[s]==='feinte')t.push(`${coup(s)} ne trompe personne`);
    }
    if(!t.length){
      const [a0,a1]=fr.k;
      if(a0==='rompre'&&a1==='rompre')return 'Les deux tireurs rompent.';
      if(a0==='marcher'&&a1==='marcher')return 'Les deux tireurs marchent l’un vers l’autre.';
      return 'Les tireurs s’observent et règlent la distance.';
    }
  }
  return maj(t.join(' ; '))+(/[!.]$/.test(t[t.length-1])?'':'.');
}
const recit=(r,nm,arme)=>recitTemps(r,r.T.length-1,nm,arme);
const phrase=(arme,ph)=>ph.map(t=>libelle(arme,t)).join(' → ');

/* ---------- ordinateur ----------
   Il prépare une liste de phrases plausibles pour lui et pour l'adversaire (enchaînements types, toutes lignes),
   les joue toutes les unes contre les autres, puis tire sa phrase selon une stratégie d'équilibre (jeu fictif).
   Débutant : moitié au hasard. Maître d'armes : profite en plus des habitudes de l'adversaire. */
const MODELES=['A1','F1','P1','X','M','R','G',
  'M A1','M F1','E1 A2','P1 A1','P1 P2','R X','G X','M X','R P1','G P1','M P1','A1 A2','R F1','E1 F2','G F1','G A1','R G','M M','R R','E1 P1',
  'M M F1','M E1 A2','E1 E2 A1','P1 P2 A2','P1 A1 P2','R R X','R P1 A1','M A1 A2','G G G','M M A1','R G F1','G P1 A1','E1 A2 P1','A1 P2 A2','M G X','R M F1','M P1 A1','G G X','R R G'
].map(x=>x.split(' '));
function candidats(st,s){
  const L=ARMES[st.arme].lignes,nT=st.nT,vu=new Set(),out=[];
  const tok=(x,l1,l2)=>x==='G'?'garde':x==='M'?'marcher':x==='R'?'rompre':x==='X'?'arret':({A:'attaque',F:'fente',E:'feinte',P:'parade'})[x[0]]+':'+(x[1]==='1'?l1:l2);
  for(const m of MODELES){
    if(m.length>nT)continue;
    const vars=m.length===nT?[m]:[m.concat(Array(nT-m.length).fill('G')),Array(nT-m.length).fill('G').concat(m),Array(nT-m.length).fill('M').concat(m)];
    const a1=m.some(x=>x[1]==='1'),a2=m.some(x=>x[1]==='2');
    for(const v of vars)for(const l1 of a1?L:[L[0]])for(const l2 of a2?L:[l1]){
      if(a2&&l2===l1)continue;
      const ph=v.map(x=>tok(x,l1,l2));
      if(st.des[s])ph[0]='garde';
      const c=ph.join();
      if(vu.has(c)||!valide(st,s,ph))continue;
      vu.add(c);out.push(ph);
    }
  }
  if(!out.length)out.push(Array(nT).fill('garde'));
  for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
  return out.slice(0,150);
}
function valeur(st0,r,me){
  const o=1-me,sc=r.st.score,b=st0.but;
  if(sc[me]>=b&&sc[o]<b)return 2;
  if(sc[o]>=b&&sc[me]<b)return -2;
  let v=(sc[me]-st0.score[me])-(sc[o]-st0.score[o]);
  if(r.hit<0){
    const x=r.st,mur=s=>Math.min(3,s?FIN-x.pos[1]:x.pos[0]);
    v+=.05*(x.souf[me]-x.souf[o])+.18*((x.des[o]?1:0)-(x.des[me]?1:0))+.02*(mur(me)-mur(o));
  }
  return v;
}
/* jeu fictif : stratégies mélangées approchées d'un petit jeu à somme nulle (les lignes maximisent) */
function resoudre(M,it){
  const n=M.length,m=M[0].length,cm=new Float64Array(n),um=new Float64Array(n),uh=new Float64Array(m);
  let ri=0,rj=0;
  for(let t=0;t<it;t++){
    cm[ri]++;
    for(let i=0;i<n;i++)um[i]+=M[i][rj];
    for(let j=0;j<m;j++)uh[j]+=M[ri][j];
    ri=0;for(let i=1;i<n;i++)if(um[i]>um[ri])ri=i;
    rj=0;for(let j=1;j<m;j++)if(uh[j]<uh[rj])rj=j;
  }
  return Array.from(cm,x=>x/it);
}
function choixIA(st,me,niv,histo){
  const mine=candidats(st,me),his=candidats(st,1-me);
  const cle=new Set(his.map(p=>p.join()));
  if(niv===2)for(const h of histo){const p=h.ph[1-me];if(p.length===st.nT&&!cle.has(p.join())&&valide(st,1-me,p)){cle.add(p.join());his.push(p);}}
  const M=mine.map(a=>his.map(b=>valeur(st,assaut(st,me?[b,a]:[a,b]),me)));
  let p=resoudre(M,niv===0?150:900);
  if(niv===0)p=p.map(x=>.5*x+.5/mine.length);
  if(niv===2&&histo.length>=2){
    const D=st.pos[1]-st.pos[0];
    const q=his.map(ph=>{
      let w=1;
      for(const h of histo){
        const o=h.ph[1-me];if(o.length!==ph.length)continue;
        const pres=Math.abs(h.D-D)<=1?1:.3;
        for(let i=0;i<ph.length;i++){if(o[i]===ph[i])w+=pres;else if(o[i].split(':')[0]===ph[i].split(':')[0])w+=.4*pres;}
      }
      return w*w;
    });
    const tq=q.reduce((x,y)=>x+y,0);
    const ev=mine.map((_,i)=>his.reduce((s,_,j)=>s+M[i][j]*q[j]/tq,0));
    const br=ev.indexOf(Math.max(...ev));
    p=p.map((x,i)=>.6*x+(i===br?.4:0));
  }
  let u=Math.random();
  for(let i=0;i<p.length;i++){u-=p[i];if(u<=0)return mine[i];}
  return mine[mine.length-1];
}

/* ---------- enchaînements retenus ---------- */
const MES='ludo-estoc-mes';
const mes=()=>{try{return JSON.parse(localStorage.getItem(MES))||{};}catch(e){return {};}};
function retenir(arme,ph){
  const m=mes(),l=(m[arme]||[]).filter(p=>p.join()!==ph.join());
  l.unshift(ph);m[arme]=l.slice(0,10);
  try{localStorage.setItem(MES,JSON.stringify(m));}catch(e){}
}

/* ---------- état de la partie ---------- */
/* réglages du duel (écran « Préparer le duel »), gardés d'une visite à l'autre */
const RKEY='ludo-estoc-reglages';
const R=(()=>{let r={};try{r=JSON.parse(localStorage.getItem(RKEY))||{};}catch(e){}
  return {mode:['ia','duo'].includes(r.mode)?r.mode:'ia',niv:[0,1,2].includes(r.niv)?r.niv:1,arme:ARMES[r.arme]?r.arme:'fleuret',nT:[1,2,3].includes(r.nT)?r.nT:3,but:BUTS.includes(r.but)?r.but:5};})();
const garderR=()=>{try{localStorage.setItem(RKEY,JSON.stringify({...R,mode:R.mode==='net'?'ia':R.mode}));}catch(e){}};
let S,net=null,gen=0,anim=null,phase='cfg';
const salle=()=>S&&S.mode==='net'&&net&&net.salle;
const moi=()=>{const s=salle();return s?s.place:0;};
const reglages=()=>({but:R.but,arme:R.arme,nT:R.nT});
function fresh(o){
  S={mode:R.mode,niv:R.niv,st:neuf(o||reglages()),ch:[null,null],h:[null,null],rv:[null,null],b:S?S.b:0,histo:[],log:[],B:null};
  anim=null;gen++;
}
const noms=()=>{
  const s=salle();
  if(s)return [0,1].map(p=>p===s.place?'Vous':s.nom(p));
  if(S.mode==='ia')return ['Vous','L’ordinateur'];
  return NOMS.slice();
};
function jouer(ph){
  const r=assaut(S.st,ph),arme=S.st.arme;
  S.histo.push({D:r.avant,ph:r.ph});
  if(S.histo.length>30)S.histo.shift();
  S.st=r.st;S.ch=[null,null];S.h=[null,null];S.rv=[null,null];S.B=null;
  const nm=noms();
  S.der=recit(r,nm,arme);
  S.log.unshift(`${r.st.k}. ${nm[0]} : ${phrase(arme,ph[0])} · ${nm[1]} : ${phrase(arme,ph[1])}. `+S.der);
  if(S.log.length>40)S.log.length=40;
  const g=++gen;
  const etape=f=>{
    if(g!==gen)return;
    if(f>=r.T.length){anim=null;render();return;}
    anim={r,f,touche:false};render();
    const fr=r.T[f];
    if(fr.hit>=0){
      setTimeout(()=>{if(g!==gen||!anim)return;anim.touche=true;render();},330);
      setTimeout(()=>etape(r.T.length),1900);
    }else setTimeout(()=>etape(f+1),r.T.length>1?950:760);
  };
  etape(0);
}

/* ---------- préparation de la phrase ---------- */
/* qui prépare sa phrase sur cet écran (ou null) */
function quiPrepare(){
  if(fini(S.st))return null;
  if(S.mode==='ia')return 0;
  if(S.mode==='duo')return S.ch[0]?S.ch[1]?null:1:0;
  const s=salle();
  return s&&s.pret&&!S.h[s.place]?s.place:null;
}
function bloc(side){
  if(!S.B||S.B.side!==side||S.B.k!==S.st.k){
    const ph=Array(S.st.nT).fill(null);
    if(S.st.des[side])ph[0]='garde';
    S.B={side,k:S.st.k,ph,cur:S.st.des[side]?Math.min(1,S.st.nT-1):0,kind:null};
  }
  return S.B;
}
function poser(B,t){
  B.ph[B.cur]=t;B.kind=null;
  for(let j=B.cur+1;j<B.ph.length;j++)if(B.ph[j]&&!possibles(S.st,B.side,B.ph,j).includes(B.ph[j].split(':')[0]))B.ph[j]=null;
  const vide=B.ph.findIndex((x,j)=>j>B.cur&&!x);
  if(vide>=0)B.cur=vide;else if(B.cur<B.ph.length-1)B.cur++;
}
function action(k){
  const side=quiPrepare();if(side==null||anim)return;
  const B=bloc(side);
  if(B.cur===0&&S.st.des[side])return;
  if(!possibles(S.st,side,B.ph,B.cur).includes(k))return;
  if(LIGNEE.has(k)){B.kind=B.kind===k?null:k;render();return;}
  poser(B,k);render();
}
function ligne(l){
  const side=quiPrepare();if(side==null||anim)return;
  const B=bloc(side);if(!B.kind)return;
  poser(B,B.kind+':'+l);render();
}
function valider(){
  const side=quiPrepare();if(side==null||anim)return;
  const B=bloc(side),ph=B.ph.map(x=>x||'garde');
  if(!valide(S.st,side,ph)){$('es-status').textContent='Cette phrase demande trop de souffle : changez une action.';return;}
  choisir(side,ph);
}
function choisir(side,ph){
  if(fini(S.st)||!valide(S.st,side,ph))return;
  if(S.mode==='ia'){
    if(side!==0||anim)return;
    jouer([ph,choixIA(S.st,1,S.niv,S.histo)]);return;
  }
  if(S.mode==='duo'){
    if(S.ch[side])return;
    S.ch[side]=ph;S.B=null;
    if(S.ch[0]&&S.ch[1])jouer(S.ch.slice());else render();
    return;
  }
  const s=salle();if(!s||!s.pret||side!==s.place||S.h[side])return;
  const sel=Math.random().toString(36).slice(2,12)+Math.random().toString(36).slice(2,8);
  secret.set(s.code,{b:S.b,k:S.st.k,ph,sel});
  const d={t:'pris',b:S.b,k:S.st.k,h:empreinte(JSON.stringify(ph),sel)};
  netCoup(d,s.place);s.envoyer(d);
}
const empreinte=(a,sel)=>{let h=0x811c9dc5;const t=a+':'+sel;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return h.toString(36);};
const secret={
  get(code){try{return JSON.parse(localStorage.getItem('ludo-es-'+code));}catch(e){return null;}},
  set(code,v){try{localStorage.setItem('ludo-es-'+code,JSON.stringify(v));}catch(e){}}
};

/* ---------- dessin ---------- */
const X=p=>40+p*60,SOL=256;
const GARDE={bf:[-30,0],bk:[-26,-32],hip:[-4,-64],fk:[22,-34],ff:[30,0],sh:[2,-114],hd:[8,-136],el:[24,-100],ha:[44,-104],tip:[98,-122],bel:[-20,-122],bha:[-12,-148]};
const FENTE={bf:[-64,0],bk:[-34,-26],hip:[-4,-50],fk:[46,-46],ff:[56,0],sh:[18,-98],hd:[30,-116],el:[46,-102],ha:[74,-104],tip:[134,-106],bel:[-22,-90],bha:[-50,-80]};
const MODS={
  garde:{},
  attaque:{sh:[8,-113],hd:[16,-134],el:[38,-108],ha:[66,-110],tip:[126,-114],bel:[-16,-122],bha:[-10,-146],hip:[-2,-64],bk:[-24,-32]},
  'attaque-b':{sh:[8,-113],hd:[16,-134],el:[38,-104],ha:[66,-98],tip:[124,-74],bel:[-16,-122],bha:[-10,-146],hip:[-2,-64]},
  'attaque-q':{sh:[8,-113],hd:[16,-134],el:[38,-112],ha:[66,-118],tip:[122,-140],bel:[-16,-122],bha:[-10,-146],hip:[-2,-64]},
  fente:FENTE,
  'fente-b':{...FENTE,ha:[74,-96],tip:[132,-66]},
  'fente-q':{...FENTE,ha:[74,-108],tip:[130,-128]},
  feinte:{sh:[4,-112],hd:[10,-134],el:[30,-102],ha:[54,-108],tip:[108,-120]},
  'feinte-b':{sh:[4,-112],hd:[10,-134],el:[30,-96],ha:[54,-96],tip:[106,-76]},
  'feinte-q':{sh:[4,-112],hd:[10,-134],el:[30,-108],ha:[54,-116],tip:[104,-142]},
  arret:{sh:[-6,-112],hd:[-2,-134],hip:[-8,-64],el:[22,-108],ha:[56,-112],tip:[116,-118],bel:[-26,-120],bha:[-20,-146]},
  'parade-sixte':{el:[26,-96],ha:[40,-112],tip:[82,-178]},
  'parade-quarte':{el:[16,-98],ha:[26,-114],tip:[58,-180]},
  'parade-octave':{el:[26,-92],ha:[42,-90],tip:[98,-40]},
  'parade-septime':{el:[16,-92],ha:[28,-92],tip:[80,-34]},
  'parade-tierce':{el:[28,-96],ha:[44,-108],tip:[66,-176]},
  'parade-quinte':{el:[24,-138],ha:[38,-170],tip:[-30,-182]},
  touche:{bf:[-34,0],bk:[-28,-32],hip:[-10,-64],fk:[18,-34],ff:[26,0],sh:[-14,-110],hd:[-14,-132],el:[6,-92],ha:[26,-84],tip:[88,-60],bel:[-32,-116],bha:[-30,-142]}
};
const POSE=k=>({...GARDE,...(MODS[k]||{})});
function cle(k,l){
  if(k==='parade')return 'parade-'+l;
  if(k==='attaque'||k==='fente'||k==='feinte')return k+(l==='octave'||l==='septime'?'-b':l==='quinte'?'-q':'');
  if(k==='arret')return 'arret';
  return 'garde';
}
const Ln=(p,q,w,c)=>`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const PL=(pts,w,c)=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function tireur(pose,c,arme){
  const P=POSE(pose),O='#20232b',B='#f6f5ef',G='#d9dce2',LAME='#bfc6cf';
  const tronc=arme==='epee'?B:LAME,bras=arme==='sabre'?LAME:B; // veste électrique (lamé) sur la surface valable
  let h='';
  h+=`<ellipse cx="${(P.bf[0]+P.ff[0])/2}" cy="2" rx="${(P.ff[0]-P.bf[0])/2+16}" ry="5" fill="#0006"/>`;
  h+=PL([P.sh,P.bel,P.bha],13,O)+PL([P.sh,P.bel,P.bha],9,G);
  h+=PL([P.hip,P.bk,P.bf],17,O)+PL([P.hip,P.bk,P.bf],13,B);
  h+=`<ellipse cx="${P.bf[0]-4}" cy="-3" rx="11" ry="5" fill="${O}"/>`;
  h+=Ln(P.hip,P.sh,30,O)+Ln(P.hip,P.sh,26,tronc);
  if(arme==='epee')h+=`<path d="M${P.hip[0]-9} ${P.hip[1]+2} L${P.sh[0]-8} ${P.sh[1]+10}" stroke="${c}" stroke-width="3" opacity=".75"/>`;
  else h+=Ln([P.hip[0],P.hip[1]-4],[P.hip[0]+(P.sh[0]-P.hip[0])*.15,P.hip[1]-4+(P.sh[1]-P.hip[1])*.15],26,B);
  h+=PL([P.hip,P.fk,P.ff],17,O)+PL([P.hip,P.fk,P.ff],13,B);
  h+=`<ellipse cx="${P.ff[0]+5}" cy="-3" rx="12" ry="5" fill="${O}"/>`;
  const [hx,hy]=P.hd;
  h+=`<ellipse cx="${hx}" cy="${hy}" rx="15" ry="17" fill="${O}"/><ellipse cx="${hx+3}" cy="${hy-1}" rx="11" ry="13" fill="${arme==='sabre'?'#8d96a3':'#4a4f5c'}"/>`;
  h+=`<path d="M${hx-3} ${hy-11}v22M${hx+3} ${hy-12}v24M${hx+9} ${hy-10}v20M${hx-6} ${hy-4}h18M${hx-6} ${hy+3}h18" stroke="#6b7180" stroke-width="1.3"/>`;
  h+=`<path d="M${hx-12} ${hy-8}q-6 6 0 16" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  // lame : fine au fleuret, plus raide à l'épée, plate au sabre
  const lw=arme==='fleuret'?[2.8,1.6]:arme==='epee'?[3.6,2.1]:[4.2,2.6];
  h+=Ln(P.ha,P.tip,lw[0],'#2a2d35')+Ln(P.ha,P.tip,lw[1],'#dfe5ec');
  h+=`<circle cx="${P.tip[0]}" cy="${P.tip[1]}" r="2.6" fill="${c}"/>`;
  h+=PL([P.sh,P.el,P.ha],14,O)+PL([P.sh,P.el,P.ha],10,bras);
  h+=`<circle cx="${P.ha[0]}" cy="${P.ha[1]}" r="7.5" fill="${c}" stroke="${O}" stroke-width="2"/>`;
  const ang=Math.atan2(P.tip[1]-P.ha[1],P.tip[0]-P.ha[0])*180/Math.PI;
  const coq=arme==='epee'?[5,13]:arme==='sabre'?[4,10]:[3.5,8];
  h+=`<g transform="rotate(${ang} ${P.ha[0]} ${P.ha[1]})"><ellipse cx="${P.ha[0]+6}" cy="${P.ha[1]}" rx="${coq[0]}" ry="${coq[1]}" fill="#c9ced6" stroke="${O}" stroke-width="1.5"/>`;
  if(arme==='sabre')h+=`<path d="M${P.ha[0]+6} ${P.ha[1]+9} q-14 12 -22 0" fill="none" stroke="#c9ced6" stroke-width="3"/>`;
  h+=`</g>`;
  return h;
}
function decor(){
  let h=`<defs><linearGradient id="es-fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232838"/><stop offset="1" stop-color="#3a3350"/></linearGradient>
    <radialGradient id="es-spot" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
  h+=`<rect width="800" height="290" rx="16" fill="url(#es-fond)"/><rect width="800" height="290" rx="16" fill="url(#es-spot)"/>`;
  h+=`<rect x="12" y="${SOL}" width="776" height="26" rx="4" fill="#7b8794"/><rect x="12" y="${SOL}" width="776" height="5" fill="#a7b2bd"/>`;
  h+=`<rect x="12" y="${SOL+5}" width="${X(1.5)-12}" height="21" fill="#c4565455"/><rect x="${X(10.5)}" y="${SOL+5}" width="${788-X(10.5)}" height="21" fill="#c4565455"/>`;
  for(let p=0;p<=FIN;p++)h+=`<line x1="${X(p)}" y1="${SOL+8}" x2="${X(p)}" y2="${SOL+22}" stroke="${p===6?'#fff':'#ffffff66'}" stroke-width="${p===6?3:1.5}"/>`;
  for(const p of DEP)h+=`<line x1="${X(p)}" y1="${SOL+5}" x2="${X(p)}" y2="${SOL+26}" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 3"/>`;
  h+=`<rect x="310" y="10" width="180" height="48" rx="12" fill="#14161c" stroke="#3d4252" stroke-width="2"/>`;
  h+=`<circle id="es-lamp0" cx="336" cy="34" r="13"/><circle id="es-lamp1" cx="464" cy="34" r="13"/>`;
  h+=`<text id="es-tab" x="400" y="45" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="30" fill="#ffd166">0 – 0</text>`;
  h+=`<text x="400" y="80" id="es-dist" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="14" fill="#c8cbe0"></text>`;
  h+=`<text x="28" y="40" id="es-temps" font-family="Baloo 2,sans-serif" font-weight="800" font-size="20" fill="#ffd166"></text>`;
  h+=`<text x="772" y="40" id="es-prio" text-anchor="end" font-family="Baloo 2,sans-serif" font-weight="800" font-size="18" fill="#c8cbe0"></text>`;
  for(const s of[0,1])h+=`<g class="es-f" id="es-f${s}"><g id="es-p${s}"></g><text class="es-lab" id="es-l${s}" x="0" y="${s?-170:-150}"></text></g>`;
  svg.innerHTML=h;
}
decor();
function etiquette(fr,s,arme){
  if(fr.force[s])return 'Remise en garde';
  const k=fr.k[s],t=k+(fr.l[s]?':'+fr.l[s]:'');
  if(k==='attaque'&&fr.rip[s])return 'Riposte en '+fr.l[s];
  return libelle(arme,t);
}
/* ordre des actions à l'écran (et des touches 1 à 8) : se déplacer, se défendre, attaquer */
const ORDRE=['garde','marcher','rompre','parade','attaque','fente','feinte','arret'];
const FAM={garde:'dep',marcher:'dep',rompre:'dep',parade:'def',attaque:'off',fente:'off',feinte:'off',arret:'off'};
/* petite silhouette : la zone visée par une ligne */
function zone(l){
  const z={sixte:[11,9,7,8],quarte:[4,9,7,8],octave:[11,17,7,8],septime:[4,17,7,8],tierce:[11,9,7,16]}[l];
  return `<svg viewBox="0 0 22 26" aria-hidden="true"><circle cx="11" cy="4.5" r="3.6" fill="${l==='quinte'?'var(--es-c,#2b2f3a)':'none'}" stroke="currentColor" stroke-width="1.4"/>`+
    `<rect x="4" y="9" width="14" height="16" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.4"/>`+
    (z?`<rect x="${z[0]}" y="${z[1]}" width="${z[2]}" height="${z[3]}" rx="1.5" fill="var(--es-c,#2b2f3a)"/>`:'')+`</svg>`;
}
const souffle=(n,cls)=>`<span class="es-souf${cls?' '+cls:''}" title="Souffle : ${Math.max(0,n)} sur ${MAXS}">${Array.from({length:MAXS},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;
function render(){
  const st=S.st,nm=noms(),A=ARMES[st.arme],fr=anim&&anim.r.T[anim.f],r=anim&&anim.r;
  const pos=fr?fr.vis:st.pos;
  for(const s of[0,1]){
    let pose=fr?cle(fr.k[s],fr.l[s]):st.des[s]?'fente':'garde';
    if(fr&&fr.force[s])pose='garde';
    if(fr&&anim.touche&&(fr.hit===1-s)&&!fr.land[s])pose='touche';
    const f=$('es-f'+s);
    f.style.transform=`translate(${X(pos[s])}px,${SOL}px)`;
    const k=pose+COUL[s]+st.arme;
    if(f.dataset.k!==k){f.dataset.k=k;$('es-p'+s).innerHTML=`<g transform="scale(${s?-.86:.86},.86)">${tireur(pose,COUL[s],st.arme)}</g>`;}
    $('es-l'+s).textContent=fr?etiquette(fr,s,st.arme):'';
    $('es-l'+s).setAttribute('fill',COUL[s]);
    const lit=(fr&&anim.touche&&(fr.hit===s||fr.hit>=2))||(!fr&&fini(st)&&st.score[s]>=st.but);
    $('es-lamp'+s).setAttribute('fill',lit?COUL[s]:'#2c303b');
    $('es-lamp'+s).setAttribute('filter',lit?'drop-shadow(0 0 10px '+COUL[s]+')':'');
  }
  $('es-tab').textContent=`${st.score[0]} – ${st.score[1]}`;
  const D=st.pos[1]-st.pos[0];
  $('es-temps').textContent=fr&&st.nT>1?`Temps ${anim.f+1}/${st.nT}`:'';
  $('es-prio').textContent=fr&&A.conv&&fr.prio>=0&&fr.hit<0?`Priorité : ${NOMS[fr.prio]}`:'';
  $('es-prio').setAttribute('fill',fr&&fr.prio>=0?COUL[fr.prio]:'#c8cbe0');
  $('es-dist').textContent=fr||phase!=='duel'?'':`distance : ${D} case${D>1?'s':''}${allez(st)&&!fini(st)?' · « Allez ! » : on ne rompt plus':''}`;
  // sous la piste : les tireurs et leur souffle, puis le type de duel
  const netm=S.mode==='net',s=salle();
  const pret=sd=>phase==='duel'&&!anim&&(S.mode==='duo'?!!S.ch[sd]:netm?!!S.h[sd]:false);
  $('es-bande').innerHTML=[0,1].map(sd=>`<div class="es-j ${sd?'d':'g'}"><span class="pz-dot" style="background:${COUL[sd]}"></span><b>${nm[sd]}</b>${pret(sd)?'<span class="es-ok">prêt</span>':''}${st.des[sd]&&!fr?'<em>déséquilibré</em>':''}${souffle(st.souf[sd])}</div>`).join('')+
    `<div class="es-type"><b>${A.nom}</b> · phrases ${st.nT===1?'d’1 temps':`de ${st.nT} temps`} · en ${st.but} touches</div>`;
  $('es-log').innerHTML=S.log.slice(0,8).map(t=>`<li>${t}</li>`).join('');
  $('es-legende').textContent=`${A.regle} Une parade arrête l’attaque ou la fente de sa ligne, et sa riposte part d’elle-même si la phrase s’arrête là. Une feinte qui attire la parade la met en retard au temps suivant. ${A.arretNom} : touche l’adversaire qui marche ou attaque à 2 cases. Au clavier : 1 à 8 pour l’action, puis 1 à ${A.lignes.length} pour la ligne, Entrée pour valider.`;
  $('es-cfg').hidden=phase!=='cfg';
  root.firstElementChild.classList.toggle('cfg',phase==='cfg');
  $('es-jeu').hidden=phase!=='duel';
  root.style.setProperty('--es-c',COUL[moi()]);
  if(phase==='cfg'){renderCfg();return;}
  // préparation de la phrase
  const qui=quiPrepare(),libre=qui!=null&&!anim;
  const fin=fini(st)&&!anim;
  root.style.setProperty('--es-c',COUL[qui!=null?qui:moi()]);
  const pad=$('es-pad'),lig=$('es-lig'),slots=$('es-slots');
  slots.style.setProperty('--es-nt',st.nT);
  let B=null,ok=[];
  const pris=netm&&s?secret.get(s.code):null;
  const monPris=netm&&s&&S.h[s.place]&&pris&&pris.b===S.b&&pris.k===st.k?pris.ph:null;
  if(libre){B=bloc(qui);ok=possibles(st,qui,B.ph,B.cur);}
  const montre=B?B.ph:monPris||(S.mode==='ia'&&r?r.ph[0]:null)||Array(st.nT).fill(null);
  for(const id of['es-qui','es-slots','es-go'])$(id).hidden=fin;
  $('es-fin').hidden=!fin;
  slots.innerHTML=montre.map((t,i)=>{
    const verrou=i===0&&B&&st.des[qui];
    const joue=r&&anim.f===i;
    const k=t&&t.split(':')[0];
    const c=k&&!verrou?`<span class="es-c${COUT[k]>0?' m':''}" aria-hidden="true">${COUT[k]>0?'−'+COUT[k]:'+1'}</span>`:'';
    return `<li><button class="es-slot${t?' plein':''}${(B&&B.cur===i)||joue?' cur':''}" data-i="${i}"${!libre||verrou?' disabled':''}><i>${st.nT>1?'Temps '+(i+1):'Action'}</i><b>${verrou?'Remise en garde':t?libelle(st.arme,t):'…'}</b></button></li>`.replace('<i>',c+'<i>');
  }).join('');
  const choixLigne=!!(B&&B.kind);
  pad.hidden=choixLigne||fin;lig.hidden=!choixLigne||fin;
  if(!choixLigne)pad.innerHTML=ORDRE.map((k,i)=>{
    const nom=k==='arret'?A.arretNom:NOMK[k];
    return `<button data-k="${k}" class="${FAM[k]}"${libre&&ok.includes(k)?'':' disabled'}><kbd>${i+1}</kbd><span class="es-c${COUT[k]>0?' m':''}" title="souffle">${COUT[k]>0?'−'+COUT[k]:'+1'}</span><b>${nom}</b><small>${AIDE[k]}</small></button>`;
  }).join('');
  else{
    lig.style.setProperty('--es-nl',A.lignes.length);
    lig.innerHTML=`<p><span>${NOMK[B.kind]} : dans quelle ligne ? <small>${B.kind==='parade'?'elle arrête l’attaque de sa ligne':'visez là où l’autre ne pare pas'}</small></span><button class="es-back" data-l="">‹ Retour</button></p>`+
      A.lignes.map((l,i)=>`<button data-l="${l}"><kbd>${i+1}</kbd>${zone(l)}<b>${maj(l)}</b><small>${B.kind==='parade'?LIGNE_AIDE[l]:A.cible[l].replace(/^à (la |l’|le )?|^au /,'')}</small></button>`).join('');
  }
  // enchaînements
  const sel=$('es-ench');
  if(libre){
    const tient=ph=>{if(ph.length>st.nT)return null;const p=ph.concat(Array(st.nT-ph.length).fill('garde'));if(st.des[qui]){if(p[0]!=='garde')p.unshift('garde');p.length=st.nT;}return valide(st,qui,p)?p:null;};
    const opt=(n,ph,j)=>{const p=tient(ph);return p||ph.length<=st.nT?`<option value="${j}"${p?'':' disabled'}>${n}</option>`:'';};
    const m=(mes()[st.arme]||[]).filter(p=>p.length===st.nT);
    sel.innerHTML=`<option value="">Enchaînements…</option><optgroup label="Tout prêts">${PRETS[st.arme].map(([n,ph],j)=>opt(n,ph,'p'+j)).join('')}</optgroup>`+
      (m.length?`<optgroup label="Mes enchaînements">${m.map((ph,j)=>opt(phrase(st.arme,ph),ph,'m'+j)).join('')}</optgroup>`:'');
  }else sel.innerHTML='<option value="">Enchaînements…</option>';
  sel.disabled=!libre;
  $('es-ok').disabled=$('es-eff').disabled=!libre;
  $('es-ret').disabled=!libre||!B.ph.some(x=>x&&x!=='garde');
  $('es-qui').innerHTML=anim?'Les phrases se jouent…':qui!=null?`<span class="pz-dot" style="background:${COUL[qui]}"></span>${S.mode==='duo'?`${NOMS[qui]} prépare sa phrase en secret`:'Votre phrase d’armes'} <small>souffle après la phrase ${souffle(soufAvant(st,qui,B.ph,st.nT))}</small>`:monPris?'Votre phrase est scellée':S.mode==='duo'?'Les deux phrases sont prêtes':'';
  // message
  let msg;
  const w=st.score[0]>=st.but?0:st.score[1]>=st.but?1:-1;
  if(w>=0&&!anim)msg=nm[w]==='Vous'?`Vous gagnez le duel ${st.score[w]} à ${st.score[1-w]} !`:`${nm[w]} gagne le duel ${st.score[w]} à ${st.score[1-w]}.`;
  else if(anim)msg=recitTemps(r,anim.f,nm,st.arme);
  else if(netm&&!s)msg='La partie à distance est fermée : changez d’adversaire ou recréez une partie.';
  else if(netm&&!s.pret)msg='En attente de votre adversaire…';
  else if(netm){
    const o=1-s.place;
    msg=S.h[s.place]?`Votre phrase est scellée. En attente de ${nm[o]}…`:S.h[o]?`${nm[o]} a préparé sa phrase. À vous !`:'En garde ! Préparez votre phrase d’armes.';
  }
  else if(S.mode==='duo')msg=qui===0?'Rouge prépare sa phrase (Vert, ne regardez pas).':'Vert prépare sa phrase (Rouge, ne regardez pas).';
  else msg=st.k===0?'En garde ! Préparez votre phrase d’armes : l’ordinateur prépare la sienne en même temps.':S.der||'Préparez votre prochaine phrase.';
  $('es-status').textContent=msg;
  if(fin)$('es-fin-t').textContent=`Score final : ${st.score[0]} – ${st.score[1]}`;
}
function renderCfg(){
  for(const g of root.querySelectorAll('[data-o]'))for(const b of g.children)b.setAttribute('aria-pressed',String(b.dataset.v)===String(R[g.dataset.o]));
  $('es-o-niv').hidden=R.mode!=='ia';
  const s=salle();
  $('es-start').hidden=R.mode==='net'&&!(s&&s.pret);
  $('es-start').textContent=R.mode==='net'?'Commencer le duel à distance':'Commencer le duel';
  $('es-status').textContent=R.mode==='net'?(!s?'Choisissez l’arme, la longueur des phrases et les touches, puis créez une partie (ou rejoignez-en une avec son code).':!s.pret?'En attente de votre adversaire…':'Votre adversaire est là : commencez le duel quand vous voulez.')
    :'Choisissez votre adversaire, l’arme, la longueur des phrases d’armes et le nombre de touches.';
}

/* ---------- commandes ---------- */
$('es-pad').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(b&&!b.disabled)action(b.dataset.k);});
$('es-lig').addEventListener('click',e=>{
  const b=e.target.closest('button[data-l]');if(!b||b.disabled)return;
  if(b.dataset.l)ligne(b.dataset.l);else{const side=quiPrepare();if(side==null)return;bloc(side).kind=null;render();}
});
$('es-slots').addEventListener('click',e=>{
  const b=e.target.closest('button[data-i]');if(!b||b.disabled)return;
  const side=quiPrepare();if(side==null||anim)return;
  const B=bloc(side);B.cur=+b.dataset.i;B.kind=null;render();
});
$('es-ok').addEventListener('click',valider);
$('es-eff').addEventListener('click',()=>{const side=quiPrepare();if(side==null)return;S.B=null;render();});
$('es-ret').addEventListener('click',()=>{
  const side=quiPrepare();if(side==null)return;
  const B=bloc(side),ph=B.ph.map(x=>x||'garde');
  if(!ph.some(x=>x!=='garde'))return;
  retenir(S.st.arme,ph);render();
  $('es-status').textContent=`Enchaînement retenu : ${phrase(S.st.arme,ph)}.`;
});
$('es-ench').addEventListener('change',e=>{
  const v=e.target.value;e.target.value='';
  const side=quiPrepare();if(side==null||!v)return;
  const st=S.st,src=v[0]==='p'?PRETS[st.arme][+v.slice(1)][1]:(mes()[st.arme]||[]).filter(p=>p.length===st.nT)[+v.slice(1)];
  if(!src)return;
  const p=src.concat(Array(Math.max(0,st.nT-src.length)).fill('garde'));
  if(st.des[side]&&p[0]!=='garde')p.unshift('garde');
  p.length=st.nT;
  if(!valide(st,side,p))return;
  const B=bloc(side);B.ph=p;B.kind=null;B.cur=st.nT-1;render();
});
document.addEventListener('keydown',e=>{
  if(phase!=='duel'||location.hash.split('/')[0]!=='#escrime'||e.ctrlKey||e.metaKey||e.altKey||(e.target.closest&&e.target.closest('input,select,textarea')))return;
  const side=quiPrepare();if(side==null||anim)return;
  const B=bloc(side),dg=/^(?:Digit|Numpad)([1-8])$/.exec(e.code);
  if(dg){
    e.preventDefault();
    const i=+dg[1]-1,L=ARMES[S.st.arme].lignes;
    if(B.kind){if(i<L.length)ligne(L[i]);}else action(ORDRE[i]);
  }else if(e.key==='Enter'){e.preventDefault();valider();}
  else if(e.key==='Escape'){B.kind=null;render();}
  else if(e.key==='Backspace'){
    e.preventDefault();
    let i=B.ph.length-1;while(i>=0&&!B.ph[i])i--;
    if(i>=0&&!(i===0&&S.st.des[side])){B.ph[i]=null;B.cur=i;B.kind=null;render();}
  }
});
/* lancer un duel avec les réglages choisis (à distance : proposé aux deux appareils) */
function lancer(){
  if(R.mode==='net'){
    const s=salle();
    if(s&&s.pret){const o=reglages(),d={t:'new',b:S.b+1,but:o.but,arme:o.arme,nt:o.nT};netCoup(d,s.place);s.envoyer(d);}
    else render();
    return;
  }
  fresh();phase='duel';render();
}
/* écran des réglages */
root.querySelector('.es-cfg').addEventListener('click',e=>{
  const b=e.target.closest('[data-o]>button');if(!b)return;
  const o=b.parentElement.dataset.o,v=b.dataset.v;
  if(o==='mode'){if($('es-mode').value!==v){$('es-mode').value=v;$('es-mode').dispatchEvent(new Event('change'));}return;}
  R[o]=o==='arme'?v:+v;garderR();
  if(!salle()){fresh();}
  render();
});
$('es-mode').addEventListener('change',()=>{R.mode=$('es-mode').value;garderR();phase='cfg';fresh();render();});
$('es-start').addEventListener('click',lancer);
$('es-again').addEventListener('click',()=>{if(R.mode!=='net'){R.arme=S.st.arme;R.nT=S.st.nT;R.but=S.st.but;}lancer();});
$('es-new').addEventListener('click',()=>{phase='cfg';render();});
$('es-quit').addEventListener('click',()=>{gen++;anim=null;phase='cfg';if(!salle())fresh();render();});

/* ---------- à distance ---------- */
const optsSures=o=>({but:o&&BUTS.includes(o.but)?o.but:5,arme:o&&ARMES[o.arme]?o.arme:'fleuret',nT:o&&[1,2,3].includes(o.nT)?o.nT:3});
function appliquer(o){R.but=o.but;R.arme=o.arme;R.nT=o.nT;}
function netCoup(d,place){
  if(!d||(place!==0&&place!==1))return;
  if(d.t==='new'){
    if(!(d.b>S.b))return;
    const b=d.b,o=optsSures({but:d.but,arme:d.arme,nT:d.nt});appliquer(o);fresh(o);S.b=b;phase='duel';render();return;
  }
  if(d.b!==S.b||d.k!==S.st.k||fini(S.st))return;
  if(d.t==='pris'&&typeof d.h==='string'&&!S.h[place]){
    S.h[place]=d.h;
    const s=salle();
    if(s&&S.h[0]&&S.h[1]){ // les deux sont scellées : chacun dévoile la sienne (après le rattrapage du journal)
      const b=S.b,k=S.st.k;
      setTimeout(()=>{
        const s2=salle();
        if(!s2||S.b!==b||S.st.k!==k||S.rv[s2.place])return;
        const m=secret.get(s2.code);
        if(!m||m.b!==b||m.k!==k||!m.ph)return;
        const dv={t:'vu',b,k,ph:m.ph,sel:m.sel};netCoup(dv,s2.place);s2.envoyer(dv);
      },0);
    }
    render();return;
  }
  if(d.t==='vu'&&S.h[place]&&!S.rv[place]&&valide(S.st,place,d.ph)&&empreinte(JSON.stringify(d.ph),String(d.sel))===S.h[place]){
    S.rv[place]=d.ph.slice();
    if(S.rv[0]&&S.rv[1])jouer(S.rv.slice());
  }
}
const debutNet=(o,ph)=>{const x=optsSures(o||reglages());appliquer(x);fresh(x);S.b=0;phase=ph;render();};
$('es-mode').value=R.mode;
net=Reseau.brancher($('es-mode'),$('es-net'),{vue:'escrime',places:2,
  opts:()=>reglages(),
  entree:()=>debutNet(null,'cfg'),
  debut:s=>debutNet(s.opts,'duel'),
  coup:(d,place)=>netCoup(d,place),
  fin:()=>debutNet(null,'cfg')
});

fresh();render();
}
