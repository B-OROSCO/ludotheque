{
/* Mahjong solitaire : retirer les 144 tuiles par paires identiques, en ne prenant que des tuiles libres
   (rien posé dessus, et le côté gauche ou le côté droit dégagé).
   Positions en demi-tuiles : une tuile occupe x..x+2 et y..y+2 sur son étage z.
   Chaque donne est construite à l'envers (on retire des paires de tuiles libres du tas plein), donc toujours faisable. */
const root=document.getElementById('mj-app');
const st=document.createElement('style');
st.textContent=`
#mj-app .pz-board svg{cursor:default}
#mj-app .mj-t{cursor:pointer}
#mj-app .mj-cpt{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
#mj-app .mj-cpt span{font:800 17px/1 "Baloo 2",sans-serif;background:#123b33;color:#f6e7b0;border-radius:10px;padding:7px 11px}
#mj-app .mj-best{font-size:14px;color:var(--mut);margin:8px 0 0}
#mj-app .mj-bad{animation:mj-non .3s}
@keyframes mj-non{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
`;
document.head.append(st);
root.innerHTML=`<div class="pz-wrap" id="mj-wrap">
  <div class="pz-board"><svg id="mj-svg" role="img" aria-label="Tuiles de mahjong empilées"></svg></div>
  <div class="pz-side">
    <div class="q-status" id="mj-status" aria-live="polite"></div>
    <div class="mj-cpt"><span id="mj-reste" title="Tuiles restantes">144</span><span id="mj-paires" title="Paires jouables en ce moment">0</span><span id="mj-time" title="Temps">0:00</span></div>
    <div class="ctl"><button class="btn" id="mj-new">Nouvelle<span class="pz-l"> partie</span></button><button class="btn alt" id="mj-undo">Annuler</button><button class="btn alt" id="mj-hint">Indice</button><button class="btn alt" id="mj-mix">Mélanger</button></div>
    <div class="ctl pz-opts">
      <select id="mj-lay" aria-label="Disposition"><option value="tortue">Tortue : 144 tuiles, la disposition classique</option><option value="pyramide">Pyramide : 120 tuiles</option><option value="temple">Temple : 56 tuiles, partie rapide</option></select>
      <label class="chk"><input type="checkbox" id="mj-gris" checked> Assombrir les tuiles bloquées</label>
    </div>
    <p class="mj-best" id="mj-best"></p>
    <p class="q-legend">Touchez deux tuiles identiques et libres pour les retirer. Une tuile est libre si rien n'est posé dessus et si son côté gauche ou son côté droit est dégagé. Les fleurs vont ensemble entre elles, de même que les saisons.</p>
  </div>
</div>`;
const $=id=>document.getElementById(id);
const svg=$('mj-svg'),NS='http://www.w3.org/2000/svg';
const TW=60,TH=80,EP=5,PAD=14;

/* ---------- dispositions ---------- */
function rect(z,x0,y0,w,h,out){for(let y=0;y<h;y++)for(let x=0;x<w;x++)out.push({x:(x0+x)*2,y:(y0+y)*2,z});}
const LAY={
  tortue(){const p=[];
    const rows=[[1,12],[3,8],[2,10],[1,12],[1,12],[2,10],[3,8],[1,12]];
    rows.forEach(([x0,n],y)=>rect(0,x0,y,n,1,p));
    p.push({x:0,y:7,z:0},{x:26,y:7,z:0},{x:28,y:7,z:0});
    rect(1,4,1,6,6,p);rect(2,5,2,4,4,p);rect(3,6,3,2,2,p);
    p.push({x:13,y:7,z:4});
    return p;},
  pyramide(){const p=[];rect(0,0,0,8,8,p);rect(1,1,1,6,6,p);rect(2,2,2,4,4,p);rect(3,3,3,2,2,p);return p;},
  temple(){const p=[];rect(0,0,0,6,6,p);rect(1,1,1,4,4,p);rect(2,2,2,2,2,p);return p;}
};

/* ---------- tuiles : 0-8 ronds, 9-17 bambous, 18-26 caractères, 27-30 vents, 31-33 dragons, 34-37 fleurs, 38-41 saisons ---------- */
const cleDe=f=>f>=38?'S':f>=34?'F':f;
function jeuDePaires(){
  const pr=[];
  for(let f=0;f<34;f++)pr.push([f,f],[f,f]);
  pr.push([34,35],[36,37],[38,39],[40,41]);
  return pr;
}
const NOMS=(()=>{const n=[],c=['un','deux','trois','quatre','cinq','six','sept','huit','neuf'];
  for(const fam of ['rond','bambou','caractère'])for(let k=0;k<9;k++)n.push(c[k]+' '+fam+(k?'s':''));
  n.push('vent d’est','vent du sud','vent d’ouest','vent du nord','dragon rouge','dragon vert','dragon blanc','fleur de prunier','fleur d’orchidée','chrysanthème','fleur de bambou','printemps','été','automne','hiver');return n;})();

/* ---------- dessin des faces (56 × 76) ---------- */
const el=(t,a,txt)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;return e;};
const BLEU='#1d4f9a',VERT='#1c7a4a',ROUGE='#c0392b',NOIR='#1d2230';
const CJK='"Noto Serif CJK SC","Noto Sans CJK SC","Songti SC","SimSun","Hiragino Mincho ProN","MS Mincho",serif';
function rond(g,x,y,r,c){g.append(el('circle',{cx:x,cy:y,r,fill:c}),el('circle',{cx:x,cy:y,r:r*.62,fill:'#fbf6e9'}),el('circle',{cx:x,cy:y,r:r*.34,fill:c}));}
function baton(g,x,y,h,c){g.append(el('rect',{x:x-3.2,y:y-h/2,width:6.4,height:h,rx:3,fill:c}),el('rect',{x:x-3.6,y:y-1.2,width:7.2,height:2.4,rx:1,fill:'#0d3b24'}),el('line',{x1:x,y1:y-h/2+2.5,x2:x,y2:y+h/2-2.5,stroke:'#ffffff55','stroke-width':1.2}));}
const PR={
  2:[[28,20],[28,56]],3:[[14,16],[28,38],[42,60]],4:[[17,20],[39,20],[17,56],[39,56]],5:[[16,18],[40,18],[28,38],[16,58],[40,58]],
  6:[[17,16],[39,16],[17,38],[39,38],[17,60],[39,60]],7:[[12,11],[28,19],[44,27],[18,47],[38,47],[18,65],[38,65]],
  8:[[17,10],[39,10],[17,29],[39,29],[17,47],[39,47],[17,66],[39,66]],9:[[12,15],[28,15],[44,15],[12,38],[28,38],[44,38],[12,61],[28,61],[44,61]]
};
const PB={
  2:[[28,22],[28,54]],3:[[28,22],[17,54],[39,54]],4:[[18,22],[38,22],[18,54],[38,54]],5:[[14,22],[42,22],[28,38],[14,54],[42,54]],
  6:[[13,22],[28,22],[43,22],[13,54],[28,54],[43,54]],7:[[28,13],[13,38],[28,38],[43,38],[13,62],[28,62],[43,62]],
  8:[[10,22],[22,22],[34,22],[46,22],[10,54],[22,54],[34,54],[46,54]],9:[[13,15],[28,15],[43,15],[13,38],[28,38],[43,38],[13,61],[28,61],[43,61]]
};
function face(f){
  const g=el('g',{});
  const coin=(t,c)=>g.append(el('text',{x:4,y:11,'font-family':'Nunito,sans-serif','font-weight':800,'font-size':10,fill:c},t));
  if(f<9){const n=f+1;
    if(n===1){g.append(el('circle',{cx:28,cy:38,r:20,fill:BLEU}),el('circle',{cx:28,cy:38,r:15,fill:'#fbf6e9'}),el('circle',{cx:28,cy:38,r:12,fill:VERT}),el('circle',{cx:28,cy:38,r:7,fill:'#fbf6e9'}),el('circle',{cx:28,cy:38,r:4,fill:ROUGE}));
      for(let k=0;k<8;k++){const a=k*Math.PI/4;g.append(el('circle',{cx:28+Math.cos(a)*17.5,cy:38+Math.sin(a)*17.5,r:1.6,fill:'#fbf6e9'}));}}
    else{const r=n<=4?10:n<=6?8.5:n===7?7.2:7;
      PR[n].forEach(([x,y],k)=>{const c=n===3?[BLEU,ROUGE,VERT][k]:n===5&&k===2?ROUGE:n===6&&k<2?VERT:n===6?ROUGE:n===7?(k<3?VERT:ROUGE):n===9?[BLEU,ROUGE,VERT][Math.floor(k/3)]:n===2?[VERT,BLEU][k]:n===4?(k%3?VERT:BLEU):BLEU;rond(g,x,y,r,c);});}
    coin(n,BLEU);
  }else if(f<18){const n=f-8;
    if(n===1){/* l'oiseau */
      g.append(el('path',{d:'M12 52c4-14 14-22 24-22c6 0 10 4 10 9c0 6-6 10-14 12l-6 10l-4-8c-4 2-8 2-10-1z',fill:VERT}),
        el('path',{d:'M36 30c2-8 8-12 12-10c-2 2-3 5-2 8z',fill:ROUGE}),el('circle',{cx:42,cy:32,r:2,fill:'#fbf6e9'}),el('circle',{cx:42,cy:32,r:1,fill:NOIR}),
        el('path',{d:'M46 34l7 1l-7 3z',fill:'#e6a23c'}),el('path',{d:'M14 50c-4 4-6 10-4 16c3-4 6-7 10-8z',fill:BLEU}),el('path',{d:'M24 44c4-4 10-5 14-3c-4 1-8 4-10 8z',fill:'#2e9e62'}));}
    else PB[n].forEach(([x,y],k)=>baton(g,x,y,n>=7&&n!==8?19:n===8?24:24,(n===5&&k===2)||(n===7&&k===0)||(n===9&&k%3===1)?ROUGE:n===9&&k%3===2?BLEU:VERT));
    coin(n,VERT);
  }else if(f<27){const n=f-17;
    g.append(el('text',{x:28,y:34,'text-anchor':'middle','font-family':CJK,'font-weight':700,'font-size':25,fill:NOIR},'一二三四五六七八九'[n-1]),
      el('text',{x:28,y:68,'text-anchor':'middle','font-family':CJK,'font-weight':700,'font-size':29,fill:ROUGE},'萬'));
    coin(n,ROUGE);
  }else if(f<31){const k=f-27;
    g.append(el('text',{x:28,y:52,'text-anchor':'middle','font-family':CJK,'font-weight':700,'font-size':38,fill:NOIR},'東南西北'[k]));
    coin('ESON'[k],BLEU);
  }else if(f===31){g.append(el('text',{x:28,y:52,'text-anchor':'middle','font-family':CJK,'font-weight':700,'font-size':40,fill:ROUGE},'中'));}
  else if(f===32){g.append(el('text',{x:28,y:52,'text-anchor':'middle','font-family':CJK,'font-weight':700,'font-size':38,fill:VERT},'發'));}
  else if(f===33){g.append(el('rect',{x:10,y:12,width:36,height:52,rx:3,fill:'none',stroke:BLEU,'stroke-width':3}),el('rect',{x:16,y:18,width:24,height:40,rx:2,fill:'none',stroke:BLEU,'stroke-width':1.6,'stroke-dasharray':'4 3'}));}
  else if(f<38){const k=f-34,coul=[['#e75480','#ffd1dc'],['#8e44ad','#e8d5f5'],['#e6a23c','#fff0c9'],['#2e9e62','#d6f5e3']][k];
    g.append(el('path',{d:'M28 70C28 56 26 48 30 40',stroke:VERT,'stroke-width':2.5,fill:'none'}),el('path',{d:'M29 58c-8-2-12-8-12-12c6 0 10 4 12 12z',fill:VERT}));
    for(let p=0;p<6;p++){const a=p*Math.PI/3;g.append(el('ellipse',{cx:30+Math.cos(a)*9,cy:30+Math.sin(a)*9,rx:7,ry:5,transform:`rotate(${p*60} ${30+Math.cos(a)*9} ${30+Math.sin(a)*9})`,fill:coul[0]}));}
    g.append(el('circle',{cx:30,cy:30,r:5,fill:coul[1]}));
    coin(k+1,ROUGE);
  }else{const k=f-38;
    if(k===0){g.append(el('path',{d:'M28 70V36',stroke:VERT,'stroke-width':2.5}),el('path',{d:'M28 36c-10-4-12-14-6-20c4 6 8 10 6 20zM28 36c10-4 12-14 6-20c-4 6-8 10-6 20z',fill:'#7ccf6a'}),el('path',{d:'M28 54c-8 0-14-6-14-10c8 0 12 4 14 10z',fill:VERT}));}
    else if(k===1){g.append(el('circle',{cx:28,cy:38,r:11,fill:'#f39c12'}));for(let p=0;p<12;p++){const a=p*Math.PI/6;g.append(el('line',{x1:28+Math.cos(a)*15,y1:38+Math.sin(a)*15,x2:28+Math.cos(a)*21,y2:38+Math.sin(a)*21,stroke:'#e67e22','stroke-width':3,'stroke-linecap':'round'}));}}
    else if(k===2){g.append(el('path',{d:'M28 64C10 54 12 28 28 14c16 14 18 40 0 50z',fill:'#c0602b'}),el('path',{d:'M28 70V20M28 34l-8-6M28 44l9-7M28 54l-9-6',stroke:'#7a3412','stroke-width':2,fill:'none'}));}
    else{const fl=el('g',{stroke:'#3a8fd6','stroke-width':3,'stroke-linecap':'round'});for(let p=0;p<6;p++){const a=p*Math.PI/3,x2=28+Math.cos(a)*20,y2=38+Math.sin(a)*20;fl.append(el('line',{x1:28,y1:38,x2,y2}));for(const s of [-1,1]){const b=a+s*.6;fl.append(el('line',{x1:28+Math.cos(a)*12,y1:38+Math.sin(a)*12,x2:28+Math.cos(a)*12+Math.cos(b)*7,y2:38+Math.sin(a)*12+Math.sin(b)*7}));}}g.append(fl);}
    coin(k+1,BLEU);
  }
  return g;
}
/* symboles réutilisés par chaque tuile */
const defs=el('defs',{});
for(let f=0;f<42;f++){const s=el('symbol',{id:'mj-f'+f,viewBox:'0 0 56 76'});s.append(face(f));defs.append(s);}

/* ---------- état ---------- */
let T=[],sel=-1,pile=[],t0=0,timer=null,finie=false,indice=null,lay='tortue',couche=false,melanges=0;
const libre=i=>{
  const t=T[i];if(!t.on)return false;
  for(const u of T){if(!u.on||u===t)continue;
    if(u.z===t.z+1&&Math.abs(u.x-t.x)<2&&Math.abs(u.y-t.y)<2)return false;}
  let g=false,d=false;
  for(const u of T){if(!u.on||u.z!==t.z||Math.abs(u.y-t.y)>=2)continue;if(u.x===t.x-2)g=true;if(u.x===t.x+2)d=true;}
  return !(g&&d);
};
/* construit l'ordre de retrait à l'envers : renvoie des paires de positions, ou null si bloqué */
function ordre(idx){
  const on=new Set(idx),res=[];
  const estLibre=i=>{const t=T[i];
    for(const j of on){if(j===i)continue;const u=T[j];if(u.z===t.z+1&&Math.abs(u.x-t.x)<2&&Math.abs(u.y-t.y)<2)return false;}
    let g=false,d=false;for(const j of on){const u=T[j];if(u.z!==t.z||Math.abs(u.y-t.y)>=2)continue;if(u.x===t.x-2)g=true;if(u.x===t.x+2)d=true;}
    return !(g&&d);};
  while(on.size){
    const L=[...on].filter(estLibre);
    if(L.length<2)return null;
    /* on préfère retirer des tuiles hautes et éloignées l'une de l'autre : la donne est moins évidente */
    const a=L[Math.floor(Math.random()*L.length)];let b;
    do{b=L[Math.floor(Math.random()*L.length)];}while(b===a);
    on.delete(a);on.delete(b);res.push([a,b]);
  }
  return res;
}
function distribuer(idx,paires){
  for(let essai=0;essai<400;essai++){
    const o=ordre(idx);if(!o)continue;
    const pr=paires.slice().sort(()=>Math.random()-.5);
    o.forEach(([a,b],k)=>{const[f1,f2]=pr[k];if(Math.random()<.5){T[a].f=f1;T[b].f=f2;}else{T[a].f=f2;T[b].f=f1;}});
    return true;
  }
  return false;
}
function nouvelle(){
  lay=$('mj-lay').value;
  let P=LAY[lay]();
  /* écran en hauteur, disposition large : on la couche (les tuiles restent droites, gauche et droite restent celles de l'écran) */
  const W=Math.max(...P.map(p=>p.x))+2,H=Math.max(...P.map(p=>p.y))+2;
  couche=W>H*1.2&&innerWidth<innerHeight&&innerWidth<900;
  if(couche)P=P.map(p=>({x:p.y,y:p.x,z:p.z}));
  T=P.map(p=>({...p,f:0,on:true}));
  let pr=jeuDePaires().sort(()=>Math.random()-.5);
  while(pr.length<T.length/2)pr=pr.concat(jeuDePaires());
  pr=pr.slice(0,T.length/2);
  distribuer(T.map((_,i)=>i),pr);
  sel=-1;pile=[];finie=false;indice=null;t0=0;melanges=0;clearInterval(timer);
  const ws=Math.max(...T.map(p=>p.x))+2,hs=Math.max(...T.map(p=>p.y))+2;
  $('mj-wrap').style.setProperty('--r',(ws/2*TW+2*PAD)/(hs/2*TH+2*PAD));
  $('mj-wrap').classList.toggle('pz-col',(ws/2*TW)/(hs/2*TH)>1.6);
  dessiner();statut();
}
function melanger(){
  if(finie)return;
  const idx=T.map((t,i)=>t.on?i:-1).filter(i=>i>=0);
  const groupes={};for(const i of idx)(groupes[cleDe(T[i].f)]=groupes[cleDe(T[i].f)]||[]).push(T[i].f);
  const pr=[];for(const k in groupes){const l=groupes[k];for(let j=0;j+1<l.length;j+=2)pr.push([l[j],l[j+1]]);}
  if(!distribuer(idx,pr)){statut('Impossible de mélanger : annulez quelques coups.');return;}
  melanges++;sel=-1;indice=null;pile=[];dessiner();statut('Tuiles mélangées. Les coups d’avant ne peuvent plus être annulés.');
}

/* ---------- affichage ---------- */
function dessiner(){
  const ws=Math.max(...T.map(p=>p.x))+2,hs=Math.max(...T.map(p=>p.y))+2,zm=Math.max(...T.map(p=>p.z));
  const VW=ws/2*TW+2*PAD+EP,VH=hs/2*TH+2*PAD+EP;
  svg.setAttribute('viewBox',`${-zm*EP} ${-zm*EP} ${VW+zm*EP} ${VH+zm*EP}`);
  svg.textContent='';svg.append(defs);
  const gris=$('mj-gris').checked;
  const ordreDessin=T.map((t,i)=>i).filter(i=>T[i].on).sort((a,b)=>T[a].z-T[b].z||(T[a].x+T[a].y)-(T[b].x+T[b].y)||T[a].x-T[b].x);
  for(const i of ordreDessin){
    const t=T[i],px=PAD+t.x/2*TW-t.z*EP,py=PAD+t.y/2*TH-t.z*EP,lib=libre(i);
    const g=el('g',{class:'mj-t','data-i':i,transform:`translate(${px} ${py})`,role:'img','aria-label':NOMS[t.f]+(lib?', libre':', bloquée')});
    g.append(el('rect',{x:EP,y:EP,width:56,height:76,rx:7,fill:'#2f7d5c'}),
      el('rect',{x:EP*.5,y:EP*.5,width:56,height:76,rx:7,fill:'#d8c9a3'}),
      el('rect',{x:0,y:0,width:56,height:76,rx:7,fill:i===sel?'#ffe08a':indice&&indice.includes(i)?'#bfe9ff':'#fbf6e9',stroke:i===sel?'#e0a100':'#b9a982','stroke-width':i===sel?2.5:1}),
      el('use',{href:'#mj-f'+t.f,x:0,y:0,width:56,height:76}));
    if(gris&&!lib&&!finie)g.append(el('rect',{x:0,y:0,width:56,height:76,rx:7,fill:'#1d2230',opacity:.22}));
    svg.append(g);
  }
}
const pairesLibres=()=>{
  const L=T.map((t,i)=>i).filter(libre),res=[];
  for(let a=0;a<L.length;a++)for(let b=a+1;b<L.length;b++)if(cleDe(T[L[a]].f)===cleDe(T[L[b]].f))res.push([L[a],L[b]]);
  return res;
};
const cleRec=()=>'ludo-mahjong-'+lay;
function record(){let r=null;try{r=JSON.parse(localStorage.getItem(cleRec()));}catch(e){}return r;}
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function compteurs(){
  const s=t0?Math.floor(((finie?finie:Date.now())-t0)/1000):0;
  $('mj-time').textContent=mmss(s);
}
function statut(msg){
  const reste=T.filter(t=>t.on).length,p=reste?pairesLibres().length:0;
  $('mj-reste').textContent=reste+' tuiles';
  $('mj-paires').textContent=p+(p>1?' paires jouables':' paire jouable');
  $('mj-undo').disabled=!pile.length||!!finie;
  let m=msg;
  if(!m){
    if(!reste)m='Partie gagnée ! Toutes les tuiles sont retirées.';
    else if(!p)m='Plus aucune paire libre : mélangez les tuiles ou annulez des coups.';
    else if(sel>=0)m='Choisissez la tuile identique ('+NOMS[T[sel].f]+').';
    else m=t0?'Retirez les tuiles par paires identiques.':'Touchez une tuile libre pour commencer.';
  }
  $('mj-status').textContent=m;
  const r=record();$('mj-best').textContent=r!=null?'Meilleur temps pour cette disposition : '+mmss(r):'';
  compteurs();
}
function retirer(a,b){
  T[a].on=false;T[b].on=false;pile.push([a,b]);sel=-1;indice=null;
  if(!T.some(t=>t.on)){
    finie=Date.now();clearInterval(timer);
    const s=Math.floor((finie-t0)/1000),r=record();
    if(!melanges&&(r==null||s<r))try{localStorage.setItem(cleRec(),JSON.stringify(s));}catch(e){}
    if(window.Profil)Profil.fin('mahjong','g',melanges?{}:{score:s,mieux:'bas',u:'s',niv:{tortue:'Tortue',pyramide:'Pyramide',temple:'Temple'}[lay]||lay});
  }
}
function toucher(i){
  if(finie||!T[i]||!T[i].on)return;
  if(!t0){t0=Date.now();clearInterval(timer);timer=setInterval(compteurs,1000);}
  if(!libre(i)){
    const g=svg.querySelector(`[data-i="${i}"]`);if(g){const r=g.querySelector('rect:nth-child(3)');r.classList.remove('mj-bad');void r.getBBox();r.classList.add('mj-bad');}
    statut('Cette tuile est bloquée : il faut d’abord dégager le dessus et un côté.');return;
  }
  if(sel===i){sel=-1;dessiner();statut();return;}
  if(sel>=0&&cleDe(T[sel].f)===cleDe(T[i].f)){retirer(sel,i);dessiner();statut();return;}
  sel=i;dessiner();statut();
}
function annuler(){
  if(!pile.length||finie)return;
  const[a,b]=pile.pop();T[a].on=true;T[b].on=true;sel=-1;indice=null;dessiner();statut();
}
function aide(){
  if(finie)return;
  const p=pairesLibres();if(!p.length){statut();return;}
  indice=p[Math.floor(Math.random()*p.length)];sel=-1;dessiner();statut('Indice : ces deux tuiles vont ensemble.');
  if(!t0){t0=Date.now();clearInterval(timer);timer=setInterval(compteurs,1000);}
}
svg.addEventListener('click',e=>{const g=e.target.closest('[data-i]');if(g)toucher(+g.dataset.i);});
$('mj-new').onclick=nouvelle;
$('mj-lay').onchange=nouvelle;
$('mj-undo').onclick=annuler;
$('mj-hint').onclick=aide;
$('mj-mix').onclick=melanger;
$('mj-gris').onchange=dessiner;
document.addEventListener('keydown',e=>{
  if(location.hash!=='#mahjong'||(e.target.closest&&e.target.closest('select,input,textarea')))return;
  if((e.ctrlKey||e.metaKey)&&e.key==='z'){annuler();e.preventDefault();}
  else if(e.key==='h'||e.key==='H'){aide();}
});
let started=false;
window.addEventListener('view',e=>{if(e.detail==='mahjong'&&!started){started=true;nouvelle();}});
if(location.hash.slice(1).split('/')[0]==='mahjong'){started=true;nouvelle();}
window.__mahjong={get T(){return T;},libre,toucher,pairesLibres,nouvelle,annuler,melanger};
}
