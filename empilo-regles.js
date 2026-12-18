/* Empilo en duel : règles partagées par la télé (empilo-tv.html) et les téléphones (empilo-manette.html).
   - Moteur : un puits d'Empilo (pièces, rotation, gravité, lignes, lignes grises reçues) ;
     chaque téléphone fait tourner le sien, la télé ne fait qu'afficher.
   - Les deux joueurs reçoivent la même suite de pièces (graine commune tirée au lancement).
   - Lignes envoyées : 2 lignes faites → 1 ligne grise chez l'adversaire, 3 → 2, 4 (Empilo !) → 4.
     Les lignes faites annulent d'abord les lignes grises en attente ; sans ligne faite, les lignes en
     attente montent dans le puits à la pose suivante. Celui dont le puits déborde perd la manche.
   - Salon : l'état se déduit du journal des coups du relais (appliquer), comme les autres jeux à la télé.
     Coups : cote, liberer, regl, lancer, pl (pièce posée : puits complet + attaque éventuelle), perdu, salon, ecran. */
window.EmpiloRegles=(()=>{
const W=10,H=20;
const SHAPES={
  I:{c:'#2ec4b6',m:[[0,1],[1,1],[2,1],[3,1]],n:4},
  O:{c:'#ffb400',m:[[1,0],[2,0],[1,1],[2,1]],n:4},
  T:{c:'#b388eb',m:[[1,0],[0,1],[1,1],[2,1]],n:3},
  S:{c:'#8ac926',m:[[1,0],[2,0],[0,1],[1,1]],n:3},
  Z:{c:'#ff5a5f',m:[[0,0],[1,0],[1,1],[2,1]],n:3},
  J:{c:'#3a86ff',m:[[0,0],[0,1],[1,1],[2,1]],n:3},
  L:{c:'#ff8c42',m:[[2,0],[0,1],[1,1],[2,1]],n:3}
};
const KEYS=Object.keys(SHAPES);
const GRIS='#6b7089';
const couleur=ch=>ch==='G'?GRIS:SHAPES[ch]?SHAPES[ch].c:null;
const ATTAQUE=[0,0,1,2,4];
const NIVEAUX=[1,5,10];
const NOMS=['Gauche','Droite'],COUL=['#2ec4b6','#ff8c42'];
const VIDE='.'.repeat(W*H);
const rot=(cells,n,r)=>cells.map(([x,y])=>{let a=x,b=y;for(let i=0;i<r;i++){[a,b]=[n-1-b,a];}return [a,b];});
const vitesse=nv=>Math.max(60,800-(nv-1)*72);

/* hasard reproductible : même graine → mêmes pièces pour les deux joueurs */
function hasard(graine){let a=(graine>>>0)||1;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function suite(graine){ // pièce numéro i (0, 1, 2…) : sacs de 7 mélangés
  const r=hasard(graine),sacs=[];
  return i=>{while(sacs.length*7<=i){const s=KEYS.slice();for(let k=s.length-1;k>0;k--){const j=Math.floor(r()*(k+1));[s[k],s[j]]=[s[j],s[k]];}sacs.push(s);}return sacs[Math.floor(i/7)][i%7];};
}

/* ---------- moteur d'un puits ---------- */
class Moteur{
  /* o : {graine, niv, attaques:()=>[{n,trou}…] reçues de l'adversaire, dans l'ordre,
          pose(info) après chaque pièce posée, perdu(info) quand le puits déborde}
     reprise (facultatif) : dernier état envoyé {g,sc,li,nv,np,ab,rs}, pour un téléphone rechargé en pleine manche */
  constructor(o,reprise){
    this.o=o;this.piece=suite(o.graine);
    this.grid=Array.from({length:H},()=>Array(W).fill(null));
    this.sc=0;this.li=0;this.nv0=o.niv||1;this.nv=this.nv0;this.np=0;this.ab=0;this.rs=null;this.peutRes=true;
    this.fini=false;this.acc=0;this.pose=0;this.bouge=0;this.flash=null;this.envoye=0;
    if(reprise){
      const g=String(reprise.g||VIDE);
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=g[y*W+x];this.grid[y][x]=c&&c!=='.'?c:null;}
      this.sc=reprise.sc|0;this.li=reprise.li|0;this.nv=reprise.nv||this.nv0;this.np=reprise.np|0;this.ab=reprise.ab|0;this.rs=SHAPES[reprise.rs]?reprise.rs:null;this.envoye=reprise.en|0;
    }
    this.cur=this.sortir(this.piece(this.np++));
  }
  sortir(k){return {k,r:0,x:3,y:k==='I'?-1:0};}
  prochaines(n=3){const l=[];for(let i=0;i<n;i++)l.push(this.piece(this.np+i));return l;}
  cases(p){return rot(SHAPES[p.k].m,SHAPES[p.k].n,p.r).map(([x,y])=>[x+p.x,y+p.y]);}
  tient(p){return this.cases(p).every(([x,y])=>x>=0&&x<W&&y<H&&(y<0||!this.grid[y][x]));}
  auSol(){return !this.tient({...this.cur,y:this.cur.y+1});}
  bouger(dx,dy){if(this.fini)return false;const p={...this.cur,x:this.cur.x+dx,y:this.cur.y+dy};if(this.tient(p)){this.cur=p;if(dx)this.repit();return true;}return false;}
  repit(){if(this.auSol()&&this.bouge<12){this.pose=0;this.bouge++;}}
  tourner(d){
    if(this.fini)return;
    const r=(this.cur.r+d+4)%4;
    for(const [kx,ky] of [[0,0],[-1,0],[1,0],[0,-1],[-2,0],[2,0],[0,1]]){const p={...this.cur,r,x:this.cur.x+kx,y:this.cur.y+ky};if(this.tient(p)){this.cur=p;this.repit();return;}}
  }
  descendre(){if(this.fini)return;if(this.bouger(0,1)){this.sc+=1;this.acc=0;}else this.poser();}
  lacher(){if(this.fini)return;let n=0;while(this.bouger(0,1))n++;this.sc+=2*n;this.poser();}
  reserver(){
    if(this.fini||!this.peutRes)return;
    const k=this.cur.k;
    this.cur=this.sortir(this.rs||this.piece(this.np++));
    this.rs=k;this.peutRes=false;this.pose=0;this.bouge=0;
    if(!this.tient(this.cur))this.perdre();
  }
  fantome(){const g={...this.cur};while(this.tient({...g,y:g.y+1}))g.y++;return g;}
  /* temps qui passe : gravité, puis petit répit au sol avant de poser (plus jouable au doigt) */
  avancer(dt){
    if(this.fini)return;
    if(this.flash){this.flash.t-=dt;if(this.flash.t<=0)this.flash=null;}
    if(this.auSol()){this.pose+=dt;if(this.pose>=450)this.poser();return;}
    this.pose=0;this.acc+=dt;
    const v=vitesse(this.nv);
    while(this.acc>=v&&!this.fini){this.acc-=v;if(!this.bouger(0,1))break;}
  }
  /* lignes grises en attente : celles reçues de l'adversaire, moins celles déjà absorbées (montées ou annulées) */
  enAttente(){
    const l=[];let saut=this.ab;
    for(const a of this.o.attaques?this.o.attaques():[]){
      let n=a.n|0;if(saut>=n){saut-=n;continue;}
      n-=saut;saut=0;l.push({n,trou:a.trou|0});
    }
    return l;
  }
  nbAttente(){return this.enAttente().reduce((s,a)=>s+a.n,0);}
  poser(){
    if(this.fini)return;
    let haut=false;
    for(const [x,y] of this.cases(this.cur)){if(y<0){haut=true;continue;}this.grid[y][x]=this.cur.k;}
    if(haut)return this.perdre();
    const pleines=[];for(let y=0;y<H;y++)if(this.grid[y].every(Boolean))pleines.push(y);
    let at=null;
    if(pleines.length){
      for(const y of pleines){this.grid.splice(y,1);this.grid.unshift(Array(W).fill(null));}
      this.sc+=[0,100,300,500,800][pleines.length]*this.nv;this.li+=pleines.length;
      this.nv=Math.max(this.nv,this.nv0+Math.floor(this.li/10));
      let n=ATTAQUE[pleines.length];
      if(this.grid.every(l=>l.every(c=>!c))){n+=4;this.sc+=1000*this.nv;} // puits vidé : bonus
      const annule=Math.min(n,this.nbAttente());this.ab+=annule;n-=annule;
      if(n>0){at={n,trou:Math.floor(Math.random()*W)};this.envoye+=n;}
      this.flash={n:pleines.length,t:900,at:n,annule};
    }else{
      // les lignes grises en attente montent par le bas, chaque attaque avec son trou
      for(const a of this.enAttente()){
        for(let i=0;i<a.n;i++){
          if(this.grid[0].some(Boolean)){this.ab+=1;return this.perdre();}
          this.grid.shift();const l=Array(W).fill('G');l[a.trou%W]=null;this.grid.push(l);this.ab++;
        }
      }
    }
    this.cur=this.sortir(this.piece(this.np++));this.peutRes=true;this.pose=0;this.bouge=0;this.acc=0;
    if(!this.tient(this.cur))return this.perdre(at);
    if(this.o.pose)this.o.pose(this.etat(at));
  }
  perdre(at){if(this.fini)return;this.fini=true;if(this.o.perdu)this.o.perdu(this.etat(at));}
  code(){let s='';for(let y=0;y<H;y++)for(let x=0;x<W;x++)s+=this.grid[y][x]||'.';return s;}
  /* ce qu'on envoie aux autres : le puits entier (200 caractères) et les compteurs */
  etat(at){const e={g:this.code(),sc:this.sc,li:this.li,nv:this.nv,np:this.np,ab:this.ab,rs:this.rs||'',nx:this.prochaines().join(''),en:this.envoye,att:this.nbAttente()};if(at)e.at=at;return e;}
  vif(){const c=this.cur;return {np:this.np,k:c.k,r:c.r,x:c.x,y:c.y};}
}

/* ---------- dessin (téléphones et télé) ---------- */
function tuile(c,x,y,s,col,alpha){
  c.globalAlpha=alpha||1;
  const r=Math.max(2,s*.2);
  c.fillStyle=col;c.beginPath();c.roundRect(x+1,y+1,s-2,s-2,r);c.fill();
  if(s>=8){
    c.fillStyle='#ffffff55';c.beginPath();c.roundRect(x+3,y+3,s-6,Math.max(2,s*.18),r/2);c.fill();
    c.fillStyle='#10183a33';c.beginPath();c.roundRect(x+3,y+s*.72,s-6,s*.2,r/2);c.fill();
  }
  c.globalAlpha=1;
}
const casesDe=p=>rot(SHAPES[p.k].m,SHAPES[p.k].n,p.r).map(([x,y])=>[x+p.x,y+p.y]);
/* peint un puits : g = 200 caractères, cur = pièce qui tombe {k,r,x,y} (facultatif),
   o : {fantome:true, attente:n (barre rouge à gauche), perdu:true, flash:{n}} */
function peindre(ctx,cs,g,cur,o={}){
  ctx.fillStyle='#10183a';ctx.fillRect(0,0,W*cs,H*cs);
  ctx.fillStyle='#ffffff0d';
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)ctx.fillRect(x*cs+cs/2-1,y*cs+cs/2-1,2,2);
  g=g||VIDE;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const ch=g[y*W+x];if(ch&&ch!=='.')tuile(ctx,x*cs,y*cs,cs,couleur(ch),o.perdu?.45:1);}
  if(cur&&SHAPES[cur.k]&&!o.perdu){
    const occ=(x,y)=>y>=0&&g[y*W+x]&&g[y*W+x]!=='.';
    if(o.fantome){
      const f={...cur};const ok=p=>casesDe(p).every(([x,y])=>x>=0&&x<W&&y<H&&!occ(x,y));
      if(ok(f)){while(ok({...f,y:f.y+1}))f.y++;
        for(const [x,y] of casesDe(f))if(y>=0){ctx.strokeStyle=SHAPES[f.k].c;ctx.globalAlpha=.5;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x*cs+3,y*cs+3,cs-6,cs-6,4);ctx.stroke();ctx.globalAlpha=1;}}
    }
    const cl=casesDe(cur);
    for(const [x,y] of cl)if(y>=0)tuile(ctx,x*cs,y*cs,cs,SHAPES[cur.k].c);
    const top=cl.filter(([,y])=>y>=0).sort((a,b)=>a[1]-b[1]||a[0]-b[0])[0];
    if(top&&cs>=12){ctx.fillStyle='#10183a';ctx.beginPath();ctx.arc(top[0]*cs+cs*.36,top[1]*cs+cs*.48,cs*.08,0,7);ctx.arc(top[0]*cs+cs*.64,top[1]*cs+cs*.48,cs*.08,0,7);ctx.fill();}
  }
  if(o.attente>0){
    const h=Math.min(H,o.attente)*cs;
    ctx.fillStyle='#ff3b3bcc';ctx.fillRect(0,H*cs-h,Math.max(3,cs*.18),h);
  }
  if(o.flash&&o.flash.n){
    ctx.fillStyle='#ffb400';ctx.globalAlpha=Math.min(1,(o.flash.t==null?600:o.flash.t)/300);ctx.font=`800 ${cs*1.1}px "Baloo 2",sans-serif`;ctx.textAlign='center';
    ctx.fillText(['','Ligne !','Double !','Triple !','Empilo !'][o.flash.n]||'',W*cs/2,H*cs*.35);
    if(o.flash.at>0){ctx.font=`800 ${cs*.7}px "Baloo 2",sans-serif`;ctx.fillText(`+${o.flash.at} chez l’adversaire`,W*cs/2,H*cs*.35+cs*1.1);}
    ctx.globalAlpha=1;
  }
}
/* petites pièces (suivantes, réserve) empilées verticalement dans un canevas */
function minis(c,list,o={}){
  const x=c.getContext('2d'),s=o.s||Math.floor(c.width/5),pas=o.pas||s*3.2;
  x.clearRect(0,0,c.width,c.height);
  [...list].forEach((k,i)=>{
    if(!SHAPES[k])return;const m=SHAPES[k].m;
    const minx=Math.min(...m.map(a=>a[0])),maxx=Math.max(...m.map(a=>a[0])),miny=Math.min(...m.map(a=>a[1])),maxy=Math.max(...m.map(a=>a[1]));
    const ox=(c.width-(maxx-minx+1)*s)/2-minx*s,oy=s*.5+i*pas+(s*2-(maxy-miny+1)*s)/2-miny*s;
    for(const [a,b] of m)tuile(x,ox+a*s,oy+b*s,s,SHAPES[k].c,o.dim?.35:1);
  });
}

/* ---------- salon : état déduit du journal ---------- */
function salonVide(){return {joueurs:[],cote:[-1,-1],R:{niv:1},phase:'salon',b:0,P:null,vic:[0,0],n:0};}
function joueur(S,p){return S.joueurs[p]||(S.joueurs[p]={nom:'Joueur '+(p+1),ecran:false});}
const nomCote=(S,s)=>S.cote[s]>=0?joueur(S,S.cote[s]).nom:NOMS[s];
const enJeu=S=>S.phase==='jeu'&&S.P&&!S.P.fin;
const joueurVide=nv=>({g:VIDE,sc:0,li:0,nv,np:0,ab:0,rs:'',nx:'',en:0,att:0});
function appliquer(S,d,p){
  S.n++;
  if(!d||typeof d!=='object')return false;
  if(d.sys==='arrivee'){const j=joueur(S,d.place);j.nom=String(d.nom||j.nom).slice(0,20);return true;}
  if(p<0)return false;
  const j=joueur(S,p),s=d.s===0||d.s===1?d.s:-1,c=S.cote.indexOf(p);
  switch(d.t){
    case 'ecran':j.ecran=true;S.cote=S.cote.map(x=>x===p?-1:x);return true;
    case 'cote':
      if(j.ecran)return false;
      if(enJeu(S)&&c>=0)return false; // on ne change pas de côté en pleine manche
      if(s>=0&&S.cote[s]>=0&&S.cote[s]!==p)return false;
      S.cote=S.cote.map(x=>x===p?-1:x);if(s>=0)S.cote[s]=p;
      S.vic=[0,0];return true;
    case 'liberer': // la télé (ou le joueur lui-même) libère une place, par exemple si un téléphone s'est éteint
      if(s<0||S.cote[s]<0||!(j.ecran||S.cote[s]===p))return false;
      S.cote[s]=-1;S.vic=[0,0];
      if(enJeu(S))S.phase='salon';
      return true;
    case 'regl':
      if(enJeu(S))return false;
      if(NIVEAUX.includes(d.niv))S.R={niv:d.niv};return true;
    case 'lancer':
      if(S.cote[0]<0||S.cote[1]<0||enJeu(S))return false; // deux « Rejouer » en même temps : une seule manche
      S.b++;S.phase='jeu';
      S.P={b:S.b,graine:(d.g>>>0)||1,niv:S.R.niv,j:[joueurVide(S.R.niv),joueurVide(S.R.niv)],att:[[],[]],fin:null};
      return true;
    case 'salon':S.phase='salon';S.P=null;return true;
    case 'pl':case 'perdu':{
      if(c<0||!S.P||S.P.fin||d.b!==S.P.b||typeof d.g!=='string'||d.g.length!==W*H)return false;
      const J=S.P.j[c];
      if((d.np|0)<J.np)return false;
      Object.assign(J,{g:d.g.replace(/[^.GIOTSZJL]/g,'.'),sc:d.sc|0,li:d.li|0,nv:d.nv|0||J.nv,np:d.np|0,ab:d.ab|0,rs:SHAPES[d.rs]?d.rs:'',nx:String(d.nx||'').replace(/[^IOTSZJL]/g,'').slice(0,3),en:d.en|0,att:d.att|0});
      if(d.at&&d.at.n>0)S.P.att[c].push({n:Math.min(10,d.at.n|0),trou:(d.at.trou|0)%W});
      if(d.t==='perdu'){S.P.fin={perdant:c,gagnant:1-c};S.vic[1-c]++;}
      return true;}
  }
  return false;
}
/* lignes grises qui attendent chez le joueur s (d'après le journal) */
function attente(S,s){
  if(!S.P)return 0;
  const tot=S.P.att[1-s].reduce((a,x)=>a+x.n,0);
  return Math.max(0,tot-S.P.j[s].ab);
}

return {W,H,SHAPES,KEYS,ATTAQUE,NIVEAUX,NOMS,COUL,VIDE,GRIS,couleur,vitesse,suite,Moteur,peindre,minis,tuile,casesDe,
  salonVide,joueur,nomCote,enJeu,appliquer,attente};
})();
