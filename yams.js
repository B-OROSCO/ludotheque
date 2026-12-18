{
/* Yams : cinq dés, trois lancers par tour, une feuille de 13 cases.
   Seul, contre un à trois ordinateurs, ou à plusieurs sur le même écran. */
const root=document.getElementById('yz-app');
const CATS=[
  {k:'1',n:'As',h:'Total des 1'},{k:'2',n:'Deux',h:'Total des 2'},{k:'3',n:'Trois',h:'Total des 3'},
  {k:'4',n:'Quatre',h:'Total des 4'},{k:'5',n:'Cinq',h:'Total des 5'},{k:'6',n:'Six',h:'Total des 6'},
  {k:'br',n:'Brelan',h:'Trois dés identiques : leur total'},{k:'ca',n:'Carré',h:'Quatre dés identiques : leur total'},
  {k:'fu',n:'Full',h:'Un brelan et une paire : 25'},{k:'ps',n:'Petite suite',h:'Quatre dés qui se suivent : 30'},
  {k:'gs',n:'Grande suite',h:'Cinq dés qui se suivent : 40'},{k:'yz',n:'Yams',h:'Cinq dés identiques : 50'},
  {k:'ch',n:'Chance',h:'Total des cinq dés'}
];
const UP=CATS.slice(0,6).map(c=>c.k),BONUS_AT=63,BONUS=35;
root.innerHTML=`<div class="yz-wrap">
  <div class="yz-main">
    <div class="q-status" id="yz-status" aria-live="polite"></div>
    <div class="yz-tray"><div class="yz-dice" id="yz-dice"></div></div>
    <div class="ctl yz-act"><button class="btn" id="yz-roll">Lancer les dés</button><span class="yz-left" id="yz-left"></span></div>
    <p class="q-legend">Touchez un dé pour le garder de côté avant de relancer les autres. Après un lancer, touchez une case de votre colonne pour y inscrire les points.</p>
    <div class="ctl" style="margin-top:12px">
      <select id="yz-mode" aria-label="Adversaires"><option value="ia">Contre l'ordinateur</option><option value="duo">À plusieurs sur cet écran</option><option value="solo">Seul, pour le record</option></select>
      <select id="yz-n" aria-label="Nombre de joueurs"><option value="2">2 joueurs</option><option value="3">3 joueurs</option><option value="4">4 joueurs</option></select>
      <button class="btn alt" id="yz-new">Nouvelle partie</button>
    </div>
  </div>
  <div class="yz-sheet"><table id="yz-table"></table></div>
</div>`;
const $=id=>document.getElementById(id);
const PIPS={1:[[50,50]],2:[[28,28],[72,72]],3:[[28,28],[50,50],[72,72]],4:[[28,28],[72,28],[28,72],[72,72]],5:[[28,28],[72,28],[50,50],[28,72],[72,72]],6:[[28,26],[72,26],[28,50],[72,50],[28,74],[72,74]]};
const dieSvg=v=>`<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="4" width="92" height="92" rx="18" class="yz-face"/>${v?PIPS[v].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" class="yz-pip"/>`).join(''):''}</svg>`;

function score(k,d){
  const c=Array(7).fill(0);let sum=0;for(const v of d){c[v]++;sum+=v;}
  const max=Math.max(...c),face=c.indexOf(max),has=v=>c[v]>0;
  switch(k){
    case 'br':for(let v=6;v;v--)if(c[v]>=3)return 3*v;return 0;
    case 'ca':for(let v=6;v;v--)if(c[v]>=4)return 4*v;return 0;
    case 'fu':return (c.includes(3)&&c.includes(2))||max===5?25:0;
    case 'ps':return [[1,2,3,4],[2,3,4,5],[3,4,5,6]].some(s=>s.every(has))?30:0;
    case 'gs':return [[1,2,3,4,5],[2,3,4,5,6]].some(s=>s.every(has))?40:0;
    case 'yz':return max===5?50:0;
    case 'ch':return sum;
    default:return c[+k]*+k;
  }
}
const upper=s=>UP.reduce((a,k)=>a+(s[k]||0),0);
const total=s=>{const u=upper(s);return u+(u>=BONUS_AT?BONUS:0)+CATS.slice(6).reduce((a,c)=>a+(s[c.k]||0),0);};

/* ordinateur : valeur d'une main finale = meilleur choix de case, corrigé par une « norme » par case */
const PAR={1:2.1,2:4.2,3:6.3,4:8.4,5:10.5,6:12.6,br:15,ca:9,fu:16,ps:19,gs:14,yz:9,ch:22};
function choose(sheet,d){
  let best=null,bv=-1e9;const u=upper(sheet);
  for(const c of CATS){
    if(sheet[c.k]!=null)continue;
    const s=score(c.k,d);let v=s-PAR[c.k];
    if(UP.includes(c.k)){
      const need=BONUS_AT-u;
      if(u<BONUS_AT&&u+s>=BONUS_AT)v+=22;
      else if(need>0)v+=(s-3*+c.k)*0.9;
    }
    if(c.k==='ch')v-=4;
    if(s===0)v-=c.k==='yz'?6:c.k==='gs'?3:1;
    if(v>bv){bv=v;best=c.k;}
  }
  return{k:best,v:bv};
}
function bestKeep(sheet,d){
  /* espérance exacte sur un lancer pour chacun des 32 choix de dés gardés */
  let best=0,bv=-1e9;
  for(let m=0;m<32;m++){
    const kept=d.filter((_,i)=>m&1<<i),n=5-kept.length;
    let tot=0,cnt=0;const roll=Array(n).fill(1);
    for(;;){
      tot+=choose(sheet,kept.concat(roll)).v;cnt++;
      let i=0;while(i<n&&roll[i]===6){roll[i]=1;i++;}
      if(i===n)break;roll[i]++;
    }
    const ev=tot/cnt+(m===31?0.01:0);
    if(ev>bv){bv=ev;best=m;}
  }
  return best;
}

let G=null,busy=0;
function newGame(){
  clearTimeout(busy);
  const mode=$('yz-mode').value,n=mode==='solo'?1:+$('yz-n').value;
  $('yz-n').disabled=mode==='solo';
  const players=[];
  for(let i=0;i<n;i++)players.push({
    name:mode==='duo'?'Joueur '+(i+1):i===0?'Vous':n===2?'Ordinateur':'Ordi '+i,
    ai:mode==='ia'&&i>0,sheet:{}
  });
  G={players,cur:0,dice:[0,0,0,0,0],held:[false,false,false,false,false],rolls:0,over:false,last:null,mode};
  render();next();
}
function roll(){
  if(G.over||G.rolls>=3)return;
  const tray=$('yz-dice');
  G.dice=G.dice.map((v,i)=>G.held[i]&&G.rolls?v:1+(Math.random()*6|0));
  G.rolls++;G.last=null;
  render(true);
  tray.classList.remove('roll');void tray.offsetWidth;tray.classList.add('roll');
}
function hold(i){const p=G.players[G.cur];if(G.over||p.ai||!G.rolls||G.rolls>=3)return;G.held[i]=!G.held[i];render();}
function mark(k){
  const p=G.players[G.cur];
  if(G.over||!G.rolls||p.sheet[k]!=null)return;
  p.sheet[k]=score(k,G.dice);G.last={p:G.cur,k};
  G.rolls=0;G.held=[false,false,false,false,false];
  if(G.players.every(q=>CATS.every(c=>q.sheet[c.k]!=null))){G.over=true;end();}
  else G.cur=(G.cur+1)%G.players.length;
  render();next();
  /* tournoi de la soirée : scores de la partie (en solo, le tournoi ne sait pas qui jouait : saisie à la main) */
  if(G.over&&G.mode!=='solo'&&window.Tournoi)Tournoi.signaler('yams',{places:G.players.map(q=>({nom:q.name,score:total(q.sheet),ia:!!q.ai}))});
}
function end(){
  if(window.Profil){
    const tt=G.players.map(q=>total(q.sheet)),hi=Math.max(...tt),moi=G.mode==='ia'?0:-1;
    Profil.fin('yams',moi<0?null:tt[0]<hi?'p':tt.filter(x=>x===hi).length>1?'n':'g',G.mode==='duo'?{}:{score:tt[0]});
  }
  if(G.mode==='solo'){
    const t=total(G.players[0].sheet);
    try{const b=+localStorage.getItem('yz-best')||0;if(t>b)localStorage.setItem('yz-best',t);G.record=t>b;}catch(e){}
  }
}
function next(){
  const p=G.players[G.cur];if(G.over||!p.ai)return;
  const step=()=>{
    if(G.over||!G.players[G.cur].ai||G.players[G.cur]!==p)return;
    if(G.rolls===0){roll();busy=setTimeout(step,850);return;}
    if(G.rolls<3){
      const m=bestKeep(p.sheet,G.dice);
      if(m===31){mark(choose(p.sheet,G.dice).k);return;}
      G.held=G.dice.map((_,i)=>!!(m&1<<i));render();
      busy=setTimeout(()=>{roll();busy=setTimeout(step,850);},550);return;
    }
    mark(choose(p.sheet,G.dice).k);
  };
  busy=setTimeout(step,700);
}

function render(rolled){
  const p=G.players[G.cur],human=!p.ai&&!G.over;
  const tray=$('yz-dice');tray.innerHTML='';
  G.dice.forEach((v,i)=>{
    const b=document.createElement('button');b.type='button';b.className='yz-die'+(G.held[i]&&G.rolls?' held':'')+(rolled&&!(G.held[i])?' fresh':'');
    b.innerHTML=dieSvg(v);b.disabled=!human||!G.rolls||G.rolls>=3;
    b.setAttribute('aria-label',v?`Dé ${i+1} : ${v}${G.held[i]?', gardé':''}`:'Dé pas encore lancé');
    b.setAttribute('aria-pressed',!!G.held[i]);
    b.onclick=()=>hold(i);tray.appendChild(b);
  });
  $('yz-roll').disabled=!human||G.rolls>=3;
  $('yz-roll').textContent=G.rolls===0?'Lancer les dés':'Relancer';
  $('yz-left').textContent=G.over?'':G.rolls===0?'3 lancers ce tour':G.rolls<3?(3-G.rolls)+' lancer'+(3-G.rolls>1?'s':'')+' restant'+(3-G.rolls>1?'s':''):'Choisissez une case';
  /* feuille de marque */
  const t=$('yz-table'),n=G.players.length;
  let h='<thead><tr><th>Case</th>'+G.players.map((q,i)=>`<th class="n${i===G.cur&&!G.over?' on':''}">${q.name}</th>`).join('')+'</tr></thead><tbody>';
  const row=(c)=>{
    h+=`<tr><th scope="row" title="${c.h}">${c.n}<small>${c.h}</small></th>`;
    G.players.forEach((q,i)=>{
      const v=q.sheet[c.k],lastc=G.last&&G.last.p===i&&G.last.k===c.k?' last':'';
      if(v!=null)h+=`<td class="n${v===0?' zero':''}${lastc}">${v}</td>`;
      else if(i===G.cur&&G.rolls&&!q.ai&&!G.over){const s=score(c.k,G.dice);h+=`<td class="n"><button type="button" class="yz-opt${s?'':' z'}" data-k="${c.k}" aria-label="Inscrire ${s} en ${c.n}">${s}</button></td>`;}
      else h+='<td class="n"></td>';
    });
    h+='</tr>';
  };
  CATS.slice(0,6).forEach(row);
  h+='<tr class="sub"><th scope="row">Total haut<small>Prime de '+BONUS+' dès '+BONUS_AT+'</small></th>'+G.players.map(q=>{const u=upper(q.sheet);return `<td class="n">${u}${u>=BONUS_AT?' <b class="yz-bonus">+'+BONUS+'</b>':''}</td>`;}).join('')+'</tr>';
  CATS.slice(6).forEach(row);
  h+='<tr class="tot"><th scope="row">Total</th>'+G.players.map(q=>`<td class="n">${total(q.sheet)}</td>`).join('')+'</tr></tbody>';
  t.innerHTML=h;
  for(const b of t.querySelectorAll('.yz-opt'))b.onclick=()=>mark(b.dataset.k);
  /* message */
  let msg;
  if(G.over){
    const sc=G.players.map(q=>total(q.sheet)),best=Math.max(...sc),w=G.players.filter((q,i)=>sc[i]===best);
    if(n===1){let b=0;try{b=+localStorage.getItem('yz-best')||0;}catch(e){}msg=`Partie finie : ${best} points.${G.record?' Nouveau record !':b?' Record : '+b+'.':''}`;}
    else if(w.length>1)msg=`Égalité à ${best} points entre ${w.map(q=>q.name).join(' et ')}.`;
    else msg=w[0].name==='Vous'?`Vous gagnez avec ${best} points !`:`${w[0].name} gagne avec ${best} points.`;
  }else if(p.ai)msg=`${p.name} joue…`;
  else{
    const who=n===1||p.name==='Vous'?'À vous':`À ${p.name}`;
    const tour=CATS.filter(c=>p.sheet[c.k]!=null).length+1;
    msg=`${who} · tour ${tour} sur 13`;
  }
  $('yz-status').textContent=msg;
}
$('yz-roll').onclick=roll;
$('yz-new').onclick=newGame;
$('yz-mode').onchange=newGame;
$('yz-n').onchange=newGame;
document.addEventListener('keydown',e=>{
  if(!G||location.hash.slice(1).split('/')[0]!=='yams'||e.target.closest('input,select,textarea,button'))return;
  if(e.key===' '||e.key==='Enter'){if(!$('yz-roll').disabled){roll();e.preventDefault();}}
  else if(/^[1-5]$/.test(e.key))hold(+e.key-1);
});
let started=false;
window.addEventListener('view',e=>{if(e.detail==='yams'&&!started){started=true;newGame();}});
if(location.hash.slice(1).split('/')[0]==='yams'&&!started){started=true;newGame();}
}
