/* Invaders — niveaux : rangées/colonnes, vitesse (p.sp), cadence de tir ennemie (p.fr) */
Bazar.reg('invaders',function(el,api){
  const W=360,H=480,P=api.p,[x,c,re]=cvs(el,W,H,'← → ou glisse le doigt. Espace ou touche l’écran pour tirer.'),[k,off]=keys();
  let px,inv,dir,bul,eb,lives,sc,tm,run,over,cd,f,tot,inb,best=S.get('inv-best',0);
  const stats=()=>api.stats([['Score',sc],['Vies',lives],['Ennemis',inv.length],['Record',best]]);
  function draw(m){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#05031a');g.addColorStop(1,'#1a1048');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<30;i++)x.fillRect((i*83+f*.2*(1+i%3))%W,(i*47+f*(.3+i%4*.2))%H,1.5,1.5);
    x.font='22px serif';x.textAlign='center';inv.forEach(i=>{x.fillText(['👾','👽','🛸','👾','👽'][i.r%5],i.x,i.y+8)});
    eb.forEach(e=>glow(x,'#ff5d73',8,()=>{x.fillStyle='#ff5d73';x.fillRect(e.x-2,e.y,4,12)}));
    bul.forEach(b=>glow(x,'#4de1ff',10,()=>{x.fillStyle='#4de1ff';x.fillRect(b.x-2,b.y,4,14)}));
    glow(x,'#3ddc97',14,()=>{x.fillStyle='#3ddc97';x.beginPath();x.moveTo(px,H-52);x.lineTo(px+16,H-26);x.lineTo(px+6,H-30);x.lineTo(px-6,H-30);x.lineTo(px-16,H-26);x.fill()});
    x.fillStyle='rgba(255,255,255,.1)';x.fillRect(0,H-20,W,2);ov(x,W,H,m)}
  function end(m){clearInterval(tm);over=1;if(sc>best){best=sc;S.set('inv-best',best)}stats();draw(m)}
  function step(){f++;if(k.ArrowLeft||k.q)px-=5;if(k.ArrowRight||k.d)px+=5;px=Math.max(18,Math.min(W-18,px));
    if(cd>0)cd--;if((k[' ']||k.ArrowUp)&&cd<=0){bul.push({x:px,y:H-56});cd=22;beep(700,.05,'square',.03)}
    const spd=P.sp*(1+(tot-inv.length)/tot*2.2);let mn=1e9,mx=-1e9;inv.forEach(i=>{mn=Math.min(mn,i.x);mx=Math.max(mx,i.x)});
    inv.forEach(i=>i.x+=dir*spd);if((dir>0&&mx>W-24)||(dir<0&&mn<24)){dir*=-1;inv.forEach(i=>i.y+=14)}
    if(inv.length&&Math.random()<P.fr*(1+(tot-inv.length)/tot)){const i=inv[Math.random()*inv.length|0];eb.push({x:i.x,y:i.y+12})}
    bul.forEach(b=>b.y-=7);eb.forEach(e=>e.y+=3.2);bul=bul.filter(b=>b.y>-20);eb=eb.filter(e=>e.y<H+10);
    bul=bul.filter(b=>{const q=inv.findIndex(i=>Math.abs(i.x-b.x)<14&&Math.abs(i.y-b.y)<14);if(q<0)return true;inv.splice(q,1);sc+=10;beep(300+Math.random()*200,.06,'sawtooth',.03);stats();return false});
    eb=eb.filter(e=>{if(Math.abs(e.x-px)<16&&e.y>H-52&&e.y<H-24){lives--;beep(120,.3,'sawtooth');stats();return false}return true});
    if(lives<1){end('Perdu · '+sc);return}
    if(inv.some(i=>i.y>H-70)){end('Envahi !');return}
    if(!inv.length){end('Gagné ! '+sc);api.win();return}draw()}
  function reset(){clearInterval(tm);px=W/2;inv=[];for(let r=0;r<P.rows;r++)for(let i=0;i<P.cols;i++)inv.push({x:40+i*34,y:50+r*30,r});tot=inv.length;dir=1;bul=[];eb=[];lives=3;sc=0;cd=0;f=0;run=over=0;stats();draw('Appuie sur Jouer')}
  c.onpointermove=e=>{px=Math.max(18,Math.min(W-18,(e.clientX-c.getBoundingClientRect().left)/c.clientWidth*W))};
  c.onpointerdown=e=>{c.onpointermove(e);if(run&&cd<=0){bul.push({x:px,y:H-56});cd=22;beep(700,.05,'square',.03)}};
  re.onclick=()=>{reset();run=1;tm=setInterval(step,16)};reset();
  return()=>{clearInterval(tm);off()};
});
