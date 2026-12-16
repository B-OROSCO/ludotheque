{
/* Croisemots : jeu de lettres sur plateau (fiche Scrabble), version originale.
   Plateau de 15 × 15 à cases bonus (disposition propre à ce jeu), 102 jetons à la répartition française habituelle, 2 jokers.
   Contre l'ordinateur (1 à 3 adversaires, 3 niveaux), à plusieurs sur un même écran (chevalets cachés),
   à distance (2 à 4, reseau.js) et en différé (2, comptes.js).
   Le sac est mélangé à partir d'une graine partagée : chaque appareil rejoue les coups et retrouve les mêmes tirages.
   Dictionnaire : mots.js. L'ordinateur cherche ses coups dans l'arbre des lettres (méthode des ancres et des contrôles croisés). */
const root=document.getElementById('cr-app');
const st=document.createElement('style');
st.textContent=`
#cr-app{--cr-bd:#1f4d4a;--cr-c:#e9e2cc;--cr-l2:#a8d8c8;--cr-l3:#3f9a86;--cr-m2:#f4c08a;--cr-m3:#d9653b;--cr-t:#fbeec9;--cr-tk:#3a2a12;position:relative}
#cr-app [hidden]{display:none!important}
#cr-app .cr-wrap{display:flex;gap:clamp(14px,2.6vw,30px);align-items:flex-start}
#cr-app .cr-main{flex:1 1 0;min-width:0;max-width:620px}
#cr-app .cr-side{flex:0 1 330px;min-width:250px}
#cr-app .cr-board{container-type:inline-size;display:grid;grid-template-columns:repeat(15,1fr);gap:2px;background:var(--cr-bd);padding:5px;border-radius:12px;
  touch-action:manipulation;user-select:none;-webkit-user-select:none;box-shadow:0 6px 18px #0003}
#cr-app .cr-c{aspect-ratio:1;background:var(--cr-c);border-radius:3px;display:grid;place-items:center;position:relative;cursor:pointer;
  font:800 2.1cqw/1 Nunito,sans-serif;color:#0009;text-align:center;overflow:hidden}
#cr-app .cr-c.l2{background:var(--cr-l2)}#cr-app .cr-c.l3{background:var(--cr-l3);color:#fffd}
#cr-app .cr-c.m2{background:var(--cr-m2)}#cr-app .cr-c.m3{background:var(--cr-m3);color:#fffd}
#cr-app .cr-c.ctr{background:var(--cr-m2)}
#cr-app .cr-c.ctr::before{content:"✦";font-size:4.4cqw;color:#a0461f}
#cr-app .cr-c.cur{outline:3px solid #ffd23f;outline-offset:-3px}
#cr-app .cr-c.cur::after{content:attr(data-dir);position:absolute;right:1px;bottom:0;font-size:2.4cqw;color:#a0461f}
#cr-app .cr-tile,#cr-app .cr-t{background:var(--cr-t);color:var(--cr-tk);border-radius:4px;display:grid;place-items:center;position:relative;
  font-family:"Baloo 2",sans-serif;font-weight:800;box-shadow:inset 0 -2px 0 #0002,0 1px 0 #0003}
#cr-app .cr-tile{position:absolute;inset:0;font-size:4.6cqw;line-height:1}
#cr-app .cr-tile i,#cr-app .cr-t i{position:absolute;right:8%;bottom:4%;font-style:normal;font-size:.38em;line-height:1}
#cr-app .cr-tile.j,#cr-app .cr-t.j{color:#b23a1d}
#cr-app .cr-tile.pend{background:#ffe27a;box-shadow:0 0 0 2px #e0a800 inset}
#cr-app .cr-tile.neuf{background:#fff3b5}
#cr-app .cr-rack{display:flex;gap:6px;justify-content:center;margin:12px auto 0;padding:8px;background:#7a5230;border-radius:10px;min-height:62px;max-width:430px;touch-action:none}
#cr-app .cr-t{width:min(13%,52px);aspect-ratio:1;font-size:min(7.2vw,30px);cursor:grab;border:0;padding:0}
#cr-app .cr-t.sel{transform:translateY(-6px);box-shadow:0 0 0 3px #ffd23f}
#cr-app .cr-t.mark{background:#f6b0a0;transform:translateY(-6px)}
#cr-app .cr-t.dos{background:#c99b62;color:transparent;cursor:default}
#cr-app .cr-t.vide{visibility:hidden}
#cr-app .cr-ghost{position:fixed;z-index:50;pointer-events:none;width:46px;height:46px;font-size:28px;transform:translate(-50%,-60%);opacity:.92}
#cr-app .cr-act{justify-content:center;margin-top:10px}
#cr-app .cr-prev{min-height:22px;text-align:center;margin:8px 0 0;font-weight:700}
#cr-app .cr-prev.bad{color:#b23a1d}
#cr-app .cr-pl{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:10px;margin:4px 0;background:#0000000a}
#cr-app .cr-pl.on{background:#ffd23f55;box-shadow:inset 3px 0 0 #e0a800}
#cr-app .cr-pl b{margin-left:auto;font:800 20px/1 "Baloo 2",sans-serif}
#cr-app .cr-pl small{color:var(--mut,#666)}
#cr-app .cr-info{font-size:14px;color:var(--mut,#666);margin:6px 0}
#cr-app .cr-log{list-style:none;margin:6px 0 0;padding:0;font-size:14px;max-height:150px;overflow:auto}
#cr-app .cr-log li{padding:2px 0;border-bottom:1px dashed #0001}
#cr-app .cr-reste{font:700 13px/1.5 Nunito,sans-serif;letter-spacing:.5px;word-break:break-all}
#cr-app .cr-ov{position:absolute;inset:0;z-index:20;background:#0008;display:grid;place-items:center;padding:16px;border-radius:12px}
#cr-app .cr-box{background:var(--card,#fff);color:var(--ink,#222);border-radius:14px;padding:18px;max-width:420px;width:100%;box-shadow:0 10px 30px #0005;text-align:center}
#cr-app .cr-box h3{margin:0 0 10px}
#cr-app .cr-jok{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin:10px 0}
#cr-app .cr-jok button{font:800 20px/1 "Baloo 2",sans-serif;padding:8px 0;border-radius:8px;border:0;background:var(--cr-t);color:var(--cr-tk);cursor:pointer}
#cr-app .cr-noms input{display:block;width:100%;margin:6px 0;padding:8px;border-radius:8px;border:1px solid #0003;font:inherit}
@media (max-width:820px){#cr-app .cr-wrap{flex-direction:column;align-items:stretch}#cr-app .cr-main{max-width:none}#cr-app .cr-side{min-width:0;flex:none}}
.view.jeu #cr-app~.note,.view.jeu #cr-app .q-legend{display:none}
`;
document.head.append(st);
root.innerHTML=`<div class="cr-wrap">
  <div class="cr-main">
    <div class="cr-board" id="cr-board" role="grid" aria-label="Plateau de 15 cases sur 15"></div>
    <p class="cr-prev" id="cr-prev" aria-live="polite"></p>
    <div class="cr-rack" id="cr-rack" aria-label="Votre chevalet"></div>
    <div class="ctl cr-act" id="cr-act"></div>
  </div>
  <div class="cr-side">
    <div class="q-status" id="cr-status" aria-live="polite"></div>
    <div id="cr-score"></div>
    <p class="cr-info" id="cr-sac"></p>
    <ul class="cr-log" id="cr-log"></ul>
    <div class="ctl"><button class="btn" id="cr-new">Nouvelle partie</button></div>
    <div class="ctl cr-opts">
      <select id="cr-mode" aria-label="Façon de jouer"><option value="ia">Contre l'ordinateur</option><option value="duo">À plusieurs sur cet écran</option><option value="net">À distance, chacun son appareil</option><option value="diff">En différé, avec mon compte</option></select>
      <select id="cr-nb" aria-label="Nombre de joueurs"></select>
      <select id="cr-lvl" aria-label="Niveau de l'ordinateur"><option value="1">Ordinateur débutant</option><option value="2" selected>Ordinateur moyen</option><option value="3">Ordinateur fort</option></select>
    </div>
    <div id="cr-net" hidden></div>
    <div id="cr-diff" hidden></div>
    <p class="q-legend">Glissez les lettres du chevalet sur le plateau (ou touchez une lettre puis une case). Touchez une case vide puis tapez au clavier pour écrire d’affilée ; touchez-la encore pour changer de sens. Une lettre posée se reprend en la touchant. Le premier mot passe par l’étoile.</p>
  </div>
</div>
<div class="cr-ov" id="cr-ov" hidden><div class="cr-box" id="cr-box"></div></div>`;
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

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

/* ---------- état de la partie ---------- */
let D=null,G=null,net=null,DF=null,gen=0,sel=null,cur=null,echange=null,cache=false,attente=null;
const mode=()=>$('cr-mode').value;
const salle=()=>mode()==='net'&&net&&net.salle;
const partie=()=>mode()==='diff'&&DF&&DF.partie;
const humains=()=>G?G.j.filter(p=>p.type==='h').length:0;
function demarrer(o){
  const r=alea(o.seed);
  const sac=[];for(const l in DIST)for(let k=0;k<DIST[l];k++)sac.push(l);
  melanger(sac,r);
  G={seed:o.seed,r,sac,b:Array(N*N).fill(null),j:o.joueurs.map(p=>({nom:p.nom,type:p.type,chev:[],score:0})),
     tour:o.premier||0,passes:0,fini:false,log:[],neuf:[],pose:[],n:0};
  for(let k=0;k<G.j.length;k++){const p=(G.tour+k)%G.j.length;tirer(p);}
  sel=null;cur=null;echange=null;gen++;
  cache=mode()==='duo'&&humains()>1;
}
function tirer(p){const c=G.j[p].chev;while(c.length<7&&G.sac.length)c.push(G.sac.pop());}
const moi=()=>G&&G.j[G.tour]&&G.j[G.tour].type==='h';
const peutJouer=()=>!!(G&&D&&!G.fini&&moi()&&!cache&&(mode()!=='net'||(salle()&&salle().pret)));
function suivant(){
  G.tour=(G.tour+1)%G.j.length;G.n++;
  if(!G.fini&&mode()==='duo'&&humains()>1&&moi())cache=true;
}
const sommeChev=p=>G.j[p].chev.reduce((s,l)=>s+VAL[l],0);
function finir(qui){
  G.fini=true;
  if(qui!=null){let bonus=0;G.j.forEach((p,k)=>{if(k!==qui){const s=sommeChev(k);p.score-=s;bonus+=s;}});G.j[qui].score+=bonus;
    G.log.unshift(G.j[qui].nom+' a posé sa dernière lettre : +'+bonus+' (les lettres restantes des autres).');}
  else{G.j.forEach((p,k)=>{p.score-=sommeChev(k);});G.log.unshift('Plus personne ne peut jouer : chacun retire la valeur de ses lettres.');}
}
/* les trois sortes de coups ; p = la place qui joue */
function appliquer(p,d){
  if(!G||G.fini||p!==G.tour)return false;
  const J=G.j[p];
  if(d.t==='pose'){
    const t=(d.p||[]).map(([i,l,j])=>({i,l,j:!!j}));
    const e=evaluer(G.b,t,null);if(e.err)return false;
    const c=J.chev.slice();
    for(const x of t){const k=c.indexOf(x.j?'?':x.l);if(k<0)return false;c.splice(k,1);}
    for(const x of t)G.b[x.i]={l:x.l,j:x.j};
    J.chev=c;J.score+=e.total;G.passes=0;G.neuf=t.map(x=>x.i);
    G.log.unshift(J.nom+' : '+e.mots.map(m=>m.m).join(', ')+' · '+e.total+' pt'+(e.total>1?'s':'')+(e.bonus?' (sept lettres : +50 !)':''));
    tirer(p);
    if(!J.chev.length&&!G.sac.length){finir(p);return true;}
  }else if(d.t==='ech'){
    const ls=String(d.l||'').split('');if(!ls.length||G.sac.length<7)return false;
    const c=J.chev.slice();for(const l of ls){const k=c.indexOf(l);if(k<0)return false;c.splice(k,1);}
    J.chev=c;tirer(p);G.sac.push(...ls);melanger(G.sac,G.r);
    G.passes++;G.neuf=[];G.log.unshift(J.nom+' échange '+ls.length+' lettre'+(ls.length>1?'s':'')+'.');
  }else if(d.t==='passe'){G.passes++;G.neuf=[];G.log.unshift(J.nom+' passe son tour.');}
  else return false;
  if(G.passes>=2*G.j.length){finir(null);return true;}
  suivant();
  return true;
}
/* coup joué sur cet appareil : appliqué, puis envoyé aux autres */
function jouerLocal(d){
  const p=G.tour;
  if(!appliquer(p,d))return;
  G.pose=[];sel=null;echange=null;
  if(salle())salle().envoyer(d);
  else if(partie())DF.envoyer(d,suiteDiff());
  dessiner();ia();
}
function suiteDiff(){
  if(!G.fini)return{tour:G.tour};
  const best=Math.max(...G.j.map(p=>p.score)),w=G.j.map((p,k)=>p.score===best?k:-1).filter(k=>k>=0);
  return{tour:G.tour,fin:{gagnant:w.length===1?w[0]:-1,texte:resultat()}};
}
function resultat(){
  const best=Math.max(...G.j.map(p=>p.score)),w=G.j.filter(p=>p.score===best);
  if(w.length>1)return 'Partie terminée : égalité entre '+w.map(p=>p.nom).join(' et ')+' avec '+best+' points.';
  const n=w[0].nom;
  return 'Partie terminée : '+(n==='Vous'?'vous gagnez':n+' gagne')+' avec '+best+' points !';
}
function ia(){
  if(!G||G.fini||G.j[G.tour].type!=='ia'||!D)return;
  const my=++gen,p=G.tour;
  dessiner();
  setTimeout(()=>{
    if(my!==gen||!G||G.fini||G.tour!==p)return;
    const J=G.j[p],c=choixIA(G.b,J.chev,+$('cr-lvl').value,D,G.sac.length);
    let d;
    if(c)d={t:'pose',p:c.t.map(x=>[x.i,x.l,x.j?1:0])};
    else if(G.sac.length>=7){const pire=J.chev.slice().sort((a,b)=>(VAL[b]-VAL[a])).filter(l=>l!=='?'&&l!=='S'&&l!=='E').slice(0,Math.min(5,J.chev.length));d={t:'ech',l:(pire.length?pire:J.chev.slice(0,3)).join('')};}
    else d={t:'passe'};
    appliquer(p,d);dessiner();ia();
  },420);
}

/* ---------- pose en cours (chevalet → plateau) ---------- */
const chevalet=()=>G.j[G.tour].chev;
const utilise=k=>G.pose.some(x=>x.k===k);
function poser(k,i,lettre){
  if(!peutJouer()||G.b[i]||G.pose.some(x=>x.i===i)||utilise(k))return;
  const l=chevalet()[k];
  if(l==='?'&&!lettre){choisirJoker(k,i);return;}
  G.pose.push({i,k,l:l==='?'?lettre:l,j:l==='?'});
  sel=null;
  if(cur&&cur.i===i)avancer();
  dessiner();
}
function reprendre(i){const n=G.pose.findIndex(x=>x.i===i);if(n>=0){G.pose.splice(n,1);dessiner();}}
function avancer(){
  const dr=cur.d==='→'?0:1,dc=cur.d==='→'?1:0;let r=(cur.i/N|0)+dr,c=cur.i%N+dc;
  while(r<N&&c<N&&(G.b[r*N+c]||G.pose.some(x=>x.i===r*N+c))){r+=dr;c+=dc;}
  cur=r<N&&c<N?{i:r*N+c,d:cur.d}:null;
}
function choisirJoker(k,i){
  ouvrir(`<h3>Le joker vaut quelle lettre ?</h3><div class="cr-jok">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l=>`<button type="button" data-l="${l}">${l}</button>`).join('')}</div><button class="btn alt" data-a="annuler">Annuler</button>`,
    e=>{const b=e.target.closest('button');if(!b)return;fermer();if(b.dataset.l)poser(k,i,b.dataset.l);});
}
function ouvrir(html,clic){$('cr-box').innerHTML=html;$('cr-ov').hidden=false;$('cr-box').onclick=clic;}
function fermer(){$('cr-ov').hidden=true;$('cr-box').onclick=null;}

/* ---------- dessin ---------- */
function dessiner(){
  const B=$('cr-board');
  if(!B.childElementCount)for(let i=0;i<N*N;i++){const c=document.createElement('div');c.className='cr-c '+PREM[i];c.dataset.i=i;c.setAttribute('role','gridcell');B.append(c);}
  const pose=new Map(G?G.pose.map(x=>[x.i,x]):[]);
  for(let i=0;i<N*N;i++){
    const c=B.children[i],t=G&&(G.b[i]||pose.get(i));
    c.classList.toggle('cur',!!(cur&&cur.i===i&&peutJouer()));if(cur&&cur.i===i)c.dataset.dir=cur.d;
    const h=t?`<span class="cr-tile${t.j?' j':''}${pose.has(i)?' pend':G.neuf.includes(i)?' neuf':''}">${t.l}${t.j?'':`<i>${VAL[t.l]}</i>`}</span>`:(ETIQ[PREM[i]]||'');
    if(c._h!==h){c.innerHTML=h;c._h=h;}
  }
  if(!G){$('cr-status').textContent=D?'':'Chargement du dictionnaire…';return;}
  /* chevalet : celui du joueur dont c'est le tour sur cet appareil */
  let k=-1;
  if(mode()==='net'){const s=salle();k=s?s.place:-1;}
  else if(mode()==='diff'){const P=partie();k=P&&P.place!=null?P.place:-1;}
  else k=moi()?G.tour:G.j.findIndex(p=>p.type==='h');
  const R=$('cr-rack');
  if(k<0||!G.j[k]){R.innerHTML='';}
  else{
    const c=G.j[k].chev,montre=!(cache&&k===G.tour)&&!(mode()==='duo'&&humains()>1&&k!==G.tour);
    R.innerHTML=c.map((l,n)=>{
      if(!montre)return '<span class="cr-t dos">?</span>';
      const u=k===G.tour&&utilise(n);
      return `<button type="button" class="cr-t${l==='?'?' j':''}${u?' vide':''}${sel===n?' sel':''}${echange&&echange.has(n)?' mark':''}" data-k="${n}" aria-label="${l==='?'?'Joker':'Lettre '+l}">${l==='?'?'':l}${l==='?'?'':`<i>${VAL[l]}</i>`}</button>`;
    }).join('');
    R.setAttribute('aria-label',k===G.tour?'Votre chevalet':'Votre chevalet (en attente de votre tour)');
  }
  /* aperçu du coup */
  const pv=$('cr-prev');
  if(G.pose.length&&D){const e=evaluer(G.b,G.pose,D);pv.textContent=e.err?e.err:e.mots.map(m=>m.m+' '+m.p).join(' + ')+(e.bonus?' + 50':'')+' = '+e.total+' points';pv.className='cr-prev'+(e.err?' bad':'');}
  else if(echange)pv.textContent='Touchez les lettres à rendre au sac ('+echange.size+' choisie'+(echange.size>1?'s':'')+').',pv.className='cr-prev';
  else{pv.textContent='';pv.className='cr-prev';}
  /* boutons */
  const A=$('cr-act'),jouable=peutJouer();
  if(G.fini)A.innerHTML=mode()==='ia'||mode()==='duo'?'<button class="btn" id="cr-again">Rejouer</button>':'';
  else if(!jouable)A.innerHTML='';
  else if(echange)A.innerHTML=`<button class="btn" id="cr-ech-ok"${echange.size?'':' disabled'}>Échanger ${echange.size||''}</button><button class="btn alt" id="cr-ech-no">Annuler</button>`;
  else A.innerHTML=`<button class="btn" id="cr-ok"${G.pose.length?'':' disabled'}>Valider</button><button class="btn alt" id="cr-back"${G.pose.length?'':' disabled'}>Reprendre</button><button class="btn alt" id="cr-mix">Mélanger</button>`+
    `<button class="btn alt" id="cr-ech"${G.sac.length>=7?'':' disabled title="Il faut au moins 7 lettres dans le sac"'}>Échanger</button><button class="btn alt" id="cr-pass">Passer</button>`+
    (mode()==='ia'||mode()==='duo'?'<button class="btn alt" id="cr-aide" title="Montrer le meilleur coup">Aide</button>':'');
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f;};
  on('cr-ok',valider);on('cr-back',()=>{G.pose=[];dessiner();});on('cr-mix',()=>{G.pose=[];sel=null;melanger(chevalet(),Math.random);dessiner();});
  on('cr-ech',()=>{G.pose=[];sel=null;echange=new Set();dessiner();});on('cr-ech-no',()=>{echange=null;dessiner();});
  on('cr-ech-ok',()=>{const c=chevalet();jouerLocal({t:'ech',l:[...echange].map(n=>c[n]).join('')});});
  on('cr-pass',()=>{G.pose=[];jouerLocal({t:'passe'});});on('cr-again',nouvelle);on('cr-aide',aide);
  /* joueurs et scores */
  $('cr-score').innerHTML=G.j.map((p,n)=>`<div class="cr-pl${!G.fini&&n===G.tour?' on':''}"><span>${esc(p.nom)}<br><small>${p.type==='ia'?'ordinateur · ':''}${p.chev.length} lettre${p.chev.length>1?'s':''}</small></span><b>${p.score}</b></div>`).join('');
  const inconnues=k>=0&&G.j[k]?(()=>{const m={};for(const l of G.sac)m[l]=(m[l]||0)+1;G.j.forEach((p,n)=>{if(n!==k)for(const l of p.chev)m[l]=(m[l]||0)+1;});return Object.keys(m).sort().map(l=>(l==='?'?'joker':l)+(m[l]>1?'×'+m[l]:'')).join(' ');})():'';
  $('cr-sac').innerHTML=`Sac : ${G.sac.length} lettre${G.sac.length>1?'s':''}`+(inconnues&&!G.fini?`<details><summary>Lettres pas encore vues</summary><div class="cr-reste">${inconnues}</div></details>`:'');
  $('cr-log').innerHTML=G.log.slice(0,30).map(l=>`<li>${esc(l)}</li>`).join('');
  statut();
  /* écran caché entre deux joueurs sur le même appareil */
  if(cache&&!G.fini){
    const n=G.j[G.tour].nom;
    ouvrir(`<h3>Au tour de ${esc(n)}</h3><p>Les autres ne regardent pas le chevalet.</p><button class="btn" data-a="voir">Je suis ${esc(n)} : voir mes lettres</button>`,e=>{if(e.target.closest('[data-a=voir]')){cache=false;fermer();dessiner();}});
  }else if(!$('cr-ov').hidden&&$('cr-box').querySelector('[data-a=voir]'))fermer();
}
function statut(){
  const s=$('cr-status'),P=partie();
  if(mode()==='diff'&&!P){s.textContent='Choisissez une partie ci-dessous, ou lancez-en une.';return;}
  if(P&&P.etat==='attente'){s.textContent='En attente d’un adversaire…';return;}
  if(mode()==='net'&&!(salle()&&salle().pret)){s.textContent=salle()?'En attente des autres joueurs…':'Créez une partie ou rejoignez-en une avec son code.';return;}
  if(!G)return;
  if(G.fini){s.textContent=resultat();return;}
  const J=G.j[G.tour];
  s.textContent=J.type==='ia'?J.nom+' réfléchit…':J.type==='r'?'Au tour de '+J.nom+'.':(J.nom==='Vous'?'À vous de jouer.':'Au tour de '+J.nom+'.');
}
function valider(){
  if(!peutJouer()||!G.pose.length)return;
  const e=evaluer(G.b,G.pose,D);
  if(e.err){const pv=$('cr-prev');pv.textContent=e.err;pv.className='cr-prev bad';return;}
  jouerLocal({t:'pose',p:G.pose.map(x=>[x.i,x.l,x.j?1:0])});
}
function aide(){
  if(!peutJouer())return;
  const c=choixIA(G.b,chevalet(),3,D,G.sac.length);
  if(!c){const pv=$('cr-prev');pv.textContent='Aucun mot possible : échangez des lettres ou passez.';pv.className='cr-prev';return;}
  const pris=new Set();G.pose=c.t.map(x=>{const ch=chevalet();let k=ch.findIndex((l,n)=>!pris.has(n)&&l===(x.j?'?':x.l));pris.add(k);return {i:x.i,k,l:x.l,j:x.j};});
  dessiner();
}

/* ---------- gestes : toucher, glisser, clavier ---------- */
let drag=null;
root.addEventListener('pointerdown',e=>{
  if(!G||!peutJouer())return;
  const t=e.target.closest('#cr-rack .cr-t[data-k]'),c=e.target.closest('#cr-board .cr-c');
  let src=null;
  if(t&&!t.classList.contains('vide')&&!echange)src={k:+t.dataset.k};
  else if(c){const p=G.pose.find(x=>x.i===+c.dataset.i);if(p)src={k:p.k,de:p.i};}
  if(!src)return;
  drag={...src,x:e.clientX,y:e.clientY,id:e.pointerId,on:false,g:null};
});
window.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){
    drag.on=true;const l=chevalet()[drag.k];
    const g=document.createElement('div');g.className='cr-t cr-ghost'+(l==='?'?' j':'');g.innerHTML=l==='?'?'':l+`<i>${VAL[l]}</i>`;root.append(g);drag.g=g;
  }
  if(drag.on){e.preventDefault();drag.g.style.left=e.clientX+'px';drag.g.style.top=e.clientY+'px';}
},{passive:false});
window.addEventListener('pointerup',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const d=drag;drag=null;
  if(!d.on)return; // simple toucher : géré par le clic
  d.g.remove();
  const el=document.elementFromPoint(e.clientX,e.clientY),c=el&&el.closest&&el.closest('#cr-board .cr-c');
  if(d.de!=null)reprendre(d.de);
  if(c){const i=+c.dataset.i;if(!G.b[i]&&!G.pose.some(x=>x.i===i))poser(d.k,i);}
  root._sansClic=Date.now();
  dessiner();
});
window.addEventListener('pointercancel',()=>{if(drag&&drag.g)drag.g.remove();drag=null;});
root.addEventListener('click',e=>{
  if(root._sansClic&&Date.now()-root._sansClic<300)return;
  if(!G||!peutJouer())return;
  const t=e.target.closest('#cr-rack .cr-t[data-k]');
  if(t){const k=+t.dataset.k;if(t.classList.contains('vide'))return;
    if(echange){echange.has(k)?echange.delete(k):echange.add(k);dessiner();return;}
    sel=sel===k?null:k;dessiner();return;}
  const c=e.target.closest('#cr-board .cr-c');
  if(c){const i=+c.dataset.i;
    if(G.pose.some(x=>x.i===i)){reprendre(i);return;}
    if(G.b[i])return;
    if(sel!=null){poser(sel,i);return;}
    cur=cur&&cur.i===i?{i,d:cur.d==='→'?'↓':'→'}:{i,d:'→'};dessiner();}
});
document.addEventListener('keydown',e=>{
  if($('v-scrabble').hidden||!peutJouer()||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.target.closest&&e.target.closest('input,select,textarea'))return;
  if(!$('cr-ov').hidden)return;
  if(e.key==='Enter'){if(G.pose.length){e.preventDefault();valider();}return;}
  if(e.key==='Backspace'){if(G.pose.length){e.preventDefault();const x=G.pose.pop();cur={i:x.i,d:cur?cur.d:'→'};dessiner();}return;}
  if(e.key==='Escape'){G.pose=[];cur=null;sel=null;dessiner();return;}
  if(!cur)return;
  const l=Mots.forme(e.key);if(l.length!==1)return;
  const ch=chevalet();
  let k=ch.findIndex((x,n)=>x===l&&!utilise(n));
  let j=false;if(k<0){k=ch.findIndex((x,n)=>x==='?'&&!utilise(n));j=true;}
  if(k<0)return;
  e.preventDefault();poser(k,cur.i,j?l:undefined);
});

/* ---------- réglages et parties ---------- */
function remplirNb(){
  const m=mode(),s=$('cr-nb'),v=s.value;
  s.innerHTML=m==='ia'?[1,2,3].map(n=>`<option value="${n+1}">${n} adversaire${n>1?'s':''}</option>`).join(''):[2,3,4].map(n=>`<option value="${n}">${n} joueurs</option>`).join('');
  if([...s.options].some(o=>o.value===v))s.value=v;
  s.hidden=m==='diff';$('cr-lvl').hidden=m!=='ia';
}
const graine=()=>Math.random()*2**31|0;
const NOMS_IA=['Ordinateur','Ordinateur 2','Ordinateur 3'];
function nouvelle(){
  gen++;fermer();
  if(mode()==='ia'){
    const n=+$('cr-nb').value||2;
    demarrer({seed:graine(),joueurs:[{nom:'Vous',type:'h'},...Array.from({length:n-1},(_,k)=>({nom:n>2?NOMS_IA[k]:'L’ordinateur',type:'ia'}))]});
    dessiner();ia();return;
  }
  if(mode()==='duo'){
    const n=+$('cr-nb').value||2,noms=(()=>{try{return JSON.parse(localStorage.getItem('ludo-croisemots-noms'))||[];}catch(e){return [];}})();
    G=null;dessiner();
    ouvrir(`<h3>Qui joue ?</h3><div class="cr-noms">${Array.from({length:n},(_,k)=>`<input maxlength="14" value="${esc(noms[k]||'Joueur '+(k+1))}" aria-label="Joueur ${k+1}">`).join('')}</div><button class="btn" data-a="go">Commencer</button>`,
      e=>{if(!e.target.closest('[data-a=go]'))return;
        const ns=[...$('cr-box').querySelectorAll('input')].map((x,k)=>x.value.trim()||'Joueur '+(k+1));
        try{localStorage.setItem('ludo-croisemots-noms',JSON.stringify(ns));}catch(x){}
        fermer();demarrer({seed:graine(),joueurs:ns.map(nom=>({nom,type:'h'})),premier:Math.random()*ns.length|0});dessiner();});
    return;
  }
  if(mode()==='net'){const s=salle();if(s&&s.pret){const d={t:'neuf',seed:graine()};s.envoyer(d);depuisSalle(s,d.seed);dessiner();}return;}
}
function depuisSalle(s,seed){
  demarrer({seed,joueurs:Array.from({length:s.places},(_,p)=>({nom:p===s.place?'Vous':s.nom(p)||'Joueur '+(p+1),type:p===s.place?'h':'r'}))});
}
function depuisPartie(P){
  const o=P.opts||{};
  demarrer({seed:o.seed||1,premier:P.premier||0,joueurs:[0,1].map(p=>({nom:p===P.place?'Vous':((P.joueurs[p]||{}).nom||'Adversaire'),type:p===P.place?'h':'r'}))});
}
$('cr-new').onclick=nouvelle;
$('cr-nb').onchange=()=>{if(mode()==='ia'||mode()==='duo')nouvelle();};
$('cr-mode').addEventListener('change',()=>{remplirNb();G=null;fermer();if(mode()==='ia'||mode()==='duo')nouvelle();else dessiner();});
remplirNb();

/* à distance : 2 à 4 appareils */
net=Reseau.brancher($('cr-mode'),$('cr-net'),{vue:'scrabble',
  get places(){return Math.min(4,Math.max(2,+$('cr-nb').value||2));},
  opts:()=>({seed:graine()}),
  entree:()=>{G=null;dessiner();},
  debut:s=>{depuisSalle(s,(s.opts&&s.opts.seed)||1);dessiner();},
  coup:(d,place)=>{const s=salle();if(!s)return;if(d.t==='neuf'){depuisSalle(s,d.seed);dessiner();return;}if(appliquer(place,d))dessiner();},
  fin:()=>{G=null;dessiner();}
});
/* en différé : deux joueurs, chacun à son rythme */
DF=Comptes.differe($('cr-mode'),$('cr-diff'),{vue:'scrabble',
  opts:()=>({seed:graine()}),
  charger:P=>{depuisPartie(P);dessiner();},
  coup:(d,place)=>{appliquer(place,d);},
  maj:P=>{if(G&&P){G.j.forEach((p,k)=>{if(k!==P.place&&P.joueurs[k])p.nom=P.joueurs[k].nom;});}dessiner();}
});
setInterval(()=>{if(mode()==='net'&&salle()&&!G)statut();},2500);

let lance=false;
function lancer(){
  if(lance)return;lance=true;dessiner();
  Mots.charger().then(d=>{D=d;setTimeout(()=>d.trie(),50);if(!G&&(mode()==='ia'||mode()==='duo'))nouvelle();else dessiner();})
    .catch(()=>{lance=false;$('cr-status').textContent='Le dictionnaire n’a pas pu être chargé. Vérifiez la connexion puis rouvrez la page.';});
}
window.addEventListener('view',e=>{if(e.detail==='scrabble')lancer();});
if(location.hash.slice(1).split('/')[0]==='scrabble')lancer();
}
