/* Clichés : ce qui est commun à la version du site (cliches.js), à la télé (cliches-tv.html)
   et aux téléphones (cliches-manette.html).
   - outils photos : lecture d'un fichier, réduction en JPEG, « images surprises », IndexedDB ;
   - partie au salon : état = rejeu du journal de coups (appliquer), le même sur la télé et chaque téléphone.
     Coups : ecran (la télé), entrer {nom}, regarder {v}, lancer {g}, q {q}, ph {r,k,nk,d,i}, v {r,b,w}, suite {r}, salon.
     Une photo n'est envoyée qu'au moment où elle est jouée, découpée en morceaux (ph) pour tenir dans le relais. */
window.ClichesRegles=(()=>{
const MIN=2,MAX=10,MORCEAU=15000;
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=(a,rnd=Math.random)=>{for(let i=a.length-1;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const graine=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};};
const IDEES=['Ma tête le lundi matin','La pochette du prochain album de mon groupe','Ce que je ressens quand il reste une seule part de gâteau','Le résumé de mes dernières vacances','Mon plan pour devenir riche','Ce qu’il y a vraiment au fond de mon sac','La couverture de mon autobiographie','Le pire cadeau d’anniversaire','Quand le Wi-Fi coupe en pleine soirée','Ma tenue pour un premier rendez-vous','La photo qui ferait un bon timbre-poste','Mon humeur quand on me réveille trop tôt','Le nouveau monument de la ville','La preuve que les extraterrestres existent','Ce que je fais pendant les réunions','La carte postale idéale pour ma belle-famille','Le prochain sport olympique','L’affiche d’un film d’horreur','Ma réaction quand on me demande de ranger','Le logo de ma future entreprise','Le petit-déjeuner d’un dragon','Moi dans vingt ans','La raison de mon retard','L’animal de compagnie de mes rêves','Le dernier selfie avant la catastrophe','Ce que voit le chat quand on part travailler','Le cadeau parfait pour la fête des pères','Une œuvre d’art qui vaut des millions','Le décor de mon prochain clip','La photo à ne surtout pas montrer à ma grand-mère'];
const EMO='🐱🐶🦄🍕🌮🚀🏖️🎸🦖🐙🧀🥐🐸🦆🍩🎃👻🤖🧙🐌🦒🌋🛁🚲🧦🥦🐧🦔🍉👑🦩🐝🍔🎈🏰🧸🌵🦀🛸🐢'.match(/\p{Extended_Pictographic}\uFE0F?/gu);

/* ---------- photos ---------- */
function charger(file){
  return new Promise(ok=>{
    const u=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{URL.revokeObjectURL(u);ok(im);};
    im.onerror=()=>{URL.revokeObjectURL(u);ok(null);};
    im.src=u;
  });
}
function reduire(im,max,q){
  const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height,k=Math.min(1,max/Math.max(w,h));
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',q);
}
/* image surprise : un dessin d'emojis sur un fond coloré, pour jouer sans photos */
function surprise(){
  const c=document.createElement('canvas');c.width=640;c.height=480;const x=c.getContext('2d');
  const h=Math.random()*360|0,g=x.createLinearGradient(0,0,640,480);
  g.addColorStop(0,`hsl(${h} 70% 62%)`);g.addColorStop(1,`hsl(${(h+70)%360} 65% 38%)`);
  x.fillStyle=g;x.fillRect(0,0,640,480);
  x.fillStyle='#ffffff18';for(let i=0;i<6;i++){x.beginPath();x.arc(Math.random()*640,Math.random()*480,30+Math.random()*90,0,7);x.fill();}
  x.textAlign='center';x.textBaseline='middle';
  const e=shuffle(EMO.slice());
  x.font='230px serif';x.fillText(e[0],320,250);
  x.font='90px serif';x.fillText(e[1],110,110);x.fillText(e[2],540,380);
  return c.toDataURL('image/jpeg',.8);
}
/* photos pas encore jouées, gardées sur l'appareil (rechargement de la page) */
const IDB={
  db:null,
  ouvrir(){if(!this.db)this.db=new Promise((ok,ko)=>{try{const r=indexedDB.open('ludo-cliches',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error);}catch(e){ko(e);}});return this.db;},
  async lire(k){try{const db=await this.ouvrir();return await new Promise(ok=>{const r=db.transaction('p').objectStore('p').get(k);r.onsuccess=()=>ok(r.result||null);r.onerror=()=>ok(null);});}catch(e){return null;}},
  async ecrire(k,v){try{const db=await this.ouvrir();db.transaction('p','readwrite').objectStore('p').put(v,k);}catch(e){}}
};
/* découpe une photo en coups ph pour le relais (16 Ko au plus par coup) */
function morceaux(src,r,i){const nk=Math.ceil(src.length/MORCEAU),l=[];for(let k=0;k<nk;k++)l.push({t:'ph',r,i,k,nk,d:src.slice(k*MORCEAU,(k+1)*MORCEAU)});return l;}

/* ---------- une partie (état commun) ---------- */
function manche(){return {prop:{},parts:{},votes:{},order:null};}
function partie(n,noms,g){return {n,noms,g,q:Array(n).fill(null),R:Array.from({length:n},manche),r:0,fini:false};}
/* ordre d'affichage des photos de la manche r, le même sur tous les appareils */
function ordre(G,r){const R=G.R[r];if(!R.order)R.order=shuffle([...Array(G.n).keys()],G.g!=null?graine(G.g+'/'+r):Math.random);return R.order;}
const complet=(G,r)=>Object.keys(G.R[r].prop).length===G.n;
const nbVotes=(G,r)=>Object.keys(G.R[r].votes).length;
const nbQ=G=>G.q.filter(x=>x!=null).length;
function compte(G,r){
  const R=G.R[r],n=G.n,b=Array(n).fill(0),w=Array(n).fill(0),pb=Array.from({length:n},()=>[]),pw=Array.from({length:n},()=>[]);
  for(const [v,x] of Object.entries(R.votes)){if(x.b>=0){b[x.b]++;pb[x.b].push(+v);}if(x.w>=0){w[x.w]++;pw[x.w].push(+v);}}
  return {b,w,pb,pw};
}
function totaux(G){
  const n=G.n,t=Array(n).fill(0),b=Array(n).fill(0),w=Array(n).fill(0);
  for(let r=0;r<n;r++){if(nbVotes(G,r)<n)continue;const c=compte(G,r);for(let p=0;p<n;p++){t[p]+=c.b[p]-c.w[p];b[p]+=c.b[p];w[p]+=c.w[p];}}
  return {t,b,w};
}
/* classement : points, puis votes « meilleure » ; premiers = ex æquo en tête */
function classement(G){
  const t=totaux(G),o=[...Array(G.n).keys()].sort((a,z)=>t.t[z]-t.t[a]||t.b[z]-t.b[a]);
  const premiers=o.filter(p=>t.t[p]===t.t[o[0]]&&t.b[p]===t.b[o[0]]);
  return {t,o,premiers};
}
/* où en est la partie : prep (questions), prop (photos), vote, res (résultats de la manche G.r), fin */
function etape(G){
  if(nbQ(G)<G.n)return 'prep';
  if(G.r>=G.n)return 'fin';
  if(!complet(G,G.r))return 'prop';
  if(nbVotes(G,G.r)<G.n)return 'vote';
  return 'res';
}
/* une photo reçue en morceaux */
function ajouterMorceau(G,i,d){
  const R=G.R[d.r];if(!R||R.prop[i]!=null)return false;
  const nk=d.nk|0;if(nk<1||nk>80||!(d.k>=0&&d.k<nk)||typeof d.d!=='string')return false;
  const m=R.parts[i]||(R.parts[i]={nk,a:[]});
  if(m.nk!==nk)return false;
  m.a[d.k]=d.d;
  if(m.a.filter(x=>x!=null).length===nk){R.prop[i]=m.a.join('');delete R.parts[i];}
  return true;
}
/* à 3 et plus : une meilleure et une pire, différentes, jamais la sienne.
   À 2 : un seul avis sur la photo de l'autre, réussie (b) ou ratée (w) ; l'autre champ vaut -1. */
function voteValide(G,i,d){
  const R=G.R[d.r],ok=x=>Number.isInteger(x)&&x>=0&&x<G.n&&x!==i;
  if(!R||!complet(G,d.r)||R.votes[i]!=null)return false;
  if(G.n===2)return (ok(d.b)&&d.w===-1)||(ok(d.w)&&d.b===-1);
  return ok(d.b)&&ok(d.w)&&d.b!==d.w;
}

/* ---------- au salon ---------- */
function salonVide(){return {phase:'salon',joueurs:[],G:null,qui:[],parties:0,usage:{}};}
/* joueurs inscrits (places des téléphones), dans l'ordre d'arrivée */
function inscrits(S){return S.joueurs.map((j,p)=>({j,p})).filter(x=>x.j&&x.j.nom&&!x.j.ecran&&!x.j.regarde).map(x=>x.p);}
function manque(S){
  const n=inscrits(S).length;
  if(n<MIN)return `Il faut au moins ${MIN} joueurs (${n} pour l’instant).`;
  if(n>MAX)return `${MAX} joueurs au plus : ${n-MAX} doivent choisir « Je regarde seulement ».`;
  return '';
}
const indice=(S,place)=>S.qui.indexOf(place);
function appliquer(S,d,p){
  if(!d||typeof d!=='object')return;
  const j=S.joueurs[p]||(S.joueurs[p]={});
  switch(d.t){
    case 'ecran':j.ecran=true;break;
    case 'entrer':j.nom=String(d.nom||'').trim().slice(0,20)||('Joueur '+p);break;
    case 'regarder':if(S.phase==='salon')j.regarde=!!d.v;break;
    case 'lancer':{
      if(S.G&&!S.G.fini&&S.phase==='jeu')return;
      if(manque(S))return;
      S.qui=inscrits(S);
      S.G=partie(S.qui.length,S.qui.map(q=>S.joueurs[q].nom),d.g|0);
      S.phase='jeu';S.parties++;S.usage={};
      break;
    }
    case 'salon':S.phase='salon';S.G=null;S.qui=[];break;
    default:{
      const G=S.G;if(!G||S.phase!=='jeu')return;
      /* tout le monde (télé comprise) peut passer à la question suivante */
      if(d.t==='suite'){if(d.r===G.r&&etape(G)==='res'){G.r++;if(G.r>=G.n)G.fini=true;}return;}
      const i=indice(S,p);if(i<0)return;
      if(d.t==='q'){if(G.q[i]==null&&typeof d.q==='string'&&d.q.trim())G.q[i]=d.q.trim().slice(0,140);}
      else if(d.t==='ph'){if(nbQ(G)===G.n&&d.r>=0&&d.r<G.n&&ajouterMorceau(G,i,d)&&d.i!=null)(S.usage[p]||(S.usage[p]=new Set())).add(d.i);}
      else if(d.t==='v'){if(voteValide(G,i,d))G.R[d.r].votes[i]={b:d.b,w:d.w};}
    }
  }
}
return {MIN,MAX,MORCEAU,esc,shuffle,graine,IDEES,charger,reduire,surprise,IDB,morceaux,
  partie,ordre,complet,nbVotes,nbQ,compte,totaux,classement,etape,ajouterMorceau,voteValide,
  salonVide,inscrits,manque,indice,appliquer};
})();
