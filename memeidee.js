{
/* Même idée : jeu coopératif original d'association de mots, à plusieurs sur un même écran. */
const WORDS='abeille,aiguille,ancre,ange,arbre,arc-en-ciel,araignée,avion,baleine,ballon,banane,bateau,bougie,boussole,bouteille,branche,brouillard,cactus,cadeau,café,camion,carte,cascade,casque,cerise,chaise,champignon,chapeau,château,chat,chaussette,cheminée,cheval,chocolat,ciseaux,citron,clé,cloche,clown,cœur,colle,coquillage,corbeau,couronne,couteau,crayon,crocodile,cuisine,désert,diamant,dragon,drapeau,échelle,éclair,école,éléphant,enveloppe,épée,escalier,étoile,fantôme,fenêtre,feu,fleur,forêt,fourmi,fromage,fusée,gâteau,girafe,glace,grenouille,guitare,hibou,hiver,horloge,île,jardin,journal,kangourou,lampe,lapin,lune,loup,lunettes,magicien,maison,marteau,masque,médecin,miel,miroir,montagne,moto,mouton,musée,neige,nuage,océan,oignon,oiseau,orage,oreiller,ours,page,panier,papillon,parapluie,pirate,piano,pizza,plage,plume,poisson,pomme,pont,porte,poule,prison,pyramide,radio,reine,renard,requin,robot,roi,rose,roue,sable,sac,sapin,serpent,singe,soleil,sorcière,soupe,tambour,téléphone,tempête,tigre,tortue,train,trésor,valise,vampire,vélo,vent,violon,volcan,voleur,zèbre'.split(',');
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root=document.getElementById('m-app');
root.innerHTML=`<div class="d-wrap"><div class="d-main" id="mi-main"></div><div class="d-side" id="mi-side"></div></div>`;
const $=id=>document.getElementById(id);
let G=null;
function setup(){
  const names=G?G.names:['Alice','Bruno','Chloé','David'];G=null;
  $('mi-main').innerHTML=`<div class="d-setup"><h3>Qui joue ? (2 à 8 joueurs)</h3><div id="mi-names">${names.map((n,i)=>`<input class="d-in" value="${esc(n)}" maxlength="14" aria-label="Joueur ${i+1}">`).join('')}</div>
    <div class="ctl"><button class="btn alt" id="mi-add">Ajouter un joueur</button><button class="btn alt" id="mi-rem">Retirer un joueur</button><button class="btn" id="mi-start">Commencer</button></div>
    ${ring('lune',['nuit','soleil','fusée','loup','fromage','marée','croissant','étoile','rêve','miel','pleine','astronaute'],-1)}</div>`;
  $('mi-side').innerHTML='<p>Tout le monde joue ensemble. À chaque tour, un capitaine choisit en secret le mot du cercle qui lui semble le plus lié au mot du centre. Les autres essaient de choisir le même, sans se parler. Le but : penser pareil le plus souvent possible.</p>';
}
function ring(center,outer,hl){
  return `<div class="mi-ring">${outer.map((w,i)=>{const a=(i/12)*Math.PI*2-Math.PI/2;return `<div class="mi-w${w===null?' gone':''}${i===hl?' hl':''}" style="left:${50+Math.cos(a)*40}%;top:${50+Math.sin(a)*40}%"><span>${i+1}</span>${w===null?'':esc(w)}</div>`;}).join('')}<div class="mi-c">${esc(center)}</div></div>`;
}
function start(){
  const names=[...document.querySelectorAll('#mi-names .d-in')].map(i=>i.value.trim()).filter(Boolean).slice(0,8);
  if(names.length<2)return;
  const w=shuffle(WORDS.slice());
  G={names,center:w[0],outer:w.slice(1,13),cap:0,picks:{},who:0,stars:0,rounds:0,log:[],maxStars:0};
  turn();
}
const left=()=>G.outer.filter(x=>x!==null).length;
function hide(p,then){
  $('mi-main').innerHTML=`<div class="d-hide"><h3>Passez l’appareil à ${esc(G.names[p])}</h3><p>${p===G.cap?'Vous êtes le capitaine de ce tour.':'Le capitaine a fait son choix en secret.'} Les autres ne regardent pas.</p><button class="btn" id="mi-ready">Je suis ${esc(G.names[p])}</button></div>`;
  $('mi-ready').onclick=then;side();
}
function order(){return [G.cap,...G.names.map((_,i)=>i).filter(i=>i!==G.cap)];}
function turn(){
  const ord=order();
  if(G.who>=ord.length){reveal();return;}
  const p=ord[G.who];
  hide(p,()=>{
    $('mi-main').innerHTML=`<h3>${esc(G.names[p])} : ${p===G.cap?'quel mot du cercle va le mieux avec':'quel mot le capitaine a-t-il choisi pour'} « ${esc(G.center)} » ?</h3>${ring(G.center,G.outer,-1)}<div class="mi-pick">${G.outer.map((w,i)=>w===null?'':`<button class="btn alt" data-i="${i}">${i+1}. ${esc(w)}</button>`).join('')}</div>`;
    $('mi-main').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{G.picks[p]=+b.dataset.i;G.who++;turn();});
  });
}
function reveal(){
  const c=G.picks[G.cap],guess=G.names.map((_,i)=>i).filter(i=>i!==G.cap);
  const hit=guess.filter(p=>G.picks[p]===c);
  const gained=hit.length+(hit.length?1:0);
  G.stars+=gained;G.maxStars+=guess.length+1;G.rounds++;
  const word=G.outer[c];
  $('mi-main').innerHTML=`<h3>Le capitaine ${esc(G.names[G.cap])} avait choisi « ${esc(word)} »</h3>${ring(G.center,G.outer,c)}
    <p>${hit.length?`${hit.map(p=>esc(G.names[p])).join(', ')} ${hit.length>1?'ont':'a'} pensé pareil : +${gained} étoile${gained>1?'s':''} pour l’équipe.`:'Personne n’a pensé pareil cette fois : aucune étoile.'}</p>
    <p class="d-lab">${guess.map(p=>`${esc(G.names[p])} : ${esc(G.outer[G.picks[p]])}`).join(' · ')}</p>`;
  G.log.unshift(`${G.center} → ${word}`);
  G.center=word;G.outer[c]=null;G.cap=(G.cap+1)%G.names.length;G.picks={};G.who=0;
  const b=document.createElement('div');b.className='ctl';
  if(left()<2){const pct=Math.round(G.stars/G.maxStars*100);if(window.Profil)Profil.fin('treize',null,{score:pct,u:'% d’étoiles'});
    const verdict=pct>=80?'Des esprits jumeaux !':pct>=60?'Une très belle équipe.':pct>=40?'Pas mal du tout.':'Vous avez chacun votre logique… et c’est très bien aussi.';
    b.innerHTML=`<p class="d-big">Partie terminée : ${G.stars} étoiles sur ${G.maxStars} possibles (${pct} %). ${verdict}</p><button class="btn" id="mi-again">Rejouer</button>`;$('mi-main').append(b);$('mi-again').onclick=setup;}
  else{b.innerHTML=`<button class="btn" id="mi-next">Tour suivant (${left()} mots restants)</button>`;$('mi-main').append(b);$('mi-next').onclick=turn;}
  side();
}
function side(){
  if(!G)return;
  $('mi-side').innerHTML=`<div class="b-score"><div><span>Étoiles</span><b>${G.stars}</b></div><div><span>Mots restants</span><b>${left()}</b></div></div><div class="b-info" style="margin-top:10px"><b>Chaîne de mots</b><div style="font-size:14px">${G.log.length?G.log.map(esc).join('<br>'):'Pas encore de tour joué.'}</div></div><button class="btn alt" id="mi-quit" style="margin-top:10px">Revenir aux joueurs</button>`;
  $('mi-quit').onclick=setup;
}
$('mi-main').addEventListener('click',e=>{
  const id=e.target.id;
  if(id==='mi-add'){const box=$('mi-names');if(box.children.length<8){const i=document.createElement('input');i.className='d-in';i.maxLength=14;i.value='Joueur '+(box.children.length+1);box.append(i);}}
  if(id==='mi-rem'){const box=$('mi-names');if(box.children.length>2)box.lastElementChild.remove();}
  if(id==='mi-start')start();
});
setup();
}
