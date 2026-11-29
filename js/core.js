/* Le Bazar à jeux — noyau commun : sons, stockage, outils, menu, chargement, plein écran.
   Chaque jeu vit dans js/games/<id>.js et s'enregistre avec Bazar.reg('<id>', function(el, api){ ... return nettoyage }) */
const $=s=>document.querySelector(s);
const LOAD_MS=5000;
const _si=window.setInterval.bind(window),_ci=window.clearInterval.bind(window),RA={};let rid=0;
window.setInterval=(f,t,...a)=>{if(t!=16)return _si(f,t,...a);const id='r'+(++rid);let last=performance.now(),acc=0;RA[id]=1;(function l(n){if(!RA[id])return;acc+=Math.min(100,n-last);last=n;while(acc>=16.67&&RA[id]){f();acc-=16.67}requestAnimationFrame(l)})(last);return id};
window.clearInterval=id=>{if(typeof id=='string')delete RA[id];else _ci(id)};
const S={get(k,d){try{const v=localStorage.getItem('bz-'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('bz-'+k,JSON.stringify(v))}catch(e){}}};

/* Son */
let AC,snd=S.get('snd',true);
function beep(f=440,d=.08,type='sine',v=.05){if(!snd)return;try{AC=AC||new(window.AudioContext||webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type=type;if(AC.state=='suspended')AC.resume();o.frequency.setValueAtTime(f,AC.currentTime);o.frequency.exponentialRampToValueAtTime(f*(type=='sawtooth'?.5:type=='triangle'?1.3:1),AC.currentTime+d);g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
function sndUI(){const b=$('#snd');b.textContent='Son : '+(snd?'oui':'non');b.setAttribute('aria-pressed',snd)}
$('#snd').onclick=()=>{snd=!snd;S.set('snd',snd);sndUI();beep(600)};sndUI();
let music=S.get('mus',false),mi=0,mt;
const PAT=[0,3,7,10,12,10,7,3,0,5,8,12,15,12,8,5];
function musUI(){const b=$('#mus');b.textContent='Musique : '+(music?'oui':'non');b.setAttribute('aria-pressed',music)}
function musLoop(){clearInterval(mt);if(music)mt=setInterval(()=>{if(snd)beep(196*2**(PAT[mi++%16]/12),.2,'triangle',.014)},240)}
$('#mus').onclick=()=>{music=!music;S.set('mus',music);musUI();musLoop()};musUI();musLoop();

/* Confettis */
const fx=$('#fx'),fc=fx.getContext('2d');let ps=[];
function confetti(){fx.width=innerWidth;fx.height=innerHeight;const run=ps.length>0;for(let i=0;i<130;i++)ps.push({x:fx.width/2,y:fx.height*.4,vx:(Math.random()-.5)*15,vy:-Math.random()*15-3,c:['#ff5d73','#ffc857','#4de1ff','#9b7bff'][i%4],r:Math.random()*7+4,l:100});if(!run)cloop()}
function cloop(){fc.clearRect(0,0,fx.width,fx.height);ps=ps.filter(p=>p.l-->0);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.35;fc.globalAlpha=Math.min(1,p.l/30);fc.fillStyle=p.c;fc.fillRect(p.x,p.y,p.r,p.r*.6)});if(ps.length)requestAnimationFrame(cloop);else fc.clearRect(0,0,fx.width,fx.height)}

/* Outils partagés par les jeux */
function swipe(el,fn){let sx,sy;el.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});el.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;fn(Math.abs(dx)>Math.abs(dy)?[dx>0?1:-1,0]:[0,dy>0?1:-1])},{passive:true})}
function cvs(el,w,h,hint){el.innerHTML='<canvas id="cv" width="'+w+'" height="'+h+'" style="aspect-ratio:'+w+'/'+h+'"></canvas><div class="row"><button class="btn" id="re">Jouer</button></div><p class="hint">'+hint+'</p>';const c=el.querySelector('#cv');return[c.getContext('2d'),c,el.querySelector('#re')]}
function ov(x,w,h,m){if(!m)return;x.fillStyle='rgba(14,10,31,.78)';x.fillRect(0,0,w,h);x.fillStyle='#f4f0ff';x.textAlign='center';x.font='22px Bungee,sans-serif';x.fillText(m,w/2,h/2)}
function keys(){const k={},d=e=>{k[e.key]=1;if(e.key.startsWith('Arrow')||e.key==' ')e.preventDefault()},u=e=>k[e.key]=0;addEventListener('keydown',d);addEventListener('keyup',u);return[k,()=>{removeEventListener('keydown',d);removeEventListener('keyup',u)}]}
/* Joli rendu : halo lumineux autour d'une forme */
function glow(x,col,b,fn){x.save();x.shadowColor=col;x.shadowBlur=b;fn();x.restore()}

/* Menu de jeu : choix du niveau (cfg: t titre, d texte, L noms des niveaux, best(i), lock(i)) */
function lvlMenu(el,api,cfg,start){
  el.innerHTML='<div class="gm"><h3>'+cfg.t+'</h3><p class="hint">'+cfg.d+'</p><div class="lv">'+cfg.L.map((n,i)=>{const lk=cfg.lock&&cfg.lock(i);return'<button class="lvb" data-i="'+i+'"'+(lk?' disabled':'')+'><b>'+(lk?'🔒':i+1)+'</b><span>'+n+'</span><small>'+(lk?'Termine le niveau '+i:cfg.best?cfg.best(i):'')+'</small></button>'}).join('')+'</div></div>';
  api.stats([]);el.querySelectorAll('.lvb').forEach(b=>b.onclick=()=>start(+b.dataset.i));
}
function backBtn(el,fn){el.querySelector('.row').insertAdjacentHTML('beforeend','<button class="back" id="mn" style="margin-left:10px">☰ Niveaux</button>');el.querySelector('#mn').onclick=fn}

/* Registre : un fichier par jeu (js/games/<id>.js), chargé à la demande.
   Chaque niveau = [objectif affiché, paramètres passés au jeu (api.p), score cible (api.t)], généré par LVL(). */
const IMPL={};
const Bazar={reg:(id,fn)=>IMPL[id]=fn};
const TIERS=['Débutant','Facile','Normal','Difficile','Expert','Maître','Légende','Impossible'];
const lerp=(a,b,k)=>a+(b-a)*k,rd=Math.round;
function LVL(n,f,names){return Array.from({length:n},(_,i)=>{const k=n>1?i/(n-1):0,[g,p,t]=f(i,k);return{n:names?names[i]:TIERS[rd(k*7)],g,p,t}})}
const CATS=[
 {id:'arcade',n:'Arcade',e:'🕹️',c:'#ff5d73'},{id:'action',n:'Action & vitesse',e:'⚡',c:'#ff9f43'},
 {id:'reflexion',n:'Réflexion',e:'🧩',c:'#9b7bff'},{id:'plateau',n:'Jeux de plateau',e:'♟️',c:'#4de1ff'},{id:'mots',n:'Mots',e:'🔤',c:'#3ddc97'}];
const MN=[4,5,6,8,10,12,14,15],MC=[4,5,4,4,5,6,7,6],T48=[64,128,256,512,1024,2048,4096];
const CUBE=['Néon','Lave','Espace','Glace','Cyber','Enfer','Jungle','Abysses'];
const DM=[[6,6,4],[7,7,7],[8,8,10],[9,9,12],[10,10,18],[11,11,24],[12,12,32],[14,12,40]];
const GAMES=[
 {id:'snake',cat:'arcade',t:'Snake',e:'🐍',c:'#4de1ff',d:'Mange, grandis, accélère.',best:()=>'Record '+S.get('snake-best',0),
  lv:LVL(8,(i,k)=>{const t=[8,10,12,15,18,22,26,30][i];return['Mange '+t+' pommes',{sp:rd(lerp(150,72,k)),obs:rd(lerp(0,26,k)),wrap:+(i==0)},t]})},
 {id:'pacman',cat:'arcade',t:'Pac-Man',e:'🟡',c:'#ffd23f',d:'Mange tous les points, fuis les fantômes.',best:()=>'Record '+S.get('pac-best',0),
  lv:LVL(8,(i,k)=>{const gh=[1,1,2,2,3,3,4,5][i];return[gh+' fantôme'+(gh>1?'s':'')+' · nettoie le labyrinthe',{gh,ms:rd(lerp(155,92,k))}]})},
 {id:'casse',cat:'arcade',t:'Casse-briques',e:'🧱',c:'#3ddc97',d:'Démolis le mur de briques.',best:()=>'Record '+S.get('brk-best',0),
  lv:LVL(8,(i,k)=>{const rows=i+2,hp=[0,0,2,3,4,6,8,9][i];return[rows+' rangées'+(hp?' · briques blindées':''),{rows,sp:lerp(5,8.5,k),hp}]})},
 {id:'flappy',cat:'arcade',t:'Flappy',e:'🐤',c:'#ff7ab8',d:'Un seul bouton, des tuyaux partout.',best:()=>'Record '+S.get('flap-best',0),
  lv:LVL(8,(i,k)=>{const t=[8,12,18,25,32,40,50,65][i];return['Passe '+t+' tuyaux',{gap:rd(lerp(178,112,k)),v:lerp(2.2,3.5,k)},t]})},
 {id:'pong',cat:'arcade',t:'Pong',e:'🏓',c:'#e2e8f0',d:'Premier à 7 points contre l’IA.',best:()=>S.get('pong-best',0)+' victoires',
  lv:LVL(8,(i,k)=>['Bats une IA '+['lente','tranquille','moyenne','rapide','très rapide','redoutable','féroce','presque parfaite'][i],{ai:lerp(2.1,5.2,k)}])},
 {id:'invaders',cat:'arcade',new:1,t:'Invaders',e:'👾',c:'#a3e635',d:'Détruis la flotte d’envahisseurs.',best:()=>'Record '+S.get('inv-best',0),
  lv:LVL(8,(i,k)=>{const rows=[2,3,3,4,4,5,5,5][i],cols=[5,6,6,7,7,8,8,9][i];return[rows*cols+' envahisseurs',{rows,cols,sp:lerp(.5,1.5,k),fr:lerp(.004,.018,k)}]})},
 {id:'tetris',cat:'arcade',new:1,t:'Tetris',e:'🟦',c:'#6d85ff',d:'Empile les blocs, complète les lignes.',best:()=>'Record '+S.get('tet-best',0),
  lv:LVL(8,(i,k)=>{const t=[5,8,10,12,15,20,25,30][i],junk=[0,0,0,2,3,4,5,6][i];return['Fais '+t+' lignes'+(junk?' · départ encombré':''),{sp:rd(lerp(900,110,k)),junk},t]})},
 {id:'course',cat:'action',t:'Course',e:'🏎️',c:'#ff9f43',d:'Longues courses, pièces, trafic et 3 vies.',best:()=>'Record '+S.get('car-best',0),
  lv:LVL(8,(i,k)=>{const t=[150,250,400,550,750,950,1200,1500][i];return['Roule jusqu’à '+t+' points',{s0:rd(lerp(4,9,k)),sm:rd(lerp(8,18,k)),d:lerp(.04,.1,k),w:i<2?0:lerp(.3,1.3,k),co:i?lerp(.3,.6,k):0,cn:lerp(.012,.06,k)},t]})},
 {id:'cube',cat:'action',t:'Cube Dash',e:'🟨',c:'#38bdf8',d:'Piques, trous, plafond, tremplins : style Geometry Dash.',best:()=>'Niveaux '+S.get('dash-p',[]).filter(v=>v>=100).length+'/8',
  lv:LVL(8,i=>['Arrive à 100 % · '+['piques et blocs','trous et tremplins','plafond piégé','plus vite, plus serré','enchaînements durs','presque impossible','vitesse folle','le boss final'][i],{}],CUBE)},
 {id:'saut',cat:'action',new:1,t:'Saut',e:'🦘',c:'#facc15',d:'Rebondis de plateforme en plateforme, toujours plus haut.',best:()=>'Record '+S.get('saut-best',0),
  lv:LVL(8,(i,k)=>{const t=[100,200,300,450,600,800,1000,1300][i];return['Monte à '+t+' m',{gap:rd(lerp(55,105,k)),mv:lerp(0,.4,k),br:lerp(0,.3,k)},t]})},
 {id:'taupe',cat:'action',t:'Taupe',e:'🐹',c:'#d4a373',d:'Tape les taupes en 30 s. Attention aux bombes !',best:()=>'Record '+S.get('mole-best',0),
  lv:LVL(8,(i,k)=>{const t=[8,11,14,17,20,23,26,29][i];return[t+' taupes en 30 s',{ms:rd(lerp(980,520,k)),min:rd(lerp(580,310,k)),b:[0,.05,.1,.15,.2,.25,.3,.35][i]},t]})},
 {id:'cible',cat:'action',new:1,t:'Cible',e:'🎯',c:'#fb7185',d:'Entraîne ta visée : clique les cibles à toute vitesse.',best:()=>'Record '+S.get('cible-best',0),
  lv:LVL(8,(i,k)=>{const t=[10,15,20,25,30,35,40,45][i];return[t+' cibles en 25 s',{r:rd(lerp(34,16,k)),life:rd(lerp(1500,650,k))},t]})},
 {id:'2048',cat:'reflexion',t:'2048',e:'🔢',c:'#9b7bff',d:'Fusionne les tuiles pour atteindre la cible.',best:()=>'Record '+S.get('2048-best',0),
  lv:LVL(7,i=>['Atteins la tuile '+T48[i],{t:T48[i]}])},
 {id:'memory',cat:'reflexion',t:'Memory',e:'🧠',c:'#ffc857',d:'Retrouve toutes les paires le plus vite possible.',best:()=>{const v=S.get('mem-best',null);return v?'Record '+Math.floor(v/60)+':'+String(v%60).padStart(2,'0'):'Pas encore de record'},
  lv:LVL(8,i=>[MN[i]+' paires',{n:MN[i],c:MC[i]}])},
 {id:'simon',cat:'reflexion',t:'Simon',e:'🎵',c:'#c084fc',d:'Répète la mélodie qui s’allonge.',best:()=>'Record niveau '+S.get('simon-best',0),
  lv:LVL(8,(i,k)=>{const t=[4,6,8,10,12,15,18,22][i];return['Atteins la séquence '+t,{st:rd(lerp(620,270,k))},t]})},
 {id:'taquin',cat:'reflexion',new:1,t:'Taquin',e:'🔀',c:'#2dd4bf',d:'Remets les tuiles dans l’ordre en les faisant glisser.',best:()=>'Coups : voir les niveaux',
  lv:LVL(7,i=>{const n=[3,3,3,4,4,4,5][i];return[n+'×'+n+' · '+['facile','mélangé','très mélangé','grand','grand et mélangé','expert','géant'][i],{n,sh:[15,50,150,40,120,300,200][i]}]})},
 {id:'ampoules',cat:'reflexion',new:1,t:'Ampoules',e:'💡',c:'#fde047',d:'Éteins toutes les ampoules : chaque clic change les voisines.',best:()=>'Casse-tête',
  lv:LVL(8,i=>{const n=[3,3,4,4,5,5,5,6][i];return['Grille '+n+'×'+n,{n,sh:[3,6,5,9,7,12,18,20][i]}]})},
 {id:'demineur',cat:'reflexion',new:1,t:'Démineur',e:'💣',c:'#94a3b8',d:'Dévoile toutes les cases sans toucher une mine.',best:()=>'Casse-tête',
  lv:LVL(8,i=>[DM[i][0]+'×'+DM[i][1]+' · '+DM[i][2]+' mines',{w:DM[i][0],h:DM[i][1],m:DM[i][2]}])},
 {id:'morpion',cat:'plateau',t:'Morpion',e:'⭕',c:'#ff5d73',d:'Aligne trois symboles avant l’IA.',best:()=>S.get('ttt-sc',{w:0}).w+' victoires',
  lv:LVL(6,i=>[i<5?'Bats l’IA':'Tiens au moins le match nul',{e:[.9,.65,.45,.25,.1,0][i],dw:+(i==5)}])},
 {id:'puissance4',cat:'plateau',t:'Puissance 4',e:'🔴',c:'#f43f5e',d:'Aligne quatre jetons avant l’ordi.',best:()=>S.get('p4-sc',{w:0}).w+' victoires',
  lv:LVL(7,i=>['L’ordi '+(i?'anticipe '+i+' coup'+(i>1?'s':''):'joue au hasard'),{d:i}])},
 {id:'pendu',cat:'mots',new:1,t:'Pendu',e:'🪢',c:'#34d399',d:'Devine les mots lettre par lettre avant la pendaison.',best:()=>'Record '+S.get('pendu-best',0),
  lv:LVL(8,i=>{const r=[1,2,2,3,3,3,4,5][i],e=[9,8,8,7,7,6,6,5][i];return[r+' mot'+(r>1?'s':'')+' · '+e+' erreurs permises',{rounds:r,errs:e}]})},
 {id:'mots',cat:'mots',new:1,t:'Mots',e:'🔠',c:'#22d3ee',d:'Trouve le mot secret de 5 lettres, comme à Wordle.',best:()=>'Record '+S.get('mots-best',0),
  lv:LVL(8,i=>{const tr=[8,7,6,6,5,5,4,4][i];return['Mot de 5 lettres en '+tr+' essais',{tries:tr,hard:+(i>=4)}]})}
];
const catOf=g=>CATS.find(x=>x.id==g.cat);
const TIPS=['Astuce : le bouton ⛶ passe le jeu en plein écran.','Tes records sont gardés sur cet appareil.','Réussis un niveau pour débloquer le suivant.','Sur mobile, glisse le doigt pour jouer.'];
const loadJS=src=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>ko(new Error(src));document.head.append(s)});
const toast=document.createElement('div');toast.id='toast';toast.hidden=true;$('#frame').append(toast);
let clean=null,tok=0,cur=null;
const stop=()=>{if(clean)clean();clean=null};

/* ---------- Accueil façon portail de jeux ---------- */
const tile=(g,i)=>{const v=S.get('lv-'+g.id,1)-1,n=g.lv.length,pc=Math.min(100,v/n*100|0),h=[...g.id].reduce((a,ch)=>a*31+ch.charCodeAt(0),7);
  const deco=[0,1,2].map(j=>'<i style="--x:'+(6+(h*(j+3)%72))+'%;--y:'+(6+(h*(j+5)%62))+'%;--r:'+(j*45-30)+'deg">'+g.e+'</i>').join('');
  return'<a class="tile" href="#'+g.id+'" style="--ac:'+g.c+';animation-delay:'+(i||0)*40+'ms"><div class="art">'+deco+'<b>'+g.e+'</b>'+(g.new?'<em class="tag">NOUVEAU</em>':'')+'<span class="lvc">'+n+' niveaux</span></div><div class="meta"><h3>'+g.t+'</h3><p>'+g.best()+'</p></div><div class="pg"><i style="width:'+pc+'%"></i></div></a>'};
const sec=(id,title,list,ac,sub)=>list.length?'<section class="sec" id="sec-'+id+'" style="--ac:'+ac+'"><h2>'+title+(sub?' <small>'+sub+'</small>':'')+'</h2><div class="grid">'+list.map(tile).join('')+'</div></section>':'';
function renderHome(q){
  const hero=$('#hero'),box=$('#sections');
  if(q){hero.innerHTML='';const r=GAMES.filter(g=>(g.t+' '+g.d+' '+catOf(g).n).toLowerCase().includes(q));box.innerHTML=r.length?sec('r','Résultats',r,'#ffc857',r.length+' jeu'+(r.length>1?'x':'')):'<p class="empty">Aucun jeu ne correspond à « '+q.replace(/</g,'&lt;')+' ».</p>';return}
  const d=new Date(),gd=GAMES[(d.getDate()*3+d.getMonth())%GAMES.length],h=[...gd.id].reduce((a,ch)=>a*31+ch.charCodeAt(0),7);
  hero.innerHTML='<div class="hero" style="--ac:'+gd.c+'"><div class="art">'+[0,1,2,3].map(j=>'<i style="--x:'+(5+(h*(j+3)%80))+'%;--y:'+(8+(h*(j+5)%70))+'%;--r:'+(j*40-30)+'deg">'+gd.e+'</i>').join('')+'<b>'+gd.e+'</b></div><div class="hero-tx"><span class="kick">★ JEU DU JOUR</span><h1>'+gd.t+'</h1><p>'+gd.d+'</p><div class="chips"><span class="cp">'+catOf(gd).e+' '+catOf(gd).n+'</span><span class="cp">'+gd.lv.length+' niveaux</span></div><a class="btn big" href="#'+gd.id+'">▶ Jouer</a></div></div>';
  const rec=S.get('recent',[]).map(id=>GAMES.find(g=>g.id==id)).filter(Boolean);
  box.innerHTML=sec('rec','Reprendre',rec.slice(0,6),'#ffc857')+sec('new','Nouveautés',GAMES.filter(g=>g.new),'#a3e635','jeux ajoutés récemment')+CATS.map(c=>sec(c.id,c.e+' '+c.n,GAMES.filter(g=>g.cat==c.id),c.c,GAMES.filter(g=>g.cat==c.id).length+' jeux')).join('')}
function renderCats(){$('#cats').innerHTML=[{id:'new',n:'Nouveautés',e:'🔥',c:'#a3e635'},...CATS].map(c=>'<button class="pill" data-c="'+c.id+'" style="--ac:'+c.c+'">'+c.e+' '+c.n+'</button>').join('');
  document.querySelectorAll('.pill').forEach(b=>b.onclick=()=>{const go=()=>{$('#q').value='';renderHome('');const e=document.getElementById('sec-'+b.dataset.c);e&&e.scrollIntoView({behavior:'smooth'})};if(location.hash){location.hash='';setTimeout(go,60)}else go()})}
$('#q').oninput=e=>{if(location.hash)location.hash='';renderHome(e.target.value.trim().toLowerCase())};
renderCats();

/* ---------- Menu d'un jeu : choix du niveau ---------- */
function menu(g){stop();cur=g;toast.hidden=true;$('#mb').hidden=true;$('#stats').innerHTML='';
  const v=S.get('lv-'+g.id,1),u=Math.min(g.lv.length,v);
  $('#stage').innerHTML='<div class="gm"><div class="gm-ico">'+g.e+'</div><p>'+g.d+'</p><h3>Choisis ton niveau</h3><div class="lvs">'+g.lv.map((l,i)=>'<button class="lvb'+(i<v-1?' done':'')+'" data-i="'+i+'"'+(i>=u?' disabled':'')+'><b>'+(i<v-1?'✓':i<u?i+1:'🔒')+'</b><span>'+l.n+'</span><small>'+l.g+'</small></button>').join('')+'</div><p class="best">'+g.best()+'</p></div>';
  document.querySelectorAll('.lvb').forEach(b=>b.onclick=()=>start(g,+b.dataset.i))}

/* ---------- Lance un niveau ---------- */
function start(g,i){stop();toast.hidden=true;const l=g.lv[i];let done=0;$('#stage').innerHTML='';$('#mb').hidden=false;
  const api={p:l.p,i,t:l.t,stats:a=>{$('#stats').innerHTML=[['Niveau',l.n],...a].map(([k,v])=>'<div class="chip"><b>'+v+'</b>'+k+'</div>').join('')},
    score:v=>{if(l.t&&v>=l.t)api.win()},
    win:()=>{if(done)return;done=1;const nx=i+1<g.lv.length;if(i+2>S.get('lv-'+g.id,1))S.set('lv-'+g.id,i+2);confetti();
      toast.innerHTML='<b>Niveau réussi !</b><span>'+(nx?'Niveau suivant débloqué : '+g.lv[i+1].n:'Tous les niveaux sont terminés')+'</span><button class="btn" id="tm">☰ Niveaux</button>';toast.hidden=false;$('#tm').onclick=()=>menu(g)}};
  clean=IMPL[g.id]($('#stage'),api)||null}

async function route(){
  const g=GAMES.find(x=>x.id==location.hash.slice(1)),my=++tok;
  stop();$('#home').hidden=!!g;$('#view').hidden=!g;$('#cats').hidden=!!g;toast.hidden=true;
  if(!g){document.title='Le Bazar à jeux';renderHome($('#q').value.trim().toLowerCase());return}
  S.set('recent',[g.id,...S.get('recent',[]).filter(x=>x!=g.id)].slice(0,8));
  document.title=g.t+' · Le Bazar';$('#vt').textContent=g.t;$('#view').style.setProperty('--ac',g.c);
  $('#similar').innerHTML=sec('sim','Jeux similaires',GAMES.filter(x=>x.cat==g.cat&&x.id!=g.id).slice(0,4),catOf(g).c);
  $('#stage').innerHTML='';$('#stats').innerHTML='';$('#mb').hidden=true;scrollTo(0,0);
  const ld=$('#ld');ld.hidden=false;
  ld.innerHTML='<div class="ld-ico">'+g.e+'</div><h3>'+g.t+'</h3><div class="ld-bar"><i></i></div><p class="ld-pct">0 %</p><p class="ld-step"></p><p class="ld-tip">'+TIPS[Math.random()*TIPS.length|0]+'</p>';
  const bar=ld.querySelector('i'),pc=ld.querySelector('.ld-pct'),sp=ld.querySelector('.ld-step'),M=['Préparation du terrain…','Chargement des graphismes…','Réglage de la difficulté…','Prêt !'];
  let err=0;const job=IMPL[g.id]?Promise.resolve():loadJS('js/games/'+g.id+'.js').catch(()=>err=1);
  await new Promise(r=>{const t0=performance.now();(function f(n){if(my!=tok)return r();const p=Math.min(1,(n-t0)/LOAD_MS);bar.style.width=p*100+'%';pc.textContent=Math.round(p*100)+' %';sp.textContent=M[Math.min(3,p*4|0)];p<1?requestAnimationFrame(f):r()})(t0)});
  await job;if(my!=tok)return;ld.hidden=true;
  if(err||!IMPL[g.id]){$('#stage').innerHTML='<p class="todo-msg">Impossible de charger <code>js/games/'+g.id+'.js</code>. Vérifie que le fichier existe.</p>';return}
  menu(g)}
addEventListener('hashchange',route);
$('#mb').onclick=()=>cur&&menu(cur);

/* Plein écran */
const fr=$('#frame');
$('#fs').onclick=()=>document.fullscreenElement?document.exitFullscreen():(fr.requestFullscreen||fr.webkitRequestFullscreen||(()=>{})).call(fr);
$('#fsx').onclick=()=>document.fullscreenElement&&document.exitFullscreen();
document.addEventListener('fullscreenchange',()=>{$('#fs').textContent=document.fullscreenElement?'Quitter':'⛶ Plein écran'});
route();
