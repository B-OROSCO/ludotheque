/* Pétarade à la télé : règles partagées par la télé (petarade-tv.html) et les téléphones (petarade-manette.html).
   - Arène : la télé fait tourner la manche en temps réel (moteur ci-dessous, repris de petarade.js, mode bataille).
     Les téléphones n'envoient que leurs commandes (direction tenue + compteur de pétards) par la liaison
     directe WebRTC (Lien.eclair) ; sans liaison directe, par le relais (coup « in », plus lent).
   - Salon : l'état se déduit du journal des coups du relais (appliquer), comme les autres jeux à la télé.
     Coups : cote (choisir une couleur), liberer, regl, lancer, fin (résultat de la manche, envoyé par la télé),
     salon, ecran, in (commandes sans liaison directe : ignorées ici). */
window.PetaradeRegles=(()=>{
const W=15,H=13,FUSE=2400,FLAME=480,TEMPS=150000;
const COUL=[{c:'#e63946',d:'#a4161a'},{c:'#3a86ff',d:'#1d4ed8'},{c:'#2ec4b6',d:'#138a7e'},{c:'#ffb400',d:'#c27c00'}];
const NOMS=['Rouge','Bleu','Vert','Jaune'];
const K=(x,y)=>y*W+x,KX=k=>k%W,KY=k=>(k/W)|0;
const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},DL=Object.values(DIRS);
const COINS=[[1,1],[W-2,H-2],[W-2,1],[1,H-2]];
const rnd=n=>Math.floor(Math.random()*n);
/* cases intérieures, du bord vers le centre, en spirale (pour la fin de manche serrée) */
const SPIRALE=(()=>{const l=[];let x0=1,y0=1,x1=W-2,y1=H-2;
  while(x0<=x1&&y0<=y1){
    for(let x=x0;x<=x1;x++)l.push(K(x,y0));for(let y=y0+1;y<=y1;y++)l.push(K(x1,y));
    if(y0<y1)for(let x=x1-1;x>=x0;x--)l.push(K(x,y1));if(x0<x1)for(let y=y1-1;y>y0;y--)l.push(K(x0,y));
    x0++;y0++;x1--;y1--;}
  return l;})();
const RESSERRE=40000,PAS_RESSERRE=Math.floor((RESSERRE-2000)/SPIRALE.length);

/* ---------- arène d'une manche ----------
   o : {places:[{s (couleur 0-3), ia:bool}], diff (0 tranquille, 1 malin), son(nom)} */
function arene(o){
  const S={mur:0,bombs:[],flames:new Map(),hidden:new Map(),items:new Map(),actors:[],t:0,end:0,shake:0,burn:new Map(),time:TEMPS,diff:o.diff|0,fini:null};
  const son=n=>{if(o.son)try{o.son(n);}catch(e){}};
  const around=(pts,r)=>{const s=new Set();for(const [x,y] of pts)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(Math.abs(dx)+Math.abs(dy)<=r)s.add(K(x+dx,y+dy));return s;};
  const coins=COINS.slice(0,Math.max(2,o.places.length));
  S.grid=new Uint8Array(W*H);
  const garde=around(COINS,2);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(x===0||y===0||x===W-1||y===H-1||(x%2===0&&y%2===0))S.grid[K(x,y)]=1;
    else if(!garde.has(K(x,y))&&Math.random()<.72)S.grid[K(x,y)]=2;
  }
  o.places.forEach((p,n)=>{const [x,y]=coins[n];S.actors.push({s:p.s,x,y,fx:x,fy:y,acc:999,mv:0,dir:[0,1],step:180,max:1,range:1,alive:true,ia:!!p.ia,ai:{wait:0},dead:0,h:'',q:0});});
  if(S.diff===0)for(const a of S.actors)if(a.ia)a.step=215;
  {const crates=[];for(let k=0;k<W*H;k++)if(S.grid[k]===2)crates.push(k);
   for(const it of 'bbbbbffffffvvv'){if(!crates.length)break;S.hidden.set(crates.splice(rnd(crates.length),1)[0],it);}}

  const bombAt=k=>S.bombs.find(b=>b.k===k);
  const walkable=k=>S.grid[k]===0&&!bombAt(k);
  const near=a=>{const t=a.mv?Math.min(1,a.acc/a.mv):1;return t<.5?K(a.fx,a.fy):K(a.x,a.y);};
  function tryMove(a,d){
    const nx=a.x+d[0],ny=a.y+d[1];a.dir=d;
    if(!walkable(K(nx,ny)))return false;
    a.fx=a.x;a.fy=a.y;a.x=nx;a.y=ny;a.acc=0;a.mv=a.step;return true;
  }
  function placeBomb(a){
    if(!a.alive)return;
    const k=near(a);if(S.grid[k]!==0||bombAt(k))return;
    if(S.bombs.filter(b=>b.own===a).length>=a.max)return;
    S.bombs.push({k,t:FUSE,r:a.range,own:a});son('pose');
  }
  function blast(k,r,cb){
    cb(k,0);
    for(const [dx,dy] of DL){let x=KX(k),y=KY(k);
      for(let i=1;i<=r;i++){x+=dx;y+=dy;const kk=K(x,y),g=S.grid[kk];if(g===1)break;const stop=cb(kk,i===r?2:1,dx,dy,g===2);if(g===2||stop)break;}}
  }
  function explode(b){
    S.bombs.splice(S.bombs.indexOf(b),1);son('boum');S.shake=160;
    blast(b.k,b.r,(k,end,dx,dy,crate)=>{
      if(crate){S.burn.set(k,FLAME);S.grid[k]=0;const it=S.hidden.get(k);if(it){S.hidden.delete(k);S.items.set(k,{it,safe:FLAME+50});}return true;}
      const f=S.flames.get(k)||{t:0,h:0,v:0};f.t=FLAME;if(dx||end===0)f.h=1;if(dy||end===0)f.v=1;S.flames.set(k,f);
      const it=S.items.get(k);if(it&&it.safe<=0)S.items.delete(k);
      const ob=bombAt(k);if(ob&&ob.t>60){ob.t=60;return true;}
    });
  }
  function kill(a){if(!a.alive)return;a.alive=false;a.dead=1;son('mort');}
  function pickup(a){
    const k=K(a.x,a.y),it=S.items.get(k);if(!it)return;S.items.delete(k);son('item');
    if(it.it==='b')a.max=Math.min(8,a.max+1);else if(it.it==='f')a.range=Math.min(8,a.range+1);else a.step=Math.max(120,a.step-20);
  }

  /* ordinateurs : carte des dangers + recherche de chemin */
  function dangerMap(extra){
    const D=new Float32Array(W*H).fill(Infinity);
    const bs=S.bombs.map(b=>({k:b.k,t:b.t,r:b.r}));if(extra)bs.push(extra);
    for(let pass=0;pass<4;pass++)for(const b of bs)blast(b.k,b.r,k=>{const c=bs.find(e=>e.k===k);if(c&&c.t>b.t)c.t=b.t;});
    for(const b of bs)blast(b.k,b.r,k=>{if(b.t<D[k])D[k]=b.t;});
    for(const [k] of S.flames)D[k]=-1;
    return D;
  }
  function bfs(a,D,goal,flee){
    const start=K(a.x,a.y),prev=new Map([[start,-1]]),dist=new Map([[start,0]]),q=[start];
    while(q.length){
      const k=q.shift(),d=dist.get(k);
      if(k!==start&&goal(k,d)){let c=k;while(prev.get(c)!==start)c=prev.get(c);return {to:c,k,d};}
      for(const [dx,dy] of DL){const n=k+dx+dy*W;if(prev.has(n)||!walkable(n))continue;
        const arr=(d+1)*a.step;
        if(flee?(D[n]<0||(D[n]<Infinity&&Math.abs(D[n]-arr)<a.step*1.6)):D[n]<Infinity)continue;
        prev.set(n,k);dist.set(n,d+1);q.push(n);}
    }
    return null;
  }
  function enemyInLine(a,k,r){let hit=false;blast(k,r,kk=>{if(S.actors.some(e=>e!==a&&e.alive&&near(e)===kk))hit=true;});return hit;}
  function crateInLine(k,r){let hit=false;blast(k,r,(kk,e,dx,dy,crate)=>{if(crate)hit=true;});return hit;}
  function canEscape(a,k){
    const D=dangerMap({k,t:FUSE,r:a.range});
    const saved=S.bombs;S.bombs=saved.concat([{k,t:FUSE,r:a.range,own:a}]);
    const res=bfs(a,D,n=>D[n]===Infinity,true);S.bombs=saved;
    return res&&res.d*a.step<FUSE-500;
  }
  const move=(a,k)=>{const d=DL.find(([dx,dy])=>K(a.x+dx,a.y+dy)===k);if(d)tryMove(a,d);};
  function think(a){
    const D=dangerMap(),here=K(a.x,a.y);
    if(D[here]<Infinity){const r=bfs(a,D,n=>D[n]===Infinity,true);if(r)return move(a,r.to);const d=DL.find(([dx,dy])=>walkable(here+dx+dy*W)&&D[here+dx+dy*W]>D[here]);return d?tryMove(a,d):0;}
    const mine=S.bombs.filter(b=>b.own===a).length,smart=S.diff===1;
    if(mine<a.max&&(enemyInLine(a,here,a.range)&&Math.random()<(smart?.9:.5)||crateInLine(here,a.range)&&Math.random()<.85)&&canEscape(a,here)){placeBomb(a);a.ai.wait=smart?60:260;return;}
    const foes=S.actors.filter(e=>e!==a&&e.alive);
    const goals=[
      (n,d)=>S.items.has(n)&&d<10,
      (n,d)=>crateInLine(n,a.range)&&d<12,
      n=>foes.some(e=>Math.abs(KX(near(e))-KX(n))+Math.abs(KY(near(e))-KY(n))<=1)
    ];
    for(const g of goals){const r=bfs(a,D,g,false);if(r)return move(a,r.to);}
    if(Math.random()<.3){const d=DL[rnd(4)];const n=here+d[0]+d[1]*W;if(D[n]===Infinity)tryMove(a,d);}
    a.ai.wait=smart?80:200;
  }

  /* joueurs humains : direction tenue (h) et pétards demandés (q) */
  function humain(a){
    for(;a.q>0;a.q--)placeBomb(a);
    if(a.acc<a.mv||!a.h)return;
    tryMove(a,DIRS[a.h]);
  }
  function update(dt){
    if(S.fini)return;
    S.t+=dt;if(S.shake>0)S.shake-=dt;
    for(const b of [...S.bombs]){b.t-=dt;if(b.t<=0&&S.bombs.includes(b))explode(b);}
    for(const [k,f] of S.flames){f.t-=dt;if(f.t<=0)S.flames.delete(k);}
    for(const [k,t] of S.burn){const n=t-dt;if(n<=0)S.burn.delete(k);else S.burn.set(k,n);}
    for(const [,it] of S.items)it.safe-=dt;
    for(const a of S.actors){
      if(!a.alive){a.dead+=dt;continue;}
      a.acc+=dt;
      if(!a.ia)humain(a);
      else if(a.acc>=a.mv){a.ai.wait-=dt;if(a.ai.wait<=0)think(a);}
      if(a.acc>=a.mv)pickup(a);
      if(S.flames.has(near(a)))kill(a);
    }
    S.time-=dt;
    /* fin de manche serrée : dans les 40 dernières secondes, l'arène se referme en spirale depuis les bords */
    if(S.time<RESSERRE){
      const n=Math.min(SPIRALE.length,Math.floor((RESSERRE-S.time)/PAS_RESSERRE));
      for(;S.mur<n;S.mur++){
        const k=SPIRALE[S.mur];if(S.grid[k]===1)continue;
        S.grid[k]=1;S.items.delete(k);S.hidden.delete(k);S.burn.delete(k);S.flames.delete(k);
        const b=bombAt(k);if(b)S.bombs.splice(S.bombs.indexOf(b),1);
        for(const a of S.actors)if(a.alive&&(K(a.x,a.y)===k||near(a)===k))kill(a);
        S.shake=Math.max(S.shake,60);
      }
    }
    const vivants=S.actors.filter(a=>a.alive);
    if(vivants.length<=1){S.end+=dt;if(S.end>1100)S.fini={g:vivants[0]?vivants[0].s:-1};}
    else if(S.time<=0)S.fini={g:-1};
  }
  /* commande d'un joueur : h = direction tenue ('' = rien), bombes = nombre de pétards à poser */
  function commande(s,h,bombes){
    const a=S.actors.find(x=>x.s===s);if(!a||a.ia)return;
    a.h=DIRS[h]?h:'';if(bombes>0)a.q=Math.min(3,a.q+bombes);
  }
  return {S,update,commande,dessiner:(c,t,now)=>peindre(c,t,S,now),
    resume:()=>S.actors.map(a=>({s:a.s,v:a.alive?1:0,m:a.max,r:a.range,p:Math.round((180-a.step)/20)}))};
}

/* ---------- dessin (mêmes personnages et décors que petarade.js) ---------- */
let ctx=null,T=40;
const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();};
function floor(x,y){ctx.fillStyle=(x+y)%2?'#7cc46e':'#72b964';ctx.fillRect(x*T,y*T,T,T);}
function pillar(x,y){const X=x*T,Y=y*T;ctx.fillStyle='#4b5563';ctx.fillRect(X,Y,T,T);ctx.fillStyle='#9ca3af';rr(X+2,Y+2,T-4,T-4,T*.18);ctx.fillStyle='#6b7280';rr(X+T*.2,Y+T*.2,T*.6,T*.6,T*.12);ctx.fillStyle='#d1d5db';ctx.fillRect(X+T*.24,Y+T*.22,T*.3,T*.06);}
function crate(x,y){const X=x*T,Y=y*T,b=T*.08;ctx.fillStyle='#8a5a2b';ctx.fillRect(X+1,Y+1,T-2,T-2);ctx.fillStyle='#c98b4a';ctx.fillRect(X+b,Y+b,T-2*b,T-2*b);ctx.strokeStyle='#8a5a2b';ctx.lineWidth=Math.max(2,T*.08);ctx.beginPath();ctx.moveTo(X+b,Y+b);ctx.lineTo(X+T-b,Y+T-b);ctx.moveTo(X+b,Y+T/2);ctx.lineTo(X+T-b,Y+T/2);ctx.stroke();ctx.fillStyle='#e2ad73';ctx.fillRect(X+b,Y+b,T-2*b,T*.05);}
function petard(cx,cy,s,t,left){
  const pul=1+Math.sin(t/(left<800?40:110))*.06;s*=pul;
  ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(cx,cy+s*.36,s*.3,s*.08,0,0,7);ctx.fill();
  ctx.fillStyle='#d62828';rr(cx-s*.22,cy-s*.28,s*.44,s*.64,s*.08);
  ctx.fillStyle='#fff';ctx.fillRect(cx-s*.22,cy-s*.02,s*.44,s*.1);
  ctx.fillStyle='#f77f00';ctx.fillRect(cx-s*.22,cy-s*.28,s*.44,s*.06);
  ctx.strokeStyle='#3d2b1f';ctx.lineWidth=Math.max(1.5,s*.04);ctx.beginPath();ctx.moveTo(cx,cy-s*.28);ctx.quadraticCurveTo(cx+s*.12,cy-s*.4,cx+s*.08,cy-s*.46);ctx.stroke();
  ctx.fillStyle=(t/60|0)%2?'#ffd23f':'#fff3b0';ctx.beginPath();ctx.arc(cx+s*.08,cy-s*.47,s*.07+Math.random()*s*.03,0,7);ctx.fill();
}
function flame(k,f){
  const X=KX(k)*T,Y=KY(k)*T,a=Math.min(1,f.t/150),w=T*(.55+.25*a);
  for(const [c,s] of [['#f77f00',1],['#ffd23f',.6],['#fff8d6',.28]]){ctx.fillStyle=c;
    if(f.h)rr(X,Y+T/2-w*s/2,T,w*s,w*s/2);if(f.v)rr(X+T/2-w*s/2,Y,w*s,T,w*s/2);}
}
function item(k,it,t){
  const X=KX(k)*T,Y=KY(k)*T,b=Math.sin(t/200)*T*.03;
  ctx.fillStyle='#1d3557';rr(X+T*.1,Y+T*.1+b,T*.8,T*.8,T*.16);ctx.fillStyle='#457b9d';rr(X+T*.14,Y+T*.14+b,T*.72,T*.72,T*.13);
  const cx=X+T/2,cy=Y+T/2+b;
  if(it==='b')petard(cx,cy+T*.04,T*.7,0,9999);
  else if(it==='f'){ctx.fillStyle='#f77f00';ctx.beginPath();ctx.moveTo(cx,cy-T*.3);ctx.quadraticCurveTo(cx+T*.3,cy,cx+T*.18,cy+T*.24);ctx.lineTo(cx-T*.18,cy+T*.24);ctx.quadraticCurveTo(cx-T*.3,cy,cx,cy-T*.3);ctx.fill();ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.moveTo(cx,cy-T*.08);ctx.quadraticCurveTo(cx+T*.14,cy+T*.08,cx+T*.08,cy+T*.22);ctx.lineTo(cx-T*.08,cy+T*.22);ctx.quadraticCurveTo(cx-T*.14,cy+T*.08,cx,cy-T*.08);ctx.fill();}
  else{ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(cx-T*.2,cy-T*.22);ctx.lineTo(cx,cy-T*.22);ctx.lineTo(cx+.02*T,cy+T*.02);ctx.lineTo(cx+T*.26,cy+T*.08);ctx.lineTo(cx+T*.26,cy+T*.2);ctx.lineTo(cx-T*.2,cy+T*.2);ctx.closePath();ctx.fill();ctx.fillStyle='#e63946';ctx.fillRect(cx-T*.2,cy+T*.12,T*.46,T*.08);ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-T*.36,cy-T*.1);ctx.lineTo(cx-T*.24,cy-T*.1);ctx.moveTo(cx-T*.4,cy+T*.02);ctx.lineTo(cx-T*.26,cy+T*.02);ctx.stroke();}
}
function hero(a,t){
  const m=a.mv?Math.min(1,a.acc/a.mv):1,px=(a.fx+(a.x-a.fx)*m)*T,py=(a.fy+(a.y-a.fy)*m)*T,s=T,col=COUL[a.s];
  if(!a.alive){if(a.dead>900)return;ctx.globalAlpha=Math.max(0,1-a.dead/900);}
  const walk=m<1?Math.sin(t/55)*s*.05:0,cx=px+s/2;
  ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(cx,py+s*.9,s*.28,s*.07,0,0,7);ctx.fill();
  ctx.fillStyle='#333';rr(cx-s*.2,py+s*.74+walk,s*.15,s*.14,s*.05);rr(cx+s*.05,py+s*.74-walk,s*.15,s*.14,s*.05);
  ctx.fillStyle=col.c;ctx.beginPath();ctx.arc(cx,py+s*.58,s*.24,0,7);ctx.fill();
  ctx.fillStyle='#ffe0c2';ctx.beginPath();ctx.arc(cx,py+s*.36,s*.2,0,7);ctx.fill();
  const dx=a.dir[0]*s*.06,dy=a.dir[1]*s*.03;
  if(a.dir[1]>=0||a.dir[0]){ctx.fillStyle='#1a1a22';ctx.beginPath();ctx.arc(cx-s*.07+dx,py+s*.37+dy,s*.03,0,7);ctx.arc(cx+s*.07+dx,py+s*.37+dy,s*.03,0,7);ctx.fill();}
  ctx.fillStyle=col.d;ctx.beginPath();ctx.arc(cx,py+s*.3,s*.21,Math.PI,0);ctx.fill();
  const vis=a.dir[0]?a.dir[0]:1;ctx.fillRect(a.dir[1]<0?cx-s*.18:cx+(vis>0?0:-s*.3),py+s*.27,s*.3,s*.05);
  if(!a.alive){ctx.strokeStyle='#1a1a22';ctx.lineWidth=2;for(const sx of [-1,1]){ctx.beginPath();ctx.moveTo(cx+sx*s*.07-s*.03,py+s*.34);ctx.lineTo(cx+sx*s*.07+s*.03,py+s*.4);ctx.moveTo(cx+sx*s*.07+s*.03,py+s*.34);ctx.lineTo(cx+sx*s*.07-s*.03,py+s*.4);ctx.stroke();}}
  ctx.globalAlpha=1;
}
function peindre(c,taille,S,now){
  ctx=c;T=taille;const t=now||performance.now();
  ctx.save();if(S.shake>0)ctx.translate((Math.random()-.5)*S.shake/30,(Math.random()-.5)*S.shake/30);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const g=S.grid[K(x,y)];if(g===1)pillar(x,y);else{floor(x,y);if(g===2)crate(x,y);}}
  for(const [k,b] of S.burn){ctx.globalAlpha=b/FLAME;crate(KX(k),KY(k));ctx.globalAlpha=1;ctx.fillStyle=`rgba(255,120,0,${b/FLAME*.7})`;ctx.fillRect(KX(k)*T,KY(k)*T,T,T);}
  for(const [k,it] of S.items)item(k,it.it,t);
  for(const b of S.bombs)petard(KX(b.k)*T+T/2,KY(b.k)*T+T*.52,T,t,b.t);
  for(const a of S.actors)hero(a,t);
  for(const [k,f] of S.flames)flame(k,f);
  ctx.restore();
}
/* petit personnage seul (salon, téléphones) */
function portrait(c,taille,s){ctx=c;T=taille;hero({s,x:0,y:0,fx:0,fy:0,acc:1,mv:1,dir:[0,1],alive:true},0);}

/* ---------- salon : état déduit du journal ---------- */
const MANCHES=[1,3,5];
function salonVide(){return {joueurs:[],cote:[-1,-1,-1,-1],R:{ia:2,diff:1,man:3},phase:'salon',b:0,P:null,vic:[0,0,0,0],n:0};}
function joueur(S,p){return S.joueurs[p]||(S.joueurs[p]={nom:'Joueur '+(p+1),ecran:false});}
const nomCote=(S,s)=>{const p=S.cote[s];if(p<0)return NOMS[s];const j=joueur(S,p);return j.ecran?'Télécommande':j.nom;};
const enJeu=S=>S.phase==='jeu'&&S.P&&!S.P.fin;
const humains=S=>S.cote.filter(p=>p>=0).length;
/* ordinateurs qui joueront à la prochaine manche : les couleurs libres, dans l'ordre */
function ordis(S){const l=[];for(let s=0;s<4&&l.length<S.R.ia;s++)if(S.cote[s]<0)l.push(s);return l;}
const peutLancer=S=>humains(S)>=1&&humains(S)+ordis(S).length>=2;
function appliquer(S,d,p){
  S.n++;
  if(!d||typeof d!=='object')return false;
  if(d.sys==='arrivee'){const j=joueur(S,d.place);j.nom=String(d.nom||j.nom).slice(0,20);return true;}
  if(p<0)return false;
  const j=joueur(S,p),s=d.s>=0&&d.s<4?d.s|0:-1,c=S.cote.indexOf(p);
  switch(d.t){
    case 'ecran':j.ecran=true;return true;
    case 'cote':
      if(enJeu(S)&&c>=0)return false; // on ne change pas de couleur en pleine manche
      if(s>=0&&S.cote[s]>=0&&S.cote[s]!==p)return false;
      S.cote=S.cote.map(x=>x===p?-1:x);if(s>=0)S.cote[s]=p;
      S.vic=[0,0,0,0];return true;
    case 'liberer':
      if(s<0||S.cote[s]<0||!(j.ecran||S.cote[s]===p))return false;
      S.cote[s]=-1;S.vic=[0,0,0,0];
      return true;
    case 'regl':
      if(enJeu(S))return false;
      if(d.o==='ia'&&d.v>=0&&d.v<=3)S.R.ia=d.v|0;
      else if(d.o==='diff'&&(d.v===0||d.v===1))S.R.diff=d.v;
      else if(d.o==='man'&&MANCHES.includes(d.v)){S.R.man=d.v;S.vic=[0,0,0,0];}
      else return false;
      return true;
    case 'lancer':{
      if(enJeu(S)||!peutLancer(S))return false;
      if(S.P&&S.P.champ!=null)S.vic=[0,0,0,0];
      const places=[];
      for(let k=0;k<4;k++)if(S.cote[k]>=0)places.push({s:k,ia:false});
      for(const k of ordis(S))places.push({s:k,ia:true});
      places.sort((a,b)=>a.s-b.s);
      S.b++;S.phase='jeu';S.P={b:S.b,places,diff:S.R.diff,fin:null,champ:null};
      return true;}
    case 'fin':
      if(!j.ecran||!S.P||S.P.fin||d.b!==S.P.b)return false;
      S.P.fin={g:d.g>=0&&d.g<4?d.g:-1};
      if(S.P.fin.g>=0){S.vic[S.P.fin.g]++;if(S.vic[S.P.fin.g]>=S.R.man)S.P.champ=S.P.fin.g;}
      return true;
    case 'salon':if(S.P&&S.P.champ!=null)S.vic=[0,0,0,0];S.phase='salon';S.P=null;return true;
  }
  return false;
}
return {W,H,COUL,NOMS,MANCHES,DIRS,arene,peindre,portrait,salonVide,joueur,nomCote,enJeu,humains,ordis,peutLancer,appliquer};
})();
