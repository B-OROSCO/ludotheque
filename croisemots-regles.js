/* Croisemots : ce que partagent le jeu sur un écran (croisemots.js), l'écran télé (tv-croisemots.html)
   et les téléphones-chevalets (manette-croisemots.html) : le matériel, le calcul des points,
   l'ordinateur, et les règles de la partie « salon » où la télé montre le plateau et chaque joueur
   tient son chevalet sur son téléphone. */
window.CroisemotsRegles=(()=>{
/* ---------- matériel ---------- */
const N=15,C=112;
const VAL={A:1,B:3,C:3,D:2,E:1,F:4,G:2,H:4,I:1,J:8,K:10,L:1,M:2,N:1,O:1,P:3,Q:8,R:1,S:1,T:1,U:1,V:4,W:10,X:10,Y:10,Z:10,'?':0};
const DIST={A:9,B:2,C:2,D:3,E:15,F:2,G:2,H:2,I:8,J:1,K:1,L:5,M:3,N:6,O:6,P:2,Q:1,R:6,S:6,T:6,U:6,V:2,W:1,X:1,Y:1,Z:1,'?':2};
/* cases bonus : un huitième du plateau, reproduit par symétrie */
const PREM=(()=>{
  const p=Array(N*N).fill('');
  const huit={m3:[[0,4]],m2:[[2,2],[3,6],[5,5]],l3:[[0,0],[1,5],[4,4]],l2:[[0,7],[1,3],[2,6],[5,7],[6,6]]};
  for(const k in huit)for(const[r,c]of huit[k])for(const[a,b]of[[r,c],[c,r]])for(const x of[a,N-1-a])for(const y of[b,N-1-b])p[x*N+y]=k;
  p[C]='ctr';return p;
})();
const ETIQ={l2:'L×2',l3:'L×3',m2:'M×2',m3:'M×3',ctr:''};
const val=t=>t.j?0:VAL[t.l];
/* hasard à graine : même sac sur tous les appareils d'une partie */
const alea=g=>()=>{g|=0;g=g+0x6D2B79F5|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const melanger=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};

/* ---------- évaluation d'un coup ----------
   b : plateau (null ou {l,j}), t : lettres posées [{i,l,j}]. Rend {mots:[{m,p}], total} ou {err}. */
function evaluer(b,t,Dico){
  if(!t.length)return {err:'Posez au moins une lettre.'};
  const pose=new Map();
  for(const x of t){if(b[x.i]||pose.has(x.i))return {err:'Case déjà occupée.'};pose.set(x.i,x);}
  const at=i=>pose.get(i)||b[i];
  const vide=!b.some(Boolean);
  if(vide&&!pose.has(C))return {err:'Le premier mot doit passer par l’étoile du centre.'};
  if(vide&&t.length<2)return {err:'Le premier mot a au moins deux lettres.'};
  const lig=new Set(t.map(x=>x.i/N|0)),col=new Set(t.map(x=>x.i%N));
  /* mot qui passe par i dans un sens (dr,dc) */
  const mot=(i,dr,dc)=>{
    let r=i/N|0,c=i%N;
    while(r-dr>=0&&c-dc>=0&&at((r-dr)*N+c-dc)){r-=dr;c-=dc;}
    const L=[];while(r<N&&c<N&&at(r*N+c)){L.push(r*N+c);r+=dr;c+=dc;}
    return L;
  };
  let sens;
  if(t.length>1){if(lig.size===1)sens=[0,1];else if(col.size===1)sens=[1,0];else return {err:'Les lettres vont sur une seule ligne ou une seule colonne.'};}
  else sens=mot(t[0].i,0,1).length>1?[0,1]:[1,0];
  const principal=mot(t[0].i,sens[0],sens[1]);
  for(const x of t)if(!principal.includes(x.i))return {err:'Les lettres doivent se suivre, sans trou.'};
  const listes=[];
  if(principal.length>1)listes.push(principal);
  for(const x of t){const m=mot(x.i,sens[1],sens[0]);if(m.length>1)listes.push(m);}
  if(!listes.length)return {err:'Un mot a au moins deux lettres.'};
  if(!vide&&!listes.some(L=>L.some(i=>!pose.has(i))))return {err:'Le mot doit toucher une lettre déjà posée.'};
  const mots=[],faux=[];let total=0;
  for(const L of listes){
    let s=0,f=1;
    for(const i of L){const x=at(i);let v=val(x);
      if(pose.has(i)){const p=PREM[i];if(p==='l2')v*=2;else if(p==='l3')v*=3;else if(p==='m2'||p==='ctr')f*=2;else if(p==='m3')f*=3;}
      s+=v;}
    const m=L.map(i=>at(i).l).join('');
    mots.push({m,p:s*f});total+=s*f;
    if(Dico&&!Dico.existe(m))faux.push(m);
  }
  if(t.length===7)total+=50;
  if(faux.length)return {err:(faux.length>1?'Ces mots ne sont pas':'Ce mot n’est pas')+' dans le dictionnaire : '+faux.join(', ')+'.',faux,mots,total};
  return {mots,total,bonus:t.length===7};
}

/* ---------- l'ordinateur : tous les coups possibles avec un chevalet ---------- */
function generer(b,chev,D){
  const T=D.trie(),{fils,frere,lettre,fin,enfant}=T;
  const cnt=new Int8Array(27);for(const l of chev)cnt[l==='?'?26:l.charCodeAt(0)-65]++;
  const code=i=>b[i].l.charCodeAt(0)-65;
  const vide=!b.some(Boolean),vus=new Set(),res=[];
  const TOUT=(1<<26)-1;
  for(const H of[true,false]){
    const idx=H?(li,p)=>li*N+p:(li,p)=>p*N+li;
    /* contrôles croisés : lettres permises sur chaque case vide d'après le mot perpendiculaire */
    const croix=new Int32Array(N*N),ancre=new Uint8Array(N*N);
    for(let li=0;li<N;li++)for(let p=0;p<N;p++){
      const i=idx(li,p);if(b[i])continue;
      const voisin=(l2,p2)=>l2>=0&&l2<N&&p2>=0&&p2<N&&b[idx(l2,p2)];
      if(vide?i===C:(voisin(li-1,p)||voisin(li+1,p)||voisin(li,p-1)||voisin(li,p+1)))ancre[i]=1;
      if(!voisin(li-1,p)&&!voisin(li+1,p)){croix[i]=TOUT;continue;}
      let a=li;while(a>0&&b[idx(a-1,p)])a--;
      let nd=0;for(let k=a;k<li&&nd>=0;k++)nd=enfant(nd,code(idx(k,p)));
      let m=0;
      if(nd>=0)for(let c=fils[nd];c>=0;c=frere[c]){
        let n2=c;for(let k=li+1;k<N&&b[idx(k,p)]&&n2>=0;k++)n2=enfant(n2,code(idx(k,p)));
        if(n2>=0&&fin[n2])m|=1<<lettre[c];
      }
      croix[i]=m;
    }
    for(let li=0;li<N;li++){
      const noter=pose=>{
        const k=pose.map(x=>x.i+x.l+(x.j?'*':'')).sort().join();if(vus.has(k))return;vus.add(k);
        const t=pose.map(x=>({i:x.i,l:x.l,j:x.j}));
        const e=evaluer(b,t,null);if(e.err)return;
        res.push({t,total:e.total,mots:e.mots});
      };
      const droite=(p,nd,pose,a)=>{
        if(p>=N||!b[idx(li,p)]){
          if(p>a&&fin[nd]&&pose.length)noter(pose);
          if(p>=N)return;
          const i=idx(li,p),m=croix[i];if(!m)return;
          for(let c=fils[nd];c>=0;c=frere[c]){
            const l=lettre[c];if(!(m>>l&1))continue;
            const L=String.fromCharCode(65+l);
            if(cnt[l]>0){cnt[l]--;pose.push({i,l:L,j:0});droite(p+1,c,pose,a);pose.pop();cnt[l]++;}
            if(cnt[26]>0){cnt[26]--;pose.push({i,l:L,j:1});droite(p+1,c,pose,a);pose.pop();cnt[26]++;}
          }
        }else{const c=enfant(nd,code(idx(li,p)));if(c>=0)droite(p+1,c,pose,a);}
      };
      for(let a=0;a<N;a++){
        const ia=idx(li,a);if(!ancre[ia])continue;
        if(a>0&&b[idx(li,a-1)]){
          let s=a-1;while(s>0&&b[idx(li,s-1)])s--;
          let nd=0;for(let k=s;k<a&&nd>=0;k++)nd=enfant(nd,code(idx(li,k)));
          if(nd>=0)droite(a,nd,[],a);
          continue;
        }
        let lim=0;for(let k=a-1;k>=0&&!b[idx(li,k)]&&!ancre[idx(li,k)];k--)lim++;
        const part=[];
        const gauche=(nd,lim)=>{
          droite(a,nd,part.map((x,k)=>({i:idx(li,a-part.length+k),l:x.l,j:x.j})),a);
          if(lim<=0)return;
          for(let c=fils[nd];c>=0;c=frere[c]){
            const l=lettre[c],L=String.fromCharCode(65+l);
            if(cnt[l]>0){cnt[l]--;part.push({l:L,j:0});gauche(c,lim-1);part.pop();cnt[l]++;}
            if(cnt[26]>0){cnt[26]--;part.push({l:L,j:1});gauche(c,lim-1);part.pop();cnt[26]++;}
          }
        };
        gauche(0,Math.min(lim,6));
      }
    }
  }
  return res;
}
/* ce qu'il reste sur le chevalet après le coup : un bon reliquat prépare le coup suivant */
function reliquat(chev,t){
  const r=chev.slice();for(const x of t){const k=r.indexOf(x.j?'?':x.l);if(k>=0)r.splice(k,1);}
  let v=0;const voy=r.filter(l=>'AEIOUY'.includes(l)).length;
  for(const l of r){if(l==='?')v+=22;else if(l==='S')v+=6;else if(l==='E')v+=1.5;else if('KWXYZ'.includes(l))v-=2;else if(l==='Q'&&!r.includes('U'))v-=7;}
  const vus={};for(const l of r){vus[l]=(vus[l]||0)+1;if(vus[l]>1&&l!=='?')v-=3*(vus[l]-1);}
  if(r.length)v-=Math.abs(voy-r.length*.42)*2.5;
  return v;
}
function choixIA(b,chev,niv,D,sac){
  const tous=generer(b,chev,D);
  if(!tous.length)return null;
  if(niv>=3){let best=null,bv=-1e9;for(const c of tous){const v=c.total+(sac>0?reliquat(chev,c.t):0);if(v>bv){bv=v;best=c;}}return best;}
  tous.sort((x,y)=>x.total-y.total);
  if(niv===2){const k=Math.min(tous.length-1,Math.floor(tous.length*(.72+Math.random()*.24)));return tous[k];}
  const doux=tous.filter(c=>c.total<=22&&c.t.length<=4);const L=doux.length?doux:tous;
  return L[Math.floor(L.length*(.25+Math.random()*.5))];
}

/* ---------- partie « salon » : une télé (ou aucune), un téléphone par joueur, et l'ordinateur si l'on veut ----------
   Tout l'état se déduit du journal des coups du relais (api/salle.php) : chaque appareil rejoue les mêmes
   coups dans le même ordre et retrouve le même plateau, les mêmes chevalets et le même sac (graine partagée).
   Les mots sont vérifiés dans le dictionnaire par le téléphone qui joue, avant l'envoi.
   Coups : ecran · regarde{on} · ia{n,niv} · lancer{g} · pose{n,p} · ech{n,l} · passe{n} · salon
   n = numéro du coup dans la partie : un coup en retard ou en double (deux appareils qui font jouer
   l'ordinateur en même temps) est ignoré partout. */
const MAXJ=4,NOMS_IA=['Ordinateur','Ordinateur 2','Ordinateur 3'];
function salonVide(){return {joueurs:[],phase:'salon',G:null,n:0,parties:0,ia:0,niv:2};}
function joueur(S,p){return S.joueurs[p]||(S.joueurs[p]={nom:'Joueur '+(p+1),ecran:false,regarde:false});}
const assis=S=>S.joueurs.map((j,p)=>j&&{...j,p}).filter(j=>j&&!j.ecran&&!j.regarde);
function manque(S){
  const h=assis(S).length,t=h+S.ia;
  if(!h)return 'Il faut au moins un joueur avec son téléphone.';
  if(t<2)return 'Il faut un deuxième joueur, ou l’ordinateur.';
  if(t>MAXJ)return 'Quatre joueurs au plus : '+(t-MAXJ)+' de trop (un joueur peut choisir de regarder).';
  return '';
}
function nouvelle(seed,joueurs,premier){
  const r=alea(seed),sac=[];
  for(const l in DIST)for(let k=0;k<DIST[l];k++)sac.push(l);
  melanger(sac,r);
  const G={seed,r,sac,b:Array(N*N).fill(null),j:joueurs.map(x=>({...x,chev:[],score:0})),tour:premier,passes:0,fini:false,log:[],neuf:[],n:0,dernier:null};
  for(let k=0;k<G.j.length;k++)tirer(G,(premier+k)%G.j.length);
  return G;
}
function tirer(G,p){const c=G.j[p].chev;while(c.length<7&&G.sac.length)c.push(G.sac.pop());}
const sommeChev=(G,p)=>G.j[p].chev.reduce((s,l)=>s+VAL[l],0);
function finir(G,qui){
  G.fini=true;
  if(qui!=null){let bonus=0;G.j.forEach((x,k)=>{if(k!==qui){const s=sommeChev(G,k);x.score-=s;bonus+=s;}});G.j[qui].score+=bonus;
    G.log.unshift(G.j[qui].nom+' a posé sa dernière lettre : +'+bonus+' (les lettres restantes des autres).');}
  else{G.j.forEach((x,k)=>{x.score-=sommeChev(G,k);});G.log.unshift('Plus personne ne peut jouer : chacun retire la valeur de ses lettres.');}
}
/* pose{p:[[case,lettre,joker]]}, ech{l:'ABC'}, passe : joué par la place G.tour */
function jouer(G,d){
  if(G.fini)return false;
  const p=G.tour,J=G.j[p];
  if(d.t==='pose'){
    const t=(Array.isArray(d.p)?d.p:[]).map(([i,l,j])=>({i:i|0,l:String(l||'').toUpperCase(),j:!!j}));
    if(!t.length||t.length>7||t.some(x=>x.i<0||x.i>=N*N||!/^[A-Z]$/.test(x.l)))return false;
    const e=evaluer(G.b,t,null);if(e.err)return false;
    const c=J.chev.slice();
    for(const x of t){const k=c.indexOf(x.j?'?':x.l);if(k<0)return false;c.splice(k,1);}
    for(const x of t)G.b[x.i]={l:x.l,j:x.j};
    J.chev=c;J.score+=e.total;G.passes=0;G.neuf=t.map(x=>x.i);
    G.dernier={qui:p,mots:e.mots,total:e.total,bonus:!!e.bonus};
    G.log.unshift(J.nom+' : '+e.mots.map(m=>m.m).join(', ')+' · '+e.total+' pt'+(e.total>1?'s':'')+(e.bonus?' (sept lettres : +50 !)':''));
    tirer(G,p);
    if(!J.chev.length&&!G.sac.length){finir(G,p);G.n++;return true;}
  }else if(d.t==='ech'){
    const ls=String(d.l||'').toUpperCase().split('');if(!ls.length||ls.length>7||G.sac.length<7)return false;
    const c=J.chev.slice();for(const l of ls){const k=c.indexOf(l);if(k<0)return false;c.splice(k,1);}
    J.chev=c;tirer(G,p);G.sac.push(...ls);melanger(G.sac,G.r);
    G.passes++;G.neuf=[];G.dernier={qui:p,ech:ls.length};G.log.unshift(J.nom+' échange '+ls.length+' lettre'+(ls.length>1?'s':'')+'.');
  }else if(d.t==='passe'){G.passes++;G.neuf=[];G.dernier={qui:p,passe:true};G.log.unshift(J.nom+' passe son tour.');}
  else return false;
  G.n++;
  if(G.passes>=2*G.j.length){finir(G,null);return true;}
  G.tour=(G.tour+1)%G.j.length;
  return true;
}
/* applique un coup venu de la place p du relais ; renvoie true s'il a changé quelque chose */
function appliquer(S,d,p){
  S.n++;
  if(!d||typeof d!=='object')return false;
  if(d.sys==='arrivee'){const j=joueur(S,d.place);j.nom=String(d.nom||j.nom);return true;}
  if(p<0)return false;
  const j=joueur(S,p),G=S.G;
  switch(d.t){
    case 'ecran':j.ecran=true;return true;
    case 'regarde':if(S.phase!=='salon'||j.ecran)return false;j.regarde=!!d.on;return true;
    case 'ia':if(S.phase!=='salon')return false;S.ia=Math.max(0,Math.min(3,d.n|0));S.niv=Math.max(1,Math.min(3,d.niv|0||2));return true;
    case 'lancer':{
      if(S.phase==='jeu'&&G&&!G.fini)return false;
      if(manque(S))return false;
      const g=d.g|0,r=alea(g^0x5bd1e995);
      const js=[...assis(S).map(x=>({nom:x.nom,type:'h',place:x.p})),
        ...Array.from({length:S.ia},(_,k)=>({nom:S.ia===1?'L’ordinateur':NOMS_IA[k],type:'ia',place:-1,niv:S.niv}))];
      S.G=nouvelle(g,js,Math.floor(r()*js.length));S.phase='jeu';S.parties++;return true;}
    case 'salon':S.phase='salon';S.G=null;return true;
    case 'pose':case 'ech':case 'passe':{
      if(S.phase!=='jeu'||!G||G.fini||d.n!==G.n)return false;
      const J=G.j[G.tour];
      if(J.type==='h'?J.place!==p:false)return false;
      return jouer(G,d);}
  }
  return false;
}
/* l'appareil qui fait jouer l'ordinateur : la télé s'il y en a une, sinon le premier joueur humain */
function pilote(S){
  const t=S.joueurs.findIndex(j=>j&&j.ecran);if(t>=0)return t;
  const h=S.G&&S.G.j.find(x=>x.type==='h');return h?h.place:-1;
}
/* le coup de l'ordinateur, prêt à envoyer (D : dictionnaire de mots.js) */
function coupIA(G,D){
  const J=G.j[G.tour],c=choixIA(G.b,J.chev,J.niv||2,D,G.sac.length);
  if(c)return {t:'pose',n:G.n,p:c.t.map(x=>[x.i,x.l,x.j?1:0])};
  if(G.sac.length>=7){const pire=J.chev.slice().sort((a,b)=>VAL[b]-VAL[a]).filter(l=>l!=='?'&&l!=='S'&&l!=='E').slice(0,Math.min(5,J.chev.length));return {t:'ech',n:G.n,l:(pire.length?pire:J.chev.slice(0,3)).join('')};}
  return {t:'passe',n:G.n};
}
/* repère des cases comme sur la télé : colonnes A à O, lignes 1 à 15 */
const nomCase=i=>'ABCDEFGHIJKLMNO'[i%N]+((i/N|0)+1);
return {N,C,VAL,DIST,PREM,ETIQ,val,alea,melanger,evaluer,generer,reliquat,choixIA,
  MAXJ,salonVide,assis,manque,appliquer,jouer,pilote,coupIA,nomCase};
})();
