{
/* Échecs : contre l'ordinateur ou à deux sur le même écran.
   Échiquier : index 0..63, 0 = a8, 63 = h1 (rangée du haut d'abord).
   Pièces : majuscules blanches, minuscules noires (P C... en anglais en interne : P N B R Q K). */
const root=document.getElementById('ec-app');
root.innerHTML=`<div class="pz-wrap" style="--r:1">
  <div class="pz-board ec-board"><svg id="ec-svg" viewBox="0 0 800 800" role="img" aria-label="Échiquier"></svg>
    <div class="ec-promo" id="ec-promo" hidden><p>Promotion du pion :</p><div id="ec-promo-b"></div></div></div>
  <div class="pz-side">
    <div class="q-status" id="ec-status" aria-live="polite"></div>
    <div class="ec-taken" id="ec-taken"></div>
    <ol class="ec-moves" id="ec-moves"></ol>
    <div class="ctl"><button class="btn alt" id="ec-undo">Annuler<span class="pz-l"> le coup</span></button><button class="btn alt" id="ec-flip">Retourner</button><button class="btn" id="ec-new">Nouvelle<span class="pz-l"> partie</span></button></div>
    <div class="ctl pz-opts">
      <select id="ec-mode" aria-label="Adversaire"><option value="ia">Contre l'ordinateur</option><option value="duo">À deux sur cet écran</option><option value="diff">En différé, avec mon compte</option></select>
      <select id="ec-lvl" aria-label="Niveau de l'ordinateur"><option value="0">Ordinateur débutant</option><option value="1" selected>Ordinateur moyen</option><option value="2">Ordinateur fort</option></select>
      <select id="ec-col" aria-label="Votre couleur"><option value="w">Je joue les Blancs</option><option value="b">Je joue les Noirs</option></select>
    </div>
    <div id="ec-diff" hidden></div>
    <p class="q-legend">Touchez une pièce puis sa case d'arrivée (les cases possibles sont marquées d'un point). Pour roquer, déplacez le roi de deux cases.</p>
  </div>
</div>`;
const $=id=>document.getElementById(id);
const svg=$('ec-svg'),NS='http://www.w3.org/2000/svg';

/* ---------- règles ---------- */
const white=p=>p&&p===p.toUpperCase();
const colorOf=p=>p?(white(p)?'w':'b'):null;
const R=i=>i>>3,C=i=>i&7;
const N8=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const K8=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const DIAG=[[-1,-1],[-1,1],[1,-1],[1,1]],ORTH=[[-1,0],[1,0],[0,-1],[0,1]];
const sq=(r,c)=>r<0||r>7||c<0||c>7?-1:r*8+c;
const NAMES='abcdefgh';
const sqName=i=>NAMES[C(i)]+(8-R(i));
function startPos(){
  const b=Array(64).fill('');
  'rnbqkbnr'.split('').forEach((p,c)=>{b[c]=p;b[56+c]=p.toUpperCase();b[8+c]='p';b[48+c]='P';});
  return{b,t:'w',cr:'KQkq',ep:-1,hm:0,fm:1};
}
function attacked(b,i,by){
  const r=R(i),c=C(i),up=by==='w';
  const P=up?'P':'p',Nn=up?'N':'n',B=up?'B':'b',Rr=up?'R':'r',Q=up?'Q':'q',K=up?'K':'k';
  /* pions : un pion blanc attaque vers le haut, donc vient de la rangée du dessous */
  const pr=up?r+1:r-1;
  for(const dc of[-1,1]){const j=sq(pr,c+dc);if(j>=0&&b[j]===P)return true;}
  for(const[dr,dc]of N8){const j=sq(r+dr,c+dc);if(j>=0&&b[j]===Nn)return true;}
  for(const[dr,dc]of K8){const j=sq(r+dr,c+dc);if(j>=0&&b[j]===K)return true;}
  for(const[dr,dc]of DIAG){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p){if(p===B||p===Q)return true;break;}rr+=dr;cc+=dc;}}
  for(const[dr,dc]of ORTH){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p){if(p===Rr||p===Q)return true;break;}rr+=dr;cc+=dc;}}
  return false;
}
const kingSq=(b,col)=>b.indexOf(col==='w'?'K':'k');
const inCheck=(s,col)=>attacked(s.b,kingSq(s.b,col),col==='w'?'b':'w');
function pseudo(s,capsOnly){
  const b=s.b,me=s.t,out=[];
  const add=(f,t,x)=>out.push(Object.assign({f,t,p:b[f],x:b[t]},x));
  for(let i=0;i<64;i++){
    const p=b[i];if(!p||colorOf(p)!==me)continue;
    const r=R(i),c=C(i),k=p.toLowerCase();
    if(k==='p'){
      const d=me==='w'?-1:1,last=me==='w'?0:7,home=me==='w'?6:1;
      const one=sq(r+d,c);
      if(one>=0&&!b[one]&&!capsOnly){
        if(r+d===last)for(const q of'qrbn')add(i,one,{pr:me==='w'?q.toUpperCase():q});
        else{add(i,one);const two=sq(r+2*d,c);if(r===home&&!b[two])add(i,two,{dbl:1});}
      }
      for(const dc of[-1,1]){
        const t=sq(r+d,c+dc);if(t<0)continue;
        if(b[t]&&colorOf(b[t])!==me){if(r+d===last)for(const q of'qrbn')add(i,t,{pr:me==='w'?q.toUpperCase():q});else add(i,t);}
        else if(t===s.ep)add(i,t,{ep:1,x:me==='w'?'p':'P'});
      }
    }else if(k==='n'||k==='k'){
      for(const[dr,dc]of(k==='n'?N8:K8)){const t=sq(r+dr,c+dc);if(t>=0&&colorOf(b[t])!==me&&(!capsOnly||b[t]))add(i,t);}
      if(k==='k'&&!capsOnly){
        const row=me==='w'?7:0,opp=me==='w'?'b':'w',K=me==='w'?'K':'k',Q=me==='w'?'Q':'q';
        if(i===row*8+4&&!attacked(b,i,opp)){
          if(s.cr.includes(K)&&!b[i+1]&&!b[i+2]&&b[i+3]===(me==='w'?'R':'r')&&!attacked(b,i+1,opp)&&!attacked(b,i+2,opp))add(i,i+2,{ck:1});
          if(s.cr.includes(Q)&&!b[i-1]&&!b[i-2]&&!b[i-3]&&b[i-4]===(me==='w'?'R':'r')&&!attacked(b,i-1,opp)&&!attacked(b,i-2,opp))add(i,i-2,{cq:1});
        }
      }
    }else{
      const dirs=k==='b'?DIAG:k==='r'?ORTH:DIAG.concat(ORTH);
      for(const[dr,dc]of dirs){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const t=rr*8+cc;if(b[t]){if(colorOf(b[t])!==me)add(i,t);break;}if(!capsOnly)add(i,t);rr+=dr;cc+=dc;}}
    }
  }
  return out;
}
function make(s,m){
  const b=s.b.slice();
  b[m.t]=m.pr||b[m.f];b[m.f]='';
  if(m.ep)b[m.t+(s.t==='w'?8:-8)]='';
  if(m.ck){b[m.t-1]=b[m.t+1];b[m.t+1]='';}
  if(m.cq){b[m.t+1]=b[m.t-2];b[m.t-2]='';}
  let cr=s.cr;
  if(cr){
    const strip=(i)=>{if(i===60)cr=cr.replace(/[KQ]/g,'');if(i===4)cr=cr.replace(/[kq]/g,'');if(i===63)cr=cr.replace('K','');if(i===56)cr=cr.replace('Q','');if(i===7)cr=cr.replace('k','');if(i===0)cr=cr.replace('q','');};
    strip(m.f);strip(m.t);
  }
  const pawn=m.p==='P'||m.p==='p';
  return{b,t:s.t==='w'?'b':'w',cr,ep:m.dbl?(m.f+m.t)/2:-1,hm:pawn||m.x?0:s.hm+1,fm:s.fm+(s.t==='b'?1:0)};
}
function legal(s,capsOnly){return pseudo(s,capsOnly).filter(m=>!inCheck(make(s,m),s.t));}
const posKey=s=>s.b.map(p=>p||'.').join('')+s.t+s.cr+s.ep;
function insufficient(b){
  const pcs=[];for(let i=0;i<64;i++)if(b[i]&&b[i].toLowerCase()!=='k')pcs.push([b[i].toLowerCase(),(R(i)+C(i))&1]);
  if(!pcs.length)return true;
  if(pcs.length===1&&(pcs[0][0]==='b'||pcs[0][0]==='n'))return true;
  if(pcs.every(x=>x[0]==='b')&&pcs.every(x=>x[1]===pcs[0][1]))return true;
  return false;
}

/* notation algébrique française : R D T F C */
const FR={k:'R',q:'D',r:'T',b:'F',n:'C',p:''};
function san(s,m,all){
  let out;
  if(m.ck)out='O-O';else if(m.cq)out='O-O-O';
  else{
    const k=m.p.toLowerCase();out=FR[k];
    if(k==='p'){if(m.x)out+=NAMES[C(m.f)];}
    else{
      const twins=all.filter(o=>o!==m&&o.p===m.p&&o.t===m.t&&o.f!==m.f);
      if(twins.length){
        if(!twins.some(o=>C(o.f)===C(m.f)))out+=NAMES[C(m.f)];
        else if(!twins.some(o=>R(o.f)===R(m.f)))out+=(8-R(m.f));
        else out+=sqName(m.f);
      }
    }
    if(m.x)out+='x';
    out+=sqName(m.t);
    if(m.pr)out+='='+FR[m.pr.toLowerCase()];
  }
  const n=make(s,m);
  if(inCheck(n,n.t))out+=legal(n).length?'+':'#';
  return out;
}

/* ---------- ordinateur : alpha-bêta, quiescence, tables de position ---------- */
const VAL={p:100,n:320,b:330,r:500,q:900,k:0};
const PST={
p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
ke:[-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50]};
function evaluate(s){
  /* du point de vue du joueur au trait */
  let v=0,mat=0;
  for(let i=0;i<64;i++){const p=s.b[i];if(p&&p.toLowerCase()!=='k'&&p.toLowerCase()!=='p')mat+=VAL[p.toLowerCase()];}
  const end=mat<=2600;
  for(let i=0;i<64;i++){
    const p=s.b[i];if(!p)continue;
    const k=p.toLowerCase(),w=p!==k,idx=w?i:(7-R(i))*8+C(i);
    const t=k==='k'&&end?PST.ke:PST[k];
    const x=VAL[k]+t[idx];v+=w?x:-x;
  }
  return s.t==='w'?v:-v;
}
const MVV=m=>(m.x?VAL[m.x.toLowerCase()]*10-VAL[m.p.toLowerCase()]/10:0)+(m.pr?800:0);
let nodes,deadline,stop;
function quiesce(s,a,b,d){
  if(++nodes%1024===0&&Date.now()>deadline)stop=true;
  const stand=evaluate(s);
  if(stand>=b)return stand;if(stand>a)a=stand;
  if(d>6)return a;
  const ms=legal(s,true).sort((x,y)=>MVV(y)-MVV(x));
  for(const m of ms){
    const v=-quiesce(make(s,m),-b,-a,d+1);
    if(stop)return 0;
    if(v>=b)return v;if(v>a)a=v;
  }
  return a;
}
const KILL=[];
function search(s,depth,a,b,ply,reps){
  if(++nodes%1024===0&&Date.now()>deadline)stop=true;
  if(stop)return 0;
  if(ply&&(s.hm>=100||reps.has(posKey(s))))return 0;
  const chk=inCheck(s,s.t);
  if(depth<=0&&!chk)return quiesce(s,a,b,0);
  const ms=legal(s);
  if(!ms.length)return chk?-100000+ply:0;
  const kl=KILL[ply];
  ms.sort((x,y)=>(MVV(y)+(kl&&y.f===kl.f&&y.t===kl.t?50:0))-(MVV(x)+(kl&&x.f===kl.f&&x.t===kl.t?50:0)));
  let best=-Infinity;
  const k=posKey(s);reps.add(k);
  for(const m of ms){
    const v=-search(make(s,m),depth-1,-b,-a,ply+1,reps);
    if(stop)break;
    if(v>best)best=v;if(v>a)a=v;
    if(a>=b){if(!m.x)KILL[ply]=m;break;}
  }
  reps.delete(k);
  return best;
}
function aiMove(){
  const lvl=+$('ec-lvl').value,ms=legal(state);
  if(ms.length===1)return ms[0];
  const reps=new Set(history.map(h=>posKey(h.s)).concat([posKey(state)]));
  /* niveau débutant : note exacte de chaque coup à faible profondeur, puis choix au hasard parmi les coups corrects */
  if(lvl===0){
    deadline=Date.now()+1500;stop=false;nodes=0;
    const sc=ms.map(m=>[-search(make(state,m),1,-Infinity,Infinity,1,reps),m]).sort((x,y)=>y[0]-x[0]);
    const ok=sc.filter(x=>x[0]>=sc[0][0]-(Math.random()<.3?220:70));
    return ok[Math.random()*ok.length|0][1];
  }
  const maxD=lvl===1?3:8;deadline=Date.now()+(lvl===1?700:2200);
  let order=ms.slice().sort((x,y)=>MVV(y)-MVV(x)+Math.random()-.5),best=order[0];
  for(let d=1;d<=maxD;d++){
    nodes=0;stop=false;let a=-Infinity,bm=null;
    for(const m of order){
      const v=-search(make(state,m),d-1,-Infinity,-a,1,reps);
      if(stop)break;
      if(v>a){a=v;bm=m;}
    }
    if(stop){if(bm)best=bm;break;}
    best=bm||best;
    order=[best,...order.filter(m=>m!==best)];
    if(a>90000)break;
  }
  return best;
}

/* ---------- pièces dessinées (silhouettes originales) ---------- */
const BASE='M22 84h56v8H22z';
const SHAPE={
p:'<circle cx="50" cy="32" r="12"/><path d="M40 46h20l4 8h-6l5 24H37l5-24h-6z"/>',
r:'<path d="M28 18h9v7h8v-7h10v7h8v-7h9v17l-7 5v30l7 6H28l7-6V40l-7-5z"/>',
n:'<path d="M34 78c0-14 5-21 13-29c-7 3-13 7-18 5c-5-2-6-7-2-11c8-7 13-17 22-23l2-7l6 8c12 5 19 18 17 33l-3 24z"/><circle cx="50" cy="31" r="3" class="ec-eye"/>',
b:'<circle cx="50" cy="15" r="5"/><path d="M50 22c13 10 17 23 11 36H39c-6-13-2-26 11-36z"/><path d="M55 33l-9 12" class="ec-cut"/><path d="M38 58h24v6H38zM42 64h16l5 14H37z"/>',
q:'<circle cx="22" cy="28" r="5"/><circle cx="36" cy="18" r="5"/><circle cx="50" cy="14" r="5"/><circle cx="64" cy="18" r="5"/><circle cx="78" cy="28" r="5"/><path d="M22 30l9 18l5-28l7 24l7-28l7 28l7-24l5 28l9-18l-12 40H34z"/><path d="M33 70h34v8H33z"/>',
k:'<path d="M46 4h8v8h8v7h-8v8h-8v-8h-8v-7h8z"/><path d="M50 30c-10-8-26-4-24 10c1 8 6 16 8 30h32c2-14 7-22 8-30c2-14-14-18-24-10z"/><path d="M33 70h34v8H33z"/>'};
const pieceSVG=(p,x,y,sz)=>{const w=white(p);return `<g transform="translate(${x} ${y}) scale(${sz/100})" class="ec-pc ${w?'w':'k'}">${SHAPE[p.toLowerCase()]}<path d="${BASE}"/></g>`;};

/* ---------- interface ---------- */
let state,history,sel=-1,flipped=false,gen=0,over=null,pending=null,D=null;
const isAI=()=>$('ec-mode').value==='ia';
const isDiff=()=>$('ec-mode').value==='diff';
const partie=()=>isDiff()&&D&&D.partie;
/* en différé : la place « premier » a les Blancs */
const placeDe=col=>{const P=partie();return col==='w'?P.premier:1-P.premier;};
const maCouleur=()=>{const P=partie();return P&&P.place!=null?(P.place===P.premier?'w':'b'):null;};
const humanCol=()=>isDiff()?maCouleur():$('ec-col').value;
const humanTurn=()=>isDiff()?!!(D&&D.monTour()&&state.t===maCouleur()):!isAI()||state.t===humanCol();
const aiTurn=()=>isAI()&&state.t!==humanCol();
const nomCol=col=>{const P=partie();if(!P)return col==='w'?'Blancs':'Noirs';const pl=placeDe(col);return pl===P.place?'Vous':(P.joueurs[pl]||{}).nom||'?';};
const CS=100;
function view(i){const r=R(i),c=C(i);return flipped?[(7-c)*CS,(7-r)*CS]:[c*CS,r*CS];}
function draw(){
  const last=history.length?history[history.length-1].m:null;
  const targets=sel>=0?legal(state).filter(m=>m.f===sel):[];
  const chk=inCheck(state,state.t)?kingSq(state.b,state.t):-1;
  let h='';
  for(let i=0;i<64;i++){
    const[x,y]=view(i),dark=(R(i)+C(i))&1;
    h+=`<rect x="${x}" y="${y}" width="${CS}" height="${CS}" fill="${dark?'#7d9b76':'#eef0d8'}"/>`;
    if(last&&(i===last.f||i===last.t))h+=`<rect x="${x}" y="${y}" width="${CS}" height="${CS}" fill="#f6d36a" opacity=".55"/>`;
    if(i===sel)h+=`<rect x="${x}" y="${y}" width="${CS}" height="${CS}" fill="#f2a541" opacity=".7"/>`;
    if(i===chk)h+=`<rect x="${x}" y="${y}" width="${CS}" height="${CS}" fill="url(#ec-chk)"/>`;
  }
  /* coordonnées */
  for(let k=0;k<8;k++){
    const file=flipped?7-k:k,rank=flipped?k+1:8-k;
    h+=`<text x="${k*CS+CS-6}" y="${8*CS-7}" class="ec-co" text-anchor="end" fill="${(7+file)&1?'#eef0d8':'#7d9b76'}">${NAMES[file]}</text>`;
    h+=`<text x="5" y="${k*CS+19}" class="ec-co" fill="${(k+(flipped?7:0))&1?'#eef0d8':'#7d9b76'}">${rank}</text>`;
  }
  for(let i=0;i<64;i++)if(state.b[i]){const[x,y]=view(i);h+=pieceSVG(state.b[i],x+4,y+2,92);}
  for(const m of targets){const[x,y]=view(m.t);h+=state.b[m.t]||m.ep?`<circle cx="${x+50}" cy="${y+50}" r="44" fill="none" stroke="#1d3b2a" stroke-opacity=".45" stroke-width="7"/>`:`<circle cx="${x+50}" cy="${y+50}" r="14" fill="#1d3b2a" fill-opacity=".4"/>`;}
  svg.innerHTML='<defs><radialGradient id="ec-chk"><stop offset="0" stop-color="#ff2d2d"/><stop offset=".55" stop-color="#ff2d2d" stop-opacity=".6"/><stop offset="1" stop-color="#ff2d2d" stop-opacity="0"/></radialGradient></defs>'+h;
}
const VALS={p:1,n:3,b:3,r:5,q:9};
function status(){
  const s=$('ec-status'),col=c=>c==='w'?'Blancs':'Noirs';
  const P=partie();
  $('ec-undo').hidden=isDiff();$('ec-new').disabled=!!P;
  if(isDiff()&&!P)s.textContent='Choisissez une partie ci-dessous, ou lancez-en une.';
  else if(over)s.textContent=over;
  else if(P&&P.etat==='attente')s.textContent='En attente d’un adversaire…';
  else if(P&&P.etat==='finie')s.textContent=P.resultat?P.resultat.texte:'Partie terminée.';
  else if(P){const c=inCheck(state,state.t)?' : échec au roi !':'.';s.textContent=(humanTurn()?'À vous de jouer':'Au tour de '+nomCol(state.t)+' ('+col(state.t)+')')+c;}
  else if(isAI()&&!humanTurn())s.textContent='L’ordinateur réfléchit…';
  else s.textContent=(isAI()?'À vous de jouer':'Au tour des '+col(state.t))+(inCheck(state,state.t)?' : échec au roi !':'.');
  /* coups joués */
  const ol=$('ec-moves');let li='';
  for(let i=0;i<history.length;i++){
    const h=history[i];
    if(h.s.t==='w'||i===0)li+=`<li value="${h.s.fm}">${h.s.t==='b'?'… ':''}`;
    li+=`<span>${h.san}</span> `;
    if(h.s.t==='b'||i===history.length-1)li+='</li>';
  }
  ol.innerHTML=li;ol.scrollTop=ol.scrollHeight;ol.scrollLeft=ol.scrollWidth;
  /* pièces prises */
  const cnt={};for(const p of state.b)if(p)cnt[p]=(cnt[p]||0)+1;
  const full={p:8,n:2,b:2,r:2,q:1};let mat=0;
  const row=col=>{let o='';for(const k of['q','r','b','n','p']){const p=col==='w'?k.toUpperCase():k;const lost=Math.max(0,full[k]-(cnt[p]||0));for(let j=0;j<lost;j++)o+=`<svg viewBox="0 0 100 100">${pieceSVG(p,0,0,100)}</svg>`;mat+=(col==='w'?-1:1)*lost*VALS[k];}return o;};
  const lw=row('w'),lb=row('b');
  $('ec-taken').innerHTML=`<div>${lb}${mat>0?`<b>+${mat}</b>`:''}</div><div>${lw}${mat<0?`<b>+${-mat}</b>`:''}</div>`;
  $('ec-lvl').hidden=$('ec-col').hidden=!isAI();
}
function finish(){
  const ms=legal(state),chk=inCheck(state,state.t);
  over=null;
  if(!ms.length)over=chk?'Échec et mat ! '+(partie()?(nomCol(state.t==='w'?'b':'w')==='Vous'?'Vous gagnez !':nomCol(state.t==='w'?'b':'w')+' gagne.'):isAI()?(state.t===humanCol()?'L’ordinateur gagne.':'Vous gagnez !'):'Les '+(state.t==='w'?'Noirs':'Blancs')+' gagnent.'):'Pat : la partie est nulle.';
  else if(state.hm>=100)over='Partie nulle : cinquante coups sans prise ni mouvement de pion.';
  else if(insufficient(state.b))over='Partie nulle : il ne reste pas assez de pièces pour mater.';
  else{const k=posKey(state);if(history.filter(h=>posKey(h.s)===k).length>=2)over='Partie nulle : la même position est revenue trois fois.';}
}
function doMove(m,recu){
  const all=legal(state);
  history.push({s:state,m,san:san(state,m,all)});
  state=make(state,m);sel=-1;finish();
  if(!recu&&partie())envoyerDiff(m);
  draw();status();next();
  if(over&&window.Profil){
    const mat=!legal(state).length&&inCheck(state,state.t),gc=state.t==='w'?'b':'w',moi=partie()||isAI()?humanCol():null;
    Profil.fin('echecs',!moi?null:!mat?'n':gc===moi?'g':'p',{cle:partie()?'d'+partie().id:null});
  }
  /* tournoi de la soirée : résultat de la partie */
  if(over&&window.Tournoi){const mat=!legal(state).length&&inCheck(state,state.t);
    Tournoi.signaler('echecs',{places:['w','b'].map(c=>({nom:c==='w'?'Blancs':'Noirs',ia:isAI()&&c!==humanCol()})),gagnant:mat?(state.t==='w'?1:0):-1,texte:over});}
}
/* en différé : le coup part au serveur avec le tour suivant et, s'il y a lieu, le résultat */
function envoyerDiff(m){
  const P=partie(),d={f:m.f,t:m.t};if(m.pr)d.pr=m.pr;
  const suite={tour:placeDe(state.t)};
  if(over){
    const mat=!legal(state).length&&inCheck(state,state.t);
    const g=mat?placeDe(state.t==='w'?'b':'w'):-1;
    suite.fin={gagnant:g,texte:mat?'Échec et mat : '+((P.joueurs[g]||{}).nom||'?')+' gagne.':over};
  }
  D.envoyer(d,suite);
}
function coupRecu(d){
  if(over)return;
  const m=legal(state).find(x=>x.f===d.f&&x.t===d.t&&(x.pr||'')===(d.pr||''));
  if(m)doMove(m,true);else console.warn('Coup refusé',d);
}
function next(){
  if(over||!aiTurn())return;
  const my=++gen;
  setTimeout(()=>{if(my!==gen||over)return;const m=aiMove();if(my!==gen)return;doMove(m);},60);
}
function choosePromo(cands){
  const box=$('ec-promo'),b=$('ec-promo-b');
  b.innerHTML='';
  for(const m of cands){
    const bt=document.createElement('button');bt.type='button';bt.title={q:'Dame',r:'Tour',b:'Fou',n:'Cavalier'}[m.pr.toLowerCase()];
    bt.innerHTML=`<svg viewBox="0 0 100 100">${pieceSVG(m.pr,0,0,100)}</svg>`;
    bt.onclick=()=>{box.hidden=true;pending=null;doMove(m);};
    b.append(bt);
  }
  box.hidden=false;pending=cands;
}
function clickSq(i){
  if(over||!humanTurn()||pending)return;
  const p=state.b[i];
  if(sel>=0){
    const ms=legal(state).filter(m=>m.f===sel&&m.t===i);
    if(ms.length){if(ms.length>1)choosePromo(ms);else doMove(ms[0]);return;}
  }
  sel=p&&colorOf(p)===state.t&&sel!==i?i:-1;draw();
}
const sqAt=e=>{const m=svg.getScreenCTM();if(!m)return -1;const x=(e.clientX-m.e)/m.a,y=(e.clientY-m.f)/m.d;let c=Math.floor(x/CS),r=Math.floor(y/CS);if(c<0||c>7||r<0||r>7)return -1;if(flipped){c=7-c;r=7-r;}return r*8+c;};
svg.addEventListener('click',e=>{const i=sqAt(e);if(i>=0)clickSq(i);});
function newGame(){
  gen++;state=startPos();history=[];sel=-1;over=null;pending=null;$('ec-promo').hidden=true;
  flipped=(isAI()||isDiff())&&humanCol()==='b';
  draw();status();next();
}
function undo(){
  if(!history.length)return;
  gen++;$('ec-promo').hidden=true;pending=null;
  let h=history.pop();
  if(isAI())while(history.length&&h.s.t!==humanCol())h=history.pop();
  state=h.s;sel=-1;over=null;
  draw();status();next();
}
$('ec-new').onclick=newGame;$('ec-undo').onclick=undo;
$('ec-flip').onclick=()=>{flipped=!flipped;draw();};
for(const id of['ec-mode','ec-col'])$(id).onchange=newGame;
let started=false;
/* ---------- En différé (compte joueur) ---------- */
D=Comptes.differe($('ec-mode'),$('ec-diff'),{vue:'echecs',
  opts:()=>({}),
  charger:()=>{started=true;newGame();},
  coup:d=>coupRecu(d),
  maj:()=>{draw();status();}
});
window.addEventListener('view',e=>{if(e.detail==='echecs'&&!started){started=true;newGame();}});
if(location.hash.slice(1).split('/')[0]==='echecs'){started=true;newGame();}
window.__echecs={legal,make,startPos,san,inCheck,evaluate,search,get state(){return state;},set state(v){state=v;},aiMove,sqName};
}
