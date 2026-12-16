{
/* Estoc : duel d'escrime original de la Ludothèque, à deux.
   Les deux tireurs choisissent leur action en secret, puis les actions se révèlent ensemble.
   Piste de 13 cases (0 à 12) ; Rouge à gauche (côté 0) regarde vers la droite, Vert à droite (côté 1).
   À distance : chaque choix est d'abord envoyé scellé (empreinte), puis dévoilé quand les deux sont pris. */
const ACTS=['marcher','rompre','parade','attaque','fente','feinte'];
const NOM={marcher:'Marcher',rompre:'Rompre',parade:'Parade',attaque:'Attaque',fente:'Fente',feinte:'Feinte'};
const AIDE={marcher:'avance, +1 souffle',rompre:'recule, +1 souffle',parade:'pare et riposte',attaque:'touche à 2 cases',fente:'touche à 4 cases',feinte:'trompe la parade'};
const COUT={marcher:-1,rompre:-1,parade:1,attaque:1,fente:2,feinte:1};
const PORTEE={attaque:2,feinte:2,fente:4};
const MAXS=5,DEP=[3,9],FIN=12,CALME=4; // CALME : assauts sans touche avant « Allez ! » (plus de rompue)
const TOUCHES=[['KeyQ','KeyW','KeyE','KeyA','KeyS','KeyD'],['KeyU','KeyI','KeyO','KeyJ','KeyK','KeyL']];
const LETTRES=[['A','Z','E','Q','S','D'],['U','I','O','J','K','L']];
const COUL=['#e63946','#2bb673'],NOMS=['Rouge','Vert'];

const css=document.createElement('style');
css.textContent=`
.es-wrap{display:flex;flex-direction:column;gap:12px}
.es-board{width:100%;max-width:min(1000px,calc(64svh*${800/320}));margin:0 auto}
.view.jeu .es-board{max-width:1000px}
.es-board svg{display:block;width:100%;height:auto;user-select:none;-webkit-user-select:none}
.es-f{transition:transform .38s cubic-bezier(.3,.7,.3,1)}
.es-lab{font:800 22px "Baloo 2",sans-serif;text-anchor:middle;paint-order:stroke;stroke:#14161c;stroke-width:5px;fill:#fff}
.es-side{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:10px 24px;max-width:1000px;width:100%;margin:0 auto}
.es-side>.q-status{grid-column:1/3;margin:0}
.es-col{display:flex;flex-direction:column;gap:8px;min-width:0}
.es-pl{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:7px 12px}
.es-pl .pz-dot{width:20px;height:20px}
.es-pl b{display:block}.es-pl small{font-weight:600;color:var(--mut)}
.es-pl .es-sc{font:800 30px/1 "Baloo 2",sans-serif}
.es-souf{display:inline-flex;gap:3px;vertical-align:middle;margin-left:4px}
.es-souf i{width:9px;height:9px;border-radius:50%;background:var(--line)}
.es-souf i.on{background:#4aa3df}
.es-ok{display:inline-block;margin-left:6px;font-size:12px;font-weight:800;color:#fff;background:#2b2f3a;border-radius:8px;padding:1px 7px}
.es-pad{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.es-pad button{position:relative;font:inherit;border:2px solid var(--line);background:var(--bg);color:var(--ink);border-radius:12px;padding:8px 6px 7px;cursor:pointer;text-align:center;min-height:58px;touch-action:manipulation}
.es-pad button b{display:block;font:800 17px/1.1 "Baloo 2",sans-serif}
.es-pad button small{display:block;font-size:11.5px;color:var(--mut);line-height:1.2;margin-top:2px}
.es-pad button kbd{position:absolute;top:4px;right:6px;font:700 10px sans-serif;color:var(--mut);opacity:.75}
.es-pad button:hover:not(:disabled){border-color:var(--ink)}
.es-pad button:disabled{opacity:.35;cursor:default}
.es-pad button.pris{border-color:var(--es-c,#2b2f3a);box-shadow:inset 0 0 0 2px var(--es-c,#2b2f3a)}
.es-pad.att button:not(.pris){opacity:.45}
.es-qui{font-weight:800;margin:0 0 2px;display:flex;align-items:center;gap:8px}
.es-log{margin:0;padding:0;list-style:none;font-size:13.5px;color:var(--mut)}
.es-log li{padding:2px 0;border-top:1px dashed var(--line)}
.es-log li:first-child{border-top:0;color:var(--ink);font-weight:700}
.es-side .ctl{margin-top:2px}
#es-app .es-side>.q-status{grid-column:1/-1;grid-row:auto}
@media(max-width:720px){
 .es-side{grid-template-columns:minmax(0,1fr)}
 .es-pad button{min-height:50px;padding:6px 4px}.es-pad button small{font-size:10.5px}
 .view.jeu #es-app .q-status{font-size:16px}
 .view.jeu .es-log li+li{display:none}
 .view.jeu .es-col:last-child{order:-1}
 .view.jeu #es-app .es-side>.q-status{order:-2}
}
.view.jeu #es-app~.note{display:none}
`;
document.head.append(css);

const root=document.getElementById('es-app');
root.innerHTML=`<div class="es-wrap">
  <div class="es-board"><svg id="es-svg" viewBox="0 0 800 320" role="img" aria-label="Piste d’escrime d’Estoc"></svg></div>
  <div class="es-side">
    <div class="q-status" id="es-status" aria-live="polite"></div>
    <div class="es-col">
      <div id="es-score"></div>
      <ol class="es-log" id="es-log"></ol>
    </div>
    <div class="es-col">
      <div class="es-qui" id="es-qui"></div>
      <div class="es-pad" id="es-pad"></div>
      <div class="ctl">
        <button class="btn" id="es-new">Nouveau duel</button>
        <select id="es-mode" aria-label="Adversaire"><option value="ia">Contre l'ordinateur</option><option value="duo">À deux sur cet écran</option><option value="net">À distance, chacun son appareil</option></select>
        <select id="es-niv" aria-label="Niveau de l'ordinateur"><option value="0">Ordinateur débutant</option><option value="1" selected>Ordinateur fine lame</option><option value="2">Ordinateur maître d’armes</option></select>
        <select id="es-but" aria-label="Touches pour gagner"><option value="3">En 3 touches</option><option value="5" selected>En 5 touches</option><option value="10">En 10 touches</option></select>
      </div>
      <p class="q-legend">Parade bat Attaque et Fente, Feinte bat Parade, Attaque et Fente battent Feinte. Attaque et feinte portent à 2 cases, la fente à 4, mais une fente qui tombe court laisse le tireur déséquilibré. Après quatre assauts sans touche, l’arbitre lance « Allez ! » : plus de rompue jusqu’à la touche suivante. Au clavier : A Z E / Q S D pour Rouge, U I O / J K L pour Vert.</p>
      <div id="es-net" hidden></div>
    </div>
  </div>
</div>`;
const $=id=>document.getElementById(id);
const svg=$('es-svg');

/* ---------- règles (fonctions pures, partagées par le jeu, l'ordinateur et le réseau) ---------- */
const neuf=but=>({pos:DEP.slice(),souf:[MAXS,MAXS],des:[false,false],score:[0,0],but,k:0,calme:0});
const dir=s=>s?-1:1;
const auMur=(st,s)=>st.pos[s]===(s?FIN:0);
function dispo(st,s){
  return ACTS.filter(a=>{
    if(st.des[s]&&(a==='attaque'||a==='fente'||a==='feinte'))return false;
    if(a==='rompre'&&(auMur(st,s)||st.calme>=CALME))return false;
    return COUT[a]<=st.souf[s];
  });
}
function assaut(st,a){
  const n={pos:st.pos.slice(),souf:st.souf.slice(),des:[false,false],score:st.score.slice(),but:st.but,k:st.k+1,calme:Math.min(CALME,(st.calme||0)+1)};
  for(const s of[0,1])n.souf[s]=Math.min(MAXS,st.souf[s]-COUT[a[s]]);
  const mv=s=>a[s]==='marcher'?dir(s):a[s]==='rompre'?-dir(s):0;
  const q=[st.pos[0]+mv(0),st.pos[1]+mv(1)];
  if(q[1]-q[0]<1){ // les tireurs ne se traversent pas
    const m0=a[0]==='marcher',m1=a[1]==='marcher';
    if(m0&&m1){q[0]=st.pos[0];q[1]=st.pos[1];}
    else if(m0)q[0]=q[1]-1;else if(m1)q[1]=q[0]+1;
  }
  q[0]=Math.max(0,q[0]);q[1]=Math.min(FIN,q[1]);
  const D=q[1]-q[0];
  const porte=s=>PORTEE[a[s]]!=null&&D<=PORTEE[a[s]];
  const at=s=>(a[s]==='attaque'||a[s]==='fente')&&porte(s);
  let hit=-1,how='';
  if(at(0)&&at(1)){hit=2;how='double';}
  else for(const s of[0,1]){
    const o=1-s;
    if(at(s)){if(a[o]==='parade'){hit=o;how='riposte';}else{hit=s;how=a[s];}break;}
  }
  if(hit<0)for(const s of[0,1])if(a[s]==='feinte'&&porte(s)&&a[1-s]==='parade'){hit=s;how='feinte';break;}
  const vis=q.slice();
  if(hit<0){
    n.pos=q.slice();
    for(const s of[0,1])if(a[s]==='fente'){ // fente trop courte : le tireur atterrit plus près, déséquilibré
      const gap=D,pas=Math.max(0,Math.min(2,gap-1-(a[1-s]==='fente'?1:0)));
      n.pos[s]+=dir(s)*pas;n.des[s]=true;
    }
    vis[0]=n.pos[0];vis[1]=n.pos[1];
  }else{
    for(const s of[0,1])if(a[s]==='fente'){const g=vis[1]-vis[0];vis[s]+=dir(s)*Math.max(0,g-2);} // la fente qui touche ou qu'on pare va jusqu'au bout
    if(hit<2)n.score[hit]++;
    n.pos=DEP.slice();n.des=[false,false];n.calme=0;
    for(const s of[0,1])n.souf[s]=Math.min(MAXS,n.souf[s]+2);
  }
  return {st:n,a:a.slice(),hit,how,D,vis,avant:st.pos[1]-st.pos[0]};
}
const fini=st=>st.score[0]>=st.but||st.score[1]>=st.but;
function recit(r,nm){
  const [a0,a1]=r.a,vous=s=>nm[s]==='Vous';
  const de=s=>nm[s]==='L’ordinateur'?'de l’ordinateur':'de '+nm[s];
  const sa=(s,nom)=>vous(s)?'votre '+nom:(nom==='attaque'?'l’attaque ':'la '+nom+' ')+de(s); // « votre fente », « la fente de Vert »
  const pour=s=>vous(s)?'pour vous':nm[s]==='L’ordinateur'?'pour l’ordinateur':'pour '+nm[s];
  const maj=t=>t[0].toUpperCase()+t.slice(1);
  if(r.hit===2)return 'Coup double : les deux lames touchent, personne ne marque.';
  if(r.hit>=0){
    const s=r.hit,o=1-s,coup=r.a[o]==='fente'?'la fente':'l’attaque';
    if(r.how==='riposte')return vous(s)?`Vous parez ${coup} et ripostez : touche pour vous !`:`${nm[s]} pare ${coup} et riposte : touche ${pour(s)} !`;
    if(r.how==='feinte')return `${maj(sa(s,'feinte'))} trompe la parade : touche ${pour(s)} !`;
    const sur=r.a[o]==='feinte'?(vous(o)?' sur votre feinte':' sur la feinte adverse'):r.a[o]==='marcher'?(vous(o)?' sur votre marche':' sur la marche adverse'):'';
    return `${maj(sa(s,r.how))}${sur} : touche ${pour(s)} !`;
  }
  const t=[];
  for(const s of[0,1]){
    const a=r.a[s];
    if(a==='fente')t.push(`${sa(s,'fente')} tombe court, ${vous(s)?'vous voilà déséquilibré':nm[s]==='L’ordinateur'?'l’ordinateur est déséquilibré':nm[s]+' est déséquilibré'}`);
    else if(a==='attaque')t.push(`${sa(s,'attaque')} ne porte pas`);
    else if(a==='feinte'&&r.a[1-s]!=='parade')t.push(`${sa(s,'feinte')} ne trompe personne`);
    else if(a==='parade'&&r.a[1-s]!=='feinte')t.push(vous(s)?'vous parez dans le vide':`${nm[s]==='L’ordinateur'?'l’ordinateur':nm[s]} pare dans le vide`);
  }
  if(!t.length){
    if(a0==='rompre'&&a1==='rompre')return 'Les deux tireurs rompent.';
    if(a0==='marcher'&&a1==='marcher')return 'Les deux tireurs marchent l’un vers l’autre.';
    return 'Les tireurs s’observent et règlent la distance.';
  }
  return maj(t.join(' ; '))+'.';
}

/* ---------- table de valeurs de l'ordinateur ----------
   VAL : valeur de chaque position pour Rouge, de −1 à +1, sur 64 niveaux (un caractère par position).
   Calculée par outils/estoc-valeurs.js : à relancer si les règles changent. */
const G=.96,POS=new Int16Array(169);
{let n=0;for(let p0=0;p0<12;p0++)for(let D=1;p0+D<=12;D++)POS[p0*13+D]=n++;}
const NB=2*78*36*4;
const idx=st=>(((((st.calme>=CALME-1?78:0)+POS[st.pos[0]*13+st.pos[1]-st.pos[0]])*6+st.souf[0])*6+st.souf[1])*2+(st.des[0]?1:0))*2+(st.des[1]?1:0);
/* jeu fictif : stratégies mélangées approchées d'un petit jeu à somme nulle (Rouge maximise) */
function resoudre(M,it){
  const n=M.length,m=M[0].length,cm=new Float64Array(n),cn=new Float64Array(m),um=new Float64Array(n),uh=new Float64Array(m);
  let ri=0,rj=0;
  for(let t=0;t<it;t++){
    cm[ri]++;cn[rj]++;
    for(let i=0;i<n;i++)um[i]+=M[i][rj];
    for(let j=0;j<m;j++)uh[j]+=M[ri][j];
    ri=0;for(let i=1;i<n;i++)if(um[i]>um[ri])ri=i;
    rj=0;for(let j=1;j<m;j++)if(uh[j]<uh[rj])rj=j;
  }
  let lo=Infinity,hi=-Infinity;
  for(let j=0;j<m;j++){let s=0;for(let i=0;i<n;i++)s+=cm[i]*M[i][j];lo=Math.min(lo,s/it);}
  for(let i=0;i<n;i++){let s=0;for(let j=0;j<m;j++)s+=cn[j]*M[i][j];hi=Math.max(hi,s/it);}
  return {v:(lo+hi)/2,p:Array.from(cm,x=>x/it),q:Array.from(cn,x=>x/it)};
}
/* ---------- fin de la table ---------- */
const VAL='ffffAZAZAZAZAZAZAaAaAaAa//mmgpVfZhWfZfUdZfTdZfUd//mmmpcggmYffmWfemWfdlUf//llmqfhgpWggoWffoWfgoVf//mmmrfihpWfgpWffpVffpWf//llmrfiiqXggpWggpWffpWfUUUUAUAUAUAUAUAUAUAUAUAUjjggUdUbUcUcUcTbUcTbTcTb//llgqWgbhVechWebhVebgUe//mmmqdhgmWfelWgelWfflVf//mmmrfhinXgfmWfflVfflVf//mmmqfhipXggmWffmVffmWfccccAVAVARARARARARARARARffffPdOdCYBYCWBXCWBWCWBW//mmgpXfXiPdTeDaSdDZScDZ//llprdhejYeYfXdVeTbVeTb//llqrgiilcfcgaeXeYdVeVd//mmrrhijldffgcecebdXeYdccccVVVVAUAUAUAUARARARARffffeeeeTcTcTcTcSYSYRWRWggggffffWeWeWdWdWcVdWaVaggggggggafbfZfafZdZdZdZdggggggggegcfcfbfbebebebehhggggggfgefefcfdececececcccVVVVARARARARARARARARffffddddNYNYLWLWKWKWKWKWffggeeffcfWdUdTaRcRZQbQZggggffffdfaecfZdXeYbVeVbggggggggffdfefbecfadafZdggggggggffffefceeebddfbdffffaaaaZZZZXXXXVVVVUUUUffffeeeeccccccccaaaaaaaaggggffffeeeeddddddddddddggggggggffffffffddddddddggggggggffffffffeeeeeeeeggggggggffffffffeeeeeeeeeeeeXXXXVVVVUUUUUUUUUUUUffffeeeeccccbbbbbbbbbbbbffffffffffffeeeeddddddddggggffffffffffffeeeeeeeeggggggggffffffffffffffffggggggggffffffffffffffffffffeeeeeeeeeeeececeaeaeggggffffeeeeeeeeeeeeeeeeggggggggffffeeeeeeeeeeeeggggggggffffffffffffffffggggggggffffffffffffffffggggggggffffffffffffffffffffffffeeeeeeeeeeeeeeeeffffffffffffffffffffefefggggffffffffffffffffffffggggggggffffffffffffffffggggggggffffffffffffffffggggggggffffffffffffffffffffffffeeeeeeeeeeeeeeeeggggffffffffffffffffffffggggggggffffffffffffffffggggggggffffffffffffffffggggggggffffffffffffffffggggggggffffffffffffffffffffffffffffffffffffefefffffffffffffffffffffffffggggggggffffffffffffffffggggggggffffffffffffffffggggggggffffffffffffffffggggggggggffggffggfffgffggggffffffffffffffffffffggggggggggggffffffffffffggggggggggggggggggggfgfgggggggggggggggggggggfgfgggggggggggggggggggggfgfgggggggggggggggggggggggfgffffAZAZAZAZAZAZAZAZAaAa//llgpVfZhVfZgUdZgUdZgUd//mmmqcggmXffmWfdmVfdlUf//mmmqfhgoYggpWffpWfepWf//mmmrfigpYfgoWffpVfgpWf//llmqfiiqXggqWffqVgfqVfccccUUUUAUAUAUAUAUAUAUAUoooobfcfUdUdUdUdVdUdUdUd//pporehfkYfckVfdkVfdlVf//ppqrghhmZgfmWgfmVffnVf//rrqrgiipaggnWfgnVffnVf//rrrqiihpZggpWffpVffoVfeeeePZPZAUAUATATATATATATggggceZeUcScQaQaQZPZQZPZ//nnfpefckYfYgWdWeVcWdVc//nnrrgiekdfdgcfafaeYfZe//nnrriiklffegdfdfdfbfbf//nnrriillgghhffefdfdfdfffffVVVVUUUUSVSVPUPUOTOTggggffffadadZeZeXcXcVaVaggggffggefdfcebecdbeadadggggggggfgegegcfdececebeggggggggggfgfgefffdfdfcfhhggggggggfgfgffffefefefeeeeaaaaQUQUPTPTPTPTPTPTffffeeeeWcWcVaVaUZUZUZUZggggffffefcfceZdbeXcbdXcggggffggffefffdfefbedfbeggggggggfffgffefffdfefdfgggggggggfggffffffdfffdfffffddddccccbbbbbbbbbbbbggggffffeeeeeeeeddddddddggggggggffffeeeeeeeeeeeeggggggggggggffffeeeeeeeeggggggggggggffffffffffffggggggggggggffffffffffffffffddddccccbbbbbbbbbbbbffffffffffffeeeeeeeeeeeeggggffffffffffffffffffffggggggggffffffffffffffffggggggggggggffffffffffffggggggggggggffffffffffffffffffffeeeeeeeededececeggggggggffffeeeeeeeeeeeeggggggggffffffffffffffffggggggggggggffffffffffffggggggggggggffffffffffffggggggggggggffffffffffffffffffffffffffffffffefefffffffffffffffffffffffffggggffffffffffffffffffffggggggggggggffffffffffffggggggggggggffffffffffffggggggggggggffffffffffffggggffffffffffffffffffffggggggggffffffffffffffffggggggggggggggggfgfgfgfgggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggffffffffffffffffggggggggggggggggggggfgfgggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggffffAZAZAZAZAZAZAZAZAaAa//llgpWfZhWfZgUdZgVeZfUe//mmmqcggmZffmWfelWfemWf//llmrfhgpYfgpWffpWffpWf//mmmrfiipZggpWggqVfgpWf//llmrgiiqZggpWgfqVggqVgffffUVUVAUAUAVAVAUAUAUAUppppfgfgUdUdUdUdVdUdUdUd//pppqghglZfclUfelUedlUe//ppqqghioagfnXfenUfgnUf//rrqrhiiqZggpXggoWfgoUg//rrrriihrZggpXggpVffpVgffffWZWZAVAVAUAUAUAUAUAUhhhhefdfZdTdTbSbTaRaTaRa//nnhqegekafcgZeZeYdZeXd//nnqrhigkdffgefdfdfcfdf//nnrriiklghfgegfgefefef//nnrriillghiiggfgffffffffffaaaaZZZZXXXXVVVVUUUUggggffffddddcdcdbdbdbbbbggggggggffefeedfeedededeggggggggfgfgffffefdfefdfggggggggggggggffffefefefhhggggggggggggffggfffgffffffbbbbVVVVUUUUUUUUUUUUggggffffcdcdccccbbbbbbbbggggffffffffffeeeeddeeddggggggggfffffgefffefffefggggggggfgggfgfgffffffffhhggggggggggggggffffffffffffeeeeeeeeeeeededededeggggffffffffeeeeeeeeeeeeggggggggggggffffeeeeeeeeggggggggggggffffffffffffggggggggggggffffffffffffhhggggggggggffffffffffffffffffffeeeeeeeeeeeeeeeeggggffffffffffffffffffffggggffffffffffffffffffffggggggggffffffffffffffffggggggggggggggggffffffffhhggggggggggggggffffffffggggffffffffffffffffefefggggggggffffffffffffffffggggggggggggffffffffffffgggggggggggggggggggggggggggggggggggggggggggggggghhggggggggggggggggggggggggggggggffffffffffffffffggggggggggggffffffffffffgggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggghhggggggggggggggggggggggggggffffffffffffffffffffgggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggghhggggggggggggggggggggggffffAZAZAZAZAZAZAaAaAaAa//llgqWfZiWfZfUdZgVfZfUd//mmmqcggmZffmWgdmWffmWf//mmmrfhgpaffoWfgpWffpWf//mmmrfigpZgfpWgfpWgfpWg//llmrfigpZggpWggpWgfqWgffffVVVVAVAVAVAVAUAUAUAUppppffffUeUdUeUeUdUdUdUd//qqqqghglZfdmWfcmUfdmWf//ppqqhhipagfnXgfoVfeoVf//rrprhhgpagfqXggpWfgpVf//rrrriiipaggqXgfqVfgqVfffffaaaaAXAXAXAXAXAXAXAXhhhhffefbeUeUdTcUdScTcSc//nnhqfgfkbfdgafafZeZeZe//nnqshjgkeffgefefefdfdf//nnrrhillghggfgfgffffff//nnrrhillghiifgggffffffffffddddccccbbbbbbbbbbbbggggffffeeeeeeeedededdddhhhhggggffffffefefefefdfhhhhggggggggfgffffffefefhhhhggggggggggffggfffgffhhhhggggggggggfffgfffgffffffddddccccbbbbbbbbbbbbggggffffffffeeeeeeeeeeeehhhhggggfgffffffffffffffhhhhggggfgfgfgfffgffffffhhhhggggggggfgfgfgfffgffhhhhggggggggggggggfffgffffffffffeeeeeeeeeeeeeeeeggggggggffffffffffffffffhhhhggggggggffffffffffffhhhhggggggggggggffffffffhhhhgggggggggggggggggggghhhhggggggggggggggggggggggggggggffffffffffffefefggggggggggggffffffffffffhhhhggggggggggggffffffffhhhhgggggggggggggggggggghhhhgggggggggggggggggggghhhhggggggggggggggggggggggggffffffffffffffffffffggggggggffffffffffffffffhhhhgggggggggggggggggggghhhhggggggggggggggggggggiihhggggggggggggggggggggjjhhggggggggggggggggggggggggggggggggffffffffffffggggggggggggggggggggfgfghhhhgggggggggggggggggggghhhhgggggggggggggggggggghhhhgggggggggggggggggggghhhhhhggggggggggggggggggffffAZAZAZAZAZAZAZAZAaAa//mmgqWgZiWfYgVeZgVeZfUe//mmmqcgglagfmWgemVffmWf//mmmrfhgpZfgpWfgpWfepVf//llmqfgipagfpWgfpWfgpWf//llmrgigqZgfpWgfqWfgpWfffffVVVVAVAVAUAUAVAVAVAVqqqqffffUeVeUdUdUeUeUdVd//qqqqghglZfdlVfdlVfdlUf//qqqqhhipZgfoXfgnVgfnVg//rrrqhhiqZgfpYfgpWffpVf//rrrsiiirZggpYffqWffqVfggggbbbbAXAXAYAYAYAYAYAYiiiifgfgcfVfUeUcUdTcUdTc//nnhqggfkagegafafZeafae//nnrrhjhkfgfhegegefdfdf//nnrrijllghggfgfgfffgff//nnrrijlmghiiggggfgfgffffffeeeeeeeeddddddddddddhhhhffffffffeeeeeeeeeeeehhhhgggggfgfffffffefffefiiiihhhhghgggffffgfgfgfgiiiihhhhggggggfgfgfffgffiiiihhhhggggggggggffggffggggfffffefeeeeeeeeeeeeeiiiigggggfgfffffffffffffjjjjggggggfgggffffffffffkkkkhhhhggggggfgggffffffkkkkhhhhggggggfgggfgggfgkkkkhhhhggggggggggfgggfgggggffffffffffffffffefefhhhhggggffffffffffffffffhhhhggggggggffffffffffffhhhhhhhhggggggggggggggggiihhhhhhggggggggggggggggiihhhhhhggggggggggggggggggggggggggggffffffffffffiiiiggggggggggggffffffffjjjjggggggggggggggggggggkkkkhhhhggggggggggggggggkkkkhhhhggggggggggggggggkkkkhhhhggggggggggggggggggggggggffffffffffffffffhhhhgggggggggggggggggggghhhhhhhhgggggggggggggggghhhhhhhhggggggggggggggggjjhhhhhhggggggggggggggggllhhhhhhggggggggggggggggggggAZAZAZAZAZAZAZAZAaAa//mmfqWgZiVfYgVeZgVeZfVe//mmmqdgfmZgfmWgemVfelWf//mmmrfigpZfgpWggpWfgpWf//mmmqfhhpagfqWggpVffpVf//llmrfhhpZggpWgfpVgfqVgffffVWVWAVAVAVAVAVAVAVAVppqqggffVeUeVeUdUeVdUdUd//qqqqhhglafemWfelVfelUf//qqqqhhhpagfoXffoVffoWf//qqqrhiiqaggqXggpWfgpUf//qqsqiihqaggqXggqWffqUfggggddddAXAXAYAYAYAYAYAYkkkkggfgegVfUeUdUdUdUdUd//nnjrggglbgegbgafaeafae//nnrshjilfgghfgfgffdgdf//nnrrijllghhhfgggfffgff//nnrsijlmhhiiggggggggggggggffffeeeeeeeeeeeeeeeeiiiiggggffffffffffffffffjjjjhhhhggggffffffffffffkkkkhhhhghggggfgfgfffgffkklliiiihhgghhggggggggfgkklliiiihhhhghggggggggfgggggggggffffffffffffefefkkkkgggggggggfgfffffffffqqqqiiiigggggggggfgfffffrrrrjjkkghghggggggggggggrrrrkkkkhihighggggggggggrrrrkkkkhihighggggggggggggggffffffffffffffffffffiiiiggggggggffffffffffffjjjjhhhhggggggggggggggggkkkkhhhhhhhhgggggggggggglllliiiihhhhhhhhgggggggglllliiiihhhhhhhhgggggggghhhhggggggggggggffffffffoooohhhhggggggggggggggggqqqqjjjjggggggggggggggggrrrrkkkkhhhhggggggggggggrrrrkkkkiiiihhhhggggggggrrrrkkkkiiiihhhhggggggggggggAZAZAZAZAZAZAZAZAaAa//mmgqVgZjVfYfUdZgVfZfVe//mmmqdghmZgfmWfemWffmWg//mmmqfhgpaggpWggqWfgpWf//llmrfhhpZgfpVgfpVffpVf//llmrghgpZggpVggpVffpVfggggWWWWAVAVAVAVAVAVAVAVqqqqgfggWeVeVeUeUeUeUdTd//qqqqhhgmagdlVfdlVfdlVf//qqrqiihqaggoYffoVgeoVg//qqqrhhiqaggrYggpWffpVf//qqqriiiqaghqYgfpWfgqWgggggeeeeAYAYAYAYAYAYAYAYmmmmghggegVfUeUcUeUdUeUd//ookrhhgkbgfhagafaeafae//oorsijilfgghfgfgefdfdf//oossijllhhhhggggfgfgfg//oortijlmhhiigghgggggggggggffffffffffffffffefefllllggggffffffffffffffffmmmmiiiiggggfgfffgfffgffoooojjiihihhggfgfgfgggfgqqqqkkiihihhhiggghggggggrrrrllkkiihhhigghhgggggghhhhgggggfgfffffffffffffmmmmhhhhgggggggggfgfffffvvrrppjjhjggghgggfggffggwwssqqlljmhigjggghggggggwwssrrmmkohjhkghgiggghggwwssrrmmloijilghhigggiggggggggggffffffffffffffffllllhhhhggggggggggggggggmmmmiiiihhhhggggggggggggoooojjjjiiiiggggggggggggqqqqlllliiiiiiiihhhhhhhhrrrrlllliiiiiiiihhhhhhhhggggAaAaAZAZAaAaAZAZAaAa//mmgqWgZjWfZgUeZgVfZfUd//mmmpdgfmZgfnWgdmWfemVf//mmnqfhgpZffpWgfpWffpWf//mmmqfghpaggqWgfpWfgpWf//llmrghhqaggpWggqWgfqVfggggWWWWAVAVAWAWAUAUAUAUqqqqggggVfVeUeUeVeUeUdUd//qqrriifmagelWfdmVfdmVf//qqqriijqbhgoWgfoWgfoVg//qqrriijqahgqYgfoWggoVg//qqrqiihqahgqYgfpWgfpVgggggeeeeAYAYAYAYAYAYAYAYppmmhiggggVfVeUdUdUdVeUd//qqmsiihlcgghbgbfaeafae//rrsukkjmghgifgghffdfdf//rrstlllnhiiiggghfgggfg//rrtullmohijigghhggggggggggffffffffffffffffefefqqqqgggggfgfffffffffffffrrrrlliihiggghfffgfgfgfgttrrmmiijlhhhifggiggghfgwwrroojjklhhikghgiggghggxxssqqllmliiijghiigghhggjjjjgggggggggfgfffffffffrrrriiiiggggggggffffffff//uuyynnjpgihkghghgggggg//uu00ppsriljmghhkghhjgh//uu11ppuujmoohkjlghhkgh//uu11ppvvkmpqhklmghikghggggAaAaAZAZAZAZAZAZAaAa//mmfpWgZjVfZgVeZgUdZgUd//mmmpdgfmZffmWgelVffmVf//mmnqfhgpZgfpWggpWggpVf//mmmqfhhpZgfpWgfpWgfpWg//llmqghgpZggpWggpWggpWgggggWWWWAVAVAWAWAUAUAUAUrrqqggfgVfVeVfVeWeVeUdUe//rrrrjigmagdlXfdmVfemVf//qqrrjiiqahfoYgeoWgfoVg//qqrriiiqaghqYggpWfgpWf//qqqriiiqaggpYggrWffrVfhhhhggggAYAYAYAYAYAYAYAYwwmmjmhhfhVgUfUeVdUdVdUd//rrrujjinbggibgagagafaf//ssvvllnpfiijfghhfgdgeg//ssvvmmpqhjllghhifghifg//ssvwmmqqijnmhhkkgghiggjjjjggggffffffffffffefefrrrrhhhhggggffffffffffff//rrssiiophhklgghjfgghfg//rrrrjjppiilmggjkgghkgg//uuttnnpqiimmiikkhhikhh//uuuupppqllmmiikkhhjkhhggggAaAaAZAZAaAaAZAZAaAa//mmgqWgZkVfYfVeZgUdZgUd//mmmpeghmZgfmWgemVfdlVf//mmmqfhgpZggpWgepWffpWf//llmrfiiqZggpWggpWgfqVg//llmrgiiqZggpWggpWggpVgjjjjWXWXAWAWAWAWAUAUAUAUrrrrjjggWhVeVfVeVfVeUdTd//rrsriignbgelYfdlXfelWf//rrrriijqbhgpZgfpXgfpWg//rrrriiiqbggqZgfqYggqWg//rrsriiiqbggqZggqYggrXgjjjjffffAZAZAaAaAaAaAaAa//rrxxiigoVgWiUeVgUeUeUe//uu9+nnowcihnchdjafchaf//uu9+ppt8hlopfhimfhgjgh//uu9+qpt8imqshkooghjkgh//uu9+qpt8jmqshkqqhhoohhggggAaAaAZAZAaAaAZAZAaAa//mmgqWgajWfZgVeZgUdZfUd//mmmqeggnZgfpWfenWgdnVf//mmmrfihpZggqWgfpWgfpVf//mmmrfihqZggpWgfpWgfpWg//llmrfiiqZggpWggpWggpVgqqqqbebeAZAZAaAaAZAZAZAZ//rrrrhkeoWfaiVeZgVeZfUe//rrrsjjkpehgpafepYfeoWf//rrrsjjjpehhpaggpZgfpYg//rrrsjkkqehhpaggqagfpZg//rrrsjkkqfhhpaggqaggpYgggggAaAaAZAZAaAaAaAaAaAa//mmgpWgZjWfZgVeZgUdZfVd//mmmqehhoZgfpXfepVgdoVf//mmmqfhgpZggpXffpWfgpWf//mmmsgiipZggpXgfqWgfpWg//llmrfiiragfpXggpWgfpWgffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggqWfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggpVfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfuQfCiBfCeBdCeBdCdBd//mm9+dgflafSfDfSfDfReDf//mm9+ght8ggfhdgVgTfUfTf//mm9+his8fgqsfgggfgWgWf//ll9+hiu8hgqsggppffggffffffZZZZAaAaADADADADADADmmmmffffVfVfUdUdPTPTPTPT//mmqqggfqWfckWfYfWfUVUW//88qqhhjpbgflagejZfcfZf//88wwssmpgghmbgfkbffkbf//88wwssrrqpkmgggkbfgkbfffffDDDDADADADADADADADAD8888ffffMTMTLTLTLSLSLSLS//88zzssgkbgWdTWTbSVTaSV//8800sspsipfjcgYcVWXcVW//8800ttrtkqnqjpgiegafag//8800ttstlqoqjpllfgggfgffffVVVVVVVVNNNNMMMMMMMMqqqqffffccccYYYYUUUUUUUUqqqqjjjjffffeeeeccccYYYYyyyymmmmhhhhggggffffffffzzzzrrrrkkkkggggggggggggzzzzrrrrmmmmggggggggggggggggNNNNMMMMMMMMMMMMMMMMyyyyffffWWWWUUUUTTTTTTTTzzzzooooffffYYYYXXXXXXXXzzzzrrrrmmmmggggaaaaaaaazzzzrrrroooollllggggggggzzzzrrrroooollllggggggggggggccccZZZZVVVVTUTUTUTUjjjjffffeeeeccccZZZZXXXXmmmmhhhhggggffffffffaaaaqqqqkkkkggggggggggggggggssqqmmmmggggggggggggggggssrrooookkkkggggggggggggffffXXXXUUUUUUUUUUUUUUUUooooggggZZZZXXXXXXXXXXXXqqqqmmmmggggaaaaaaaaaaaarrrrooookkkkggggffffffffrrrrooookkkkggggggggffffrrrrooookkkkggggggggggggggggeeeeccccZZZZXXXXUXUXhhhhffffffffffffbbbbZbZbjjjjggggffffffffffffffffmmmmggggffffffffffffffffooookkkkggggffffffffffffqqoommkkggggggggffffffffggggZZZZXXXXXXXXXXXXXXXXmmmmggggbbbbbbbbbbbbbbbbooookkkkggggffffffffffffooookkkkggggggggffffffffooookkkkggggggggffffffffooookkkkggggggggffffffffffffffffffffbbbbZZZZXZXZggggffffffffffffffffbfbfggggffffffffffffffffffffkkkkggggffffffffffffffffmmmmggggggggffffffffffffoommkkggggggffffffffffffffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggqWfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggpVfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfuQfCiBfCeBdCeBdCdBd//mm9+dgflafSfDfSfDfReDf//mm9+ght8ggfhdgVgTfUfTf//mm9+his8fgqsfgggfgWgWf//ll9+hiu8hgqsggppffggffffffZZZZAaAaADADADADADADmmmmffffVfVfUdUdPTPTPTPT//mmqqggfqWfckWfYfWfUVUW//88qqhhjpbgflagejZfcfZf//88wwssmpgghmbgfkbffkbf//88wwssrrqpkmgggkbfgkbfffffDDDDADADADADADADADAD8888ffffMTMTLTLTLSLSLSLS//88zzssgkbgWdTWTbSVTaSV//8800sspsipfjcgYcVWXcVW//8800ttrtkqnqjpgiegafag//8800ttstlqoqjpllfgggfgffffVVVVVVVVNNNNMMMMMMMMqqqqffffccccYYYYUUUUUUUUqqqqjjjjffffeeeeccccYYYYyyyymmmmhhhhggggffffffffzzzzrrrrkkkkggggggggggggzzzzrrrrmmmmggggggggggggggggNNNNMMMMMMMMMMMMMMMMyyyyffffWWWWUUUUTTTTTTTTzzzzooooffffYYYYXXXXXXXXzzzzrrrrmmmmggggaaaaaaaazzzzrrrroooollllggggggggzzzzrrrroooollllggggggggggggccccZZZZVVVVTUTUTUTUjjjjffffeeeeccccZZZZXXXXmmmmhhhhggggffffffffaaaaqqqqkkkkggggggggggggggggssqqmmmmggggggggggggggggssrrooookkkkggggggggggggffffXXXXUUUUUUUUUUUUUUUUooooggggZZZZXXXXXXXXXXXXqqqqmmmmggggaaaaaaaaaaaarrrrooookkkkggggffffffffrrrrooookkkkggggggggffffrrrrooookkkkggggggggggggggggeeeeccccZZZZXXXXUXUXhhhhffffffffffffbbbbZbZbjjjjggggffffffffffffffffmmmmggggffffffffffffffffooookkkkggggffffffffffffqqoommkkggggggggffffffffggggZZZZXXXXXXXXXXXXXXXXmmmmggggbbbbbbbbbbbbbbbbooookkkkggggffffffffffffooookkkkggggggggffffffffooookkkkggggggggffffffffooookkkkggggggggffffffffffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggqWfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggpVfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfuQfCiBfCeBdCeBdCdBd//mm9+dgflafSfDfSfDfReDf//mm9+ght8ggfhdgVgTfUfTf//mm9+his8fgqsfgggfgWgWf//ll9+hiu8hgqsggppffggffffffZZZZAaAaADADADADADADmmmmffffVfVfUdUdPTPTPTPT//mmqqggfqWfckWfYfWfUVUW//88qqhhjpbgflagejZfcfZf//88wwssmpgghmbgfkbffkbf//88wwssrrqpkmgggkbfgkbfffffDDDDADADADADADADADAD8888ffffMTMTLTLTLSLSLSLS//88zzssgkbgWdTWTbSVTaSV//8800sspsipfjcgYcVWXcVW//8800ttrtkqnqjpgiegafag//8800ttstlqoqjpllfgggfgffffVVVVVVVVNNNNMMMMMMMMqqqqffffccccYYYYUUUUUUUUqqqqjjjjffffeeeeccccYYYYyyyymmmmhhhhggggffffffffzzzzrrrrkkkkggggggggggggzzzzrrrrmmmmggggggggggggggggNNNNMMMMMMMMMMMMMMMMyyyyffffWWWWUUUUTTTTTTTTzzzzooooffffYYYYXXXXXXXXzzzzrrrrmmmmggggaaaaaaaazzzzrrrroooollllggggggggzzzzrrrroooollllggggggggggggccccZZZZVVVVTUTUTUTUjjjjffffeeeeccccZZZZXXXXmmmmhhhhggggffffffffaaaaqqqqkkkkggggggggggggggggssqqmmmmggggggggggggggggssrrooookkkkggggggggggggffffXXXXUUUUUUUUUUUUUUUUooooggggZZZZXXXXXXXXXXXXqqqqmmmmggggaaaaaaaaaaaarrrrooookkkkggggffffffffrrrrooookkkkggggggggffffrrrrooookkkkggggggggggggggggeeeeccccZZZZXXXXUXUXhhhhffffffffffffbbbbZbZbjjjjggggffffffffffffffffmmmmggggffffffffffffffffooookkkkggggffffffffffffqqoommkkggggggggffffffffffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggqWfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggpVfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfuQfCiBfCeBdCeBdCdBd//mm9+dgflafSfDfSfDfReDf//mm9+ght8ggfhdgVgTfUfTf//mm9+his8fgqsfgggfgWgWf//ll9+hiu8hgqsggppffggffffffZZZZAaAaADADADADADADmmmmffffVfVfUdUdPTPTPTPT//mmqqggfqWfckWfYfWfUVUW//88qqhhjpbgflagejZfcfZf//88wwssmpgghmbgfkbffkbf//88wwssrrqpkmgggkbfgkbfffffDDDDADADADADADADADAD8888ffffMTMTLTLTLSLSLSLS//88zzssgkbgWdTWTbSVTaSV//8800sspsipfjcgYcVWXcVW//8800ttrtkqnqjpgiegafag//8800ttstlqoqjpllfgggfgffffVVVVVVVVNNNNMMMMMMMMqqqqffffccccYYYYUUUUUUUUqqqqjjjjffffeeeeccccYYYYyyyymmmmhhhhggggffffffffzzzzrrrrkkkkggggggggggggzzzzrrrrmmmmggggggggggggggggNNNNMMMMMMMMMMMMMMMMyyyyffffWWWWUUUUTTTTTTTTzzzzooooffffYYYYXXXXXXXXzzzzrrrrmmmmggggaaaaaaaazzzzrrrroooollllggggggggzzzzrrrroooollllggggggggggggccccZZZZVVVVTUTUTUTUjjjjffffeeeeccccZZZZXXXXmmmmhhhhggggffffffffaaaaqqqqkkkkggggggggggggggggssqqmmmmggggggggggggggggssrrooookkkkggggggggggggffffXXXXUUUUUUUUUUUUUUUUooooggggZZZZXXXXXXXXXXXXqqqqmmmmggggaaaaaaaaaaaarrrrooookkkkggggffffffffrrrrooookkkkggggggggffffrrrrooookkkkggggggggggggffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggqWfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggpVfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfuQfCiBfCeBdCeBdCdBd//mm9+dgflafSfDfSfDfReDf//mm9+ght8ggfhdgVgTfUfTf//mm9+his8fgqsfgggfgWgWf//ll9+hiu8hgqsggppffggffffffZZZZAaAaADADADADADADmmmmffffVfVfUdUdPTPTPTPT//mmqqggfqWfckWfYfWfUVUW//88qqhhjpbgflagejZfcfZf//88wwssmpgghmbgfkbffkbf//88wwssrrqpkmgggkbfgkbfffffDDDDADADADADADADADAD8888ffffMTMTLTLTLSLSLSLS//88zzssgkbgWdTWTbSVTaSV//8800sspsipfjcgYcVWXcVW//8800ttrtkqnqjpgiegafag//8800ttstlqoqjpllfgggfgffffVVVVVVVVNNNNMMMMMMMMqqqqffffccccYYYYUUUUUUUUqqqqjjjjffffeeeeccccYYYYyyyymmmmhhhhggggffffffffzzzzrrrrkkkkggggggggggggzzzzrrrrmmmmggggggggggggggggNNNNMMMMMMMMMMMMMMMMyyyyffffWWWWUUUUTTTTTTTTzzzzooooffffYYYYXXXXXXXXzzzzrrrrmmmmggggaaaaaaaazzzzrrrroooollllggggggggzzzzrrrroooollllggggggggggggccccZZZZVVVVTUTUTUTUjjjjffffeeeeccccZZZZXXXXmmmmhhhhggggffffffffaaaaqqqqkkkkggggggggggggggggssqqmmmmggggggggggggggggssrrooookkkkggggggggggggffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggqWfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggpVfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfuQfCiBfCeBdCeBdCdBd//mm9+dgflafSfDfSfDfReDf//mm9+ght8ggfhdgVgTfUfTf//mm9+his8fgqsfgggfgWgWf//ll9+hiu8hgqsggppffggffffffZZZZAaAaADADADADADADmmmmffffVfVfUdUdPTPTPTPT//mmqqggfqWfckWfYfWfUVUW//88qqhhjpbgflagejZfcfZf//88wwssmpgghmbgfkbffkbf//88wwssrrqpkmgggkbfgkbfffffDDDDADADADADADADADAD8888ffffMTMTLTLTLSLSLSLS//88zzssgkbgWdTWTbSVTaSV//8800sspsipfjcgYcVWXcVW//8800ttrtkqnqjpgiegafag//8800ttstlqoqjpllfgggfgffffVVVVVVVVNNNNMMMMMMMMqqqqffffccccYYYYUUUUUUUUqqqqjjjjffffeeeeccccYYYYyyyymmmmhhhhggggffffffffzzzzrrrrkkkkggggggggggggzzzzrrrrmmmmggggggggggggggggNNNNMMMMMMMMMMMMMMMMyyyyffffWWWWUUUUTTTTTTTTzzzzooooffffYYYYXXXXXXXXzzzzrrrrmmmmggggaaaaaaaazzzzrrrroooollllggggggggzzzzrrrroooollllggggggggffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggqWfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggpVfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfuQfCiBfCeBdCeBdCdBd//mm9+dgflafSfDfSfDfReDf//mm9+ght8ggfhdgVgTfUfTf//mm9+his8fgqsfgggfgWgWf//ll9+hiu8hgqsggppffggffffffZZZZAaAaADADADADADADmmmmffffVfVfUdUdPTPTPTPT//mmqqggfqWfckWfYfWfUVUW//88qqhhjpbgflagejZfcfZf//88wwssmpgghmbgfkbffkbf//88wwssrrqpkmgggkbfgkbfffffDDDDADADADADADADADAD8888ffffMTMTLTLTLSLSLSLS//88zzssgkbgWdTWTbSVTaSV//8800sspsipfjcgYcVWXcVW//8800ttrtkqnqjpgiegafag//8800ttstlqoqjpllfgggfgffffVVVVVVVVNNNNMMMMMMMMqqqqffffccccYYYYUUUUUUUUqqqqjjjjffffeeeeccccYYYYyyyymmmmhhhhggggffffffffzzzzrrrrkkkkggggggggggggzzzzrrrrmmmmggggggggggggffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggqWfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggpVfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfuQfCiBfCeBdCeBdCdBd//mm9+dgflafSfDfSfDfReDf//mm9+ght8ggfhdgVgTfUfTf//mm9+his8fgqsfgggfgWgWf//ll9+hiu8hgqsggppffggffffffZZZZAaAaADADADADADADmmmmffffVfVfUdUdPTPTPTPT//mmqqggfqWfckWfYfWfUVUW//88qqhhjpbgflagejZfcfZf//88wwssmpgghmbgfkbffkbf//88wwssrrqpkmgggkbfgkbfffffDDDDADADADADADADADAD8888ffffMTMTLTLTLSLSLSLS//88zzssgkbgWdTWTbSVTaSV//8800sspsipfjcgYcVWXcVW//8800ttrtkqnqjpgiegafag//8800ttstlqoqjpllfgggfgffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggqWfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggpVfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfuQfCiBfCeBdCeBdCdBd//mm9+dgflafSfDfSfDfReDf//mm9+ght8ggfhdgVgTfUfTf//mm9+his8fgqsfgggfgWgWf//ll9+hiu8hgqsggppffggffffffZZZZAaAaADADADADADADmmmmffffVfVfUdUdPTPTPTPT//mmqqggfqWfckWfYfWfUVUW//88qqhhjpbgflagejZfcfZf//88wwssmpgghmbgfkbffkbf//88wwssrrqpkmgggkbfgkbfffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggqWfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggpVfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfuQfCiBfCeBdCeBdCdBd//mm9+dgflafSfDfSfDfReDf//mm9+ght8ggfhdgVgTfUfTf//mm9+his8fgqsfgggfgWgWf//ll9+hiu8hgqsggppffggffffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggqWfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggpVfgpWgffffAZAZAaAaAZAZAaAaAaAa//mmfoVfZhVfZgUdZgTdZfUd//mmmqegeoXffpWfdoVfdoUf//mmnqghgpWgfpWgfpXffpVf//mmmsfihpWggoWgfpWfepVf//llmrfiirXggpWggqWfgpWg';
let VT=null;
const valeurs=()=>{if(!VT&&VAL.length===NB){VT=new Float32Array(NB);const B='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';for(let i=0;i<NB;i++)VT[i]=B.indexOf(VAL[i])/63*2-1;}return VT;};

/* ---------- ordinateur ----------
   À chaque assaut : matrice des issues (touche ±1, sinon valeur de la position suivante), stratégie d'équilibre.
   Débutant : moitié au hasard. Maître d'armes : profite en plus des habitudes adverses à cette distance. */
function choixIA(st,me,niv,histo){
  const VT=valeurs(),L=[dispo(st,0),dispo(st,1)];
  const M=L[0].map(x=>L[1].map(y=>{
    const r=assaut(st,[x,y]);
    if(r.hit===0||r.hit===1){const w=r.hit===0?1:-1;return r.st.score[r.hit]>=r.st.but?w*1.5:w;}
    if(r.hit===2)return 0;
    return VT?G*VT[idx(r.st)]:0;
  }));
  const sol=resoudre(M,400),mine=L[me],his=L[1-me];
  let p=me?sol.q:sol.p;
  const gain=(i,j)=>me?-M[j][i]:M[i][j];
  if(niv===0)p=p.map(x=>.5*x+.5/mine.length);
  if(niv===2&&histo.length>=3){
    const D=st.pos[1]-st.pos[0],q=his.map(()=>1);
    for(const h of histo){const j=his.indexOf(h.a[1-me]);if(j>=0)q[j]+=Math.abs(h.D-D)<=1?1:.2;}
    const tq=q.reduce((x,y)=>x+y,0);
    const ev=mine.map((_,i)=>his.reduce((s,_,j)=>s+gain(i,j)*q[j]/tq,0));
    const br=ev.indexOf(Math.max(...ev));
    p=p.map((x,i)=>.6*x+(i===br?.4:0));
  }
  let u=Math.random();
  for(let i=0;i<p.length;i++){u-=p[i];if(u<=0)return mine[i];}
  return mine[mine.length-1];
}

/* ---------- état de la partie ---------- */
let S,net=null,gen=0,anim=null;
const salle=()=>S&&S.mode==='net'&&net&&net.salle;
const moi=()=>{const s=salle();return s?s.place:0;};
function fresh(but){
  S={mode:$('es-mode').value,niv:+$('es-niv').value,st:neuf(but||+$('es-but').value),ch:[null,null],h:[null,null],rv:[null,null],b:S?S.b:0,histo:[],log:[],dernier:null};
  anim=null;gen++;
}
const noms=()=>{
  const s=salle();
  if(s)return [0,1].map(p=>p===s.place?'Vous':s.nom(p));
  if(S.mode==='ia')return ['Vous','L’ordinateur'];
  return NOMS.slice();
};
function jouer(a){
  const r=assaut(S.st,a);
  S.histo.push({D:r.avant,a:r.a});
  S.st=r.st;S.ch=[null,null];S.h=[null,null];S.rv=[null,null];S.dernier=r;
  const nm=noms();
  S.log.unshift(`${r.st.k}. ${nm[0]} : ${NOM[a[0]]} · ${nm[1]} : ${NOM[a[1]]}. `+recit(r,nm));
  if(S.log.length>40)S.log.length=40;
  const g=++gen;
  anim={r,touche:false};
  render();
  setTimeout(()=>{if(g!==gen||!anim)return;anim.touche=true;render();},330);
  setTimeout(()=>{if(g!==gen)return;anim=null;render();},r.hit>=0?1700:760);
}

/* ---------- choix d'une action ---------- */
function choisir(side,a){
  if(fini(S.st)||!dispo(S.st,side).includes(a))return;
  if(S.mode==='ia'){
    if(side!==0||anim)return;
    jouer([a,choixIA(S.st,1,S.niv,S.histo)]);return;
  }
  if(S.mode==='duo'){
    if(S.ch[side])return;
    S.ch[side]=a;
    if(S.ch[0]&&S.ch[1])jouer(S.ch.slice());else render();
    return;
  }
  const s=salle();if(!s||!s.pret||side!==s.place||S.h[side])return;
  const sel=Math.random().toString(36).slice(2,12)+Math.random().toString(36).slice(2,8);
  secret.set(s.code,{b:S.b,k:S.st.k,a,sel});
  const d={t:'pris',b:S.b,k:S.st.k,h:empreinte(a,sel)};
  netCoup(d,s.place);s.envoyer(d);
}
const empreinte=(a,sel)=>{let h=0x811c9dc5;const t=a+':'+sel;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return h.toString(36);};
const secret={
  get(code){try{return JSON.parse(localStorage.getItem('ludo-es-'+code));}catch(e){return null;}},
  set(code,v){try{localStorage.setItem('ludo-es-'+code,JSON.stringify(v));}catch(e){}}
};

/* ---------- dessin ---------- */
const X=p=>40+p*60,SOL=256;
const POSE={
  garde:{bf:[-30,0],bk:[-26,-32],hip:[-4,-64],fk:[22,-34],ff:[30,0],sh:[2,-114],hd:[8,-136],el:[24,-100],ha:[44,-104],tip:[98,-122],bel:[-20,-122],bha:[-12,-148]},
  fente:{bf:[-64,0],bk:[-34,-26],hip:[-4,-50],fk:[46,-46],ff:[56,0],sh:[18,-98],hd:[30,-116],el:[46,-102],ha:[74,-104],tip:[134,-106],bel:[-22,-90],bha:[-50,-80]},
  attaque:{bf:[-30,0],bk:[-24,-32],hip:[-2,-64],fk:[24,-34],ff:[32,0],sh:[8,-113],hd:[16,-134],el:[38,-108],ha:[66,-110],tip:[126,-114],bel:[-16,-122],bha:[-10,-146]},
  parade:{bf:[-30,0],bk:[-26,-32],hip:[-4,-64],fk:[22,-34],ff:[30,0],sh:[0,-114],hd:[6,-136],el:[26,-96],ha:[38,-114],tip:[78,-180],bel:[-20,-122],bha:[-12,-148]},
  feinte:{bf:[-30,0],bk:[-26,-32],hip:[-4,-64],fk:[22,-34],ff:[30,0],sh:[4,-112],hd:[10,-134],el:[30,-96],ha:[54,-96],tip:[106,-76],bel:[-20,-122],bha:[-12,-148]},
  touche:{bf:[-34,0],bk:[-28,-32],hip:[-10,-64],fk:[18,-34],ff:[26,0],sh:[-14,-110],hd:[-14,-132],el:[6,-92],ha:[26,-84],tip:[88,-60],bel:[-32,-116],bha:[-30,-142]}
};
const L=(p,q,w,c)=>`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const PL=(pts,w,c)=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function tireur(pose,c){
  const P=POSE[pose],O='#20232b',B='#f6f5ef',G='#d9dce2';
  let h='';
  // ombre
  h+=`<ellipse cx="${(P.bf[0]+P.ff[0])/2}" cy="2" rx="${(P.ff[0]-P.bf[0])/2+16}" ry="5" fill="#0006"/>`;
  // bras arrière, jambe arrière
  h+=PL([P.sh,P.bel,P.bha],13,O)+PL([P.sh,P.bel,P.bha],9,G);
  h+=PL([P.hip,P.bk,P.bf],17,O)+PL([P.hip,P.bk,P.bf],13,B);
  h+=`<ellipse cx="${P.bf[0]-4}" cy="-3" rx="11" ry="5" fill="${O}"/>`;
  // torse
  h+=L(P.hip,P.sh,30,O)+L(P.hip,P.sh,26,B);
  h+=`<path d="M${P.hip[0]-9} ${P.hip[1]+2} L${P.sh[0]-8} ${P.sh[1]+10}" stroke="${c}" stroke-width="3" opacity=".75"/>`;
  // jambe avant
  h+=PL([P.hip,P.fk,P.ff],17,O)+PL([P.hip,P.fk,P.ff],13,B);
  h+=`<ellipse cx="${P.ff[0]+5}" cy="-3" rx="12" ry="5" fill="${O}"/>`;
  // tête (masque)
  const [hx,hy]=P.hd;
  h+=`<ellipse cx="${hx}" cy="${hy}" rx="15" ry="17" fill="${O}"/><ellipse cx="${hx+3}" cy="${hy-1}" rx="11" ry="13" fill="#4a4f5c"/>`;
  h+=`<path d="M${hx-3} ${hy-11}v22M${hx+3} ${hy-12}v24M${hx+9} ${hy-10}v20M${hx-6} ${hy-4}h18M${hx-6} ${hy+3}h18" stroke="#6b7180" stroke-width="1.3"/>`;
  h+=`<path d="M${hx-12} ${hy-8}q-6 6 0 16" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  // lame et bras armé
  h+=L(P.ha,P.tip,3.4,'#2a2d35')+L(P.ha,P.tip,2,'#dfe5ec');
  h+=`<circle cx="${P.tip[0]}" cy="${P.tip[1]}" r="2.6" fill="${c}"/>`;
  h+=PL([P.sh,P.el,P.ha],14,O)+PL([P.sh,P.el,P.ha],10,B);
  h+=`<circle cx="${P.ha[0]}" cy="${P.ha[1]}" r="7.5" fill="${c}" stroke="${O}" stroke-width="2"/>`;
  h+=`<ellipse cx="${P.ha[0]+5}" cy="${P.ha[1]}" rx="3.5" ry="9" fill="#c9ced6" stroke="${O}" stroke-width="1.5" transform="rotate(${Math.atan2(P.tip[1]-P.ha[1],P.tip[0]-P.ha[0])*180/Math.PI} ${P.ha[0]+5} ${P.ha[1]})"/>`;
  return h;
}
function decor(){
  let h=`<defs><linearGradient id="es-fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232838"/><stop offset="1" stop-color="#3a3350"/></linearGradient>
    <radialGradient id="es-spot" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
  h+=`<rect width="800" height="320" rx="16" fill="url(#es-fond)"/><rect width="800" height="320" rx="16" fill="url(#es-spot)"/>`;
  h+=`<rect x="12" y="${SOL}" width="776" height="26" rx="4" fill="#7b8794"/><rect x="12" y="${SOL}" width="776" height="5" fill="#a7b2bd"/>`;
  h+=`<rect x="12" y="${SOL+5}" width="${X(1.5)-12}" height="21" fill="#c4565455"/><rect x="${X(10.5)}" y="${SOL+5}" width="${788-X(10.5)}" height="21" fill="#c4565455"/>`;
  for(let p=0;p<=FIN;p++)h+=`<line x1="${X(p)}" y1="${SOL+8}" x2="${X(p)}" y2="${SOL+22}" stroke="${p===6?'#fff':'#ffffff66'}" stroke-width="${p===6?3:1.5}"/>`;
  for(const p of DEP)h+=`<line x1="${X(p)}" y1="${SOL+5}" x2="${X(p)}" y2="${SOL+26}" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 3"/>`;
  // appareil de signalisation
  h+=`<rect x="310" y="10" width="180" height="48" rx="12" fill="#14161c" stroke="#3d4252" stroke-width="2"/>`;
  h+=`<circle id="es-lamp0" cx="336" cy="34" r="13"/><circle id="es-lamp1" cx="464" cy="34" r="13"/>`;
  h+=`<text id="es-tab" x="400" y="45" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="30" fill="#ffd166">0 – 0</text>`;
  h+=`<text x="400" y="80" id="es-dist" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="14" fill="#c8cbe0"></text>`;
  for(const s of[0,1])h+=`<g class="es-f" id="es-f${s}"><g id="es-p${s}"></g><text class="es-lab" id="es-l${s}" x="0" y="-168"></text></g>`;
  for(const s of[0,1])h+=`<g id="es-sf${s}"></g>`;
  svg.innerHTML=h;
}
decor();
const poseDe=a=>a==='fente'?'fente':a==='attaque'?'attaque':a==='parade'?'parade':a==='feinte'?'feinte':'garde';
function render(){
  const st=S.st,nm=noms(),r=anim&&anim.r;
  const pos=r?r.vis:st.pos;
  for(const s of[0,1]){
    let pose=r?poseDe(r.a[s]):st.des[s]?'fente':'garde';
    if(r&&anim.touche&&(r.hit===1-s)&&r.how!=='double')pose=r.a[s]==='fente'||r.a[s]==='attaque'?pose:'touche';
    const f=$('es-f'+s);
    f.style.transform=`translate(${X(pos[s])}px,${SOL}px)`;
    const k=pose+COUL[s];
    if(f.dataset.k!==k){f.dataset.k=k;$('es-p'+s).innerHTML=`<g transform="scale(${s?-.86:.86},.86)">${tireur(pose,COUL[s])}</g>`;}
    $('es-l'+s).textContent=r?NOM[r.a[s]]:'';
    $('es-l'+s).setAttribute('fill',COUL[s]);
    const lit=(r&&anim.touche&&(r.hit===s||r.hit===2))||(!r&&fini(st)&&st.score[s]>=st.but);
    $('es-lamp'+s).setAttribute('fill',lit?COUL[s]:'#2c303b');
    $('es-lamp'+s).setAttribute('filter',lit?'drop-shadow(0 0 10px '+COUL[s]+')':'');
    // souffle sous la piste
    $('es-sf'+s).innerHTML=Array.from({length:MAXS},(_,i)=>`<circle cx="${(s?620:40)+i*28}" cy="298" r="8" fill="${i<st.souf[s]?'#4aa3df':'#ffffff22'}"/>`).join('')+
      `<text x="${s?600:190}" y="303" text-anchor="${s?'end':'start'}" font-family="Nunito,sans-serif" font-weight="800" font-size="13" fill="#c8cbe0">${s?'souffle':'souffle'}${st.des[s]&&!r?' · déséquilibré':''}</text>`;
  }
  $('es-tab').textContent=`${st.score[0]} – ${st.score[1]}`;
  $('es-dist').textContent=r?'':`Distance : ${st.pos[1]-st.pos[0]} case${st.pos[1]-st.pos[0]>1?'s':''}${st.calme>=CALME&&!fini(st)?' · « Allez ! » : on ne rompt plus':''}`;
  // panneau des scores
  const net=S.mode==='net',s=salle();
  const pret=sd=>S.mode==='duo'?!!S.ch[sd]:net?!!S.h[sd]:false;
  $('es-score').innerHTML=[0,1].map(sd=>`<div class="es-pl"><span class="pz-dot" style="background:${COUL[sd]}"></span>
    <div><b>${nm[sd]}${S.mode!=='duo'?` <small>(${NOMS[sd]})</small>`:''}${pret(sd)&&!anim?'<span class="es-ok">prêt</span>':''}</b>
    <small>souffle <span class="es-souf">${Array.from({length:MAXS},(_,i)=>`<i class="${i<st.souf[sd]?'on':''}"></i>`).join('')}</span>${st.des[sd]?' · déséquilibré':''}</small></div>
    <span class="es-sc">${st.score[sd]}</span></div>`).join('');
  $('es-log').innerHTML=S.log.slice(0,4).map(t=>`<li>${t}</li>`).join('');
  // à qui de choisir
  let qui=null;
  if(!fini(st)){
    if(S.mode==='ia')qui=0;
    else if(S.mode==='duo')qui=S.ch[0]?S.ch[1]?null:1:0;
    else if(s&&s.pret&&!S.h[s.place])qui=s.place;
  }
  const libre=qui!=null&&!anim;
  const ok=qui!=null?dispo(st,qui):[];
  const pad=$('es-pad');
  pad.style.setProperty('--es-c',COUL[qui!=null?qui:moi()]);
  const pris=net&&s?secret.get(s.code):null;
  const monPris=net&&s&&S.h[s.place]&&pris&&pris.b===S.b&&pris.k===st.k?pris.a:null;
  const lettres=LETTRES[S.mode==='duo'&&qui===1?1:net&&s&&s.place===1?1:0];
  pad.classList.toggle('att',!!monPris);
  pad.innerHTML=ACTS.map((a,i)=>`<button data-a="${a}"${libre&&ok.includes(a)?'':' disabled'} class="${monPris===a?'pris':''}"><kbd>${lettres[i]}</kbd><b>${NOM[a]}</b><small>${AIDE[a]}${COUT[a]>0?' · '+COUT[a]+' souffle':''}</small></button>`).join('');
  $('es-qui').innerHTML=qui!=null?`<span class="pz-dot" style="background:${COUL[qui]}"></span>${S.mode==='duo'?`${NOMS[qui]} choisit en secret`:'Votre action'}`:'';
  // message
  let msg;
  const w=st.score[0]>=st.but?0:st.score[1]>=st.but?1:-1;
  if(w>=0&&!anim)msg=nm[w]==='Vous'?`Vous gagnez le duel ${st.score[w]} à ${st.score[1-w]} !`:`${nm[w]} gagne le duel ${st.score[w]} à ${st.score[1-w]}.`;
  else if(anim)msg=recit(r,nm);
  else if(net&&!s)msg='Créez une partie ou rejoignez-en une avec son code.';
  else if(net&&!s.pret)msg='En attente de votre adversaire…';
  else if(net){
    const o=1-s.place;
    msg=S.h[s.place]?`Vous avez choisi ${monPris?NOM[monPris].toLowerCase():'votre action'}. En attente de ${nm[o]}…`:S.h[o]?`${nm[o]} a choisi. À vous !`:'En garde ! Choisissez votre action.';
  }
  else if(S.mode==='duo')msg=qui===0?`Rouge choisit (Vert, ne regardez pas). Ou chacun au clavier en même temps.`:`Vert choisit (Rouge, ne regardez pas).`;
  else msg=st.k===0?'En garde ! Choisissez votre action : l’ordinateur choisit en même temps que vous.':'Choisissez votre prochaine action.';
  $('es-status').textContent=msg;
  $('es-niv').hidden=S.mode!=='ia';
}

/* ---------- commandes ---------- */
$('es-pad').addEventListener('click',e=>{
  const b=e.target.closest('button[data-a]');if(!b||b.disabled)return;
  let side=0;
  if(S.mode==='duo')side=S.ch[0]?1:0;
  else if(S.mode==='net'){const s=salle();if(!s)return;side=s.place;}
  if(anim&&S.mode!=='net')return;
  choisir(side,b.dataset.a);
});
document.addEventListener('keydown',e=>{
  if(location.hash.split('/')[0]!=='#escrime'||e.ctrlKey||e.metaKey||e.altKey||(e.target.closest&&e.target.closest('input,select,textarea')))return;
  if(anim&&S.mode!=='net')return;
  let side=-1,i=-1;
  const dg=/^Digit([1-6])$/.exec(e.code);
  for(const s of[0,1]){const j=TOUCHES[s].indexOf(e.code);if(j>=0){side=s;i=j;}}
  if(dg){i=+dg[1]-1;side=S.mode==='duo'?(S.ch[0]?1:0):0;}
  if(i<0)return;
  if(S.mode==='ia'&&side!==0)side=0;
  if(S.mode==='net'){const s=salle();if(!s)return;side=s.place;}
  e.preventDefault();
  choisir(side,ACTS[i]);
});
const nouveau=()=>{
  if(S&&S.mode==='net'&&$('es-mode').value==='net'){
    const s=salle();
    if(s&&s.pret){const d={t:'new',b:S.b+1,but:+$('es-but').value};netCoup(d,s.place);s.envoyer(d);}else render();
    return;
  }
  fresh();render();
};
$('es-new').addEventListener('click',nouveau);
$('es-mode').addEventListener('change',nouveau);
$('es-niv').addEventListener('change',()=>{S.niv=+$('es-niv').value;});
$('es-but').addEventListener('change',()=>{if($('es-mode').value!=='net'){fresh();render();}});

/* ---------- à distance ---------- */
function netCoup(d,place){
  if(!d||(place!==0&&place!==1))return;
  if(d.t==='new'){
    if(!(d.b>S.b))return;
    const b=d.b;fresh([3,5,10].includes(d.but)?d.but:5);S.b=b;$('es-but').value=String(S.st.but);render();return;
  }
  if(d.b!==S.b||d.k!==S.st.k||fini(S.st))return;
  if(d.t==='pris'&&typeof d.h==='string'&&!S.h[place]){
    S.h[place]=d.h;
    const s=salle();
    if(s&&S.h[0]&&S.h[1]){ // les deux sont scellés : chacun dévoile le sien (après le rattrapage du journal)
      const b=S.b,k=S.st.k;
      setTimeout(()=>{
        const s2=salle();
        if(!s2||S.b!==b||S.st.k!==k||S.rv[s2.place])return;
        const m=secret.get(s2.code);
        if(!m||m.b!==b||m.k!==k)return;
        const dv={t:'vu',b,k,a:m.a,sel:m.sel};netCoup(dv,s2.place);s2.envoyer(dv);
      },0);
    }
    render();return;
  }
  if(d.t==='vu'&&S.h[place]&&!S.rv[place]&&ACTS.includes(d.a)&&empreinte(d.a,String(d.sel))===S.h[place]&&dispo(S.st,place).includes(d.a)){
    S.rv[place]=d.a;
    if(S.rv[0]&&S.rv[1])jouer(S.rv.slice());
  }
}
const debutNet=o=>{fresh(o&&[3,5,10].includes(o.but)?o.but:undefined);S.b=0;$('es-but').value=String(S.st.but);render();};
net=Reseau.brancher($('es-mode'),$('es-net'),{vue:'escrime',places:2,
  opts:()=>({but:+$('es-but').value}),
  entree:()=>debutNet(),
  debut:s=>debutNet(s.opts),
  coup:(d,place)=>netCoup(d,place),
  fin:()=>debutNet()
});

fresh();render();
}
