/* La Ludothèque : dictionnaire français des jeux de lettres (Lettres en vrac, Croisemots).
   mots-fr.txt est fabriqué par outils/mots-fr.py : 311 000 mots de 2 à 15 lettres, sans accents, en majuscules.
   Chargé une seule fois, à la première demande : Mots.charger().then(D => D.existe('MAISON')).
   D.courant(m) : mot d'usage courant (ceux qu'on demande de trouver) ; D.trie() : arbre des lettres pour l'ordinateur. */
window.Mots=(()=>{
  let promesse=null;
  function lire(t){
    const tous=new Set(),courants=new Set(),liste=[];
    let prec='',i=0;
    while(i<t.length){
      const k=t.charCodeAt(i)-48;i++;
      let j=i;while(j<t.length&&t.charCodeAt(j)>=65)j++;
      const fin=t.slice(i,j),m=prec.slice(0,k)+fin.toUpperCase();
      tous.add(m);liste.push(m);
      if(fin.charCodeAt(0)<97)courants.add(m);
      prec=m;i=j;
    }
    let arbre=null;
    return {
      taille:tous.size,
      existe:m=>tous.has(m),
      courant:m=>courants.has(m),
      liste,
      courants:()=>[...courants],
      /* arbre des lettres en tableaux typés : fils (premier enfant), frere (suivant), lettre (0-25), fin (1 si un mot s'arrête là) */
      trie(){
        if(arbre)return arbre;
        let cap=1<<20,n=1;
        let fils=new Int32Array(cap).fill(-1),frere=new Int32Array(cap).fill(-1),dernier=new Int32Array(cap).fill(-1),lettre=new Uint8Array(cap),fin=new Uint8Array(cap);
        const grandir=()=>{cap*=2;
          const g=(a,v)=>{const b=new a.constructor(cap);if(v!==undefined)b.fill(v);b.set(a);return b;};
          fils=g(fils,-1);frere=g(frere,-1);dernier=g(dernier,-1);lettre=g(lettre);fin=g(fin);};
        /* les mots sont triés : un nouvel enfant arrive toujours après les autres, la pile des nœuds du mot précédent se réutilise */
        const pile=[0];let prec='';
        for(const m of liste){
          let k=0;while(k<prec.length&&k<m.length&&prec[k]===m[k])k++;
          pile.length=k+1;
          for(let p=k;p<m.length;p++){
            if(n>=cap)grandir();
            const par=pile[p],c=n++;
            lettre[c]=m.charCodeAt(p)-65;
            if(fils[par]<0)fils[par]=c;else frere[dernier[par]]=c;
            dernier[par]=c;pile.push(c);
          }
          fin[pile[m.length]]=1;prec=m;
        }
        const enfant=(nd,l)=>{for(let c=fils[nd];c>=0;c=frere[c])if(lettre[c]===l)return c;return -1;};
        arbre={fils,frere,lettre,fin,enfant,noeuds:n};
        return arbre;
      }
    };
  }
  function charger(){
    if(!promesse)promesse=fetch('mots-fr.txt').then(r=>{if(!r.ok)throw new Error('dictionnaire introuvable');return r.text();}).then(lire)
      .catch(e=>{promesse=null;throw e;});
    return promesse;
  }
  /* « Élève » → « ELEVE » : la forme des jetons */
  const forme=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/Œ/g,'OE').replace(/Æ/g,'AE').replace(/[^A-Z]/g,'');
  return {charger,forme};
})();
