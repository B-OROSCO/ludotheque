{
/* L'Avenir en commun, mesure par mesure : un quiz sur le programme présidentiel 2027 de La France insoumise
   et un questionnaire d'adhésion. Pour chaque proposition : compléter le mot qui manque, lire le dossier
   (situation, but, limites, autres propositions, avec les sources), puis donner son avis sur cinq niveaux.
   À la fin, le score de compatibilité est la moyenne des avis, en pourcentage.
   Données chargées seulement quand on ouvre la fiche :
   - avenir-propositions.js (window.AVENIR_TXT) : les propositions, en texte simple ;
   - avenir-dossiers.js (window.AVENIR_DOSSIERS, window.AVENIR_SOURCES) : les dossiers et leurs sources.
   Les avis politiques sont des données sensibles : ils restent dans localStorage (ludo-avenir), rien n'est envoyé,
   et ils n'alimentent pas le profil du joueur. */
const root=document.getElementById('vn-app');
root.setAttribute('data-defile','');
const CLE='ludo-avenir';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const LIVRE='https://melenchon2027.fr/programme/livre/';
const AVIS=['Pas du tout d’accord','Plutôt pas d’accord','Partagé','Plutôt d’accord','Tout à fait d’accord'];
const COURT=['Pas du tout','Plutôt pas','Partagé','Plutôt','Tout à fait'];
const PARTIES={1:['Bifurcation écologique','#2f7d4f'],2:['Économie','#8a5a00'],3:['Sécurité sociale','#a03050'],
  4:['Savoirs, santé, frontières de l’humanité','#1f5f8b'],5:['6e République','#5b3a8c'],6:['Un monde ordonné','#0f6a6a']};
const NBS=[10,20,50,100,0];

let D=charger();
let CH=[],P=[],PAR={},pret=false,phase='cfg',S=null,vueBilan='seance',filtre='',message='';

function charger(){
  let d=null;try{d=JSON.parse(localStorage.getItem(CLE));}catch(e){}
  d=d&&typeof d==='object'?d:{};
  return {a:d.a||{},q:d.q||{},r:Object.assign({ch:null,n:10,avis:false,neuf:true,plie:false},d.r),s:d.s||null};
}
function garder(){try{localStorage.setItem(CLE,JSON.stringify(D));return true;}catch(e){return false;}}

/* ---------- données ---------- */
function script(src){return new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();ko(new Error(src));};document.head.appendChild(s);});}
function empreinte(t){let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193);}return (h>>>0).toString(36);}
/* texte : « # id|chemin|titre|icône|partie », « ## section|dossier », « - avant [bonne|fausse|fausse] après @dossier » */
function lireTexte(txt){
  let c=null,sec='',dos='';
  for(const l of txt.split('\n')){
    if(l.startsWith('# ')){const [id,url,nom,ico,pa]=l.slice(2).split('|');c={id,url:LIVRE+url,nom,ico,pa:+pa,p:[]};CH.push(c);}
    else if(l.startsWith('## ')){const k=l.lastIndexOf('|');sec=l.slice(3,k);dos=l.slice(k+1).trim();}
    else if(l.startsWith('- ')){
      const m=l.slice(2).match(/^(.*?)\[([^\]]+)\](.*?)(?: @(\w+))?$/);if(!m)continue;
      const rep=m[2].split('|'),x={c,sec,dos:m[4]||dos,av:m[1],ap:m[3],rep};
      x.txt=x.av+rep[0]+x.ap;x.id=c.id+'.'+empreinte(x.txt);
      if(PAR[x.id])continue;
      PAR[x.id]=x;P.push(x);c.p.push(x);
    }
  }
}
let enCours=null;
function preparer(){
  if(pret||enCours)return enCours;
  root.innerHTML=CSS+'<p class="vn-att">Chargement des propositions…</p>';
  enCours=Promise.all([window.AVENIR_TXT?0:script('avenir-propositions.js'),window.AVENIR_DOSSIERS?0:script('avenir-dossiers.js')]).then(()=>{
    lireTexte(window.AVENIR_TXT);pret=true;enCours=null;
    if(!Array.isArray(D.r.ch))D.r.ch=CH.map(c=>c.id);
    D.r.ch=D.r.ch.filter(id=>CH.some(c=>c.id===id));
    if(D.s){D.s.ids=D.s.ids.filter(id=>PAR[id]);if(!D.s.ids.length||D.s.k>=D.s.ids.length)D.s=null;}
    rendre();
  }).catch(()=>{enCours=null;root.innerHTML=CSS+'<p class="vn-att">Les propositions n’ont pas pu être chargées. Vérifiez votre connexion.</p><p><button class="btn" data-a="recharger">Réessayer</button></p>';});
  return enCours;
}

/* ---------- séance ---------- */
const melanger=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]];}return l;};
function dispo(){return P.filter(x=>D.r.ch.includes(x.c.id)&&!(D.r.neuf&&D.a[x.id]));}
function tirer(){
  /* un chapitre après l'autre, pour qu'une séance courte touche à plusieurs sujets */
  const l=dispo(),lots=melanger(CH.map(c=>melanger(l.filter(x=>x.c===c))).filter(x=>x.length));
  const n=D.r.n||l.length,out=[];
  for(let k=0;out.length<n&&lots.some(x=>x.length);k++){const x=lots[k%lots.length];if(x.length)out.push(x.shift().id);}
  return out;
}
function commencer(){
  const ids=tirer();if(!ids.length)return;
  D.s={ids,k:0,avis:D.r.avis,v:{},ordre:{},date:Date.now()};S=D.s;garder();phase='q';rendre();enHaut();
}
const mesure=()=>PAR[S.ids[S.k]];
const fait=x=>S.avis||S.v[x.id]!==undefined;
function repondre(i){
  const x=mesure();if(fait(x))return;
  const ok=i<0?null:S.ordre[x.id][i]===0;
  S.v[x.id]=i<0?-1:S.ordre[x.id][i];
  D.q[x.id]=ok?1:0;garder();rendre();
  const e=root.querySelector('.vn-verdict');if(e){e.focus({preventScroll:true});const b=e.getBoundingClientRect();if(b.top<60||b.bottom>innerHeight*.6)e.scrollIntoView({block:'start',behavior:doux()});}
}
const doux=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
let important=false;
function noter(v){  // v de 0 à 4, ou -1 : sans avis
  const x=mesure();if(!fait(x))return;
  D.a[x.id]=important&&v>=0?[v,1]:[v];
  suivante();
}
function suivante(){
  S.k++;important=false;
  if(S.k>=S.ids.length){finir();return;}
  garder();rendre();enHaut();
}
function finir(){
  S.fini=true;D.s=null;garder();phase='bilan';vueBilan='seance';
  if(window.Profil&&!S.avis)Profil.fin('avenir',null,{score:quizz(S.ids).bon});
  rendre();enHaut();
}
function enHaut(){
  const b=root.closest('.band.play');if(b)b.scrollTop=0;
  if(root.getBoundingClientRect().top<0)root.scrollIntoView({block:'start'});
}

/* ---------- score ---------- */
function score(ids){
  let s=0,w=0,n=0;const r=[0,0,0,0,0];let sans=0;
  for(const id of ids){const a=D.a[id];if(!a)continue;if(a[0]<0){sans++;continue;}
    const p=a[1]?2:1;s+=a[0]*p;w+=p;n++;r[a[0]]++;}
  return {n,sans,r,pc:w?Math.round(s/w*25):null};
}
function quizz(ids){let bon=0,n=0;for(const id of ids){if(D.q[id]===undefined)continue;n++;if(D.q[id])bon++;}return {bon,n};}

/* ---------- styles ---------- */
const CSS=`<style>
#vn-app [hidden]{display:none!important}
#vn-app{max-width:880px;margin:0 auto;--vn:light-dark(#3b4cc0,#9aa8ff);--vnf:light-dark(#e9ecff,#262c52)}
#vn-app a{color:var(--vn)}
.vn-att{padding:30px 0;color:var(--mut);font-weight:700}
.vn-h{font:800 22px/1.25 "Baloo 2",sans-serif;margin:4px 0 8px}
.vn-lab{font-weight:800;color:var(--mut);margin:18px 0 8px;font-size:15px}
.vn-intro{margin:0 0 6px;max-width:68ch}
.vn-mut{color:var(--mut);font-size:15px}
.vn-seg{display:flex;flex-wrap:wrap;gap:6px}
.vn-seg button,.vn-ch{border:2px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;padding:6px 14px;min-height:44px;font:800 15px/1.2 Nunito,sans-serif;cursor:pointer}
.vn-seg button.on{border-color:var(--vn);background:var(--vnf)}
.vn-pa{border-top:1px solid var(--line);padding:12px 0 10px}
.vn-pa-t{display:flex;align-items:center;gap:10px;justify-content:space-between;font-weight:800;margin-bottom:8px}
.vn-pa-t span::before{content:"";display:inline-block;width:11px;height:11px;border-radius:3px;background:var(--c);margin-right:8px}
.vn-lien{border:0;background:none;color:var(--vn);font:800 15px Nunito,sans-serif;text-decoration:underline;cursor:pointer;padding:8px 4px;min-height:40px}
.vn-chs{display:flex;flex-wrap:wrap;gap:6px}
.vn-ch{border-radius:12px;padding:7px 12px;text-align:left;display:flex;gap:8px;align-items:center;font-weight:700}
.vn-ch i{font-style:normal}.vn-ch small{color:var(--mut);font-weight:700;white-space:nowrap}
.vn-ch.on{border-color:var(--vn);background:var(--vnf)}
.vn-go{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin-top:14px;position:sticky;bottom:0;z-index:2;box-shadow:0 24px 0 var(--panel);padding:10px 0;background:var(--panel);border-top:1px solid var(--line)}
.vn-ban{border-radius:14px;padding:12px 14px;margin:0 0 14px;background:var(--vnf)}
.vn-ban p{margin:0 0 8px}.vn-ban .vn-l{display:flex;flex-wrap:wrap;gap:8px}
.vn-top{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin-bottom:8px;font-weight:800}
.vn-pill{border-radius:999px;padding:3px 12px;color:#fff;background:var(--c);font-size:14px}
.vn-cpt{color:var(--mut);font-size:15px;font-variant-numeric:tabular-nums}
.vn-top .vn-lien{margin-left:auto}
.vn-bar{height:8px;border-radius:5px;background:var(--line);overflow:hidden;margin:0 0 14px}
.vn-bar i{display:block;height:100%;background:var(--vn)}
.vn-sec{color:var(--mut);font-weight:700;font-size:15px;margin:0 0 4px}
.vn-q{font:800 clamp(21px,2.9vw,28px)/1.35 "Baloo 2",sans-serif;margin:0 0 14px;text-wrap:pretty}
.vn-trou{display:inline-block;min-width:3.2em;border-bottom:4px solid var(--vn);height:1em;vertical-align:-.12em}
.vn-q mark{background:var(--vnf);color:inherit;border-radius:6px;padding:0 .2em;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.vn-rs{display:grid;gap:8px}
.vn-r{display:flex;gap:12px;align-items:center;text-align:left;border:2px solid var(--line);border-radius:14px;background:var(--bg);color:var(--ink);padding:10px 14px;min-height:56px;font:700 17px/1.3 Nunito,sans-serif;cursor:pointer}
.vn-r b{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;border:2px solid var(--line);font:800 15px "Baloo 2",sans-serif}
.vn-r:hover{border-color:var(--vn)}
.vn-verdict{font-weight:800;margin:0 0 12px;outline:0;scroll-margin-top:12px}
.vn-dos{border:2px solid var(--line);border-radius:16px;background:var(--bg);padding:4px 16px;margin:0 0 6px}
.vn-dos>summary{cursor:pointer;font:800 18px/1.3 "Baloo 2",sans-serif;padding:10px 0}
.vn-dos h4{font:800 16px/1.3 Nunito,sans-serif;margin:14px 0 4px}
.vn-dos p,.vn-dos ul{margin:0;max-width:70ch;line-height:1.5}
.vn-dos ul{padding-left:20px}.vn-dos li{margin:4px 0}
.vn-dos sup{line-height:0}.vn-dos sup a{text-decoration:none;font-weight:800;padding:0 2px}
.vn-src{list-style:none;counter-reset:s;padding:0!important;font-size:14px;margin:4px 0 12px!important}
.vn-src li{margin:3px 0}
.vn-avis{position:sticky;bottom:0;z-index:2;background:var(--panel);border-top:1px solid var(--line);padding:10px 0;margin-top:14px;box-shadow:0 24px 0 var(--panel)}
.vn-avis p{margin:0 0 6px;font-weight:800}
.vn-ech{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.vn-ech button{border:2px solid var(--line);background:var(--bg);color:var(--ink);border-radius:12px;min-height:52px;padding:6px 4px;font:800 15px/1.15 Nunito,sans-serif;cursor:pointer}
.vn-ech button:hover{border-color:var(--vn)}
.vn-ech button.on{border-color:var(--vn);background:var(--vnf)}
.vn-sous{display:flex;flex-wrap:wrap;gap:2px 16px;align-items:center;margin-top:6px}
.vn-imp{display:inline-flex;gap:8px;align-items:center;font-weight:700;min-height:40px;cursor:pointer}
.vn-imp input{width:20px;height:20px;accent-color:var(--vn)}
#vn-app button:focus-visible,#vn-app summary:focus-visible,#vn-app input:focus-visible,#vn-app a:focus-visible{outline:3px solid var(--vn);outline-offset:2px}
.vn-sco{display:flex;flex-wrap:wrap;gap:6px 22px;align-items:center;margin:6px 0 12px}
.vn-pc{font:800 clamp(56px,12vw,84px)/1 "Baloo 2",sans-serif;color:var(--vn);font-variant-numeric:tabular-nums}
.vn-sco div{flex:1 1 280px}.vn-sco p{margin:0 0 4px}
.vn-jauges{display:grid;gap:10px;margin:8px 0 4px}
.vn-j{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;font-weight:700}
.vn-j span:nth-child(2){font-variant-numeric:tabular-nums}
.vn-j i{grid-column:1/-1;height:10px;border-radius:5px;background:var(--line);overflow:hidden;display:block}
.vn-j i::before{content:"";display:block;height:100%;width:var(--w);background:var(--vn);border-radius:5px}
.vn-j small{color:var(--mut);font-weight:700}
.vn-li{list-style:none;padding:0;margin:8px 0;display:grid;gap:0}
.vn-li li{border-top:1px solid var(--line);padding:10px 0}
.vn-li small{color:var(--mut);font-weight:700;display:block}
.vn-li .vn-ech{margin-top:6px;max-width:560px}.vn-li .vn-ech button{min-height:40px;font-size:13px}
.vn-act{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0 4px}
.vn-sel{font:700 16px Nunito,sans-serif;padding:8px 10px;border-radius:10px;border:2px solid var(--line);background:var(--bg);color:var(--ink);max-width:100%}
@media (max-width:640px){.vn-ech{gap:4px}.vn-ech button{font-size:13px;padding:4px 2px}.vn-dos{padding:2px 12px}.vn-avis{padding:6px 0 2px}.vn-avis p{margin:0 0 4px}.vn-ech button{min-height:46px}.vn-avis .vn-sous{margin-top:0;justify-content:space-between;gap:0 10px}.vn-imp{font-size:15px}}
</style>`;

/* ---------- écrans ---------- */
function rendre(){
  if(!pret)return;
  root.innerHTML=CSS+(phase==='cfg'?htmlCfg():phase==='q'?htmlQ():phase==='avis'?htmlAvis():htmlBilan());
}
const coul=c=>PARTIES[c.pa][1];
const pluriel=(n,m)=>n.toLocaleString('fr-FR')+' '+m+(n>1?'s':'');

function htmlCfg(){
  const notes=P.filter(x=>D.a[x.id]).length,t=score(P.map(x=>x.id)),n=dispo().length,nb=D.r.n?Math.min(D.r.n,n):n;
  let h='<h2 class="vn-h">Que pensez-vous du programme, mesure par mesure ?</h2>'+
    `<p class="vn-intro">Complétez chaque proposition, lisez d’où elle vient, ce qu’on lui oppose et ce que proposent les autres, puis donnez votre avis. À la fin, vos avis deviennent un score de compatibilité.</p>`;
  if(D.s)h+=`<div class="vn-ban"><p><b>Une séance est en cours</b> : ${pluriel(D.s.k,'mesure')} sur ${D.s.ids.length.toLocaleString('fr-FR')}.</p><div class="vn-l"><button class="btn" data-a="reprendre">Reprendre</button></div></div>`;
  h+=`<p class="vn-lab">Nombre de mesures</p><div class="vn-seg">${NBS.map(k=>`<button data-n="${k}" class="${D.r.n===k?'on':''}" aria-pressed="${D.r.n===k}">${k||'Toutes'}</button>`).join('')}</div>
  <p class="vn-lab">Déroulement</p><div class="vn-seg"><button data-m="0" class="${D.r.avis?'':'on'}" aria-pressed="${!D.r.avis}">Quiz puis avis</button><button data-m="1" class="${D.r.avis?'on':''}" aria-pressed="${D.r.avis}">Seulement mon avis</button></div>
  <label class="vn-imp" style="margin-top:8px"><input type="checkbox" data-neuf ${D.r.neuf?'checked':''}>Seulement les mesures que je n’ai pas encore notées</label>
  <p class="vn-lab">Thèmes</p>`;
  for(const pa in PARTIES){
    const l=CH.filter(c=>c.pa===+pa),tout=l.every(c=>D.r.ch.includes(c.id));
    h+=`<div class="vn-pa" style="--c:${PARTIES[pa][1]}"><div class="vn-pa-t"><span>${PARTIES[pa][0]}</span><button class="vn-lien" data-pa="${pa}">${tout?'Tout retirer':'Tout choisir'}</button></div><div class="vn-chs">`+
      l.map(c=>{const f=c.p.filter(x=>D.a[x.id]).length,on=D.r.ch.includes(c.id);
        return `<button class="vn-ch ${on?'on':''}" data-ch="${c.id}" aria-pressed="${on}"><i aria-hidden="true">${c.ico}</i><span>${esc(c.nom)} <small>${f?f+' / ':''}${c.p.length}</small></span></button>`;}).join('')+'</div></div>';
  }
  h+=`<div class="vn-go"><button class="btn" data-a="commencer" ${nb?'':'disabled'}>Commencer</button><span class="vn-mut">${nb?pluriel(nb,'mesure')+' à noter':D.r.ch.length?'Vous avez déjà noté toutes ces mesures.':'Choisissez au moins un thème.'}</span>`+
    (notes?`<button class="btn alt" data-a="total">Mon score${t.pc===null?'':' : '+t.pc+' %'}</button>`:'')+'</div>';
  return h;
}

function dossier(x){
  const d=window.AVENIR_DOSSIERS[x.dos],SRC=window.AVENIR_SOURCES,vus=[];
  const ref=t=>esc(t).replace(/\s?\{([\w-]+)\}/g,(m,k)=>{const s=SRC[k];if(!s)return '';let i=vus.indexOf(k);if(i<0)i=vus.push(k)-1;
    return `<sup><a href="${esc(s[1])}" target="_blank" rel="noopener" aria-label="Source : ${esc(s[0])}">[${i+1}]</a></sup>`;});
  let h=`<details class="vn-dos" ${D.r.plie?'':'open'}><summary>Dossier : ${esc(d?d.t:x.sec)}</summary>`;
  if(d){
    h+=`<h4>Où en est-on ?</h4><p>${ref(d.s)}</p><h4>Ce que vise le programme</h4><p>${ref(d.p)}</p><h4>Limites et critiques</h4><p>${ref(d.c)}</p>
    <h4>Ce que proposent d’autres</h4><ul>${d.a.map(a=>`<li>${ref(a)}</li>`).join('')}</ul>`;
  }
  h+=`<h4>Sources</h4><ul class="vn-src"><li>Proposition : <a href="${esc(x.c.url)}" target="_blank" rel="noopener">chapitre « ${esc(x.c.nom)} » du programme officiel</a></li>${vus.map((k,i)=>`<li>[${i+1}] <a href="${esc(SRC[k][1])}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a></li>`).join('')}</ul></details>`;
  return h;
}

function htmlQ(){
  const x=mesure(),f=fait(x),v=S.v[x.id],a=D.a[x.id];
  if(!S.avis&&!S.ordre[x.id]){S.ordre[x.id]=melanger([0,1,2]);garder();}
  let h=`<div class="vn-top" style="--c:${coul(x.c)}"><span class="vn-pill">${x.c.ico} ${esc(x.c.nom)}</span><span class="vn-cpt">${S.k+1} / ${S.ids.length}</span><button class="vn-lien" data-a="pause">Arrêter là</button></div>
  <div class="vn-bar"><i style="width:${S.k/S.ids.length*100}%"></i></div><p class="vn-sec">${esc(x.sec)}</p>`;
  if(!f){
    h+=`<p class="vn-q">${esc(x.av)}<span class="vn-trou" role="img" aria-label="mot à trouver"></span>${esc(x.ap)}</p>
    <div class="vn-rs">${S.ordre[x.id].map((r,i)=>`<button class="vn-r" data-r="${i}"><b>${i+1}</b><span>${esc(x.rep[r])}</span></button>`).join('')}</div>
    <div class="vn-sous"><button class="vn-lien" data-r="-1">Je ne sais pas, montrer la réponse</button>${S.k?'<button class="vn-lien" data-a="avant">Mesure précédente</button>':''}</div>`;
    return h;
  }
  h+=`<p class="vn-q">${esc(x.av)}<mark>${esc(x.rep[0])}</mark>${esc(x.ap)}</p>`;
  if(!S.avis)h+=`<p class="vn-verdict" tabindex="-1">${v===0?'✓ Bonne réponse.':v>0?`✗ Vous aviez choisi « ${esc(x.rep[v])} ».`:'Voici la réponse.'}</p>`;
  h+=dossier(x);
  const imp=important||!!(a&&a[1]);important=imp;
  h+=`<div class="vn-avis"><p id="vn-et">Et vous, qu’en pensez-vous ?</p><div class="vn-ech" role="group" aria-labelledby="vn-et">${COURT.map((t,i)=>`<button data-v="${i}" class="${a&&a[0]===i?'on':''}" title="${AVIS[i]}" aria-label="${AVIS[i]}">${t}</button>`).join('')}</div>
  <div class="vn-sous"><label class="vn-imp"><input type="checkbox" data-imp ${imp?'checked':''}>Important pour moi (×2)</label><button class="vn-lien" data-v="-1">Sans avis</button>${S.k?'<button class="vn-lien" data-a="avant">Mesure précédente</button>':''}</div></div>`;
  return h;
}

const jauge=(nom,s)=>`<div class="vn-j"><span>${nom} <small>${pluriel(s.n,'avis').replace(/avis+$/,'avis')}</small></span><span>${s.pc} %</span><i style="--w:${s.pc}%"></i></div>`;
function lecture(pc){
  return pc>=80?'Vous approuvez l’essentiel des mesures notées.':pc>=60?'Vous approuvez plus de mesures que vous n’en rejetez.':pc>40?'Vos avis sont partagés.':pc>20?'Vous rejetez plus de mesures que vous n’en approuvez.':'Vous rejetez l’essentiel des mesures notées.';
}
function idsBilan(){return vueBilan==='seance'&&S?S.ids:P.map(x=>x.id);}
function htmlBilan(){
  const ids=idsBilan(),s=score(ids),z=quizz(ids),l=ids.map(id=>PAR[id]).filter(x=>x&&D.a[x.id]);
  let h='';
  if(S)h+=`<div class="vn-seg" style="margin-bottom:12px"><button data-b="seance" class="${vueBilan==='seance'?'on':''}" aria-pressed="${vueBilan==='seance'}">Cette séance</button><button data-b="tout" class="${vueBilan==='tout'?'on':''}" aria-pressed="${vueBilan==='tout'}">Toutes mes séances</button></div>`;
  h+='<h2 class="vn-h">Votre compatibilité avec L’Avenir en commun</h2>';
  if(s.pc===null)h+='<p>Aucun avis donné pour le moment : le score apparaît dès la première mesure notée.</p>';
  else{
    h+=`<div class="vn-sco"><span class="vn-pc">${s.pc} %</span><div><p><b>${lecture(s.pc)}</b></p><p class="vn-mut">Calculé sur ${pluriel(s.n,'mesure')} notée${s.n>1?'s':''}, sur les ${P.length.toLocaleString('fr-FR')} du jeu${s.sans?`, et ${s.sans} sans avis non comptée${s.sans>1?'s':''}`:''}. ${s.n<30?'C’est peu : le score bougera encore beaucoup. ':''}0 % : pas du tout d’accord avec tout ; 100 % : tout à fait d’accord avec tout.</p>${z.n&&!(vueBilan==='seance'&&S&&S.avis)?`<p class="vn-mut">Au quiz : ${z.bon} bonne${z.bon>1?'s':''} réponse${z.bon>1?'s':''} sur ${z.n}.</p>`:''}</div></div>`;
    const js=[];
    for(const pa in PARTIES){const q=score(l.filter(x=>x.c.pa===+pa).map(x=>x.id));if(q.n)js.push(jauge(PARTIES[pa][0],q));}
    h+=`<h3>Par grande partie</h3><div class="vn-jauges">${js.join('')}</div>`;
    const cs=CH.map(c=>[c,score(l.filter(x=>x.c===c).map(x=>x.id))]).filter(c=>c[1].n).sort((a,b)=>b[1].pc-a[1].pc);
    if(cs.length>1)h+=`<details class="vn-dos"><summary>Par thème</summary><div class="vn-jauges" style="margin-bottom:12px">${cs.map(([c,q])=>jauge(c.ico+' '+esc(c.nom),q)).join('')}</div></details>`;
    h+=`<details class="vn-dos"><summary>Répartition de vos avis</summary><ul style="margin-bottom:12px">${AVIS.map((t,i)=>`<li>${t} : ${s.r[i]}</li>`).join('')}${s.sans?`<li>Sans avis : ${s.sans}</li>`:''}</ul></details>`;
    const liste=(t,v)=>{const m=l.filter(x=>D.a[x.id][0]===v).sort((a,b)=>(D.a[b.id][1]||0)-(D.a[a.id][1]||0));
      return m.length?`<h3>${t}</h3><ul class="vn-li">${m.slice(0,5).map(x=>`<li>${esc(x.txt)}<small>${esc(x.c.nom)}${D.a[x.id][1]?', important pour vous':''}</small></li>`).join('')}</ul>${m.length>5?`<p class="vn-mut">Et ${pluriel(m.length-5,'autre')}, dans « Revoir mes avis ».</p>`:''}`:'';};
    h+=liste('Vos accords les plus nets',4)+liste('Vos désaccords les plus nets',0);
  }
  h+=`<p class="vn-mut">Ce score résume vos réponses, rien de plus : ce n’est ni un sondage ni une consigne de vote. Noter un seul programme ne dit pas non plus lequel vous conviendrait le mieux.</p>
  <div class="vn-act"><button class="btn" data-a="rejouer">Rejouer</button>${l.length?'<button class="btn alt" data-a="mesavis">Revoir mes avis</button><button class="btn alt" data-a="copier">Copier mon résultat</button>':''}${vueBilan==='tout'&&l.length?'<button class="vn-lien" data-a="effacer">Effacer tous mes avis</button>':''}</div><p role="status" class="vn-mut">${esc(message)}</p>`;
  message='';
  return h;
}

function htmlAvis(){
  const cs=CH.filter(c=>c.p.some(x=>D.a[x.id]));
  if(!cs.length)return '<p>Aucun avis à revoir.</p><div class="vn-act"><button class="btn alt" data-a="menu">Retour</button></div>';
  if(!cs.some(c=>c.id===filtre))filtre=cs[0].id;
  const l=cs.find(c=>c.id===filtre).p.filter(x=>D.a[x.id]);
  return `<h2 class="vn-h">Revoir mes avis</h2><p><select class="vn-sel" data-filtre aria-label="Thème">${cs.map(c=>`<option value="${c.id}" ${c.id===filtre?'selected':''}>${esc(c.nom)} (${c.p.filter(x=>D.a[x.id]).length})</option>`).join('')}</select></p>
  <ul class="vn-li">${l.map(x=>{const a=D.a[x.id];return `<li data-id="${x.id}">${esc(x.txt)}<div class="vn-ech" role="group" aria-label="Mon avis">${COURT.map((t,i)=>`<button data-w="${i}" class="${a[0]===i?'on':''}" aria-pressed="${a[0]===i}" aria-label="${AVIS[i]}">${t}</button>`).join('')}</div><div class="vn-sous"><label class="vn-imp"><input type="checkbox" data-wi ${a[1]?'checked':''} ${a[0]<0?'disabled':''}>Compte double</label><button class="vn-lien" data-w="-1">${a[0]<0?'Sans avis (choisi)':'Sans avis'}</button></div></li>`;}).join('')}</ul>
  <div class="vn-go"><button class="btn" data-a="total">Voir mon score</button></div>`;
}

function texteResultat(){
  const ids=idsBilan(),s=score(ids),l=ids.map(id=>PAR[id]).filter(x=>x&&D.a[x.id]);
  const o=['Ma compatibilité avec L’Avenir en commun (programme 2027) : '+s.pc+' %, sur '+pluriel(s.n,'mesure')+' notée'+(s.n>1?'s':'')+'.'];
  for(const pa in PARTIES){const q=score(l.filter(x=>x.c.pa===+pa).map(x=>x.id));if(q.n)o.push('- '+PARTIES[pa][0]+' : '+q.pc+' %');}
  o.push('Le jeu : '+location.href.split('#')[0]+'#avenir');
  return o.join('\n');
}
async function copier(){
  const t=texteResultat();
  try{await navigator.clipboard.writeText(t);message='Résultat copié.';}
  catch(e){const z=document.createElement('textarea');z.value=t;document.body.appendChild(z);z.select();let ok=false;try{ok=document.execCommand('copy');}catch(x){}z.remove();message=ok?'Résultat copié.':'La copie a été refusée par le navigateur.';}
  const p=root.querySelector('[role=status]');if(p)p.textContent=message;message='';
}

/* ---------- gestes ---------- */
const ACT={
  recharger:preparer,commencer,
  reprendre(){S=D.s;phase='q';rendre();enHaut();},
  pause(){garder();if(S.ids.some(id=>D.a[id])){phase='bilan';vueBilan='seance';}else phase='cfg';rendre();enHaut();},
  avant(){if(S.k){S.k--;important=false;garder();rendre();enHaut();}},
  total(){phase='bilan';vueBilan='tout';rendre();enHaut();},
  rejouer(){phase='cfg';S=null;rendre();enHaut();},
  menu(){phase='cfg';S=null;rendre();enHaut();},
  mesavis(){phase='avis';rendre();enHaut();},
  copier,
  effacer(e){const b=e.target.closest('button');if(!b.dataset.sur){b.dataset.sur='1';b.textContent='Vraiment tout effacer ?';return;}
    D.a={};D.q={};D.s=null;S=null;garder();phase='cfg';rendre();enHaut();}
};
root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(d.a){ACT[d.a](e);return;}
  if(d.r!==undefined){repondre(+d.r);return;}
  if(d.v!==undefined){noter(+d.v);return;}
  if(d.w!==undefined){const id=b.closest('li').dataset.id,v=+d.w,a=D.a[id];D.a[id]=v>=0&&a[1]?[v,1]:[v];garder();garderPlace(b,'[data-w="'+v+'"]',id);return;}
  if(d.b){vueBilan=d.b;rendre();return;}
  const y=scrollY,bd=root.closest('.band.play'),yb=bd?bd.scrollTop:0;let sel='';
  if(d.n!==undefined){D.r.n=+d.n;sel=`[data-n="${d.n}"]`;}
  else if(d.m!==undefined){D.r.avis=d.m==='1';sel=`[data-m="${d.m}"]`;}
  else if(d.ch){const s=new Set(D.r.ch);s.has(d.ch)?s.delete(d.ch):s.add(d.ch);D.r.ch=[...s];sel=`[data-ch="${d.ch}"]`;}
  else if(d.pa){const l=CH.filter(c=>c.pa===+d.pa).map(c=>c.id),tout=l.every(id=>D.r.ch.includes(id));D.r.ch=D.r.ch.filter(id=>!l.includes(id)).concat(tout?[]:l);sel=`[data-pa="${d.pa}"]`;}
  else return;
  garder();rendre();const n=root.querySelector(sel);if(n)n.focus({preventScroll:true});scrollTo(0,y);if(bd)bd.scrollTop=yb;
});
function garderPlace(b,sel,id){
  const li=b.closest('li');rendre();const n=root.querySelector(`li[data-id="${id}"] ${sel}`);if(n)n.focus({preventScroll:true});
}
root.addEventListener('change',e=>{
  const t=e.target;
  if(t.hasAttribute('data-imp')){important=t.checked;const x=mesure(),a=D.a[x.id];if(a&&a[0]>=0){D.a[x.id]=important?[a[0],1]:[a[0]];garder();}}
  else if(t.hasAttribute('data-neuf')){D.r.neuf=t.checked;garder();rendre();const n=root.querySelector('[data-neuf]');if(n)n.focus({preventScroll:true});}
  else if(t.hasAttribute('data-filtre')){filtre=t.value;rendre();root.querySelector('[data-filtre]').focus({preventScroll:true});}
  else if(t.hasAttribute('data-wi')){const id=t.closest('li').dataset.id,a=D.a[id];D.a[id]=t.checked?[a[0],1]:[a[0]];garder();}
});
root.addEventListener('toggle',e=>{if(phase==='q'&&e.target.matches('.vn-dos')){D.r.plie=!e.target.open;garder();}},true);
addEventListener('keydown',e=>{
  if(phase!=='q'||!S||document.getElementById('v-avenir').hidden||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select,textarea'))return;
  const k=+e.key;if(!k)return;
  if(!fait(mesure())){if(k<=3)repondre(k-1);}else if(k<=5)noter(k-1);
});
addEventListener('view',e=>{if(e.detail==='avenir')preparer();});
if(location.hash.slice(1).split('/')[0]==='avenir')preparer();

window.__avenir={get P(){return P;},get D(){return D;},score,preparer};
}
