/* Pendu — niveaux : nombre de mots à trouver (p.rounds), erreurs permises (p.errs), mots de plus en plus longs */
Bazar.reg('pendu',function(el,api){
  const WD=['CHAT','LUNE','PAIN','ARBRE','PLAGE','FLEUR','TABLE','SOLEIL','MAISON','JARDIN','VOITURE','CHATEAU','FROMAGE','MONTAGNE','AVENTURE','PAPILLON','DINOSAURE','CHOCOLAT','ELEPHANT','TELEPHONE','PARAPLUIE','CROCODILE','ORDINATEUR','HELICOPTERE','BIBLIOTHEQUE','REFRIGERATEUR','ANNIVERSAIRE','TROTTINETTE','ARCHITECTURE','EXTRAORDINAIRE'];
  const P=api.p,tl=4+api.i*1.4;let pool,round,word,used,err,over,best=S.get('pendu-best',0);
  el.innerHTML='<canvas id="cv" width="280" height="180"></canvas><p class="word" id="w"></p><div class="kb" id="kb"></div><p class="msg" id="m"></p><div class="row"><button class="btn" id="re">Nouvelle partie</button></div>';
  const cv=el.querySelector('#cv'),x=cv.getContext('2d'),w=el.querySelector('#w'),kb=el.querySelector('#kb'),msg=el.querySelector('#m');
  const stats=()=>api.stats([['Mot',Math.min(round+1,P.rounds)+'/'+P.rounds],['Erreurs',err+'/'+P.errs],['Record',best]]);
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(L=>{const b=document.createElement('button');b.textContent=L;b.dataset.k=L;b.onclick=()=>guess(L);kb.append(b)});
  function gallows(){const st=Math.ceil(err*10/P.errs);x.clearRect(0,0,280,180);x.lineWidth=5;x.lineCap='round';x.strokeStyle='#a79fcf';
    const L=(a,b,c,d)=>{x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()};
    if(st>0)L(30,170,130,170);if(st>1)L(60,170,60,15);if(st>2)L(60,15,150,15);if(st>3){x.strokeStyle='#ffc857';L(150,15,150,40)}
    x.strokeStyle='#ff5d73';if(st>4){x.beginPath();x.arc(150,56,16,0,7);x.stroke()}if(st>5)L(150,72,150,115);if(st>6)L(150,82,130,102);if(st>7)L(150,82,170,102);if(st>8)L(150,115,132,145);if(st>9)L(150,115,168,145)}
  function render(){w.textContent=[...word].map(l=>used.has(l)||over==2?l:'_').join(' ');kb.querySelectorAll('button').forEach(b=>b.disabled=used.has(b.dataset.k)||!!over);gallows();stats()}
  function next(){word=pool[round%pool.length];used=new Set();err=0;over=0;msg.textContent='Devine le mot ('+word.length+' lettres).';render()}
  function guess(L){if(over||used.has(L))return;used.add(L);
    if(word.includes(L)){beep(700,.05,'triangle');if([...word].every(l=>used.has(l))){round++;if(round>=P.rounds){over=1;msg.textContent='Bravo, tu as tout trouvé !';if(round>best){best=round;S.set('pendu-best',best)}beep(900,.3,'triangle');render();api.win();return}msg.textContent='Bien joué ! Mot suivant…';over=1;render();setTimeout(()=>{if(over==1)next()},900);return}}
    else{err++;beep(200,.12,'sawtooth',.04);if(err>=P.errs){over=2;msg.textContent='Pendu ! Le mot était : '+word}}
    render()}
  function reset(){round=0;pool=WD.slice().sort((a,b)=>Math.abs(a.length-tl)-Math.abs(b.length-tl)||Math.random()-.5).slice(0,Math.max(6,P.rounds)).sort(()=>Math.random()-.5);next()}
  const kd=e=>{const L=e.key.toUpperCase();if(/^[A-Z]$/.test(L))guess(L)};
  addEventListener('keydown',kd);el.querySelector('#re').onclick=reset;reset();
  return()=>removeEventListener('keydown',kd);
});
