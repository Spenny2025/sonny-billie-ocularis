'use strict';
/* Game flow: saves, menus, world map, skill cards, HUD, the main loop. Loaded last. */

/* ---------- save ---------- */
const SAVE_KEY='sb-ocularis-save-v2';
let save={progress:0,best:{}};
try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(s&&typeof s.progress==='number')save=Object.assign(save,s)}catch(e){}
function writeSave(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save))}catch(e){}}
progress=save.progress;
const COMING=[{name:'Fungara',sub:'The mushroom jungle',planet:['#d8ffb0','#5fbf4a','#1f4a26'],order:3},{name:'Magmor',sub:'The volcano factory',planet:['#ffd28a','#ff5a2a','#4a0f10'],order:4},
  {name:'Aquaria',sub:'The bubble ocean',planet:['#c8fff7','#2fb4e8','#0b2a6e'],order:5},{name:'Vortex Citadel',sub:'Where the princess is held',planet:['#f0d0ff','#8a4dff','#1a0838'],order:6}];
const unlocked=d=>d.order<=Math.max(2,progress+1);

/* ---------- HUD ---------- */
const HEART='<svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.2 0 3.6 1.3 5.3 3.2 1.7-1.9 3.1-3.2 5.3-3.2 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill="#ff5c8a" stroke="#ffd0dd" stroke-width="1.2"/></svg>';
$('meHearts').innerHTML=HEART.repeat(5);$('palHearts').innerHTML=HEART.repeat(5);
const hudC={};function setH(id,v,fn){if(hudC[id]!==v){hudC[id]=v;fn(v)}}
function hearts(id,n){[...$(id).children].forEach((s,i)=>s.classList.toggle('off',i>=n))}
const ICON={sonny:'<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="#ffd75e" stroke="#fff3c0" stroke-width="1"/></svg>',billie:'<svg viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.4 9.2-8 11-4.6-1.8-8-6-8-11V5z" fill="rgba(124,247,228,.35)" stroke="#7cf7e4" stroke-width="2"/></svg>'};
function hud(){const c=me;if(!c)return;const p=ally;
  setH('meName',HEROES[c.hero].name,v=>$('meName').textContent=v);setH('meHp',c.hp,v=>hearts('meHearts',v));
  setH('meFace',c.hero,v=>portrait($('meFace'),v,true));setH('act',c.hero,v=>$('bAct').innerHTML=ICON[v]);
  if(p){setH('palName',HEROES[p.hero].name,v=>$('palName').textContent=v);setH('palHp',p.hp,v=>hearts('palHearts',v));setH('palFace',p.hero,v=>portrait($('palFace'),v,true));
    const on=role==='solo'||performance.now()-lastNet<4000;setH('palDot',on,v=>$('palDot').classList.toggle('off',!v))}
  const g=gems.filter(x=>x.got).length;setH('gemN',g,v=>$('gemN').textContent=v);setH('gemT',gems.length,v=>$('gemT').textContent='/'+v);
  const r=cages.filter(x=>x.free).length;setH('resN',r,v=>$('resN').textContent=v);
  const bv=bossActive();setH('bossOn',bv,v=>$('bossbar').hidden=!v);setH('bossHp',B.hp,v=>$('bossFill').style.width=(v/B.max*100)+'%');
  const arm=!!(L.boss.armoured&&L.boss.armoured(B));setH('bossArm',arm,v=>{$('bossbar').classList.toggle('arm',v);$('bossName').textContent=L.boss.name+(v?' (ice armour)':'')});
  setH('chg',c.hero==='sonny'&&c.ch>=45,v=>$('bAct').classList.toggle('full',v))}
function portrait(c,k,face){withCtx(c.getContext('2d'),()=>{cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,c.width,c.height);const s=face?c.width/38:c.width/100;cx.setTransform(s,0,0,s,face?c.width/2-1*s:c.width/2,face?c.height/2+52*s:c.height*.86);drawHero({...mkHero(k,0),x:0,y:0},true)})}
function planetIcon(c,cols,locked){const x=c.getContext('2d'),w=c.width,r=w*.32;x.clearRect(0,0,w,w);
  const gl=x.createRadialGradient(w/2,w/2,r*.6,w/2,w/2,r*1.6);gl.addColorStop(0,rgba(cols[1],.45));gl.addColorStop(1,rgba(cols[1],0));x.fillStyle=gl;x.fillRect(0,0,w,w);
  const g=x.createRadialGradient(w/2-r*.35,w/2-r*.4,r*.1,w/2,w/2,r);g.addColorStop(0,cols[0]);g.addColorStop(.55,cols[1]);g.addColorStop(1,cols[2]);x.fillStyle=g;x.beginPath();x.arc(w/2,w/2,r,0,TAU);x.fill();
  x.fillStyle='rgba(0,0,20,.3)';x.beginPath();x.arc(w/2+r*.3,w/2+r*.3,r*.95,0,TAU);x.save();x.beginPath();x.arc(w/2,w/2,r,0,TAU);x.clip();x.beginPath();x.arc(w/2+r*.35,w/2+r*.3,r*1.02,0,TAU);x.fill();x.restore();
  x.strokeStyle=rgba(cols[0],.6);x.lineWidth=w*.025;x.beginPath();x.ellipse(w/2,w/2,r*1.55,r*.3,-.3,.1*Math.PI,.9*Math.PI,true);x.stroke();
  if(locked){x.fillStyle='rgba(10,6,30,.55)';x.beginPath();x.arc(w/2,w/2,r,0,TAU);x.fill();x.fillStyle='#fff';x.font=`700 ${w*.16}px Fredoka,system-ui`;x.textAlign='center';x.textBaseline='middle';x.fillText('?',w/2,w/2)}}

/* ---------- controls ---------- */
$('bSwap').addEventListener('pointerdown',e=>{e.preventDefault();swap()});
document.addEventListener('gesturestart',e=>e.preventDefault());
function swap(){if(role!=='solo'||heroes.length<2)return;ctrl=1-ctrl;me=heroes[ctrl];ally=heroes[1-ctrl];me.ai=false;ally.ai=true;me.ch=0;
  helper=me.hero==='sonny'?save.helpSonny!==false:!!save.helpBillie;toast('Now playing as '+HEROES[me.hero].name);sfx('shield')}

/* ---------- networking messages ---------- */
function onNet(m){
  if(m.k==='hello'&&role==='host'){if(mode!=='play'){pal=m.hero;openMap(true)}}
  else if(m.k==='start'&&role==='guest'){myHero=m.host==='sonny'?'billie':'sonny';progress=Math.max(progress,m.p|0);beginGame('guest',m.lvl)}
  else if(m.k==='map'&&role==='guest'){mode='menu';hideGame();show('sWait');$('wTitle').textContent='Next planet';$('wCode').textContent='';$('wMsg').textContent='Your partner is choosing the next planet.';$('wStatus').textContent='Waiting…'}
  else if(m.k==='h'&&role==='host')onHeroMsg(m.h);
  else if(m.k==='s'&&role==='guest'){onHeroMsg(m.h);if(mode==='play'&&m.lvl===L.id)applySnap(m.w)}
  else if(m.k==='ev'&&role==='host'&&mode==='play')applyEv(m)}
let pal=null;

/* ---------- screens ---------- */
function show(id){for(const s of document.querySelectorAll('.scr'))s.hidden=s.id!==id;$('ov').hidden=!id}
function hideGame(){$('hud').hidden=true;$('ctl').hidden=true;$('bMenu').hidden=true;$('bossbar').hidden=true;$('rot').hidden=true;$('skill').hidden=true}
function setHelper(v){helper=v;if(myHero==='sonny')save.helpSonny=v;else save.helpBillie=v;writeSave();$('bHelp').textContent='Helper mode: '+(v?'On':'Off');$('bHelp').classList.toggle('gold',v)}
function pickHero(k){myHero=k;document.querySelectorAll('.hero').forEach(x=>x.classList.toggle('on',x.dataset.h===k));setHelper(k==='sonny'?save.helpSonny!==false:!!save.helpBillie)}
function openMap(co){show('sMap');$('mapNote').textContent=co?'Your partner has joined! Choose a planet to play together.':'Choose a planet.';
  const g=$('planets');g.innerHTML='';
  for(const d of[...LEVELS,...COMING]){const real=!!d.id,ok=real&&unlocked(d),b=document.createElement('button');b.className='planet'+(ok?'':' locked');b.disabled=!ok;
    const c=document.createElement('canvas');c.width=c.height=180;b.appendChild(c);planetIcon(c,d.planet,!ok);
    const best=real&&save.best[d.id];b.insertAdjacentHTML('beforeend',`<b>${d.order}. ${d.name}</b><small>${!real?'Coming soon':ok?d.sub:'Beat the planet before'}</small>`+(best?`<em>${best.w?'★ Beaten · ':''}${best.g} crystals</em>`:''));
    if(ok)b.onclick=()=>{audioInit();sfx('gem');const r=co?'host':'solo';if(co)net&&net.send({k:'start',host:myHero,lvl:d.id,p:progress});beginGame(r,d.id)};g.appendChild(b)}}

function beginGame(r,id){
  role=r;const d=LEVELS.find(l=>l.id===id)||LEVELS[0];loadLevel(d);show(null);mode='play';
  const other=myHero==='sonny'?'billie':'sonny';
  if(r==='solo'){heroes=[mkHero(myHero,120),mkHero(other,80)];ctrl=0;me=heroes[0];ally=heroes[1];ally.ai=true}
  else{me=mkHero(myHero,r==='host'?120:80);heroes=[me];ctrl=0;ally=mkRemote(other);ally.x=ally.tx=r==='host'?80:120}
  helper=myHero==='sonny'?save.helpSonny!==false:!!save.helpBillie;
  cam=0;Z=1;$('hud').hidden=false;$('ctl').hidden=false;$('bMenu').hidden=false;$('bSwap').hidden=r!=='solo';$('bossName').textContent=d.boss.name;
  for(const k in hudC)delete hudC[k];resize();showSkills(d);
  toast(`${d.name}: collect star crystals and free 3 ${d.friendName}!`)}
function showSkills(d){const list=(d.newSkills||[]);if(!list.length){$('skill').hidden=true;return}
  $('skillT').textContent='New on '+d.name;
  $('skillL').innerHTML=list.map(s=>`<li class="${s.hero}"><b>${s.hero==='both'?'Team':HEROES[s.hero].name}: ${s.name}</b><span>${s.how}</span></li>`).join('');
  $('skill').hidden=false;clearTimeout(skillT);skillT=setTimeout(()=>$('skill').hidden=true,9000)}
let skillT=0;$('skill').addEventListener('pointerdown',()=>$('skill').hidden=true);
function endGame(){if(endShown)return;endShown=true;mode='end';
  const g=gems.filter(x=>x.got).length;progress=Math.max(progress,L.order);save.progress=Math.max(save.progress,L.order);
  const b=save.best[L.id]||{g:0,w:0};save.best[L.id]={g:Math.max(b.g,g),w:1};writeSave();
  $('eTitle').textContent=L.outro.title;$('eText').textContent=L.outro.text;$('eGems').textContent=g+'/'+gems.length;$('eRes').textContent=cages.filter(c=>c.free).length;$('eFriends').textContent=L.friendName+' freed';
  const next=LEVELS.find(l=>l.order===L.order+1);const host=role!=='guest';
  $('bNext').hidden=!host||!next;if(next)$('bNext').textContent='Fly to '+next.name;$('bAgain').hidden=!host;$('bMap').hidden=!host;
  $('eWait').hidden=host;if(!next&&host)$('eWait').hidden=true;$('eSoon').hidden=!!next;
  hideGame();show('sEnd')}
function toMenu(){if(net){net.close();net=null}mode='menu';role='solo';resetWorld();heroes=[];me=null;ally=null;hideGame();show('sTitle')}
function goMap(){if(role==='host'){net&&net.send({k:'map'});mode='menu';hideGame();openMap(true)}else{mode='menu';hideGame();openMap(false)}}

document.querySelectorAll('.hero').forEach(b=>{portrait(b.querySelector('canvas'),b.dataset.h,false);b.addEventListener('click',()=>{audioInit();pickHero(b.dataset.h);sfx('gem')})});
$('bHelp').onclick=()=>{audioInit();setHelper(!helper);sfx('cp')};
$('bSolo').onclick=()=>{audioInit();role='solo';openMap(false)};
$('bTogether').onclick=()=>{audioInit();show('sTogether')};
document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{if(net){net.close();net=null}role='solo';show('sTitle')});
$('code').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4)});
$('bHost').onclick=async()=>{audioInit();const code=Array.from({length:4},()=>CODECH[Math.random()*CODECH.length|0]).join('');
  show('sWait');$('wTitle').textContent='Your game code';$('wCode').textContent=code;$('wMsg').textContent='On the other iPad, tap Play together, type this code and tap Join.';$('wStatus').textContent='Getting ready…';role='host';
  try{net=await openNet(code,true);net.on(onNet);$('wStatus').textContent='Waiting for your friend to join…'}catch(e){$('wStatus').textContent=e.message==='taken'?'That code is busy. Go back and try again.':'Could not go online. Check the Wi-Fi and try again.'}};
$('bJoin').onclick=async()=>{audioInit();const code=$('code').value.trim().toUpperCase();if(code.length!==4){$('code').focus();return}
  show('sWait');$('wTitle').textContent='Joining game';$('wCode').textContent=code;$('wMsg').textContent='Connecting to your friend\'s iPad.';$('wStatus').textContent='Connecting…';role='guest';
  try{net=await openNet(code,false);net.on(onNet);$('wStatus').textContent='Connected! Your partner is choosing a planet…';const hi=setInterval(()=>{if(mode==='play'||!net){clearInterval(hi);return}net.send({k:'hello',hero:myHero})},700);net.send({k:'hello',hero:myHero})}
  catch(e){$('wStatus').textContent=e.message==='nogame'?'No game with that code. Check the code on the other iPad.':'Could not connect. Check the Wi-Fi and try again.'}};
$('bNext').onclick=()=>{audioInit();const next=LEVELS.find(l=>l.order===L.order+1);if(!next)return;if(role==='host')net&&net.send({k:'start',host:myHero,lvl:next.id,p:progress});beginGame(role,next.id)};
$('bAgain').onclick=()=>{audioInit();if(role==='host')net&&net.send({k:'start',host:myHero,lvl:L.id,p:progress});beginGame(role,L.id)};
$('bMap').onclick=()=>{audioInit();goMap()};
$('bHome').onclick=toMenu;$('mapBack').onclick=()=>{if(net){net.close();net=null}role='solo';show('sTitle')};
$('bMenu').onclick=()=>{if(confirmLeave())toMenu()};
let leaveT=0;function confirmLeave(){if(performance.now()-leaveT<2500)return true;leaveT=performance.now();toast('Tap the menu button again to leave the game');return false}

/* ---------- AI partner (one-device mode) ---------- */
function aiInput(h,lead){const dx=lead.x-h.x;let dir=Math.abs(dx)>60?Math.sign(dx):0,jp=false,ah=false;
  if(h.gr&&dir){const ahead=h.x+dir*46;const over=onGround(ahead,0)||PLATS.some(p=>!p.gone&&ahead>p.cx&&ahead<p.cx+p.w&&p.cy>h.y-10&&p.cy<h.y+60);if(!over)jp=true}
  if(h.gr&&lead.y<h.y-50&&Math.abs(dx)<170)jp=true;if(h.gr&&dir&&Math.abs(h.vx)<.3&&Math.abs(dx)>80)jp=true;
  if(h.hero==='sonny'&&has(h,'charge')){const tgt=WALLS.find(w=>w.brk&&!w.broken&&w.x>h.x+40&&w.x<h.x+320)||cages.find(c=>c.ice&&!c.free&&c.x>h.x+40&&c.x<h.x+320&&Math.abs(c.y-h.y)<60);
    if(tgt){dir=0;h.f=1;h.aich=(h.aich||0)+1;ah=h.aich<50;if(!ah)h.aich=0}else h.aich=0}
  if(Math.abs(dx)>560||(h.y>GY+10&&!onGround(h.x))){if(!lead.down&&lead.gr){h.x=lead.x-lead.f*30;h.y=lead.y;h.vy=0;burst(h.x,h.y-28,HEROES[h.hero].glow,14,3)}}
  return{dir,jp,jh:jp||(!h.gr&&h.vy<0&&h.ai_j>0),ap:false,ah}}

/* ---------- main step ---------- */
function step(){
  tick++;platStep();
  if(role==='guest'&&mode==='play')guestWorldStep();else worldStep();
  if(mode==='play'){
    const inp={dir:padDir||(K.r-K.l),jp:!!jq,jh:!!(K.j||tJ),ap:!!aq,ah:!!(K.a||tA)};jq=aq=0;
    for(const h of heroes){if(h===me)physHero(h,inp);else{const i=aiInput(h,me);h.ai_j=i.jp?12:Math.max(0,(h.ai_j||0)-1);i.jh=h.ai_j>0;physHero(h,i)}heroChecks(h)}
    icicleStep();chaseStep();
    if(ally&&ally.remote){ally.x+=(ally.tx-ally.x)*.35;ally.y+=(ally.ty-ally.y)*.35;ally.run+=ally.gr?Math.abs(ally.vx)*.11:0;ally.sq=lerp(ally.sq,1,.2)}
    if(net&&tick%3===0){if(role==='host')net.send({k:'s',lvl:L.id,h:heroMsg(me),w:snapshot()});else if(role==='guest')net.send({k:'h',h:heroMsg(me)})}
    const fight=bossActive()&&me.x>ARENA-200;const zt=fight?Math.min(1,(W/S)/1100):1;Z+=(zt-Z)*.03;VW=W/(S*Z);
    let tgt=me.x-VW*.38;if(bossActive()&&me.x>ARENA)tgt=clamp((me.x+B.x)/2-VW/2,me.x-VW*.88,me.x-VW*.12);cam+=(tgt-cam)*.08;cam=clamp(cam,0,WEND-VW);
    if(phase==='won'&&B.st==='dead'&&!endShown){if(!B.wonAt)B.wonAt=tick;if(tick-B.wonAt>90)endGame()}
    if(role!=='guest'&&fxQ.length>40)fxQ.splice(0,fxQ.length-40)}
  else{Z=1;VW=W/S;cam=(Math.sin(performance.now()/14000)*.5+.5)*Math.max(0,(GATE||ARENA)-VW-200)+80;if(role!=='host')fxQ.length=0}
  for(const f of friends){f.t++;const lead=me||{x:cam+VW/2,y:GY,f:1};const tx=lead.x-lead.f*(40+f.i*32),ty=lead.y-118-Math.sin(tick*.05+f.i)*10;f.x+=(tx-f.x)*.06;f.y+=(ty-f.y)*.06}
  for(const p of parts){if(p.seek){p.x+=(p.seek[0]-p.x)*.18;p.y+=(p.seek[1]-p.y)*.18}else{p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=p.dr;p.vy*=p.dr}p.l--}parts=parts.filter(p=>p.l>0);
  const bc=L.theme.pit.bubbles;if(bc&&tick%6===0)for(const[a,b]of PITS)if(b>cam-40&&a<cam+VW+40)part({x:rnd(a,b),y:GY+70,vy:-rnd(.3,.7),l:rnd(40,70),s:rnd(2,4),c:bc,g:0,dr:1,bub:1});
  shk*=.86;shx=(Math.random()-.5)*shk;shy=(Math.random()-.5)*shk;flash=Math.max(0,flash-.03)}

/* ---------- start-up ---------- */
let acc=0,last=performance.now();
function frame(now){const dt=Math.min(100,now-last);last=now;acc+=dt;let n=0;
  while(acc>=1000/60&&n<4){step();acc-=1000/60;n++}if(n>=4)acc=0;
  try{render();if(mode==='play')hud()}catch(e){console.error(e)}
  requestAnimationFrame(frame)}
addEventListener('resize',resize);
loadLevel(LEVELS.find(l=>l.id==='glacia')&&progress>=1?LEVELS.find(l=>l.id==='glacia'):LEVELS[0]);
resize();pickHero('sonny');show('sTitle');requestAnimationFrame(frame);
window.__oc={get state(){return{mode,role,tick,phase,L:L&&L.id,me,ally,B,gems,cages,enemies,orbs,WALLS,CH,helper,progress,cam,Z}},beginGame,applyEv,loadLevel,endGame,openMap,save};
