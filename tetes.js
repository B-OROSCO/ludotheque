{
/* Douze Têtes : jeu de cartes coopératif, sur la mécanique de Régicide (fiche #regicide, préfixe rg-).
   1 à 4 joueurs contre douze figures : seul (deux jokers de secours), avec des ordinateurs ou d'autres joueurs
   sur cet écran (main cachée entre humains), ou à distance (reseau.js, 2 à 4 joueurs).
   Règles et ordinateur dans tetes-regles.js. À distance, l'hôte (place 0) envoie une graine {t:'go',g},
   puis chaque appareil applique les coups de tous. */
const R=window.TetesRegles,{SYM,joker,coul,rang,val,lib,TITRE,PV,somme}=R;
const NOMS=['Vous','Bruno','Chloé','David'],CLE='ludo-tetes-reglages';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root=document.getElementById('rg-app');
root.innerHTML=`<style>
#rg-app [hidden]{display:none!important}
#rg-app>.ctl{margin-bottom:12px}
.rg-table{--cw:62px;background:radial-gradient(ellipse at 50% 30%,#5b4a6e,#3b2f4c 60%,#2a2138);border-radius:24px;padding:14px;color:#fff;display:grid;gap:12px;box-shadow:inset 0 0 0 6px #221a2e,0 16px 30px -16px #0008}
.rg-chateau{display:flex;gap:4px;justify-content:center;flex-wrap:wrap}
.rg-chateau i{font:800 13px/26px Nunito,sans-serif;width:26px;height:26px;border-radius:7px 7px 4px 4px;text-align:center;background:#ffffff1f;color:#ffffffb0;font-style:normal}
.rg-chateau i.la{background:#ffd23f;color:#1a1a22}
.rg-chateau i.ko{background:#0005;color:#ffffff66;text-decoration:line-through}
.rg-chateau i.sep{width:4px;background:none}
.rg-haut{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:14px;align-items:center}
.rg-piles{display:flex;gap:10px;justify-content:center}
.rg-pile{text-align:center;font:700 13px/1.2 Nunito,sans-serif}
.rg-pile .c-back,.rg-pile .rg-vide,.rg-pile .card{--cw:48px;margin:0 auto 4px}
.rg-vide{width:var(--cw);height:calc(var(--cw)*1.44);border-radius:6px;border:2px dashed #ffffff55}
.rg-ennemi{display:flex;gap:12px;align-items:center}
.rg-tete{width:112px;height:160px;border-radius:12px;background:#fffaf0;flex:none;box-shadow:0 6px 14px #0007;overflow:hidden}
.rg-tete svg{display:block;width:100%;height:100%}
.rg-tete.touche{animation:rg-t .35s}
@keyframes rg-t{25%{transform:translateX(-7px) rotate(-2deg)}75%{transform:translateX(7px) rotate(2deg)}}
.rg-fiche{width:176px}
.rg-fiche b.t{font:800 20px/1.15 "Baloo 2",sans-serif;display:block}
.rg-pv{height:16px;border-radius:8px;background:#0006;overflow:hidden;margin:5px 0 3px}
.rg-pv i{display:block;height:100%;background:#ff5a5f;transition:width .3s}
.rg-fiche p{margin:3px 0 0;font-size:14px;line-height:1.3;font-weight:700}
.rg-fiche s{opacity:.6}
.rg-joues{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;align-content:center;min-height:30px}
.rg-joues span,.rg-mini{background:#fff;color:#1a1a22;border-radius:6px;padding:2px 6px;font:800 14px/1.35 Nunito,sans-serif;white-space:nowrap}
.rg-joues .red,.rg-mini.red{color:#c8102e}
.rg-gens{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.rg-gens>div,.rg-gens>button{display:flex;gap:7px;align-items:center;background:#0005;color:#fff;border:2px solid transparent;border-radius:999px;padding:4px 12px;font:800 14px Nunito,sans-serif;min-height:34px}
.rg-gens .la{border-color:#ffd23f}
.rg-gens>button{background:#ffd23f;color:#1a1a22;cursor:pointer;min-height:44px}
.rg-gens em{font-style:normal;opacity:.8}
.rg-msg{text-align:center;font:800 16px/1.3 Nunito,sans-serif;min-height:2.6em;display:grid;place-content:center}
.rg-bas{background:#0003;border-radius:16px;padding:14px 10px 10px;display:grid;gap:10px}
.rg-main{--cw:66px;display:flex;justify-content:center;min-height:calc(var(--cw)*1.44 + 10px);align-items:end;padding:0 4px}
.rg-main .card{border:0;padding:0;cursor:pointer;transition:transform .12s}
.rg-main .card+.card{margin-left:min(6px,calc((100% - var(--n)*var(--cw))/(var(--n) - 1)))}
.rg-main .card:hover{transform:translateY(-5px)}
.rg-main .card.sel,.rg-main .card.sel:hover{transform:translateY(-10px)}
.rg-main .card:disabled{cursor:default;transform:none}
.rg-main .card.joker .s1{font-size:12px;left:6px}
.rg-main .card:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}
.rg-eff{text-align:center;font-weight:700;font-size:15px;min-height:1.4em;line-height:1.35}
.rg-act{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;min-height:44px}
#rg-app .rg-act .btn:not(.alt){background:#ffd23f;color:#1a1a22}
#rg-app .rg-act .btn.alt{color:#fff;border-color:#fff}
.rg-pouv{list-style:none;margin:0;padding:0;display:grid;gap:5px;font-size:14px}
.rg-pouv b{font-size:16px}.rg-pouv .red{color:light-dark(#c8102e,#ff7a85)}
.rg-pouv li.non{opacity:.55;text-decoration:line-through}
.rg-log{font-size:14px;max-height:190px;overflow:auto;display:grid;gap:4px}
.rg-cfg{display:grid;gap:10px;max-width:620px}
.rg-l{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.rg-l .d-in{margin:0;flex:1;min-width:130px}
@media(max-width:620px){
 .rg-table{padding:10px 8px;gap:8px;border-radius:18px}
 .rg-haut{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.rg-ennemi{grid-column:1/3;grid-row:1;justify-content:center}
 .rg-tete{width:92px;height:131px}
 .rg-pile .c-back,.rg-pile .rg-vide,.rg-pile .card{--cw:34px}
 .rg-chateau i{width:21px;height:23px;line-height:23px;font-size:11px}
 .rg-main{--cw:min(62px,16vw)}.rg-bas{padding:12px 6px 8px}
}
@media(prefers-reduced-motion:reduce){.rg-tete.touche{animation:none}}
</style>
<div class="ctl">
  <select id="rg-mode" aria-label="Façon de jouer"><option value="un">Sur cet appareil</option><option value="net">À distance, chacun son appareil</option></select>
  <select id="rg-n" aria-label="Nombre de joueurs"><option value="1">Seul</option><option value="2">2 joueurs</option><option value="3">3 joueurs</option><option value="4">4 joueurs</option></select>
</div>
<div id="rg-net" hidden></div>
<div class="b-wrap"><div id="rg-zone"></div><div class="b-side" id="rg-side"></div></div>`;
const $=id=>document.getElementById(id);
let G=null,net=null,sel=[],vu=-1,replay=false,minuteur=0,pvVu=null,refus='';
const lire=()=>{try{return JSON.parse(localStorage.getItem(CLE))||{};}catch(e){return {};}};
let reg={n:2,noms:NOMS.slice(),ia:[false,true,true,true],...lire()};
$('rg-n').value=String(reg.n);
const enNet=()=>$('rg-mode').value==='net';
const salle=()=>enNet()&&net&&net.salle;

/* ---------- dessin ---------- */
const rouge=c=>!joker(c)&&(coul(c)===1||coul(c)===2);
const mini=c=>`<span class="rg-mini${rouge(c)?' red':''}">${lib(c)}</span>`;
const dedans=c=>joker(c)?'<span class="r">★</span><span class="s1">Joker</span>':`<span class="r">${lib(c).slice(0,-1)}</span><span class="s1">${SYM[coul(c)]}</span><span class="s2">${SYM[coul(c)]}</span>`;
/* portrait original : coiffe selon le rang, habit et motif selon la couleur */
function portrait(c){
  const k=coul(c),r=rang(c),[h,h2]=[['#2f3e63','#8fa3d9'],['#a4243b','#ffb3a7'],['#c4541f','#ffd23f'],['#2f5a4a','#9ad1a5']][k],enc=rouge(c)?'#c8102e':'#1a1a22';
  const coiffe=r===13?`<path d="M34 48V22l10 11 11-17 11 17 10-11v26z" fill="#ffc62e" stroke="#8a5b00" stroke-width="1.5"/><circle cx="55" cy="38" r="3.5" fill="${h}"/>`
    :r===12?`<path d="M33 74q-6-40 22-41t22 41l-6 14H39z" fill="${h2}"/><path d="M38 44q17-9 34 0l-4-15-6 8-7-12-7 12-6-8z" fill="#ffc62e" stroke="#8a5b00" stroke-width="1.5"/>`
    :`<path d="M33 48q0-20 24-20 19 0 21 15l-6 6z" fill="${h}"/><path d="M70 34q14-14 20-6-6 1-9 12-4 3-9 2z" fill="${h2}"/>`;
  const bas=r===13?'<path d="M39 62q2 27 16 27t16-27q-6 9-16 9t-16-9z" fill="#e4e1da"/>':'';
  return `<svg viewBox="0 0 110 157" role="img" aria-label="${TITRE(c)}"><rect width="110" height="157" fill="#fffaf0"/><circle cx="55" cy="66" r="42" fill="${h2}" opacity=".35"/>
    <path d="M12 157q2-52 43-52t43 52z" fill="${h}"/><path d="M43 106l12 20 12-20-12-6z" fill="${h2}"/>
    ${r===12?coiffe:''}<rect x="48" y="80" width="14" height="22" fill="#e0a982"/><ellipse cx="55" cy="63" rx="17" ry="21" fill="#f0c3a0"/>${bas}${r===12?'<path d="M38 60q2-20 17-20t17 20q-7-11-17-11t-17 11z" fill="#6b3f1f"/><path d="M38 44q17-9 34 0l-4-15-6 8-7-12-7 12-6-8z" fill="#ffc62e" stroke="#8a5b00" stroke-width="1.5"/>':coiffe}
    <path d="M44 57l8 2M66 57l-8 2" stroke="#4a2a18" stroke-width="2" stroke-linecap="round"/><circle cx="48.500" cy="63" r="2" fill="#1a1a22"/><circle cx="61.500" cy="63" r="2" fill="#1a1a22"/><path d="M50 76q5-3 10 0" stroke="#8c3b3b" stroke-width="2" fill="none" stroke-linecap="round"/>
    <text x="55" y="149" text-anchor="middle" font-size="24" fill="#fff">${SYM[k]}</text>
    <g font-family="Nunito,sans-serif" font-weight="800" fill="${enc}"><text x="7" y="25" font-size="22">${lib(c)[0]}</text><text x="7" y="44" font-size="18">${SYM[k]}</text></g></svg>`;
}
const nom=p=>G.names[p];
/* joueur dont la main est montrée sur cet écran (-1 : aucune) */
function vue(){
  const s=salle();if(s)return s.place;
  const h=G.ia.map((x,i)=>x?-1:i).filter(i=>i>=0);
  if(h.length===1)return h[0];
  return !G.ia[G.tour]&&vu===G.tour?G.tour:-1;
}
function cote(){
  const im=G&&G.phase!=='fin'&&G.immunite?coul(G.ennemi):-1;
  const li=(k,t)=>`<li class="${im===k?'non':''}"><b class="${k===1||k===2?'red':''}">${SYM[k]}</b> ${t}</li>`;
  $('rg-side').innerHTML=`${G&&G.phase==='fin'?'':`<div class="b-info"><b>Pouvoirs des couleurs</b><ul class="rg-pouv">${li(1,'Cœur : remet des cartes de la défausse sous la pioche')}${li(2,'Carreau : l’équipe pioche, chacun une carte à son tour')}${li(3,'Trèfle : dégâts doublés')}${li(0,'Pique : réduit l’attaque de l’ennemi jusqu’à sa chute')}</ul></div>`}
    ${G?`<div class="b-info rg-log" aria-label="Déroulement">${G.log.slice(-30).reverse().map(l=>`<div>${l.p<0?'':`<b>${esc(nom(l.p))}</b> · `}${l.txt}</div>`).join('')||'La partie commence.'}</div>${salle()?'':'<button class="btn alt" id="rg-new">Nouvelle partie</button>'}`:''}`;
  const b=$('rg-new');if(b)b.onclick=()=>{arreter();dessiner();};
}
function arreter(){clearTimeout(minuteur);G=null;sel=[];vu=-1;pvVu=null;}
function dessiner(){
  clearTimeout(minuteur);cote();
  const z=$('rg-zone'),s=salle();
  if(enNet()&&(!s||!s.pret||!G)){z.innerHTML='<h3>Douze Têtes à distance</h3><p>De 2 à 4 joueurs, chacun sur son appareil. Choisissez le nombre de joueurs, créez la partie, puis envoyez le lien ou le code. La partie démarre quand tout le monde est là.</p>';return;}
  if(!G)return reglages(z);
  table(z);
  if(!s&&G.phase!=='fin'&&G.ia[G.tour])minuteur=setTimeout(()=>{if(!G||salle())return;appliquer(G.tour,R.reflechir(G));},G.phase==='jouer'?1300:900);
}
function reglages(z){
  const n=+$('rg-n').value;
  z.innerHTML=`<div class="rg-cfg"><h3 style="margin:0">Qui affronte le château ?</h3>
    ${Array.from({length:n},(_,i)=>`<div class="rg-l"><input class="d-in" maxlength="14" data-i="${i}" value="${esc(reg.noms[i])}" aria-label="Nom du joueur ${i+1}">${n>1?`<select data-i="${i}" aria-label="Type du joueur ${i+1}"><option value="0">Humain</option><option value="1"${reg.ia[i]?' selected':''}>Ordinateur</option></select>`:''}</div>`).join('')}
    <p style="margin:0">${n===1?'Seul : 8 cartes en main, et deux jokers de secours pour changer toute votre main.':`Vous jouez tous ensemble : ${R.MAINS[n]} cartes chacun${R.JOKERS[n]?`, ${R.JOKERS[n]} joker${R.JOKERS[n]>1?'s':''} dans la pioche`:', sans joker'}. Les ordinateurs ne connaissent pas les mains des autres.`}</p>
    <div><button class="btn" id="rg-go">Commencer</button></div></div>`;
  const garder=()=>{
    z.querySelectorAll('input[data-i]').forEach(e=>{reg.noms[+e.dataset.i]=e.value.trim()||NOMS[+e.dataset.i];});
    z.querySelectorAll('select[data-i]').forEach(e=>{reg.ia[+e.dataset.i]=e.value==='1';});
    reg.n=n;try{localStorage.setItem(CLE,JSON.stringify(reg));}catch(e){}
  };
  z.querySelectorAll('[data-i]').forEach(e=>e.onchange=garder);
  $('rg-go').onclick=()=>{garder();lancer();};
}
function lancer(){
  const n=reg.n;arreter();
  G=R.nouvelle({g:Math.random().toString(36).slice(2),names:reg.noms.slice(0,n),ia:n===1?[false]:reg.ia.slice(0,n)});
  dessiner();
}
function table(z){
  const s=salle(),v=vue(),fin=G.phase==='fin',e=G.ennemi,max=PV(e),att=R.attaque(G),aMoi=!fin&&v===G.tour&&!G.ia[G.tour];
  const reste=[11,12,13].map(r=>G.chateau.filter(c=>rang(c)===r).length);
  const tours=[11,12,13].map((r,k)=>{const ici=rang(e)===r&&!(fin&&G.gagne),ko=4-reste[k]-(ici?1:0);
    return Array.from({length:4},(_,i)=>`<i class="${i<ko?'ko':i===ko&&ici?'la':''}">${'VDR'[k]}</i>`).join('');}).join('<i class="sep"></i>');
  const der=G.defausse[G.defausse.length-1],l=G.log[G.log.length-1],l2=G.log[G.log.length-2];
  const txt=x=>x?`${x.p<0?'':esc(nom(x.p))+' · '}${x.txt}`:'';
  const touche=pvVu&&pvVu.e===e&&G.pv<pvVu.pv;pvVu={e,pv:G.pv};
  let msg=txt(l);
  if(l&&l.p<0&&l2)msg=txt(l2)+'<br>'+msg;
  if(!l)msg=`Premier ennemi : ${TITRE(e)}.`;
  z.innerHTML=`<div class="rg-table">
    <div class="rg-chateau" role="img" aria-label="${G.vaincus} têtes vaincues sur 12">${tours}</div>
    <div class="rg-haut">
      <div class="rg-piles"><div class="rg-pile">${G.pioche.length?'<div class="c-back"></div>':'<div class="rg-vide"></div>'}Pioche<br>${G.pioche.length}</div>
        <div class="rg-pile">${der!=null?`<div class="card${rouge(der)?' red':''}${joker(der)?' joker':''}">${dedans(der)}</div>`:'<div class="rg-vide"></div>'}Défausse<br>${G.defausse.length}</div></div>
      <div class="rg-ennemi"><div class="rg-tete${touche?' touche':''}">${portrait(e)}</div>
        <div class="rg-fiche"><b class="t">${TITRE(e)}</b><div class="rg-pv"><i style="width:${Math.max(0,G.pv)/max*100}%"></i></div>
          <p>Vie : ${Math.max(0,G.pv)} / ${max}</p><p>Attaque : ${att<val(e)?`<s>${val(e)}</s> `:''}${att}</p>
          <p>${G.immunite?`Bloque le pouvoir ${SYM[coul(e)]}`:'Immunité levée'}</p></div></div>
      <div class="rg-joues" aria-label="Cartes jouées contre cet ennemi">${G.joues.map(mini).join('')||'<em style="opacity:.7;font-size:14px">Aucune carte jouée contre lui</em>'}</div>
    </div>
    ${G.n>1?`<div class="rg-gens">${G.names.map((x,p)=>`<div class="${!fin&&p===G.tour?'la':''}">${esc(x)} <em>${G.mains[p].length} carte${G.mains[p].length>1?'s':''}</em></div>`).join('')}</div>`:''}
    <div class="rg-msg" aria-live="polite"><div>${msg}</div></div>
    <div class="rg-bas" id="rg-bas"></div></div>`;
  const b=$('rg-bas');
  if(fin)return bilan(b,s);
  if(v<0&&!G.ia[G.tour]){
    b.innerHTML=`<div class="rg-eff">Passez l’appareil à ${esc(nom(G.tour))}. Les autres ne regardent pas l’écran.</div><div class="rg-act"><button class="btn" id="rg-moi">C’est moi, ${esc(nom(G.tour))}</button></div>`;
    $('rg-moi').onclick=()=>{vu=G.tour;sel=[];dessiner();};return;
  }
  main(b,v,aMoi);
}
const tri=m=>m.slice().sort((a,b)=>joker(a)-joker(b)||coul(a)-coul(b)||a-b);
function main(b,v,aMoi){
  if(v<0){b.innerHTML=`<div class="rg-eff">${esc(nom(G.tour))} réfléchit…</div>`;return;}
  const m=tri(G.mains[v]);sel=sel.filter(c=>m.includes(c));
  const jouer=aMoi&&G.phase==='jouer',enc=aMoi&&G.phase==='encaisser',suiv=aMoi&&G.phase==='suivant',att=R.attaque(G);
  let info='',act='';
  if(jouer){
    if(sel.length){
      const e=R.effet(G,sel),t=[];
      if(e.joker)t.push('lève l’immunité, pas de contre-attaque, vous désignez le suivant');
      else{
        t.push(`<b>${e.degats} dégâts</b>${e.degats===G.pv?' (exécution parfaite !)':e.degats>G.pv?' (ennemi vaincu)':''}`);
        if(e.soin)t.push(`${e.soin} carte${e.soin>1?'s':''} sous la pioche`);
        if(e.pioche)t.push(`${e.pioche} carte${e.pioche>1?'s':''} à piocher`);
        if(e.pare)t.push(`attaque ennemie −${e.pare}`);
        if(e.bloque.length)t.push(`pouvoir ${e.bloque.map(k=>SYM[k]).join('')} bloqué`);
      }
      info=t.join(' · ');
    }else info=m.length?'À vous : choisissez une carte, ou plusieurs qui vont ensemble.':'Vous n’avez plus de carte.';
    act=`<button class="btn" id="rg-att"${sel.length?'':' disabled'}>Attaquer</button>${R.peutPasser(G)?'<button class="btn alt" id="rg-pas">Passer</button>':''}`;
  }else if(enc){
    const x=somme(sel);
    info=somme(m)<att?`Il faut encaisser ${att}, et votre main ne vaut que ${somme(m)} : il reste le joker.`:`Contre-attaque : défaussez au moins <b>${att}</b> points. Choisi : <b>${x}</b>`;
    act=`<button class="btn" id="rg-enc"${x>=att?'':' disabled'}>Encaisser</button>${somme(m)>=att?'<button class="btn alt" id="rg-auto">Choisir pour moi</button>':''}`;
  }else if(suiv){
    info='Qui joue ensuite ?';
    act=`<div class="rg-gens">${G.names.map((x,p)=>`<button data-su="${p}">${p===v?'Moi':esc(x)}</button>`).join('')}</div>`;
  }else info=`${esc(nom(G.tour))} ${G.phase==='encaisser'?'encaisse la contre-attaque':'réfléchit'}…`;
  if(aMoi&&G.solo&&!suiv)act+=`<button class="btn alt" id="rg-jk">★ Nouvelle main (${G.solo})</button>`;
  if(refus){info=refus;refus='';}
  b.innerHTML=`<div class="rg-main" style="--n:${Math.max(2,m.length)}">${m.map(c=>`<button class="card${rouge(c)?' red':''}${joker(c)?' joker':''}${sel.includes(c)?' sel':''}" data-c="${c}" aria-label="${joker(c)?'Joker':rang(c)>10?TITRE(c):lib(c)}" aria-pressed="${sel.includes(c)}"${jouer||enc?'':' disabled'}>${dedans(c)}</button>`).join('')}</div>
    <div class="rg-eff" aria-live="polite">${info}</div><div class="rg-act">${act}</div>`;
  const refaire=c=>{main(b,v,aMoi);const x=c!=null&&b.querySelector(`[data-c="${c}"]`);if(x)x.focus({preventScroll:true});};
  b.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{
    const c=+x.dataset.c;
    if(sel.includes(c))sel=sel.filter(y=>y!==c);
    else if(enc||R.permis([...sel,c]))sel.push(c);
    else{
      /* ne va pas avec la sélection : on repart de cette carte, en disant pourquoi */
      if(sel.length)refus=sel.length===1&&rang(sel[0])===rang(c)&&!joker(c)&&!joker(sel[0])?'Cartes identiques : 10 points au plus en tout.':'Ces cartes ne se jouent pas ensemble : il faut un as avec une autre carte, ou des valeurs identiques (10 points au plus).';
      sel=[c];
    }
    refaire(c);
  });
  const sur=(id,f)=>{const x=$(id);if(x)x.onclick=f;};
  sur('rg-att',()=>envoyer({t:'jo',c:sel.slice()}));
  sur('rg-pas',()=>envoyer({t:'pa'}));
  sur('rg-enc',()=>envoyer({t:'en',c:sel.slice()}));
  sur('rg-jk',()=>envoyer({t:'jk'}));
  sur('rg-auto',()=>{sel=R.pertes(G,1)[0]||[];refaire();});
  b.querySelectorAll('[data-su]').forEach(x=>x.onclick=()=>envoyer({t:'su',p:+x.dataset.su}));
}
function bilan(b,s){
  const utilises=2-G.solo,med=G.n===1?['Victoire en or : aucun joker utilisé !','Victoire en argent : un joker utilisé.','Victoire en bronze : deux jokers utilisés.'][utilises]:'Les douze têtes sont tombées, bravo à toute l’équipe.';
  b.innerHTML=`<div class="d-big" style="text-align:center">${G.gagne?'Partie gagnée !':'Partie perdue'}</div>
    <div class="rg-eff">${G.gagne?med:`${esc(nom(G.tour))} : ${G.raison}. ${G.vaincus} tête${G.vaincus>1?'s':''} sur 12.`}${G.exacts?` Exécutions parfaites : ${G.exacts}.`:''}</div>
    <div class="rg-act">${!s||s.place===0?'<button class="btn" id="rg-re">Rejouer</button>':'<span>L’hôte peut relancer une partie.</span>'}</div>`;
  const r=$('rg-re');if(r)r.onclick=()=>s?depart(s):lancer();
}

/* ---------- coups ---------- */
function appliquer(p,d){
  const avant=G.phase==='fin';
  if(!R.coup(G,p,d))return false;
  if(p===vue()||G.ia[p])sel=[];
  if(G.tour!==p)vu=-1;
  if(G.phase==='fin'&&!avant&&!replay&&window.Profil)Profil.fin('regicide',G.gagne?'g':'p',{score:G.vaincus,u:'têtes',niv:G.n===1?'seul':G.n+' joueurs'});
  if(!replay)dessiner();
  return true;
}
function envoyer(d){
  const s=salle(),p=G.tour;
  if(s&&s.place!==p)return;
  if(appliquer(p,d)&&s)s.envoyer(d);
}
function depart(s){const d={t:'go',g:Math.random().toString(36).slice(2)+Date.now().toString(36)};coupReseau(d,0);s.envoyer(d);}
function coupReseau(d,place){
  const s=salle();if(!s)return;
  if(d.t==='go'){
    if(place!==0||!d.g)return;
    arreter();
    G=R.nouvelle({g:d.g,names:Array.from({length:s.places},(_,p)=>p===s.place?'Vous':s.nom(p))});
    if(!replay)dessiner();
  }else if(G)appliquer(place,d);
}
const nReseau=()=>Math.max(2,+$('rg-n').value||2);
net=Reseau.brancher($('rg-mode'),$('rg-net'),{vue:'regicide',
  get places(){return nReseau();},
  entree:()=>{arreter();dessiner();},
  debut:s=>{
    $('rg-n').value=String(s.places);arreter();replay=true;
    /* le journal est rejoué juste après : on redessine une fois à la fin */
    setTimeout(()=>{replay=false;if(s.place===0&&!G)depart(s);dessiner();},0);
  },
  coup:(d,place)=>coupReseau(d,place),
  fin:()=>{if(enNet()){$('rg-mode').value='un';$('rg-net').hidden=true;}arreter();dessiner();}
});
/* noms à jour quand les joueurs arrivent */
setInterval(()=>{const s=salle();if(!s||!G||!s.pret)return;let ch=false;for(let p=0;p<G.n;p++){const n=p===s.place?'Vous':s.nom(p);if(G.names[p]!==n){G.names[p]=n;ch=true;}}if(ch)dessiner();},2000);
$('rg-mode').addEventListener('change',()=>{if(enNet())$('rg-n').value=String(nReseau());arreter();dessiner();});
$('rg-n').addEventListener('change',()=>{
  if(enNet()){$('rg-n').value=String(salle()?salle().places:nReseau());return;}
  arreter();reg.n=+$('rg-n').value;dessiner();
});
window.__tetes={get G(){return G;},dessiner,appliquer};
dessiner();
}
