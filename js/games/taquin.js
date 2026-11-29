/* Taquin — niveaux : taille (p.n) et nombre de mélanges (p.sh) */
Bazar.reg('taquin',function(el,api){
  const n=api.p.n;let B,mv,over,t,tm,first;
  el.innerHTML='<div class="board tq" id="b" style="grid-template-columns:repeat('+n+',1fr)"></div><p class="msg" id="m"></p><div class="row"><button class="btn" id="re">Mélanger</button></div>';
  const b=el.querySelector('#b'),msg=el.querySelector('#m'),stats=()=>api.stats([['Coups',mv],['Temps',t]]);
  const nbs=e=>{const r=e/n|0,c=e%n,o=[];if(r>0)o.push(e-n);if(r<n-1)o.push(e+n);if(c>0)o.push(e-1);if(c<n-1)o.push(e+1);return o};
  const solved=()=>B.every((v,i)=>i==n*n-1?v==0:v==i+1);
  function draw(){b.innerHTML='';B.forEach((v,i)=>{const e=document.createElement('button');e.textContent=v||'';if(!v)e.className='e';e.setAttribute('aria-label',v?'Tuile '+v:'Case vide');e.onclick=()=>tap(i);b.append(e)})}
  function tap(i){if(over)return;const e=B.indexOf(0);if(!nbs(e).includes(i))return;if(first){first=0;tm=setInterval(()=>{t++;stats()},1000)}
    B[e]=B[i];B[i]=0;mv++;beep(420,.03);stats();draw();if(solved()){over=1;clearInterval(tm);msg.textContent='Résolu en '+mv+' coups !';beep(900,.3,'triangle');api.win()}}
  function reset(){clearInterval(tm);B=[...Array(n*n).keys()].map(i=>i+1);B[n*n-1]=0;let prev=-1,e=n*n-1;
    do{for(let k=0;k<api.p.sh;k++){const o=nbs(e).filter(i=>i!=prev),j=o[Math.random()*o.length|0];B[e]=B[j];B[j]=0;prev=e;e=j}}while(solved());
    mv=0;t=0;over=0;first=1;msg.textContent='Fais glisser les tuiles vers la case vide (ou flèches du clavier).';stats();draw()}
  const kd=e=>{const z=B.indexOf(0),r=z/n|0,c=z%n,M={ArrowUp:[r+1,c],ArrowDown:[r-1,c],ArrowLeft:[r,c+1],ArrowRight:[r,c-1]}[e.key];if(!M)return;e.preventDefault();const[rr,cc]=M;if(rr>=0&&rr<n&&cc>=0&&cc<n)tap(rr*n+cc)};
  addEventListener('keydown',kd);el.querySelector('#re').onclick=reset;reset();
  return()=>{clearInterval(tm);removeEventListener('keydown',kd)};
});
