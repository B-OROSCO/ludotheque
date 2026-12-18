{
/* Estoc : duel d'escrime original de la Ludothèque, à deux.
   Chaque tireur prépare en secret une phrase d'armes de 1 à 3 temps (marche, rompue, parade dans une ligne,
   attaque, fente, feinte, coup d'arrêt…), puis les deux phrases se dévoilent et se jouent temps par temps.
   Trois armes : fleuret, épée, sabre, avec leurs lignes, leurs surfaces valables et la priorité (convention) ou non.
   Piste de 13 cases (0 à 12) ; Rouge à gauche (côté 0) regarde vers la droite, Vert à droite (côté 1).
   À distance : chaque phrase est d'abord envoyée scellée (empreinte), puis dévoilée quand les deux sont prêtes.
   Règles, ordinateur et dessin des tireurs : estoc-regles.js (partagés avec l'écran télé et les manettes). */
const {ARMES,LIGNE_AIDE,KINDS,LIGNEE,NOMK,AIDE,COUT,PORTEE,MAXS,DEP,FIN,COUL,NOMS,de_,maj,libelle,PRETS,BUTS,neuf,allez,soufAvant,possibles,valide,assaut,fini,recitTemps,recit,phrase,choixIA,mes,retenir,empreinte,X,SOL,cle,tireur,decor,etiquette,ORDRE,FAM,zone,souffle,peindre}=window.EstocRegles;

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
const secret={
  get(code){try{return JSON.parse(localStorage.getItem('ludo-es-'+code));}catch(e){return null;}},
  set(code,v){try{localStorage.setItem('ludo-es-'+code,JSON.stringify(v));}catch(e){}}
};

svg.innerHTML=decor();
function render(){
  const st=S.st,nm=noms(),A=ARMES[st.arme],fr=anim&&anim.r.T[anim.f],r=anim&&anim.r;
  peindre(svg,st,anim,phase==='duel');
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
  if(w>=0&&!anim&&!st.compte&&window.Profil){st.compte=true;Profil.duel('escrime',nm,w,{score:st.score[nm.indexOf('Vous')]-st.score[1-nm.indexOf('Vous')],u:'touches d’écart'});}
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
