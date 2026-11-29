/* Ampoules (Lights Out) — niveaux : taille (p.n) et nombre de coups de mélange (p.sh) */
Bazar.reg('ampoules',function(el,api){
  const n=api.p.n;let B,mv,over;
  el.innerHTML='<div class="board lo" id="b" style="grid-template-columns:repeat('+n+',1fr)"></div><p class="msg" id="m"></p><div class="row"><button class="btn" id="re">Nouvelle grille</button></div>';
  const b=el.querySelector('#b'),msg=el.querySelector('#m'),stats=()=>api.stats([['Coups',mv],['Allumées',B.filter(v=>v).length]]);
  const tog=i=>{const r=i/n|0,c=i%n;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,d])=>{const rr=r+a,cc=c+d;if(rr>=0&&rr<n&&cc>=0&&cc<n)B[rr*n+cc]^=1})};
  function draw(){b.innerHTML='';B.forEach((v,i)=>{const e=document.createElement('button');e.className=v?'on':'';e.setAttribute('aria-label','Ampoule '+(i+1)+(v?' allumée':' éteinte'));e.onclick=()=>tap(i);b.append(e)})}
  function tap(i){if(over)return;tog(i);mv++;beep(B[i]?700:350,.05,'triangle');stats();draw();if(!B.some(v=>v)){over=1;msg.textContent='Tout est éteint en '+mv+' coups !';beep(900,.3,'triangle');api.win()}}
  function reset(){do{B=Array(n*n).fill(0);const s=new Set();while(s.size<Math.min(api.p.sh,n*n))s.add(Math.random()*n*n|0);s.forEach(tog)}while(!B.some(v=>v));mv=0;over=0;msg.textContent='Chaque clic change l’ampoule et ses 4 voisines.';stats();draw()}
  el.querySelector('#re').onclick=reset;reset();
});
