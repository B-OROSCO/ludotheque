/* La Ludothèque : profil joueur et statistiques par jeu, gardés sur cet appareil (localStorage).
   - Plusieurs profils possibles sur un même appareil (toute la famille) ; un seul est actif à la fois.
   - Page « Mon profil » (#profil) : choix du pseudo, tableau des stats par jeu, remise à zéro.
   - Un jeu enregistre une fin de partie avec :
       Profil.fin(jeu, res, {score, mieux, u, niv, cle})
         jeu   : id de la vue (#quarto → 'quarto')
         res   : 'g' victoire, 'p' défaite, 'n' nulle, null = partie jouée sans résultat personnel
                 (plusieurs joueurs sur le même écran, solo sans victoire possible…)
         score : nombre à comparer au meilleur score (facultatif)
         mieux : 'haut' (défaut) ou 'bas' (temps, nombre d'essais)
         u     : unité affichée : 'pts' (défaut), 's' (durée en secondes), ou un mot (« essais »)
         niv   : niveau ou variante : un meilleur score est gardé par niveau
         cle   : identifiant unique de la partie (parties en différé rejouées à chaque ouverture)
       Profil.duel(jeu, noms, gagnant, opts) : pour les jeux qui nomment « Vous » le joueur de cet appareil ;
         gagnant = indice dans noms, ou -1 pour une nulle. Sans « Vous » parmi les noms : partie sans résultat. */
window.Profil=(()=>{
const CLE='ludo-profils';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
function lire(){
  let d=null;try{d=JSON.parse(localStorage.getItem(CLE));}catch(e){}
  if(!d||typeof d!=='object'||!d.liste)d={actif:null,liste:{}};
  return d;
}
let D=lire();
function ecrire(){try{localStorage.setItem(CLE,JSON.stringify(D));}catch(e){}}
/* un autre onglet a joué : on relit */
window.addEventListener('storage',e=>{if(e.key===CLE){D=lire();if(!vue.hidden)rendre();majNav();}});
function nouveau(nom){const id=uid();D.liste[id]={nom,cree:Date.now(),jeux:{},hist:[],cles:[]};D.actif=id;ecrire();return D.liste[id];}
/* profil actif ; créé à la première partie s'il n'existe pas encore */
function actif(creer){
  let p=D.actif&&D.liste[D.actif];
  if(!p&&creer){
    const autre=Object.keys(D.liste)[0];
    if(autre){D.actif=autre;p=D.liste[autre];}
    else{let n='';try{const c=JSON.parse(localStorage.getItem('ludo-compte'));n=c&&c.moi&&c.moi.nom||'';}catch(e){}p=nouveau(n||'Joueur');}
  }
  return p||null;
}

/* ---------- nom des jeux, lu sur l'étagère de l'accueil ---------- */
let NOMS=null;
function nomJeu(id){
  if(!NOMS){NOMS={};for(const b of document.querySelectorAll('#v-accueil a.box[href^="#"]')){const k=b.getAttribute('href').slice(1);const c=b.querySelector('.cap b');if(c&&!NOMS[k])NOMS[k]=c.textContent.trim();}}
  if(NOMS[id])return NOMS[id];
  const h=document.querySelector('#v-'+CSS.escape(id)+' h1');
  return h?h.textContent.trim():id;
}

/* ---------- enregistrement ---------- */
let dernier={jeu:'',t:0};
function fin(jeu,res,o){
  o=o||{};
  if(!jeu)return;
  if(res!=='g'&&res!=='p'&&res!=='n')res=null;
  const t=Date.now();
  /* garde-fou : un même jeu qui signale deux fois la même fin d'affilée */
  if(dernier.jeu===jeu&&t-dernier.t<1500&&!o.cle)return;
  const p=actif(true);
  if(o.cle){const k=jeu+':'+o.cle;if(p.cles.includes(k))return;p.cles.push(k);if(p.cles.length>300)p.cles.splice(0,p.cles.length-300);}
  dernier={jeu,t};
  const s=p.jeux[jeu]||(p.jeux[jeu]={j:0,g:0,p:0,n:0});
  s.j++;if(res)s[res]++;s.der=t;
  let record=false;
  const sc=typeof o.score==='number'&&isFinite(o.score)?Math.round(o.score*100)/100:null;
  if(sc!=null){
    s.mieux=o.mieux==='bas'?'bas':'haut';s.u=o.u||s.u||'pts';
    const niv=o.niv?String(o.niv):'';
    s.best=s.best||{};
    const b=s.best[niv];
    if(b==null||(s.mieux==='bas'?sc<b:sc>b)){record=b!=null||s.j>1;s.best[niv]=sc;}
  }
  p.hist.unshift({jeu,t,res,score:sc,u:sc!=null?s.u:undefined,niv:o.niv||undefined});
  if(p.hist.length>40)p.hist.length=40;
  ecrire();
  bulle(p,jeu,res,sc,s,record);
  if(!vue.hidden)rendre();
}
function duel(jeu,noms,gagnant,o){
  const moi=noms?noms.indexOf('Vous'):-1;
  fin(jeu,moi<0?null:gagnant<0?'n':gagnant===moi?'g':'p',o);
}

/* ---------- affichage des valeurs ---------- */
function duree(s){s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=s%60;return (h?h+' h ':'')+(h?String(m).padStart(2,'0'):m)+' min '+String(x).padStart(2,'0')+' s';}
function val(v,u){
  if(v==null)return '';
  if(u==='s')return v<60?Math.round(v)+' s':duree(v);
  const n=v.toLocaleString('fr-FR');
  return u&&u!=='pts'?n+' '+u:n+(Math.abs(v)>1?' pts':' pt');
}
function quand(t){
  const d=new Date(t),auj=new Date();
  const j=Math.round((new Date(auj.getFullYear(),auj.getMonth(),auj.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
  const h=d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
  if(j===0)return 'aujourd’hui à '+h;
  if(j===1)return 'hier à '+h;
  return d.toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:d.getFullYear()===auj.getFullYear()?undefined:'numeric'});
}
const RES={g:'Victoire',p:'Défaite',n:'Partie nulle'};

/* ---------- petite bulle en fin de partie ---------- */
let bul=null;
function bulle(p,jeu,res,sc,s,record){
  if(!bul){bul=document.createElement('div');bul.className='pf-bulle';bul.setAttribute('role','status');document.body.append(bul);}
  const t=(res?RES[res]:'Partie')+' enregistrée'+(record?' · nouveau record : '+val(sc,s.u)+' !':'');
  bul.innerHTML=`<b>${esc(t)}</b><span>Profil de <a href="#profil">${esc(p.nom)}</a> · ${esc(nomJeu(jeu))} : ${s.j} partie${s.j>1?'s':''}</span>`;
  bul.classList.toggle('rec',record);
  bul.hidden=false;bul.classList.remove('on');void bul.offsetWidth;bul.classList.add('on');
  clearTimeout(bul._t);bul._t=setTimeout(()=>{bul.classList.remove('on');},4200);
}

/* ---------- styles ---------- */
const css=document.createElement('style');
css.textContent=`
.pf-nav{text-decoration:none}
@media(max-width:1000px){.pf-nav-t{display:none}}
.lpf{background:#2d5b4f}
.pf{display:grid;gap:22px}
.pf h2{font-size:24px;margin:0 0 10px}
.pf-carte{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px 18px}
.pf-tete{display:flex;flex-wrap:wrap;align-items:center;gap:12px 18px}
.pf-av{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;font:900 28px Nunito,sans-serif;color:#fff;flex:none}
.pf-tete h2{margin:0;font-size:28px}
.pf-tete p{margin:2px 0 0;color:var(--mut)}
.pf-tete .pf-act{margin-left:auto}
.pf-act{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.pf-act .btn{padding:6px 14px;min-height:40px;font-size:14px}
.pf form{display:flex;flex-wrap:wrap;gap:8px;align-items:end}
.pf label{display:grid;gap:4px;font-weight:800;font-size:14px;color:var(--mut)}
.pf input{font:inherit;font-size:16px;min-height:44px;border-radius:10px;border:2px solid var(--line);background:var(--bg);color:var(--ink);padding:6px 10px;box-sizing:border-box;min-width:min(240px,100%)}
.pf-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px;padding:0;list-style:none}
.pf-chips button{font:800 15px Nunito,sans-serif;border:2px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;padding:6px 14px 6px 6px;min-height:40px;display:flex;align-items:center;gap:8px;cursor:pointer}
.pf-chips button[aria-pressed=true]{border-color:var(--ink)}
.pf-chips i{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font:900 14px Nunito,sans-serif;font-style:normal;color:#fff}
.pf-tot{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
.pf-tot div{background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.pf-tot b{display:block;font-size:26px;line-height:1.1}
.pf-tot span{color:var(--mut);font-size:14px;font-weight:700}
.pf-scroll{overflow-x:auto}
.pf-t{width:100%;border-collapse:collapse;font-size:15px}
.pf-t th,.pf-t td{padding:8px 8px;border-bottom:1px solid var(--line);vertical-align:middle;text-align:right;white-space:nowrap}
.pf-t th:first-child,.pf-t td:first-child{text-align:left;white-space:normal}
.pf-t th{font-size:13px;color:var(--mut);text-transform:uppercase;letter-spacing:.04em;cursor:pointer;user-select:none}
.pf-t th[aria-sort]{color:var(--ink)}
.pf-t th[aria-sort=ascending]::after{content:" ▲"}.pf-t th[aria-sort=descending]::after{content:" ▼"}
.pf-t td:first-child a{font-weight:800;color:inherit}
.pf-t td small{display:block;color:var(--mut);font-size:12px;white-space:normal}
.pf-t td.pf-v{color:#11694c;font-weight:800}
.pf-bar{display:inline-block;width:60px;height:8px;border-radius:4px;background:var(--line);vertical-align:middle;margin-left:6px;overflow:hidden}
.pf-bar i{display:block;height:100%;background:#11694c}
.pf-t button{border:0;background:none;color:var(--mut);cursor:pointer;font-size:18px;min-width:36px;min-height:36px;border-radius:8px}
.pf-t button:hover{background:var(--line);color:var(--ink)}
.pf-mut{color:var(--mut);font-size:14px;margin:0}
.pf-hist{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.pf-hist li{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;font-size:15px}
.pf-hist time{color:var(--mut);font-size:13px;min-width:120px}
.pf-r{font-weight:800;font-size:12px;padding:1px 9px;border-radius:999px;border:1px solid var(--line);color:var(--mut)}
.pf-r.g{background:#11694c;border-color:#11694c;color:#fff}.pf-r.p{background:#c8102e;border-color:#c8102e;color:#fff}
.pf-bulle{position:fixed;left:50%;bottom:18px;z-index:90;transform:translate(-50%,140%);opacity:0;transition:transform .3s,opacity .3s;
  background:var(--ink);color:var(--bg);border-radius:14px;padding:10px 16px;box-shadow:0 8px 24px #0005;display:grid;gap:2px;max-width:min(92vw,420px);pointer-events:none;font-size:14px}
.pf-bulle.on{transform:translate(-50%,0);opacity:1;pointer-events:auto}
.pf-bulle b{font-size:15px}.pf-bulle a{color:inherit}
.pf-bulle.rec{background:#ffd23f;color:#1a1a22}
.pf-t td small.pf-mob{display:none}
@media(max-width:640px){.pf-t th,.pf-t td{padding:8px 4px;font-size:14px}.pf-col-opt{display:none}.pf-t td small.pf-mob{display:block}.pf-t td.pf-best{white-space:normal;max-width:9em}}
`;
document.head.append(css);

/* ---------- bouton dans le bandeau ---------- */
const lienNav=document.createElement('a');
lienNav.className='n-btn pf-nav';lienNav.href='#profil';
lienNav.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/></svg><span class="pf-nav-t">Mon profil</span>';
{
  const w=document.querySelector('nav.top .wrap');
  if(w){const a=w.querySelector('.cp-nav')||w.querySelector('.n-min');a?w.insertBefore(lienNav,a):w.append(lienNav);}
}
function majNav(){const p=actif(false);lienNav.title=p?'Profil de '+p.nom+' : statistiques par jeu':'Mon profil : statistiques par jeu';}

/* ---------- page « Mon profil » ---------- */
const vue=document.getElementById('v-profil');
const app=document.getElementById('pf-app');
const COUL=['#c8102e','#2c3f93','#11694c','#8a5a2b','#7b2d8b','#d35400','#0e7c86','#5a4129'];
const couleur=p=>{let h=0;for(const c of p.nom)h=(h*31+c.charCodeAt(0))>>>0;return COUL[h%COUL.length];};
const init=n=>(n.trim()[0]||'?').toUpperCase();
let tri={k:'der',sens:-1},edition=false,msg='';
function totaux(p){const t={j:0,g:0,p:0,n:0};for(const s of Object.values(p.jeux)){t.j+=s.j;t.g+=s.g;t.p+=s.p;t.n+=s.n;}return t;}
function meilleur(s){
  if(!s.best)return {txt:'',v:null};
  const e=Object.entries(s.best);if(!e.length)return {txt:'',v:null};
  if(e.length===1&&e[0][0]==='')return {txt:val(e[0][1],s.u),v:e[0][1]};
  const tx=e.map(([n,v])=>(n?n+' : ':'')+val(v,s.u));
  const v=e.reduce((a,[,x])=>a==null?x:(s.mieux==='bas'?Math.min(a,x):Math.max(a,x)),null);
  return {txt:tx.join(' · '),v};
}
function rendre(){
  if(!app)return;
  majNav();
  const p=actif(false),ids=Object.keys(D.liste);
  const chips=ids.length>1?`<ul class="pf-chips" aria-label="Profils de cet appareil">${ids.map(id=>{const q=D.liste[id];return `<li><button type="button" data-a="choisir" data-id="${id}" aria-pressed="${id===D.actif}"><i style="background:${couleur(q)}">${esc(init(q.nom))}</i>${esc(q.nom)}</button></li>`;}).join('')}</ul>`:'';
  if(!p||edition==='nouveau'){
    app.innerHTML=`<div class="pf"><div class="pf-carte">
      <h2>${p?'Nouveau profil':'Choisissez votre pseudo'}</h2>
      ${chips}
      <p class="pf-mut" style="margin-bottom:10px;max-width:62ch">Vos parties (victoires, défaites, meilleurs scores) sont comptées automatiquement et gardées <b>sur cet appareil</b>, sans compte ni connexion. Chacun peut avoir son profil : choisissez-le avant de jouer.</p>
      <form data-f="nouveau" autocomplete="off"><label>Pseudo <input name="nom" required maxlength="20" placeholder="Votre pseudo" value="${esc(suggestion())}"></label>
      <button class="btn">${p?'Créer et choisir ce profil':'C’est parti'}</button>${p?'<button type="button" class="btn alt" data-a="annuler">Annuler</button>':''}</form>
      ${msg?`<p class="pf-mut" style="color:#c8102e;font-weight:700">${esc(msg)}</p>`:''}
    </div></div>`;
    msg='';
    const i=app.querySelector('input');if(i&&p)i.select();
    return;
  }
  const t=totaux(p),av=t.g+t.p+t.n;
  const lignes=Object.entries(p.jeux).map(([id,s])=>({id,s,nom:nomJeu(id),b:meilleur(s),pc:(s.g+s.p+s.n)?s.g/(s.g+s.p+s.n):-1}));
  const cle={nom:l=>l.nom.toLowerCase(),j:l=>l.s.j,g:l=>l.s.g,pc:l=>l.pc,best:l=>l.b.v==null?-Infinity:l.b.v,der:l=>l.s.der||0};
  lignes.sort((a,b)=>{const x=cle[tri.k](a),y=cle[tri.k](b);return (x<y?-1:x>y?1:0)*tri.sens||a.nom.localeCompare(b.nom,'fr');});
  const th=(k,l,c)=>`<th data-k="${k}"${c?` class="${c}"`:''}${tri.k===k?` aria-sort="${tri.sens>0?'ascending':'descending'}"`:''} scope="col">${l}</th>`;
  app.innerHTML=`<div class="pf">
    <div class="pf-carte">
      ${chips}
      <div class="pf-tete">
        <div class="pf-av" style="background:${couleur(p)}" aria-hidden="true">${esc(init(p.nom))}</div>
        ${edition==='nom'
          ?`<form data-f="nom" autocomplete="off"><label>Pseudo <input name="nom" required maxlength="20" value="${esc(p.nom)}"></label><button class="btn">Enregistrer</button><button type="button" class="btn alt" data-a="annuler">Annuler</button></form>`
          :`<div><h2>${esc(p.nom)}</h2><p>Profil créé le ${new Date(p.cree).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})} · gardé sur cet appareil</p></div>`}
        <div class="pf-act">
          ${edition==='nom'?'':'<button type="button" class="btn alt" data-a="renommer">Changer de pseudo</button>'}
          <button type="button" class="btn alt" data-a="ajouter">Autre joueur</button>
        </div>
      </div>
    </div>
    <div class="pf-tot">
      <div><b>${t.j}</b><span>partie${t.j>1?'s':''} jouée${t.j>1?'s':''}</span></div>
      <div><b>${t.g}</b><span>victoire${t.g>1?'s':''}</span></div>
      <div><b>${t.p}</b><span>défaite${t.p>1?'s':''}</span></div>
      <div><b>${av?Math.round(100*t.g/av)+' %':'–'}</b><span>de victoires</span></div>
      <div><b>${Object.keys(p.jeux).length}</b><span>jeu${Object.keys(p.jeux).length>1?'x':''} essayé${Object.keys(p.jeux).length>1?'s':''}</span></div>
    </div>
    <div class="pf-carte">
      <h2>Par jeu</h2>
      ${lignes.length?`<div class="pf-scroll"><table class="pf-t">
        <thead><tr>${th('nom','Jeu')}${th('j','Parties')}${th('g','Victoires','pf-col-opt')}${th('pc','Réussite','pf-col-opt')}${th('best','Meilleur score')}${th('der','Dernière partie','pf-col-opt')}<th scope="col"><span class="sr" style="position:absolute;left:-9999px">Effacer</span></th></tr></thead>
        <tbody>${lignes.map(l=>{const s=l.s,av=s.g+s.p+s.n;return `<tr>
          <td><a href="#${esc(l.id)}">${esc(l.nom)}</a>${av?`<small>${s.g} V · ${s.p} D${s.n?' · '+s.n+' N':''}${s.j>av?' · '+(s.j-av)+' sans résultat':''}</small>`:'<small>sans résultat personnel</small>'}${s.der?'<small class="pf-mob">'+quand(s.der)+'</small>':''}</td>
          <td>${s.j}</td>
          <td class="pf-col-opt${s.g?' pf-v':''}">${av?s.g:'–'}</td>
          <td class="pf-col-opt">${av?Math.round(100*s.g/av)+' %<span class="pf-bar"><i style="width:'+Math.round(100*s.g/av)+'%"></i></span>':'–'}</td>
          <td class="pf-best">${l.b.txt?esc(l.b.txt)+(s.mieux==='bas'?'<small>'+(s.u==='s'?'meilleur temps':'le moins possible')+'</small>':''):'–'}</td>
          <td class="pf-col-opt">${s.der?quand(s.der):'–'}</td>
          <td><button type="button" data-a="effacer-jeu" data-id="${esc(l.id)}" title="Remettre à zéro les stats de ${esc(l.nom)}" aria-label="Remettre à zéro ${esc(l.nom)}">✕</button></td>
        </tr>`;}).join('')}</tbody></table></div>`
        :`<p class="pf-mut" style="font-size:16px">Aucune partie pour l’instant. Jouez à n’importe quel jeu de la ludothèque : chaque partie terminée s’ajoute ici automatiquement.</p>`}
      <p class="pf-mut" style="margin-top:10px">Victoire ou défaite : contre l’ordinateur, à distance ou en différé. À plusieurs sur le même écran, la partie est comptée sans résultat personnel.</p>
    </div>
    ${p.hist.length?`<div class="pf-carte"><h2>Dernières parties</h2><ul class="pf-hist">${p.hist.slice(0,12).map(h=>`<li><time>${quand(h.t)}</time><a href="#${esc(h.jeu)}" style="color:inherit;font-weight:800">${esc(nomJeu(h.jeu))}</a>${h.res?`<span class="pf-r ${h.res}">${RES[h.res]}</span>`:''}${h.score!=null?`<span class="pf-mut">${h.niv?esc(h.niv)+' · ':''}${esc(val(h.score,h.u))}</span>`:''}</li>`).join('')}</ul></div>`:''}
    <div class="pf-act">
      <button type="button" class="btn alt" data-a="effacer">Réinitialiser les stats de ${esc(p.nom)}</button>
      <button type="button" class="btn alt" data-a="supprimer">Supprimer ce profil</button>
    </div>
  </div>`;
  if(edition==='nom'){const i=app.querySelector('input');if(i)i.select();}
}
function suggestion(){
  if(Object.keys(D.liste).length)return '';
  try{const c=JSON.parse(localStorage.getItem('ludo-compte'));return c&&c.moi&&c.moi.nom||'';}catch(e){return '';}
}
function nomLibre(nom,sauf){return !Object.entries(D.liste).some(([id,q])=>id!==sauf&&q.nom.toLowerCase()===nom.toLowerCase());}
if(app){
  app.addEventListener('submit',e=>{
    e.preventDefault();
    const f=e.target,nom=String(new FormData(f).get('nom')||'').trim().replace(/\s+/g,' ').slice(0,20);
    if(!nom)return;
    if(f.dataset.f==='nouveau'){
      if(!nomLibre(nom)){msg='Ce pseudo existe déjà sur cet appareil : choisissez-le dans la liste.';rendre();return;}
      nouveau(nom);edition=false;rendre();
    }else if(f.dataset.f==='nom'){
      if(!nomLibre(nom,D.actif)){alert('Ce pseudo est déjà pris par un autre profil de cet appareil.');return;}
      actif(false).nom=nom;ecrire();edition=false;rendre();
    }
  });
  app.addEventListener('click',e=>{
    const th=e.target.closest('th[data-k]');
    if(th){const k=th.dataset.k;tri=tri.k===k?{k,sens:-tri.sens}:{k,sens:k==='nom'?1:-1};rendre();return;}
    const b=e.target.closest('[data-a]');if(!b)return;
    const a=b.dataset.a,p=actif(false);
    if(a==='choisir'){D.actif=b.dataset.id;ecrire();edition=false;rendre();}
    else if(a==='renommer'){edition='nom';rendre();}
    else if(a==='ajouter'){edition='nouveau';rendre();}
    else if(a==='annuler'){edition=false;rendre();}
    else if(a==='effacer-jeu'&&p){
      if(!confirm('Remettre à zéro les statistiques de « '+nomJeu(b.dataset.id)+' » pour '+p.nom+' ?'))return;
      delete p.jeux[b.dataset.id];p.hist=p.hist.filter(h=>h.jeu!==b.dataset.id);ecrire();rendre();
    }
    else if(a==='effacer'&&p){
      if(!confirm('Effacer toutes les statistiques de '+p.nom+' ? Le profil est gardé, les compteurs repartent de zéro.'))return;
      p.jeux={};p.hist=[];p.cles=[];ecrire();rendre();
    }
    else if(a==='supprimer'&&p){
      if(!confirm('Supprimer le profil de '+p.nom+' et toutes ses statistiques ?'))return;
      delete D.liste[D.actif];D.actif=Object.keys(D.liste)[0]||null;ecrire();edition=false;rendre();
    }
  });
}
window.addEventListener('view',e=>{if(e.detail==='profil'){edition=false;rendre();}});
majNav();
if(vue&&!vue.hidden)rendre();

return {fin,duel,actif:()=>{const p=actif(false);return p?p.nom:null;},nomJeu,
  stats:jeu=>{const p=actif(false);return p&&p.jeux[jeu]?JSON.parse(JSON.stringify(p.jeux[jeu])):null;}};
})();
