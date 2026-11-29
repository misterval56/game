/* Cube Dash — 6 niveaux. Légende : ^ pique · # bloc · H grand bloc · _ trou · o tremplin · v pique de plafond · = bloc de plafond.
   Les niveaux sont générés puis vérifiés par un robot (ils sont tous réalisables). */
const CELL=30,G=220,CY=44,JV=-13.5,PADV=-15.5,GRAV=.85;
const THEMES=[
 {n:'Néon',c:['#2b1a6b','#0f6a8a'],a:'#4de1ff'},{n:'Lave',c:['#5a1030','#b8421a'],a:'#ffc857'},
 {n:'Espace',c:['#050a30','#3b1a7a'],a:'#c084fc'},{n:'Glace',c:['#0c3a5e','#5fb7e5'],a:'#e0f7ff'},
 {n:'Cyber',c:['#06241a','#0c6b4a'],a:'#3ddc97'},{n:'Enfer',c:['#1a0008','#7a0f2b'],a:'#ff5d73'},
 {n:'Jungle',c:['#0b2a0b','#3a7a1a'],a:'#b6ff4d'},{n:'Abysses',c:['#00121f','#003a5c'],a:'#4d9bff'}];
const LV=[{"sp":5,"ex":3,"s":"#^ ^ # ^ #^ # # ^ ^ # ^ ^ H # #^ # ^^ H ^^ H # #^ # ^ # ^^ # #^ ^^ #^ ^ ^^ #^ ^ ^ # # H H #^ H H ^ ^^"},{"sp":5.4,"ex":3,"s":"^ ^ _^ o_ ^# # ^^^ # ^# o_ H ^^ v ^# # #^ H ^# H _^ # #^# # ^^ ^^ H ^# v ^ #^# ^# _ __ _^ _ #^# = ^ ^^ #^ # ^ ^ v #^ # ^^^ _^ o_ o_"},{"sp":5.9,"ex":2,"s":"__ # ^# ^^ ^ v H ^# H __ v H # # __ o_ H ^^^ o_ __ ^# _ _ # ^ ^ #^# #^ # __ _ ^ # v ^ _^ #^ ^ o_ # # o_ ^ v # v #^# #^ ^^ # v ^# o_ ^^ ^^^ #^#"},{"sp":6.4,"ex":2,"s":"#^# _ ^ ^ ^ ^ ^^ _ #^# #H o__ == ^^^ H #^# _ _^ ___ # ___ o_ o__ ^# ^^ == __ ^^ ^# ^ ^ ^^^ H^ _ vv #^ _ ^^^ vv ^ = ^^ H __ # H # ^_^ # H == H ^^ # H^ o^^ == # _ ^ ^v # #"},{"sp":6.9,"ex":2,"s":"o_ o_ ^^^ _ v H^ #H ^# o_ ^v H ^# _^ ^# ^^ H^ #^ #^# v^ ^ v # #^# v ^^ o__ ^v H^ ___ _^ H ^# _ ^# ___ o_ __ ^_^ _^ == ^# #H H^ ^v ___ # v ^ ^^ vv __ ^v ^^^ #^ o__ v^ ^ ^ # #^ _^ == ^^^ o^^ #^ H^ o^^ #"},{"sp":7.4,"ex":1,"s":"^_^ o___ ^^^ #H # v^ o^^ ___ ^^^^ ^# ^^v ____ H^ ^ ___ __ ^^^^ __ o___ ____ _ ^ ^^v ^^^ _ H ___ v_ ^# ^^ === o_ #^# v_ _ = ^^^ H#H ____ H#H vv ^^v H^ #^ #H ^v o_ ^^v v^ ^ _v v v H#H ^# # === __ v_ ^ v o___ o_ H^ ^^ ^^ ____ vv _ _v ^ ____ =^ __"},{"sp":7.9,"ex":1,"s":"^^^ === #^ vvv ____ ^_^ _ _v H #H o^^ v^ __ _v __ ____ H^ = == ^^^^ H#H ___ H#H # ^_^ v ^ H#H ^^^ vv o__ ^^ === o^^ ^^^ ^^ o__ o_ H^ __ == =^ ^ #^ vv o_ == ^^v ^v #H == H^ o__ # _v v^ H^ == H^ v_ _v ^ ____ # H^ H^ v_ ____ ^^^^ ^^v ^# ^_^ # H _v ^_^ ^^v v o___ o_"},{"sp":8.4,"ex":1,"s":"^_^ === ____ ^ _^ v ^^ _v vvv H^ o_ ____ ^v _^ o^^ ^ o^^ o___ === __ H#H vvv o___ ^^v =^ H^ #H ^ # # o^^ __ _ ^_^ H^ v_ vvv === H#H o_ = = ^^ === ^ #^# ^ ___ H#H v_ H^ vvv == = #^ =^ ____ =^ vvv _ ^^v #^# H#H ^^v _v ___ = H#H ^# o___ = vvv # _v #^ === == _v o__ ___ o__ o_ H v^ ___ vv vv ^v # =="}];
function build(s,sp,ex){const ob=[];let wx=520;const gap=Math.ceil(sp*32/30)+ex;s.split(' ').forEach(t=>{[...t].forEach((ch,i)=>ob.push({x:wx+i*CELL,t:ch}));wx+=t.length*CELL+gap*CELL});return{ob,end:wx+200}}
function sim(s,jump,sp,ob){
  const py=s.y;if(jump&&s.gnd){s.vy=JV;s.gnd=0}
  s.vy+=GRAV;s.y+=s.vy;s.gnd=0;s.d+=sp;
  const cx=s.d+85;let ground=true;
  for(const o of ob){const sx=o.x-s.d;if(sx>110||sx<-40)continue;if(o.t=='_'&&cx>o.x+4&&cx<o.x+26)ground=false}
  if(ground&&s.y>=G-30){s.y=G-30;s.vy=0;s.gnd=1}
  for(const o of ob){const sx=o.x-s.d;if(sx>110||sx<-40)continue;const t=o.t;
    if(t=='#'||t=='H'){const top=G-(t=='H'?60:30);if(100>sx+2&&70<sx+28){if(py+30<=top+2&&s.y+30>=top&&s.vy>=0){s.y=top-30;s.vy=0;s.gnd=1}else if(s.y+30>top+3)s.dead=1}}
    else if(t=='^'){if(96>sx+7&&74<sx+23&&s.y+26>G-22)s.dead=1}
    else if(t=='v'){if(96>sx+8&&74<sx+22&&s.y<132)s.dead=1}
    else if(t=='='){if(100>sx&&70<sx+30&&s.y<148)s.dead=1}
    else if(t=='o'){if(s.gnd&&100>sx&&70<sx+30&&s.y>=G-31){s.vy=PADV;s.gnd=0}}}
  if(s.y<CY||s.y>310)s.dead=1;
}
if(typeof module!='undefined')module.exports={build,sim,G};
Bazar.reg('cube',function(el,api){
  const W=480,H=270,L=api.i,T=THEMES[L],D=LV[L];
  const[x,c,re]=cvs(el,W,H,'Espace, flèche haut ou touche l’écran (maintiens pour sauter en boucle). Piques, trous, plafond, tremplins !');
  let s,ob,end0,rot,tm,run,over,att=0,pr=0,pt=[],f=0,dying=0,hold=0,buf=0,P=S.get('dash-p',[]);while(P.length<8)P.push(0);
  const stats=()=>api.stats([['Essais',att],['Progrès',pr+'%'],['Meilleur',P[L]+'%']]);
  const B=build(D.s,D.sp,D.ex);ob=B.ob;end0=B.end;
  function draw(m){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,T.c[0]);g.addColorStop(1,T.c[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
    const d=s.d;x.fillStyle='rgba(255,255,255,'+Math.max(0,1-(f%36)/36)*.08+')';x.fillRect(0,0,W,H);
    x.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<7;i++){const bx=((i*110-d*.25)%770+770)%770-140;x.beginPath();x.moveTo(bx,G);x.lineTo(bx+70,G-60-(i%3)*30);x.lineTo(bx+140,G);x.fill()}
    x.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<14;i++)x.fillRect(((i*67-d*.1)%520+520)%520-20,(i*37)%90+50,2,2);
    x.fillStyle='#0a0e24';x.fillRect(0,G,W,H-G);x.fillRect(0,0,W,CY);
    x.fillStyle=T.a;x.fillRect(0,G,W,3);x.fillRect(0,CY-3,W,3);x.globalAlpha=.22;for(let i=0;i<14;i++)x.fillRect(((i*40-d)%560+560)%560-40,G+14,24,2);x.globalAlpha=1;
    ob.forEach(o=>{const sx=o.x-d;if(sx<-40||sx>W+10||o.t!='_')return;x.fillStyle='#04030c';x.fillRect(sx,G,30,H-G);x.fillStyle=T.a;x.fillRect(sx-2,G,2,H-G);x.fillRect(sx+30,G,2,H-G)});
    x.shadowBlur=12;x.shadowColor=T.a;
    ob.forEach(o=>{const sx=o.x-d,t=o.t;if(sx<-40||sx>W+10||t=='_')return;
      if(t=='#'||t=='H'){const h=t=='H'?60:30;x.fillStyle='#10163a';x.strokeStyle=T.a;x.lineWidth=2;x.fillRect(sx,G-h,30,h);x.strokeRect(sx+1,G-h+1,28,h-2)}
      else if(t=='^'){x.fillStyle='#ff5d73';x.beginPath();x.moveTo(sx,G);x.lineTo(sx+15,G-30);x.lineTo(sx+30,G);x.fill()}
      else if(t=='v'){x.fillStyle='#ff5d73';x.beginPath();x.moveTo(sx,CY);x.lineTo(sx+15,140);x.lineTo(sx+30,CY);x.fill()}
      else if(t=='='){x.fillStyle='#10163a';x.strokeStyle='#ff5d73';x.lineWidth=2;x.fillRect(sx,CY,30,104);x.strokeRect(sx+1,CY+1,28,102)}
      else if(t=='o'){x.fillStyle='#ffc857';x.shadowColor='#ffc857';x.beginPath();x.roundRect(sx+3,G-8-Math.sin(f/4)*2,24,8,4);x.fill();x.shadowColor=T.a}});
    x.shadowBlur=0;pt.forEach(p=>{x.globalAlpha=Math.min(1,p.l/18);x.fillStyle=p.c;x.fillRect(p.x,p.y,4,4)});x.globalAlpha=1;
    if(!dying&&!over||m&&m[0]=='N'){x.save();x.translate(85,s.y+15);x.rotate(rot);x.shadowBlur=14;x.shadowColor='#ffd23f';x.fillStyle='#ffd23f';x.fillRect(-15,-15,30,30);x.shadowBlur=0;x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(-14,-14,28,28);x.fillStyle='#0a0e24';x.fillRect(-8,-7,6,7);x.fillRect(3,-7,6,7);x.fillRect(-8,5,17,3);x.restore()}
    x.fillStyle='rgba(255,255,255,.2)';x.fillRect(20,12,W-40,6);x.fillStyle=T.a;x.fillRect(20,12,(W-40)*pr/100,6);x.fillStyle='#eef0ff';x.font='600 13px Outfit,sans-serif';x.textAlign='left';x.fillText(pr+'%  ·  essai '+(att+1),20,34);ov(x,W,H,m)}
  function save(){if(pr>P[L]){P[L]=pr;S.set('dash-p',P)}stats()}
  function die(){att++;save();dying=30;beep(140,.5,'sawtooth');for(let i=0;i<34;i++)pt.push({x:85,y:s.y+15,vx:(Math.random()-.5)*9,vy:(Math.random()-.5)*9,l:30,c:i%2?'#ffd23f':T.a})}
  function win(){clearInterval(tm);over=1;pr=100;P[L]=100;S.set('dash-p',P);stats();beep(660,.15,'triangle');setTimeout(()=>beep(880,.3,'triangle'),160);draw('Niveau réussi !');api.win()}
  function step(){f++;pt.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.l--});pt=pt.filter(p=>p.l>0);
    if(dying){dying--;if(dying)draw();else{clearInterval(tm);over=1;draw('Crash · '+pr+'% — touche pour rejouer')}return}
    sim(s,hold||buf>0,D.sp,ob);buf=Math.max(0,buf-1);
    if(s.gnd)rot=Math.round(rot/1.5708)*1.5708;else rot+=.12;
    pr=Math.min(100,s.d/end0*100|0);if(f%2==0)pt.push({x:85,y:s.y+28,vx:-D.sp*.5,vy:(Math.random()-.5)*1.5,l:18,c:T.a});
    if(s.dead){die();return}if(s.d>=end0){win();return}draw()}
  function reset(){clearInterval(tm);s={y:G-30,vy:0,d:0,gnd:1,dead:0};rot=0;pt=[];run=over=dying=0;pr=0;stats();draw('Touche pour sauter')}
  const press=()=>{if(dying)return;if(over&&pr<100)reset();if(!run){run=1;tm=setInterval(step,16)}hold=1;buf=8};
  const kd=e=>{if(e.key==' '||e.key=='ArrowUp'){e.preventDefault();press()}},ku=e=>{if(e.key==' '||e.key=='ArrowUp')hold=0};
  addEventListener('keydown',kd);addEventListener('keyup',ku);c.onpointerdown=press;c.onpointerup=c.onpointerleave=()=>hold=0;
  re.onclick=()=>{clearInterval(tm);reset();press()};reset();
  return()=>{clearInterval(tm);removeEventListener('keydown',kd);removeEventListener('keyup',ku)};
});
