/* Mots (style Wordle) — niveaux : nombre d'essais (p.tries) et mots plus rares (p.hard) */
Bazar.reg('mots',function(el,api){
  const POOL=['AVION','BALLE','BRUIT','CARTE','CHAUD','CLAIR','DANSE','DROIT','ECOLE','FEMME','FORET','FRUIT','GARDE','HEURE','JAUNE','JOUER','LIVRE','LOUPE','MONDE','MUSEE','NUAGE','OCEAN','PIANO','PLAGE','PLUIE','POMME','PORTE','REVER','ROUTE','SABLE','SALON','TABLE','TERRE','TIGRE','TRAIN','VAGUE','VILLE','VIVRE','VOILE','ZEBRE','CHIEN','LUEUR','MANGE','NAGER','OMBRE','PIEGE','QUAND','RIVAL','SOUPE','TEMPS'];
  const P=api.p,pool=P.hard?POOL:POOL.slice(0,26);let word,row,cur,over,ks,best=S.get('mots-best',0);
  el.innerHTML='<div class="wg" id="g"></div><p class="msg" id="m"></p><div class="kb" id="kb"></div>';
  const g=el.querySelector('#g'),msg=el.querySelector('#m'),kb=el.querySelector('#kb'),stats=()=>api.stats([['Essai',Math.min(row+1,P.tries)+'/'+P.tries],['Victoires',best]]);
  const rowsEl=[];for(let r=0;r<P.tries;r++){const d=document.createElement('div');d.innerHTML='<span></span><span></span><span></span><span></span><span></span>';g.append(d);rowsEl.push(d.children)}
  ['AZERTYUIOP','QSDFGHJKLM','⏎WXCVBN⌫'].forEach(r=>{const d=document.createElement('div');d.style.cssText='display:flex;gap:5px;justify-content:center;width:100%';[...r].forEach(L=>{const b=document.createElement('button');b.textContent=L;b.dataset.k=L;b.onclick=()=>key(L);d.append(b)});kb.append(d)});
  const paint=()=>{for(let i=0;i<5;i++)rowsEl[row][i].textContent=cur[i]||''};
  function judge(gs){const res=Array(5).fill('x'),cnt={};[...word].forEach(l=>cnt[l]=(cnt[l]||0)+1);
    for(let i=0;i<5;i++)if(gs[i]==word[i]){res[i]='g';cnt[gs[i]]--}
    for(let i=0;i<5;i++)if(res[i]=='x'&&cnt[gs[i]]>0){res[i]='y';cnt[gs[i]]--}return res}
  function key(L){if(over)return;
    if(L=='⌫'){cur=cur.slice(0,-1);paint();return}
    if(L=='⏎'){if(cur.length<5){msg.textContent='Il faut 5 lettres.';return}
      const r=judge(cur);r.forEach((s,i)=>{rowsEl[row][i].className=s;const rank={x:1,y:2,g:3},k=kb.querySelector('[data-k="'+cur[i]+'"]');if(k&&(!ks[cur[i]]||rank[s]>rank[ks[cur[i]]])){ks[cur[i]]=s;k.className=s}});
      beep(500,.06);if(cur==word){over=1;best++;S.set('mots-best',best);msg.textContent='Trouvé en '+(row+1)+' essai'+(row?'s':'')+' !';beep(900,.3,'triangle');stats();api.win();return}
      row++;cur='';if(row>=P.tries){over=1;msg.textContent='Raté ! Le mot était : '+word}else msg.textContent='';stats();return}
    if(/^[A-Z]$/.test(L)&&cur.length<5){cur+=L;paint()}}
  function reset(){word=pool[Math.random()*pool.length|0];row=0;cur='';over=0;ks={};msg.textContent='Trouve le mot de 5 lettres.';for(const r of rowsEl)for(const c of r){c.textContent='';c.className=''}kb.querySelectorAll('button').forEach(b=>b.className='');stats()}
  const kd=e=>{if(e.key=='Enter')key('⏎');else if(e.key=='Backspace')key('⌫');else key(e.key.toUpperCase())};
  addEventListener('keydown',kd);
  el.insertAdjacentHTML('beforeend','<div class="row"><button class="btn" id="re">Nouveau mot</button></div>');el.querySelector('#re').onclick=reset;reset();
  return()=>removeEventListener('keydown',kd);
});
