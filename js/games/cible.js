/* Cible — niveaux : taille (p.r) et durée de vie des cibles (p.life ms) ; objectif = cibles touchées en 25 s */
Bazar.reg('cible',function(el,api){
  const W=420,H=300,P=api.p,[x,c,re]=cvs(el,W,H,'Clique les cibles avant qu’elles ne disparaissent. 25 secondes.');
  let tg,sc,miss,f,tm,run,over,best=S.get('cible-best',0);
  const stats=()=>api.stats([['Touchées',sc+'/'+api.t],['Temps',Math.max(0,25-Math.floor(f/60))],['Ratées',miss],['Record',best]]);
  const spawn=()=>{tg={x:P.r+8+Math.random()*(W-2*P.r-16),y:P.r+8+Math.random()*(H-2*P.r-16),born:f}};
  function draw(m){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a1048');g.addColorStop(1,'#0b0719');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.strokeStyle='rgba(255,255,255,.05)';for(let i=0;i<W;i+=30){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke()}for(let j=0;j<H;j+=30){x.beginPath();x.moveTo(0,j);x.lineTo(W,j);x.stroke()}
    if(tg&&run){const a=(f-tg.born)*16.67/P.life,r=P.r;glow(x,'#fb7185',16,()=>{[['#fb7185',1],['#fff',.66],['#fb7185',.33]].forEach(([col,s])=>{x.fillStyle=col;x.beginPath();x.arc(tg.x,tg.y,r*s,0,7);x.fill()})});
      x.strokeStyle='#ffc857';x.lineWidth=3;x.beginPath();x.arc(tg.x,tg.y,r+6,-Math.PI/2,-Math.PI/2+(1-a)*6.283);x.stroke();x.lineWidth=1}ov(x,W,H,m)}
  function end(m){clearInterval(tm);over=1;run=0;if(sc>best){best=sc;S.set('cible-best',best)}stats();draw(m)}
  function step(){f++;if(f%60==0)stats();if((f-tg.born)*16.67>P.life){miss++;beep(150,.08,'sawtooth',.03);spawn();stats()}
    if(f>=1500){end('Temps écoulé · '+sc);return}draw()}
  function reset(){clearInterval(tm);sc=0;miss=0;f=0;run=over=0;tg=null;stats();draw('Appuie sur Jouer')}
  c.onpointerdown=e=>{if(!run||over)return;const r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*W,py=(e.clientY-r.top)/r.height*H;
    if(Math.hypot(px-tg.x,py-tg.y)<=P.r+4){sc++;beep(600+sc*12,.05,'triangle');stats();if(sc>=api.t){api.score(sc);end('Gagné !');return}spawn()}else{miss++;beep(140,.06,'square',.03);stats()}};
  re.onclick=()=>{reset();run=1;spawn();tm=setInterval(step,16)};reset();
  return()=>clearInterval(tm);
});
