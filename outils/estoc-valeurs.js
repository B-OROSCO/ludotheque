/* Estoc : calcule la table de valeurs de l'ordinateur et la recopie dans estoc.js.
   À relancer après tout changement des règles (dispo, assaut, coûts, portées) :
       node outils/estoc-valeurs.js
   Chaque position (place des tireurs, souffle, déséquilibre, « Allez ! » ou non) reçoit la valeur
   du duel pour Rouge (+1 : Rouge touche, −1 : Vert touche), calculée en résolvant à chaque assaut
   le petit jeu à choix simultanés entre les actions possibles (itération de valeur, jeu fictif). */
const fs=require('fs'),path=require('path');
const fichier=path.join(__dirname,'..','estoc.js');
const src=fs.readFileSync(fichier,'utf8');
const morceau=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const R=new Function(morceau('const ACTS','const css')+morceau('/* ---------- règles','/* ---------- table de valeurs')
  +morceau('/* ---------- table de valeurs','/* ---------- fin de la table')+';return {dispo,assaut,idx,NB,G,resoudre,neuf};')();
const {dispo,assaut,idx,NB,G,resoudre,neuf}=R;
const V=new Float32Array(NB),etats=[];
for(const calme of[0,99])for(let p0=0;p0<12;p0++)for(let D=1;p0+D<=12;D++)for(let s0=0;s0<6;s0++)for(let s1=0;s1<6;s1++)for(const d0 of[false,true])for(const d1 of[false,true]){
  const st={...neuf(99),pos:[p0,p0+D],souf:[s0,s1],des:[d0,d1],calme};
  const T=dispo(st,0).map(x=>dispo(st,1).map(y=>{const r=assaut(st,[x,y]);return r.hit===0?1:r.hit===1?-1:r.hit===2?0:-2-idx(r.st);}));
  etats.push([idx(st),T]);
}
const mat=T=>T.map(l=>l.map(e=>e>-2?e:G*V[-2-e]));
for(let it=0;it<40;it++)for(const [i,T] of etats){const v=resoudre(mat(T),it<20?80:250).v;V[i]=it<20?v:(V[i]+v)/2;}
const B='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const txt=Array.from(V,v=>B[Math.max(0,Math.min(63,Math.round((v+1)/2*63)))]).join('');
const nouveau=src.replace(/const VAL='[^']*';/,`const VAL='${txt}';`);
fs.writeFileSync(fichier,nouveau);
console.log('Table écrite :',txt.length,'positions ; valeur du départ',V[idx(neuf(5))].toFixed(3));
