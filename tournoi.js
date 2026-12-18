/* Tournoi d'une soirée : plusieurs parties, un ou plusieurs jeux, un tableau des scores tenu sur cet appareil.
   - Page #tournoi : créer le tournoi (joueurs, jeux, nombre de parties, barème), classement et programme.
   - Pendant une partie d'un jeu du site, un bouton « Tournoi » en bas de l'écran permet d'enregistrer le résultat.
   - Fin de partie repérée toute seule : par le message de fin affiché par le jeu (« Bob gagne. », « Partie nulle »…),
     ou plus précisément quand le jeu appelle Tournoi.signaler(). Le résultat est toujours présenté pour confirmation.
   - Tout est gardé dans localStorage (clé ludo-tournois), aucun serveur.

   Pour un jeu, à la fin d'une partie (une seule fois) :
     window.Tournoi&&Tournoi.signaler('quarto',{places:[{nom:'Vous'},{nom:'Ordinateur',ia:true}],gagnant:0,texte:'…'});
   places : les places du jeu dans l'ordre (nom, score facultatif, ia:true pour l'ordinateur) ;
   gagnant : indice de la place gagnante, -1 pour une partie nulle ; scoreBas:true si le plus petit score gagne.
   Les places humaines sont attribuées dans l'ordre aux joueurs de la partie du tournoi (le premier = « Vous »). */
window.Tournoi=(()=>{
const CLE='ludo-tournois';
const vide=()=>({actif:null,liste:[],auto:true});
const lire=()=>{try{const d=JSON.parse(localStorage.getItem(CLE));return d&&Array.isArray(d.liste)?d:vide();}catch(e){return vide();}};
let D=lire();
function sauver(){try{localStorage.setItem(CLE,JSON.stringify(D));}catch(e){}majTout();}
window.addEventListener('storage',e=>{if(e.key===CLE){D=lire();majTout();}});

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const norm=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ').replace(/\s+/g,' ').trim();
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const $=id=>document.getElementById(id);
const fmt=n=>String(Math.round(n*10)/10).replace('.',',');
const pl=(n,un,plus)=>n+' '+(n>1||n===0?plus:un);

/* ---------- catalogue des jeux (lu par navigation.js sur l'étagère) ---------- */
const PAS_JEU=['accueil','parties','tournoi'];
const cat=()=>(window.LUDO_CATALOGUE||[]).filter(g=>!PAS_JEU.includes(g.id));
function jeuDe(id){
  if(String(id).startsWith('libre:'))return {id,name:id.slice(6),alias:'',libre:true,min:1,max:99,sub:'hors du site'};
  return cat().find(g=>g.id===id)||{id,name:id,alias:'',min:1,max:99,sub:''};
}
const nomJeu=id=>{const g=jeuDe(id);return g.alias&&g.alias!==g.name?g.alias:g.name;};
const vueJeu=()=>{const h=location.hash.slice(1).split('/')[0];return cat().some(g=>g.id===h)?h:null;};

/* ---------- données ---------- */
const actif=()=>D.liste.find(t=>t.id===D.actif)||null;
const enCours=()=>{const T=actif();return T&&!T.fini?T:null;};
const joueur=(T,id)=>T.joueurs.find(j=>j.id===id)||{id,nom:'?'};
const numero=(T,p)=>T.parties.indexOf(p)+1;
const prochaine=(T,jeu)=>T.parties.find(p=>!p.res&&(!jeu||p.jeu===jeu))||null;

/* joueurs d'une partie : tout le monde si le jeu le permet (jeux en solo : chacun son tour, on compare les scores),
   sinon ceux qui ont le moins joué, en tournant */
function designer(T,jeu,charge){
  const g=jeuDe(jeu),n=T.joueurs.length;
  const k=g.max<=1||g.max>=n?n:Math.max(Math.min(g.max,n),Math.min(g.min,n));
  if(k>=n)return T.joueurs.map(j=>j.id);
  const ordre=T.joueurs.map((j,i)=>({id:j.id,i,c:charge[j.id]||0}));
  ordre.sort((a,b)=>a.c-b.c||a.i-b.i);
  const choisis=ordre.slice(0,k).map(o=>o.id);
  for(const id of choisis)charge[id]=(charge[id]||0)+1;
  /* rotation : celui qui a le moins joué passe en dernier dans la liste de places, pour varier qui commence */
  return T.joueurs.map(j=>j.id).filter(id=>choisis.includes(id));
}
function charges(T){const c={};for(const p of T.parties)for(const id of p.participants)c[id]=(c[id]||0)+1;return c;}

/* points d'une partie selon le barème
   - victoires : 3 au vainqueur, 1 à chacun en cas d'égalité, 0 sinon
   - classement : 1 point par adversaire battu, ½ par égalité (contre l'ordinateur : l'ordinateur compte comme adversaire) */
function points(T,p){
  const r=p.res;if(!r)return null;
  const ids=p.participants,o={};
  const premiers=ids.filter(b=>r.rangs[b]===1).length;
  for(const a of ids){
    const ra=r.rangs[a];
    if(T.bareme==='victoires')o[a]=ra===1?(r.nul||premiers>1?1:3):0;
    else if(ids.length===1)o[a]=ra===1?(r.nul?.5:1):0;
    else{let s=0;for(const b of ids)if(b!==a){if(r.rangs[b]>ra)s++;else if(r.rangs[b]===ra)s+=.5;}o[a]=s;}
  }
  return o;
}
const gagne=(p,id)=>{const r=p.res;if(!r||r.nul||r.rangs[id]!==1)return false;return p.participants.filter(b=>r.rangs[b]===1).length===1;};

function classement(T){
  const L=T.joueurs.map(j=>({j,pts:0,v:0,n:0,jeux:{}}));
  const ligne=id=>L.find(x=>x.j.id===id);
  for(const p of T.parties){
    const o=points(T,p);if(!o)continue;
    for(const id of p.participants){const x=ligne(id);if(!x)continue;x.pts+=o[id];x.n++;if(gagne(p,id))x.v++;x.jeux[p.jeu]=(x.jeux[p.jeu]||0)+o[id];}
  }
  L.sort((a,b)=>b.pts-a.pts||b.v-a.v||a.n-b.n||a.j.nom.localeCompare(b.j.nom));
  let rang=0;L.forEach((x,i)=>{if(!i||x.pts!==L[i-1].pts||x.v!==L[i-1].v)rang=i+1;x.rang=rang;});
  return L;
}
function resume(T,p){
  const r=p.res;if(!r)return '';
  const ids=p.participants,nom=id=>joueur(T,id).nom;
  const sc=id=>r.scores&&r.scores[id]!=null&&r.scores[id]!==''?' ('+r.scores[id]+')':'';
  if(ids.length===1){const id=ids[0];return nom(id)+(r.nul?' : partie nulle':r.rangs[id]===1?' gagne':' perd')+sc(id);}
  if(r.nul||ids.every(id=>r.rangs[id]===1))return 'Égalité entre '+ids.map(id=>nom(id)+sc(id)).join(', ');
  const tri=[...ids].sort((a,b)=>r.rangs[a]-r.rangs[b]);
  const g=tri.filter(id=>r.rangs[id]===1);
  if(ids.length===2)return g.map(nom).join(' et ')+' gagne'+(sc(tri[0])||sc(tri[1])?' · '+tri.map(id=>nom(id)+sc(id).replace(/[()]/g,' ').trimEnd()).join(' – '):'');
  return tri.map(id=>r.rangs[id]+'. '+nom(id)+sc(id)).join(' · ');
}

/* ---------- styles ---------- */
const css=document.createElement('style');
css.textContent=`
.ltn{background:#7a4a12}
.tn{display:grid;gap:22px}
.tn h2{font-size:26px;margin:0 0 10px}
.tn h3{font-size:19px;margin:0 0 8px}
.tn-carte{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px 18px}
.tn-deux{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px;align-items:start}
.tn label.tn-c{display:grid;gap:4px;font-weight:800;font-size:14px;color:var(--mut)}
.tn input:not([type=checkbox]):not([type=radio]),.tn select,.tn-dlg input:not([type=checkbox]):not([type=radio]),.tn-dlg select{font:inherit;font-size:16px;min-height:44px;border-radius:10px;border:2px solid var(--line);background:var(--bg);color:var(--ink);padding:6px 10px;width:100%}
.tn-mut{color:var(--mut);font-size:14px;margin:0}
.tn-err{color:#c8102e;font-weight:700;margin:6px 0 0;font-size:14px}
.tn-err:empty{display:none}
.tn-tete{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;justify-content:space-between}
.tn-tete h2{margin:0}
.tn-act{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.tn-l a.btn{text-decoration:none;display:inline-flex;align-items:center}
.tn-act .btn,.tn-l .btn{padding:6px 14px;min-height:40px;font-size:14px}
.tn-noms{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:4px 0 8px}
.tn-jeux{display:grid;gap:6px;max-height:420px;overflow:auto;padding:4px 2px;margin:8px 0}
.tn-j{display:flex;align-items:center;gap:10px;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:6px 10px}
.tn-j.on{border-color:#b9772c;box-shadow:inset 4px 0 0 #b9772c}
.tn-j label{flex:1;display:flex;align-items:center;gap:10px;cursor:pointer;min-height:36px}
.tn-j label span{display:grid;line-height:1.2}
.tn-j label small{color:var(--mut);font-size:12.5px}
.tn-j input[type=checkbox]{width:22px;height:22px;accent-color:#b9772c;flex:none}
.tn-j .tn-nb{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--mut);font-weight:700;white-space:nowrap}
.tn .tn-j .tn-nb input{width:64px;min-height:36px;padding:2px 6px;text-align:center}
.tn-j:not(.on) .tn-nb{visibility:hidden}
.tn-j[hidden]{display:none}
.tn-sel{font-weight:800;font-size:14px;color:#b9772c;margin:0}
.tn-tab{width:100%;border-collapse:collapse;font-size:16px}
.tn-tab th,.tn-tab td{padding:8px 8px;border-bottom:1px solid var(--line);text-align:center;white-space:nowrap}
.tn-tab th{font-size:13px;color:var(--mut);font-weight:800}
.tn-tab th.tn-jt{max-width:110px;white-space:normal;line-height:1.15}
.tn-tab td.tn-nom,.tn-tab th.tn-nom{text-align:left;font-weight:800;white-space:normal}
.tn-tab td.tn-pts{font:800 22px/1 "Baloo 2",sans-serif}
.tn-tab tr.tn-1 td{background:light-dark(#fff3dc,#33260f)}
.tn-tab td.tn-r{font-weight:800;color:var(--mut)}
.tn-tab tr.tn-1 td.tn-r{color:#b9772c}
.tn-scroll{overflow-x:auto}
.tn-podium{display:flex;justify-content:center;align-items:flex-end;gap:10px;margin:8px 0 16px}
.tn-podium div{display:grid;justify-items:center;gap:4px;min-width:90px}
.tn-podium b{font:800 18px/1.1 "Baloo 2",sans-serif;text-align:center}
.tn-podium i{display:grid;place-items:end center;width:100%;border-radius:10px 10px 0 0;font:800 28px/1 "Baloo 2",sans-serif;font-style:normal;color:#fff;padding-bottom:8px}
.tn-liste{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.tn-l{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.tn-l .tn-q{flex:1 1 220px;min-width:0}
.tn-l .tn-q b{display:block;font-weight:800}
.tn-l .tn-q small{display:block;color:var(--mut);font-size:13.5px}
.tn-l.fait{opacity:.92}
.tn-l.fait .tn-q small.tn-res{color:var(--ink);font-weight:700}
.tn-l.suiv{border-color:#b9772c;box-shadow:inset 4px 0 0 #b9772c}
.tn-num{font:800 18px/1 "Baloo 2",sans-serif;color:var(--mut);min-width:28px}
.tn-pas{display:inline-block;font-size:12px;font-weight:800;padding:1px 9px;border-radius:999px;background:#b9772c;color:#fff;margin-left:6px;vertical-align:1px}
.tn-lien{border:0;background:none;color:var(--mut);font:700 13px Nunito,sans-serif;cursor:pointer;text-decoration:underline;min-height:32px;padding:0 4px}
.tn-grand:fullscreen{background:var(--bg);padding:4vh 5vw;overflow:auto;display:flex;flex-direction:column;justify-content:center}
.tn-grand:fullscreen .tn-tab{font-size:clamp(18px,2.6vw,34px)}
.tn-grand:fullscreen .tn-tab td.tn-pts{font-size:clamp(26px,3.6vw,52px)}
.tn-grand:fullscreen h2{font-size:clamp(30px,4vw,60px);text-align:center}
.tn-grand:fullscreen .tn-noplein{display:none}
.tn-nav{position:relative;text-decoration:none}
.tn-pastille{position:absolute;top:4px;right:4px;width:10px;height:10px;border-radius:50%;background:#e09a3e;box-shadow:0 0 0 2px var(--bg)}
.tn-pastille[hidden]{display:none}
@media(max-width:1000px){.tn-nav-t{display:none}}
/* bouton pendant une partie */
.tn-bar{position:fixed;left:max(10px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));z-index:60;display:flex;align-items:center;gap:6px;max-width:calc(100vw - 20px);
  background:#7a4a12;color:#fff;border-radius:999px;padding:4px 4px 4px 12px;box-shadow:0 6px 18px #0005;font:700 14px/1.2 Nunito,sans-serif}
.tn-bar[hidden]{display:none}
.tn-bar svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.tn-bar .tn-bt{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.tn-bar button{border:0;border-radius:999px;background:#fff;color:#5a3509;font:800 14px Nunito,sans-serif;min-height:34px;padding:4px 12px;cursor:pointer;white-space:nowrap}
.tn-bar button.tn-x{background:transparent;color:#fff;padding:4px 8px;font-size:18px;line-height:1}
.tn-bar.flash{animation:tn-flash 1s ease-in-out 3}
@keyframes tn-flash{50%{box-shadow:0 0 0 6px #e09a3e,0 6px 18px #0005}}
.tn-bar.mini .tn-bt,.tn-bar.mini .tn-x{display:none}
.tn-bar.mini{padding:4px}
@media(max-width:600px){.tn-bar .tn-bt{display:none}.tn-bar{padding-left:8px}}
/* fenêtre de résultat */
.tn-dlg{border:0;border-radius:18px;padding:0;max-width:min(560px,calc(100vw - 20px));width:100%;background:var(--bg);color:var(--ink);box-shadow:0 20px 60px #0007}
.tn-dlg::backdrop{background:#0008}
.tn-dlg form{display:grid;gap:12px;padding:18px 18px 16px;max-height:calc(100dvh - 40px);overflow:auto}
.tn-dlg h2{font-size:24px;margin:0}
.tn-dlg .tn-vu{background:light-dark(#fff3dc,#33260f);border-radius:10px;padding:8px 12px;margin:0;font-size:14.5px}
.tn-qui{display:flex;flex-wrap:wrap;gap:6px}
.tn-qui label{display:flex;align-items:center;gap:6px;border:2px solid var(--line);border-radius:999px;padding:4px 12px 4px 8px;cursor:pointer;font-weight:700;font-size:15px;min-height:38px}
.tn-qui label:has(input:checked){border-color:#b9772c;background:light-dark(#fff3dc,#33260f)}
.tn-qui input{accent-color:#b9772c;width:18px;height:18px}
.tn-qui small{color:var(--mut);font-weight:800;font-size:12px}
.tn-vite{display:flex;flex-wrap:wrap;gap:6px}
.tn-vite button{border:2px solid var(--line);background:var(--panel);color:var(--ink);border-radius:999px;font:800 15px Nunito,sans-serif;min-height:42px;padding:4px 14px;cursor:pointer}
.tn-vite button[aria-pressed=true]{border-color:#b9772c;background:#b9772c;color:#fff}
.tn-rangs{width:100%;border-collapse:collapse}
.tn-rangs td,.tn-rangs th{padding:4px 4px;text-align:left;font-size:14px}
.tn-rangs th{color:var(--mut);font-weight:800}
.tn-rangs td:first-child{font-weight:800;font-size:16px}
.tn-dlg .tn-rangs select,.tn-dlg .tn-rangs input{min-height:40px;font-size:16px}
.tn-dlg .tn-rangs td:nth-child(2){width:110px}.tn-dlg .tn-rangs td:nth-child(3){width:120px}
.tn-chk{display:flex;align-items:center;gap:8px;font-size:14.5px;font-weight:700}
.tn-chk input{width:18px;height:18px;accent-color:#b9772c}
.tn-pied{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;align-items:center}
.tn-pied .tn-g{margin-right:auto}
@media(max-width:600px){.tn-carte{padding:14px 12px}.tn-tab th,.tn-tab td{padding:6px 5px}.tn-tab{font-size:15px}}
`;
document.head.append(css);

/* ---------- bouton « Tournoi » dans le bandeau ---------- */
const COUPE='<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0V4zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M9.5 17h5"/></svg>';
const lienNav=document.createElement('a');
lienNav.className='n-btn tn-nav';lienNav.href='#tournoi';
lienNav.innerHTML=COUPE+'<span class="tn-nav-t">Tournoi</span><i class="tn-pastille" hidden></i>';
{
  const w=document.querySelector('nav.top .wrap');
  if(w){const m=w.querySelector('.cp-nav')||w.querySelector('.n-min');m?w.insertBefore(lienNav,m):w.append(lienNav);}
}

/* ---------- page #tournoi ---------- */
const app=$('tn-app');
let brouillon=null; /* formulaire de création en cours : {nom,joueurs:[],jeux:{id:nb},ordre,bareme,filtre} */

function nouveauBrouillon(){
  const d=new Date();
  const jour=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  const der=D.liste.length?D.liste[D.liste.length-1]:null;
  return {nom:'Soirée jeux du '+jour,joueurs:der?der.joueurs.map(j=>j.nom):['','','',''],jeux:{},libres:[],ordre:'alterne',bareme:'victoires',filtre:''};
}

function rendre(){
  if(!app)return;
  const T=actif();
  if(!T){rendreCreation();return;}
  rendreTournoi(T);
}

function rendreCreation(){
  if(!brouillon)brouillon=nouveauBrouillon();
  const B=brouillon;
  while(B.joueurs.length<2)B.joueurs.push('');
  const jeux=cat().slice().sort((a,b)=>nomJeu(a.id).localeCompare(nomJeu(b.id),'fr'));
  const anciens=D.liste.slice().reverse();
  app.innerHTML=`<div class="tn">
  <div class="tn-carte"><form id="tn-f" autocomplete="off">
    <h2>Nouveau tournoi</h2>
    <div class="tn-deux">
      <div>
        <label class="tn-c">Nom du tournoi<input name="nom" maxlength="60" value="${esc(B.nom)}"></label>
        <h3 style="margin-top:16px">Joueurs</h3>
        <p class="tn-mut">Dans les jeux contre l’ordinateur, le premier joueur de la partie prend la place « Vous ».</p>
        <div class="tn-noms">${B.joueurs.map((n,i)=>`<input data-j="${i}" maxlength="24" placeholder="Joueur ${i+1}" value="${esc(n)}" aria-label="Joueur ${i+1}">`).join('')}</div>
        <div class="tn-act"><button type="button" class="btn alt" id="tn-plus" ${B.joueurs.length>=16?'disabled':''}>Ajouter un joueur</button>${B.joueurs.length>2?'<button type="button" class="tn-lien" id="tn-moins">Retirer le dernier</button>':''}</div>
        <h3 style="margin-top:16px">Barème</h3>
        <label class="tn-c">Points par partie<select name="bareme">
          <option value="victoires"${B.bareme==='victoires'?' selected':''}>Victoire 3 points, égalité 1, défaite 0</option>
          <option value="classement"${B.bareme==='classement'?' selected':''}>Au classement : 1 point par adversaire battu</option>
        </select></label>
        <label class="tn-c" style="margin-top:10px">Ordre des parties<select name="ordre">
          <option value="alterne"${B.ordre==='alterne'?' selected':''}>En alternant les jeux</option>
          <option value="suite"${B.ordre==='suite'?' selected':''}>Jeu par jeu</option>
        </select></label>
      </div>
      <div>
        <h3>Jeux de la soirée</h3>
        <p class="tn-sel" id="tn-sel"></p>
        <input type="search" id="tn-filtre" placeholder="Chercher un jeu…" value="${esc(B.filtre)}" aria-label="Chercher un jeu">
        <div class="tn-jeux" id="tn-jeux">${[...B.libres.map(n=>({id:'libre:'+n,name:n,sub:'hors du site',libre:true})),...jeux].map(g=>{
          const nb=B.jeux[g.id]||0,id='tn-c-'+g.id.replace(/[^a-z0-9]/gi,'_');
          return `<div class="tn-j${nb?' on':''}" data-id="${esc(g.id)}" data-h="${esc(norm(g.name+' '+(g.alias||'')+' '+(g.kw||'')))}">
            <label for="${id}"><input type="checkbox" id="${id}" ${nb?'checked':''}><span><b>${esc(nomJeu(g.id))}</b><small>${esc(g.alias&&g.alias!==g.name?g.name+' · ':'')}${esc(g.sub||'')}</small></span></label>
            <span class="tn-nb"><input type="number" min="1" max="30" value="${nb||1}" aria-label="Nombre de parties">partie(s)</span></div>`;}).join('')}</div>
        <div class="tn-act"><input id="tn-libre" maxlength="40" placeholder="Autre jeu (sur la table)" style="flex:1 1 160px;width:auto"><button type="button" class="btn alt" id="tn-libre-b">Ajouter</button></div>
        <p class="tn-mut" style="margin-top:6px">Un jeu de la maison, un jeu de cartes sur la table : ajoutez-le et notez ses résultats à la main.</p>
      </div>
    </div>
    <p class="tn-err" id="tn-err"></p>
    <div class="tn-act" style="justify-content:flex-end;margin-top:6px"><button class="btn" type="submit">Lancer le tournoi</button></div>
  </form></div>
  ${anciens.length?`<div class="tn-carte"><h2>Tournois précédents</h2><ul class="tn-liste">${anciens.map(t=>{const c=classement(t),g=c[0];
    return `<li class="tn-l"><span class="tn-q"><b>${esc(t.nom)}</b><small>${new Date(t.cree).toLocaleDateString('fr-FR')} · ${pl(t.parties.filter(p=>p.res).length,'partie jouée','parties jouées')}${g&&g.pts?' · en tête : '+esc(g.j.nom):''}${t.fini?'':' · pas terminé'}</small></span>
      <span class="tn-act"><button type="button" class="btn alt" data-ouvrir="${t.id}">Ouvrir</button><button type="button" class="tn-lien" data-suppr="${t.id}">Supprimer</button></span></li>`;}).join('')}</ul></div>`:''}
  </div>`;
  const f=$('tn-f');
  const lireForm=()=>{B.nom=f.nom.value;B.bareme=f.bareme.value;B.ordre=f.ordre.value;
    for(const i of f.querySelectorAll('[data-j]'))B.joueurs[+i.dataset.j]=i.value;
    for(const r of f.querySelectorAll('.tn-j')){const c=r.querySelector('input[type=checkbox]'),n=r.querySelector('.tn-nb input');
      if(c.checked)B.jeux[r.dataset.id]=Math.max(1,Math.min(30,+n.value||1));else delete B.jeux[r.dataset.id];}};
  const compte=()=>{const ids=Object.keys(B.jeux),n=ids.reduce((s,k)=>s+B.jeux[k],0);
    $('tn-sel').textContent=ids.length?pl(ids.length,'jeu choisi','jeux choisis')+', '+pl(n,'partie','parties')+' en tout':'Cochez un ou plusieurs jeux.';};
  const filtrer=()=>{const w=norm($('tn-filtre').value).split(' ').filter(Boolean);
    for(const r of f.querySelectorAll('.tn-j'))r.hidden=!(B.jeux[r.dataset.id]||w.every(x=>r.dataset.h.includes(x)));};
  f.addEventListener('input',e=>{lireForm();
    if(e.target.closest('.tn-j'))e.target.closest('.tn-j').classList.toggle('on',e.target.closest('.tn-j').querySelector('input[type=checkbox]').checked);
    if(e.target.id==='tn-filtre'){B.filtre=e.target.value;filtrer();}
    compte();});
  $('tn-plus').onclick=()=>{lireForm();B.joueurs.push('');rendre();const l=app.querySelectorAll('[data-j]');l[l.length-1].focus();};
  if($('tn-moins'))$('tn-moins').onclick=()=>{lireForm();B.joueurs.pop();rendre();};
  const libre=()=>{const v=$('tn-libre').value.trim().replace(/\s+/g,' ');if(!v)return;lireForm();
    if(!B.libres.includes(v))B.libres.unshift(v);B.jeux['libre:'+v]=B.jeux['libre:'+v]||1;rendre();};
  $('tn-libre-b').onclick=libre;
  $('tn-libre').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();libre();}});
  f.addEventListener('submit',e=>{e.preventDefault();lireForm();
    const noms=B.joueurs.map(n=>n.trim().replace(/\s+/g,' ')).filter(Boolean);
    const err=m=>{$('tn-err').textContent=m;};
    if(noms.length<2)return err('Il faut au moins deux joueurs.');
    if(new Set(noms.map(norm)).size!==noms.length)return err('Deux joueurs ont le même nom : ajoutez une initiale pour les distinguer.');
    const ids=Object.keys(B.jeux);
    if(!ids.length)return err('Choisissez au moins un jeu.');
    const trop=ids.filter(id=>jeuDe(id).min>noms.length);
    if(trop.length)return err(trop.map(nomJeu).join(', ')+' : il faut au moins '+jeuDe(trop[0]).min+' joueurs.');
    creer(B,noms,ids);
  });
  filtrer();compte();
  app.querySelectorAll('[data-ouvrir]').forEach(b=>b.onclick=()=>{D.actif=b.dataset.ouvrir;sauver();});
  app.querySelectorAll('[data-suppr]').forEach(b=>b.onclick=()=>{
    const t=D.liste.find(x=>x.id===b.dataset.suppr);if(!t)return;
    if(!confirm('Supprimer le tournoi « '+t.nom+' » et ses résultats ?'))return;
    D.liste=D.liste.filter(x=>x!==t);sauver();});
}

function creer(B,noms,ids){
  const T={id:uid(),nom:B.nom.trim()||'Tournoi',cree:Date.now(),bareme:B.bareme,joueurs:noms.map(nom=>({id:uid(),nom})),parties:[],fini:false};
  /* programme : jeu par jeu, ou en alternant (une partie de chaque jeu à tour de rôle) */
  const file=[];
  if(B.ordre==='suite')for(const id of ids)for(let k=0;k<B.jeux[id];k++)file.push(id);
  else{const reste={...B.jeux};let encore=true;while(encore){encore=false;for(const id of ids)if(reste[id]>0){file.push(id);reste[id]--;encore=true;}}}
  const ch={};
  for(const jeu of file)T.parties.push({id:uid(),jeu,participants:designer(T,jeu,ch),res:null});
  D.liste.push(T);D.actif=T.id;brouillon=null;sauver();
  window.scrollTo(0,0);
}

function rendreTournoi(T){
  const C=classement(T),jeux=[...new Set(T.parties.map(p=>p.jeu))];
  const faites=T.parties.filter(p=>p.res).length,suiv=prochaine(T);
  const couleurs=['#d9a400','#9aa3ad','#b86b33'];
  const podium=T.fini&&C.length>1&&C[0].pts>0?`<div class="tn-podium">${[1,0,2].map(i=>C[i]?`<div><b>${esc(C[i].j.nom)}</b><i style="height:${[110,80,60][i]}px;background:${couleurs[C[i].rang-1]||'#888'}">${C[i].rang}</i></div>`:'').join('')}</div>`:'';
  app.innerHTML=`<div class="tn">
  <div class="tn-tete"><div><h2>${esc(T.nom)}</h2><p class="tn-mut">${esc(T.joueurs.map(j=>j.nom).join(', '))} · ${T.bareme==='victoires'?'victoire 3 pts, égalité 1':'1 point par adversaire battu'} · ${faites} / ${pl(T.parties.length,'partie','parties')}${T.fini?' · terminé':''}</p></div>
    <div class="tn-act">${T.fini?'<button type="button" class="btn alt" id="tn-rouvrir">Rouvrir</button>':'<button type="button" class="btn alt" id="tn-ajout">Ajouter une partie</button><button type="button" class="btn alt" id="tn-fin">Terminer le tournoi</button>'}<button type="button" class="btn alt" id="tn-autre">Nouveau tournoi</button></div></div>
  <div class="tn-carte tn-grand" id="tn-grand">
    <div class="tn-tete"><h2>${T.fini?'Classement final':'Classement'}</h2><button type="button" class="btn alt tn-noplein" id="tn-plein">Afficher en grand</button></div>
    ${podium}
    <div class="tn-scroll"><table class="tn-tab"><thead><tr><th>#</th><th class="tn-nom">Joueur</th><th>Points</th><th>Victoires</th><th>Parties</th>${jeux.length>1?jeux.map(j=>`<th class="tn-jt" title="Points gagnés à ce jeu">${esc(nomJeu(j))}</th>`).join(''):''}</tr></thead>
    <tbody>${C.map(x=>`<tr class="${x.rang===1&&x.pts>0?'tn-1':''}"><td class="tn-r">${x.rang}</td><td class="tn-nom">${esc(x.j.nom)}</td><td class="tn-pts">${fmt(x.pts)}</td><td>${x.v}</td><td>${x.n}</td>${jeux.length>1?jeux.map(j=>`<td>${x.jeux[j]!=null?fmt(x.jeux[j]):'–'}</td>`).join(''):''}</tr>`).join('')}</tbody></table></div>
  </div>
  <div class="tn-carte"><div class="tn-tete"><h2>Programme</h2>${!T.fini?`<label class="tn-chk tn-mut"><input type="checkbox" id="tn-auto" ${D.auto!==false?'checked':''}>Repérer la fin des parties dans les jeux</label>`:''}</div>
    <ul class="tn-liste">${T.parties.map(p=>{const n=numero(T,p),s=p===suiv&&!T.fini,g=jeuDe(p.jeu);
      return `<li class="tn-l${p.res?' fait':''}${s?' suiv':''}"><span class="tn-num">${n}</span><span class="tn-q"><b>${esc(nomJeu(p.jeu))}${s?'<span class="tn-pas">à jouer</span>':''}</b>
        <small>${esc(p.participants.map(id=>joueur(T,id).nom).join(' – '))}${g.max<=1&&p.participants.length>1?' · chacun son tour':''}</small>${p.res?`<small class="tn-res">${esc(resume(T,p))}</small>`:''}</span>
        <span class="tn-act">${!p.res&&!g.libre&&!T.fini?`<a class="btn${s?'':' alt'}" href="#${esc(p.jeu)}" data-jouer="${p.id}">Jouer</a>`:''}${!T.fini?`<button type="button" class="btn alt" data-res="${p.id}">${p.res?'Modifier':'Résultat'}</button>`:''}${!p.res&&!T.fini?`<button type="button" class="tn-lien" data-retirer="${p.id}">Retirer</button>`:''}</span></li>`;}).join('')}</ul>
    ${!T.parties.length?'<p class="tn-mut">Aucune partie au programme : ajoutez-en une.</p>':''}
  </div></div>`;
  const on=(id,f)=>{const b=$(id);if(b)b.onclick=f;};
  on('tn-autre',()=>{D.actif=null;sauver();});
  on('tn-fin',()=>{const r=T.parties.filter(p=>!p.res).length;
    if(r&&!confirm(pl(r,'partie n’a','parties n’ont')+' pas de résultat. Terminer quand même ? Elles seront retirées du programme.'))return;
    T.parties=T.parties.filter(p=>p.res);T.fini=true;sauver();});
  on('tn-rouvrir',()=>{T.fini=false;sauver();});
  on('tn-ajout',()=>dialogue(T,null,{nouvelle:true}));
  on('tn-plein',()=>{const g=$('tn-grand');const r=(g.requestFullscreen||g.webkitRequestFullscreen||(()=>{})).call(g);if(r&&r.catch)r.catch(()=>{});});
  const a=$('tn-auto');if(a)a.onchange=()=>{D.auto=a.checked;sauver();};
  app.querySelectorAll('[data-jouer]').forEach(b=>b.addEventListener('click',e=>{
    /* pas de nouveau rendu avant de partir : le lien disparaîtrait sous le clic */
    e.preventDefault();T.courante=b.dataset.jouer;try{localStorage.setItem(CLE,JSON.stringify(D));}catch(x){}
    location.hash=b.getAttribute('href');}));
  app.querySelectorAll('[data-res]').forEach(b=>b.onclick=()=>dialogue(T,T.parties.find(p=>p.id===b.dataset.res)));
  app.querySelectorAll('[data-retirer]').forEach(b=>b.onclick=()=>{T.parties=T.parties.filter(p=>p.id!==b.dataset.retirer);sauver();});
}

/* ---------- fenêtre « résultat d'une partie » ---------- */
let dlg=null;
function dialogue(T,p,o={}){
  if(!dlg){dlg=document.createElement('dialog');dlg.className='tn-dlg';document.body.append(dlg);
    dlg.addEventListener('close',()=>{dlg.innerHTML='';});
    dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});}
  /* dans un jeu en plein écran, la fenêtre doit être dans l'élément affiché */
  const fs=document.fullscreenElement||document.webkitFullscreenElement;
  if(fs&&!fs.contains(dlg))fs.append(dlg);else if(!fs&&dlg.parentElement!==document.body)document.body.append(dlg);
  const nouvelle=!p;
  const jeuInit=o.jeu||(p?p.jeu:(vueJeu()||(T.parties.length?T.parties[T.parties.length-1].jeu:cat()[0]&&cat()[0].id)));
  /* état de travail : copie, enregistrée seulement à la validation */
  const W={jeu:jeuInit,participants:p?[...p.participants]:designer(T,jeuInit,charges(T)),rangs:{},scores:{},nul:false,bas:false};
  if(p&&p.res){W.rangs={...p.res.rangs};W.scores={...(p.res.scores||{})};W.nul=!!p.res.nul;W.bas=!!p.res.bas;}
  if(o.pre){Object.assign(W.rangs,o.pre.rangs||{});Object.assign(W.scores,o.pre.scores||{});if(o.pre.nul)W.nul=true;if(o.pre.bas)W.bas=true;}
  const titre=nouvelle?'Ajouter une partie':'Partie '+numero(T,p)+' · '+nomJeu(p.jeu);
  const jeuxT=[...new Set(T.parties.map(x=>x.jeu))];
  const autres=cat().filter(g=>!jeuxT.includes(g.id)).sort((a,b)=>nomJeu(a.id).localeCompare(nomJeu(b.id),'fr'));
  function dessiner(){
    const ids=W.participants,n=ids.length,nom=id=>joueur(T,id).nom;
    const vite=n===1
      ?[['g','Gagnée'],['n','Nulle'],['p','Perdue']].map(([k,t])=>{const on=k==='g'?W.rangs[ids[0]]===1&&!W.nul:k==='n'?W.nul:W.rangs[ids[0]]===2;return `<button type="button" data-v="${k}" aria-pressed="${on}">${t}</button>`;}).join('')
      :ids.map(id=>{const on=!W.nul&&W.rangs[id]===1&&ids.every(b=>b===id||W.rangs[b]>1);return `<button type="button" data-g="${id}" aria-pressed="${on}">${esc(nom(id))} gagne</button>`;}).join('')+`<button type="button" data-v="n" aria-pressed="${W.nul}">Égalité</button>`;
    dlg.innerHTML=`<form method="dialog" id="tn-df">
      <h2>${esc(titre)}</h2>
      ${o.vu?`<p class="tn-vu">${o.vu}</p>`:''}
      ${nouvelle?`<label class="tn-c" style="display:grid;gap:4px;font-weight:800;font-size:14px;color:var(--mut)">Jeu<select id="tn-djeu">
        <optgroup label="Jeux du tournoi">${jeuxT.map(j=>`<option value="${esc(j)}"${j===W.jeu?' selected':''}>${esc(nomJeu(j))}</option>`).join('')}</optgroup>
        <optgroup label="Autres jeux">${autres.map(g=>`<option value="${esc(g.id)}"${g.id===W.jeu?' selected':''}>${esc(nomJeu(g.id))}</option>`).join('')}</optgroup></select></label>`:''}
      <div><p class="tn-mut" style="margin-bottom:6px">Joueurs de la partie${n>1?' (dans l’ordre des places du jeu)':''}</p>
        <div class="tn-qui">${T.joueurs.map(j=>{const i=ids.indexOf(j.id);return `<label><input type="checkbox" data-p="${j.id}" ${i>=0?'checked':''}>${esc(j.nom)}${i>=0&&n>1?` <small>place ${i+1}</small>`:''}</label>`;}).join('')}</div></div>
      ${n?`<div><p class="tn-mut" style="margin-bottom:6px">${n===1?'Contre l’ordinateur ou en solo : la partie est…':'Résultat'}</p><div class="tn-vite">${vite}</div></div>
      <table class="tn-rangs"><thead><tr><th>Joueur</th>${n>1?'<th>Place</th>':''}<th>Score (facultatif)</th></tr></thead><tbody>
      ${ids.map(id=>`<tr><td>${esc(nom(id))}</td>${n>1?`<td><select data-r="${id}" aria-label="Place de ${esc(nom(id))}"><option value="">–</option>${ids.map((_,k)=>`<option value="${k+1}"${W.rangs[id]===k+1?' selected':''}>${k+1}${k?'e':'er'}</option>`).join('')}</select></td>`:''}<td><input type="number" inputmode="decimal" step="any" data-s="${id}" value="${W.scores[id]??''}" aria-label="Score de ${esc(nom(id))}"></td></tr>`).join('')}
      </tbody></table>
      ${n>1?`<div class="tn-act"><button type="button" class="btn alt" id="tn-dsc" style="min-height:38px;padding:4px 12px;font-size:14px">Classer d’après les scores</button><label class="tn-chk"><input type="checkbox" id="tn-dbas" ${W.bas?'checked':''}>Le plus petit score gagne</label></div>`:''}`:'<p class="tn-err">Cochez au moins un joueur.</p>'}
      <p class="tn-err" id="tn-derr"></p>
      <div class="tn-pied">${p&&p.res?'<button type="button" class="tn-lien tn-g" id="tn-deff">Effacer le résultat</button>':'<a class="tn-lien tn-g" href="#tournoi" id="tn-dtab">Voir le tableau</a>'}
        <button type="button" class="btn alt" id="tn-dann">Annuler</button><button type="submit" class="btn">Enregistrer</button></div>
    </form>`;
    const F=$('tn-df');
    const lire=()=>{for(const s of F.querySelectorAll('[data-r]'))W.rangs[s.dataset.r]=s.value?+s.value:undefined;
      for(const s of F.querySelectorAll('[data-s]'))W.scores[s.dataset.s]=s.value===''?undefined:+s.value;
      const b=$('tn-dbas');if(b)W.bas=b.checked;};
    F.querySelectorAll('[data-p]').forEach(c=>c.onchange=()=>{lire();const id=c.dataset.p;
      if(c.checked){if(!W.participants.includes(id))W.participants.push(id);}else W.participants=W.participants.filter(x=>x!==id);dessiner();});
    F.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{lire();W.nul=false;for(const id of W.participants)W.rangs[id]=id===b.dataset.g?1:2;dessiner();});
    F.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{lire();const k=b.dataset.v,id0=W.participants[0];
      if(k==='n'){W.nul=true;for(const id of W.participants)W.rangs[id]=1;}else{W.nul=false;W.rangs[id0]=k==='g'?1:2;}dessiner();});
    F.querySelectorAll('[data-r]').forEach(s=>s.onchange=()=>{lire();W.nul=false;dessiner();});
    const dsc=$('tn-dsc');if(dsc)dsc.onclick=()=>{lire();const ids=W.participants;
      if(ids.some(id=>typeof W.scores[id]!=='number'||isNaN(W.scores[id]))){$('tn-derr').textContent='Notez le score de chaque joueur.';return;}
      const v=id=>W.bas?-W.scores[id]:W.scores[id];
      for(const id of ids)W.rangs[id]=1+ids.filter(b=>v(b)>v(id)).length;
      W.nul=ids.every(id=>W.rangs[id]===1);dessiner();};
    const dj=$('tn-djeu');if(dj)dj.onchange=()=>{lire();W.jeu=dj.value;W.participants=designer(T,W.jeu,charges(T));dessiner();};
    $('tn-dann').onclick=()=>dlg.close();
    const eff=$('tn-deff');if(eff)eff.onclick=()=>{p.res=null;sauver();dlg.close();};
    const tab=$('tn-dtab');if(tab)tab.onclick=()=>dlg.close();
    F.addEventListener('submit',e=>{e.preventDefault();lire();
      const ids=W.participants,err=m=>{$('tn-derr').textContent=m;};
      if(!ids.length)return err('Cochez au moins un joueur.');
      if(ids.some(id=>!W.rangs[id]))return err(ids.length===1?'Choisissez : gagnée, nulle ou perdue.':'Choisissez le vainqueur, ou la place de chaque joueur.');
      if(ids.length>1&&!ids.some(id=>W.rangs[id]===1))return err('Il faut au moins un joueur à la 1re place.');
      const res={rangs:{},scores:{},nul:ids.length===1?W.nul:ids.every(id=>W.rangs[id]===1),bas:W.bas,quand:Date.now()};
      for(const id of ids){res.rangs[id]=ids.length===1&&W.nul?1:W.rangs[id];if(typeof W.scores[id]==='number'&&!isNaN(W.scores[id]))res.scores[id]=W.scores[id];}
      let q=p;
      if(!q){q={id:uid(),jeu:W.jeu,participants:[],res:null};
        /* une partie ajoutée va en fin de programme */
        T.parties.push(q);}
      q.participants=[...ids];q.res=res;
      if(T.courante===q.id)T.courante=null;
      sauver();dlg.close();
      if(o.apres)o.apres(q);
    });
  }
  dessiner();
  if(!dlg.open){try{dlg.showModal();}catch(e){dlg.setAttribute('open','');}}
}

/* ---------- pendant une partie : bouton du tournoi et fin de partie repérée ---------- */
const bar=document.createElement('div');
bar.className='tn-bar';bar.hidden=true;bar.setAttribute('role','region');bar.setAttribute('aria-label','Tournoi');
bar.innerHTML=COUPE+'<span class="tn-bt"></span><button type="button" class="tn-b"></button><button type="button" class="tn-x" title="Réduire" aria-label="Réduire">×</button>';
document.body.append(bar);
const cachees={};
function cible(T,jeu){
  const c=T.parties.find(p=>p.id===T.courante&&!p.res&&p.jeu===jeu);
  return c||prochaine(T,jeu);
}
function majBar(){
  const T=enCours(),jeu=vueJeu();
  if(!T||!jeu){bar.hidden=true;return;}
  const p=cible(T,jeu),faites=T.parties.filter(x=>x.res).length;
  bar.hidden=false;
  bar.classList.toggle('mini',!!cachees[jeu]);
  bar.querySelector('.tn-bt').textContent=p?T.nom+' · partie '+numero(T,p)+'/'+T.parties.length+' : '+p.participants.map(id=>joueur(T,id).nom).join(' – ')
    :T.nom+' · '+faites+'/'+T.parties.length+' · hors programme';
  bar.querySelector('.tn-b').textContent=cachees[jeu]?(p?'Partie '+numero(T,p):'Tournoi'):(p?'Résultat':'Compter cette partie');
  placer();
}
function placer(){
  const fs=document.fullscreenElement||document.webkitFullscreenElement;
  const hote=fs||document.body;
  if(bar.parentElement!==hote)hote.append(bar);
}
bar.querySelector('.tn-x').onclick=()=>{const j=vueJeu();if(j)cachees[j]=1;majBar();};
bar.querySelector('.tn-b').onclick=()=>{
  const T=enCours(),jeu=vueJeu();if(!T||!jeu)return;
  if(cachees[jeu]){delete cachees[jeu];majBar();}
  const p=cible(T,jeu);
  p?dialogue(T,p):dialogue(T,null,{jeu,nouvelle:true});
};

/* fin de partie : message affiché par le jeu */
const FIN=/(partie (gagnée|perdue|nulle|terminée|finie)|la partie est nulle|match nul|vous gagnez|gagnez la partie|\bgagnent?\b|remporte|échec et mat|égalité|pat :|a coulé toute|flotte adverse est coulée)/i;
const PAS_FIN=/(donne|manche|pli|levée|au tour|à vous de jouer|réfléchit)/i;
const STAT='[class*="status"],[id*="status"],[class*="msg"],[id*="msg"],.big,.d-big,[class*="-ov"] h2,[class*="-ov"] h3,[class*="over"] h2,[class*="over"] h3,[id$="-ot"]';
const visible=e=>!e.closest('[hidden]')&&e.getClientRects().length>0;
function texteFin(a){
  for(const e of a.querySelectorAll(STAT)){
    if(!visible(e)||e.closest('.tn-bar,.tn-dlg'))continue;
    const t=e.textContent.replace(/\s+/g,' ').trim();
    if(t.length>220)continue;
    if(FIN.test(t)&&(!PAS_FIN.test(t)||/partie/i.test(t)))return t;
  }
  return null;
}
/* qui a gagné, d'après le texte : un nom, « Vous », une couleur ou une place */
function lireTexte(t){
  if(/vous gagnez|partie gagnée|vous avez gagné/i.test(t))return {nom:'vous'};
  if(/partie perdue|vous perdez|vous avez perdu/i.test(t))return {perdu:true};
  const m=t.match(/(?:^|[.!?:]\s*)([^.!?:]{1,40}?)\s+(?:gagnent|gagne|remporte)\b/i);
  if(m)return {nom:m[1]};
  if(/égalit|nulle|match nul|pat :/i.test(t))return {nul:true};
  return {};
}
const PLACES={blancs:0,blanc:0,sud:0,corail:0,rouge:0,noirs:1,noir:1,nord:1,sable:1,vert:1};
function placeDuNom(T,ids,nom){
  let n=norm(nom).replace(/^(quarto|bravo|victoire|echec et mat|mat)\s*/,'').replace(/^(les|le|la|l)\s+/,'');
  const i=ids.findIndex(id=>norm(joueur(T,id).nom)===n);if(i>=0)return i;
  const j=ids.findIndex(id=>n.split(' ').includes(norm(joueur(T,id).nom)));if(j>=0)return j;
  if(n==='vous')return 0;
  if(/ordinateur|\bordi\b|^ia$/.test(n))return 'ia';
  const k=n.match(/joueur (\d+)/);if(k)return +k[1]-1;
  if(n in PLACES)return PLACES[n];
  return -1;
}
function preDuTexte(T,p,t){
  const ids=p.participants,r=lireTexte(t),pre={rangs:{}};
  if(r.nul){pre.nul=true;for(const id of ids)pre.rangs[id]=1;return pre;}
  if(r.perdu){if(ids.length===1)pre.rangs[ids[0]]=2;return pre;}
  if(r.nom!=null){
    const i=placeDuNom(T,ids,r.nom);
    if(i==='ia'){if(ids.length===1)pre.rangs[ids[0]]=2;}
    else if(i>=0&&i<ids.length)for(const [k,id] of ids.entries())pre.rangs[id]=k===i?1:2;
  }
  return pre;
}
let vuFin=null,armee=false,dernierSignal=0,minuteur=0,obs=null,observee=null;
function surveiller(){
  const T=enCours(),jeu=vueJeu();
  const a=jeu&&document.querySelector('#v-'+CSS.escape(jeu)+' .band.play>.wrap>[id$="-app"]');
  if(!T||!a||D.auto===false){if(obs){obs.disconnect();obs=null;observee=null;}return;}
  if(observee===a)return;
  if(obs)obs.disconnect();
  observee=a;vuFin=texteFin(a);armee=!vuFin;
  obs=new MutationObserver(()=>{clearTimeout(minuteur);minuteur=setTimeout(verifierFin,500);});
  obs.observe(a,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','class']});
}
function verifierFin(){
  const T=enCours(),jeu=vueJeu();if(!T||!jeu||!observee)return;
  const t=texteFin(observee);
  if(!t){vuFin=null;armee=true;return;}
  if(!armee||t===vuFin)return;
  vuFin=t;armee=false;
  if(Date.now()-dernierSignal<3000)return;
  if(dlg&&dlg.open)return;
  const p=cible(T,jeu);
  if(!p){bar.classList.remove('flash');void bar.offsetWidth;bar.classList.add('flash');return;}
  dialogue(T,p,{vu:'Partie terminée : « '+esc(t)+' »<br>Vérifiez le résultat puis enregistrez.',pre:preDuTexte(T,p,t)});
}

/* fin de partie annoncée par le jeu lui-même (plus précis que le texte) */
function signaler(jeu,r={}){
  const T=enCours();if(!T||D.auto===false)return;
  if(vueJeu()!==jeu)return;
  dernierSignal=Date.now();vuFin=observee?texteFin(observee):null;armee=false;
  if(dlg&&dlg.open)return;
  const p=cible(T,jeu);
  if(!p){bar.classList.remove('flash');void bar.offsetWidth;bar.classList.add('flash');return;}
  const ids=p.participants,places=(r.places||[]).map((x,i)=>({...x,i}));
  const hum=places.filter(x=>!x.ia);
  const pid=x=>ids[hum.indexOf(x)];
  const pre={rangs:{},scores:{},bas:!!r.scoreBas};
  for(const x of hum)if(pid(x)!=null&&typeof x.score==='number')pre.scores[pid(x)]=x.score;
  const sc=places.every(x=>typeof x.score==='number');
  if(r.gagnant===-1){pre.nul=true;for(const id of ids)pre.rangs[id]=1;}
  else if(sc&&places.length>1){
    const v=x=>r.scoreBas?-x.score:x.score;
    for(const x of hum)if(pid(x)!=null)pre.rangs[pid(x)]=1+places.filter(y=>v(y)>v(x)).length;
    if(ids.length===1&&pre.rangs[ids[0]]>1)pre.rangs[ids[0]]=2;
    else if(ids.length>1){/* l'ordinateur devant : on garde l'ordre entre les joueurs du tournoi */
      const tri=[...ids].filter(id=>pre.rangs[id]).sort((a,b)=>pre.rangs[a]-pre.rangs[b]);let k=0;
      tri.forEach((id,i)=>{if(!i||pre.rangs[id]!==pre.rangs[tri[i-1]])k=i+1;pre.rangs[id]=k;});}
  }
  else if(typeof r.gagnant==='number'&&places[r.gagnant]){
    const g=places[r.gagnant];
    if(g.ia){if(ids.length===1)pre.rangs[ids[0]]=2;}
    else for(const x of hum)if(pid(x)!=null)pre.rangs[pid(x)]=x===g?1:2;
  }
  const texte=r.texte?'Partie terminée : « '+esc(r.texte)+' »':'Partie terminée.';
  dialogue(T,p,{vu:texte+'<br>Vérifiez le résultat puis enregistrez.',pre});
}

/* ---------- mises à jour ---------- */
function majTout(){
  const T=enCours();
  lienNav.querySelector('.tn-pastille').hidden=!T;
  lienNav.title=T?'Tournoi en cours : '+T.nom:'Organiser un tournoi pour la soirée';
  if(location.hash.slice(1).split('/')[0]==='tournoi')rendre();
  majBar();surveiller();
}
window.addEventListener('view',e=>{if(e.detail==='tournoi')rendre();setTimeout(()=>{majBar();surveiller();},0);});
document.addEventListener('fullscreenchange',placer);document.addEventListener('webkitfullscreenchange',placer);
majTout();
if(location.hash.slice(1).split('/')[0]==='tournoi')rendre();

return {signaler,actif:()=>enCours(),_lireTexte:lireTexte};
})();
