{
/* Rêveries : jeu original de cartes illustrées et d'indices, à plusieurs sur un même écran.
   Les 60 illustrations sont générées par le code ci-dessous (compositions originales). */
const NCARDS=60;
const rnd=seed=>()=>(seed=seed*16807%2147483647)/2147483647;
const SKIES=[['#1b2a6b','#f6a5c0'],['#0b1d3a','#3b5ba5'],['#ffb88c','#de6262'],['#a1c4fd','#c2e9fb'],['#2c3e50','#fd746c'],['#3a1c71','#ffaf7b'],['#134e5e','#71b280'],['#fceabb','#f8b500'],['#232526','#414345'],['#e0c3fc','#8ec5fc']];
const GROUNDS=['sea','hills','dunes','none','city','clouds'];
function subject(k,R,cx,cy,s){
  const p=(c,a)=>`fill="${c}"${a?' '+a:''}`;
  switch(k){
  case 0:return `<g transform="translate(${cx} ${cy}) scale(${s})"><rect x="-9" y="-60" width="18" height="70" ${p('#f4f1ea')}/><rect x="-9" y="-48" width="18" height="10" ${p('#e63946')}/><rect x="-9" y="-24" width="18" height="10" ${p('#e63946')}/><path d="M-13 -60h26l-6 -14h-14z" ${p('#2b2d42')}/><path d="M0 -67L90 -95L90 -40Z" ${p('#fff7b0','opacity=".45"')}/></g>`; // phare
  case 1:return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle cx="0" cy="-40" r="16" fill="none" stroke="#f2c14e" stroke-width="7"/><rect x="-3.5" y="-24" width="7" height="46" ${p('#f2c14e')}/><rect x="3" y="6" width="12" height="6" ${p('#f2c14e')}/><rect x="3" y="15" width="9" height="6" ${p('#f2c14e')}/></g>`; // clé
  case 2:return `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-6 0l-10 30M6 0l10 30M-14 0l-20 22M14 0l20 22" stroke="#5c4033" stroke-width="4"/><rect x="-22" y="-30" width="44" height="32" ${p('#e9c46a')}/><path d="M-28 -30L0 -54L28 -30Z" ${p('#9c2c2c')}/><rect x="-6" y="-16" width="12" height="18" ${p('#4a2c1a')}/><rect x="-17" y="-24" width="8" height="8" ${p('#fff3b0')}/></g>`; // maison à pattes
  case 3:return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle cx="20" cy="-60" r="26" ${p('#f8f3d6')}/><circle cx="31" cy="-66" r="26" ${p(R.sky)}/><path d="M-30 30L8 -44M-20 30L18 -44" stroke="#c9a66b" stroke-width="3"/>${[0,1,2,3,4,5,6].map(i=>`<line x1="${-28+i*5.3}" y1="${26-i*10}" x2="${-18+i*5.3}" y2="${26-i*10}" stroke="#c9a66b" stroke-width="3"/>`).join('')}</g>`; // lune et échelle
  case 4:return `<g transform="translate(${cx} ${cy}) scale(${s})"><ellipse cx="0" cy="0" rx="34" ry="16" ${p('#ff8c42')}/><path d="M30 0l22 -16v32z" ${p('#ff8c42')}/><circle cx="-18" cy="-4" r="4" ${p('#fff')}/><circle cx="-18" cy="-4" r="2" ${p('#111')}/><path d="M-4 -14q8 14 0 28" stroke="#d96a1e" stroke-width="3" fill="none"/><circle cx="-44" cy="-20" r="4" fill="none" stroke="#fff8"/><circle cx="-52" cy="-34" r="6" fill="none" stroke="#fff8"/></g>`; // poisson volant
  case 5:return `<g transform="translate(${cx} ${cy}) scale(${s})"><rect x="-10" y="-30" width="20" height="60" ${p('#6b4226')}/><circle cx="0" cy="-50" r="38" ${p('#2a9d8f')}/><circle cx="-20" cy="-62" r="22" ${p('#40b3a2')}/><path d="M-6 30v-20a6 6 0 0 1 12 0v20z" ${p('#ffd166')}/><circle cx="3" cy="20" r="1.5" ${p('#6b4226')}/></g>`; // arbre à porte
  case 6:return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle cx="0" cy="-40" r="30" ${p('#e76f51')}/><path d="M-30 -40a30 30 0 0 0 60 0" ${p('#f4a261')}/><path d="M-30 -40h60" stroke="#fff6" stroke-width="3"/><path d="M-22 -18L-8 10M22 -18L8 10" stroke="#5c4033" stroke-width="2"/><rect x="-10" y="10" width="20" height="14" ${p('#8d5524')}/></g>`; // montgolfière
  case 7:return `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-36 -10h60q0 34 -30 34t-30 -34z" ${p('#f1faee')}/><path d="M24 -2q18 0 14 14t-18 6" fill="none" stroke="#f1faee" stroke-width="5"/><line x1="-6" y1="-10" x2="-6" y2="-64" stroke="#6b4226" stroke-width="3"/><path d="M-4 -62q26 14 0 40z" ${p('#e63946')}/></g>`; // tasse-bateau
  case 8:return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle r="34" ${p('#f4f1de')} stroke="#3d405b" stroke-width="5"/><line x1="0" y1="0" x2="0" y2="-24" stroke="#3d405b" stroke-width="4"/><line x1="0" y1="0" x2="18" y2="6" stroke="#3d405b" stroke-width="3"/><path d="M-30 20q-6 26 10 36q-14 4 -12 14" fill="none" stroke="#f4f1de" stroke-width="4"/></g>`; // horloge qui fond
  case 9:return `<g transform="translate(${cx} ${cy}) scale(${s})">${[0,1,2,3,4,5,6].map(i=>`<rect x="${-40+i*12}" y="${20-i*12}" width="14" height="${12}" ${p(i%2?'#e9edc9':'#ccd5ae')}/>`).join('')}<rect x="44" y="-74" width="12" height="20" ${p('#ffd166')}/></g>`; // escalier
  case 10:return `<g transform="translate(${cx} ${cy}) scale(${s})"><ellipse cx="0" cy="0" rx="46" ry="24" ${p('#fff')}/><ellipse cx="-30" cy="6" rx="24" ry="16" ${p('#fff')}/><ellipse cx="30" cy="6" rx="24" ry="16" ${p('#fff')}/><ellipse cx="0" cy="0" rx="18" ry="11" ${p('#f8f9fa')} stroke="#264653" stroke-width="2"/><circle r="8" ${p('#2a9d8f')}/><circle r="3.5" ${p('#111')}/></g>`; // œil dans un nuage
  case 11:return `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-26 20v-44a26 26 0 0 1 52 0v44" fill="none" stroke="#e9c46a" stroke-width="3"/>${[-16,-6,4,14].map(x=>`<line x1="${x}" y1="20" x2="${x}" y2="-36" stroke="#e9c46a" stroke-width="2"/>`).join('')}<path d="M26 -10l14 -18" stroke="#e9c46a" stroke-width="3"/><path d="M40 -50q10 -10 20 0q-10 4 -20 0z" ${p('#e63946')}/><circle cx="58" cy="-50" r="2" ${p('#111')}/></g>`; // cage ouverte
  case 12:return `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-40 0h80l-14 18h-52z" ${p('#f8f9fa')}/><path d="M0 0v-46l26 46z" ${p('#e9ecef')}/><path d="M0 -46l-22 46h22z" ${p('#dee2e6')}/></g>`; // bateau en papier
  case 13:return `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-40 20q0 -14 20 -14h40q14 0 14 14z" ${p('#a3b18a')}/><circle cx="8" cy="-8" r="20" ${p('#dda15e')}/><circle cx="8" cy="-8" r="10" fill="none" stroke="#bc6c25" stroke-width="3"/><rect x="0" y="-60" width="14" height="34" ${p('#bc6c25')}/><path d="M-3 -60h20l-10 -16z" ${p('#9c2c2c')}/><line x1="-36" y1="6" x2="-44" y2="-10" stroke="#a3b18a" stroke-width="2"/></g>`; // escargot-tour
  case 14:return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle cx="0" cy="-10" r="40" ${p('#ffe066','opacity=".25"')}/><rect x="-14" y="-30" width="28" height="36" rx="4" ${p('#ffd166')} stroke="#6b4226" stroke-width="3"/><path d="M-18 -30h36l-6 -10h-24z" ${p('#6b4226')}/><path d="M0 -40v-14" stroke="#6b4226" stroke-width="3"/><path d="M0 -24q6 8 0 14q-6 -6 0 -14z" ${p('#e76f51')}/></g>`; // lanterne
  case 15:return `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M-36 -20q36 -22 72 0q-6 40 -36 46q-30 -6 -36 -46z" ${p('#f8edeb')}/><path d="M-22 -8q8 -6 14 0q-8 4 -14 0zM8 -8q8 -6 14 0q-8 4 -14 0z" ${p('#111')}/><path d="M-10 14q10 6 20 0" stroke="#e5989b" stroke-width="3" fill="none"/><path d="M36 -20l20 -14M-36 -20l-20 -14" stroke="#e5989b" stroke-width="2"/></g>`; // masque
  case 16:return `<g transform="translate(${cx} ${cy}) scale(${s})"><ellipse cx="0" cy="10" rx="26" ry="20" ${p('#adb5bd')}/><circle cx="-18" cy="-10" r="14" ${p('#adb5bd')}/><path d="M-30 -14q-12 20 -4 34" stroke="#adb5bd" stroke-width="6" fill="none"/><circle cx="-22" cy="-13" r="2" ${p('#111')}/><line x1="0" y1="-10" x2="0" y2="-64" stroke="#555" stroke-width="1"/><circle cx="0" cy="-70" r="10" ${p('#e63946')}/></g>`; // éléphant et ballon
  case 17:return `<g transform="translate(${cx} ${cy}) scale(${s})"><rect x="-30" y="-50" width="60" height="80" rx="4" ${p('#6d597a')}/><rect x="-24" y="-44" width="48" height="68" ${p(R.sky2)}/><circle cx="8" cy="-20" r="8" ${p('#fff')}/><path d="M-24 10l16 -14 12 10 20 -18v36h-48z" ${p('#2a9d8f')}/></g>`; // porte vers ailleurs
  }}
function smalls(R,W,H){
  const k=Math.floor(R()*5);let h='';
  for(let i=0;i<14;i++){const x=R()*W,y=R()*H*.55;
    if(k===0)h+=`<circle cx="${x}" cy="${y}" r="${(R()*1.6+.5).toFixed(1)}" fill="#fff" opacity="${(R()*.6+.3).toFixed(2)}"/>`;
    else if(k===1&&i<6)h+=`<path d="M${x} ${y}q5 -5 10 0q5 -5 10 0" stroke="#222a" stroke-width="2" fill="none"/>`;
    else if(k===2&&i<9)h+=`<circle cx="${x}" cy="${y+H*.3}" r="${(R()*5+2).toFixed(1)}" fill="none" stroke="#fffa"/>`;
    else if(k===3&&i<8)h+=`<ellipse cx="${x}" cy="${y+H*.2}" rx="4" ry="2" fill="#e76f51" transform="rotate(${(R()*90)|0} ${x} ${y+H*.2})"/>`;}
  return h;
}
function ground(type,R,W,H){
  switch(type){
  case 'sea':return `<rect y="${H*.72}" width="${W}" height="${H*.28}" fill="#1d3557"/><path d="M0 ${H*.75}q${W/8} -6 ${W/4} 0t${W/4} 0t${W/4} 0t${W/4} 0" stroke="#a8dadc" stroke-width="2" fill="none"/>`;
  case 'hills':return `<path d="M0 ${H*.78}Q${W*.25} ${H*.62} ${W*.5} ${H*.76}T${W} ${H*.7}V${H}H0z" fill="#588157"/><path d="M0 ${H*.86}Q${W*.4} ${H*.74} ${W} ${H*.88}V${H}H0z" fill="#3a5a40"/>`;
  case 'dunes':return `<path d="M0 ${H*.8}Q${W*.3} ${H*.66} ${W*.6} ${H*.8}T${W} ${H*.76}V${H}H0z" fill="#e9c46a"/><path d="M0 ${H*.9}Q${W*.5} ${H*.78} ${W} ${H*.92}V${H}H0z" fill="#d4a373"/>`;
  case 'city':{let h='';let x=0;while(x<W){const w=12+R()*18,hh=H*(.12+R()*.2);h+=`<rect x="${x}" y="${H-hh}" width="${w}" height="${hh}" fill="#22223b"/>`;for(let j=0;j<3;j++)h+=`<rect x="${x+3+R()*(w-8)}" y="${H-hh+5+R()*(hh-10)}" width="3" height="4" fill="#ffd166"/>`;x+=w+2;}return h;}
  case 'clouds':return `<g fill="#fff" opacity=".85"><ellipse cx="${W*.2}" cy="${H*.9}" rx="${W*.3}" ry="${H*.09}"/><ellipse cx="${W*.75}" cy="${H*.92}" rx="${W*.35}" ry="${H*.1}"/><ellipse cx="${W*.5}" cy="${H*.98}" rx="${W*.5}" ry="${H*.08}"/></g>`;
  default:return '';}
}
function cardSVG(id){
  const R=rnd(id*7919+13);R();
  const W=120,H=180,sk=SKIES[id%SKIES.length],sub=id%18,gr=GROUNDS[Math.floor(id/3)%GROUNDS.length];
  R.sky=sk[0];R.sky2=SKIES[(id+3)%SKIES.length][1];
  const s=.7+R()*.35,cx=W*(.4+R()*.2),cy=H*(.5+R()*.12);
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="rv${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sk[0]}"/><stop offset="1" stop-color="${sk[1]}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#rv${id})"/>${smalls(R,W,H)}${ground(gr,R,W,H)}${subject(sub,R,cx,cy,s)}</svg>`;
}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const root=document.getElementById('d-app');
root.innerHTML=`<div class="d-wrap"><div class="d-main" id="d-main"></div><div class="d-side" id="d-side"></div></div>`;
const $=id=>document.getElementById(id);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let G=null;
function setup(){
  const names=G?G.names:['Alice','Bruno','Chloé','David'];
  $('d-main').innerHTML=`<div class="d-setup"><h3>Qui joue ? (3 à 6 joueurs)</h3>
    <div id="d-names">${names.map((n,i)=>`<input class="d-in" value="${esc(n)}" aria-label="Joueur ${i+1}" maxlength="14">`).join('')}</div>
    <div class="ctl"><button class="btn alt" id="d-add">Ajouter un joueur</button><button class="btn alt" id="d-rem">Retirer un joueur</button><select id="d-goal" aria-label="Score à atteindre"><option value="30">Partie en 30 points</option><option value="20">Partie courte, 20 points</option></select><button class="btn" id="d-start">Commencer</button></div>
    <div class="d-fan">${[3,14,27,40,52].map(i=>`<div class="d-card">${cardSVG(i)}</div>`).join('')}</div></div>`;
  $('d-side').innerHTML='<p>Un seul appareil suffit : on se le passe à chaque étape, et l’écran se cache entre deux joueurs pour que personne ne voie les cartes des autres.</p>';
}
function start(){
  const names=[...document.querySelectorAll('#d-names .d-in')].map(i=>i.value.trim()).filter(Boolean).slice(0,6);
  if(names.length<3){alertMsg('Il faut au moins 3 joueurs.');return;}
  const deck=shuffle([...Array(NCARDS).keys()]);
  G={names,goal:+$('d-goal').value,deck,hands:names.map(()=>deck.splice(0,6)),score:names.map(()=>0),teller:0,phase:'hide',next:'story',played:[],votes:{},clue:'',who:0,discard:[]};
  step();
}
function alertMsg(t){const p=document.createElement('p');p.className='d-warn';p.textContent=t;$('d-main').prepend(p);setTimeout(()=>p.remove(),2500);}
const others=()=>G.names.map((_,i)=>i).filter(i=>i!==G.teller);
function hideScreen(who,then){
  $('d-main').innerHTML=`<div class="d-hide"><h3>Passez l’appareil à ${esc(G.names[who])}</h3><p>Les autres joueurs ne regardent pas l’écran.</p><button class="btn" id="d-ready">Je suis ${esc(G.names[who])}, je regarde</button></div>`;
  $('d-ready').onclick=then;scoreSide();
}
function handView(p,title,onPick,extra=''){
  $('d-main').innerHTML=`<h3>${title}</h3>${extra}<div class="d-hand">${G.hands[p].map(c=>`<button class="d-card pick" data-c="${c}" aria-label="Carte ${c+1}">${cardSVG(c)}</button>`).join('')}</div>`;
  $('d-main').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>onPick(+b.dataset.c));
}
function step(){
  scoreSide();
  const t=G.teller;
  if(G.next==='story'){hideScreen(t,()=>{handView(t,`${esc(G.names[t])}, vous êtes le conteur. Choisissez une carte, puis donnez un indice à voix haute : un mot, une phrase, un son, un titre de chanson…`,c=>{
      const clue=$('d-clue').value.trim();
      G.played=[{p:t,c}];G.hands[t]=G.hands[t].filter(x=>x!==c);G.clue=clue;G.next='pick';G.who=0;step();},
      `<label class="d-lab">Indice (facultatif, sinon dites-le à voix haute) <input id="d-clue" class="d-in" maxlength="60" placeholder="Par exemple : la nuit porte conseil"></label>`);});return;}
  if(G.next==='pick'){const os=others();if(G.who>=os.length){G.next='vote';G.who=0;G.table=shuffle(G.played.slice());step();return;}
    const p=os[G.who];hideScreen(p,()=>handView(p,`${esc(G.names[p])} : choisissez la carte qui colle le mieux à l’indice${G.clue?` « ${esc(G.clue)} »`:''}.`,c=>{G.played.push({p,c});G.hands[p]=G.hands[p].filter(x=>x!==c);G.who++;step();}));return;}
  if(G.next==='vote'){const os=others();if(G.who>=os.length){reveal();return;}
    const p=os[G.who];hideScreen(p,()=>{
      $('d-main').innerHTML=`<h3>${esc(G.names[p])} : quelle carte est celle du conteur ?${G.clue?` Indice : « ${esc(G.clue)} »`:''}</h3><div class="d-hand">${G.table.map((x,i)=>`<button class="d-card pick${x.p===p?' mine':''}" data-i="${i}" ${x.p===p?'disabled':''}><span class="d-num">${i+1}</span>${cardSVG(x.c)}</button>`).join('')}</div><p class="d-lab">Vous ne pouvez pas voter pour votre propre carte (grisée).</p>`;
      $('d-main').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{G.votes[p]=+b.dataset.i;G.who++;step();});});return;}
}
function reveal(){
  const t=G.teller,tIdx=G.table.findIndex(x=>x.p===t),os=others();
  const found=os.filter(p=>G.votes[p]===tIdx),gain=G.names.map(()=>0);
  if(found.length===0||found.length===os.length){os.forEach(p=>gain[p]+=2);}
  else{gain[t]+=3;found.forEach(p=>gain[p]+=3);}
  os.forEach(p=>{const v=G.votes[p];const owner=G.table[v].p;if(owner!==t)gain[owner]+=1;});
  gain.forEach((g,i)=>G.score[i]+=g);
  const why=found.length===0?'Personne n’a trouvé : le conteur ne marque rien, les autres gagnent 2 points.':found.length===os.length?'Tout le monde a trouvé : l’indice était trop facile. Le conteur ne marque rien, les autres gagnent 2 points.':`${found.map(p=>esc(G.names[p])).join(', ')} ${found.length>1?'ont':'a'} trouvé : 3 points pour eux et pour le conteur.`;
  $('d-main').innerHTML=`<h3>Résultat${G.clue?` pour « ${esc(G.clue)} »`:''}</h3><p>${why}</p><div class="d-hand">${G.table.map((x,i)=>{const voters=os.filter(p=>G.votes[p]===i).map(p=>esc(G.names[p]));return `<div class="d-card res${x.p===t?' teller':''}"><span class="d-num">${i+1}</span>${cardSVG(x.c)}<div class="d-cap"><b>${esc(G.names[x.p])}${x.p===t?' (conteur)':''}</b><span>${voters.length?'Votes : '+voters.join(', '):'Aucun vote'}</span></div></div>`;}).join('')}</div>
    <p>${G.names.map((n,i)=>gain[i]?`${esc(n)} +${gain[i]}`:'').filter(Boolean).join(' · ')||'Aucun point cette fois.'}</p>`;
  const win=G.score.findIndex(s=>s>=G.goal);
  const b=document.createElement('div');b.className='ctl';
  if(win>=0||!G.deck.length&&G.hands.some(h=>!h.length)){const best=Math.max(...G.score);if(!G.compte&&window.Profil){G.compte=true;Profil.fin('dixit',null);}b.innerHTML=`<p class="d-big">${G.names.filter((_,i)=>G.score[i]===best).map(esc).join(' et ')} ${G.score.filter(s=>s===best).length>1?'gagnent':'gagne'} la partie !</p><button class="btn" id="d-again">Nouvelle partie</button>`;$('d-main').append(b);$('d-again').onclick=setup;}
  else{b.innerHTML='<button class="btn" id="d-next">Manche suivante</button>';$('d-main').append(b);$('d-next').onclick=()=>{
    G.discard.push(...G.table.map(x=>x.c));
    G.hands.forEach(h=>{if(!G.deck.length){G.deck=shuffle(G.discard);G.discard=[];}if(G.deck.length)h.push(G.deck.pop());});
    G.teller=(G.teller+1)%G.names.length;G.played=[];G.votes={};G.clue='';G.next='story';G.who=0;step();};}
  scoreSide();
}
function scoreSide(){
  if(!G){return;}
  $('d-side').innerHTML=`<div class="b-info"><b>Scores (objectif ${G.goal})</b><table><tbody>${G.names.map((n,i)=>`<tr><td>${esc(n)}${i===G.teller?' · conteur':''}</td><td class="n">${G.score[i]}</td></tr>`).join('')}</tbody></table></div><button class="btn alt" id="d-quit">Abandonner et revenir aux joueurs</button>`;
  $('d-quit').onclick=setup;
}
$('d-main').addEventListener('click',e=>{
  const id=e.target.id;
  if(id==='d-add'){const box=$('d-names');if(box.children.length<6){const i=document.createElement('input');i.className='d-in';i.maxLength=14;i.value='Joueur '+(box.children.length+1);i.setAttribute('aria-label','Joueur '+(box.children.length+1));box.append(i);}}
  if(id==='d-rem'){const box=$('d-names');if(box.children.length>3)box.lastElementChild.remove();}
  if(id==='d-start')start();
});
setup();
}
