{
/* Vrai ou Bobard : jeu original de culture générale et de bluff. Questions rédigées pour ce site. */
const Q=[
['De combien de cœurs une pieuvre dispose-t-elle ?','3','1','8'],
['De quelle couleur est le sang d’une pieuvre ?','Bleu','Vert','Transparent'],
['Combien d’os compte le squelette d’un adulte ?','206','186','312'],
['Quelle est la planète la plus chaude du Système solaire ?','Vénus','Mercure','Mars'],
['Quel pays compte le plus de fuseaux horaires, territoires d’outre-mer compris ?','La France','La Russie','Les États-Unis'],
['Combien de temps met la lumière du Soleil pour atteindre la Terre ?','Environ 8 minutes','Environ 8 secondes','Environ 3 heures'],
['Quel est l’animal national de l’Écosse ?','La licorne','Le cerf','L’aigle royal'],
['Pour un botaniste, la banane est…','Une baie','Une drupe','Un agrume'],
['Quel est le plus long fleuve entièrement français ?','La Loire','La Seine','La Garonne'],
['Quel est le seul mammifère capable d’un vrai vol battu ?','La chauve-souris','L’écureuil volant','Le galéopithèque'],
['Quelle est la capitale de l’Australie ?','Canberra','Sydney','Melbourne'],
['Quel métal est liquide à température ambiante ?','Le mercure','Le gallium','L’étain'],
['En quelle année des humains ont-ils marché sur la Lune pour la première fois ?','1969','1967','1972'],
['Quel est le plus grand désert du monde ?','L’Antarctique','Le Sahara','Le désert de Gobi'],
['Combien d’étoiles figurent sur le drapeau de l’Union européenne ?','12','15','27'],
['Pourquoi les flamants roses sont-ils roses ?','À cause de leur alimentation','À cause du soleil sur leurs plumes','À cause d’une protéine de leur sang'],
['À quoi correspond un nœud, l’unité de vitesse des marins ?','Un mille marin par heure','Un kilomètre par heure','Une encablure par minute'],
['Quelle est l’altitude approximative du mont Blanc ?','Environ 4 800 m','Environ 3 900 m','Environ 5 600 m'],
['À quel âge Louis Braille a-t-il mis au point l’essentiel de son alphabet ?','Vers 15 ans','Vers 35 ans','Vers 60 ans'],
['Quel est l’os le plus long du corps humain ?','Le fémur','Le tibia','L’humérus'],
['Combien d’heures par jour un koala peut-il dormir ?','Jusqu’à 20 heures','Environ 8 heures','Environ 12 heures'],
['Quel est le plus petit État du monde ?','Le Vatican','Monaco','Saint-Marin'],
['Quelle langue compte le plus de locuteurs natifs au monde ?','Le chinois mandarin','L’anglais','L’espagnol'],
['Pourquoi une pomme flotte-t-elle sur l’eau ?','Elle contient environ un quart d’air','Sa peau est recouverte de cire','Elle contient beaucoup d’huile'],
['Combien de cases compte un échiquier ?','64','81','100'],
['Dans quelle ville La Marseillaise a-t-elle été composée ?','Strasbourg','Marseille','Paris'],
['De quel pays le croissant tire-t-il son origine ?','L’Autriche','L’Italie','La Belgique'],
['Combien de temps la Station spatiale internationale met-elle pour faire le tour de la Terre ?','Environ 90 minutes','Environ 24 heures','Environ 12 minutes'],
['Quel animal a des empreintes digitales très proches des nôtres ?','Le koala','Le chien','Le dauphin'],
['Combien de litres de sang le corps d’un adulte contient-il environ ?','5 litres','2 litres','10 litres'],
['Quel sommet est le plus éloigné du centre de la Terre ?','Le Chimborazo','L’Everest','Le K2'],
['Qui a inventé le célèbre cube à facettes colorées en 1974 ?','Un professeur d’architecture hongrois','Un ingénieur japonais','Un mathématicien américain'],
['De quelle couleur étaient surtout les premières carottes cultivées ?','Violettes ou jaunes','Blanches','Rouges'],
['Quelle ville a accueilli les premiers Jeux olympiques modernes en 1896 ?','Athènes','Paris','Londres'],
['Combien de branches a un flocon de neige ?','6','5','8'],
['Quelle est la langue officielle du Brésil ?','Le portugais','L’espagnol','Le brésilien'],
['Combien de cordes a un violon ?','4','5','6'],
['Combien de joueurs une équipe de football aligne-t-elle sur le terrain ?','11','12','9'],
];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root=document.getElementById('v-app');
root.innerHTML=`<div class="d-wrap"><div class="d-main" id="vb-main"></div><div class="d-side" id="vb-side"></div></div>`;
const $=id=>document.getElementById(id);
let G=null;
function menu(){
  G=null;
  $('vb-main').innerHTML=`<div class="vb-card"><h3>Vrai ou Bobard</h3><p>Une question, trois réponses : une seule est vraie, les deux autres sont des bobards. Misez vos jetons sur la ou les réponses qui vous semblent vraies. Les jetons posés sur la bonne réponse sont gagnés, les autres sont perdus.</p>
  <div class="ctl"><button class="btn" id="vb-solo">Jouer seul : 10 questions</button><button class="btn alt" id="vb-teams">À deux équipes : écrire ses bobards</button></div></div>`;
  $('vb-side').innerHTML='<p>En mode équipes, chaque équipe à son tour lit la vraie réponse en secret, invente deux réponses fausses mais crédibles, puis passe l’appareil à l’autre équipe qui mise.</p>';
}
function newSolo(){G={mode:'solo',qs:shuffle(Q.slice()).slice(0,10),i:0,score:0,max:0};ask();}
function newTeams(){G={mode:'teams',qs:shuffle(Q.slice()),i:0,team:0,score:[0,0],round:0,rounds:6};teamWrite();}
function ask(fakes){
  const q=G.qs[G.i];
  const ans=shuffle([{t:q[1],ok:true},{t:(fakes||q.slice(2))[0],ok:false},{t:(fakes||q.slice(2))[1],ok:false}]);
  G.ans=ans;G.bets=[0,0,0];G.chips=3;
  const who=G.mode==='teams'?`Équipe ${G.team===0?'A':'B'} : `:'';
  $('vb-main').innerHTML=`<div class="vb-card"><p class="vb-n">${G.mode==='solo'?`Question ${G.i+1} sur ${G.qs.length}`:`Manche ${G.round+1} sur ${G.rounds*2}`}</p><h3>${who}${esc(q[0])}</h3>
    <div class="vb-ans">${ans.map((a,i)=>`<div class="vb-a"><span>${esc(a.t)}</span><div class="vb-bet"><button class="btn alt" data-m="${i}" aria-label="Retirer un jeton">−</button><b id="vb-b${i}">0</b><button class="btn alt" data-p="${i}" aria-label="Ajouter un jeton">+</button></div></div>`).join('')}</div>
    <p id="vb-left">Jetons à miser : 3</p><button class="btn" id="vb-ok">Valider la mise</button></div>`;
  side();
}
function teamWrite(){
  const q=G.qs[G.i],t=G.team===0?'A':'B';
  $('vb-main').innerHTML=`<div class="d-hide"><h3>Équipe ${t} : prenez l’appareil</h3><p>L’autre équipe ne regarde pas l’écran.</p><button class="btn" id="vb-show">Nous sommes l’équipe ${t}</button></div>`;
  $('vb-show').onclick=()=>{
    $('vb-main').innerHTML=`<div class="vb-card"><p class="vb-n">Équipe ${t}, en secret</p><h3>${esc(q[0])}</h3><p>La vraie réponse est : <b>${esc(q[1])}</b></p>
      <label class="d-lab">Premier bobard <input class="d-in" id="vb-f1" maxlength="60" placeholder="Une fausse réponse crédible"></label>
      <label class="d-lab">Second bobard <input class="d-in" id="vb-f2" maxlength="60" placeholder="Une autre fausse réponse"></label>
      <div class="ctl"><button class="btn" id="vb-go">Passer l’appareil à l’autre équipe</button><button class="btn alt" id="vb-skip">Autre question</button></div></div>`;
    $('vb-skip').onclick=()=>{G.i++;teamWrite();};
    $('vb-go').onclick=()=>{const f1=$('vb-f1').value.trim()||q[2],f2=$('vb-f2').value.trim()||q[3];G.team=1-G.team;
      $('vb-main').innerHTML=`<div class="d-hide"><h3>Équipe ${G.team===0?'A':'B'} : à vous de miser</h3><button class="btn" id="vb-ready">Voir la question</button></div>`;
      $('vb-ready').onclick=()=>ask([f1,f2]);};
  };
  side();
}
function settle(){
  const won=G.ans.reduce((a,x,i)=>a+(x.ok?G.bets[i]:0),0),lost=3-won;
  let msg;
  if(G.mode==='solo'){G.score+=won;G.max+=3;msg=won===3?'Bravo, tout misé sur la vérité !':won?`Vous gardez ${won} jeton${won>1?'s':''}.`:'Pigé par un bobard !';}
  else{const bettor=G.team,writer=1-G.team;G.score[bettor]+=won;G.score[writer]+=lost;msg=`L’équipe ${bettor===0?'A':'B'} garde ${won} jeton${won>1?'s':''}, l’équipe ${writer===0?'A':'B'} en gagne ${lost} grâce à ses bobards.`;}
  $('vb-main').innerHTML=`<div class="vb-card"><h3>${esc(G.qs[G.i][0])}</h3><div class="vb-ans">${G.ans.map((a,i)=>`<div class="vb-a ${a.ok?'ok':'ko'}"><span>${a.ok?'Vrai : ':'Bobard : '}${esc(a.t)}</span><b>${G.bets[i]} jeton${G.bets[i]>1?'s':''}</b></div>`).join('')}</div><p>${msg}</p><button class="btn" id="vb-next">Continuer</button></div>`;
  $('vb-next').onclick=()=>{G.i++;
    if(G.mode==='solo'){if(G.i>=G.qs.length)end();else ask();}
    else{G.round++;if(G.round>=G.rounds*2)end();else teamWrite();}};
  side();
}
function end(){
  if(window.Profil)Profil.fin('pigeon',null,G.mode==='solo'?{score:G.score,u:'jetons'}:{});
  const txt=G.mode==='solo'?`Vous avez gardé ${G.score} jetons sur ${G.max}.`:G.score[0]===G.score[1]?`Égalité, ${G.score[0]} partout !`:`L’équipe ${G.score[0]>G.score[1]?'A':'B'} gagne, ${Math.max(...G.score)} à ${Math.min(...G.score)}.`;
  $('vb-main').innerHTML=`<div class="vb-card"><h3>Fin de partie</h3><p class="d-big">${txt}</p><div class="ctl"><button class="btn" id="vb-menu">Rejouer</button></div></div>`;
  $('vb-menu').onclick=menu;
}
function side(){
  if(!G)return;
  $('vb-side').innerHTML=G.mode==='solo'?`<div class="b-score"><div><span>Jetons gardés</span><b>${G.score}</b></div><div><span>Misés</span><b>${G.max}</b></div></div>`:`<div class="b-score"><div><span>Équipe A</span><b>${G.score[0]}</b></div><div><span>Équipe B</span><b>${G.score[1]}</b></div></div>`;
  $('vb-side').innerHTML+='<button class="btn alt" id="vb-quit" style="margin-top:10px">Revenir au menu</button>';
  $('vb-quit').onclick=menu;
}
$('vb-main').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='vb-solo')return newSolo();
  if(b.id==='vb-teams')return newTeams();
  if(b.dataset.p!==undefined&&G.chips>0){G.bets[+b.dataset.p]++;G.chips--;}
  if(b.dataset.m!==undefined&&G.bets[+b.dataset.m]>0){G.bets[+b.dataset.m]--;G.chips++;}
  if(b.dataset.p!==undefined||b.dataset.m!==undefined){[0,1,2].forEach(i=>$('vb-b'+i).textContent=G.bets[i]);$('vb-left').textContent='Jetons à miser : '+G.chips;}
  if(b.id==='vb-ok'){if(G.chips>0){$('vb-left').textContent='Misez vos 3 jetons avant de valider.';return;}settle();}
});
menu();
}
