'use strict';
/* Planet 1: Ocularis, Planet of the Eyeballs. Boss: King Bloodshot. */
{
const BR=80;
const STALKS=[];{const R=seeded(77);for(let x=-200;x<7300*.55+2400;x+=140+R()*220)STALKS.push([x,130+R()*170,12+R()*12,R()*99,R()<.5?IR.teal:IR.violet])}
const SPORES=[];{const R=seeded(5);for(let i=0;i<55;i++)SPORES.push([R()*2400,R()*VH,1+R()*2.2,R()*99])}

const boss={name:'King Bloodshot',
  make:()=>({x:6950,y:GY-250,hp:36,max:36,st:'sleep',t:0,lid:.08,sy:1,beam:0,dir:-1,charge:0,p2:false,fl:0,ai:0,vx:0,vy:0,bounces:0,pulses:0,lx:7150,aimx:6600,aimy:GY}),
  live:b=>['float','laser','summon','bounce','dazed'].includes(b.st),
  circles:b=>[[b.x,b.y,BR*b.sy]],
  stompable:b=>b.st==='dazed',
  damage(b,n,kind){if(kind==='shot'&&b.st==='dazed')n=2;bossHurt(b,n);if(b.st==='dying'){b.beam=0;b.charge=0}},
  hazard(b,h){if(!b.beam)return false;const by=GY-30,hx=h.x;return h.y>by-11&&h.y-54<by+11&&(b.dir<0?hx<b.x:hx>b.x)},
  snap:b=>[Math.round(b.x),Math.round(b.y),b.hp,b.st,b.t,b.beam,b.dir,+b.lid.toFixed(2),+b.sy.toFixed(2),+b.charge.toFixed(2),b.p2?1:0,b.fl,Math.round(b.aimx||0),Math.round(b.aimy||0)],
  unsnap(b,a){[b.x,b.y,b.hp,b.st,b.t,b.beam,b.dir,b.lid,b.sy,b.charge]=a;b.p2=!!a[10];b.fl=Math.max(b.fl,a[11]);b.aimx=a[12];b.aimy=a[13]},
  step(b,tg){let sy=1;
    switch(b.st){
    case'sleep':b.y=GY-250+Math.sin(tick*.03)*8;b.lid=.08;if(mode==='play'&&allTargets().some(h=>h.x>ARENA+140)){b.st='intro';b.t=0}break;
    case'intro':b.lid=Math.min(1,b.t/50);if(b.t===40){wfx('sh',14);wfx('sfx','roar');wfx('msg','King Bloodshot awakens!')}if(b.t>100){b.st='float';b.t=0}break;
    case'float':{b.lid=1;const side=b.aimx<6630?7020:6240;b.x+=(side-b.x)*.015;b.y+=((GY-230+Math.sin(b.t*.05)*25)-b.y)*.05;
      if(b.p2&&b.t%70===35&&tg)fireOrb(b.x,b.y+20,tg,4.6);
      if(b.t>(b.p2?70:110)){const seq=['laser','summon','bounce'];b.st=b.p2?seq[Math.random()*3|0]:seq[b.ai++%3];b.t=0;b.pulses=0;b.bounces=0;b.beam=0}break}
    case'laser':{if(b.t===1){b.dir=b.aimx<b.x?-1:1;b.lx=b.dir<0?7160:6100}
      if(b.t<45){b.x+=(b.lx-b.x)*.08;b.y+=((GY-56)-b.y)*.12}else{b.y=GY-56;b.dir=b.aimx<b.x?-1:1}
      b.charge=b.t>=45&&b.t<100?(b.t-45)/55:0;if(b.t===45)wfx('sfx','charge');
      b.beam=b.t>=100&&b.t<130?1:0;if(b.t===100){wfx('sfx','laser');wfx('sh',6)}
      if(b.t>=130){b.pulses++;b.beam=0;if(b.pulses<(b.p2?4:3))b.t=62;else{b.st='float';b.t=0}}sy=.84;break}
    case'summon':b.y+=((GY-300)-b.y)*.05;b.x+=(6630-b.x)*.02;b.lid=1;
      if([30,55,80].includes(b.t)||(b.p2&&b.t===105)){if(enemies.filter(e=>e.k==='m'&&e.alive).length<6){const e=spawnEnemy('m',b.x,b.y);e.ey=b.y+20;e.vx=rnd(-2,2);wfx('bu',b.x|0,(b.y+30)|0,'#ff5a7a');wfx('sfx','spit')}}
      if(b.t>130){b.st='float';b.t=0}break;
    case'bounce':{const hop=()=>{b.vy=-14;b.vx=clamp((b.aimx-b.x)/52,-6.5,6.5)};if(b.t===1){b.bounces=0;hop()}
      b.vy+=.55;b.x+=b.vx;b.y+=b.vy;if(b.x<ARENA+BR||b.x>WEND-BR){b.vx*=-1;b.x=clamp(b.x,ARENA+BR,WEND-BR)}
      if(b.y>=GY-BR){b.y=GY-BR;if(b.vy>0){wfx('sh',10);wfx('sfx','boom');wfx('du',b.x|0,GY);b.bounces++;sy=.7;if(b.bounces>=(b.p2?4:3)){b.st='dazed';b.t=0;b.vx=0;b.vy=0;wfx('msg','He is dizzy! Jump on him!')}else hop()}}break}
    case'dazed':b.y=GY-BR*.85;sy=.85;b.lid=.75;if(b.t>(b.p2?140:190)){b.st='float';b.t=0}break;
    case'dying':b.x+=rnd(-3,3);b.lid=Math.max(0,1-b.t/150);if(b.t%9===0)wfx('ex',(b.x+rnd(-70,70))|0,(b.y+rnd(-70,70))|0);if(b.t>160){b.st='dead';phase='won';wfx('sfx','win')}break}
    b.sy=lerp(b.sy,sy,.15)},
  draw(b){const sy=b.sy,sx=2-sy,hgt=GY-(b.y+BR*sy);cx.fillStyle=`rgba(0,0,0,${clamp(.5-hgt/500,.12,.5)})`;cx.beginPath();cx.ellipse(b.x,GY+2,BR*clamp(1-hgt/600,.4,1.1),12,0,0,TAU);cx.fill();
    const dy=b.st==='dying'?b.t*.3:0;cx.save();if(b.st==='dying')cx.globalAlpha=clamp(1-b.t/170,0,1);
    for(let i=0;i<4;i++){const a=.5+i*.7,wx=Math.sin(tick*.06+i*1.7)*18;cx.strokeStyle=i%2?'#8a1030':'#b0203f';cx.lineWidth=12-i;cx.lineCap='round';cx.beginPath();const sx0=b.x+Math.cos(a+1.3)*BR*.5,sy0=b.y+BR*sy*.7;cx.moveTo(sx0,sy0);cx.bezierCurveTo(sx0+wx,sy0+40,sx0-wx*1.4,sy0+70,sx0+wx*.6+(i-1.5)*20,Math.min(GY,sy0+105));cx.stroke()}
    glow(b.x,b.y,BR*2.2,'#ff2a4f',.25+(b.charge||0)*.4);
    let lx,ly;if(b.beam||b.charge){lx=b.dir*.95;ly=.35}else{const dx=(b.aimx||b.x)-b.x,dy2=(b.aimy||b.y)-b.y,d=Math.hypot(dx,dy2)||1;lx=dx/d;ly=dy2/d}
    eyeball(b.x,b.y+dy,BR,{iris:IR.boss,veins:BVEINS[0],blood:true,lid:b.st==='sleep'?.08:b.lid,lx,ly,sx,sy,angry:b.st!=='sleep',skin:'#7a1030',spiral:b.st==='dazed',pup:b.charge?.32+b.charge*.25:.42,ir:.5,af:lx<0?-1:1});
    if(b.fl>0){cx.fillStyle=`rgba(255,255,255,${b.fl/8*.6})`;cx.beginPath();cx.ellipse(b.x,b.y,BR*sx,BR*sy,0,0,TAU);cx.fill()}
    if(b.charge){const px=b.x+lx*BR*.36*sx,py=b.y+ly*BR*.36*sy;glow(px,py,30+b.charge*70,'#ff2a4f',.5+b.charge*.5);glow(px,py,14+b.charge*20,'#ffffff',b.charge)}
    const ct=b.y-BR*sy+8,tilt=Math.sin(tick*.05)*.08+(b.vx||0)*.02;cx.save();cx.translate(b.x,ct);cx.rotate(tilt);
    const cg=cx.createLinearGradient(0,-50,0,0);cg.addColorStop(0,'#fff2b0');cg.addColorStop(.5,'#ffc93d');cg.addColorStop(1,'#b57a10');cx.fillStyle=cg;cx.beginPath();cx.moveTo(-44,0);cx.lineTo(-50,-36);cx.lineTo(-24,-18);cx.lineTo(-12,-48);cx.lineTo(0,-22);cx.lineTo(12,-48);cx.lineTo(24,-18);cx.lineTo(50,-36);cx.lineTo(44,0);cx.closePath();cx.fill();cx.strokeStyle='#7a4a00';cx.lineWidth=2;cx.stroke();
    for(const[gx,gy,c]of[[-26,-8,'#ff2a4f'],[0,-10,'#5ef2c2'],[26,-8,'#a35cff']]){glow(gx,gy,10,c,.6);cx.fillStyle=c;cx.beginPath();cx.arc(gx,gy,4.5,0,TAU);cx.fill()}cx.restore();
    if(b.st==='dazed'){for(let i=0;i<3;i++){const a=tick*.08+i*TAU/3;cx.save();cx.translate(b.x+Math.cos(a)*50,ct-60+Math.sin(a)*12);cx.scale(9,9);cx.fillStyle='#ffd75e';cx.fill(STAR);cx.restore()}}
    cx.restore()},
  drawFx(b){if(!b.beam&&!b.charge)return;const y=GY-30,x0=b.x+b.dir*BR*.8,x1=b.dir<0?ARENA:WEND;
    if(b.charge){cx.globalAlpha=b.charge*(.5+.5*Math.sin(tick*.8));cx.strokeStyle='#ff4f6d';cx.lineWidth=2;cx.setLineDash([12,10]);cx.lineDashOffset=-tick*2*b.dir;cx.beginPath();cx.moveTo(x0,y);cx.lineTo(x1,y);cx.stroke();cx.setLineDash([]);cx.globalAlpha=1}
    if(b.beam){const fl=1+Math.sin(tick*1.3)*.15,l=Math.min(x0,x1),w=Math.abs(x1-x0);
      cx.globalCompositeOperation='lighter';let g=cx.createLinearGradient(0,y-24*fl,0,y+24*fl);g.addColorStop(0,'rgba(255,30,70,0)');g.addColorStop(.5,'rgba(255,40,80,.85)');g.addColorStop(1,'rgba(255,30,70,0)');cx.fillStyle=g;cx.fillRect(l,y-24*fl,w,48*fl);
      g=cx.createLinearGradient(0,y-7,0,y+7);g.addColorStop(0,'rgba(255,200,210,0)');g.addColorStop(.5,'#ffffff');g.addColorStop(1,'rgba(255,200,210,0)');cx.fillStyle=g;cx.fillRect(l,y-7,w,14);cx.globalCompositeOperation='source-over';
      if(Math.random()<.8)part({x:rnd(l,l+w),y:GY-2,vx:rnd(-2,2),vy:rnd(-4,-1),l:16,s:3,c:'#ff6a85',g:.2})}}};

defineLevel({id:'ocularis',order:1,name:'Ocularis',sub:'Planet of the Eyeballs',wend:7300,gate:5860,arena:5960,
  planet:['#f3d9ff','#b48ad8','#3a1d5c'],friendName:'friendly eyes',
  gateMsg:'Rescue 3 friendly eyes to open the fortress gate',gateOpenMsg:'The fortress gate is open!',
  outro:{title:'Planet saved!',text:'Sonny and Billie beat King Bloodshot and freed the eyeball resistance. With his last blink, the King gave away a clue: the princess was flown to Glacia, the frozen moon!'},
  theme:{sky:DEFAULT_SKY.sky,nebula:DEFAULT_SKY.nebula,vig:DEFAULT_SKY.vig,stars:260,ground:['#4b2475','#2c1350','#140829'],top:['#a8ffe2','#4fe0b0','#1f8f72'],topGlow:'rgba(94,242,194,.35)',bump:3.5,bumpF:.15,
    spot:'rgba(160,110,230,.12)',spore:'#5ef2c2',plat:['#5a2c88','#1e0c3c'],crumble:['#6a3a78','#2a1238'],crys:['#5ef2c2','#c38bff'],accent:'#5ef2c2',
    pit:{wall:'#0d0420',top:'#e7a6ff',mid:'#b04dff',bot:'#3a0b6e',glow:'#c060ff',line:'rgba(255,220,255,.75)',wave:1,bubbles:'#e3a6ff'},
    pop:'#ff7a95',orb:'#ff3d6a',dust:'#cdb4ff',friendGlow:'#5ef2c2',arena:'#8c0028',music:{root:50,prog:[0,-4,-2,-5],bpm:104},
    hills:[{par:.1,base:300,amp:70,g:[[0,'#2a1356'],[1,'#140830']],rim:'rgba(170,130,255,.35)',ph:1.3,eyes:5,er:14},{par:.24,base:370,amp:50,g:[[0,'#3b1a68'],[1,'#1c0b3c']],rim:'rgba(94,242,194,.45)',ph:4.1,eyes:4,er:11}]},
  ground:[[-400,880],[1060,1720],[1900,2640],[2860,3560],[3760,4700],[4880,7700]],
  plats:[{x:300,y:385,w:140},{x:540,y:315,w:150},{x:905,y:360,w:120,mx:55},{x:1200,y:370,w:150},{x:1420,y:290,w:140},{x:1630,y:210,w:130},
    {x:1745,y:360,w:120,my:45},{x:2050,y:375,w:160},{x:2290,y:305,w:150},{x:2520,y:235,w:150},{x:2380,y:85,w:150,secret:1},
    {x:2690,y:350,w:130,mx:70},{x:3000,y:370,w:150},{x:3240,y:300,w:150},{x:3470,y:230,w:120},{x:3590,y:365,w:120,mx:55},
    {x:3950,y:375,w:150},{x:4190,y:305,w:160},{x:4440,y:235,w:140},{x:4720,y:355,w:120,mx:50},{x:5080,y:370,w:150},{x:5330,y:300,w:150},
    {x:6200,y:345,w:150},{x:6880,y:345,w:150}],
  pads:[1300,3110,4310,6600],checkpoints:[2000,3900,5700],
  cages:[{x:1695,y:210},{x:2455,y:85},{x:5405,y:300}],
  enemies:[['w',420,GY,340,620],['f',760,240,80],['w',1250,GY,1100,1420],['s',1560,GY],['f',1990,215,90],['w',2150,GY,1950,2400],
    ['w',2365,305,2300,2430],['f',2790,200,60],['s',3330,GY],['w',3150,GY,2900,3500],['f',3640,225,70],['w',4000,GY,3800,4150],
    ['s',4600,GY],['w',4510,235,4450,4570],['f',4960,235,90],['w',5200,GY,4950,5600],['s',5680,GY]],
  groundGems:[150,200,250,1500,1550,2180,2230,3370,3420,4050,4100,5480,5530,5580],
  hints:[{x:2300,text:{sonny:'A friend is stuck way up high! Billie can jump higher than you.',billie:'Someone needs help up high. Use your big jump!'}}],
  boss,
  decorSeg(s,R){s.shards=[];s.plants=[];for(let x=s.a+80;x<s.b-60;x+=180+R()*260)s.shards.push([x,14+R()*24,R()<.5?'#a35cff':'#5ef2c2']);for(let x=s.a+140;x<s.b-80;x+=230+R()*320)s.plants.push([x,26+R()*30,R()*99|0])},
  drawSegBack(s){for(const[x,h,c]of s.shards){if(x<cam-60||x>cam+VW+60)continue;glow(x,GY-h*.6,h*1.6,c,.35);for(let k=-1;k<=1;k++){const hh=h*(k?.65:1),bx=x+k*9;cx.beginPath();cx.moveTo(bx-6,GY+2);cx.lineTo(bx+k*4,GY-hh);cx.lineTo(bx+6,GY+2);cx.closePath();const g=cx.createLinearGradient(bx,GY-hh,bx,GY);g.addColorStop(0,'#ffffff');g.addColorStop(.3,c);g.addColorStop(1,'#2a1250');cx.fillStyle=g;cx.fill()}}
    for(const[x,h,sd]of s.plants){if(x<cam-60||x>cam+VW+60)continue;const sw=Math.sin(tick*.03+sd)*5;cx.strokeStyle='#2fbf93';cx.lineWidth=4;cx.lineCap='round';cx.beginPath();cx.moveTo(x,GY);cx.quadraticCurveTo(x+6,GY-h*.5,x+sw,GY-h);cx.stroke();
      const lk=me?clamp((me.x-x)/200,-1,1):0;eyeball(x+sw,GY-h-7,8,{iris:IR.teal,lid:me&&Math.abs(me.x-x)<60?.35:lidAt(sd,220),lx:lk,ly:me?clamp((me.y-40-GY+h)/200,-1,1):0,skin:'#2a8f70'})}},
  hillEye(h,X,ey,er,sd){cx.globalAlpha=.85;eyeball(X,ey,er,{iris:h.par<.2?IR.violet:IR.teal,lid:lidAt(sd,300),lx:me?clamp((me.x*h.par-X)/300,-1,1):0,skin:h.g[0][1]});cx.globalAlpha=1;glow(X,ey,er*2.4,h.par<.2?'#a35cff':'#5ef2c2',.25)},
  drawPitExtra(a,b,top){for(let i=0;i<3;i++){const ex=a+(b-a)*(.25+i*.25)+Math.sin(tick*.01+i)*14,ey=top+22+Math.sin(tick*.03+i*2)*4;cx.globalAlpha=.55;eyeball(ex,ey,7+i,{iris:IR.violet,lid:lidAt(i*31+a,200),skin:'#8a3ad0'});cx.globalAlpha=1}},
  drawSky(){setCam(0);const x=VW*.74-cam*.012,y=150,r=92;glow(x,y,r*2.1,'#a35cff',.35);
    const g=cx.createRadialGradient(x-r*.4,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#f3d9ff');g.addColorStop(.5,'#b48ad8');g.addColorStop(1,'#3a1d5c');cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,TAU);cx.fill();
    cx.save();cx.beginPath();cx.arc(x,y,r,0,TAU);cx.clip();const lk=me?clamp((me.x-cam-VW*.74)/VW,-1,1):Math.sin(tick*.01);
    const ix=x+lk*r*.3,iy=y+r*.1,gi=cx.createRadialGradient(ix,iy,2,ix,iy,r*.42);gi.addColorStop(0,'#fff0a8');gi.addColorStop(.5,'#ff9f3d');gi.addColorStop(1,'#6a1f2a');cx.fillStyle=gi;cx.beginPath();cx.arc(ix,iy,r*.42,0,TAU);cx.fill();
    cx.fillStyle='#120614';cx.beginPath();cx.ellipse(ix,iy,r*.09,r*.3,0,0,TAU);cx.fill();
    const l=lidAt(3,420);if(l<1){cx.fillStyle='#4a2470';cx.fillRect(x-r,y-r,r*2,r*2*(1-l)*.55);cx.fillRect(x-r,y+r-r*2*(1-l)*.5,r*2,r*2)}
    cx.fillStyle='rgba(20,0,40,.35)';cx.beginPath();cx.arc(x+r*.35,y+r*.3,r*1.05,0,TAU);cx.fill();cx.restore();
    cx.strokeStyle='rgba(255,215,160,.55)';cx.lineWidth=5;cx.beginPath();cx.ellipse(x,y,r*1.65,r*.32,-.25,.15*Math.PI,.95*Math.PI,true);cx.stroke();cx.strokeStyle='rgba(255,215,160,.25)';cx.lineWidth=12;cx.stroke();
    for(let i=0;i<14;i++){const sx=((i*173+tick*.02*(i%3+1))%(VW+40))-20,sy=(i*97)%330;cx.globalAlpha=.4+.6*Math.abs(Math.sin(tick*.03+i));cx.fillStyle='#fff7d6';cx.fillRect(sx,sy,1.6,1.6)}cx.globalAlpha=1},
  drawMid(){setCam(.55);const x0=cam*.55;for(const[x,h,r,sd,ir]of STALKS){if(x<x0-120||x>x0+VW+120)continue;const sw=Math.sin(tick*.012+sd)*16,tx=x+sw,ty=GY+10-h;
      cx.strokeStyle='#1c0b38';cx.lineWidth=11;cx.lineCap='round';cx.beginPath();cx.moveTo(x,GY+60);cx.quadraticCurveTo(x+sw*.2+18,GY-h*.5,tx,ty);cx.stroke();cx.strokeStyle='rgba(120,80,200,.25)';cx.lineWidth=3;cx.stroke();
      glow(tx,ty,r*2.6,ir[1],.3);cx.globalAlpha=.9;eyeball(tx,ty,r,{iris:ir,lid:lidAt(sd,340),lx:Math.sin(tick*.01+sd)*.8,skin:'#2a1250'});cx.globalAlpha=1}
    cx.fillStyle='rgba(10,4,30,.35)';cx.fillRect(x0-50,GY+20,VW+100,VH+400)},
  drawCastle(){setCam(.72);const bx=ARENA*.72+120;if(cam*.72+VW<bx-500)return;cx.fillStyle='#1a0a30';
    for(const[dx,h,w]of[[-420,260,70],[-300,340,90],[-140,250,80],[0,400,120],[160,290,85],[300,360,95],[440,240,70]]){const x=bx+dx;cx.fillRect(x-w/2,GY+40-h,w,h+40);cx.beginPath();cx.moveTo(x-w/2-10,GY+40-h);cx.lineTo(x,GY-h-50);cx.lineTo(x+w/2+10,GY+40-h);cx.fill();
      const wy=GY+40-h+40;glow(x,wy,26,'#ff2a4f',.5+.2*Math.sin(tick*.05+dx));cx.fillStyle='#ff5a7a';cx.beginPath();cx.ellipse(x,wy,9,6,0,0,TAU);cx.fill();cx.fillStyle='#1a0a30';cx.beginPath();cx.ellipse(x,wy,2.5,5,0,0,TAU);cx.fill()}
    cx.fillRect(bx-460,GY-80,920,200)},
  drawWeather(){setCam(.9);const x0=cam*.9;for(const[x,y,s,sd]of SPORES){const yy=(y-tick*.25*(s*.4)+VH*10)%VH,sx=x0+(((x-x0)%(VW+80))+VW+80)%(VW+80)-40;glow(sx+Math.sin(tick*.01+sd)*20,yy,s*4,sd>50?'#5ef2c2':'#ff9ad6',.35+.25*Math.sin(tick*.05+sd))}},
  drawGate(x,op){const top=GY-250;
    for(const px of[x-58,x+42]){const g=cx.createLinearGradient(px,0,px+34,0);g.addColorStop(0,'#2a1250');g.addColorStop(.5,'#5a2c88');g.addColorStop(1,'#2a1250');cx.fillStyle=g;cx.fillRect(px,top,34,250);cx.fillStyle='#7a3fb0';cx.fillRect(px-6,top-14,46,16);
      cx.strokeStyle='rgba(255,60,90,.5)';cx.lineWidth=2;cx.beginPath();cx.moveTo(px+8,top+20);cx.quadraticCurveTo(px+24,top+90,px+10,top+170);cx.stroke()}
    cx.fillStyle='#3d1b66';cx.beginPath();cx.moveTo(x-64,top);cx.quadraticCurveTo(x,top-80,x+82,top);cx.lineTo(x+82,top+16);cx.quadraticCurveTo(x,top-56,x-64,top+16);cx.closePath();cx.fill();
    eyeball(x+9,top-36,26,{iris:gateOpen?IR.teal:IR.red,lid:gateOpen?1:.2+.1*Math.sin(tick*.05),veins:VEINS[1],skin:'#3d1b66',lx:me?clamp((me.x-x)/300,-1,1):0});
    const lift=op*230;cx.save();cx.beginPath();cx.rect(x-24,top,66,250);cx.clip();
    for(let i=0;i<5;i++){const bx=x-20+i*13,g=cx.createLinearGradient(bx,0,bx+7,0);g.addColorStop(0,'#cbb7e6');g.addColorStop(1,'#6e5a8e');cx.fillStyle=g;cx.fillRect(bx,top-lift,7,250);cx.beginPath();cx.moveTo(bx-2,GY-lift);cx.lineTo(bx+3.5,GY+12-lift);cx.lineTo(bx+9,GY-lift);cx.fill()}
    cx.fillStyle='#8c75ad';cx.fillRect(x-24,top+60-lift,66,7);cx.fillRect(x-24,top+160-lift,66,7);cx.restore();
    if(!gateOpen){const n=cages.filter(c=>c.free).length;for(let i=0;i<3;i++){const lit=i<n;glow(x-10+i*19,top+30,14,lit?'#5ef2c2':'#ff2a4f',.6);cx.fillStyle=lit?'#b6fff5':'#ff6a85';cx.beginPath();cx.arc(x-10+i*19,top+30,5,0,TAU);cx.fill()}}},
  drawCage(c,i){const x=c.x,y=c.y;eyeball(x,y-30+Math.sin(tick*.06+i)*3,15,{iris:IR.teal,lid:lidAt(i*7,180),lx:Math.sin(tick*.03+i)*.9,ly:.2,skin:'#2a8f70'});
    cx.strokeStyle='#d8c4ff';cx.lineWidth=3;for(let k=0;k<6;k++){const bx=x-22+k*8.8;cx.beginPath();cx.moveTo(bx,y-2);cx.quadraticCurveTo(bx+(bx-x)*.25,y-34,x+(bx-x)*.4,y-60);cx.stroke()}
    cx.fillStyle='#7a5aa8';rr(x-26,y-6,52,7,3);cx.fill();cx.beginPath();cx.arc(x,y-62,6,0,TAU);cx.fill();helpBubble(x,y-92,'Help!')},
  drawFriend(f){const[lx,ly]=me?[clamp((me.x-f.x)/80,-1,1),.2]:[0,0];glow(f.x,f.y,30,'#5ef2c2',.35);
    for(const s of[-1,1]){cx.fillStyle='rgba(182,255,245,.7)';cx.beginPath();cx.ellipse(f.x+s*14,f.y-4,8,4,s*(.5+Math.sin(tick*.4)*.4),0,TAU);cx.fill()}
    eyeball(f.x,f.y,12,{iris:IR.teal,lid:lidAt(f.i*13,200),lx,ly,skin:'#2a8f70'})},
  skins:{
    w(e,lx,ly){cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(e.x,e.y,e.r*.9,5,0,0,TAU);cx.fill();const st=Math.sin(tick*.25+e.id)*4;
      cx.fillStyle='#8a2a5a';for(const s of[-1,1]){cx.beginPath();cx.ellipse(e.x+s*10+st*s,e.y-3,8,5,0,0,TAU);cx.fill()}
      eyeball(e.x,e.ey+Math.abs(Math.sin(tick*.25+e.id))*-3,e.r,{iris:IR.red,lid:lidAt(e.id,200),lx,ly,veins:VEINS[e.id%3],angry:true,skin:'#8a2a5a',af:lx<0?-1:1})},
    f(e,lx,ly){flyerEye(e,lx,ly,IR.lime)},m(e,lx,ly){flyerEye(e,lx,ly,IR.boss)},
    s(e,lx,ly){const sw=Math.sin(tick*.04+e.id)*6,o=e.at>0?Math.sin(e.at/20*Math.PI)*8:0;
      cx.strokeStyle='#5a1f6e';cx.lineWidth=12;cx.lineCap='round';cx.beginPath();cx.moveTo(e.x,GY);cx.quadraticCurveTo(e.x-10,GY-30,e.x+sw,e.ey+10);cx.stroke();cx.strokeStyle='#a35cff';cx.lineWidth=3;cx.stroke();
      cx.fillStyle='#3d1b66';for(const s of[-1,1]){cx.beginPath();cx.ellipse(e.x+s*14,GY-4,14,7,s*.3,0,TAU);cx.fill()}
      glow(e.x,e.ey,40,'#ff8c1a',.25+o*.04);eyeball(e.x+sw,e.ey,e.r+o*.4,{iris:IR.gold,lid:lidAt(e.id,260),lx,ly,veins:VEINS[e.id%3],angry:true,skin:'#5a1f6e',pup:.35+o*.03,af:lx<0?-1:1})}}
});
function flyerEye(e,lx,ly,iris){const fl=Math.sin(tick*.35+e.id)*.6,r=e.r;
  for(const s of[-1,1]){cx.save();cx.translate(e.x+s*r*.7,e.ey-r*.2);cx.scale(s,1);cx.rotate(-fl);const g=cx.createLinearGradient(0,0,r*1.6,0);g.addColorStop(0,'#7a2f9a');g.addColorStop(1,'#c46fe0');cx.fillStyle=g;cx.beginPath();cx.moveTo(0,0);cx.quadraticCurveTo(r*.9,-r*1.3,r*1.7,-r*.6);cx.quadraticCurveTo(r*1.2,-r*.2,r*1.3,r*.2);cx.quadraticCurveTo(r*.8,0,r*.7,r*.4);cx.quadraticCurveTo(r*.4,0,0,r*.3);cx.closePath();cx.fill();cx.restore()}
  eyeball(e.x,e.ey,r,{iris,lid:lidAt(e.id,230),lx,ly,veins:VEINS[e.id%3],angry:true,skin:'#7a2f9a',af:lx<0?-1:1})}
}
function helpBubble(x,y,t){y+=Math.sin(tick*.08)*3;cx.fillStyle='rgba(255,255,255,.95)';rr(x-26,y-14,52,24,10);cx.fill();cx.beginPath();cx.moveTo(x-4,y+9);cx.lineTo(x+2,y+17);cx.lineTo(x+6,y+9);cx.fill();
  cx.fillStyle='#2a1050';cx.font='600 14px Fredoka,system-ui,sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(t,x,y-1)}
