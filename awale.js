{
/* Awalé (règles abapa) : contre l'ordinateur ou à deux sur le même écran.
   Cases 0 à 5 : rangée du joueur Sud (de gauche à droite) ; 6 à 11 : rangée Nord (de droite à gauche).
   On sème dans le sens des index croissants, c'est-à-dire dans le sens inverse des aiguilles d'une montre. */
const root=document.getElementById('aw-app');
root.innerHTML=`<div class="pz-wrap pz-col" style="--r:${880/360}">
  <div class="pz-board"><svg id="aw-svg" viewBox="0 0 880 360" role="img" aria-label="Tablier d'awalé"></svg></div>
  <div class="pz-side">
    <div class="q-status" id="aw-status" aria-live="polite"></div>
    <div class="pz-score" id="aw-score"></div>
    <div class="ctl"><button class="btn alt" id="aw-undo">Annuler<span class="pz-l"> le coup</span></button><button class="btn" id="aw-new">Nouvelle<span class="pz-l"> partie</span></button></div>
    <div class="ctl pz-opts">
      <select id="aw-mode" aria-label="Adversaire"><option value="ia">Contre l'ordinateur</option><option value="duo">À deux sur cet écran</option></select>
      <select id="aw-lvl" aria-label="Niveau de l'ordinateur"><option value="0">Ordinateur débutant</option><option value="1" selected>Ordinateur moyen</option><option value="2">Ordinateur expert</option></select>
      <select id="aw-first" aria-label="Qui commence"><option value="0">Je commence</option><option value="1">L'ordinateur commence</option></select>
    </div>
    <p class="q-legend">Vous jouez la rangée du bas. Touchez une de vos cases : ses graines sont semées une à une vers la droite, puis dans la rangée d'en face. Le grenier de chaque joueur est à sa droite.</p>
  </div>
</div>`;
const $=id=>document.getElementById(id);
const svg=$('aw-svg'),NS='http://www.w3.org/2000/svg';

/* ---------- règles ---------- */
const side=(p,i)=>p===0?i<6:i>=6;
const sum=(s,p)=>{let t=0;for(let i=p*6;i<p*6+6;i++)t+=s[i];return t;};
/* joue la case i pour le joueur p ; renvoie le nouvel état, la suite des cases semées et les cases prises */
function sow(st,i){
  const s=st.s.slice(),p=st.p,path=[];let n=s[i],k=i;s[i]=0;
  while(n){k=(k+1)%12;if(k===i)continue;s[k]++;n--;path.push(k);}
  let taken=[],gain=0;
  if(!side(p,k)&&(s[k]===2||s[k]===3)){
    let j=k;const t=[];
    while(!side(p,j)&&(s[j]===2||s[j]===3)){t.push(j);j=(j+11)%12;}
    const left=sum(s,1-p)-t.reduce((a,x)=>a+s[x],0);
    if(left>0){taken=t;for(const x of t){gain+=s[x];s[x]=0;}} /* grand chelem : prise annulée */
  }
  const g=st.g.slice();g[p]+=gain;
  return{st:{s,g,p:1-p},path,taken,gain};
}
function moves(st){
  const p=st.p,own=[];for(let i=p*6;i<p*6+6;i++)if(st.s[i])own.push(i);
  if(sum(st.s,1-p)>0)return own;
  /* l'adversaire n'a plus de graines : il faut le nourrir */
  return own.filter(i=>sow(st,i).st.s.slice((1-p)*6,(1-p)*6+6).some(x=>x));
}
/* fin de partie : renvoie null ou {g:[a,b]} avec les graines restantes ramassées */
function ending(st,rep){
  if(st.g[0]>24||st.g[1]>24||(st.g[0]===24&&st.g[1]===24))return{g:st.g.slice(),why:''};
  if(!moves(st).length){
    /* le joueur au trait ne peut pas jouer (ou ne peut pas nourrir) : chacun ramasse ses graines */
    const g=[st.g[0]+sum(st.s,0),st.g[1]+sum(st.s,1)];
    return{g,why:sum(st.s,st.p)?'Impossible de nourrir l’adversaire : chacun ramasse les graines de son camp.':'Plus aucune graine à jouer : chacun ramasse les graines de son camp.'};
  }
  if(rep){const g=[st.g[0]+sum(st.s,0),st.g[1]+sum(st.s,1)];return{g,why:'Les graines tournent en rond : chacun ramasse celles de son camp.'};}
  return null;
}

/* ---------- ordinateur ---------- */
let nodes,deadline,stop;
function search(st,d,a,b){
  if(++nodes%2048===0&&Date.now()>deadline)stop=true;
  if(stop)return 0;
  const me=st.p;
  if(st.g[me]>24)return 1000;if(st.g[1-me]>24)return -1000;
  const ms=moves(st);
  if(!ms.length)return (st.g[me]+sum(st.s,me))-(st.g[1-me]+sum(st.s,1-me))>0?900:-900;
  if(d===0)return (st.g[me]-st.g[1-me])*10+mob(st);
  let best=-Infinity;
  for(const m of ms){
    const v=-search(sow(st,m).st,d-1,-b,-a);
    if(stop)return 0;
    if(v>best)best=v;if(v>a)a=v;if(a>=b)break;
  }
  return best;
}
/* petites préférences : garder des graines chez soi, des cases vides adverses, un gros tas (krou) */
function mob(st){
  const me=st.p;let v=0;
  for(let i=0;i<12;i++){const n=st.s[i];if(side(me,i)){v+=n>=12?3:0;}else if(n===1||n===2)v-=1;}
  return v;
}
function aiMove(){
  const lvl=+$('aw-lvl').value,ms=moves(state);
  if(lvl===0&&Math.random()<.4)return ms[Math.random()*ms.length|0];
  const maxD=[2,6,16][lvl];deadline=Date.now()+[100,500,1500][lvl];
  let best=ms[0];
  for(let d=1;d<=maxD;d++){
    nodes=0;stop=false;let a=-Infinity,bv=-Infinity,bm=null;
    for(const m of[best,...ms.filter(x=>x!==best)]){
      const v=-search(sow(state,m).st,d-1,-Infinity,-a);
      if(stop)break;
      if(v>bv){bv=v;bm=m;}if(v>a)a=v;
    }
    if(stop)break;best=bm;if(Math.abs(bv)>=900)break;
  }
  return best;
}

/* ---------- dessin ---------- */
const PX=[],PY=[];
for(let i=0;i<6;i++){PX[i]=170+i*108;PY[i]=258;PX[11-i]=170+i*108;PY[11-i]=104;}
/* positions des graines dans une case : spirale déterministe */
const SEED=[];for(let k=0;k<40;k++){const a=k*2.4,r=k?7+Math.sqrt(k)*7.4:0;SEED.push([Math.cos(a)*r,Math.sin(a)*r*.92]);}
const TINT=['#6b4a2b','#7a5533','#5d3f24','#83603c'];
const el=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e;};
function seeds(gp,n,x,y,max){
  const m=Math.min(n,max);
  for(let k=0;k<m;k++){const[dx,dy]=SEED[k];gp.append(el('ellipse',{cx:x+dx,cy:y+dy,rx:8.6,ry:6.6,fill:TINT[k%4],stroke:'#2e1d0e','stroke-width':1,transform:`rotate(${k*47%180} ${x+dx} ${y+dy})`}));}
}
function draw(s,g,opt={}){
  svg.textContent='';
  svg.append(el('rect',{x:8,y:20,width:864,height:320,rx:150,fill:'#5a3a1f'}));
  svg.append(el('rect',{x:16,y:26,width:848,height:304,rx:144,fill:'#a8743f'}));
  svg.append(el('rect',{x:16,y:26,width:848,height:304,rx:144,fill:'none',stroke:'#c99560','stroke-width':3,opacity:.6}));
  svg.append(el('line',{x1:120,y1:181,x2:760,y2:181,stroke:'#8a5c30','stroke-width':3,'stroke-linecap':'round'}));
  /* greniers : Nord à gauche, Sud à droite (chacun à sa droite) */
  const store=(p,x)=>{
    svg.append(el('ellipse',{cx:x,cy:181,rx:46,ry:118,fill:'#7a4f28'}));
    svg.append(el('ellipse',{cx:x,cy:185,rx:40,ry:110,fill:'#5e3b1d'}));
    const gp=el('g',{transform:`translate(${x} 0) scale(.62 1) translate(${-x} 0)`});seeds(gp,Math.min(g[p],10),x,112,10);seeds(gp,Math.min(Math.max(0,g[p]-10),10),x,250,10);svg.append(gp);
    const t=el('text',{x,y:192,'text-anchor':'middle',class:'aw-n aw-g'});t.textContent=g[p];svg.append(t);
  };
  store(1,68);store(0,812);
  const can=opt.can||[];
  for(let i=0;i<12;i++){
    const x=PX[i],y=PY[i],gp=el('g',{'data-i':i,class:can.includes(i)?'aw-pit can':'aw-pit'});
    gp.append(el('circle',{cx:x,cy:y+4,r:48,fill:'#7a4f28'}));
    gp.append(el('circle',{cx:x,cy:y+6,r:43,fill:opt.hot===i?'#8d5c2c':'#5e3b1d',class:'aw-hole'}));
    if(opt.taken&&opt.taken.includes(i))gp.append(el('circle',{cx:x,cy:y+6,r:46,fill:'none',stroke:'#ffd23f','stroke-width':5}));
    if(opt.last===i)gp.append(el('circle',{cx:x,cy:y+6,r:46,fill:'none',stroke:'#fff8','stroke-width':3}));
    seeds(gp,s[i],x,y+6,24);
    svg.append(gp);
    const t=el('text',{x,y:i<6?y+70:y-52,'text-anchor':'middle',class:'aw-n'});t.textContent=s[i];svg.append(t);
  }
}

/* ---------- partie ---------- */
let state,hist,over,busy=false,gen=0,seen,score=[0,0,0];
const isAI=()=>$('aw-mode').value==='ia';
const humanP=()=>isAI()?0:-1;
const aiP=()=>isAI()?1:-1;
const NAME=['Sud','Nord'];
const who=p=>isAI()?(p===0?'Vous':'L’ordinateur'):NAME[p];
const keyOf=st=>st.s.join(',')+'|'+st.p;
function show(opt={}){
  const can=over||busy||(isAI()&&state.p!==humanP())?[]:moves(state);
  draw(opt.s||state.s,opt.g||state.g,{...opt,can});
  const s=$('aw-status');
  if(over){
    const[a,b]=over.g;s.textContent=(a===b?'Égalité, '+a+' à '+b+'.':(a>b?(isAI()?'Vous gagnez':'Sud gagne'):(isAI()?'L’ordinateur gagne':'Nord gagne'))+', '+Math.max(a,b)+' à '+Math.min(a,b)+'.')+(over.why?' '+over.why:'');
  }else if(busy&&opt.msg)s.textContent=opt.msg;
  else if(isAI())s.textContent=state.p===0?'À vous : choisissez une case de la rangée du bas.':'L’ordinateur réfléchit…';
  else s.textContent='Au tour de '+NAME[state.p]+' ('+(state.p===0?'rangée du bas':'rangée du haut')+').';
  const feed=!over&&sum(state.s,1-state.p)===0;
  if(feed&&!busy)s.textContent+=' L’adversaire n’a plus de graines : il faut lui en donner.';
  $('aw-score').innerHTML=[0,1].map(p=>`<div class="pz-pl${!over&&state.p===p?' on':''}"><span class="pz-dot" style="background:${p?'#3a2412':'#c99560'}"></span><span>${who(p)} <small>(${p?'haut':'bas'})</small></span><b>${state.g[p]} <small>graines</small></b></div>`).join('')
    +(score[0]+score[1]+score[2]?`<p class="pz-tot">Parties : ${who(0)} ${score[0]} · ${who(1)} ${score[1]}${score[2]?' · nulles '+score[2]:''}</p>`:'');
  $('aw-lvl').hidden=$('aw-first').hidden=!isAI();
}
function play(i){
  if(over||busy||!moves(state).includes(i))return;
  const res=sow(state,i),my=++gen;
  hist.push(state);busy=true;
  /* animation : une graine par case */
  const s=state.s.slice(),g=state.g.slice(),n=s[i];s[i]=0;let k=0;
  const step=()=>{
    if(my!==gen)return;
    if(k<res.path.length){s[res.path[k]]++;show({s,g,hot:i,last:res.path[k],msg:who(state.p)+' sème '+n+' graine'+(n>1?'s':'')+'.'});k++;setTimeout(step,res.path.length>14?70:130);return;}
    if(res.taken.length){show({s,g,taken:res.taken,last:res.path[res.path.length-1],msg:who(state.p)+' prend '+res.gain+' graine'+(res.gain>1?'s':'')+'.'});setTimeout(fin,650);}
    else fin();
  };
  const fin=()=>{
    if(my!==gen)return;
    state=res.st;busy=false;
    const key=keyOf(state);seen[key]=(seen[key]||0)+1;
    over=ending(state,seen[key]>=3);
    if(over){const[a,b]=over.g;score[a>b?0:b>a?1:2]++;if(window.Profil)Profil.duel('awale',[who(0),who(1)],a>b?0:b>a?1:-1,{score:isAI()?a:undefined,u:'graines'});}
    show({last:res.path[res.path.length-1],taken:res.taken});next();
    /* tournoi de la soirée : résultat de la partie (graines prises) */
    if(over&&window.Tournoi)Tournoi.signaler('awale',{places:[{nom:isAI()?'Vous':'Sud',score:over.g[0]},{nom:isAI()?'Ordinateur':'Nord',score:over.g[1],ia:isAI()}]});
  };
  step();
}
function next(){
  if(over||state.p!==aiP())return;
  const my=gen;
  setTimeout(()=>{if(my!==gen||over)return;play(aiMove());},350);
}
function newGame(){
  gen++;busy=false;over=null;hist=[];seen={};
  state={s:Array(12).fill(4),g:[0,0],p:isAI()?+$('aw-first').value:0};
  show();next();
}
function undo(){
  if(!hist.length)return;
  gen++;busy=false;
  if(over){const[a,b]=over.g;score[a>b?0:b>a?1:2]--;}
  over=null;
  state=hist.pop();
  if(isAI())while(hist.length&&state.p!==humanP())state=hist.pop();
  if(isAI()&&state.p!==humanP()){show();next();return;}
  show();
}
svg.addEventListener('click',e=>{const p=e.target.closest('[data-i]');if(p&&!(isAI()&&state.p!==humanP()))play(+p.dataset.i);});
$('aw-new').onclick=newGame;$('aw-undo').onclick=undo;
for(const id of['aw-mode','aw-lvl','aw-first'])$(id).onchange=()=>{if(id==='aw-mode')score=[0,0,0];newGame();};
let started=false;
window.addEventListener('view',e=>{if(e.detail==='awale'&&!started){started=true;newGame();}});
if(location.hash.slice(1).split('/')[0]==='awale'){started=true;newGame();}
}
