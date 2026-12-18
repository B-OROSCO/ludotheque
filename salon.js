/* La Ludothèque au salon : une télé affiche la partie, chaque joueur joue sur son téléphone.
   Ce fichier sert aux deux côtés (tv.html et manette.html) :
   - Salon.creer / rejoindre / suivre : liaison avec le relais (api/salle.php sur le site publié,
     ou serveur-local.py sur un ordinateur du réseau local), puis liaison directe WebRTC
     télé ↔ téléphones sur le Wi-Fi, qui continue même si internet tombe (voir Lien) ;
   - Salon.qr(texte) : un QR code en SVG, sans bibliothèque extérieure, pour rejoindre depuis un téléphone ;
   - Salon.telecommande() : déplacement du focus avec les flèches de la télécommande (Android TV) ;
   - Salon.eveil() : empêche la télé de se mettre en veille pendant la partie. */
window.Salon=(()=>{
const API='api/salle.php';
async function req(action,corps,q,ms){
  let r,j;
  const arret=typeof AbortController==='function'?new AbortController():null,t=arret&&setTimeout(()=>arret.abort(),ms||10000);
  try{
    const o=corps?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corps)}:{cache:'no-store'};
    if(arret)o.signal=arret.signal;
    r=await fetch(API+'?action='+action+(q||''),o);
    j=await r.json();
  }catch(e){const x=new Error('Connexion au serveur de parties impossible.');x.reseau=true;throw x;}
  finally{clearTimeout(t);}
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
/* suit la salle : h.coup(data,place) pour chaque coup dans l'ordre, h.etat(ok,message).
   Réseau local : dès que possible, chaque téléphone ouvre une liaison directe WebRTC avec la télé
   (place 0), sur le Wi-Fi de la maison. Le relais ne sert alors qu'à la mise en relation :
   - les téléphones reliés n'interrogent plus le serveur, la télé leur transmet tous les coups ;
   - la télé recopie leurs coups sur le relais, qui garde l'ordre officiel tant qu'internet répond ;
   - si internet tombe, la télé numérote elle-même les coups et la partie continue sur le Wi-Fi ;
     au retour, elle recopie ces coups sur le relais (rattacher) ;
   - sans liaison directe (navigateur trop ancien, Wi-Fi qui isole les appareils…), rien ne change :
     on interroge le relais comme avant. */
const RTC=typeof RTCPeerConnection==='function';
const ICE=[{urls:'stun:stun.l.google.com:19302'}];
const SANS_INTERNET='Internet coupé : la partie continue sur le Wi-Fi.';
const json=o=>JSON.stringify(o);
const complet=pc=>new Promise(ok=>{ // on attend les candidats (au plus 2,5 s) pour tout envoyer en un message
  const fin=()=>ok(pc.localDescription.sdp);
  if(pc.iceGatheringState==='complete')return fin();
  const t=setTimeout(fin,2500);
  pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);fin();}});
});
class Lien{
  constructor(info,h){
    Object.assign(this,info);this.h=h;this.vu=0;this.actif=true;this.joueurs=[];this.ok=true;this.msg='';
    this.file=Promise.resolve();this.reveil=null;
    this.gen=null;this.sigVu=0;this.rattrape=false;this.tampon=new Map();this.ids=new Set();
    this.attente=new Map();            // téléphone : coups envoyés, pas encore revenus
    this.tele=this.place===0;          // la télé (ou l'appareil qui a créé la salle) sert de relais local
    this.log=[];this.aPoster=[];this.nonVus=new Map();this.local=null;this.pairs=new Map();
    this.pc=null;this.dc=null;this.relie=false;this.essai=0;this.prochain=Date.now()+500;this.offre=null;
    if(this.tele){const m=store.get('salon-local-'+this.code);if(m&&Array.isArray(m.coups)&&m.coups.length)this.local={base:m.base,coups:m.coups,ancien:true};}
    this.boucle();
    if(RTC&&this.place>=0&&this.cle)this.minuteur=setInterval(()=>this.battre(),2000);
  }
  /* liaison directe ouverte (télé : avec au moins un téléphone) */
  get direct(){return this.tele?[...this.pairs.values()].some(x=>x.pret):this.relie;}
  async boucle(){
    while(this.actif){
      try{
        if(this.tele&&this.local)await this.rattacher();
        if(this.tele||!this.relie){
          const r=await req('suivre',null,'&code='+this.code+'&depuis='+this.vu+(this.cle&&this.place>=0?'&cle='+this.cle+'&sig='+this.sigVu:''));
          if(!this.actif)return;
          this.recu(r);
        }
      }catch(e){
        if(!this.actif)return;
        if(e.statut===404){this.etat(false,'Cette partie n’existe plus.');this.fermer();return;}
        if(this.tele&&(this.local||this.couper()))this.etat(true,SANS_INTERNET);
        else this.etat(false,'Connexion perdue, nouvel essai…');
      }
      await new Promise(ok=>{const t=setTimeout(ok,document.hidden?4000:this.relie?1500:650);this.reveil=()=>{clearTimeout(t);ok();};});
      this.reveil=null;
    }
  }
  recu(r){
    if(this.tele&&this.local)return; // internet est tombé pendant la requête
    const g=r.gen||0;
    if(this.gen===null||this.tele)this.gen=g;
    else if(g!==this.gen)return this.recharger();
    if(!this.tele&&r.total!=null&&r.total<this.vu){ // coups vus par la télé seule, pas encore recopiés
      this.avance=this.avance||Date.now();
      if(Date.now()-this.avance>20000)this.recharger();
      return;
    }
    this.avance=0;
    if(r.joueurs&&json(r.joueurs)!==json(this.joueurs)){this.joueurs=r.joueurs;if(this.tele)this.diffuser({t:'j',joueurs:this.joueurs});}
    if(Array.isArray(r.sig))for(const s of r.sig){if(s.k<=this.sigVu)continue;this.sigVu=s.k;this.signal(s.de,s.data);}
    let neuf=false;
    for(const c of r.coups||[])if(this.ajouter(c))neuf=true;
    this.rattrape=true;
    if(neuf||!this.ok||this.msg)this.etat(true,'');
  }
  /* applique les coups dans l'ordre (n), en gardant de côté ceux arrivés en avance */
  ajouter(c){
    if(!c||c.n<=this.vu)return false;
    if(c.n>this.vu+1){this.tampon.set(c.n,c);return false;}
    while(c){
      this.tampon.delete(c.n);this.vu=c.n;
      const d=c.data||{};
      if(d._id){this.ids.add(d._id);this.attente.delete(d._id);this.nonVus.delete(d._id);}
      if(this.tele){this.log.push(c);this.diffuser({t:'c',c});}
      try{this.h.coup(d,c.place);}catch(x){console.error(x);}
      c=this.tampon.get(this.vu+1);
    }
    return true;
  }
  etat(ok,msg){this.ok=ok;this.msg=msg||'';this.h.etat&&this.h.etat(ok,this.msg);}
  recharger(){if(this.recharge)return;this.recharge=true;this.fermer();setTimeout(()=>location.reload(),300);}
  envoyer(data){
    if(this.place<0)return;
    const d={...data,_id:uid()};
    if(this.tele)return this.entree(0,d);
    this.attente.set(d._id,d);
    if(this.relie)try{this.dc.send(json({t:'coup',d}));return;}catch(x){}
    this.poster(d);
  }
  /* message éphémère (ex. position d'une pièce qui tombe) : seulement sur les liaisons directes,
     jamais écrit sur le relais ni rejoué ; perdu sans liaison directe. h.eclair(data,place) le reçoit. */
  eclair(data){
    if(this.place<0)return false;
    if(this.tele){this.diffuser({t:'v',p:0,d:data});return true;}
    if(!this.relie)return false;
    try{this.dc.send(json({t:'v',d:data}));return true;}catch(e){return false;}
  }
  eclairRecu(d,p){if(this.h.eclair)try{this.h.eclair(d,p);}catch(x){console.error(x);}}
  /* téléphone sans liaison directe : par le relais, dans l'ordre, avec nouveaux essais */
  poster(d){
    this.file=this.file.then(async()=>{
      for(let t=0;this.actif;t++){
        if(!this.attente.has(d._id))return; // déjà revenu (par la télé)
        if(this.relie)try{this.dc.send(json({t:'coup',d}));return;}catch(x){}
        try{await req('jouer',{code:this.code,cle:this.cle,data:d});if(this.reveil)this.reveil();return;}
        catch(e){if(!e.reseau){this.attente.delete(d._id);this.etat(false,e.message);return;}this.etat(false,'Envoi… nouvel essai');await pause(Math.min(6000,600*(t+1)));}
      }
    });
  }

  /* ---------- côté télé ---------- */
  entree(place,d){ // un coup de la télé, ou d'un téléphone relié en direct
    if(!d||!d._id||this.ids.has(d._id)||this.nonVus.has(d._id)||this.aPoster.some(x=>x.d._id===d._id))return;
    if(this.local&&this.peutNumeroter())return this.numeroter(place,d);
    this.aPoster.push({place,d});this.vider();
  }
  peutNumeroter(){return this.rattrape&&!(this.local&&this.local.ancien);}
  numeroter(place,d){ // sans internet : la télé fixe elle-même l'ordre des coups
    this.local.coups.push({place,data:d});
    store.set('salon-local-'+this.code,{base:this.local.base,coups:this.local.coups});
    this.ajouter({n:this.vu+1,place,data:d});
    this.etat(true,SANS_INTERNET);
  }
  async vider(){
    if(this.vidage)return;this.vidage=true;
    try{
      for(let t=0;this.actif&&this.aPoster.length;){
        if(this.local&&this.peutNumeroter()){for(const x of this.aPoster.splice(0))this.numeroter(x.place,x.d);break;}
        const x=this.aPoster[0];
        try{
          await req('jouer',{code:this.code,cle:this.cle,data:x.d,place:x.place},null,4000);
          this.aPoster.shift();t=0;
          if(!this.ids.has(x.d._id))this.nonVus.set(x.d._id,x);
          if(this.reveil)this.reveil();
        }catch(e){
          if(!e.reseau){this.aPoster.shift();this.etat(false,e.message);continue;}
          if(!this.couper()){this.etat(false,'Envoi… nouvel essai');await pause(Math.min(6000,600*(++t)));}
        }
      }
    }finally{this.vidage=false;}
  }
  /* internet ne répond plus : si des téléphones sont reliés en direct, la télé prend le relais */
  couper(){
    if(this.local)return this.peutNumeroter();
    if(!this.direct||!this.rattrape)return false;
    this.local={base:this.vu,coups:[]};
    for(const x of [...this.nonVus.values()])this.numeroter(x.place,x.d); // envoyés mais pas encore revus
    this.nonVus.clear();
    this.etat(true,SANS_INTERNET);
    return true;
  }
  async rattacher(){
    const L=this.local;
    if(!L.coups.length){this.local=null;return;}
    const k=L.coups.length;
    const r=await req('rattacher',{code:this.code,cle:this.cle,base:L.base,coups:L.coups.slice(0,k)},null,10000);
    if(this.local!==L)return;
    this.local=L.coups.length>k?{base:L.base+k,coups:L.coups.slice(k)}:null; // joués pendant l'envoi
    store.set('salon-local-'+this.code,this.local&&{base:this.local.base,coups:this.local.coups});
    if(L.ancien&&!this.local){/* télé rechargée : elle relit la partie depuis le début */}
    this.gen=r.gen;this.diffuser({t:'g',gen:r.gen});
    this.etat(true,'');
  }
  diffuser(o,sauf){const s=json(o);for(const [k,x] of this.pairs)if(x.pret&&k!==sauf)try{x.dc.send(s);}catch(e){}}
  async accueillir(p,m){ // offre d'un téléphone : on répond, il ouvre le canal
    const ancien=this.pairs.get(p);if(ancien)this.lacher(p,ancien);
    const x={pc:new RTCPeerConnection({iceServers:ICE}),dc:null,pret:false,t:Date.now()};
    this.pairs.set(p,x);
    x.pc.onconnectionstatechange=()=>{if(/failed|closed/.test(x.pc.connectionState))this.lacher(p,x);};
    x.pc.ondatachannel=e=>{
      const dc=e.channel;x.dc=dc;
      dc.onmessage=ev=>{x.t=Date.now();let o;try{o=JSON.parse(ev.data);}catch(er){return;}this.duTelephone(p,x,o);};
      dc.onclose=()=>this.lacher(p,x);
    };
    try{
      await x.pc.setRemoteDescription({type:'offer',sdp:m.sdp});
      await x.pc.setLocalDescription(await x.pc.createAnswer());
      const sdp=await complet(x.pc);
      if(this.pairs.get(p)!==x)return;
      await req('signal',{code:this.code,cle:this.cle,pour:p,data:{t:'reponse',id:m.id,sdp}});
    }catch(e){this.lacher(p,x);}
  }
  duTelephone(p,x,o){
    if(o.t==='salut'){
      if(o.gen!==this.gen||(this.local&&o.vu>this.local.base&&o.vu!==this.vu)){try{x.dc.send(json({t:'refus'}));}catch(e){}return;}
      x.pret=true;
      x.dc.send(json({t:'bienvenue',gen:this.gen,joueurs:this.joueurs}));
      const ls=this.log.slice(o.vu);
      for(let i=0;i<ls.length;i+=40)x.dc.send(json({t:'cs',cs:ls.slice(i,i+40)}));
    }else if(o.t==='coup'&&x.pret&&o.d)this.entree(p,o.d);
    else if(o.t==='v'&&x.pret){this.eclairRecu(o.d,p);this.diffuser({t:'v',p,d:o.d},p);}
  }
  lacher(p,x){
    if(this.pairs.get(p)===x)this.pairs.delete(p);
    x.pret=false;try{x.pc.close();}catch(e){}
  }

  /* ---------- côté téléphone ---------- */
  async proposer(){
    this.essai++;this.prochain=Date.now()+Math.min(120000,10000*2**Math.min(this.essai,4));
    this.couperDirect();
    const pc=new RTCPeerConnection({iceServers:ICE}),dc=pc.createDataChannel('salon');
    this.pc=pc;this.dc=dc;
    pc.onconnectionstatechange=()=>{if(pc===this.pc&&/failed|closed/.test(pc.connectionState))this.perteDirect();};
    dc.onopen=()=>{if(dc!==this.dc)return;this.dcT=Date.now();dc.send(json({t:'salut',vu:this.vu,gen:this.gen}));};
    dc.onmessage=ev=>{if(dc!==this.dc)return;this.dcT=Date.now();let o;try{o=JSON.parse(ev.data);}catch(e){return;}this.duTele(o);};
    dc.onclose=()=>{if(dc===this.dc)this.perteDirect();};
    try{
      await pc.setLocalDescription(await pc.createOffer());
      const sdp=await complet(pc);
      if(pc!==this.pc)return;
      this.offre=uid();
      await req('signal',{code:this.code,cle:this.cle,pour:0,data:{t:'offre',id:this.offre,sdp}});
    }catch(e){if(pc===this.pc)this.couperDirect();}
  }
  duTele(o){
    if(o.t==='bienvenue'){
      if(o.gen!==this.gen)return this.recharger();
      this.relie=true;this.essai=0;if(o.joueurs)this.joueurs=o.joueurs;
      for(const d of this.attente.values())try{this.dc.send(json({t:'coup',d}));}catch(e){}
      this.etat(true,'');
    }else if(o.t==='refus')this.couperDirect();
    else if(o.t==='c'||o.t==='cs'){
      let neuf=false;for(const c of o.cs||[o.c])if(this.ajouter(c))neuf=true;
      if(neuf||!this.ok)this.etat(true,'');
    }else if(o.t==='g')this.gen=o.gen;
    else if(o.t==='v')this.eclairRecu(o.d,o.p);
    else if(o.t==='j')this.joueurs=o.joueurs;
  }
  signal(de,m){
    if(!RTC||!m)return;
    if(this.tele&&m.t==='offre'&&m.sdp)this.accueillir(de,m);
    else if(!this.tele&&de===0&&m.t==='reponse'&&m.id===this.offre&&this.pc&&this.pc.signalingState==='have-local-offer')
      this.pc.setRemoteDescription({type:'answer',sdp:m.sdp}).catch(()=>{});
  }
  couperDirect(){
    const pc=this.pc;this.pc=null;this.dc=null;this.relie=false;this.offre=null;
    if(pc)try{pc.close();}catch(e){}
  }
  perteDirect(){ // liaison coupée : retour au relais, et les coups pas encore revenus repartent par là
    const etait=this.relie;this.couperDirect();
    if(!etait)return;
    this.essai=0;this.prochain=Date.now()+1500;
    for(const d of this.attente.values())this.poster(d);
    if(this.reveil)this.reveil();
  }
  battre(){ // toutes les 2 s : signe de vie sur les liaisons directes, et nouvel essai si besoin
    if(!this.actif)return;
    const t=Date.now(),p='{"t":"p"}';
    if(this.tele){
      for(const [k,x] of this.pairs){
        if(x.pret)try{x.dc.send(p);}catch(e){}
        if(t-x.t>(x.pret?10000:25000))this.lacher(k,x);
      }
    }else if(this.relie){
      try{this.dc.send(p);}catch(e){}
      if(t-this.dcT>10000)this.perteDirect();
    }else if(this.rattrape&&this.ok&&t>=this.prochain&&!document.hidden)this.proposer();
  }
  fermer(){
    this.actif=false;clearInterval(this.minuteur);
    this.couperDirect();for(const [k,x] of this.pairs)this.lacher(k,x);
    if(this.reveil)this.reveil();
  }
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
