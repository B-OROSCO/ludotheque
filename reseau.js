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

/* Une salle de jeu.
   - Le relais (api/salle.php ou serveur-local.py) annonce les arrivées et sert à la mise en relation.
   - Dès que possible, les deux appareils ouvrent une liaison directe (WebRTC) et s'échangent les coups
     sans passer par le serveur. Si elle ne s'ouvre pas, ou se coupe, les coups passent par le relais.
   - Chaque appareil garde le journal des coups (localStorage) : recharger la page rejoue la partie,
     et les deux journaux se complètent à chaque nouvelle liaison. */
const STUN=[{urls:'stun:stun.l.google.com:19302'}];
class Salle{
  constructor(info,h,srv){
    Object.assign(this,info);
    this.h=h;this.vu=0;this.actif=true;this.joueurs=[];this.arrives=0;this.pret=false;this.rattrape=false;
    this.file=Promise.resolve();this.ok=true;this.msg='';
    this.journal=store.get('journal-'+this.code)||[];this.ids=new Set(this.journal.map(e=>e._id));
    this.p2p=this.places===2&&typeof RTCPeerConnection==='function';
    this.ice=srv==='local'?[]:STUN; // en réseau local, pas besoin de serveur extérieur
    this.pc=null;this.dc=null;this.attente=new Map();
    this.boucle();
  }
  get direct(){return !!(this.dc&&this.dc.readyState==='open');}
  async boucle(){
    while(this.actif){
      try{
        const r=await req('suivre',null,'&code='+this.code+'&depuis='+this.vu);
        if(!this.actif)return;
        this.joueurs=r.joueurs;
        for(const c of r.coups){if(c.n<=this.vu)continue;this.vu=c.n;this.traiter(c);}
        if(!this.rattrape){this.rattrape=true;if(this.pret)this.saluer();}
        this.etat(true);
      }catch(e){
        if(!this.actif)return;
        if(e.statut===404){this.etat(false,'Cette partie n’existe plus.');this.actif=false;return;}
        this.etat(false,'Connexion perdue, nouvel essai…');
      }
      await pause(document.hidden?4000:this.direct?3000:900);
    }
  }
  etat(ok,msg){this.ok=ok;this.msg=ok?'':msg;this.h.maj&&this.h.maj(this);}
  traiter(c){
    const d=c.data||{};
    if(d.sys==='arrivee'){
      this.arrives++;
      if(!this.pret&&this.arrives>=this.places){
        this.pret=true;this.h.debut&&this.h.debut(this);
        for(const e of this.journal)this.jouerCoup(e); // rechargement : on rejoue la partie
        if(this.rattrape)this.saluer();
      }
      return;
    }
    if(d.sig){if(this.rattrape&&c.place!==this.place)this.signal(d,c.place);return;} // signaux anciens ignorés
    this.recevoir({_id:d._id,place:c.place,data:d});
  }
  jouerCoup(e){try{this.h.coup&&this.h.coup(e.data,e.place,this);}catch(x){console.error(x);}}
  noter(e){this.journal.push(e);this.ids.add(e._id);store.set('journal-'+this.code,this.journal);}
  recevoir(e){
    if(!e||!e._id||this.ids.has(e._id))return; // déjà joué sur cet appareil
    this.noter(e);
    if(this.pret)this.jouerCoup(e);
  }
  poster(data){
    this.file=this.file.then(async()=>{
      for(let t=0;this.actif;t++){
        try{await req('jouer',{code:this.code,cle:this.cle,data});return;}
        catch(e){if(!e.reseau){this.etat(false,e.message);return;}this.etat(false,'Envoi du coup… nouvel essai');await pause(Math.min(8000,800*(t+1)));}
      }
    });
  }
  /* à appeler après avoir appliqué le coup localement */
  envoyer(data){
    const d={...data,_id:uid()},e={_id:d._id,place:this.place,data:d};
    this.noter(e);
    if(this.direct){
      try{
        this.dc.send(JSON.stringify({e}));
        this.attente.set(e._id,setTimeout(()=>{this.attente.delete(e._id);this.poster(d);},4000)); // sans accusé : relais
        return;
      }catch(x){}
    }
    this.poster(d);
  }
  /* ---------- liaison directe ---------- */
  saluer(){
    if(!this.p2p||!this.actif)return;
    this.nonce=uid();
    this.poster({sig:'salut',id:this.nonce});
  }
  signal(d,place){
    if(d.sig==='salut'){
      if(this.place===0)this.offrir(d.id);
      else if(place===0)this.saluer();
    }else if(d.sig==='offre'&&d.pour===this.nonce)this.repondre(d);
    else if(d.sig==='reponse'&&this.pc&&d.pour===this.offreId)
      this.pc.setRemoteDescription({type:'answer',sdp:d.sdp}).catch(()=>{});
  }
  nouveauPc(){
    if(this.pc)try{this.pc.close();}catch(x){}
    const pc=new RTCPeerConnection({iceServers:this.ice});
    pc.onconnectionstatechange=()=>{if(pc===this.pc&&/failed|closed/.test(pc.connectionState)){this.dc=null;this.etat(this.ok,this.msg);}};
    this.pc=pc;return pc;
  }
  async sdpComplet(pc){ // on attend les candidats (au plus 3 s) pour tout envoyer en un message
    if(pc.iceGatheringState!=='complete')await new Promise(ok=>{const t=setTimeout(ok,3000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);ok();}});});
    return pc.localDescription.sdp;
  }
  async offrir(pour){
    try{
      const pc=this.nouveauPc();
      this.canal(pc.createDataChannel('jeu'));
      await pc.setLocalDescription(await pc.createOffer());
      const sdp=await this.sdpComplet(pc);
      if(pc!==this.pc)return;
      this.offreId=uid();
      this.poster({sig:'offre',pour,id:this.offreId,sdp});
    }catch(x){console.warn('Liaison directe impossible',x);}
  }
  async repondre(d){
    try{
      const pc=this.nouveauPc();
      pc.ondatachannel=e=>this.canal(e.channel);
      await pc.setRemoteDescription({type:'offer',sdp:d.sdp});
      await pc.setLocalDescription(await pc.createAnswer());
      const sdp=await this.sdpComplet(pc);
      if(pc!==this.pc)return;
      this.poster({sig:'reponse',pour:d.id,sdp});
    }catch(x){console.warn('Liaison directe impossible',x);}
  }
  canal(dc){
    dc.onopen=()=>{this.dc=dc;dc.send(JSON.stringify({j:this.journal}));this.etat(this.ok,this.msg);};
    dc.onclose=()=>{if(this.dc===dc){this.dc=null;this.etat(this.ok,this.msg);}};
    dc.onmessage=ev=>{
      let m;try{m=JSON.parse(ev.data);}catch(x){return;}
      if(Array.isArray(m.j))for(const e of m.j)this.recevoir(e); // les journaux se complètent
      if(m.e){this.recevoir(m.e);try{dc.send(JSON.stringify({ok:m.e._id}));}catch(x){}}
      if(m.ok&&this.attente.has(m.ok)){clearTimeout(this.attente.get(m.ok));this.attente.delete(m.ok);}
    };
  }
  nom(p){const j=this.joueurs[p];return j?j.nom:'Joueur '+(p+1);}
  fermer(){this.actif=false;if(this.pc)try{this.pc.close();}catch(x){}this.dc=null;}
}

const codeDuLien=vue=>{const m=location.hash.match(/^#([a-z]+)\/([A-Za-z]{4})$/);return m&&m[1]===vue?m[2].toUpperCase():null;};
const lien=(vue,code)=>location.href.split('#')[0]+'#'+vue+'/'+code;
const majLien=(vue,code)=>{try{history.replaceState(null,'','#'+vue+(code?'/'+code:''));}catch(e){}};

/* Panneau « jouer à distance » : créer ou rejoindre une partie.
   o = {vue, places, opts():options de la partie, debut(salle), coup(data,place,salle), fin()} */
function panneau(el,o){
  let salle=null,erreur='',srv=null;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  el.classList.add('n-pan');
  /* QR code du lien (salon.js), à scanner avec l'appareil photo des autres téléphones */
  const codeQR=u=>{try{return window.Salon&&Salon.qr?`<div class="n-qr">${Salon.qr(u)}<span>Ou scannez ce code avec l’appareil photo d’un autre téléphone.</span></div>`:'';}catch(e){return '';}};
  async function dessiner(){
    if(salle){
      const s=salle,attente=!s.pret;
      const ls=Array.from({length:s.places},(_,i)=>`<li class="${s.joueurs[i]?'':'vide'}${i===s.place?' moi':''}">${s.joueurs[i]?esc(s.nom(i))+(i===s.place?' (vous)':''):'en attente…'}</li>`).join('');
      const html=`<div class="n-tete"><span>Partie</span><b class="n-code">${s.code}</b>${s.ok?'':`<em class="n-err">${esc(s.msg)}</em>`}${s.pret?`<em class="n-lia${s.direct?' on':''}">${s.direct?'Liaison directe':'Via le serveur'}</em>`:''}</div>
        ${attente?`<p class="n-txt">Donnez ce code, ou envoyez le lien, à ${s.places>2?'vos adversaires':'votre adversaire'} :</p>
        <div class="n-lien"><input readonly value="${esc(lien(o.vue,s.code))}" aria-label="Lien de la partie"><button class="btn alt" data-a="copier">${navigator.share?'Partager':'Copier'}</button></div>
        ${codeQR(lien(o.vue,s.code))}`:''}
        <ol class="n-joueurs">${ls}</ol>
        <button class="btn alt" data-a="quitter">Quitter la partie</button>`;
      if(html!==el.dataset.h){el.innerHTML=html;el.dataset.h=html;}
      return;
    }
    el.dataset.h='';
    el.innerHTML='<p class="n-txt">Recherche du serveur de parties…</p>';
    srv=await verifier();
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
    salle=new Salle(info,{maj:dessiner,debut:s=>{dessiner();o.debut(s);},coup:o.coup},srv);
    o.entree&&o.entree(salle);
    majLien(o.vue,info.code);dessiner();
  }
  async function creer(){
    erreur='';
    srv=await verifier();
    try{entrer(await req('creer',{jeu:o.vue,places:o.places||2,nom:nom(),opts:o.opts?o.opts():{}}));}
    catch(e){erreur=e.message;dessiner();}
  }
  async function rejoindre(code){
    code=String(code||'').trim().toUpperCase();erreur='';
    if(!/^[A-Z]{4}$/.test(code)){erreur='Le code fait 4 lettres.';dessiner();return;}
    if(salle&&salle.code===code)return;
    quitter(true);
    srv=await verifier();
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
