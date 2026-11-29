/* Course — longues courses : ligne d'arrivée, pièces, cônes, voitures zigzag, 3 vies */
Bazar.reg('course',function(el,api){
  const[x,c,re]=cvs(el,300,480,'← → ou touche la moitié gauche / droite. Ramasse les pièces, évite tout le reste !'),P=api.p,T=api.t,[k,off]=keys();
  let car,en,co,cn,sp,dist,sc,bonus,so,tm,tl=0,tr=0,lives,inv,f,best=S.get('car-best',0);
  const stats=()=>api.stats([['Score',sc+'/'+T],['Vies',lives],['Record',best]]);
  const veh=(px,py,col,hero)=>{glow(x,col,hero?18:8,()=>{x.fillStyle=col;x.beginPath();x.roundRect(px,py,30,54,9);x.fill()});x.fillStyle='rgba(255,255,255,.65)';x.fillRect(px+5,py+13,20,11);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(px+5,py+36,20,8);if(hero){x.fillStyle='#fff7c2';x.fillRect(px+3,py,6,4);x.fillRect(px+21,py,6,4)}};
  function draw(m){const g=x.createLinearGradient(0,0,0,480);g.addColorStop(0,'#0c0a24');g.addColorStop(1,'#1d1750');x.fillStyle=g;x.fillRect(0,0,300,480);x.fillStyle='#211b57';x.fillRect(30,0,240,480);
    glow(x,'#ffc857',10,()=>{x.fillStyle='#ffc857';x.fillRect(28,0,4,480);x.fillRect(268,0,4,480)});
    x.fillStyle='rgba(238,240,255,.7)';for(let i=-1;i<13;i++)x.fillRect(148,i*40+so,4,22);
    x.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<6;i++)x.fillRect(6+(i%2)*280,((i*97+so*3)%480),3,24+sp*2);
    const fy=400-((T-bonus)*60-dist);if(fy>-30){for(let i=0;i<12;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#fff':'#111';x.fillRect(32+i*20,fy+j*10,20,10)}}
    cn.forEach(o=>{x.fillStyle='#ff9f43';x.beginPath();x.moveTo(o.x,o.y-12);x.lineTo(o.x+9,o.y+12);x.lineTo(o.x-9,o.y+12);x.fill();x.fillStyle='#fff';x.fillRect(o.x-5,o.y+2,10,3)});
    co.forEach(o=>glow(x,'#ffc857',10,()=>{x.fillStyle='#ffc857';x.beginPath();x.arc(o.x,o.y,8,0,7);x.fill();x.fillStyle='#b8801a';x.fillRect(o.x-1.5,o.y-4,3,8)}));
    en.forEach(e=>veh(e.x,e.y,e.c));if(!inv||f%8<4)veh(car.x,400,'#ff5d73',1);
    x.fillStyle='rgba(255,255,255,.2)';x.fillRect(40,10,220,6);x.fillStyle='#ffc857';x.fillRect(40,10,220*Math.min(1,sc/T),6);
    x.fillStyle='#ff5d73';x.font='16px Bungee,sans-serif';x.textAlign='left';x.fillText('♥'.repeat(Math.max(0,lives)),40,38);ov(x,300,480,m)}
  function end(m){clearInterval(tm);if(sc>best){best=sc;S.set('car-best',best)}stats();if(!m)beep(120,.5,'sawtooth');draw(m||'Crash · '+sc+' pts')}
  function hurt(){lives--;inv=100;beep(130,.3,'sawtooth');stats();if(lives<1){end();return 1}return 0}
  function step(){f++;if(inv)inv--;const lat=5+(sp-4)*.25;if(k.ArrowLeft||k.q||tl)car.x-=lat;if(k.ArrowRight||k.d||tr)car.x+=lat;car.x=Math.max(32,Math.min(238,car.x));
    sp=Math.min(P.sm,sp+.004);dist+=sp;sc=(dist/60|0)+bonus;so=(so+sp)%40;
    if(!en.length||(en[en.length-1].y>170&&Math.random()<P.d))en.push({x:34+Math.random()*200|0,y:-60,c:'hsl('+(Math.random()*360|0)+' 80% 60%)',ph:Math.random()*6});
    en.forEach(e=>{e.y+=sp*.6;e.x=Math.max(34,Math.min(236,e.x+Math.sin(f/18+e.ph)*P.w))});en=en.filter(e=>e.y<490);
    if(P.co&&Math.random()<.02*P.co)co.push({x:46+Math.random()*208,y:-20});
    if(Math.random()<P.cn)cn.push({x:42+Math.random()*216,y:-30});
    co.forEach(o=>o.y+=sp);cn.forEach(o=>o.y+=sp);co=co.filter(o=>o.y<500);cn=cn.filter(o=>o.y<500);
    co=co.filter(o=>{if(Math.abs(o.x-car.x-15)<22&&Math.abs(o.y-427)<30){bonus+=5;beep(1000,.06,'triangle');return false}return true});
    if(!inv){const e=en.findIndex(e=>Math.abs(e.x-car.x)<28&&Math.abs(e.y-400)<50);if(e>=0){en.splice(e,1);if(hurt())return}
      const q=cn.findIndex(o=>o.x+8>car.x&&o.x-8<car.x+30&&o.y+12>400&&o.y-12<454);if(q>=0){cn.splice(q,1);if(hurt())return}}
    stats();if(sc>=T){end('Arrivée !');api.win();return}draw()}
  function reset(){clearInterval(tm);car={x:135};en=[];co=[];cn=[];sp=P.s0;dist=0;sc=0;bonus=0;so=0;lives=3;inv=0;f=0;stats();draw('Appuie sur Jouer')}
  re.onclick=()=>{reset();tm=setInterval(step,16)};
  c.onpointerdown=c.onpointermove=e=>{if(e.buttons){const r=c.getBoundingClientRect(),l=e.clientX-r.left<r.width/2;tl=l;tr=!l}};
  c.onpointerup=c.onpointerleave=()=>tl=tr=0;
  reset();return()=>{clearInterval(tm);off()};
});
