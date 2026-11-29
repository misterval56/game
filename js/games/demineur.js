/* Démineur — niveaux : taille de grille et nombre de mines (p.w, p.h, p.m). Clic droit ou mode 🚩 pour les drapeaux. */
Bazar.reg('demineur',function(el,api){
  const{w,h,m}=api.p;let B,fl,rev,over,first,t,tm,mode=0;
  const fs=Math.max(11,Math.min(20,Math.floor(440/Math.max(w,h)*.5)));
  el.innerHTML='<div class="seg"><button id="m0" aria-pressed="true">🔍 Creuser</button><button id="m1" aria-pressed="false">🚩 Drapeau</button></div><div class="board mine" id="b" style="grid-template-columns:repeat('+w+',1fr);font-size:'+fs+'px"></div><p class="msg" id="m"></p><div class="row"><button class="btn" id="re">Rejouer</button></div>';
  const b=el.querySelector('#b'),msg=el.querySelector('#m'),stats=()=>api.stats([['Mines',m-fl],['Temps',t]]);
  const nb=i=>{const r=i/w|0,c=i%w,o=[];for(let a=-1;a<=1;a++)for(let d=-1;d<=1;d++){if(!a&&!d)continue;const rr=r+a,cc=c+d;if(rr>=0&&rr<h&&cc>=0&&cc<w)o.push(rr*w+cc)}return o};
  function draw(){b.innerHTML='';B.forEach((q,i)=>{const e=document.createElement('button');
    if(q.o){e.className='o'+(q.m?' bm':'');e.textContent=q.m?'💣':q.n||'';if(q.n)e.dataset.n=q.n}else if(q.f)e.textContent='🚩';
    e.setAttribute('aria-label','Case '+(i+1));e.onclick=()=>act(i);e.oncontextmenu=ev=>{ev.preventDefault();flag(i)};b.append(e)})}
  function plant(s){const safe=new Set([s,...nb(s)]);let n=0;while(n<m){const i=Math.random()*w*h|0;if(!B[i].m&&!safe.has(i)){B[i].m=1;n++}}B.forEach((q,i)=>q.n=nb(i).filter(j=>B[j].m).length)}
  function flag(i){if(over||B[i].o)return;B[i].f^=1;fl+=B[i].f?1:-1;beep(400,.03);stats();draw()}
  function open(i){const st=[i];while(st.length){const j=st.pop(),q=B[j];if(q.o||q.f)continue;q.o=1;rev++;if(!q.n&&!q.m)nb(j).forEach(k=>st.push(k))}}
  function act(i){if(over)return;if(mode)return flag(i);const q=B[i];if(q.f||q.o)return;
    if(first){first=0;plant(i);tm=setInterval(()=>{t++;stats()},1000)}
    if(q.m){over=1;clearInterval(tm);B.forEach(z=>{if(z.m)z.o=1});beep(120,.5,'sawtooth');msg.textContent='Boum ! Tu as touché une mine.';draw();return}
    open(i);beep(500,.04);draw();
    if(rev==w*h-m){over=1;clearInterval(tm);msg.textContent='Bravo, grille déminée en '+t+' s !';beep(900,.3,'triangle');api.win()}}
  function reset(){clearInterval(tm);B=Array.from({length:w*h},()=>({m:0,o:0,f:0,n:0}));fl=0;rev=0;over=0;first=1;t=0;msg.textContent='Clic droit ou mode 🚩 pour poser un drapeau.';stats();draw()}
  ['m0','m1'].forEach((id,n)=>el.querySelector('#'+id).onclick=()=>{mode=n;el.querySelector('#m0').setAttribute('aria-pressed',!n);el.querySelector('#m1').setAttribute('aria-pressed',!!n)});
  el.querySelector('#re').onclick=reset;reset();
  return()=>clearInterval(tm);
});
