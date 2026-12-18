/* La Ludothèque : comptes de joueurs et parties en différé.
   - Un compte (nom + mot de passe) garde ses parties sur le serveur (api/comptes.php).
   - Chacun joue son coup quand il veut ; la page « Mes parties » (#parties) montre à qui c'est le tour.
   - Un jeu se branche avec Comptes.differe(select, div, {vue, opts, premier, charger, coup, maj}) :
     option value="diff" dans son sélecteur de mode ; une partie s'ouvre par le lien #vue/d<id>.
   Le serveur ne connaît pas les règles : chaque appareil rejoue les coups reçus, et le jeu indique
   à chaque coup à qui est le tour suivant et si la partie est finie. */
window.Comptes=(()=>{
const API='api/comptes.php';
const JEUX={quarto:{nom:'Les Seize',sous:'Quarto'},echecs:{nom:'Échecs'},abalone:{nom:'Pousse-pousse',sous:'Abalone'},scrabble:{nom:'Croisemots',sous:'Scrabble'}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pause=ms=>new Promise(ok=>setTimeout(ok,ms));
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
const store={
  get(k){try{return JSON.parse(localStorage.getItem('ludo-'+k));}catch(e){return null;}},
  set(k,v){try{v==null?localStorage.removeItem('ludo-'+k):localStorage.setItem('ludo-'+k,JSON.stringify(v));}catch(e){}}
};

/* ---------- session ---------- */
let session=store.get('compte'); // {jeton, moi:{id,nom,admin}}
let aJouer=0;
const ecoute=new Set();
const changer=()=>{for(const f of ecoute)try{f();}catch(e){console.error(e);}};
function ouvrirSession(r){session={jeton:r.jeton,moi:r.moi};store.set('compte',session);changer();verifier();}
function fermerSession(){session=null;aJouer=0;store.set('compte',null);changer();badge();}

async function api(action,corps,q){
  let r,j;
  const h={};
  if(session)h['X-Jeton']=session.jeton;
  if(corps)h['Content-Type']='application/json';
  try{
    r=await fetch(API+'?action='+action+(q||''),corps?{method:'POST',headers:h,body:JSON.stringify(corps)}:{headers:h,cache:'no-store'});
    j=await r.json();
  }catch(e){const x=new Error(location.protocol==='file:'?'Les comptes fonctionnent sur le site publié (ou avec un serveur PHP).':'Connexion au serveur impossible.');x.reseau=true;throw x;}
  if(r.status===401&&session&&action!=='connexion'&&action!=='inscription')fermerSession();
  if(!r.ok||j.erreur){const x=new Error(j.erreur||('Erreur '+r.status));x.statut=r.status;throw x;}
  return j;
}

/* ---------- bouton « Mes parties » dans le bandeau ---------- */
const lienNav=document.createElement('a');
lienNav.className='n-btn cp-nav';lienNav.href='#parties';
lienNav.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4-7 8-7s7 2.5 8 7"/></svg><span class="cp-nav-t">Mes parties</span><b class="cp-badge" hidden></b>';
{
  const w=document.querySelector('nav.top .wrap');
  if(w){const m=w.querySelector('.n-theme')||w.querySelector('.n-min');m?w.insertBefore(lienNav,m):w.append(lienNav);}
}
const titre0=document.title;
function badge(){
  const b=lienNav.querySelector('.cp-badge');
  b.hidden=!aJouer;b.textContent=aJouer;
  lienNav.title=session?(aJouer?aJouer+(aJouer>1?' parties où c’est à vous de jouer':' partie où c’est à vous de jouer'):'Mes parties en différé'):'Se connecter pour jouer en différé';
  document.title=(aJouer?'('+aJouer+') ':'')+titre0;
}
let enVerif=false;
async function verifier(){
  if(!session||enVerif)return;
  enVerif=true;
  try{const r=await api('moi');session.moi=r.moi;store.set('compte',session);aJouer=r.aJouer;badge();}catch(e){}
  enVerif=false;
}
badge();
if(session){verifier();}
setInterval(()=>{if(session&&!document.hidden)verifier();},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)verifier();});

/* ---------- styles ---------- */
const css=document.createElement('style');
css.textContent=`
.cp-nav{position:relative;text-decoration:none}
.cp-badge{position:absolute;top:2px;right:2px;min-width:19px;height:19px;padding:0 5px;border-radius:999px;background:var(--b);color:#fff;font-size:12px;line-height:19px;text-align:center}
.cp-badge[hidden]{display:none}
@media(max-width:1000px){.cp-nav-t{display:none}}
.lcp{background:#3b3355}
.cp{display:grid;gap:22px}
.cp h2{font-size:26px;margin:0 0 10px}
.cp h3{font-size:19px;margin:0 0 8px}
.cp-carte{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px 18px}
.cp-deux{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px}
.cp form{display:grid;gap:10px}
.cp label,.cp-f label{display:grid;gap:4px;font-weight:800;font-size:14px;color:var(--mut)}
.cp label.chk{display:flex;align-items:center;gap:8px;color:var(--ink);font-size:15px}
.cp input:not([type=checkbox]),.cp select,.cp-f input,.cp-f select{font:inherit;font-size:16px;min-height:44px;border-radius:10px;border:2px solid var(--line);background:var(--bg);color:var(--ink);padding:6px 10px;width:100%;box-sizing:border-box}
.cp-err{color:#c8102e;font-weight:700;margin:4px 0 0;font-size:14px}
.cp-ok{color:#11694c;font-weight:700;margin:4px 0 0;font-size:14px}
.cp-mut{color:var(--mut);font-size:14px;margin:0}
.cp-tete{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;justify-content:space-between}
.cp-tete p{margin:0;font-size:18px}
.cp-liste{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.cp-l{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.cp-l .cp-j{flex:1 1 200px;min-width:0;text-decoration:none;color:inherit}
.cp-l .cp-j b{display:block;font-weight:800}
.cp-l .cp-j small{display:block;color:var(--mut);font-size:13px}
.cp-l.moi{border-color:var(--b);box-shadow:inset 4px 0 0 var(--b)}
.cp-act{display:flex;flex-wrap:wrap;gap:6px}
.cp-act .btn{padding:6px 14px;min-height:38px;font-size:14px}
.cp-pastille{display:inline-block;font-size:12px;font-weight:800;padding:1px 9px;border-radius:999px;border:1px solid var(--line);color:var(--mut);margin-left:6px;vertical-align:1px}
.cp-pastille.go{background:var(--b);border-color:var(--b);color:#fff}
.cp-adm{width:100%;border-collapse:collapse;font-size:14px}
.cp-adm th,.cp-adm td{text-align:left;padding:8px 6px;border-bottom:1px solid var(--line);vertical-align:middle}
.cp-adm td:last-child{white-space:nowrap}
.cp-adm .btn{padding:4px 10px;min-height:32px;font-size:13px}
.cp-scroll{overflow-x:auto}
.cp-f{display:grid;gap:8px;margin-top:6px}
.cp-f .ctl{gap:8px}
.cp-quoi{font-weight:800;font-size:16px;margin:0 0 6px}
.cp-pan .cp-liste{margin:6px 0 10px}
#v-quarto .btn:disabled,#v-echecs .btn:disabled{opacity:.4;cursor:default}
@media(max-width:600px){.cp-l{padding:8px 10px}.cp-adm td,.cp-adm th{padding:6px 4px}}
`;
document.head.append(css);

/* ---------- utilitaires d'affichage ---------- */
function depuis(t){
  const s=Math.max(0,Date.now()/1000-t);
  if(s<90)return 'à l’instant';
  if(s<3600)return 'il y a '+Math.round(s/60)+' min';
  if(s<86400)return 'il y a '+Math.round(s/3600)+' h';
  if(s<86400*30)return 'il y a '+Math.round(s/86400)+' j';
  return new Date(t*1000).toLocaleDateString('fr-FR');
}
const nomJeu=j=>(JEUX[j]||{nom:j}).nom;
const lienPartie=p=>'#'+p.jeu+'/d'+p.id;
const urlPartie=p=>location.href.split('#')[0]+lienPartie(p);
function adversaire(p){const a=p.joueurs[1-(p.place??0)];return a?a.nom:null;}
function etatTexte(p){
  if(p.etat==='attente')return 'en attente d’un adversaire';
  if(p.etat==='finie')return p.resultat?p.resultat.texte:'terminée';
  if(p.place==null)return 'au tour de '+(p.joueurs[p.tour]||{}).nom;
  return p.tour===p.place?'à vous de jouer':'au tour de '+adversaire(p);
}
function options(p){
  const o=p.opts||{},x=[];
  if(p.jeu==='quarto'&&o.sqv)x.push('variante carrés');
  if(p.jeu==='abalone'&&o.dep&&o.dep!=='std')x.push(o.dep==='bel'?'départ en marguerites':'marguerites serrées');
  if(p.jeu==='abalone'&&p.place!=null)x.push(p.place===p.premier?'vous avez Jade':'vous avez Ambre');
  if(p.jeu==='echecs'&&p.place!=null)x.push(p.place===p.premier?'vous avez les Blancs':'vous avez les Noirs');
  return x.length?' · '+x.join(', '):'';
}
async function partager(p,b){
  const url=urlPartie(p);
  if(navigator.share){navigator.share({title:'La Ludothèque',text:'Une partie de '+nomJeu(p.jeu)+' t’attend',url}).catch(()=>{});return;}
  try{await navigator.clipboard.writeText(url);if(b)b.textContent='Lien copié !';}catch(e){prompt('Lien de la partie :',url);}
}

/* formulaire « nouvelle partie » (page Mes parties et panneau des jeux) */
function formNouvelle(jeu,valeurs){
  const v=valeurs||{};
  const qui=jeu==='echecs'
    ?'<select name="premier"><option value="0">Je joue les Blancs</option><option value="1">Je joue les Noirs</option><option value="-1">Couleur au hasard</option></select>'
    :'<select name="premier"><option value="0">Je commence</option><option value="1">L’adversaire commence</option><option value="-1">Au hasard</option></select>';
  return `<form class="cp-f" data-f="nouvelle" data-jeu="${jeu}" autocomplete="off">
    <label>Adversaire <input name="adversaire" list="cp-noms" placeholder="Son nom (vide : partie ouverte)" maxlength="20" value="${esc(v.adversaire||'')}"></label>
    <div class="ctl">${qui}${jeu==='quarto'?`<label class="chk" style="display:flex;align-items:center;gap:6px;color:var(--ink)"><input type="checkbox" name="sqv"${v.sqv?' checked':''}> Variante carrés</label>`:''}${jeu==='abalone'?`<select name="dep" aria-label="Position de départ"><option value="std">Départ classique</option><option value="bel"${v.dep==='bel'?' selected':''}>Départ en marguerites</option><option value="all"${v.dep==='all'?' selected':''}>Marguerites serrées</option></select>`:''}
    <button class="btn">Lancer la partie</button></div>
  </form>`;
}
let listeNoms=document.getElementById('cp-noms');
if(!listeNoms){listeNoms=document.createElement('datalist');listeNoms.id='cp-noms';document.body.append(listeNoms);}
let qNoms='';
async function chercherNoms(q){
  q=q.trim();if(!session||q.length<1||q===qNoms)return;qNoms=q;
  try{const r=await api('joueurs',null,'&q='+encodeURIComponent(q));if(q===qNoms)listeNoms.innerHTML=r.joueurs.map(n=>`<option value="${esc(n)}">`).join('');}catch(e){}
}
document.addEventListener('input',e=>{if(e.target.name==='adversaire'&&e.target.closest('.cp-f'))chercherNoms(e.target.value);});
async function creerDepuis(form){
  const f=new FormData(form),jeu=form.dataset.jeu;
  const opts=jeu==='quarto'?{sqv:!!f.get('sqv')}:jeu==='abalone'?{dep:String(f.get('dep')||'std')}:{};
  return (await api('creer',{jeu,opts,adversaire:String(f.get('adversaire')||'').trim(),premier:+f.get('premier')})).partie;
}

/* ==================== page « Mes parties » ==================== */
const vue=document.getElementById('v-parties');
const app=document.getElementById('cp-app');
let donnees=null,adm=null,msg={},chargement=0,jeuNouv='quarto';
function ligne(p,actions){
  const go=p.etat==='encours'&&p.tour===p.place;
  const adv=p.place==null?p.joueurs[0].nom:adversaire(p);
  return `<li class="cp-l${go?' moi':''}"><a class="cp-j" href="${lienPartie(p)}"><b>${esc(nomJeu(p.jeu))}${adv?' contre '+esc(adv):''}${go?'<span class="cp-pastille go">À vous</span>':''}</b>
    <small>${esc(etatTexte(p))}${p.etat==='encours'?' · '+p.n+(p.n>1?' coups':' coup'):''}${esc(options(p))} · ${depuis(p.maj)}</small></a>
    <span class="cp-act">${actions||''}</span></li>`;
}
function rendre(){
  if(!app)return;
  if(!session){
    app.innerHTML=`<div class="cp">
      <p class="cp-mut" style="font-size:16px;max-width:60ch">Avec un compte, vous jouez contre vos amis <b>chacun à son rythme</b> : jouez votre coup, fermez la page, votre adversaire jouera le sien quand il pourra. Les parties restent gardées sur le site. Pour l’instant : Les Seize (Quarto) et les échecs.</p>
      <div class="cp-deux">
        <div class="cp-carte"><h2>Se connecter</h2><form data-f="connexion">
          <label>Nom de joueur <input name="nom" autocomplete="username" required maxlength="20"></label>
          <label>Mot de passe <input name="mdp" type="password" autocomplete="current-password" required></label>
          <button class="btn">Se connecter</button>${msg.connexion?`<p class="cp-err">${esc(msg.connexion)}</p>`:''}</form></div>
        <div class="cp-carte"><h2>Créer un compte</h2><form data-f="inscription">
          <label>Nom de joueur <input name="nom" autocomplete="username" required minlength="2" maxlength="20" placeholder="Visible par les autres joueurs"></label>
          <label>Mot de passe <input name="mdp" type="password" autocomplete="new-password" required minlength="6" placeholder="6 caractères au moins"></label>
          <button class="btn">Créer mon compte</button>${msg.inscription?`<p class="cp-err">${esc(msg.inscription)}</p>`:''}
          <p class="cp-mut">Aucune adresse e-mail n’est demandée : notez bien votre mot de passe. En cas d’oubli, l’administrateur du site peut vous en donner un nouveau.</p></form></div>
      </div></div>`;
    return;
  }
  const m=session.moi;
  const ps=donnees?donnees.parties:[];
  const aMoi=ps.filter(p=>p.etat==='encours'&&p.tour===p.place);
  const aLui=ps.filter(p=>p.etat==='encours'&&p.tour!==p.place);
  const attente=ps.filter(p=>p.etat==='attente');
  const finies=ps.filter(p=>p.etat==='finie');
  const ouvertes=donnees?donnees.ouvertes:[];
  const sect=(t,l,vide)=>`<section class="cp-carte"><h2>${t}</h2>${l.length?`<ul class="cp-liste">${l.join('')}</ul>`:`<p class="cp-mut">${vide}</p>`}</section>`;
  const B=(a,id,t,alt)=>`<button class="btn${alt?' alt':''}" data-a="${a}" data-id="${id}">${t}</button>`;
  let h=`<div class="cp">
    <div class="cp-tete"><p>Connecté en tant que <b>${esc(m.nom)}</b>${m.admin?' <span class="cp-pastille">administrateur</span>':''}</p>
      <div class="cp-act"><button class="btn alt" data-a="rafraichir">Actualiser</button><button class="btn alt" data-a="deconnexion">Se déconnecter</button></div></div>
    ${msg.general?`<p class="cp-err">${esc(msg.general)}</p>`:''}
    ${!donnees?'<p class="cp-mut">Chargement des parties…</p>':''}
    <section class="cp-carte"><h2>Nouvelle partie</h2>
      <div class="ctl"><select data-a="jeu-nouv" aria-label="Jeu">${Object.keys(JEUX).map(j=>`<option value="${j}"${j===jeuNouv?' selected':''}>${esc(JEUX[j].nom)}${JEUX[j].sous?' ('+JEUX[j].sous+')':''}</option>`).join('')}</select></div>
      ${formNouvelle(jeuNouv)}
      <p class="cp-mut" style="margin-top:8px">Sans nom d’adversaire, la partie est <b>ouverte</b> : envoyez-en le lien, ou le premier joueur inscrit qui la rejoint devient votre adversaire.</p>
      ${msg.nouvelle?`<p class="cp-err">${esc(msg.nouvelle)}</p>`:''}</section>`;
  if(donnees){
    h+=sect('À vous de jouer',aMoi.map(p=>ligne(p,`<a class="btn" href="${lienPartie(p)}">Jouer</a>`)),'Rien pour l’instant : vos adversaires réfléchissent.');
    h+=sect('Au tour de l’adversaire',aLui.map(p=>ligne(p,`<a class="btn alt" href="${lienPartie(p)}">Voir</a>`)),'Aucune partie en attente d’un coup adverse.');
    if(attente.length)h+=sect('En attente d’un adversaire',attente.map(p=>ligne(p,B('partager',p.id,navigator.share?'Partager le lien':'Copier le lien')+B('annuler',p.id,'Annuler',1))),'');
    h+=sect('Parties ouvertes par d’autres joueurs',ouvertes.map(p=>ligne(p,B('rejoindre',p.id,'Rejoindre'))),'Aucune partie ouverte en ce moment. Lancez-en une !');
    if(finies.length)h+=sect('Parties terminées',finies.map(p=>ligne(p,(adversaire(p)?B('revanche',p.id,'Revanche'):'')+`<a class="btn alt" href="${lienPartie(p)}">Revoir</a>`+B('oublier',p.id,'Retirer',1))),'');
  }
  h+=`<details class="cp-carte"><summary><b>Changer de mot de passe</b></summary><form data-f="mdp" style="margin-top:10px;max-width:420px">
      <label>Mot de passe actuel <input name="ancien" type="password" autocomplete="current-password" required></label>
      <label>Nouveau mot de passe <input name="nouveau" type="password" autocomplete="new-password" required minlength="6"></label>
      <button class="btn">Changer</button>${msg.mdp?`<p class="${msg.mdpOk?'cp-ok':'cp-err'}">${esc(msg.mdp)}</p>`:''}</form></details>`;
  if(m.admin){
    h+=`<section class="cp-carte"><h2>Administration des joueurs</h2>${msg.admin?`<p class="${msg.adminOk?'cp-ok':'cp-err'}">${esc(msg.admin)}</p>`:''}`;
    if(!adm)h+='<p class="cp-mut">Chargement…</p>';
    else h+=`<p class="cp-mut">${adm.length} joueur${adm.length>1?'s':''} inscrit${adm.length>1?'s':''}.</p><div class="cp-scroll"><table class="cp-adm"><thead><tr><th>Joueur</th><th>Inscrit</th><th>Dernière visite</th><th>Parties</th><th></th></tr></thead><tbody>
      ${adm.map(j=>`<tr><td><b>${esc(j.nom)}</b>${j.admin?' <span class="cp-pastille">admin</span>':''}</td><td>${new Date(j.cree*1000).toLocaleDateString('fr-FR')}</td><td>${depuis(j.vu)}</td><td>${j.enCours} en cours / ${j.parties}</td>
      <td>${j.id===m.id?'<span class="cp-mut">vous</span>':`${B('adm-mdp',j.id,'Nouveau mot de passe',1)} ${B('adm-nom',j.id,'Renommer',1)} ${B('adm-admin',j.id,j.admin?'Retirer admin':'Rendre admin',1)} ${B('adm-suppr',j.id,'Supprimer',1)}`}</td></tr>`).join('')}
      </tbody></table></div>`;
    h+='</section>';
  }
  h+='</div>';
  app.innerHTML=h;
}
async function charger(){
  if(!session){rendre();return;}
  const k=++chargement;
  try{
    const r=await api('parties');if(k!==chargement)return;
    donnees=r;msg.general='';
    aJouer=r.parties.filter(p=>p.etat==='encours'&&p.tour===p.place).length;badge();
  }catch(e){if(k!==chargement)return;msg.general=e.message;}
  if(session&&session.moi.admin){try{adm=(await api('admin_joueurs')).joueurs;}catch(e){msg.admin=e.message;}}
  rendre();
}
function versRetour(){const r=store.get('retour');store.set('retour',null);if(r&&r!=='#parties')location.hash=r;}
if(app){
  app.addEventListener('submit',async e=>{
    e.preventDefault();
    const f=e.target,t=f.dataset.f,d=Object.fromEntries(new FormData(f));
    const btn=f.querySelector('button');if(btn)btn.disabled=true;
    try{
      if(t==='connexion'||t==='inscription'){msg={};const r=await api(t,{nom:d.nom,mdp:d.mdp});donnees=null;adm=null;ouvrirSession(r);charger();versRetour();return;}
      if(t==='mdp'){await api('mdp',{ancien:d.ancien,nouveau:d.nouveau});msg.mdp='Mot de passe changé. Vos autres appareils devront se reconnecter.';msg.mdpOk=true;rendre();return;}
      if(t==='nouvelle'){msg.nouvelle='';const p=await creerDepuis(f);location.hash=lienPartie(p);return;}
    }catch(x){msg[t==='nouvelle'?'nouvelle':t]=x.message;msg.mdpOk=false;rendre();}
    finally{if(btn)btn.disabled=false;}
  });
  app.addEventListener('change',e=>{if(e.target.dataset.a==='jeu-nouv'){jeuNouv=e.target.value;msg.nouvelle='';rendre();}});
  app.addEventListener('click',async e=>{
    const b=e.target.closest('button[data-a]');if(!b)return;
    const a=b.dataset.a,id=b.dataset.id,p=donnees&&(donnees.parties.concat(donnees.ouvertes)).find(x=>x.id===id);
    try{
      if(a==='rafraichir'){charger();return;}
      if(a==='deconnexion'){try{await api('deconnexion',{});}catch(x){}fermerSession();donnees=null;adm=null;msg={};rendre();return;}
      if(a==='partager'&&p){partager(p,b);return;}
      if(a==='annuler'&&p){if(!confirm('Annuler cette partie ouverte ?'))return;await api('abandonner',{id});charger();return;}
      if(a==='rejoindre'){const r=await api('rejoindre',{id});location.hash=lienPartie(r.partie);return;}
      if(a==='oublier'){await api('oublier',{id});charger();return;}
      if(a==='revanche'&&p){
        const r=await api('creer',{jeu:p.jeu,opts:p.opts||{},adversaire:adversaire(p),premier:p.place===p.premier?1:0});
        location.hash=lienPartie(r.partie);return;
      }
      const j=adm&&adm.find(x=>x.id===id);
      if(a==='adm-mdp'&&j){if(!confirm('Donner un nouveau mot de passe à '+j.nom+' ? Il sera déconnecté de ses appareils.'))return;const r=await api('admin',{op:'mdp',id});msg.admin='Nouveau mot de passe de '+j.nom+' : '+r.mdp+' (à lui transmettre ; il pourra le changer).';msg.adminOk=true;rendre();return;}
      if(a==='adm-nom'&&j){const n=prompt('Nouveau nom pour '+j.nom+' :',j.nom);if(!n||n===j.nom)return;await api('admin',{op:'renommer',id,nom:n});msg.admin='Joueur renommé.';msg.adminOk=true;charger();return;}
      if(a==='adm-admin'&&j){await api('admin',{op:'admin',id});msg.admin='';charger();return;}
      if(a==='adm-suppr'&&j){if(!confirm('Supprimer définitivement le compte de '+j.nom+' ? Ses parties en cours seront perdues par abandon.'))return;await api('admin',{op:'supprimer',id});msg.admin='Compte supprimé.';msg.adminOk=true;charger();return;}
    }catch(x){
      if(a.startsWith('adm-')){msg.admin=x.message;msg.adminOk=false;}else msg.general=x.message;
      rendre();
    }
  });
  window.addEventListener('view',e=>{if(e.detail==='parties'){charger();}});
  /* page ouverte : la liste se met à jour toute seule */
  const surPage=()=>vue&&!vue.hidden&&session;
  setInterval(()=>{if(surPage()&&!document.hidden&&!app.contains(document.activeElement))charger();},30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&surPage())charger();});
  if(location.hash.slice(1).split('/')[0]==='parties')charger();else rendre();
  ecoute.add(()=>{if(!vue||!vue.hidden)rendre();});
}

/* ==================== partie en différé dans un jeu ==================== */
/* o = {vue, opts():options d'une nouvelle partie, charger(partie):remettre le jeu au départ,
        coup(data,place):appliquer un coup reçu, maj(partie):redessiner l'état} */
function differe(select,el,o){
  let P=null,vu=0,actif=false,envois=0,file=Promise.resolve(),boucleId=0,erreur='',info='',liste=null,ouvrant=null;
  el.classList.add('n-pan','cp-pan');
  const idDuLien=()=>{const m=location.hash.match(/^#([a-z0-9]+)\/d([a-z0-9]{10})$/);return m&&m[1]===o.vue?m[2]:null;};
  const majLien=id=>{try{history.replaceState(null,'','#'+o.vue+(id?'/d'+id:''));}catch(e){}};
  const B=(a,t,alt)=>`<button class="btn${alt?' alt':''}" data-a="${a}">${t}</button>`;
  function dessiner(){
    if(el.hidden)return;
    if(!session){
      el.innerHTML=`<p class="n-txt">Les parties en différé se jouent avec un compte : chacun joue son coup quand il veut, la partie est gardée sur le site.</p>
        <div class="ctl"><a class="btn" href="#parties" data-a="connexion">Se connecter ou créer un compte</a></div>`;
      return;
    }
    if(P){
      const moi=P.place!=null;
      const adv=moi?adversaire(P):null;
      let h=`<p class="cp-quoi">${moi?(adv?'Partie contre '+esc(adv):'Partie ouverte'):'Partie de '+esc(P.joueurs[0].nom)}${esc(options(P))}</p>
        <p class="n-txt">${esc(etatTexte(P))}${P.etat==='encours'&&moi&&P.tour!==P.place?' · vous serez prévenu dans « Mes parties »':''}</p>`;
      if(erreur)h+=`<p class="n-err">${esc(erreur)}</p>`;
      if(info)h+=`<p class="cp-mut">${esc(info)}</p>`;
      h+='<div class="ctl">';
      if(!moi&&P.etat==='attente')h+=B('rejoindre','Rejoindre la partie');
      if(moi&&P.etat==='attente')h+=B('partager',navigator.share?'Partager le lien':'Copier le lien')+B('abandonner','Annuler la partie',1);
      if(moi&&P.etat==='encours')h+=B('abandonner',P.n?'Abandonner':'Refuser la partie',1);
      if(moi&&P.etat==='finie'&&adv)h+=B('revanche','Revanche');
      h+=B('fermer','Mes autres parties',1)+'</div>';
      el.innerHTML=h;
      return;
    }
    const mes=(liste||[]).filter(p=>p.jeu===o.vue&&p.etat!=='finie');
    el.innerHTML=`<p class="n-txt">Connecté en tant que <b>${esc(session.moi.nom)}</b>. Chacun joue son coup quand il veut ; <a href="#parties">Mes parties</a> montre à qui c’est le tour.</p>
      ${liste===null?'<p class="cp-mut">Chargement…</p>':mes.length?`<ul class="cp-liste">${mes.map(p=>ligne(p,'')).join('')}</ul>`:'<p class="cp-mut">Aucune partie en cours à ce jeu.</p>'}
      <p class="cp-quoi" style="margin-top:8px">Nouvelle partie</p>${formNouvelle(o.vue,o.opts?o.opts():{})}
      ${erreur?`<p class="n-err">${esc(erreur)}</p>`:''}`;
  }
  async function lister(){
    if(!session)return;
    try{const r=await api('parties');liste=r.parties;erreur='';}catch(e){erreur=e.message;}
    if(!P)dessiner();
  }
  /* ouvre une partie : on remet le jeu au départ et on rejoue tous les coups */
  async function ouvrir(id){
    if(!session){store.set('retour','#'+o.vue+'/d'+id);dessiner();return;}
    if(P&&P.id===id&&actif)return;
    if(ouvrant===id)return;
    ouvrant=id;
    try{
      const r=await api('partie',null,'&id='+id);
      if(ouvrant!==id)return;
      P=r.partie;vu=0;erreur='';info='';actif=true;
      majLien(id);
      o.charger(P);
      for(const c of r.coups){vu++;try{o.coup(c.data,c.place);}catch(x){console.error(x);}}
      o.maj&&o.maj(P);
      dessiner();
      suivre();
    }catch(e){
      if(ouvrant!==id)return;
      P=null;actif=false;erreur=e.message;majLien(null);dessiner();
    }finally{if(ouvrant===id)ouvrant=null;}
  }
  async function suivre(){
    const k=++boucleId;
    while(actif&&k===boucleId&&P){
      const attendre=P.etat==='finie'?0:P.etat==='attente'?6000:(P.place!=null&&P.tour===P.place)?20000:4000;
      if(!attendre)return;
      await pause(document.hidden?Math.max(attendre,15000):attendre);
      if(!actif||k!==boucleId||!P)return;
      try{
        if(envois)continue; // un coup part : on attendra le prochain passage
        const r=await api('partie',null,'&id='+P.id+'&depuis='+vu);
        if(!actif||k!==boucleId||envois)continue;
        const avant=P.etat+P.tour+(P.joueurs[1]?1:0);
        if(r.partie.n<vu){ouvrir2(P.id);return;} // partie modifiée côté serveur : on recharge
        P=r.partie;
        for(const c of r.coups){vu++;try{o.coup(c.data,c.place);}catch(x){console.error(x);}}
        if(erreur&&/serveur|essai/.test(erreur))erreur='';
        if(r.coups.length||avant!==P.etat+P.tour+(P.joueurs[1]?1:0)){o.maj&&o.maj(P);dessiner();if(r.coups.length)verifier();}
      }catch(e){
        if(e.statut===404||e.statut===403){erreur=e.message;actif=false;dessiner();return;}
        if(e.reseau){erreur='Connexion perdue, nouvel essai…';dessiner();}
      }
    }
  }
  function ouvrir2(id){actif=false;P=null;ouvrir(id);}
  function fermer(){actif=false;boucleId++;P=null;erreur='';info='';majLien(null);}
  /* à appeler après avoir appliqué le coup sur cet appareil.
     suite = {tour: place qui joue ensuite, fin: {gagnant: place ou -1, texte}} */
  function envoyer(data,suite){
    if(!P||P.place==null)return;
    suite=suite||{};
    const d={...data,_id:uid()},apres=vu,id=P.id;
    vu++;P.n=vu;
    if(suite.fin){P.etat='finie';P.tour=-1;P.resultat=suite.fin;}
    else if(suite.tour!=null)P.tour=suite.tour;
    erreur='';dessiner();envois++;
    o.maj&&o.maj(P);
    const envoi=async()=>{
      for(let t=0;actif&&P&&P.id===id;t++){
        try{
          const r=await api('jouer',{id,apres,data:d,tour:suite.tour,fin:suite.fin||null});
          if(P&&P.id===id&&envois===1){P=r.partie;dessiner();suivre();}
          verifier();
          return;
        }catch(e){
          if(e.reseau){erreur='Envoi du coup… nouvel essai';dessiner();await pause(Math.min(10000,1000*(t+1)));continue;}
          /* refusé (la partie a avancé, ou elle est finie) : on recharge l'état du serveur */
          info=e.message;const i=info;
          ouvrir2(id);
          setTimeout(()=>{if(info===i){info='';dessiner();}},6000);
          return;
        }
      }
    };
    file=file.then(async()=>{try{await envoi();}finally{envois--;}});
  }
  el.addEventListener('click',async e=>{
    const b=e.target.closest('[data-a]');if(!b)return;
    const a=b.dataset.a;
    if(a==='connexion'){store.set('retour',location.hash);return;}
    if(!P)return;
    try{
      if(a==='fermer'){fermer();o.charger(null);o.maj&&o.maj(null);liste=null;dessiner();lister();}
      else if(a==='partager')partager(P,b);
      else if(a==='rejoindre'){await api('rejoindre',{id:P.id});ouvrir2(P.id);}
      else if(a==='abandonner'){
        const t=P.etat==='attente'?'Annuler cette partie ?':P.n?'Abandonner la partie ? Votre adversaire gagnera.':'Refuser cette partie ?';
        if(!confirm(t))return;
        const r=await api('abandonner',{id:P.id});
        if(r.supprimee){fermer();o.charger(null);o.maj&&o.maj(null);lister();}
        else{P=r.partie;o.maj&&o.maj(P);dessiner();}
      }
      else if(a==='revanche'){
        const r=await api('creer',{jeu:P.jeu,opts:P.opts||{},adversaire:adversaire(P),premier:P.place===P.premier?1:0});
        fermer();ouvrir(r.partie.id);
      }
    }catch(x){erreur=x.message;dessiner();}
  });
  el.addEventListener('submit',async e=>{
    e.preventDefault();
    const f=e.target;if(f.dataset.f!=='nouvelle')return;
    const btn=f.querySelector('button');btn.disabled=true;
    try{const p=await creerDepuis(f);erreur='';ouvrir(p.id);}catch(x){erreur=x.message;dessiner();}
    finally{btn.disabled=false;}
  });
  el.addEventListener('click',e=>{ // une partie de la liste
    const a=e.target.closest('a.cp-j');if(!a||P)return;
    const m=a.getAttribute('href').match(/\/d([a-z0-9]{10})$/);if(!m)return;
    e.preventDefault();ouvrir(m[1]);
  },true);
  const allumer=()=>{el.hidden=false;dessiner();if(!P)lister();};
  select.addEventListener('change',()=>{
    if(select.value==='diff')allumer();
    else{el.hidden=true;if(P){fermer();}}
  });
  const lienEntrant=()=>{
    const id=idDuLien();if(!id)return;
    if(select.value!=='diff'){select.value='diff';select.dispatchEvent(new Event('change'));}
    el.hidden=false;
    ouvrir(id);
  };
  window.addEventListener('hashchange',lienEntrant);
  ecoute.add(()=>{if(select.value!=='diff')return;if(!session){fermer();}dessiner();if(session&&!P)lister();const id=idDuLien();if(session&&id)ouvrir(id);});
  lienEntrant();
  return {
    get actif(){return select.value==='diff';},
    get partie(){return P;},
    get place(){return P?P.place:null;},
    /* peut-on jouer maintenant ? */
    monTour(){return !!(P&&P.place!=null&&P.etat==='encours'&&P.tour===P.place);},
    nom(pl){if(!P)return '';if(pl===P.place)return 'Vous';const j=P.joueurs[pl];return j?j.nom:'?';},
    envoyer,fermer
  };
}

return {api,differe,get session(){return session;},verifier};
})();
