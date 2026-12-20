'use strict';
/* World engine: level loading, hero physics and skills, enemies, hazards, host simulation, drawing. */
const LEVELS=[];
function defineLevel(d){LEVELS.push(d);LEVELS.sort((a,b)=>a.order-b.order)}
let L=null,WEND=7300,GATE=5860,ARENA=5960,GROUND=[],PITS=[],PLATS=[],PADS=[],WALLS=[],ICS=[],CPS=[],WINDS=[],GDEC=[];
let mode='menu',role='solo',myHero='sonny',helper=true,progress=0,tick=0,phase='play',gateOpen=false,gateAnim=0,cam=0;
let enemies=[],emap=new Map(),gems=[],cages=[],orbs=[],friends=[],fxQ=[],B=null,nextId=200,nextOid=1,CH=null,hintsSeen=new Set();
let me=null,ally=null,ctrl=0,heroes=[];
let lastNet=0,net=null,endShown=false,gateMsgT=0;

/* Skills unlock by planet. A skill is available on its planet and on any planet after it, or anywhere once the planet before it is beaten. */
const SKILL_AT={charge:2,double:2};
function has(h,sk){const n=SKILL_AT[sk];if(!n)return false;if(sk==='charge'&&h.hero!=='sonny')return false;if(sk==='double'&&h.hero!=='billie')return false;return(L&&L.order>=n)||progress>=n-1}
const onGround=(x,m=10)=>GROUND.some(g=>x+m>g.a&&x-m<g.b);
const iceAt=x=>GROUND.some(g=>g.ice&&x>g.a&&x<g.b);
function bossActive(){return!!(B&&B.st!=='sleep'&&B.st!=='dead')}
function bossLive(){return!!(B&&L.boss.live(B))}

/* ---------- level setup ---------- */
function loadLevel(d){L=d;WEND=d.wend;GATE=d.gate||0;ARENA=d.arena;
  GROUND=d.ground.map(g=>({a:g[0],b:g[1],ice:!!(g[2]&&g[2].ice)}));
  PITS=[];for(let i=0;i<GROUND.length-1;i++)PITS.push([GROUND[i].b,GROUND[i+1].a]);
  PLATS=d.plats.map(p=>({...p,cx:p.x,cy:p.y,pcx:p.x,pcy:p.y,dx:0,dy:0,cr:0,gone:0}));
  PADS=(d.pads||[]).map(x=>({x,sq:0}));
  WALLS=(d.walls||[]).map(w=>({...w,top:GY-w.h,broken:0}));
  ICS=(d.icicles||[]).map(i=>({x:i[0],top:i[1],y:i[1],st:0,t:0,vy:0}));
  CPS=(d.checkpoints||[]).map(x=>({x,on:0}));
  WINDS=d.winds||[];
  buildDecor();groundGrad=null;platGrad=null;buildSky();resetWorld()}
function buildDecor(){const th=L.theme;
  GDEC=GROUND.map((g,i)=>{const{a,b}=g,R=seeded(100+i*31+L.order*7),body=new Path2D(),top=new Path2D(),spots=[];
    body.moveTo(a,VH+400);body.lineTo(a,GY+18);body.quadraticCurveTo(a,GY,a+18,GY);body.lineTo(b-18,GY);body.quadraticCurveTo(b,GY,b,GY+18);body.lineTo(b,VH+400);body.closePath();
    top.moveTo(a+4,GY+8);for(let x=a+4;x<=b-4;x+=12)top.lineTo(x,GY-3-th.bump*Math.abs(Math.sin(x*th.bumpF)));
    for(let x=b-4;x>=a+4;x-=16){const d=R()<.18?10+R()*14:5+R()*3;top.lineTo(x,GY+d);top.lineTo(x-8,GY+6)}top.closePath();
    const len=b-a;for(let k=0;k<len/26;k++)spots.push([a+R()*len,GY+20+R()*(VH-GY),2+R()*9,R()]);
    const s={a,b,ice:g.ice,body,top,spots,deco:[]};if(L.decorSeg)L.decorSeg(s,R);return s});
  PLATS.forEach((p,i)=>{const R=seeded(500+i*17+L.order*13),body=new Path2D(),pts=[];
    body.moveTo(0,8);body.quadraticCurveTo(0,0,8,0);body.lineTo(p.w-8,0);body.quadraticCurveTo(p.w,0,p.w,8);
    const n=6;for(let k=n;k>=0;k--){const x=p.w*k/n,d=18+Math.sin(k/n*Math.PI)*34+R()*10;pts.push([x,d]);body.lineTo(x+(R()-.5)*8,d)}body.closePath();
    const top=new Path2D();top.moveTo(2,6);for(let x=2;x<=p.w-2;x+=10)top.lineTo(x,-3-2.5*Math.abs(Math.sin(x*.2+i)));for(let x=p.w-2;x>=2;x-=12)top.lineTo(x,6+(R()<.2?8:2));top.closePath();
    p.body=body;p.top=top;p.crys=[];for(let k=0;k<3;k++)p.crys.push([p.w*(.2+.3*k)+(R()-.5)*16,30+Math.sin((.2+.3*k)*Math.PI)*30,6+R()*8,R()<.5?th.crys[0]:th.crys[1]])})}
const ER={w:22,f:20,s:24,m:15,k:20};
function mkEnemy(k,x,y,a,b,id){const e={id,k,x,y,bx:x,by:y,min:a,max:b,vx:k==='w'?.9:k==='k'?2.3:0,vy:0,r:ER[k]||20,alive:true,cd:90+((id*37)%80),ey:y,roll:0,at:0,tx:x,ty:y};
  if(k==='w')e.ey=y-e.r;else if(k==='s')e.ey=y-62;else if(k==='k')e.ey=y-18;return e}
function spawnEnemy(k,x,y){const e=mkEnemy(k,x,y,0,0,nextId++);enemies.push(e);emap.set(e.id,e);return e}
function resetWorld(){const d=L;tick=0;phase='play';gateOpen=!d.gate;gateAnim=gateOpen?1:0;orbs=[];friends=[];parts=[];fxQ=[];nextId=200;nextOid=1;endShown=false;hintsSeen=new Set();
  enemies=d.enemies.map((e,i)=>mkEnemy(e[0],e[1],e[2],e[3],e[4],i));emap=new Map(enemies.map(e=>[e.id,e]));
  gems=[];for(const p of PLATS){if(p.mx||p.my||p.x>ARENA)continue;const n=p.secret?5:Math.max(1,Math.floor(p.w/55));for(let k=0;k<n;k++)gems.push({x:p.x+(k+.5)*p.w/n,y:p.y-38,got:0})}
  for(const[a,b]of PITS){const m=(a+b)/2;for(let k=-1;k<=1;k++)gems.push({x:m+k*50,y:GY-150+Math.abs(k)*22,got:0})}
  for(const x of d.groundGems||[])gems.push({x,y:GY-36,got:0});
  for(const[x,y]of d.gems||[])gems.push({x,y,got:0});
  gems.forEach((g,i)=>g.ph=i*.7);
  cages=d.cages.map(c=>({...c,free:0}));
  B=d.boss.make();B.tx=B.x;B.ty=B.y;B.fl=B.fl||0;B.sy=B.sy||1;
  WALLS.forEach(w=>w.broken=0);ICS.forEach(i=>{i.st=0;i.y=i.top;i.t=0;i.vy=0});CPS.forEach(c=>c.on=0);PLATS.forEach(p=>{p.cr=0;p.gone=0;p.cx=p.x;p.cy=p.y;p.pcx=p.x;p.pcy=p.y});
  CH=d.chase?{on:0,x:0,done:0,rot:0}:null}
function mkHero(k,x){return{hero:k,x,y:GY,vx:0,vy:0,f:1,gr:true,co:0,jb:0,hp:5,inv:0,sh:0,shcd:0,cd:0,run:0,sq:1,pl:null,safe:x,cp:x,down:0,recoil:0,shots:[],pad:false,blink:0,jh:false,ch:0,dj:0,half:0,onIce:false}}

/* ---------- hero physics ---------- */
function inSafe(h){return h.gr&&!h.pl&&onGround(h.x-34,0)&&onGround(h.x+34,0)&&!WALLS.some(w=>!w.broken&&Math.abs(h.x-(w.x+w.w/2))<w.w/2+40)}
function physHero(h,inp){
  const D=HEROES[h.hero],help=helper&&!h.ai;
  h.inv=Math.max(0,h.inv-1);h.sh=Math.max(0,h.sh-1);h.shcd=Math.max(0,h.shcd-1);h.cd=Math.max(0,h.cd-1);h.recoil=Math.max(0,h.recoil-1);
  if(h.down>0){h.down--;h.y-=.4;if(h.down===0)respawn(h);return}
  h.jh=inp.jh;
  const acc=h.gr?(h.onIce?(help?.1:.045):.32):.15;
  h.vx+=(inp.dir*D.speed-h.vx)*acc;if(inp.dir)h.f=inp.dir;if(Math.abs(h.vx)<.05)h.vx=0;
  if(inp.jp)h.jb=help?12:8;else if(h.jb>0)h.jb--;
  if(h.gr)h.co=help?12:7;else if(h.co>0)h.co--;
  if(h.jb>0&&h.co>0){h.vy=D.jump;h.jb=0;h.co=0;h.gr=false;h.pl=null;h.sq=1.28;if(!h.ai)sfx('jump');dust(h.x,h.y,5)}
  else if(inp.jp&&!h.gr&&!h.dj&&has(h,'double')){h.dj=1;h.vy=-11.5;h.jb=0;h.sq=1.3;h.pad=false;if(!h.ai)sfx('djump');part({x:h.x,y:h.y-8,ring:26,l:18,c:D.acc});for(let i=0;i<6;i++)part({x:h.x+rnd(-10,10),y:h.y-4,vx:rnd(-1.5,1.5),vy:rnd(.5,2),l:18,s:3,c:D.acc})}
  if(h.hero==='sonny'){if(inp.ap)shoot(h,false);
    if(has(h,'charge')){if(inp.ah){const was=h.ch;h.ch=Math.min(60,h.ch+(help?1.7:1));if(was<45&&h.ch>=45&&!h.ai)sfx('chg')}else{if(h.ch>=45)shoot(h,true);h.ch=0}}}
  else if(inp.ap)shieldUp(h);
  if(h.vy>=0)h.pad=false;
  h.vy+=(!inp.jh&&h.vy<0&&!h.pad)?1.25:.62;h.vy=Math.min(h.vy,14);
  for(const w of WINDS)if(h.x>w.a&&h.x<w.b)h.vx+=w.f*(h.gr?.1:.16);
  if(h.pl&&(h.pl.mx||h.pl.my)){h.x+=h.pl.dx;h.y+=h.pl.dy}
  const ox=h.x;h.x=clamp(h.x+h.vx,20,WEND-20);
  if(L.gate&&!gateOpen&&h.x>GATE-38&&ox<=GATE-30){h.x=GATE-38;if(!h.ai&&tick-gateMsgT>240&&mode==='play'){gateMsgT=tick;toast(L.gateMsg)}}
  if(bossActive()&&ox>=ARENA)h.x=Math.max(h.x,ARENA+4);
  if(h.y>GY+1){for(const g of GROUND)if(h.x+10>g.a&&h.x-10<g.b){h.x=ox;break}}
  for(const w of WALLS){if(w.broken)continue;if(h.x+12>w.x&&h.x-12<w.x+w.w&&h.y>w.top+2&&h.y-54<GY){h.x=ox<=w.x+w.w/2?w.x-12:w.x+w.w+12;h.vx=0}}
  const oy=h.y,wasGr=h.gr;h.y+=h.vy;h.gr=false;h.pl=null;h.onIce=false;
  if(h.vy>=0){let landed=false;
    for(const p of PADS)if(Math.abs(h.x-p.x)<30&&oy<=GY-16&&h.y>=GY-18){h.y=GY-18;h.vy=-18.5;h.pad=true;p.sq=1;h.sq=1.35;if(!h.ai)sfx('bounce');dust(h.x,GY-10,8);landed=true;break}
    if(!landed&&!h.ai){const o=otherOf(h);if(o&&!o.down){const top=o.y-56;if(oy<=top+3&&h.y>=top&&Math.abs(h.x-o.x)<24){h.y=top;h.vy=h.jh?-19.5:-15.5;h.pad=true;h.sq=1.35;landed=true;sfx('bounce');part({x:h.x,y:top,ring:34,l:20,c:'#ffd75e'});if(!hintsSeen.has('team')){hintsSeen.add('team');toast('Team jump! Bounce off each other to reach high places.')}}}}
    if(!landed&&oy<=GY+1&&h.y>=GY&&onGround(h.x)){land(h,GY,wasGr);h.onIce=iceAt(h.x);landed=true}
    if(!landed)for(const w of WALLS){if(!w.broken&&h.x+10>w.x&&h.x-10<w.x+w.w&&oy<=w.top+1&&h.y>=w.top){land(h,w.top,wasGr);h.onIce=!!w.ice;landed=true;break}}
    if(!landed)for(const p of PLATS){if(p.gone)continue;if(h.x+10>p.cx&&h.x-10<p.cx+p.w&&oy<=p.pcy+2&&h.y>=p.cy){land(h,p.cy,wasGr);h.pl=p;h.onIce=p.t==='ice';break}}}
  if(h.gr)h.dj=0;
  if(inSafe(h))h.safe=h.x;
  if(h.y>GY+34){h.vy=0;sfx('splash');burst(h.x,GY+26,L.theme.pit.glow,18,5);if(!h.ai&&!help)hurt(h,h.x,true);h.x=Math.max(h.safe,h.cp);h.y=GY-4;h.vx=0;h.gr=false;if(CH&&!CH.done&&h===me&&h.x<CH.x+200)CH.on=0}
  h.sq=lerp(h.sq,1,.18);h.run+=h.gr?Math.abs(h.vx)*.11:0;
  if(Math.random()<.004)h.blink=8;h.blink=Math.max(0,h.blink-1);
  if(!h.gr&&h.vy<-2&&Math.random()<.5)part({x:h.x-h.f*13,y:h.y-22,vx:-h.f*.6+rnd(-.3,.3),vy:rnd(1,2.2),l:16,s:rnd(2,4),c:D.acc})}
function land(h,y,wasGr){h.y=y;if(!wasGr&&h.vy>5){h.sq=.72;dust(h.x,y,6)}h.vy=0;h.gr=true}
function respawn(h){const o=otherOf(h);if(o&&!o.down&&o.gr&&onGround(o.x,0)&&o.y>=GY-2){h.x=o.x-o.f*30;h.y=o.y-30}else{h.x=Math.max(h.cp,20);h.y=GY-30}
  h.vx=h.vy=0;h.hp=5;h.inv=150;burst(h.x,h.y-28,HEROES[h.hero].glow,24,5);sfx('free');if(CH&&!CH.done&&h===me&&h.x<CH.x+200)CH.on=0}
function otherOf(h){if(role==='solo')return heroes[0]===h?heroes[1]:heroes[0];return h===me?ally:me}
function shielded(h){if(h.sh>0)return true;const o=otherOf(h);return!!(o&&o.hero==='billie'&&o.sh>0&&!o.down&&dist(h.x,h.y,o.x,o.y)<140)}
function hurt(h,fx,pit){if(h.down||h.ai)return;if(!pit&&(h.inv>0||shielded(h)))return;
  const help=helper;if(help&&!pit){h.half^=1;if(h.half){h.inv=90;h.vx=Math.sign(h.x-fx||1)*5;h.vy=-6;h.gr=false;sfx('hurt');shake(4);return}}
  h.hp--;h.inv=help?130:100;sfx('hurt');shake(7);flash=.35;
  if(!pit){h.vx=Math.sign(h.x-fx||1)*6;h.vy=-8;h.gr=false}
  if(h.hp<=0){h.down=150;h.hp=0;burst(h.x,h.y-28,'#ffffff',24,6);toast(HEROES[h.hero].name+' will be back in a moment')}}
function shoot(h,big){if(!big){if(h.cd>0)return;h.cd=13}h.recoil=big?14:7;
  const s={x:h.x+h.f*26,y:h.y-31,vx:h.f*(big?9.5:10.5),vy:0,l:big?80:58,big:big?1:0};
  if(helper&&!h.ai){let best=null,bd=1e9;for(const e of enemies){if(!e.alive||e.pk)continue;const dx=(e.x-s.x)*h.f,dy=e.ey-s.y;if(dx>20&&dx<340&&Math.abs(dy)<110&&dx+Math.abs(dy)<bd){bd=dx+Math.abs(dy);best=[dx,dy]}}
    if(!best&&bossLive()){const c=L.boss.circles(B)[0],dx=(c[0]-s.x)*h.f,dy=c[1]-s.y;if(dx>20&&dx<700)best=[dx,dy]}
    if(best)s.vy=clamp(best[1]/(best[0]/Math.abs(s.vx)),-4,4)}
  h.shots.push(s);if(!h.ai)sfx(big?'blast':'shoot');if(big){shake(3);part({x:s.x,y:s.y,ring:30,l:16,c:'#ffd75e'})}
  for(let i=0;i<(big?10:4);i++)part({x:s.x,y:s.y,vx:h.f*rnd(1,3),vy:rnd(-1,1),l:10,s:3,c:'#fff3a0'})}
function shieldUp(h){if(h.shcd>0){if(!h.ai&&h.shcd>0)toast('Shield recharging');return}h.sh=120;h.shcd=250;if(!h.ai)sfx('shield');part({x:h.x,y:h.y-28,ring:60,l:24,c:'#7cf7e4'})}

/* ---------- local checks for heroes this device controls ---------- */
function act(ev){if(role==='guest')net&&net.send({k:'ev',...ev});else applyEv(ev)}
function killLocal(e){e.pk=1;burst(e.x,e.ey,L.theme.pop,18,5);ftext(e.x,e.ey-20,'POP!');act({t:'kill',id:e.id})}
const ORB_R={orb:8,lob:11,roll:20,ice:12,spike:14},REFLECT={orb:1,lob:1,roll:1};
function heroChecks(h){if(h.down)return;const hx=h.x,hy=h.y-28;
  gems.forEach((g,i)=>{if(!g.got&&Math.abs(g.x-hx)<28&&Math.abs(g.y-hy)<38){g.got=1;g.pg=1;act({t:'gem',i});sfx('gem');burst(g.x,g.y,'#ffd75e',12,3.5);ftext(g.x,g.y-14,'+1')}});
  cages.forEach((c,i)=>{if(!c.free&&!c.ice&&Math.abs(c.x-hx)<36&&Math.abs(c.y-30-hy)<44){c.free=1;act({t:'cage',i});freed(c)}});
  for(const c of CPS)if(hx>c.x-10&&h.cp<c.x){h.cp=c.x;if(!c.on){c.on=1;sfx('cp');burst(c.x,GY-90,L.theme.accent,20,4);if(h===me)toast('Checkpoint!')}}
  if(h===me&&L.hints)L.hints.forEach((t,i)=>{if(!hintsSeen.has(i)&&hx>t.x&&hx<t.x+600){hintsSeen.add(i);toast(typeof t.text==='string'?t.text:t.text[h.hero])}});
  for(const e of enemies){if(!e.alive||e.pk)continue;const d=dist(hx,hy,e.x,e.ey);if(d<e.r+17){
    if(h.vy>.5&&h.y<e.ey+6){killLocal(e);h.vy=h.jh?-13:-9.5;h.gr=false;h.dj=0;if(!h.ai)sfx('stomp');shake(3)}
    else if(h.hero==='billie'&&h.sh>0)killLocal(e);else hurt(h,e.x)}}
  for(const o of orbs){if(o.ref||o.pk)continue;let hit=false;
    if(o.k==='spike')hit=h.y>GY-26&&Math.abs(o.x-hx)<18;
    else if(o.k==='ice'){if(o.t>0)continue;hit=Math.abs(o.x-hx)<16&&o.y>h.y-62&&o.y<h.y+4}
    else hit=dist(hx,hy,o.x,o.y)<ORB_R[o.k]+(h.hero==='billie'&&h.sh>0?40:14);
    if(hit){o.pk=1;if(shielded(h)){if(REFLECT[o.k]){act({t:'ref',id:o.id});sfx('reflect');part({x:o.x,y:o.y,ring:30,l:16,c:'#7cf7e4'})}else{act({t:'pop',id:o.id});burst(o.x,o.y,'#7cf7e4',8,3)}}else{act({t:'pop',id:o.id});hurt(h,o.x)}}}
  if(bossLive()){const cs=L.boss.circles(B);let top=cs[0];for(const c of cs)if(c[1]-c[2]<top[1]-top[2])top=c;
    for(const c of cs){if(dist(hx,hy,c[0],c[1])<c[2]+16){
      if(L.boss.stompable(B)&&h.vy>0&&c===top&&hy<c[1]-c[2]*.3){act({t:'boss',n:3,kind:'stomp'});B.fl=8;h.vy=-14;h.gr=false;h.dj=0;sfx('stomp');shake(9);ftext(c[0],c[1]-c[2]-20,L.boss.armoured&&L.boss.armoured(B)?'CRACK!':'-3','#ff9ab0')}
      else if(h.hero==='billie'&&h.sh>0){h.vx=Math.sign(hx-c[0]||1)*9;h.vy=-6}else if(!(L.boss.harmless&&L.boss.harmless(B)))hurt(h,c[0]);break}}
    if(L.boss.hazard&&L.boss.hazard(B,h)&&!shielded(h))hurt(h,B.x)}
  for(const s of h.shots){s.x+=s.vx;s.y+=s.vy;s.l--;if(Math.random()<.6)part({x:s.x-s.vx*.5,y:s.y+rnd(-2,2),l:10,s:s.big?4:2.5,c:'#ffe27a'});
    for(const e of enemies){if(e.alive&&!e.pk&&dist(s.x,s.y,e.x,e.ey)<e.r+(s.big?14:7)){killLocal(e);if(!s.big){s.l=0;break}}}
    if(s.l>0&&s.big)cages.forEach((c,i)=>{if(c.ice&&!c.free&&Math.abs(s.x-c.x)<34&&s.y>c.y-70&&s.y<c.y+4){c.free=1;act({t:'cage',i});freed(c);burst(c.x,c.y-30,'#bfefff',30,6);sfx('crack');s.l=0}});
    if(s.l>0&&bossLive()){for(const c of L.boss.circles(B))if(dist(s.x,s.y,c[0],c[1])<c[2]){const kind=s.big?'charge':'shot',n=s.big?3:1;act({t:'boss',n,kind});B.fl=6;s.l=0;
        const arm=L.boss.armoured&&L.boss.armoured(B);burst(s.x,s.y,arm?'#bfefff':'#ffd75e',8,3);ftext(c[0]+rnd(-30,30),c[1]-c[2]-10,arm?(s.big?'CRACK!':'chip'):'-'+n,arm?'#bfefff':'#ff9ab0');if(arm&&!s.big)sfx('tink');break}}
    if(s.l>0)WALLS.forEach((w,i)=>{if(!w.broken&&s.x>w.x-4&&s.x<w.x+w.w+4&&s.y>w.top){s.l=0;if(s.big&&w.brk){act({t:'wall',i});breakWall(w)}else{burst(s.x,s.y,'#ffffff',5,2);sfx('tink');if(w.brk&&h===me&&!hintsSeen.has('w'+i)){hintsSeen.add('w'+i);toast(h.hero==='sonny'&&has(h,'charge')?'Hold the blaster button to charge it, then let go!':'This ice needs Sonny\'s charged shot.')}}}});
    if(s.l>0&&L.gate&&!gateOpen&&s.x>GATE-24&&s.x<GATE+40){s.l=0;burst(s.x,s.y,'#ffe27a',6,2)}}
  h.shots=h.shots.filter(s=>s.l>0)}
function breakWall(w){if(w.broken)return;w.broken=1;sfx('crack');shake(6);for(let i=0;i<26;i++)part({x:w.x+rnd(0,w.w),y:w.top+rnd(0,w.h),vx:rnd(-4,4),vy:rnd(-6,-1),l:rnd(30,50),s:rnd(3,6),c:L.theme.wallBits||'#bfefff',g:.25})}
function freed(c){sfx('free');burst(c.x,c.y-30,L.theme.friendGlow,26,5);ftext(c.x,c.y-80,'Thank you!','#e6fffb');friends.push({x:c.x,y:c.y-30,i:friends.length,t:0})}

/* ---------- local hazards: icicles and the chase ---------- */
function icicleStep(){const hs=heroes.filter(h=>!h.down);if(ally&&ally.remote&&!ally.down)hs.push(ally);
  for(const ic of ICS){
    if(ic.st===0){if(hs.some(h=>Math.abs(h.x-ic.x)<70&&h.y>ic.top)){ic.st=1;ic.t=0}}
    else if(ic.st===1){if(++ic.t>34){ic.st=2;ic.vy=0}}
    else if(ic.st===2){ic.vy+=.6;ic.y+=ic.vy;for(const h of heroes)if(!h.ai&&!h.down&&Math.abs(ic.x-h.x)<16&&ic.y>h.y-58&&ic.y-30<h.y)hurt(h,ic.x);
      if(ic.y>=GY-4){ic.st=3;ic.t=0;burst(ic.x,GY-8,'#d8f4ff',14,4);if(Math.abs(ic.x-cam-VW/2)<VW)sfx('crack')}}
    else if(++ic.t>320){ic.st=0;ic.y=ic.top}}}
function chaseStep(){if(!CH||CH.done||!me)return;const c=L.chase;
  if(!CH.on){if(!me.down&&me.x>c.from&&me.x<c.to){CH.on=1;CH.x=c.from-560;toast(c.msg);sfx('rumble');shake(10)}return}
  const sp=c.speed*(helper?.88:1)+(me.x-CH.x>900?2.5:0);CH.x+=sp;CH.rot+=sp/c.r;shk=Math.max(shk,2.2);
  if(Math.random()<.7)part({x:CH.x+rnd(-c.r,c.r*.6),y:GY-rnd(0,20),vx:rnd(-3,1),vy:rnd(-5,-1),l:rnd(20,40),s:rnd(3,7),c:'#ffffff',g:.15});
  for(const h of heroes){if(h.down)continue;if(h.x-12<CH.x+c.r*.9&&h.y>GY-c.r*1.8){if(h.ai){h.x=CH.x+c.r+60;h.y=GY;continue}hurt(h,CH.x-100);h.x=CH.x+c.r+24;h.vx=7;h.vy=-7;h.gr=false}}
  if(CH.x+c.r>=c.to){CH.done=1;CH.on=0;for(let i=0;i<4;i++)burst(c.to-rnd(0,c.r),GY-rnd(20,c.r*1.6),'#ffffff',24,8);sfx('boom');shake(14);toast(c.endMsg)}}

/* ---------- host: authoritative world ---------- */
function applyEv(ev){
  if(ev.t==='kill'){const e=emap.get(ev.id);if(e&&e.alive){e.alive=false;if(!e.pk)burst(e.x,e.ey,L.theme.pop,18,5);if(role==='host')fxQ.push(['bu',e.x|0,e.ey|0,L.theme.pop])}}
  else if(ev.t==='gem'){const g=gems[ev.i];if(g&&!g.got){g.got=1;burst(g.x,g.y,'#ffd75e',10,3)}}
  else if(ev.t==='cage'){const c=cages[ev.i];if(c&&!c.free){c.free=1;freed(c)}}
  else if(ev.t==='wall'){const w=WALLS[ev.i];if(w)breakWall(w)}
  else if(ev.t==='boss')bossDmg(ev.n|0,ev.kind||'shot');
  else if(ev.t==='ref'){const o=orbs.find(o=>o.id===ev.id);if(o&&!o.ref){o.ref=1;o.l=200;o.k=o.k==='roll'?'lob':o.k;const c=bossLive()?L.boss.circles(B)[0]:null;if(c){const a=Math.atan2(c[1]-o.y,c[0]-o.x);o.vx=Math.cos(a)*7.5;o.vy=Math.sin(a)*7.5}else{o.vx=-o.vx*1.5;o.vy=-Math.abs(o.vy)-2}}}
  else if(ev.t==='pop'){orbs=orbs.filter(o=>o.id!==ev.id)}}
function bossDmg(n,kind){if(!bossLive()||n<=0)return;L.boss.damage(B,Math.min(n,3),kind);
  if(B.st==='dying'){enemies.forEach(e=>{if(e.id>=200&&e.alive){e.alive=false;wfx('bu',e.x|0,e.ey|0,L.theme.pop)}});orbs=[]}}
function bossHurt(b,n){b.hp=Math.max(0,b.hp-n);b.fl=8;wfx('sfx','bhit');
  if(!b.p2&&b.hp<=b.max/2){b.p2=true;wfx('msg',L.boss.name+' is furious!');wfx('sh',12);wfx('sfx','roar')}
  if(b.hp<=0){b.st='dying';b.t=0;wfx('msg',L.boss.name+' is beaten!');wfx('sh',16);wfx('sfx','boom')}}
function wfx(...a){runFx(a);if(role==='host'&&fxQ.length<40)fxQ.push(a)}
function runFx(a){const[t,p,q,r]=a;if(t==='sh')shake(p);else if(t==='sfx')sfx(p);else if(t==='msg')toast(p);else if(t==='bu')burst(p,q,r,20,6);else if(t==='ex')explode(p,q,r);else if(t==='du')dust(p,q,12)}
function allTargets(){const a=[];if(role==='solo')heroes.forEach(h=>!h.down&&a.push(h));else{if(me&&!me.down)a.push(me);if(ally&&!ally.down&&performance.now()-lastNet<4000)a.push(ally)}return a}
function nearest(x,y){let best=null,bd=1e9;for(const h of allTargets()){const d=Math.abs(h.x-x)+Math.abs(h.y-y)*.5;if(d<bd){bd=d;best=h}}return best}
function fireOrb(x,y,tg,sp,k='orb'){const a=Math.atan2(tg.y-30-y,tg.x-x);orbs.push({id:nextOid++,k,x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:280,ref:0,t:0});wfx('sfx','spit')}
function fireLob(x,y,tx,ty,T=55){const g=.18;orbs.push({id:nextOid++,k:'lob',x,y,vx:(tx-x)/T,vy:(ty-y)/T-.5*g*T,l:400,ref:0,t:0});wfx('sfx','spit')}
function addOrb(o){orbs.push(Object.assign({id:nextOid++,vx:0,vy:0,l:400,ref:0,t:0},o))}
function platStep(){for(const p of PLATS){p.pcx=p.cx;p.pcy=p.cy;p.cx=p.x+(p.mx?Math.sin(tick*.02+p.x)*p.mx:0);p.cy=p.y+(p.my?Math.sin(tick*.025+p.x)*p.my:0);p.dx=p.cx-p.pcx;p.dy=p.cy-p.pcy;
    if(p.t==='crumble'){if(p.gone>0){if(--p.gone===0)p.cr=0}else{const on=heroes.some(h=>h.pl===p&&h.gr)||(ally&&ally.remote&&!ally.down&&ally.gr&&Math.abs(ally.ty-p.cy)<3&&ally.tx+10>p.cx&&ally.tx-10<p.cx+p.w);
      if(on||p.cr>0)p.cr++;if(p.cr>55){p.gone=260;sfx('crumble');for(let i=0;i<16;i++)part({x:p.cx+rnd(0,p.w),y:p.cy+rnd(0,30),vx:rnd(-2,2),vy:rnd(-2,1),l:rnd(30,50),s:rnd(3,6),c:L.theme.wallBits||'#d8c8ff',g:.25})}}}}
  for(const p of PADS)p.sq=Math.max(0,(p.sq||0)-.06)}
function orbMove(o){if(o.ref){o.x+=o.vx;o.y+=o.vy;return false}
  switch(o.k){case'orb':o.x+=o.vx;o.y+=o.vy;return o.y>GY-4;
    case'lob':o.vy+=.18;o.x+=o.vx;o.y+=o.vy;return o.y>=GY-8;
    case'roll':o.vy+=.5;o.x+=o.vx;o.y+=o.vy;if(o.y>=GY-20){o.y=GY-20;o.vy=0;o.rolling=1}return o.x<ARENA-40||o.x>WEND+40;
    case'ice':if(o.t>0){o.t--;return false}o.vy+=.55;o.y+=o.vy;return o.y>=GY-8;
    case'spike':o.x+=o.vx;return o.x<ARENA||o.x>WEND}return false}
function worldStep(){
  for(const e of enemies){if(!e.alive)continue;
    if(e.k==='w'){e.x+=e.vx;if(e.x<e.min||e.x>e.max){e.vx*=-1;e.x=clamp(e.x,e.min,e.max)}e.ey=e.y-e.r}
    else if(e.k==='k'){e.x+=e.vx;if(e.x<e.min||e.x>e.max){e.vx*=-1;e.x=clamp(e.x,e.min,e.max)}e.ey=e.y-18}
    else if(e.k==='f'){e.x=e.bx+Math.sin(tick*.02+e.id)*e.min;e.ey=e.by+Math.sin(tick*.045+e.id*2)*22}
    else if(e.k==='s'){e.cd--;e.at=Math.max(0,e.at-1);const tg=nearest(e.x,e.ey);if(tg&&e.cd<=0&&Math.abs(tg.x-e.x)<520){if(L.shot==='lob')fireLob(e.x,e.ey-10,tg.x,tg.y-20,60);else fireOrb(e.x,e.ey,tg,3.4);e.cd=170;e.at=20;e.aim=Math.sign(tg.x-e.x)}else if(e.cd<0)e.cd=30}
    else if(e.k==='m'){const tg=nearest(e.x,e.ey);if(tg){e.vx=clamp(e.vx+Math.sign(tg.x-e.x)*.07,-(B.p2?2.9:2.2),B.p2?2.9:2.2);e.vy=clamp((tg.y-75-e.ey)*.02,-2,2)}e.x+=e.vx;e.ey+=e.vy+Math.sin(tick*.1+e.id)*.6;e.x=clamp(e.x,ARENA+20,WEND-20);e.ey=Math.min(e.ey,GY-20)}}
  for(const o of orbs){const done=orbMove(o);o.l--;
    if(o.ref){const cs=bossLive()?L.boss.circles(B):[];if(cs.length){const c=cs[0],a=Math.atan2(c[1]-o.y,c[0]-o.x);o.vx=lerp(o.vx,Math.cos(a)*8,.12);o.vy=lerp(o.vy,Math.sin(a)*8,.12);
        for(const c2 of cs)if(dist(o.x,o.y,c2[0],c2[1])<c2[2]){bossDmg(2,'reflect');o.l=0;wfx('bu',o.x|0,o.y|0,'#7cf7e4');break}}
      for(const e of enemies)if(e.alive&&dist(o.x,o.y,e.x,e.ey)<e.r+8){e.alive=false;o.l=0;wfx('bu',e.x|0,e.ey|0,L.theme.pop)}}
    else if(done){o.l=0;if(o.k==='lob'||o.k==='ice')wfx('bu',o.x|0,GY-10,o.k==='ice'?'#d8f4ff':'#ffffff')}}
  orbs=orbs.filter(o=>o.l>0);
  if(L.gate){const was=gateOpen;gateOpen=cages.every(c=>c.free);if(gateOpen&&!was&&mode==='play'){wfx('msg',L.gateOpenMsg);wfx('sfx','gate');wfx('sh',6)}}
  B.t++;B.fl=Math.max(0,B.fl-1);const tg=nearest(B.x,B.y);if(tg){B.aimx=tg.x;B.aimy=tg.y-28}L.boss.step(B,tg);
  if(enemies.length>60){enemies=enemies.filter(e=>e.alive||e.id<200);emap=new Map(enemies.map(e=>[e.id,e]))}}

/* ---------- drawing ---------- */
let groundGrad=null,platGrad=null;
function setCam(par,ox=0){const k=DPR*S*Z;cx.setTransform(k,0,0,k,(-cam*par+shx*(par>.5?1:par)+ox)*k,(par>.5?shy:0)*k+GY*S*(1-Z)*DPR)}
function lookAt(x,y){const t=me&&!me.down?me:null;if(!t)return[Math.sin(tick*.02+x)*.6,0];const dx=t.x-x,dy=t.y-28-y,d=Math.hypot(dx,dy)||1;return[dx/d*Math.min(1,d/120),dy/d*Math.min(1,d/120)]}
function drawHills(){for(const h of L.theme.hills){setCam(h.par);const x0=cam*h.par,TW=1600,k0=Math.floor(x0/TW)-1,k1=Math.ceil((x0+VW)/TW)+1;
  if(!h.f){h.f=h.peaks?(x=>h.base-h.amp*(.35+.65*Math.pow(Math.abs(Math.sin(TAU*x/TW*3+h.ph)),.6)*(.7+.3*Math.sin(TAU*x/TW*2+h.ph*3)))):(x=>h.base-h.amp*(.5+.25*Math.sin(TAU*x/TW*2+h.ph)+.15*Math.sin(TAU*x/TW*5+h.ph*2)+.1*Math.sin(TAU*x/TW*9)));
    h.ex=[];for(let k=0;k<(h.eyes||0);k++){const x=(k+.35)*TW/h.eyes;h.ex.push([x,h.f(x)+h.er*2.2,h.er*(.8+.4*((k*7)%3)/2),k*53])}}
  const g=cx.createLinearGradient(0,h.base-h.amp*1.05,0,VH);h.g.forEach(([s,c])=>g.addColorStop(s,c));
  for(let k=k0;k<=k1;k++){const ox=k*TW;cx.beginPath();cx.moveTo(ox,VH+300);for(let x=0;x<=TW;x+=16)cx.lineTo(ox+x,h.f(x));cx.lineTo(ox+TW,VH+300);cx.closePath();cx.fillStyle=g;cx.fill();
    cx.beginPath();for(let x=0;x<=TW;x+=16)x?cx.lineTo(ox+x,h.f(x)):cx.moveTo(ox,h.f(0));cx.strokeStyle=h.rim;cx.lineWidth=2.5;cx.stroke();
    if(L.hillEye)for(const[ex,ey,er,sd]of h.ex){const X=ox+ex;if(X<x0-40||X>x0+VW+40)continue;L.hillEye(h,X,ey,er,sd)}}}}
function drawPits(){const p=L.theme.pit;for(const[a,b]of PITS){if(b<cam-40||a>cam+VW+40)continue;
  cx.fillStyle=p.wall;cx.fillRect(a-2,GY,b-a+4,VH+400);
  const top=GY+26,wave=x=>top+Math.sin(x*.05+tick*.06)*4*p.wave+Math.sin(x*.13-tick*.04)*2*p.wave;
  cx.beginPath();cx.moveTo(a-6,VH+400);cx.lineTo(a-6,top);for(let x=a-6;x<=b+6;x+=8)cx.lineTo(x,wave(x));cx.lineTo(b+6,VH+400);cx.closePath();
  const g=cx.createLinearGradient(0,top-6,0,VH);g.addColorStop(0,p.top);g.addColorStop(.12,p.mid);g.addColorStop(1,p.bot);cx.fillStyle=g;cx.fill();
  glow((a+b)/2,top,(b-a)*.8,p.glow,.45);
  cx.strokeStyle=p.line;cx.lineWidth=2;cx.beginPath();for(let x=a;x<=b;x+=8){const y=wave(x);x===a?cx.moveTo(x,y):cx.lineTo(x,y)}cx.stroke();
  if(L.drawPitExtra)L.drawPitExtra(a,b,top)}}
function drawGround(){const th=L.theme;if(!groundGrad){groundGrad=cx.createLinearGradient(0,GY,0,VH);th.ground.forEach((c,i)=>groundGrad.addColorStop([0,.35,1][i],c))}
  for(const s of GDEC){if(s.b<cam-60||s.a>cam+VW+60)continue;
    if(L.drawSegBack)L.drawSegBack(s);
    cx.fillStyle=groundGrad;cx.fill(s.body);
    cx.save();cx.clip(s.body);for(const[x,y,r,k]of s.spots){if(x<cam-20||x>cam+VW+20)continue;if(k<.12){glow(x,y,r*1.4,th.spore,.4);cx.fillStyle='#ffffff';cx.globalAlpha=.7;cx.beginPath();cx.arc(x,y,1.6,0,TAU);cx.fill();cx.globalAlpha=1}else{cx.fillStyle=k<.55?'rgba(10,5,35,.3)':th.spot;cx.beginPath();cx.ellipse(x,y,r*1.4,r,0,0,TAU);cx.fill()}}cx.restore();
    const mg=cx.createLinearGradient(0,GY-8,0,GY+20);th.top.forEach((c,i)=>mg.addColorStop([0,.4,1][i],c));cx.fillStyle=mg;cx.fill(s.top);
    if(s.ice){cx.save();cx.beginPath();cx.rect(s.a,GY-6,s.b-s.a,16);cx.clip();const ig=cx.createLinearGradient(0,GY-6,0,GY+12);ig.addColorStop(0,'rgba(220,250,255,.95)');ig.addColorStop(1,'rgba(90,190,255,.55)');cx.fillStyle=ig;cx.fillRect(s.a,GY-6,s.b-s.a,18);
      cx.strokeStyle='rgba(255,255,255,.8)';cx.lineWidth=2;for(let x=s.a+30;x<s.b;x+=90){cx.beginPath();cx.moveTo(x,GY-2);cx.lineTo(x+40,GY-2);cx.stroke()}cx.restore()}
    cx.globalCompositeOperation='lighter';cx.strokeStyle=th.topGlow;cx.lineWidth=3;cx.beginPath();cx.moveTo(s.a+8,GY-4);cx.lineTo(s.b-8,GY-4);cx.stroke();cx.globalCompositeOperation='source-over';
    if(L.drawSegFront)L.drawSegFront(s)}}
function drawPlats(){const th=L.theme;for(const p of PLATS){if(p.cx+p.w<cam-40||p.cx>cam+VW+40)continue;
  let a=1,sx=0;if(p.t==='crumble'){if(p.gone>0){if(p.gone>40)continue;a=1-p.gone/40}if(p.cr>0)sx=Math.sin(tick*1.4)*Math.min(3,p.cr/12)}
  cx.save();cx.globalAlpha=a;cx.translate(p.cx+sx,p.cy);
  for(const[x,d,s,c]of p.crys){glow(x,d+s,s*2.4,c,.5);cx.beginPath();cx.moveTo(x-s*.45,d-4);cx.lineTo(x,d+s*1.6);cx.lineTo(x+s*.45,d-4);cx.closePath();cx.fillStyle=c;cx.fill()}
  const g=cx.createLinearGradient(0,0,0,70);g.addColorStop(0,p.t==='crumble'?th.crumble[0]:th.plat[0]);g.addColorStop(1,p.t==='crumble'?th.crumble[1]:th.plat[1]);cx.fillStyle=g;cx.fill(p.body);
  cx.strokeStyle='rgba(255,255,255,.15)';cx.lineWidth=2;cx.stroke(p.body);
  if(p.t==='crumble'){cx.strokeStyle='rgba(20,10,40,.45)';cx.lineWidth=1.5;cx.beginPath();for(let k=1;k<4;k++){const x=p.w*k/4;cx.moveTo(x,0);cx.lineTo(x+6,14);cx.lineTo(x-3,28)}cx.stroke()}
  const mg=cx.createLinearGradient(0,-5,0,12);const tc=p.secret?['#fff2a8','#d4a020']:[th.top[0],th.top[2]];mg.addColorStop(0,tc[0]);mg.addColorStop(1,tc[1]);cx.fillStyle=mg;cx.fill(p.top);
  if(p.mx||p.my)glow(p.w/2,48,40,th.accent,.35+.15*Math.sin(tick*.1));
  cx.restore()}}
function drawPads(){for(const p of PADS){if(p.x<cam-60||p.x>cam+VW+60)continue;const q=p.sq||0,sy=1-Math.sin(q*Math.PI)*.35*q;cx.save();cx.translate(p.x,GY);
  cx.fillStyle='#e6d6ff';rr(-7,-14,14,14,4);cx.fill();cx.scale(1+(1-sy)*.6,sy);
  glow(0,-16,46,'#ff7cc0',.4);const g=cx.createRadialGradient(-8,-26,2,0,-14,30);g.addColorStop(0,'#ffd0e8');g.addColorStop(.5,'#ff6fb5');g.addColorStop(1,'#a0246a');cx.fillStyle=g;cx.beginPath();cx.ellipse(0,-14,30,17,0,Math.PI,TAU);cx.closePath();cx.fill();
  cx.fillStyle='rgba(255,255,255,.85)';for(const[x,y,r]of[[-14,-20,4],[3,-27,5],[16,-18,3.5]]){cx.beginPath();cx.arc(x,y,r,0,TAU);cx.fill()}cx.restore()}}
function drawWalls(){for(const w of WALLS){if(w.broken||w.x+w.w<cam-40||w.x>cam+VW+40)continue;if(L.drawWall){L.drawWall(w);continue}
  const g=cx.createLinearGradient(w.x,0,w.x+w.w,0);g.addColorStop(0,'#5a7fb8');g.addColorStop(1,'#2a3f78');cx.fillStyle=g;rr(w.x,w.top,w.w,w.h+10,8);cx.fill()}}
function drawIcicles(){for(const ic of ICS){if(ic.st===3||ic.x<cam-40||ic.x>cam+VW+40)continue;const sx=ic.st===1?Math.sin(tick*1.6)*2:0;
  cx.save();cx.translate(ic.x+sx,ic.y);glow(0,14,22,'#9fe8ff',.35);const g=cx.createLinearGradient(-8,0,8,0);g.addColorStop(0,'#e8fbff');g.addColorStop(.5,'#9fe8ff');g.addColorStop(1,'#4fb3e8');
  cx.fillStyle=g;cx.beginPath();cx.moveTo(-9,-6);cx.lineTo(9,-6);cx.lineTo(1,34);cx.closePath();cx.fill();cx.strokeStyle='rgba(255,255,255,.8)';cx.lineWidth=1.2;cx.beginPath();cx.moveTo(-4,-4);cx.lineTo(0,22);cx.stroke();cx.restore();
  if(ic.st===1){cx.fillStyle=`rgba(255,80,110,${.25+.2*Math.sin(tick*.6)})`;cx.beginPath();cx.ellipse(ic.x,GY,16,4,0,0,TAU);cx.fill()}}}
function drawCheckpoints(){for(const c of CPS){if(c.x<cam-60||c.x>cam+VW+60)continue;const on=c.on;cx.strokeStyle='#d8d0f0';cx.lineWidth=4;cx.beginPath();cx.moveTo(c.x,GY);cx.lineTo(c.x,GY-100);cx.stroke();
  const wv=Math.sin(tick*.12)*4,col=on?L.theme.accent:'#8a80a8';if(on)glow(c.x+20,GY-88,40,col,.6);cx.fillStyle=col;cx.beginPath();cx.moveTo(c.x,GY-100);cx.quadraticCurveTo(c.x+22,GY-100+wv,c.x+40,GY-92);cx.quadraticCurveTo(c.x+22,GY-82-wv,c.x,GY-78);cx.closePath();cx.fill();
  cx.save();cx.translate(c.x+17,GY-89);cx.scale(6,6);cx.fillStyle='#fff';cx.fill(STAR);cx.restore();cx.fillStyle='#ece6ff';cx.beginPath();cx.arc(c.x,GY-102,4,0,TAU);cx.fill()}}
function drawChase(){if(!CH||!CH.on)return;const c=L.chase,x=CH.x,y=GY-c.r;cx.fillStyle='rgba(0,0,0,.3)';cx.beginPath();cx.ellipse(x,GY+2,c.r,12,0,0,TAU);cx.fill();
  glow(x,y,c.r*1.6,'#bfefff',.35);const g=cx.createRadialGradient(x-c.r*.35,y-c.r*.4,c.r*.1,x,y,c.r);g.addColorStop(0,'#ffffff');g.addColorStop(.7,'#dff1ff');g.addColorStop(1,'#8fb8e8');cx.fillStyle=g;cx.beginPath();cx.arc(x,y,c.r,0,TAU);cx.fill();
  cx.save();cx.translate(x,y);cx.rotate(CH.rot);cx.strokeStyle='rgba(120,160,220,.45)';cx.lineWidth=4;for(let i=0;i<5;i++){cx.rotate(TAU/5);cx.beginPath();cx.arc(c.r*.45,0,c.r*.3,0,Math.PI);cx.stroke()}
  cx.fillStyle='#3a2a20';for(let i=0;i<4;i++){cx.rotate(TAU/4);cx.beginPath();cx.ellipse(c.r*.7,c.r*.2,8,5,.4,0,TAU);cx.fill()}cx.restore();
  cuteEyes(x+c.r*.35,y-c.r*.15,10,1,0,{angry:true})}
function drawGems(){for(const g of gems){if(g.got||g.x<cam-30||g.x>cam+VW+30)continue;const y=g.y+Math.sin(tick*.06+g.ph)*4,sp=Math.cos(tick*.05+g.ph);drawStarGem(g.x,y,12,sp);
  if((tick+g.ph*40|0)%90<12){const a=((tick+g.ph*40|0)%90)/12;cx.strokeStyle=`rgba(255,255,255,${1-a})`;cx.lineWidth=1.5;const sx=g.x+8,sy=y-8,l=3+a*5;cx.beginPath();cx.moveTo(sx-l,sy);cx.lineTo(sx+l,sy);cx.moveTo(sx,sy-l);cx.lineTo(sx,sy+l);cx.stroke()}}}
function drawEnemies(){for(const e of enemies){if(!e.alive||e.pk)continue;if(e.x<cam-80||e.x>cam+VW+80)continue;const[lx,ly]=lookAt(e.x,e.ey);const f=L.skins[e.k];if(f)f(e,lx,ly)}}
function drawOrbs(){for(const o of orbs){if(o.pk)continue;
  if(o.ref){glow(o.x,o.y,30,'#7cf7e4',.9);cx.fillStyle='#e8fffb';cx.beginPath();cx.arc(o.x,o.y,o.k==='orb'?6:10,0,TAU);cx.fill();continue}
  if(o.k==='orb'){const c=L.theme.orb||'#ff3d6a';glow(o.x,o.y,26,c,.8);cx.fillStyle='#ffffff';cx.beginPath();cx.arc(o.x,o.y,5,0,TAU);cx.fill();cx.strokeStyle=c;cx.lineWidth=3;cx.beginPath();cx.arc(o.x,o.y,8,0,TAU);cx.stroke()}
  else if(o.k==='lob'||o.k==='roll'){const r=ORB_R[o.k];if(o.k==='roll'){cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.ellipse(o.x,GY+1,r,5,0,0,TAU);cx.fill()}
    const g=cx.createRadialGradient(o.x-r*.4,o.y-r*.4,1,o.x,o.y,r);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#9fc4ec');cx.fillStyle=g;cx.beginPath();cx.arc(o.x,o.y,r,0,TAU);cx.fill();
    cx.save();cx.translate(o.x,o.y);cx.rotate(o.x*.05);cx.strokeStyle='rgba(110,150,210,.5)';cx.lineWidth=2;cx.beginPath();cx.arc(0,0,r*.6,0,2);cx.stroke();cx.restore()}
  else if(o.k==='ice'){if(o.t>0){const a=.3+.3*Math.sin(tick*.5);cx.fillStyle=`rgba(255,70,100,${a})`;cx.beginPath();cx.ellipse(o.x,GY,22,6,0,0,TAU);cx.fill();cx.strokeStyle=`rgba(255,120,140,${a})`;cx.lineWidth=2;cx.setLineDash([6,6]);cx.beginPath();cx.moveTo(o.x,GY-4);cx.lineTo(o.x,40);cx.stroke();cx.setLineDash([])}
    else{cx.save();cx.translate(o.x,o.y);glow(0,0,26,'#9fe8ff',.5);const g=cx.createLinearGradient(-10,0,10,0);g.addColorStop(0,'#e8fbff');g.addColorStop(1,'#4fb3e8');cx.fillStyle=g;cx.beginPath();cx.moveTo(-11,-30);cx.lineTo(11,-30);cx.lineTo(0,12);cx.closePath();cx.fill();cx.restore()}}
  else if(o.k==='spike'){glow(o.x,GY-14,34,'#9fe8ff',.6);cx.fillStyle='#dff6ff';for(let i=-1;i<=1;i++){const h=i?20:32;cx.beginPath();cx.moveTo(o.x+i*11-7,GY);cx.lineTo(o.x+i*11,GY-h);cx.lineTo(o.x+i*11+7,GY);cx.closePath();cx.fill()}cx.strokeStyle='#6cc8ff';cx.lineWidth=1.5;cx.stroke()}}}
function drawFriends(){for(const f of friends)L.drawFriend(f)}
function drawParts(){for(const p of parts){const a=p.l/p.m;
  if(p.txt){cx.globalAlpha=Math.min(1,a*2);cx.font='700 18px Fredoka,system-ui,sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.lineWidth=4;cx.strokeStyle='rgba(40,10,70,.8)';cx.strokeText(p.txt,p.x,p.y);cx.fillStyle=p.c;cx.fillText(p.txt,p.x,p.y);cx.globalAlpha=1}
  else if(p.ring){cx.globalAlpha=a;cx.strokeStyle=p.c;cx.lineWidth=3*a+.5;cx.beginPath();cx.arc(p.x,p.y,p.ring*(1.2-a),0,TAU);cx.stroke();cx.globalAlpha=1}
  else if(p.soft){cx.globalAlpha=a*.45;cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.s*(1.5-a*.5),0,TAU);cx.fill();cx.globalAlpha=1}
  else if(p.bub){if(p.y<GY+28){p.l=0;continue}cx.globalAlpha=a*.8;cx.strokeStyle=p.c;cx.lineWidth=1.2;cx.beginPath();cx.arc(p.x,p.y,p.s,0,TAU);cx.stroke();cx.globalAlpha=1}
  else glow(p.x,p.y,p.s*3,p.c,a)}}
function drawPartnerArrow(){if(!ally||!me||ally.down)return;const sx=ally.x-cam;if(sx>-10&&sx<VW+10)return;const left=sx<0,x=left?cam+28:cam+VW-28,y=clamp(ally.y-40,60,GY-40);setCam(1);
  glow(x,y,30,HEROES[ally.hero].glow,.5);cx.fillStyle='rgba(20,8,48,.8)';cx.beginPath();cx.arc(x,y,20,0,TAU);cx.fill();cx.strokeStyle=HEROES[ally.hero].glow;cx.lineWidth=3;cx.stroke();
  cx.fillStyle=HEROES[ally.hero].glow;cx.beginPath();const d=left?-1:1;cx.moveTo(x+d*26,y);cx.lineTo(x+d*16,y-8);cx.lineTo(x+d*16,y+8);cx.fill();
  cx.fillStyle='#fff';cx.font='700 13px Fredoka,system-ui,sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(HEROES[ally.hero].name[0],x,y+1)}
function render(){
  cx.setTransform(DPR,0,0,DPR,0,0);cx.drawImage(bgC,0,0,W,H);
  if(L.drawSky)L.drawSky();drawHills();if(L.drawMid)L.drawMid();if(L.drawCastle)L.drawCastle();
  const ar=clamp((cam-(ARENA-900))/700,0,1);if(ar>0){cx.setTransform(DPR,0,0,DPR,0,0);const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,rgba(L.theme.arena,.35*ar));g.addColorStop(1,rgba(L.theme.arena,0));cx.fillStyle=g;cx.fillRect(0,0,W,H)}
  setCam(1);
  drawPits();drawGround();drawWalls();if(L.gate&&GATE>cam-150&&GATE<cam+VW+150){gateAnim=lerp(gateAnim,gateOpen?1:0,.04);L.drawGate(GATE,gateAnim)}
  drawPlats();drawIcicles();drawPads();drawCheckpoints();cages.forEach((c,i)=>{if(!c.free&&c.x>cam-80&&c.x<cam+VW+80)L.drawCage(c,i)});drawGems();drawEnemies();
  if(B.st!=='dead'&&B.x>cam-300&&B.x<cam+VW+300)L.boss.draw(B);if(L.boss.drawFx)L.boss.drawFx(B);drawOrbs();drawChase();
  if(ally&&!ally.remote)drawShots(ally.shots);if(ally&&ally.remote)drawShots(ally.rshots);if(me)drawShots(me.shots);
  if(ally)drawHero(ally);if(me)drawHero(me);
  if(ally&&me&&role!=='solo'&&!ally.down){cx.font='600 13px Fredoka,system-ui,sans-serif';cx.textAlign='center';cx.fillStyle='rgba(255,255,255,.85)';cx.fillText(HEROES[ally.hero].name,ally.x,ally.y-84)}
  drawFriends();drawParts();if(L.drawWeather)L.drawWeather();drawPartnerArrow();
  cx.setTransform(1,0,0,1,0,0);cx.drawImage(vigC,0,0);
  if(flash>0){cx.fillStyle=`rgba(255,40,80,${flash*.5})`;cx.fillRect(0,0,cv.width,cv.height)}}
