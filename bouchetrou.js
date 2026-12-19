{
/* Bouche-Trou : jeu d'ambiance original de phrases à trous, pensé pour les ados (dès 14 ans).
   À chaque manche, un juge lit une carte Question qui contient un ou deux trous « ___ ».
   Les autres choisissent en secret, dans leur main de 7 cartes Réponse, celle qui fera le plus rire.
   Le juge découvre les phrases complétées sans savoir qui les a écrites et choisit sa préférée : +1 point.
   Deux façons de jouer : un seul appareil qu'on se passe (écran caché), ou chacun son téléphone (reseau.js).
   À distance, l'hôte (place 0) envoie une graine : chaque appareil en tire les mêmes paquets et les mêmes mains,
   puis applique les coups {t:'jo'} (réponse), {t:'ch'} (choix du juge) et {t:'suite'} (manche suivante). */
const B=window.BoucheTrouRegles,{QUESTIONS,REPONSES,MAIN,esc,maj,phrase}=B;
const NOMS=['Alice','Bruno','Chloé','David','Emma','Farid','Gaëlle','Hugo','Inès','Jules'];
const root=document.getElementById('bo-app');
root.innerHTML=`<style>
#bo-app [hidden]{display:none!important}
.bo-q{background:#2b1d3a;color:#fff;border-radius:16px;padding:18px 20px 30px;font:800 clamp(19px,2.6vw,26px)/1.35 "Baloo 2",sans-serif;position:relative;box-shadow:0 10px 20px -12px #000a;margin:0 0 12px}
.bo-q::after{content:"Bouche-Trou";position:absolute;right:14px;bottom:8px;font:700 12px Nunito,sans-serif;color:#ffd23f;opacity:.85}
.bo-q .bo-trou{color:#ffd23f;letter-spacing:1px}
.bo-q .bo-mot{color:#ffd23f}
.bo-q.petit{font-size:17px;padding:12px 16px 24px}
.bo-main{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px;margin:12px 0}
.bo-c{position:relative;min-height:118px;text-align:left;border:3px solid #e6dcc8;border-radius:14px;background:#fffaf0;color:#1f1a24;font:800 16px/1.25 Nunito,sans-serif;padding:12px 12px 26px;cursor:pointer;box-shadow:0 6px 12px -8px #0007;transition:transform .12s}
.bo-c::after{content:"Bouche-Trou";position:absolute;left:12px;bottom:7px;font-size:10px;font-weight:700;color:#a3927a}
.bo-c:hover{transform:translateY(-3px)}
.bo-c.on{border-color:#e9a400;background:#fff3c4}
.bo-c .bo-n{position:absolute;top:-10px;right:-8px;width:28px;height:28px;border-radius:50%;background:#e9a400;color:#1f1a24;font:800 16px/28px "Baloo 2",sans-serif;text-align:center}
.bo-props{display:grid;gap:10px;margin:12px 0}
.bo-libre{margin:0 0 12px}.bo-libre label{display:block;font-weight:700;color:var(--mut);margin-bottom:6px}
.bo-libre span{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.bo-libre .d-in{flex:1;width:auto;min-width:200px;margin:0}
.bo-p{display:block;width:100%;text-align:left;border:3px solid var(--line);border-radius:14px;background:var(--bg);color:var(--ink);font:700 18px/1.35 Nunito,sans-serif;padding:12px 14px}
button.bo-p{cursor:pointer}
.bo-p .bo-mot{color:light-dark(#9a5b00,#ffd23f)}
.bo-p.on{border-color:#e9a400;background:light-dark(#fff3c4,#3a3020)}
.bo-p.gagne{border-color:#2a9d4b;background:light-dark(#e2f5e7,#1d3a26)}
.bo-p small{display:block;color:var(--mut);font-size:14px;margin-top:4px}
.bo-sc{display:grid;gap:4px;margin:0;padding:0;list-style:none}
.bo-sc li{display:flex;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:10px;border:1px solid var(--line);font-weight:700}
.bo-sc li.juge{border-color:#e9a400}
.bo-sc li .bo-tag{font-size:12px;font-weight:800;color:#9a5b00;background:#ffe9a8;border-radius:8px;padding:1px 6px;margin-left:6px}
.bo-sc li.fait::before{content:"✓ ";color:#2a9d4b}
.bo-act{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.bo-attente{color:var(--mut);font-weight:700}
</style>
<div class="ctl">
  <select id="bo-mode" aria-label="Façon de jouer"><option value="un">À plusieurs sur cet écran</option><option value="net">À distance, chacun son téléphone</option></select>
  <select id="bo-n" aria-label="Nombre de joueurs">${[3,4,5,6,7,8,9,10].map(n=>`<option value="${n}"${n===5?' selected':''}>${n} joueurs</option>`).join('')}</select>
  <select id="bo-cible" aria-label="Points pour gagner"><option value="5">Gagné à 5 points</option><option value="7" selected>Gagné à 7 points</option><option value="10">Gagné à 10 points</option></select>
  <label class="chk"><input type="checkbox" id="bo-sur" checked> Réponse surprise de la pioche</label>
</div>
<div id="bo-net" hidden></div>
<div class="d-wrap"><div class="d-main" id="bo-zone"></div><div class="d-side" id="bo-side"></div></div>`;
const $=id=>document.getElementById(id);
let G=null,net=null,vu=-1,sel=[],choix=null,replay=false;
const salle=()=>$('bo-mode').value==='net'&&net&&net.salle;
const moi=()=>{const s=salle();return s?s.place:-1;};

/* ---------- moteur (bouchetrou-regles.js, identique sur tous les appareils) ---------- */
function nouvellePartie(o){G=B.nouvelle(o);}
const reste=()=>B.reste(G);
function jouer(p,c){return B.jouer(G,p,c);}
function juger(p){if(!B.juger(G,p))return false;if(G.fini)finPartie(p);return true;}
function suite(){return B.suite(G);}
function finPartie(p){
  if(replay)return;
  const s=salle();
  if(window.Profil)Profil.fin('blancmanger',s?(p===s.place?'g':'p'):null,{});
  if(window.Tournoi&&!s)Tournoi.signaler('blancmanger',{places:G.names.map((nom,i)=>({nom,score:G.score[i]})),gagnant:p});
}

/* ---------- affichage ---------- */
const nom=p=>p===-1?'La pioche':G.names[p];
function cote(){
  const z=$('bo-side');
  if(!G){z.innerHTML=`<div class="b-info"><b>Comment on joue</b><p style="margin:6px 0 0">À chaque manche, un juge lit la carte Question. Les autres bouchent le trou avec la carte Réponse la plus drôle de leur main. Le juge choisit sa phrase préférée sans savoir qui l’a écrite : un point pour son auteur.</p></div>`;return;}
  z.innerHTML=`<ul class="bo-sc">${G.names.map((n,p)=>`<li class="${p===G.juge?'juge':''}${G.phase==='jouer'&&G.jeu[p]?' fait':''}"><span>${esc(n)}${p===G.juge?'<span class="bo-tag">juge</span>':''}</span><b>${G.score[p]}</b></li>`).join('')}</ul>
    <p class="b-info" style="margin:0">Manche ${G.r} · premier à ${G.cible} points${G.sur?' · réponse surprise de la pioche':''}</p>
    ${salle()?'':'<button class="btn alt" id="bo-quit">Revenir aux joueurs</button>'}`;
  const q=$('bo-quit');if(q)q.onclick=()=>{G=null;vu=-1;dessiner();};
}
function dessiner(){
  cote();
  const z=$('bo-zone'),s=salle();
  if($('bo-mode').value==='net'){
    if(!s||!s.pret||!G){z.innerHTML=`<h3>Bouche-Trou à distance</h3><p>Chacun joue sur son téléphone : créez la partie ci-dessus, puis envoyez le lien ou le code aux autres. La partie démarre quand tout le monde est là.</p>`;return;}
    return vueReseau(z,s.place);
  }
  if(!G)return reglages(z);
  vueEcran(z);
}
function reglages(z){
  const n=+$('bo-n').value,old=[...document.querySelectorAll('#bo-noms .d-in')].map(i=>i.value);
  z.innerHTML=`<h3>Qui joue ? (3 à 10 joueurs)</h3><div id="bo-noms">${Array.from({length:n},(_,i)=>`<input class="d-in" maxlength="14" value="${esc(old[i]||NOMS[i])}" aria-label="Joueur ${i+1}">`).join('')}</div>
    <p>On se passe l’appareil : chacun regarde ses cartes en secret quand c’est son tour.</p>
    <div class="bo-act"><button class="btn" id="bo-go">Commencer</button></div>
    <div class="bo-q petit" aria-hidden="true">${phrase(0,[REPONSES.indexOf('un hérisson en colère')])}</div>`;
  $('bo-go').onclick=()=>{
    const names=[...document.querySelectorAll('#bo-noms .d-in')].map((i,k)=>i.value.trim()||NOMS[k]);
    nouvellePartie({g:Math.random().toString(36).slice(2),names,cible:+$('bo-cible').value,sur:$('bo-sur').checked});vu=-1;sel=[];choix=null;dessiner();
  };
}
/* carte question + main pour choisir */
function main(z,p,titre){
  z.innerHTML=`<h3>${titre}</h3><div class="bo-q" id="bo-qc">${phrase(G.q,sel)}</div>
    <p class="d-lab">${G.k>1?`Choisissez ${G.k} cartes, dans l’ordre des trous.`:'Choisissez la carte qui bouche le trou.'}</p>
    <div class="bo-main">${G.hands[p].map(c=>{const i=sel.indexOf(c);return `<button class="bo-c${i>=0?' on':''}" data-c="${c}">${esc(maj(REPONSES[c]))}${i>=0&&G.k>1?`<span class="bo-n">${i+1}</span>`:''}</button>`;}).join('')}</div>
    <form class="bo-libre" id="bo-libre"><label for="bo-txt">Ou écrivez votre propre réponse${G.k>1?` (trou ${Math.min(sel.length+1,G.k)})`:''} :</label><span><input id="bo-txt" class="d-in" maxlength="${B.LIBRE}" autocomplete="off" placeholder="Par exemple : le chat de la voisine"${sel.length>=G.k&&G.k>1?' disabled':''}><button class="btn alt" id="bo-ecrire"${sel.length>=G.k&&G.k>1?' disabled':''}>Utiliser</button></span></form>
    <div class="bo-act"><button class="btn" id="bo-ok"${sel.length===G.k?'':' disabled'}>Valider ma réponse</button>${sel.length?'<button class="btn alt" id="bo-eff">Effacer</button>':''}</div>`;
  z.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{
    const c=+b.dataset.c,i=sel.indexOf(c);
    if(i>=0)sel.splice(i,1);else if(G.k===1)sel=[c];else if(sel.length<G.k)sel.push(c);
    main(z,p,titre);
  });
  const e=$('bo-eff');if(e)e.onclick=()=>{sel=[];main(z,p,titre);};
  $('bo-libre').onsubmit=ev=>{
    ev.preventDefault();const t=B.propre($('bo-txt').value);if(!t)return $('bo-txt').focus();
    if(G.k===1)sel=[t];else if(sel.length<G.k)sel.push(t);
    main(z,p,titre);
  };
  $('bo-ok').onclick=()=>{
    const c=sel.slice();sel=[];
    const s=salle();
    if(jouer(p,c)){if(s)s.envoyer({t:'jo',r:G.r,c});vu=-1;}
    dessiner();
  };
}
function propositions(z,peutChoisir,entete){
  const lignes=G.ordre.map((p,i)=>`<${peutChoisir?'button':'div'} class="bo-p${choix===p?' on':''}" data-p="${p}">${phrase(G.q,p<0?G.pioche:G.jeu[p])}</${peutChoisir?'button':'div'}>`).join('');
  z.innerHTML=`${entete}<div class="bo-props">${lignes}</div>${peutChoisir?`<div class="bo-act"><button class="btn" id="bo-vote"${choix==null?' disabled':''}>Cette phrase gagne</button></div>`:''}`;
  if(!peutChoisir)return;
  z.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{choix=+b.dataset.p;propositions(z,true,entete);});
  $('bo-vote').onclick=()=>{const p=choix;choix=null;const s=salle();if(juger(p)&&s)s.envoyer({t:'ch',r:G.r,p});dessiner();};
}
function bilan(z){
  const g=G.gagnant,fin=G.phase==='fin';
  const lignes=G.ordre.map(p=>`<div class="bo-p${p===g?' gagne':''}">${phrase(G.q,p<0?G.pioche:G.jeu[p])}<small>${p===g?'★ ':''}${esc(nom(p))}</small></div>`).join('');
  const titre=g<0?'La pioche gagne la manche ! Personne ne marque, quelle honte.':`${esc(G.names[g])} marque un point !`;
  z.innerHTML=`<h3>${titre}</h3>${fin?`<p class="d-big">Partie terminée : ${esc(G.names[g])} gagne la partie avec ${G.score[g]} points !</p>`:''}
    <div class="bo-props">${lignes}</div>
    <div class="bo-act">${fin?(!salle()||moi()===0?'<button class="btn" id="bo-encore">Rejouer</button>':'<span class="bo-attente">L’hôte de la partie peut relancer une partie.</span>'):'<button class="btn" id="bo-suite">Manche suivante</button>'}</div>`;
  const b=$('bo-suite');if(b)b.onclick=()=>{const s=salle(),r=G.r;if(suite()&&s)s.envoyer({t:'suite',r});vu=-1;dessiner();};
  const e=$('bo-encore');if(e)e.onclick=()=>{const s=salle();if(s){envoyerDepart(s);return;}nouvellePartie({g:Math.random().toString(36).slice(2),names:G.names,cible:G.cible,sur:G.sur});vu=-1;dessiner();};
}
/* un seul écran : on se passe l'appareil */
function vueEcran(z){
  if(G.phase==='jouer'){
    const p=reste()[0];
    if(vu!==p){
      z.innerHTML=`<p class="d-lab">Manche ${G.r} · juge : ${esc(G.names[G.juge])}</p><div class="bo-q">${phrase(G.q)}</div>
        <div class="d-hide" style="min-height:180px"><h3>Passez l’appareil à ${esc(G.names[p])}</h3><p>Les autres ne regardent pas l’écran.</p><button class="btn" id="bo-moi">C’est moi, ${esc(G.names[p])}</button></div>`;
      $('bo-moi').onclick=()=>{vu=p;sel=[];dessiner();};return;
    }
    return main(z,p,`${esc(G.names[p])}, à vous de boucher le trou`);
  }
  if(G.phase==='juger'){
    if(vu!==G.juge){
      z.innerHTML=`<div class="d-hide"><h3>Tout le monde a joué !</h3><p>Passez l’appareil au juge, ${esc(G.names[G.juge])}. Il lit les phrases à voix haute, puis choisit sa préférée.</p><button class="btn" id="bo-moi">C’est moi, ${esc(G.names[G.juge])}</button></div>`;
      $('bo-moi').onclick=()=>{vu=G.juge;choix=null;dessiner();};return;
    }
    return propositions(z,true,`<h3>${esc(G.names[G.juge])}, lisez les phrases à voix haute et choisissez la meilleure</h3>`);
  }
  bilan(z);
}
/* à distance : chacun son appareil */
function vueReseau(z,me){
  if(G.phase==='jouer'){
    if(me===G.juge)return void(z.innerHTML=`<h3>Vous êtes le juge de cette manche</h3><div class="bo-q">${phrase(G.q)}</div><p class="bo-attente">Lisez la question à voix haute. Les autres choisissent leur réponse : encore ${reste().length} sur ${G.n-1}.</p>`);
    if(G.jeu[me])return void(z.innerHTML=`<h3>Réponse envoyée</h3><div class="bo-q">${phrase(G.q,G.jeu[me])}</div><p class="bo-attente">On attend ${reste().map(p=>esc(G.names[p])).join(', ')}.</p>`);
    return main(z,me,`Juge : ${esc(G.names[G.juge])}. Bouchez le trou !`);
  }
  if(G.phase==='juger'){
    if(me===G.juge)return propositions(z,true,'<h3>Lisez les phrases à voix haute et choisissez la meilleure</h3>');
    return propositions(z,false,`<h3>${esc(G.names[G.juge])} choisit sa phrase préférée…</h3>`);
  }
  bilan(z);
}

/* ---------- à distance ---------- */
function envoyerDepart(s){
  const d={t:'go',g:Math.random().toString(36).slice(2)+Date.now().toString(36)};
  coupReseau(d,0);s.envoyer(d);
}
function coupReseau(d,place){
  const s=salle();if(!s)return;
  if(d.t==='go'){
    if(place!==0||!d.g)return;
    const o=s.opts||{};
    nouvellePartie({g:d.g,names:Array.from({length:s.places},(_,p)=>p===s.place?'Vous':s.nom(p)),cible:+o.cible||7,sur:o.sur!==false});
    vu=-1;sel=[];choix=null;
  }
  else if(!G)return;
  else if(d.t==='jo'){if(d.r===G.r)jouer(place,d.c);}
  else if(d.t==='ch'){if(d.r===G.r&&place===G.juge)juger(d.p);}
  else if(d.t==='suite'){if(d.r===G.r)suite();}
  if(!replay)dessiner();
}
net=Reseau.brancher($('bo-mode'),$('bo-net'),{vue:'blancmanger',
  get places(){return +$('bo-n').value||5;},
  opts:()=>({cible:+$('bo-cible').value,sur:$('bo-sur').checked}),
  entree:()=>{G=null;dessiner();},
  debut:s=>{
    const o=s.opts||{};$('bo-n').value=String(s.places);if(o.cible)$('bo-cible').value=String(o.cible);$('bo-sur').checked=o.sur!==false;
    G=null;replay=true;
    /* le journal est rejoué juste après : on redessine une fois à la fin */
    setTimeout(()=>{replay=false;if(s.place===0&&!G)envoyerDepart(s);dessiner();},0);
    dessiner();
  },
  coup:(d,place)=>coupReseau(d,place),
  fin:()=>{if($('bo-mode').value==='net'){G=null;$('bo-mode').value='un';$('bo-net').hidden=true;dessiner();}}
});
/* noms à jour quand les joueurs arrivent */
setInterval(()=>{const s=salle();if(!s||!G||!s.pret)return;let ch=false;for(let p=0;p<G.n;p++){const n=p===s.place?'Vous':s.nom(p);if(G.names[p]!==n){G.names[p]=n;ch=true;}}if(ch)dessiner();},2000);
$('bo-mode').addEventListener('change',()=>{G=null;vu=-1;dessiner();});
$('bo-n').addEventListener('change',()=>{if($('bo-mode').value!=='net'&&!G)dessiner();});
for(const id of ['bo-cible','bo-sur'])$(id).addEventListener('change',()=>{if(G&&!salle()){G.cible=+$('bo-cible').value;cote();}});
window.__bouchetrou={QUESTIONS,REPONSES,get G(){return G;}};
dessiner();
}
