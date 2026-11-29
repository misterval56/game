/* Tetris — niveaux : vitesse de chute (p.sp ms), lignes de départ (p.junk), objectif en lignes */
Bazar.reg('tetris',function(el,api){
  const C=22,NW=10,NH=20,P=api.p;
  const SH={I:[[1,1,1,1]],O:[[1,1],[1,1]],T:[[0,1,0],[1,1,1]],S:[[0,1,1],[1,1,0]],Z:[[1,1,0],[0,1,1]],J:[[1,0,0],[1,1,1]],L:[[0,0,1],[1,1,1]]};
  const COL={I:'#4de1ff',O:'#ffd23f',T:'#c084fc',S:'#3ddc97',Z:'#ff5d73',J:'#6d85ff',L:'#ff9f43',G:'#6b6490'},KS=Object.keys(SH);
  const[x,c,re]=cvs(el,320,440,'← → déplacer · ↑ tourner · ↓ accélérer · Espace : chute. Sur mobile, utilise les boutons.');
  el.insertAdjacentHTML('beforeend','<div class="row pad"><button data-a="l" aria-label="Gauche">◀</button><button data-a="t" aria-label="Tourner">⟳</button><button data-a="r" aria-label="Droite">▶</button><button data-a="d" aria-label="Descendre">▼</button><button data-a="h" aria-label="Chute">⤓</button></div>');
  let g,cur,nx,lines,score,tm,over,run,acc,soft,best=S.get('tet-best',0);
  const stats=()=>api.stats([['Lignes',lines+'/'+api.t],['Score',score],['Record',best]]);
  const rot=m=>m[0].map((_,i)=>m.map(r=>r[i]).reverse());
  const fits=(m,px,py)=>m.every((r,j)=>r.every((v,i)=>!v||(px+i>=0&&px+i<NW&&py+j<NH&&(py+j<0||!g[py+j][px+i]))));
  const pick=()=>{const t=KS[Math.random()*7|0];return{t,m:SH[t]}};
  const cell=(px,py,col,a)=>{x.globalAlpha=a||1;x.fillStyle=col;x.fillRect(px+1,py+1,C-2,C-2);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(px+1,py+1,C-2,4);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(px+1,py+C-5,C-2,4);x.globalAlpha=1};
  function draw(m){x.fillStyle='#0f0a24';x.fillRect(0,0,320,440);x.fillStyle='#150f30';x.fillRect(0,0,NW*C,NH*C);
    x.strokeStyle='rgba(255,255,255,.04)';for(let i=0;i<=NW;i++){x.beginPath();x.moveTo(i*C,0);x.lineTo(i*C,NH*C);x.stroke()}for(let j=0;j<=NH;j++){x.beginPath();x.moveTo(0,j*C);x.lineTo(NW*C,j*C);x.stroke()}
    g.forEach((r,j)=>r.forEach((v,i)=>v&&cell(i*C,j*C,COL[v])));
    if(cur&&!over){let gy=cur.y;while(fits(cur.m,cur.x,gy+1))gy++;cur.m.forEach((r,j)=>r.forEach((v,i)=>v&&cell((cur.x+i)*C,(gy+j)*C,COL[cur.t],.22)));cur.m.forEach((r,j)=>r.forEach((v,i)=>v&&cell((cur.x+i)*C,(cur.y+j)*C,COL[cur.t])))}
    x.fillStyle='#a79fcf';x.font='600 13px Outfit,sans-serif';x.textAlign='left';x.fillText('SUIVANT',238,24);
    if(nx)nx.m.forEach((r,j)=>r.forEach((v,i)=>v&&cell(240+i*C,40+j*C,COL[nx.t])));ov(x,320,440,m)}
  function end(m){clearInterval(tm);over=1;if(score>best){best=score;S.set('tet-best',best)}stats();draw(m)}
  function spawn(){cur={...nx,x:3,y:0};nx=pick();if(!fits(cur.m,cur.x,cur.y))end('Perdu · '+lines+' lignes')}
  function lock(){cur.m.forEach((r,j)=>r.forEach((v,i)=>{if(v&&cur.y+j>=0)g[cur.y+j][cur.x+i]=cur.t}));
    g=g.filter(r=>r.some(v=>!v));const n=NH-g.length;while(g.length<NH)g.unshift(Array(NW).fill(0));
    if(n){lines+=n;score+=[0,100,300,500,800][n];beep(600+n*100,.12,'triangle');stats();api.score(lines);if(lines>=api.t){end('Gagné !');return}}else beep(200,.04,'square',.03);
    spawn()}
  const down=()=>{if(over)return;if(fits(cur.m,cur.x,cur.y+1))cur.y++;else lock()};
  const mv=d=>{if(run&&!over&&fits(cur.m,cur.x+d,cur.y)){cur.x+=d;beep(300,.02,'square',.02)}};
  const spin=()=>{if(!run||over)return;const m=rot(cur.m);for(const k of[0,-1,1,-2,2])if(fits(m,cur.x+k,cur.y)){cur.m=m;cur.x+=k;beep(450,.03);return}};
  const hard=()=>{if(!run||over)return;while(fits(cur.m,cur.x,cur.y+1))cur.y++;lock()};
  function step(){acc+=16.67;const lim=soft?45:P.sp;while(acc>=lim&&!over){acc-=lim;down()}if(!over)draw()}
  function reset(){clearInterval(tm);g=Array.from({length:NH},()=>Array(NW).fill(0));for(let r=NH-P.junk;r<NH&&P.junk;r++){const h=Math.random()*NW|0;g[r]=Array.from({length:NW},(_,i)=>i==h?0:'G')}
    lines=0;score=0;over=0;run=0;acc=0;soft=0;nx=pick();spawn();stats();draw('Appuie sur Jouer')}
  const A={l:()=>mv(-1),r:()=>mv(1),t:spin,d:()=>{if(run)down()},h:hard};
  el.querySelectorAll('.pad button').forEach(b=>b.onclick=()=>A[b.dataset.a]());
  const kd=e=>{const k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(k))e.preventDefault();if(k=='ArrowLeft'||k=='q')mv(-1);else if(k=='ArrowRight'||k=='d')mv(1);else if(k=='ArrowUp'||k=='z')spin();else if(k=='ArrowDown'||k=='s')soft=1;else if(k==' ')hard()},ku=e=>{if(e.key=='ArrowDown'||e.key=='s')soft=0};
  addEventListener('keydown',kd);addEventListener('keyup',ku);
  re.onclick=()=>{reset();run=1;tm=setInterval(step,16)};reset();
  return()=>{clearInterval(tm);removeEventListener('keydown',kd);removeEventListener('keyup',ku)};
});
