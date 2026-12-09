/* La Ludothèque : parties à plusieurs appareils.
   Les coups passent par un petit relais (api/salle.php sur le site publié, ou serveur-local.py
   sur un ordinateur du réseau local). Chaque appareil rejoue les coups dans l'ordre : le jeu
   n'a qu'à savoir appliquer un coup, qu'il vienne de l'appareil ou de l'adversaire. */
window.Reseau=(()=>{
const API='api/salle.php';
let dispo=null;
async function req(action,corps,q){
  let r,j;
  try{
    r=await fetch(API+'?action='+action+(q||''),corps?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(corps)}:{cache:'no-store'});
    j=await r.json();
  }catch(e){const x=new Error('Connexion au serveur de parties impossible.');x.reseau=true;throw x;}
  if(!r.ok||j.erreur){const x=new Error(j.erreur||('Erreur '+r.status));x.statut=r.status;throw x;}
  return j;
}
/* null si aucun relais n'est joignable (fichier ouvert en local, aperçu…) ; sinon 'lws' ou 'local' */
function verifier(){
  if(!dispo)dispo=location.protocol==='file:'?Promise.resolve(null):req('ping').then(j=>j.serveur||'lws').catch(()=>null);
  return dispo;
}
const store={
  get(k){try{return JSON.parse(localStorage.getItem('ludo-'+k));}catch(e){return null;}},
  set(k,v){try{localStorage.setItem('ludo-'+k,JSON.stringify(v));}catch(e){}}
};
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const pause=ms=>new Promise(ok=>setTimeout(ok,ms));

class Salle{
  constructor(info,h){
    Object.assign(this,info);
    this.h=h;this.vu=0;this.miens=new Set();this.actif=true;this.joueurs=[];this.arrives=0;this.pret=false;
    this.file=Promise.resolve();this.ok=true;
    this.boucle();
  }
  async boucle(){
    while(this.actif){
      try{
        const r=await req('suivre',null,'&code='+this.code+'&depuis='+this.vu);
        if(!this.actif)return;
        this.joueurs=r.joueurs;
        for(const c of r.coups){if(c.n<=this.vu)continue;this.vu=c.n;this.traiter(c);}
        this.etat(true);
      }catch(e){
        if(!this.actif)return;
        if(e.statut===404){this.etat(false,'Cette partie n’existe plus.');this.actif=false;return;}
        this.etat(false,'Connexion perdue, nouvel essai…');
      }
      await pause(document.hidden?4000:900);
    }
  }
  etat(ok,msg){const ch=this.ok!==ok||msg;this.ok=ok;this.msg=ok?'':msg;if(ch||ok)this.h.maj&&this.h.maj(this);}
  traiter(c){
    const d=c.data||{};
    if(d.sys==='arrivee'){
      this.arrives++;
      if(!this.pret&&this.arrives>=this.places){this.pret=true;this.h.debut&&this.h.debut(this);}
      return;
    }
    if(d._id&&this.miens.has(d._id))return; // coup déjà appliqué sur cet appareil
    try{this.h.coup&&this.h.coup(d,c.place,this);}catch(e){console.error(e);}
  }
  /* à appeler après avoir appliqué le coup localement */
  envoyer(data){
    const d={...data,_id:uid()};this.miens.add(d._id);
    this.file=this.file.then(async()=>{
      for(let t=0;this.actif;t++){
        try{await req('jouer',{code:this.code,cle:this.cle,data:d});this.etat(true);return;}
        catch(e){if(!e.reseau){this.etat(false,e.message);return;}this.etat(false,'Envoi du coup… nouvel essai');await pause(Math.min(8000,800*(t+1)));}
      }
    });
  }
  nom(p){const j=this.joueurs[p];return j?j.nom:'Joueur '+(p+1);}
  fermer(){this.actif=false;}
}

const codeDuLien=vue=>{const m=location.hash.match(/^#([a-z]+)\/([A-Za-z]{4})$/);return m&&m[1]===vue?m[2].toUpperCase():null;};
const lien=(vue,code)=>location.href.split('#')[0]+'#'+vue+'/'+code;
const majLien=(vue,code)=>{try{history.replaceState(null,'','#'+vue+(code?'/'+code:''));}catch(e){}};

/* Panneau « jouer à distance » : créer ou rejoindre une partie.
   o = {vue, places, opts():options de la partie, debut(salle), coup(data,place,salle), fin()} */
function panneau(el,o){
  let salle=null,erreur='';
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  el.classList.add('n-pan');
  async function dessiner(){
    if(salle){
      const s=salle,attente=!s.pret;
      const ls=Array.from({length:s.places},(_,i)=>`<li class="${s.joueurs[i]?'':'vide'}${i===s.place?' moi':''}">${s.joueurs[i]?esc(s.nom(i))+(i===s.place?' (vous)':''):'en attente…'}</li>`).join('');
      el.innerHTML=`<div class="n-tete"><span>Partie</span><b class="n-code">${s.code}</b>${s.ok?'':`<em class="n-err">${esc(s.msg)}</em>`}</div>
        ${attente?`<p class="n-txt">Donnez ce code, ou envoyez le lien, à ${s.places>2?'vos adversaires':'votre adversaire'} :</p>
        <div class="n-lien"><input readonly value="${esc(lien(o.vue,s.code))}" aria-label="Lien de la partie"><button class="btn alt" data-a="copier">${navigator.share?'Partager':'Copier'}</button></div>`:''}
        <ol class="n-joueurs">${ls}</ol>
        <button class="btn alt" data-a="quitter">Quitter la partie</button>`;
      return;
    }
    el.innerHTML='<p class="n-txt">Recherche du serveur de parties…</p>';
    const srv=await verifier();
    if(salle)return;
    if(!srv){el.innerHTML='<p class="n-txt">Le jeu à distance fonctionne sur le site publié, ou sur un réseau local avec le petit serveur <code>serveur-local.py</code> lancé sur un ordinateur. Ici, aucun serveur de parties n’est joignable.</p>';return;}
    el.innerHTML=`<p class="n-txt">${srv==='local'?'Réseau local : les appareils du même Wi-Fi peuvent rejoindre la partie.':'Chaque joueur joue depuis son propre appareil, où qu’il soit.'}</p>
      <label class="n-champ">Votre prénom <input id="n-nom-${o.vue}" maxlength="20" value="${esc(store.get('nom')||'')}" placeholder="facultatif"></label>
      <div class="n-choix">
        <button class="btn" data-a="creer">Créer une partie</button>
        <span class="n-ou">ou</span>
        <form class="n-rej"><input name="code" maxlength="4" placeholder="CODE" autocapitalize="characters" autocomplete="off" aria-label="Code de la partie"><button class="btn alt">Rejoindre</button></form>
      </div>${erreur?`<p class="n-err">${esc(erreur)}</p>`:''}`;
  }
  const nom=()=>{const i=el.querySelector('input[id^=n-nom]');const v=i?i.value.trim():store.get('nom')||'';store.set('nom',v);return v;};
  function entrer(info){
    store.set('salle-'+info.code,{cle:info.cle});
    salle=new Salle(info,{maj:dessiner,debut:s=>{dessiner();o.debut(s);},coup:o.coup});
    o.entree&&o.entree(salle);
    majLien(o.vue,info.code);dessiner();
  }
  async function creer(){
    erreur='';
    try{entrer(await req('creer',{jeu:o.vue,places:o.places||2,nom:nom(),opts:o.opts?o.opts():{}}));}
    catch(e){erreur=e.message;dessiner();}
  }
  async function rejoindre(code){
    code=String(code||'').trim().toUpperCase();erreur='';
    if(!/^[A-Z]{4}$/.test(code)){erreur='Le code fait 4 lettres.';dessiner();return;}
    if(salle&&salle.code===code)return;
    quitter(true);
    const m=store.get('salle-'+code);
    try{
      const info=await req('rejoindre',{code,nom:nom(),cle:m&&m.cle});
      if(info.jeu!==o.vue){erreur='Ce code correspond à un autre jeu.';dessiner();return;}
      entrer(info);
    }catch(e){erreur=e.message;majLien(o.vue,null);dessiner();}
  }
  function quitter(silence){
    if(!salle)return;
    salle.fermer();salle=null;majLien(o.vue,null);
    if(!silence){o.fin&&o.fin();dessiner();}
  }
  el.addEventListener('click',e=>{
    const b=e.target.closest('[data-a]');if(!b)return;
    if(b.dataset.a==='creer')creer();
    else if(b.dataset.a==='quitter')quitter();
    else if(b.dataset.a==='copier'){
      const url=lien(o.vue,salle.code);
      if(navigator.share)navigator.share({title:'La Ludothèque',text:'Rejoins ma partie (code '+salle.code+')',url}).catch(()=>{});
      else{(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>{b.textContent='Copié !';},()=>{el.querySelector('.n-lien input').select();});}
    }
  });
  el.addEventListener('submit',e=>{e.preventDefault();rejoindre(e.target.code.value);});
  el.addEventListener('input',e=>{if(e.target.name==='code')e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'');});
  dessiner();
  return {rejoindre,quitter:()=>quitter(),get salle(){return salle;},redessiner:dessiner};
}

/* Branche un sélecteur de mode (option value="net") sur le panneau.
   Ouvre directement la partie quand on arrive par un lien #vue/CODE. */
function brancher(select,el,o){
  let p=null;
  const ouvrir=()=>{el.hidden=false;if(!p)p=panneau(el,o);};
  select.addEventListener('change',()=>{if(select.value==='net')ouvrir();else{el.hidden=true;if(p)p.quitter();}});
  const lienEntrant=()=>{const c=codeDuLien(o.vue);if(!c)return;if(select.value!=='net'){select.value='net';select.dispatchEvent(new Event('change'));}ouvrir();p.rejoindre(c);};
  window.addEventListener('hashchange',lienEntrant);
  lienEntrant();
  return {get salle(){return p&&p.salle;}};
}
return {verifier,panneau,brancher,codeDuLien};
})();
