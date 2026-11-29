/* Saut (style Doodle Jump) — niveaux : écart entre plateformes (p.gap), mobiles (p.mv), cassables (p.br) ; objectif = hauteur */
Bazar.reg('saut',function(el,api){
  const W=320,H=480,P=api.p,[x,c,re]=cvs(el,W,H,'← → ou glisse / touche à gauche ou à droite. Les ressorts orange projettent haut, les marron cassent !'),[k,off]=keys();
  let px,py,vy,pl,topY,cam,sc,tm,run,over,tx,last,f,best=S.get('saut-best',0);
  const stats=()=>api.stats([['Hauteur',sc+'/'+api.t+' m'],['Record',best]]);
  function add(){topY-=P.gap*(.8+Math.random()*.35);const r=Math.random();let t='n';if(last!='b'){if(r<P.br)t='b';else if(r<P.br+P.mv)t='m';else if(r<P.br+P.mv+.06)t='s'}last=t;pl.push({x:Math.random()*(W-64),y:topY,w:64,t,dx:Math.random()<.5?1.3:-1.3,dead:0})}
  function draw(m){const g=x.createLinearGradient(0,0,0,H);const k2=Math.min(1,sc/600);g.addColorStop(0,k2>.5?'#0b0b3a':'#2b66d9');g.addColorStop(1,k2>.5?'#3b2a8a':'#9bd7ff');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<4;i++){const cx=(i*130+40)%W,cy=((i*170+cam*.3)%(H+60))-30;x.beginPath();x.ellipse(cx,cy,40,14,0,0,7);x.fill()}
    pl.forEach(p=>{if(p.dead&&p.y>H)return;x.fillStyle=p.t=='b'?'#a0643a':p.t=='m'?'#4d9bff':'#3ddc97';x.beginPath();x.roundRect(p.x,p.y,p.w,12,6);x.fill();x.fillStyle='rgba(255,255,255,.35)';x.fillRect(p.x+6,p.y+2,p.w-12,3);if(p.t=='s'){x.fillStyle='#ff9f43';x.fillRect(p.x+p.w/2-8,p.y-9,16,9)}});
    glow(x,'#ffd23f',10,()=>{x.fillStyle='#ffd23f';x.beginPath();x.arc(px,py,14,0,7);x.fill()});x.fillStyle='#fff';x.beginPath();x.arc(px-4,py-3,4,0,7);x.arc(px+4,py-3,4,0,7);x.fill();x.fillStyle='#0b0719';x.beginPath();x.arc(px-3,py-3,1.7,0,7);x.arc(px+5,py-3,1.7,0,7);x.fill();
    x.fillStyle='#ff5d73';x.fillRect(px-8,py+14,5,Math.max(2,6+Math.min(6,vy)),0);x.fillRect(px+3,py+14,5,6);
    x.fillStyle='#fff';x.font='22px Bungee,sans-serif';x.textAlign='left';x.fillText(sc+' m',10,28);ov(x,W,H,m)}
  function end(m){clearInterval(tm);over=1;if(sc>best){best=sc;S.set('saut-best',best)}stats();draw(m)}
  function step(){f++;let dx=0;if(k.ArrowLeft||k.q||k.a)dx=-5;if(k.ArrowRight||k.d)dx=5;if(tx!=null)dx=Math.max(-6,Math.min(6,(tx-px)*.25));px+=dx;if(px<-10)px=W+10;if(px>W+10)px=-10;
    vy+=.42;py+=vy;if(vy<0&&py<200){const s=200-py;py=200;pl.forEach(p=>p.y+=s);topY+=s;cam+=s;sc=Math.floor(cam/10);while(topY>-60)add();pl=pl.filter(p=>p.y<H+40);stats();api.score(sc)}
    pl.forEach(p=>{if(p.t=='m'){p.x+=p.dx;if(p.x<0||p.x>W-p.w)p.dx*=-1}});
    if(vy>0)for(const p of pl){if(p.dead)continue;if(px+12>p.x&&px-12<p.x+p.w&&py+14>=p.y&&py+14-vy<=p.y+4){if(p.t=='b'){p.dead=1;beep(150,.1,'square',.03)}else{vy=p.t=='s'?-17:-11.6;beep(p.t=='s'?800:500,.06,'triangle');break}}}
    if(sc>=api.t){end('Sommet atteint !');return}
    if(py>H+20){end('Tombé · '+sc+' m');return}draw()}
  function reset(){clearInterval(tm);px=W/2;py=H-60;vy=-11;pl=[{x:0,y:H-20,w:W,t:'n',dx:0,dead:0}];topY=H-20;cam=0;sc=0;last='n';tx=null;f=0;run=over=0;while(topY>-H)add();stats();draw('Appuie sur Jouer')}
  c.onpointermove=e=>{if(e.buttons||e.pointerType=='mouse')tx=(e.clientX-c.getBoundingClientRect().left)/c.clientWidth*W};
  c.onpointerdown=e=>{tx=(e.clientX-c.getBoundingClientRect().left)/c.clientWidth*W};c.onpointerup=()=>{if(c.onpointerup)tx=null};
  re.onclick=()=>{reset();run=1;tm=setInterval(step,16)};reset();
  return()=>{clearInterval(tm);off()};
});
