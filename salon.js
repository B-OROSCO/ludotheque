/* La Ludothèque au salon : une télé affiche la partie, chaque joueur joue sur son téléphone.
   Ce fichier sert aux deux côtés (tv.html et manette.html) :
   - Salon.creer / rejoindre / suivre : liaison avec le relais (api/salle.php sur le site publié,
     ou serveur-local.py sur un ordinateur du réseau local), qu'on interroge environ deux fois par seconde ;
   - Salon.qr(texte) : un QR code en SVG, sans bibliothèque extérieure, pour rejoindre depuis un téléphone ;
   - Salon.telecommande() : déplacement du focus avec les flèches de la télécommande (Android TV) ;
   - Salon.eveil() : empêche la télé de se mettre en veille pendant la partie. */
window.Salon=(()=>{
const API='api/salle.php';
async function req(action,corps,q){
  let r,j;
  try{
    r=await fetch(API+'?action='+action+(q||''),corps?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corps)}:{cache:'no-store'});
    j=await r.json();
  }catch(e){const x=new Error('Connexion au serveur de parties impossible.');x.reseau=true;throw x;}
  if(!r.ok||j.erreur){const x=new Error(j.erreur||('Erreur '+r.status));x.statut=r.status;throw x;}
  return j;
}
const store={
  get(k){try{return JSON.parse(localStorage.getItem('ludo-'+k));}catch(e){return null;}},
  set(k,v){try{localStorage.setItem('ludo-'+k,JSON.stringify(v));}catch(e){}}
};
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const pause=ms=>new Promise(ok=>setTimeout(ok,ms));
const MAX=16; // places dans une salle : la télé + jusqu'à 15 joueurs

async function creer(jeu,nom){
  const info=await req('creer',{jeu,places:MAX,nom});
  store.set('salle-'+info.code,{cle:info.cle});
  return info;
}
/* rejoint avec la clé gardée sur cet appareil (on retrouve sa place) ; si la salle est pleine,
   on la suit quand même sans pouvoir jouer (place -1) */
async function rejoindre(code,nom,jeu){
  code=String(code||'').trim().toUpperCase();
  if(!/^[A-Z]{4}$/.test(code))throw new Error('Le code fait 4 lettres.');
  const m=store.get('salle-'+code);
  try{
    const info=await req('rejoindre',{code,nom,cle:m&&m.cle});
    if(jeu&&info.jeu!==jeu)throw new Error('Ce code correspond à un autre jeu de la Ludothèque.');
    store.set('salle-'+code,{cle:info.cle});
    return info;
  }catch(e){
    if(e.statut===409){const r=await req('suivre',null,'&code='+code+'&depuis=0');return {code,jeu:r.jeu,place:-1,cle:null};}
    throw e;
  }
}
/* suit la salle : h.coup(data,place) pour chaque coup dans l'ordre, h.etat(ok,message) */
class Lien{
  constructor(info,h){
    Object.assign(this,info);this.h=h;this.vu=0;this.actif=true;this.joueurs=[];this.ok=true;
    this.file=Promise.resolve();this.reveil=null;this.boucle();
  }
  async boucle(){
    while(this.actif){
      try{
        const r=await req('suivre',null,'&code='+this.code+'&depuis='+this.vu);
        if(!this.actif)return;
        this.joueurs=r.joueurs;
        let neuf=false;
        for(const c of r.coups){if(c.n<=this.vu)continue;this.vu=c.n;neuf=true;try{this.h.coup(c.data||{},c.place);}catch(x){console.error(x);}}
        if(neuf||!this.ok)this.etat(true);
      }catch(e){
        if(!this.actif)return;
        if(e.statut===404){this.etat(false,'Cette partie n’existe plus.');this.actif=false;return;}
        this.etat(false,'Connexion perdue, nouvel essai…');
      }
      await new Promise(ok=>{const t=setTimeout(ok,document.hidden?4000:650);this.reveil=()=>{clearTimeout(t);ok();};});
      this.reveil=null;
    }
  }
  etat(ok,msg){this.ok=ok;this.h.etat&&this.h.etat(ok,ok?'':msg);}
  envoyer(data){
    if(this.place<0)return;
    const d={...data,_id:uid()};
    this.file=this.file.then(async()=>{
      for(let t=0;this.actif;t++){
        try{await req('jouer',{code:this.code,cle:this.cle,data:d});if(this.reveil)this.reveil();return;}
        catch(e){if(!e.reseau){this.etat(false,e.message);return;}this.etat(false,'Envoi… nouvel essai');await pause(Math.min(6000,600*(t+1)));}
      }
    });
  }
  fermer(){this.actif=false;if(this.reveil)this.reveil();}
}
const suivre=(info,h)=>new Lien(info,h);

/* ---------- QR code (octets, correction M, versions 1 à 10) ---------- */
const ECC_M=[0,10,16,26,18,24,16,18,22,22,26],BLOCS_M=[0,1,1,1,2,2,4,4,4,5,5];
function gfMul(x,y){let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x;}return z&255;}
function rsDiviseur(deg){const r=Array(deg).fill(0);r[deg-1]=1;let root=1;for(let i=0;i<deg;i++){for(let j=0;j<deg;j++){r[j]=gfMul(r[j],root);if(j+1<deg)r[j]^=r[j+1];}root=gfMul(root,2);}return r;}
function rsReste(data,div){const r=div.map(()=>0);for(const b of data){const f=b^r.shift();r.push(0);div.forEach((c,i)=>{r[i]^=gfMul(c,f);});}return r;}
const brutes=v=>{let n=(16*v+128)*v+64;if(v>=2){const a=Math.floor(v/7)+2;n-=(25*a-10)*a-55;if(v>=7)n-=36;}return n>>3;};
function alignements(v){if(v===1)return[];const n=Math.floor(v/7)+2,pas=Math.ceil((v*4+4)/(n*2-2))*2,r=[6];for(let p=v*4+10;r.length<n;p-=pas)r.splice(1,0,p);return r;}
function qrMatrice(texte){
  const oct=[...new TextEncoder().encode(texte)];
  let v=1;
  for(;v<=10;v++){const cap=brutes(v)-ECC_M[v]*BLOCS_M[v];if(4+(v<10?8:16)+oct.length*8<=cap*8)break;}
  if(v>10)throw new Error('Texte trop long pour le QR code');
  const cap=brutes(v)-ECC_M[v]*BLOCS_M[v],bits=[];
  const pousser=(val,n)=>{for(let i=n-1;i>=0;i--)bits.push((val>>>i)&1);};
  pousser(4,4);pousser(oct.length,v<10?8:16);oct.forEach(b=>pousser(b,8));
  pousser(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);
  const data=[];for(let i=0;i<bits.length;i+=8)data.push(parseInt(bits.slice(i,i+8).join(''),2));
  for(let p=0xEC;data.length<cap;p^=0xEC^0x11)data.push(p);
  // blocs + correction, puis entrelacement
  const nb=BLOCS_M[v],ecc=ECC_M[v],total=brutes(v),courts=nb-total%nb,lc=Math.floor(total/nb),div=rsDiviseur(ecc),blocs=[];
  for(let i=0,k=0;i<nb;i++){const d=data.slice(k,k+lc-ecc+(i<courts?0:1));k+=d.length;const e=rsReste(d,div);if(i<courts)d.push(0);blocs.push(d.concat(e));}
  const mots=[];for(let i=0;i<blocs[0].length;i++)blocs.forEach((b,j)=>{if(i!==lc-ecc||j>=courts)mots.push(b[i]);});
  // motifs fixes
  const n=v*4+17,M=Array.from({length:n},()=>Array(n).fill(false)),F=Array.from({length:n},()=>Array(n).fill(false));
  const fixe=(x,y,b)=>{M[y][x]=b;F[y][x]=true;};
  for(let i=0;i<n;i++){fixe(6,i,i%2===0);fixe(i,6,i%2===0);}
  const reperes=(cx,cy)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),x=cx+dx,y=cy+dy;if(x>=0&&x<n&&y>=0&&y<n)fixe(x,y,d!==2&&d!==4);}};
  reperes(3,3);reperes(n-4,3);reperes(3,n-4);
  const al=alignements(v);
  al.forEach((a,i)=>al.forEach((b,j)=>{if((i===0&&j===0)||(i===0&&j===al.length-1)||(i===al.length-1&&j===0))return;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)fixe(a+dx,b+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);}));
  const format=masque=>{
    const d=(0<<3)|masque;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10)|r)^0x5412,bit=i=>((b>>>i)&1)===1;
    for(let i=0;i<=5;i++)fixe(8,i,bit(i));fixe(8,7,bit(6));fixe(8,8,bit(7));fixe(7,8,bit(8));
    for(let i=9;i<15;i++)fixe(14-i,8,bit(i));
    for(let i=0;i<8;i++)fixe(n-1-i,8,bit(i));
    for(let i=8;i<15;i++)fixe(8,n-15+i,bit(i));
    fixe(8,n-8,true);
  };
  format(0);
  if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=(v<<12)|r;for(let i=0;i<18;i++){const bit=((b>>>i)&1)===1,a=n-11+i%3,c=Math.floor(i/3);fixe(a,c,bit);fixe(c,a,bit);}}
  // données en zigzag
  let i=0;
  for(let droite=n-1;droite>=1;droite-=2){
    if(droite===6)droite=5;
    for(let vert=0;vert<n;vert++)for(let j=0;j<2;j++){
      const x=droite-j,haut=((droite+1)&2)===0,y=haut?n-1-vert:vert;
      if(!F[y][x]&&i<mots.length*8){M[y][x]=((mots[i>>>3]>>>(7-(i&7)))&1)===1;i++;}
    }
  }
  // masque : on garde celui qui pénalise le moins (suites, carrés, équilibre)
  const MASQUES=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,x=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
  const appliquerMasque=k=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&MASQUES[k](x,y))M[y][x]=!M[y][x];};
  const penalite=()=>{
    let p=0,noirs=0;
    for(let a=0;a<n;a++){let lx=1,ly=1;for(let b=1;b<n;b++){
      if(M[a][b]===M[a][b-1]){lx++;if(lx===5)p+=3;else if(lx>5)p++;}else lx=1;
      if(M[b][a]===M[b-1][a]){ly++;if(ly===5)p+=3;else if(ly>5)p++;}else ly=1;}}
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(M[y][x])noirs++;if(x<n-1&&y<n-1&&M[y][x]===M[y][x+1]&&M[y][x]===M[y+1][x]&&M[y][x]===M[y+1][x+1])p+=3;}
    return p+Math.floor(Math.abs(noirs*20-n*n*10)/(n*n))*10;
  };
  let mieux=0,min=Infinity;
  for(let k=0;k<8;k++){appliquerMasque(k);format(k);const p=penalite();if(p<min){min=p;mieux=k;}appliquerMasque(k);}
  appliquerMasque(mieux);format(mieux);
  return M;
}
function qr(texte,couleur){
  const M=qrMatrice(texte),n=M.length;let d='';
  M.forEach((l,y)=>l.forEach((b,x)=>{if(b)d+=`M${x+4} ${y+4}h1v1h-1z`;}));
  return `<svg class="qr" viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges" role="img" aria-label="QR code : ${texte.replace(/[<&"]/g,'')}"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="${couleur||'#000'}"/></svg>`;
}

/* ---------- télécommande : les flèches déplacent le focus vers l'élément le plus proche ---------- */
function telecommande(){
  const SEL='button:not([disabled]),a[href],input,select,[tabindex]:not([tabindex="-1"])';
  const visibles=()=>[...document.querySelectorAll(SEL)].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.closest('[hidden],[inert]');});
  document.addEventListener('keydown',e=>{
    const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(!dir)return;
    const a=document.activeElement;
    if(a&&a.tagName==='INPUT'&&dir[1]===0&&a.value)return; // flèches gauche/droite dans un champ rempli : le curseur
    if(a&&a.tagName==='SELECT')return;
    const ls=visibles();if(!ls.length)return;
    e.preventDefault();
    if(!a||a===document.body||!ls.includes(a)){ls[0].focus();return;}
    const r=a.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    let mieux=null,min=Infinity;
    for(const b of ls){
      if(b===a)continue;
      const q=b.getBoundingClientRect(),bx=q.left+q.width/2,by=q.top+q.height/2,dx=bx-cx,dy=by-cy;
      const avance=dx*dir[0]+dy*dir[1];if(avance<=4)continue;
      const cote=Math.abs(dx*dir[1])+Math.abs(dy*dir[0]);
      const s=avance+cote*2.5;
      if(s<min){min=s;mieux=b;}
    }
    if(mieux){mieux.focus();mieux.scrollIntoView({block:'nearest',inline:'nearest'});}
  });
}
/* ---------- garder l'écran allumé ---------- */
let verrou=null,veut=false;
async function eveil(on=true){
  veut=on;
  if(!on){if(verrou){verrou.release().catch(()=>{});verrou=null;}return;}
  if(verrou||!navigator.wakeLock||document.hidden)return;
  try{verrou=await navigator.wakeLock.request('screen');verrou.addEventListener('release',()=>{verrou=null;});}catch(e){}
}
document.addEventListener('visibilitychange',()=>{if(veut&&!document.hidden)eveil(true);});

const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const adresse=(page,code)=>new URL(page+(code?'#'+code:''),location.href).href;
return {req,store,creer,rejoindre,suivre,qr,qrMatrice,telecommande,eveil,esc,adresse,uid};
})();
