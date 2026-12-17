/* Ludothèque installable : service worker (hors ligne) et bouton « Installer l'application ». */
{
  if('serviceWorker' in navigator&&location.protocol!=='file:')
    window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

  const standalone=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
  if(standalone())document.documentElement.classList.add('appli');

  const NON='ludo-installer-non';
  const refuse=()=>{try{return localStorage.getItem(NON)==='1';}catch(e){return false;}};
  let invite=null,box=null;
  function montrer(texte,bouton){
    if(box||standalone()||refuse()||document.querySelector('.band.play.fs'))return;
    box=document.createElement('div');box.className='app-inv';box.setAttribute('role','dialog');box.setAttribute('aria-label','Installer l’application');
    box.innerHTML='<img src="icones/icone-192.png" alt=""><p></p>'+(bouton?'<button type="button" class="app-ok">Installer</button>':'')+'<button type="button" class="app-x" aria-label="Fermer">×</button>';
    box.querySelector('p').innerHTML=texte;
    document.body.append(box);
    box.addEventListener('click',async e=>{
      if(e.target.closest('.app-ok')&&invite){invite.prompt();const r=await invite.userChoice.catch(()=>null);invite=null;if(r&&r.outcome!=='accepted')try{localStorage.setItem(NON,'1');}catch(_){}fermer();}
      else if(e.target.closest('.app-x')){try{localStorage.setItem(NON,'1');}catch(_){}fermer();}
    });
  }
  const fermer=()=>{if(box){box.remove();box=null;}};
  /* Android, Chrome, Edge : invitation native */
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();invite=e;setTimeout(()=>montrer('<b>La Ludothèque</b> en application : plein écran et jeux hors ligne.',true),2500);});
  window.addEventListener('appinstalled',()=>{fermer();document.documentElement.classList.add('appli');});
  /* iPhone et iPad (Safari) : pas d'invitation native, on explique le geste */
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(ios&&!standalone())setTimeout(()=>montrer('Installez <b>La Ludothèque</b> : touchez <b>Partager</b> <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg> puis <b>Sur l’écran d’accueil</b>.',false),4000);

  /* Sur une télé (Android TV, Google TV…) : proposer l'écran télé, qui se pilote à la télécommande */
  if(/Android TV|GoogleTV|Google TV|\bAFT|BRAVIA|SMART-TV|SmartTV|Tizen|Web0S|WebOS|HbbTV|\bTV\b/i.test(navigator.userAgent)){
    let vu=false;try{vu=sessionStorage.getItem('ludo-tele')==='1';}catch(e){}
    if(!vu)window.addEventListener('load',()=>{
      const b=document.createElement('div');
      b.style.cssText='position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:3000;background:#16131f;color:#f4efe6;border-radius:14px;padding:12px 16px;display:flex;gap:12px;align-items:center;box-shadow:0 8px 30px #0008;font:700 18px Nunito,sans-serif';
      b.innerHTML='<span>Vous êtes sur une télé ?</span><a href="tv.html" style="background:#ffb703;color:#2a1d00;border-radius:10px;padding:10px 14px;text-decoration:none">Ouvrir l’écran télé</a><button type="button" style="font:inherit;border:0;border-radius:10px;padding:10px 14px;background:#3a3350;color:#f4efe6">Non merci</button>';
      b.querySelector('button').onclick=()=>{try{sessionStorage.setItem('ludo-tele','1');}catch(e){}b.remove();};
      document.body.append(b);b.querySelector('a').focus();
    });
  }
}
