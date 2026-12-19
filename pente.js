{
/* Galets : version originale sur les règles d'alignement et de capture de Pente.
   Joueur 1 = premier galet de la paire de couleurs choisie (commence), joueur 2 = second. */
/* Paires de couleurs : [nom, clair, moyen, foncé, point du dernier coup] pour chaque joueur */
const PAIRES=[
  {id:'terre',nom:'Terre cuite et ivoire',g:[['terre cuite','#ee8a6c','#d0573a','#9c3a22','#fff'],['ivoire','#ffffff','#f1e9da','#c9bb9f','#d0573a']]},
  {id:'nb',nom:'Noir et blanc',g:[['noirs','#6b6f78','#2b2e35','#0c0d10','#fff'],['blancs','#ffffff','#eceef2','#b8bcc6','#2b2e35']]},
  {id:'br',nom:'Bleu et rouge',g:[['bleus','#7fb2f0','#2f6fd0','#1b3f86','#fff'],['rouges','#f58a8a','#d23535','#861b1b','#fff']]},
  {id:'vo',nom:'Vert et orange',g:[['verts','#8fdc8f','#2f9d4a','#17602b','#fff'],['orange','#ffc27a','#f08a1c','#a55508','#fff']]},
  {id:'vj',nom:'Violet et jaune',g:[['violets','#c39cf0','#7b45c9','#46207f','#fff'],['jaunes','#fff3a0','#f2cf2a','#a88a0a','#46207f']]},
  {id:'ts',nom:'Turquoise et rose',g:[['turquoise','#8fe6e0','#1fa8a0','#0d625d','#fff'],['roses','#ffc0dc','#ec5c9c','#9c2560','#fff']]}
];
const CLE_COUL='ludo-galets-couleurs';
let paire=PAIRES.find(x=>x.id===(()=>{try{return localStorage.getItem(CLE_COUL)}catch(e){return null}})())||PAIRES[0];
const coul=p=>paire.g[p-1][0];
const DIRS=[[1,0],[0,1],[1,1],[1,-1]];
const DIR8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]];
const root=document.getElementById('p-app');
root.innerHTML=`<div class="p-wrap">
  <div class="p-board"><svg id="p-svg" role="img" aria-label="Plateau de Galets"></svg></div>
  <div class="p-side">
    <div class="q-status" id="p-status" aria-live="polite"></div>
    <div class="p-caps">
      <div><span class="p-dot p1"></span><b id="p-n1">Vous</b><div class="p-row" id="p-c1"></div></div>
      <div><span class="p-dot p2"></span><b id="p-n2">L’ordinateur</b><div class="p-row" id="p-c2"></div></div>
    </div>
    <p class="q-legend">Chaque ligne montre les paires capturées : cinq paires gagnent la partie.</p>
    <div class="ctl">
      <select id="p-mode" aria-label="Adversaire"><option value="ia">Contre l'ordinateur</option><option value="duo">À deux sur cet écran</option><option value="net">À distance, chacun son appareil</option></select>
      <select id="p-size" aria-label="Taille du plateau"><option value="19">Plateau 19 × 19</option><option value="13">Plateau 13 × 13</option></select>
      <label class="chk"><input type="checkbox" id="p-tour" checked> Règle du tournoi</label>
    </div>
    <div class="ctl p-pal" role="radiogroup" aria-label="Couleurs des galets">${PAIRES.map(x=>`<button type="button" class="p-pal-b" role="radio" data-pal="${x.id}" title="${x.nom}" aria-label="${x.nom}"><i style="--a:${x.g[0][1]};--b:${x.g[0][2]};--c:${x.g[0][3]}"></i><i style="--a:${x.g[1][1]};--b:${x.g[1][2]};--c:${x.g[1][3]}"></i></button>`).join('')}</div>
    <div class="ctl" style="margin-top:10px">
      <button class="btn alt" id="p-undo">Annuler un coup</button>
      <button class="btn" id="p-new">Nouvelle partie</button>
    </div>
    <div id="p-net" hidden></div>
  </div></div>`;
const $=id=>document.getElementById(id);
let S,hist=[],net=null,premier=0; // premier : place (0 ou 1) qui joue terre cuite à distance
const salle=()=>S&&S.mode==='net'&&net&&net.salle;
const placeDe=p=>p===1?premier:1-premier;
const bloque=()=>{if(S.mode!=='net')return false;const s=salle();return !s||!s.pret||placeDe(S.turn)!==s.place;};
const at=(x,y)=>x<0||y<0||x>=S.n||y>=S.n?-1:S.g[y*S.n+x];
const names=()=>{const s=salle();if(s)return ['',...[1,2].map(p=>placeDe(p)===s.place?'Vous':s.nom(placeDe(p)))];return S.mode==='ia'?['','Vous','L’ordinateur']:['','Galets '+coul(1),'Galets '+coul(2)];};
const isAI=()=>S.mode==='ia'&&S.turn===2&&!S.over;
function fresh(o){o=o||{};const n=o.n||+$('p-size').value;S={n,g:new Int8Array(n*n),turn:1,caps:[0,0,0],moves:0,p1moves:0,over:false,win:null,last:-1,lastCap:[],mode:$('p-mode').value,tour:'tour' in o?!!o.tour:$('p-tour').checked};hist=[];}
const c=()=>(S.n-1)/2;
function allowed(x,y){
  if(at(x,y)!==0)return false;
  if(S.moves===0)return x===c()&&y===c();
  if(S.tour&&S.turn===1&&S.p1moves===1)return Math.max(Math.abs(x-c()),Math.abs(y-c()))>=3;
  return true;
}
function capturesAt(x,y,p){const o=3-p,res=[];for(const [dx,dy] of DIR8)if(at(x+dx,y+dy)===o&&at(x+2*dx,y+2*dy)===o&&at(x+3*dx,y+3*dy)===p)res.push([x+dx,y+dy],[x+2*dx,y+2*dy]);return res;}
function fiveFrom(x,y,p){
  for(const [dx,dy] of DIRS){
    const line=[[x,y]];
    for(let k=1;at(x+k*dx,y+k*dy)===p;k++)line.push([x+k*dx,y+k*dy]);
    for(let k=1;at(x-k*dx,y-k*dy)===p;k++)line.push([x-k*dx,y-k*dy]);
    if(line.length>=5)return line;
  }
  return null;
}
function play(x,y){
  if(S.over||!allowed(x,y))return false;
  hist.push(JSON.stringify({...S,g:Array.from(S.g)}));
  const p=S.turn;
  S.g[y*S.n+x]=p;
  const cap=capturesAt(x,y,p);
  for(const [a,b] of cap)S.g[b*S.n+a]=0;
  S.caps[p]+=cap.length/2;S.lastCap=cap;S.last=y*S.n+x;
  S.moves++;if(p===1)S.p1moves++;
  const five=fiveFrom(x,y,p);
  if(five){S.over=true;S.win={p,line:five,how:'cinq'};}
  else if(S.caps[p]>=5){S.over=true;S.win={p,how:'paires'};}
  else if(S.moves>=S.n*S.n){S.over=true;}
  else S.turn=3-p;
  render();
  if(S.over&&window.Profil)Profil.duel('pente',names(),S.win?S.win.p:-1);
  if(isAI())setTimeout(aiMove,420);
  return true;
}
/* ---------- IA ---------- */
function lineScore(x,y,p){
  let s=0;
  for(const [dx,dy] of DIRS){
    let n=1,open=0,k;
    for(k=1;at(x+k*dx,y+k*dy)===p;k++)n++;
    if(at(x+k*dx,y+k*dy)===0)open++;
    for(k=1;at(x-k*dx,y-k*dy)===p;k++)n++;
    if(at(x-k*dx,y-k*dy)===0)open++;
    if(n>=5)s+=1e7;
    else if(n===4)s+=open===2?3e5:open===1?2.5e4:0;
    else if(n===3)s+=open===2?1.2e4:open===1?900:0;
    else if(n===2)s+=open===2?300:open===1?60:0;
    else s+=open*8;
  }
  return s;
}
function pointScore(x,y,p){
  let s=lineScore(x,y,p);
  const caps=capturesAt(x,y,p).length/2;
  if(caps){s+=S.caps[p]+caps>=5?1e7:7000*caps+S.caps[p]*2500;}
  // pose qui crée une paire vulnérable
  const o=3-p;
  for(const [dx,dy] of DIR8){
    if(at(x+dx,y+dy)===p&&at(x+2*dx,y+2*dy)!==p&&at(x-dx,y-dy)!==p){
      const a=at(x-dx,y-dy),b=at(x+2*dx,y+2*dy);
      if((a===o&&b===0)||(a===0&&b===o))s-=2500+S.caps[o]*1500;
    }
  }
  return s;
}
function aiMove(){
  if(!isAI())return;
  const n=S.n,cand=[];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    if(!allowed(x,y))continue;
    let near=false;
    for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++)if(at(x+dx,y+dy)>0){near=true;break;}
    if(near||S.moves===0)cand.push([x,y]);
  }
  if(!cand.length)for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(allowed(x,y))cand.push([x,y]);
  let best=-Infinity,bm=null;
  for(const [x,y] of cand){
    const v=pointScore(x,y,2)+0.9*pointScore(x,y,1)-(Math.abs(x-c())+Math.abs(y-c()))*2+Math.random()*20;
    if(v>best){best=v;bm=[x,y];}
  }
  if(bm)play(bm[0],bm[1]);
}
/* ---------- Dessin ---------- */
const STEP=30,M=26;
function render(){
  const n=S.n,size=M*2+STEP*(n-1),nm=names();
  const svg=$('p-svg');svg.setAttribute('viewBox',`0 0 ${size} ${size}`);
  let h='<defs>'+[1,2].map(p=>{const q=paire.g[p-1];return `<radialGradient id="pg${p}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${q[1]}"/><stop offset=".6" stop-color="${q[2]}"/><stop offset="1" stop-color="${q[3]}"/></radialGradient>`;}).join('')+'</defs>';
  h+=`<rect width="${size}" height="${size}" rx="14" fill="#2f3b48"/>`;
  h+='<g stroke="#5b6b7c" stroke-width="1.2">';
  for(let i=0;i<n;i++){const p=M+i*STEP;h+=`<line x1="${M}" y1="${p}" x2="${M+STEP*(n-1)}" y2="${p}"/><line x1="${p}" y1="${M}" x2="${p}" y2="${M+STEP*(n-1)}"/>`;}
  h+='</g>';
  const stars=n===19?[3,9,15]:[3,6,9];
  for(const a of stars)for(const b of stars)h+=`<circle cx="${M+a*STEP}" cy="${M+b*STEP}" r="3" fill="#7d8ea0"/>`;
  if(S.tour&&S.turn===1&&S.p1moves===1&&!S.over){const r=2.5*STEP;h+=`<rect x="${M+c()*STEP-r}" y="${M+c()*STEP-r}" width="${2*r}" height="${2*r}" rx="8" fill="#ffb4001f" stroke="#ffb400" stroke-dasharray="5 5"/>`;}
  if(S.moves===0)h+=`<circle cx="${M+c()*STEP}" cy="${M+c()*STEP}" r="13" fill="none" stroke="#ffb400" stroke-width="2.5" stroke-dasharray="4 4"/>`;
  for(const [x,y] of S.lastCap)h+=`<circle cx="${M+x*STEP}" cy="${M+y*STEP}" r="6" fill="none" stroke="#ffb400" stroke-width="2"/>`;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=S.g[y*n+x];if(!v)continue;const cx=M+x*STEP,cy=M+y*STEP;
    h+=`<ellipse cx="${cx+1.6}" cy="${cy+2.6}" rx="14.2" ry="13.4" fill="#0005"/><ellipse cx="${cx}" cy="${cy}" rx="14.6" ry="14" fill="url(#pg${v})"/>`;
    if(S.last===y*n+x)h+=`<circle cx="${cx}" cy="${cy}" r="4" fill="${paire.g[v-1][4]}"/>`;}
  if(S.win&&S.win.line){const L=S.win.line.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const a=L[0],b=L[L.length-1];h+=`<line x1="${M+a[0]*STEP}" y1="${M+a[1]*STEP}" x2="${M+b[0]*STEP}" y2="${M+b[1]*STEP}" stroke="#ffb400" stroke-width="6" stroke-linecap="round" opacity=".85"/>`;}
  svg.innerHTML=h;
  $('p-n1').textContent=nm[1];$('p-n2').textContent=nm[2];
  for(const p of [1,2])$('p-c'+p).innerHTML=Array.from({length:5},(_,i)=>`<i class="${i<S.caps[p]?'on q'+(3-p):''}"></i>`).join('');
  let msg;
  if(S.over&&S.win){const w=S.win.p;const you=nm[w]==='Vous';msg=`${nm[w]} ${you?'gagnez':'gagne'} ${S.win.how==='cinq'?'avec cinq galets alignés':'avec cinq paires capturées'} !`;}
  else if(S.over)msg='Plateau plein : partie nulle.';
  else if(isAI())msg='L’ordinateur réfléchit…';
  else if(S.moves===0)msg=`${nm[1]} : posez le premier galet au centre.`;
  else if(S.tour&&S.turn===1&&S.p1moves===1)msg=`${nm[1]} : règle du tournoi, jouez hors du carré central.`;
  else msg=`${nm[S.turn]} : à ${S.mode==='ia'?'vous':'vous de jouer'}.`;
  if(S.mode==='ia'&&!S.over&&!isAI()&&S.moves>0&&!(S.tour&&S.p1moves===1))msg=`À vous : posez un galet ${coul(1).replace(/s$/,'')}.`;
  if(S.mode==='duo'&&!S.over&&S.moves>0&&!(S.tour&&S.turn===1&&S.p1moves===1))msg=`Au tour des galets ${coul(S.turn)}.`;
  if(S.mode==='net'){
    const s=salle();
    if(!s)msg='Créez une partie ou rejoignez-en une avec son code.';
    else if(!s.pret)msg='En attente de votre adversaire…';
    else if(!S.over){
      const moi=placeDe(1)===s.place?1:2;
      if(bloque())msg=`Au tour de ${nm[S.turn]} (galets ${coul(S.turn)})…`;
      else if(S.moves===0)msg='À vous : posez le premier galet au centre.';
      else if(S.tour&&S.turn===1&&S.p1moves===1)msg='À vous : règle du tournoi, jouez hors du carré central.';
      else msg=`À vous : galets ${coul(moi)}.`;
    }
  }
  $('p-status').textContent=msg;
  $('p-undo').disabled=!hist.length||S.mode==='net';
  const st=root.style;[1,2].forEach(p=>{const q=paire.g[p-1];st.setProperty('--pa'+p,q[1]);st.setProperty('--pb'+p,q[2]);st.setProperty('--pc'+p,q[3]);});
  for(const b of root.querySelectorAll('.p-pal-b'))b.setAttribute('aria-checked',b.dataset.pal===paire.id);
}
root.querySelector('.p-pal').addEventListener('click',e=>{
  const b=e.target.closest('.p-pal-b');if(!b)return;
  paire=PAIRES.find(x=>x.id===b.dataset.pal)||PAIRES[0];
  try{localStorage.setItem(CLE_COUL,paire.id)}catch(e){}
  render();
});
/* La ligne de chaque joueur montre les paires qu'il a capturées : couleur des galets pris */
$('p-svg').addEventListener('click',e=>{
  if(isAI()||S.over||bloque())return;
  const svg=$('p-svg'),r=svg.getBoundingClientRect(),size=M*2+STEP*(S.n-1);
  const x=Math.round(((e.clientX-r.left)/r.width*size-M)/STEP),y=Math.round(((e.clientY-r.top)/r.height*size-M)/STEP);
  if(x<0||y<0||x>=S.n||y>=S.n)return;
  if(play(x,y)&&salle())salle().envoyer({t:'play',x,y});
});
$('p-undo').addEventListener('click',()=>{
  if(!hist.length)return;
  const back=S.mode==='ia'&&!S.over&&hist.length>=2&&S.turn===1?2:1;
  let snap;for(let i=0;i<back;i++)snap=hist.pop();
  const o=JSON.parse(snap);S={...o,g:Int8Array.from(o.g)};
  if(S.mode==='ia'&&S.turn===2){render();setTimeout(aiMove,420);return;}
  render();
});
const newGame=()=>{
  if(S&&S.mode==='net'&&$('p-mode').value==='net'){const s=salle();if(s&&s.pret){const d={t:'new',premier:1-premier,n:+$('p-size').value,tour:$('p-tour').checked};netCoup(d);s.envoyer(d);}else render();return;}
  fresh();render();
};
$('p-new').addEventListener('click',newGame);
$('p-mode').addEventListener('change',newGame);
for(const id of ['p-size','p-tour'])$(id).addEventListener('change',()=>{if($('p-mode').value!=='net')newGame();});
/* ---------- À distance ---------- */
function netCoup(d){
  if(d.t==='new'){premier=d.premier?1:0;$('p-size').value=d.n===13?'13':'19';fresh({n:d.n===13?13:19,tour:d.tour});render();return;}
  if(d.t==='play'&&Number.isInteger(d.x)&&Number.isInteger(d.y))play(d.x,d.y);
}
const debutNet=o=>{premier=0;if(o){$('p-size').value=o.n===13?'13':'19';$('p-tour').checked=!!o.tour;}fresh(o&&{n:o.n===13?13:19,tour:o.tour});render();};
net=Reseau.brancher($('p-mode'),$('p-net'),{vue:'pente',places:2,
  opts:()=>({n:+$('p-size').value,tour:$('p-tour').checked}),
  entree:()=>debutNet(),
  debut:s=>debutNet(s.opts),
  coup:d=>netCoup(d),
  fin:()=>debutNet()
});

/* Position de départ : une partie en cours sur 19 × 19, une paire déjà capturée */
fresh();
if(S.mode!=='net'){
const pos=[[9,9,1],[10,10,2],[9,12,1],[11,9,2],[10,11,1],[8,8,2],[11,12,1],[12,10,2],[12,13,1],[8,11,2],[10,12,1],[9,7,2]];
for(const [x,y,p] of pos)S.g[y*S.n+x]=p;
S.moves=pos.length;S.p1moves=6;S.caps=[0,1,0];S.last=7*S.n+9;S.turn=1;
}
render();
}
