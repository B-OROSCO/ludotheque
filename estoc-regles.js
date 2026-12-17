/* Estoc : règles, ordinateur et dessin, partagés par le jeu sur un écran (estoc.js),
   l'écran télé (estoc-tv.html) et les téléphones-manettes (estoc-manette.html).
   Piste de 13 cases (0 à 12) ; Rouge à gauche (côté 0) regarde vers la droite, Vert à droite (côté 1). */
window.EstocRegles=(()=>{
const ARMES={
  fleuret:{nom:'Fleuret',lignes:['sixte','quarte','octave','septime'],conv:true,arret:['la ','contre-attaque'],arretNom:'Contre-attaque',
    touches:'pointe seulement, sur le tronc',
    regle:'Fleuret : on touche de la pointe, sur le tronc seulement. Convention : celui qui attaque le premier a la priorité, la parade la lui prend ; deux touches sans priorité sont annulées.',
    cible:{sixte:'à la poitrine, en dehors',quarte:'à la poitrine',octave:'au flanc',septime:'au ventre'},arretCible:'au tronc'},
  epee:{nom:'Épée',lignes:['sixte','quarte','octave','septime'],conv:false,arret:['l’','arrêt au bras'],arretNom:'Arrêt au bras',
    touches:'pointe seulement, sur tout le corps',
    regle:'Épée : on touche de la pointe, partout, du masque au pied. Pas de priorité : deux touches dans le même temps font un coup double, un point chacun. L’arrêt au bras devance la fente.',
    cible:{sixte:'à l’épaule',quarte:'à la poitrine',octave:'à la cuisse',septime:'au ventre'},arretCible:'à l’avant-bras'},
  sabre:{nom:'Sabre',lignes:['tierce','quarte','quinte'],conv:true,arret:['le ','coupé au bras'],arretNom:'Coupé au bras',
    touches:'pointe et tranchant, au-dessus de la ceinture',
    regle:'Sabre : on touche de la pointe ou du tranchant, au-dessus de la ceinture (tête, bras, tronc). Trois lignes : tierce (flanc), quarte (poitrine), quinte (tête). Convention comme au fleuret.',
    cible:{tierce:'au flanc',quarte:'à la poitrine',quinte:'à la tête'},arretCible:'à l’avant-bras'}
};
const LIGNE_AIDE={sixte:'haut, dehors',quarte:'haut, dedans',octave:'bas, dehors',septime:'bas, dedans',tierce:'flanc',quinte:'tête'};
const KINDS=['garde','marcher','rompre','arret','attaque','fente','feinte','parade'];
const LIGNEE=new Set(['attaque','fente','feinte','parade']);
const NOMK={garde:'Garde',marcher:'Marcher',rompre:'Rompre',attaque:'Attaque',fente:'Fente',feinte:'Feinte',parade:'Parade'};
const AIDE={garde:'attend',marcher:'avance d’une case',rompre:'recule d’une case',arret:'touche qui avance, à 2 cases',attaque:'touche à 2 cases',fente:'touche à 4 cases',feinte:'attire la parade',parade:'arrête l’attaque de sa ligne'};
const COUT={garde:-1,marcher:-1,rompre:-1,arret:1,attaque:1,fente:2,feinte:1,parade:1};
const PORTEE={attaque:2,feinte:2,fente:4,arret:2};
const MAXS=6,DEP=[3,9],FIN=12;
const COUL=['#e63946','#2bb673'],NOMS=['Rouge','Vert'];
const de_=l=>/^[aeiouy]/.test(l)?'d’'+l:'de '+l;
const maj=t=>t[0].toUpperCase()+t.slice(1);
/* nom d'une action (jeton « parade:sixte », « marcher »…) */
function libelle(arme,t){
  const [k,l]=t.split(':');
  if(k==='arret')return ARMES[arme].arretNom;
  if(k==='attaque')return 'Attaque en '+l;
  if(k==='fente')return 'Fente en '+l;
  if(k==='feinte')return 'Feinte '+de_(l);
  if(k==='parade')return 'Parade '+de_(l);
  return {garde:'Garde',marcher:'Marche',rompre:'Rompue'}[k]||k;
}
/* enchaînements tout prêts, par arme */
const PRETS={
  fleuret:[
    ['Coup droit',['attaque:sixte']],
    ['Marche-fente',['marcher','fente:sixte']],
    ['Feinte de quarte, dégagement en sixte',['feinte:quarte','attaque:sixte']],
    ['Une-deux',['feinte:sixte','attaque:quarte']],
    ['Parade de sixte, riposte',['parade:sixte','attaque:sixte']],
    ['Parade de quarte, riposte',['parade:quarte','attaque:quarte']],
    ['Parade de septime, riposte basse',['parade:septime','attaque:septime']],
    ['Double parade quarte-sixte',['parade:quarte','parade:sixte']],
    ['Rompre et contre-attaque',['rompre','arret']],
    ['Marche, feinte basse, attaque haute',['marcher','feinte:octave','attaque:sixte']],
    ['Une-deux-trois',['feinte:sixte','feinte:quarte','attaque:sixte']],
    ['Parade, riposte, contre-parade',['parade:sixte','attaque:sixte','parade:quarte']]
  ],
  epee:[
    ['Coup droit',['attaque:quarte']],
    ['Arrêt au bras en attendant',['garde','arret']],
    ['Marche-fente',['marcher','fente:sixte']],
    ['Feinte basse, attaque à l’épaule',['feinte:octave','attaque:sixte']],
    ['Parade de sixte, riposte',['parade:sixte','attaque:sixte']],
    ['Parade d’octave, riposte à la cuisse',['parade:octave','attaque:octave']],
    ['Double parade sixte-octave',['parade:sixte','parade:octave']],
    ['Rompre et arrêt au bras',['rompre','arret']],
    ['Marche, marche, fente',['marcher','marcher','fente:quarte']],
    ['Une-deux-trois',['feinte:sixte','feinte:quarte','attaque:sixte']],
    ['Rompre, parade de sixte, riposte',['rompre','parade:sixte','attaque:sixte']]
  ],
  sabre:[
    ['Coup de tête',['attaque:quinte']],
    ['Marche-fente au flanc',['marcher','fente:tierce']],
    ['Feinte de tête, coup de flanc',['feinte:quinte','attaque:tierce']],
    ['Parade de quinte, riposte à la tête',['parade:quinte','attaque:quinte']],
    ['Parade de tierce, riposte',['parade:tierce','attaque:tierce']],
    ['Parade de quarte, riposte à la tête',['parade:quarte','attaque:quinte']],
    ['Double parade tierce-quinte',['parade:tierce','parade:quinte']],
    ['Rompre et coupé au bras',['rompre','arret']],
    ['Feinte, feinte, coup de tête',['feinte:tierce','feinte:quarte','attaque:quinte']],
    ['Marche, marche, fente à la tête',['marcher','marcher','fente:quinte']]
  ]
};

/* ---------- règles (fonctions pures, partagées par le jeu, l'ordinateur et le réseau) ---------- */
const BUTS=[3,5,10,15];
const neuf=o=>({pos:DEP.slice(),souf:[MAXS,MAXS],des:[false,false],score:[0,0],but:o.but,arme:o.arme,nT:o.nT,k:0,calme:0});
const dir=s=>s?-1:1;
const allez=st=>st.calme>=(st.nT===1?4:2); // « Allez ! » : plus de rompue jusqu'à la prochaine touche
/* souffle restant avant le temps i d'une phrase (les temps vides comptent pour une garde) */
function soufAvant(st,s,ph,i){
  let sf=st.souf[s];
  for(let j=0;j<i;j++){const k=(ph[j]||'garde').split(':')[0];sf=Math.min(MAXS,sf-COUT[k]);}
  return sf;
}
/* actions possibles au temps i, sachant ce qui précède */
function possibles(st,s,ph,i){
  if(i===0&&st.des[s])return ['garde'];
  const sf=soufAvant(st,s,ph,i);
  return KINDS.filter(k=>COUT[k]<=sf&&!((k==='rompre'||k==='garde')&&allez(st)));
}
function valide(st,s,ph){
  if(!Array.isArray(ph)||ph.length!==st.nT)return false;
  const L=ARMES[st.arme].lignes;
  for(let i=0;i<ph.length;i++){
    const t=ph[i];if(typeof t!=='string')return false;
    const [k,l,x]=t.split(':');
    if(x!==undefined||!KINDS.includes(k))return false;
    if(LIGNEE.has(k)?!L.includes(l):l!==undefined)return false;
    if(!possibles(st,s,ph,i).includes(k))return false;
  }
  return true;
}
/* une phrase d'armes de chaque côté, jouée temps par temps */
function assaut(st,ph){
  const conv=ARMES[st.arme].conv,nT=st.nT;
  const n={...st,pos:st.pos.slice(),souf:st.souf.slice(),des:[false,false],score:st.score.slice(),k:st.k+1};
  let pos=st.pos.slice(),des=st.des.slice(),trompe=[false,false],prio=-1,parePrec=-1;
  const T=[];let hit=-1,how='';
  for(let t=0;t<nT;t++){
    const force=des.slice();
    const k=[0,1].map(s=>force[s]?'garde':ph[s][t].split(':')[0]);
    const l=[0,1].map(s=>force[s]?'':ph[s][t].split(':')[1]||'');
    for(const s of[0,1]){
      if(COUT[k[s]]>n.souf[s]){k[s]='garde';l[s]='';}
      n.souf[s]=Math.min(MAXS,n.souf[s]-COUT[k[s]]);
    }
    // déplacements
    const mv=s=>k[s]==='marcher'?dir(s):k[s]==='rompre'?-dir(s):0;
    const q=[pos[0]+mv(0),pos[1]+mv(1)];
    if(q[1]-q[0]<1){ // les tireurs ne se traversent pas
      const m0=k[0]==='marcher',m1=k[1]==='marcher';
      if(m0&&m1){q[0]=pos[0];q[1]=pos[1];}
      else if(m0)q[0]=q[1]-1;else if(m1)q[1]=q[0]+1;
    }
    q[0]=Math.max(0,q[0]);q[1]=Math.min(FIN,q[1]);
    const D=q[1]-q[0];
    const off=s=>k[s]==='attaque'||k[s]==='fente'||k[s]==='feinte';
    const porte=s=>PORTEE[k[s]]!=null&&D<=PORTEE[k[s]];
    // priorité (fleuret, sabre) : la première attaque lancée la prend
    if(conv&&prio<0){if(off(0)&&!off(1))prio=0;else if(off(1)&&!off(0))prio=1;}
    const ev=[],land=[false,false],nd=[false,false],nt=[false,false],tard=[false,false];
    for(const s of[0,1])if(k[s]==='parade'&&trompe[s])tard[s]=true;
    let pare=-1;
    for(const s of[0,1]){
      const o=1-s;
      if(k[s]==='attaque'||k[s]==='fente'){
        if(porte(s)){
          if(k[o]==='parade'&&!trompe[o]&&l[o]===l[s]){ev.push({t:'pare',s:o,o:s});pare=o;if(conv)prio=o;if(k[s]==='fente')nd[s]=true;}
          else land[s]=true;
        }else{ev.push({t:'court',s});if(k[s]==='fente')nd[s]=true;if(conv&&prio===s)prio=-1;}
      }
      if(k[s]==='feinte'&&porte(s)&&k[o]==='parade'&&!trompe[o]&&l[o]===l[s]){nt[o]=true;ev.push({t:'mord',s:o,o:s});}
      if(k[s]==='arret'&&porte(s)&&(k[o]==='marcher'||off(o)))land[s]=true;
    }
    if(!conv)for(const s of[0,1])if(k[s]==='arret'&&land[s]&&k[1-s]==='fente'&&land[1-s]){land[1-s]=false;ev.push({t:'devance',s});}
    if(pare>=0&&t===nT-1&&!land[0]&&!land[1]){land[pare]=true;ev.push({t:'riposte',s:pare});} // riposte immédiate en fin de phrase
    let h=-1;
    if(land[0]&&land[1]){
      if(!conv)h=2;
      else if(prio>=0){h=prio;ev.push({t:'prio',s:prio});}
      else h=3;
    }else if(land[0])h=0;else if(land[1])h=1;
    pos=q.slice();
    const vis=q.slice();
    if(h<0){
      for(const s of[0,1])if(k[s]==='fente'&&nd[s]&&pare!==1-s){ // fente trop courte : le tireur atterrit plus près
        const pas=Math.max(0,Math.min(2,D-1-(k[1-s]==='fente'?1:0)));
        pos[s]+=dir(s)*pas;
      }
      vis[0]=pos[0];vis[1]=pos[1];
    }else for(const s of[0,1])if(k[s]==='fente'&&land[s]){const g=vis[1]-vis[0];vis[s]+=dir(s)*Math.max(0,g-2);}
    T.push({k,l,vis,ev,hit:h,prio,D,force,tard,rip:[parePrec===0,parePrec===1],land:land.slice()});
    if(h>=0){
      hit=h;
      how=h===2?'double':h===3?'simult':ev.some(e=>e.t==='riposte')||parePrec===h?'riposte':ev.some(e=>e.t==='prio')?'prio':k[h];
      break;
    }
    des=nd;trompe=nt;parePrec=pare;
  }
  if(hit===0||hit===1)n.score[hit]++;
  else if(hit===2){
    if(n.score[0]+1>=st.but&&n.score[1]+1>=st.but)how='annule';
    else{n.score[0]++;n.score[1]++;}
  }
  if(hit>=0){
    n.pos=DEP.slice();n.des=[false,false];n.calme=0;
    for(const s of[0,1])n.souf[s]=Math.min(MAXS,n.souf[s]+2);
  }else{n.pos=pos;n.des=des;n.calme=st.calme+1;}
  return {st:n,ph:[ph[0].slice(),ph[1].slice()],T,hit,how,avant:st.pos[1]-st.pos[0]};
}
const fini=st=>st.score[0]>=st.but||st.score[1]>=st.but;

/* ---------- récit ---------- */
function recitTemps(r,f,nm,arme){
  const A=ARMES[arme],fr=r.T[f];
  const vous=s=>nm[s]==='Vous';
  const ordi=s=>nm[s]==='L’ordinateur';
  const de=s=>ordi(s)?'de l’ordinateur':'de '+nm[s];
  const sa=(s,art,nom)=>vous(s)?'votre '+nom:art+nom+' '+de(s);
  const pour=s=>vous(s)?'pour vous':ordi(s)?'pour l’ordinateur':'pour '+nm[s];
  const qui=s=>vous(s)?'vous':ordi(s)?'l’ordinateur':nm[s];
  const coup=s=>{
    const k=fr.k[s],l=fr.l[s];
    if(fr.force[s])return sa(s,'la ','remise en garde');
    if(k==='arret')return sa(s,A.arret[0],A.arret[1]);
    if(k==='attaque')return fr.rip[s]?sa(s,'la ','riposte en '+l):sa(s,'l’','attaque en '+l);
    if(k==='fente')return sa(s,'la ','fente en '+l);
    if(k==='feinte')return sa(s,'la ','feinte '+de_(l));
    if(k==='parade')return sa(s,'la ','parade '+de_(l));
    return '';
  };
  const t=[];
  for(const e of fr.ev){
    if(e.t==='pare')t.push(`${coup(e.s)} arrête ${coup(e.o)}`);
    else if(e.t==='mord')t.push(`${coup(e.s)} part sur ${coup(e.o)}`);
    else if(e.t==='court')t.push(`${coup(e.s)} tombe court${fr.k[e.s]==='fente'?(vous(e.s)?', vous voilà déséquilibré':', '+qui(e.s)+' est déséquilibré'):''}`);
  }
  for(const s of[0,1])if(fr.tard[s])t.push(`${coup(s)} arrive trop tard`);
  const h=fr.hit;
  if(h===2)t.push(r.how==='annule'?'coup double sur la dernière touche : il est annulé':'coup double, un point chacun !');
  else if(h===3)t.push('les deux touchent sans priorité : attaques simultanées, la touche est annulée');
  else if(h>=0){
    const rip=fr.ev.some(e=>e.t==='riposte');
    let s=rip?`${sa(h,'la ','riposte')} touche ${A.cible[fr.l[h]]||''}`.replace(/ $/,''):`${coup(h)} touche ${fr.k[h]==='arret'?A.arretCible:A.cible[fr.l[h]]}`;
    if(fr.ev.some(e=>e.t==='prio'))s+=', avec la priorité';
    if(fr.ev.some(e=>e.t==='devance'))s+=', avant la fente';
    t.push(`${s} : touche ${pour(h)} !`);
  }
  if(!t.length){
    for(const s of[0,1]){
      if(fr.force[s])t.push(vous(s)?'vous vous remettez en garde':`${qui(s)} se remet en garde`);
      else if(fr.k[s]==='arret')t.push(`${coup(s)} ne trouve rien`);
      else if(fr.k[s]==='parade')t.push(`${coup(s)} dans le vide`);
      else if(fr.k[s]==='feinte')t.push(`${coup(s)} ne trompe personne`);
    }
    if(!t.length){
      const [a0,a1]=fr.k;
      if(a0==='rompre'&&a1==='rompre')return 'Les deux tireurs rompent.';
      if(a0==='marcher'&&a1==='marcher')return 'Les deux tireurs marchent l’un vers l’autre.';
      return 'Les tireurs s’observent et règlent la distance.';
    }
  }
  return maj(t.join(' ; '))+(/[!.]$/.test(t[t.length-1])?'':'.');
}
const recit=(r,nm,arme)=>recitTemps(r,r.T.length-1,nm,arme);
const phrase=(arme,ph)=>ph.map(t=>libelle(arme,t)).join(' → ');

/* ---------- ordinateur ----------
   Il prépare une liste de phrases plausibles pour lui et pour l'adversaire (enchaînements types, toutes lignes),
   les joue toutes les unes contre les autres, puis tire sa phrase selon une stratégie d'équilibre (jeu fictif).
   Débutant : moitié au hasard. Maître d'armes : profite en plus des habitudes de l'adversaire. */
const MODELES=['A1','F1','P1','X','M','R','G',
  'M A1','M F1','E1 A2','P1 A1','P1 P2','R X','G X','M X','R P1','G P1','M P1','A1 A2','R F1','E1 F2','G F1','G A1','R G','M M','R R','E1 P1',
  'M M F1','M E1 A2','E1 E2 A1','P1 P2 A2','P1 A1 P2','R R X','R P1 A1','M A1 A2','G G G','M M A1','R G F1','G P1 A1','E1 A2 P1','A1 P2 A2','M G X','R M F1','M P1 A1','G G X','R R G'
].map(x=>x.split(' '));
function candidats(st,s){
  const L=ARMES[st.arme].lignes,nT=st.nT,vu=new Set(),out=[];
  const tok=(x,l1,l2)=>x==='G'?'garde':x==='M'?'marcher':x==='R'?'rompre':x==='X'?'arret':({A:'attaque',F:'fente',E:'feinte',P:'parade'})[x[0]]+':'+(x[1]==='1'?l1:l2);
  for(const m of MODELES){
    if(m.length>nT)continue;
    const vars=m.length===nT?[m]:[m.concat(Array(nT-m.length).fill('G')),Array(nT-m.length).fill('G').concat(m),Array(nT-m.length).fill('M').concat(m)];
    const a1=m.some(x=>x[1]==='1'),a2=m.some(x=>x[1]==='2');
    for(const v of vars)for(const l1 of a1?L:[L[0]])for(const l2 of a2?L:[l1]){
      if(a2&&l2===l1)continue;
      const ph=v.map(x=>tok(x,l1,l2));
      if(st.des[s])ph[0]='garde';
      const c=ph.join();
      if(vu.has(c)||!valide(st,s,ph))continue;
      vu.add(c);out.push(ph);
    }
  }
  if(!out.length)out.push(Array(nT).fill('garde'));
  for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
  return out.slice(0,150);
}
function valeur(st0,r,me){
  const o=1-me,sc=r.st.score,b=st0.but;
  if(sc[me]>=b&&sc[o]<b)return 2;
  if(sc[o]>=b&&sc[me]<b)return -2;
  let v=(sc[me]-st0.score[me])-(sc[o]-st0.score[o]);
  if(r.hit<0){
    const x=r.st,mur=s=>Math.min(3,s?FIN-x.pos[1]:x.pos[0]);
    v+=.05*(x.souf[me]-x.souf[o])+.18*((x.des[o]?1:0)-(x.des[me]?1:0))+.02*(mur(me)-mur(o));
  }
  return v;
}
/* jeu fictif : stratégies mélangées approchées d'un petit jeu à somme nulle (les lignes maximisent) */
function resoudre(M,it){
  const n=M.length,m=M[0].length,cm=new Float64Array(n),um=new Float64Array(n),uh=new Float64Array(m);
  let ri=0,rj=0;
  for(let t=0;t<it;t++){
    cm[ri]++;
    for(let i=0;i<n;i++)um[i]+=M[i][rj];
    for(let j=0;j<m;j++)uh[j]+=M[ri][j];
    ri=0;for(let i=1;i<n;i++)if(um[i]>um[ri])ri=i;
    rj=0;for(let j=1;j<m;j++)if(uh[j]<uh[rj])rj=j;
  }
  return Array.from(cm,x=>x/it);
}
function choixIA(st,me,niv,histo){
  const mine=candidats(st,me),his=candidats(st,1-me);
  const cle=new Set(his.map(p=>p.join()));
  if(niv===2)for(const h of histo){const p=h.ph[1-me];if(p.length===st.nT&&!cle.has(p.join())&&valide(st,1-me,p)){cle.add(p.join());his.push(p);}}
  const M=mine.map(a=>his.map(b=>valeur(st,assaut(st,me?[b,a]:[a,b]),me)));
  let p=resoudre(M,niv===0?150:900);
  if(niv===0)p=p.map(x=>.5*x+.5/mine.length);
  if(niv===2&&histo.length>=2){
    const D=st.pos[1]-st.pos[0];
    const q=his.map(ph=>{
      let w=1;
      for(const h of histo){
        const o=h.ph[1-me];if(o.length!==ph.length)continue;
        const pres=Math.abs(h.D-D)<=1?1:.3;
        for(let i=0;i<ph.length;i++){if(o[i]===ph[i])w+=pres;else if(o[i].split(':')[0]===ph[i].split(':')[0])w+=.4*pres;}
      }
      return w*w;
    });
    const tq=q.reduce((x,y)=>x+y,0);
    const ev=mine.map((_,i)=>his.reduce((s,_,j)=>s+M[i][j]*q[j]/tq,0));
    const br=ev.indexOf(Math.max(...ev));
    p=p.map((x,i)=>.6*x+(i===br?.4:0));
  }
  let u=Math.random();
  for(let i=0;i<p.length;i++){u-=p[i];if(u<=0)return mine[i];}
  return mine[mine.length-1];
}

/* ---------- enchaînements retenus ---------- */
const MES='ludo-estoc-mes';
const mes=()=>{try{return JSON.parse(localStorage.getItem(MES))||{};}catch(e){return {};}};
function retenir(arme,ph){
  const m=mes(),l=(m[arme]||[]).filter(p=>p.join()!==ph.join());
  l.unshift(ph);m[arme]=l.slice(0,10);
  try{localStorage.setItem(MES,JSON.stringify(m));}catch(e){}
}

const empreinte=(a,sel)=>{let h=0x811c9dc5;const t=a+':'+sel;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return h.toString(36);};

/* ---------- dessin ---------- */
const X=p=>40+p*60,SOL=256;
const GARDE={bf:[-30,0],bk:[-26,-32],hip:[-4,-64],fk:[22,-34],ff:[30,0],sh:[2,-114],hd:[8,-136],el:[24,-100],ha:[44,-104],tip:[98,-122],bel:[-20,-122],bha:[-12,-148]};
const FENTE={bf:[-64,0],bk:[-34,-26],hip:[-4,-50],fk:[46,-46],ff:[56,0],sh:[18,-98],hd:[30,-116],el:[46,-102],ha:[74,-104],tip:[134,-106],bel:[-22,-90],bha:[-50,-80]};
const MODS={
  garde:{},
  attaque:{sh:[8,-113],hd:[16,-134],el:[38,-108],ha:[66,-110],tip:[126,-114],bel:[-16,-122],bha:[-10,-146],hip:[-2,-64],bk:[-24,-32]},
  'attaque-b':{sh:[8,-113],hd:[16,-134],el:[38,-104],ha:[66,-98],tip:[124,-74],bel:[-16,-122],bha:[-10,-146],hip:[-2,-64]},
  'attaque-q':{sh:[8,-113],hd:[16,-134],el:[38,-112],ha:[66,-118],tip:[122,-140],bel:[-16,-122],bha:[-10,-146],hip:[-2,-64]},
  fente:FENTE,
  'fente-b':{...FENTE,ha:[74,-96],tip:[132,-66]},
  'fente-q':{...FENTE,ha:[74,-108],tip:[130,-128]},
  feinte:{sh:[4,-112],hd:[10,-134],el:[30,-102],ha:[54,-108],tip:[108,-120]},
  'feinte-b':{sh:[4,-112],hd:[10,-134],el:[30,-96],ha:[54,-96],tip:[106,-76]},
  'feinte-q':{sh:[4,-112],hd:[10,-134],el:[30,-108],ha:[54,-116],tip:[104,-142]},
  arret:{sh:[-6,-112],hd:[-2,-134],hip:[-8,-64],el:[22,-108],ha:[56,-112],tip:[116,-118],bel:[-26,-120],bha:[-20,-146]},
  'parade-sixte':{el:[26,-96],ha:[40,-112],tip:[82,-178]},
  'parade-quarte':{el:[16,-98],ha:[26,-114],tip:[58,-180]},
  'parade-octave':{el:[26,-92],ha:[42,-90],tip:[98,-40]},
  'parade-septime':{el:[16,-92],ha:[28,-92],tip:[80,-34]},
  'parade-tierce':{el:[28,-96],ha:[44,-108],tip:[66,-176]},
  'parade-quinte':{el:[24,-138],ha:[38,-170],tip:[-30,-182]},
  touche:{bf:[-34,0],bk:[-28,-32],hip:[-10,-64],fk:[18,-34],ff:[26,0],sh:[-14,-110],hd:[-14,-132],el:[6,-92],ha:[26,-84],tip:[88,-60],bel:[-32,-116],bha:[-30,-142]}
};
const POSE=k=>({...GARDE,...(MODS[k]||{})});
function cle(k,l){
  if(k==='parade')return 'parade-'+l;
  if(k==='attaque'||k==='fente'||k==='feinte')return k+(l==='octave'||l==='septime'?'-b':l==='quinte'?'-q':'');
  if(k==='arret')return 'arret';
  return 'garde';
}
const Ln=(p,q,w,c)=>`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const PL=(pts,w,c)=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function tireur(pose,c,arme){
  const P=POSE(pose),O='#20232b',B='#f6f5ef',G='#d9dce2',LAME='#bfc6cf';
  const tronc=arme==='epee'?B:LAME,bras=arme==='sabre'?LAME:B; // veste électrique (lamé) sur la surface valable
  let h='';
  h+=`<ellipse cx="${(P.bf[0]+P.ff[0])/2}" cy="2" rx="${(P.ff[0]-P.bf[0])/2+16}" ry="5" fill="#0006"/>`;
  h+=PL([P.sh,P.bel,P.bha],13,O)+PL([P.sh,P.bel,P.bha],9,G);
  h+=PL([P.hip,P.bk,P.bf],17,O)+PL([P.hip,P.bk,P.bf],13,B);
  h+=`<ellipse cx="${P.bf[0]-4}" cy="-3" rx="11" ry="5" fill="${O}"/>`;
  h+=Ln(P.hip,P.sh,30,O)+Ln(P.hip,P.sh,26,tronc);
  if(arme==='epee')h+=`<path d="M${P.hip[0]-9} ${P.hip[1]+2} L${P.sh[0]-8} ${P.sh[1]+10}" stroke="${c}" stroke-width="3" opacity=".75"/>`;
  else h+=Ln([P.hip[0],P.hip[1]-4],[P.hip[0]+(P.sh[0]-P.hip[0])*.15,P.hip[1]-4+(P.sh[1]-P.hip[1])*.15],26,B);
  h+=PL([P.hip,P.fk,P.ff],17,O)+PL([P.hip,P.fk,P.ff],13,B);
  h+=`<ellipse cx="${P.ff[0]+5}" cy="-3" rx="12" ry="5" fill="${O}"/>`;
  const [hx,hy]=P.hd;
  h+=`<ellipse cx="${hx}" cy="${hy}" rx="15" ry="17" fill="${O}"/><ellipse cx="${hx+3}" cy="${hy-1}" rx="11" ry="13" fill="${arme==='sabre'?'#8d96a3':'#4a4f5c'}"/>`;
  h+=`<path d="M${hx-3} ${hy-11}v22M${hx+3} ${hy-12}v24M${hx+9} ${hy-10}v20M${hx-6} ${hy-4}h18M${hx-6} ${hy+3}h18" stroke="#6b7180" stroke-width="1.3"/>`;
  h+=`<path d="M${hx-12} ${hy-8}q-6 6 0 16" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  // lame : fine au fleuret, plus raide à l'épée, plate au sabre
  const lw=arme==='fleuret'?[2.8,1.6]:arme==='epee'?[3.6,2.1]:[4.2,2.6];
  h+=Ln(P.ha,P.tip,lw[0],'#2a2d35')+Ln(P.ha,P.tip,lw[1],'#dfe5ec');
  h+=`<circle cx="${P.tip[0]}" cy="${P.tip[1]}" r="2.6" fill="${c}"/>`;
  h+=PL([P.sh,P.el,P.ha],14,O)+PL([P.sh,P.el,P.ha],10,bras);
  h+=`<circle cx="${P.ha[0]}" cy="${P.ha[1]}" r="7.5" fill="${c}" stroke="${O}" stroke-width="2"/>`;
  const ang=Math.atan2(P.tip[1]-P.ha[1],P.tip[0]-P.ha[0])*180/Math.PI;
  const coq=arme==='epee'?[5,13]:arme==='sabre'?[4,10]:[3.5,8];
  h+=`<g transform="rotate(${ang} ${P.ha[0]} ${P.ha[1]})"><ellipse cx="${P.ha[0]+6}" cy="${P.ha[1]}" rx="${coq[0]}" ry="${coq[1]}" fill="#c9ced6" stroke="${O}" stroke-width="1.5"/>`;
  if(arme==='sabre')h+=`<path d="M${P.ha[0]+6} ${P.ha[1]+9} q-14 12 -22 0" fill="none" stroke="#c9ced6" stroke-width="3"/>`;
  h+=`</g>`;
  return h;
}
function decor(){
  let h=`<defs><linearGradient id="es-fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232838"/><stop offset="1" stop-color="#3a3350"/></linearGradient>
    <radialGradient id="es-spot" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
  h+=`<rect width="800" height="290" rx="16" fill="url(#es-fond)"/><rect width="800" height="290" rx="16" fill="url(#es-spot)"/>`;
  h+=`<rect x="12" y="${SOL}" width="776" height="26" rx="4" fill="#7b8794"/><rect x="12" y="${SOL}" width="776" height="5" fill="#a7b2bd"/>`;
  h+=`<rect x="12" y="${SOL+5}" width="${X(1.5)-12}" height="21" fill="#c4565455"/><rect x="${X(10.5)}" y="${SOL+5}" width="${788-X(10.5)}" height="21" fill="#c4565455"/>`;
  for(let p=0;p<=FIN;p++)h+=`<line x1="${X(p)}" y1="${SOL+8}" x2="${X(p)}" y2="${SOL+22}" stroke="${p===6?'#fff':'#ffffff66'}" stroke-width="${p===6?3:1.5}"/>`;
  for(const p of DEP)h+=`<line x1="${X(p)}" y1="${SOL+5}" x2="${X(p)}" y2="${SOL+26}" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 3"/>`;
  h+=`<rect x="310" y="10" width="180" height="48" rx="12" fill="#14161c" stroke="#3d4252" stroke-width="2"/>`;
  h+=`<circle id="es-lamp0" cx="336" cy="34" r="13"/><circle id="es-lamp1" cx="464" cy="34" r="13"/>`;
  h+=`<text id="es-tab" x="400" y="45" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="30" fill="#ffd166">0 – 0</text>`;
  h+=`<text x="400" y="80" id="es-dist" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="14" fill="#c8cbe0"></text>`;
  h+=`<text x="28" y="40" id="es-temps" font-family="Baloo 2,sans-serif" font-weight="800" font-size="20" fill="#ffd166"></text>`;
  h+=`<text x="772" y="40" id="es-prio" text-anchor="end" font-family="Baloo 2,sans-serif" font-weight="800" font-size="18" fill="#c8cbe0"></text>`;
  for(const s of[0,1])h+=`<g class="es-f" id="es-f${s}"><g id="es-p${s}"></g><text class="es-lab" id="es-l${s}" x="0" y="${s?-170:-150}"></text></g>`;
  return h;
}
function etiquette(fr,s,arme){
  if(fr.force[s])return 'Remise en garde';
  const k=fr.k[s],t=k+(fr.l[s]?':'+fr.l[s]:'');
  if(k==='attaque'&&fr.rip[s])return 'Riposte en '+fr.l[s];
  return libelle(arme,t);
}
/* ordre des actions à l'écran (et des touches 1 à 8) : se déplacer, se défendre, attaquer */
const ORDRE=['garde','marcher','rompre','parade','attaque','fente','feinte','arret'];
const FAM={garde:'dep',marcher:'dep',rompre:'dep',parade:'def',attaque:'off',fente:'off',feinte:'off',arret:'off'};
/* petite silhouette : la zone visée par une ligne */
function zone(l){
  const z={sixte:[11,9,7,8],quarte:[4,9,7,8],octave:[11,17,7,8],septime:[4,17,7,8],tierce:[11,9,7,16]}[l];
  return `<svg viewBox="0 0 22 26" aria-hidden="true"><circle cx="11" cy="4.5" r="3.6" fill="${l==='quinte'?'var(--es-c,#2b2f3a)':'none'}" stroke="currentColor" stroke-width="1.4"/>`+
    `<rect x="4" y="9" width="14" height="16" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.4"/>`+
    (z?`<rect x="${z[0]}" y="${z[1]}" width="${z[2]}" height="${z[3]}" rx="1.5" fill="var(--es-c,#2b2f3a)"/>`:'')+`</svg>`;
}
const souffle=(n,cls)=>`<span class="es-souf${cls?' '+cls:''}" title="Souffle : ${Math.max(0,n)} sur ${MAXS}">${Array.from({length:MAXS},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span>`;

/* ---------- la piste : place les tireurs et les lampes dans un SVG fait par decor() ----------
   anim : {r, f, touche} pendant qu'une phrase se joue (r = résultat d'assaut, f = temps montré), sinon null */
function peindre(svg,st,anim,duel){
  const q=id=>svg.querySelector('#'+id),A=ARMES[st.arme],fr=anim&&anim.r.T[anim.f];
  const pos=fr?fr.vis:st.pos;
  for(const s of[0,1]){
    let pose=fr?cle(fr.k[s],fr.l[s]):st.des[s]?'fente':'garde';
    if(fr&&fr.force[s])pose='garde';
    if(fr&&anim.touche&&(fr.hit===1-s)&&!fr.land[s])pose='touche';
    const f=q('es-f'+s);
    f.style.transform=`translate(${X(pos[s])}px,${SOL}px)`;
    const k=pose+COUL[s]+st.arme;
    if(f.dataset.k!==k){f.dataset.k=k;q('es-p'+s).innerHTML=`<g transform="scale(${s?-.86:.86},.86)">${tireur(pose,COUL[s],st.arme)}</g>`;}
    q('es-l'+s).textContent=fr?etiquette(fr,s,st.arme):'';
    q('es-l'+s).setAttribute('fill',COUL[s]);
    const lit=(fr&&anim.touche&&(fr.hit===s||fr.hit>=2))||(!fr&&fini(st)&&st.score[s]>=st.but);
    q('es-lamp'+s).setAttribute('fill',lit?COUL[s]:'#2c303b');
    q('es-lamp'+s).setAttribute('filter',lit?'drop-shadow(0 0 10px '+COUL[s]+')':'');
  }
  q('es-tab').textContent=`${st.score[0]} – ${st.score[1]}`;
  const D=st.pos[1]-st.pos[0];
  q('es-temps').textContent=fr&&st.nT>1?`Temps ${anim.f+1}/${st.nT}`:'';
  q('es-prio').textContent=fr&&A.conv&&fr.prio>=0&&fr.hit<0?`Priorité : ${NOMS[fr.prio]}`:'';
  q('es-prio').setAttribute('fill',fr&&fr.prio>=0?COUL[fr.prio]:'#c8cbe0');
  q('es-dist').textContent=fr||!duel?'':`distance : ${D} case${D>1?'s':''}${allez(st)&&!fini(st)?' · « Allez ! » : on ne rompt plus':''}`;
}
/* joue un assaut temps par temps : maj({r,f,touche}) à chaque image, maj(null) puis fin() à la fin.
   Renvoie de quoi l'arrêter. lent > 1 ralentit (la télé laisse au salon le temps de voir). */
function derouler(r,maj,fin,lent=1){
  let stop=false;const ts=[],plus=(f,ms)=>ts.push(setTimeout(f,ms*lent));
  const etape=f=>{
    if(stop)return;
    if(f>=r.T.length){maj(null);if(fin)fin();return;}
    const a={r,f,touche:false};maj(a);
    if(r.T[f].hit>=0){plus(()=>{if(!stop){a.touche=true;maj(a);}},330);plus(()=>etape(r.T.length),1900);}
    else plus(()=>etape(f+1),r.T.length>1?950:760);
  };
  etape(0);
  return ()=>{stop=true;ts.forEach(clearTimeout);};
}

/* ---------- partie « salon » : la télé montre la piste, chaque tireur prépare sa phrase sur son téléphone ----------
   Tout l'état se déduit du journal des coups du relais (api/salle.php) : chaque appareil rejoue les mêmes
   coups dans le même ordre et arrive au même état ; un coup qui ne respecte pas les règles est ignoré partout.
   Les phrases restent secrètes : chaque téléphone envoie d'abord une empreinte (pris), puis dévoile sa phrase
   (vu) quand les deux tireurs sont prêts ; une phrase qui ne correspond pas à son empreinte est refusée.
   Coups : ecran · cote{s} (0 Rouge, 1 Vert, -1 spectateur) · liberer{s} · regl{arme,nT,but} · lancer · salon
           · pris{b,k,h} · vu{b,k,ph,sel} */
function salonVide(){return {joueurs:[],cote:[-1,-1],R:{arme:'fleuret',nT:3,but:5},phase:'salon',b:0,st:null,h:[null,null],rv:[null,null],der:null,log:[],n:0};}
function joueur(S,p){return S.joueurs[p]||(S.joueurs[p]={nom:'Tireur '+(p+1),ecran:false});}
const nomCote=(S,s)=>S.cote[s]>=0?joueur(S,S.cote[s]).nom:NOMS[s];
const enDuel=S=>S.phase==='duel'&&S.st&&!fini(S.st);
function appliquer(S,d,p){
  S.n++;
  if(!d||typeof d!=='object')return false;
  if(d.sys==='arrivee'){const j=joueur(S,d.place);j.nom=String(d.nom||j.nom).slice(0,20);return true;}
  if(p<0)return false;
  const j=joueur(S,p),s=d.s===0||d.s===1?d.s:-1;
  switch(d.t){
    case 'ecran':j.ecran=true;S.cote=S.cote.map(x=>x===p?-1:x);return true;
    case 'cote':
      if(j.ecran)return false;
      if(enDuel(S)&&S.cote.includes(p))return false; // on ne change pas de côté en plein duel
      if(s>=0&&S.cote[s]>=0&&S.cote[s]!==p)return false;
      S.cote=S.cote.map(x=>x===p?-1:x);if(s>=0)S.cote[s]=p;return true;
    case 'liberer': // la télé (ou le tireur lui-même) libère une place, par exemple si un téléphone s'est éteint
      if(s<0||S.cote[s]<0||!(j.ecran||S.cote[s]===p))return false;
      S.cote[s]=-1;S.h[s]=null;S.rv[s]=null;return true;
    case 'regl':
      if(enDuel(S))return false;
      S.R={arme:ARMES[d.arme]?d.arme:S.R.arme,nT:[1,2,3].includes(d.nT)?d.nT:S.R.nT,but:BUTS.includes(d.but)?d.but:S.R.but};return true;
    case 'lancer':
      if(S.cote[0]<0||S.cote[1]<0)return false;
      S.b++;S.st=neuf(S.R);S.h=[null,null];S.rv=[null,null];S.der=null;S.log=[];S.phase='duel';return true;
    case 'salon':S.phase='salon';return true;
    case 'pris':{
      const c=S.cote.indexOf(p);
      if(c<0||!enDuel(S)||d.b!==S.b||d.k!==S.st.k||S.h[c]||typeof d.h!=='string')return false;
      S.h[c]=d.h.slice(0,24);return true;}
    case 'vu':{
      const c=S.cote.indexOf(p);
      if(c<0||!enDuel(S)||d.b!==S.b||d.k!==S.st.k||!S.h[c]||S.rv[c]||!valide(S.st,c,d.ph))return false;
      if(empreinte(JSON.stringify(d.ph),String(d.sel))!==S.h[c])return false;
      S.rv[c]=d.ph.slice();
      if(S.rv[0]&&S.rv[1]){
        const r=assaut(S.st,S.rv);r.nm=[nomCote(S,0),nomCote(S,1)];
        S.st=r.st;S.der=r;S.h=[null,null];S.rv=[null,null];
        S.log.unshift(r);if(S.log.length>30)S.log.length=30;
      }
      return true;}
  }
  return false;
}

/* ---------- préparer une phrase d'armes (télé à la télécommande, ou téléphone) ----------
   el : l'élément où dessiner ; o.st() l'état, o.side() le côté qui prépare (ou null), o.valider(ph),
   o.tele : focus guidé pour la télécommande (après une action, le focus va où l'on en a besoin). */
function composeur(el,o){
  let B=null,liste=false,veut=null;
  const bloc=()=>{
    const st=o.st(),side=o.side();
    if(side==null||!st)return null;
    if(!B||B.side!==side||B.k!==st.k||B.b!==st){
      const ph=Array(st.nT).fill(null);if(st.des[side])ph[0]='garde';
      B={side,k:st.k,b:st,ph,cur:st.des[side]?Math.min(1,st.nT-1):0,kind:null};liste=false;
    }
    return B;
  };
  const poser=t=>{
    const st=o.st();
    B.ph[B.cur]=t;B.kind=null;
    for(let j=B.cur+1;j<B.ph.length;j++)if(B.ph[j]&&!possibles(st,B.side,B.ph,j).includes(B.ph[j].split(':')[0]))B.ph[j]=null;
    const vide=B.ph.findIndex((x,j)=>j>B.cur&&!x);
    if(vide>=0)B.cur=vide;else if(B.cur<B.ph.length-1)B.cur++;
    veut=B.ph.every(Boolean)&&B.cur===B.ph.length-1&&vide<0&&B.ph[B.ph.length-1]?'ok':'k';
  };
  function ench(){
    const st=o.st(),side=B.side;
    const tient=ph=>{if(ph.length>st.nT)return null;const p=ph.concat(Array(st.nT-ph.length).fill('garde'));if(st.des[side]){if(p[0]!=='garde')p.unshift('garde');p.length=st.nT;}return valide(st,side,p)?p:null;};
    const ls=PRETS[st.arme].map(([n,ph])=>[n,tient(ph)]).filter(x=>x[1]).concat((mes()[st.arme]||[]).filter(p=>p.length===st.nT).map(ph=>[phrase(st.arme,ph),tient(ph)]).filter(x=>x[1]));
    return ls;
  }
  function render(){
    const st=o.st(),b=bloc();
    if(!b){el.innerHTML='';el.dataset.h='';return;}
    const A=ARMES[st.arme],ok=possibles(st,b.side,b.ph,b.cur);
    let h=`<ol class="es-tps" style="--es-nt:${st.nT}">`+b.ph.map((t,i)=>{
      const verrou=i===0&&st.des[b.side],k=t&&t.split(':')[0];
      const c=k&&!verrou?`<span class="es-c${COUT[k]>0?' m':''}">${COUT[k]>0?'−'+COUT[k]:'+1'}</span>`:'';
      return `<li><button class="es-slot${t?' plein':''}${b.cur===i?' cur':''}" data-f="i${i}" data-i="${i}"${verrou?' disabled':''}>${c}<i>${st.nT>1?'Temps '+(i+1):'Action'}</i><b>${verrou?'Remise en garde':t?libelle(st.arme,t):'…'}</b></button></li>`;
    }).join('')+'</ol>';
    if(liste){
      h+=`<div class="es-liste"><button class="es-back" data-f="fermer" data-a="fermer">‹ Retour</button>`+ench().map(([n,ph],j)=>`<button data-f="e${j}" data-e="${j}"><b>${n}</b><small>${phrase(st.arme,ph)}</small></button>`).join('')+'</div>';
    }else if(b.kind){
      h+=`<div class="es-lig" style="--es-nl:${A.lignes.length}"><p><span>${NOMK[b.kind]} : dans quelle ligne ?</span></p>`+
        A.lignes.map(l=>`<button data-f="l${l}" data-l="${l}">${zone(l)}<b>${maj(l)}</b><small>${b.kind==='parade'?LIGNE_AIDE[l]:A.cible[l].replace(/^à (la |l’|le )?|^au /,'')}</small></button>`).join('')+
        `<button class="es-back" data-f="lback" data-l="">‹ Retour</button></div>`;
    }else{
      h+=`<div class="es-pad">`+ORDRE.map(k=>`<button data-f="k${k}" data-k="${k}" class="${FAM[k]}"${ok.includes(k)?'':' disabled'}><span class="es-c${COUT[k]>0?' m':''}">${COUT[k]>0?'−'+COUT[k]:'+1'}</span><b>${k==='arret'?A.arretNom:NOMK[k]}</b><small>${AIDE[k]}</small></button>`).join('')+'</div>';
    }
    h+=`<div class="es-go"><button data-f="ench" data-a="ench">Enchaînements</button><button data-f="eff" data-a="eff">Effacer</button><span class="es-sf">souffle après ${souffle(soufAvant(st,b.side,b.ph,st.nT))}</span><button class="pri" data-f="ok" data-a="ok">En garde !</button></div>`;
    const a=document.activeElement,f=a&&el.contains(a)?a.dataset.f:null;
    if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h;}
    if(o.tele){
      const pris=k=>{const x=el.querySelector(`[data-f="${k}"]:not([disabled])`);if(x){x.focus();return true;}return false;};
      if(veut==='ok')pris('ok');
      else if(veut==='l')el.querySelector('.es-lig button')?.focus();
      else if(veut==='liste')(el.querySelector('.es-liste button[data-e]')||el.querySelector('.es-liste button'))?.focus();
      else if(veut==='k')el.querySelector('.es-pad button:not([disabled])')?.focus();
      else if(f&&!pris(f)&&!el.contains(document.activeElement))el.querySelector('.es-pad button:not([disabled]),.es-lig button,.es-liste button')?.focus();
      veut=null;
    }
  }
  el.addEventListener('click',e=>{
    const x=e.target.closest('button');if(!x||x.disabled||!bloc())return;
    const st=o.st(),d=x.dataset;
    if(d.i!=null){B.cur=+d.i;B.kind=null;liste=false;veut='k';}
    else if(d.k){
      if(!possibles(st,B.side,B.ph,B.cur).includes(d.k))return;
      if(LIGNEE.has(d.k)){B.kind=d.k;veut='l';}else poser(d.k);
    }
    else if(d.l!=null){if(d.l)poser(B.kind+':'+d.l);else{B.kind=null;veut='k';}}
    else if(d.e!=null){const p=ench()[+d.e];if(p){B.ph=p[1].slice();B.kind=null;B.cur=st.nT-1;liste=false;veut='ok';}}
    else if(d.a==='ench'){liste=!liste;B.kind=null;veut=liste?'liste':'k';}
    else if(d.a==='fermer'){liste=false;veut='k';}
    else if(d.a==='eff'){B=null;veut='k';}
    else if(d.a==='ok'){
      const ph=B.ph.map(t=>t||'garde');
      if(!valide(st,B.side,ph)){o.erreur&&o.erreur('Cette phrase demande trop de souffle : changez une action.');return;}
      o.valider(ph);return;
    }
    render();
  });
  return {render,oublier(){B=null;liste=false;},phrase:()=>B&&B.ph};
}
return {ARMES,LIGNE_AIDE,KINDS,LIGNEE,NOMK,AIDE,COUT,PORTEE,MAXS,DEP,FIN,COUL,NOMS,de_,maj,libelle,PRETS,BUTS,neuf,allez,soufAvant,possibles,valide,assaut,fini,
  recitTemps,recit,phrase,choixIA,mes,retenir,empreinte,X,SOL,cle,tireur,decor,etiquette,ORDRE,FAM,zone,souffle,peindre,derouler,
  salonVide,joueur,nomCote,enDuel,appliquer,composeur};
})();
