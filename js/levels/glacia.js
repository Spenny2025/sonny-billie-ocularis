'use strict';
/* Planet 2: Glacia, the frozen moon. Boss: Grumbleflake the snow golem.
   New here: slippery ice, crumbling platforms, falling icicles, wind gusts, a snowball chase,
   ice walls and a frozen friend that only Sonny's charged shot can break. */
{
const SNOW=[];{const R=seeded(41);for(let i=0;i<90;i++)SNOW.push([R()*2000,R()*VH,.6+R()*1.8,R()*99])}
const PINES=[];{const R=seeded(19);for(let x=-200;x<8300*.55+2400;x+=90+R()*160)PINES.push([x,110+R()*150,R()])}
const AUR=[['#5effc8',.0],['#8a7dff',1.7],['#62d8ff',3.1]];

function snowBall(x,y,r,shade){const g=cx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.65,shade||'#e2f0ff');g.addColorStop(1,'#8fb2de');cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,TAU);cx.fill()}
function iceShard(x,y,w,h,a=.55){const g=cx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,`rgba(235,252,255,${a+.2})`);g.addColorStop(1,`rgba(90,190,255,${a})`);cx.fillStyle=g}
function snowling(x,y,r,lx,i,scarf='#4f8cff'){
  cx.fillStyle='#ffffff';for(let k=0;k<10;k++){const a=k*TAU/10+i;cx.beginPath();cx.arc(x+Math.cos(a)*r*.82,y+Math.sin(a)*r*.82,r*.36,0,TAU);cx.fill()}
  snowBall(x,y,r,'#f4f9ff');cuteEyes(x+lx*2,y-r*.15,r*.24,lx,.2);
  cx.fillStyle='rgba(255,140,170,.55)';cx.beginPath();cx.ellipse(x-r*.5,y+r*.25,r*.16,r*.1,0,0,TAU);cx.ellipse(x+r*.5,y+r*.25,r*.16,r*.1,0,0,TAU);cx.fill();
  cx.fillStyle=scarf;rr(x-r*.75,y+r*.55,r*1.5,r*.32,r*.15);cx.fill();cx.fillRect(x+r*.3,y+r*.7,r*.28,r*.6)}

const BALLS=[[0,60,62],[0,150,46],[0,218,36]];
const boss={name:'Grumbleflake',
  make:()=>({x:7900,y:GY,hp:30,max:30,st:'sleep',t:0,ap:12,sy:1,p2:false,fl:0,ai:0,dir:-1,vx:0,vy:0,air:0,eye:0,inh:0,aimx:7600,aimy:GY}),
  live:b=>['idle','throw','slam','breath','stunned'].includes(b.st),
  circles:b=>BALLS.map(([dx,dy,r])=>[b.x+dx,b.y-dy*b.sy,r]),
  stompable:()=>true,
  harmless:b=>b.st==='stunned',
  armoured:b=>b.ap>0&&b.st!=='stunned',
  damage(b,n,kind){
    if(b.st==='stunned'||b.ap<=0){bossHurt(b,n);return}
    b.ap=Math.max(0,b.ap-(kind==='shot'?1:4));b.fl=6;wfx('sfx',kind==='shot'?'tink':'crack');if(kind!=='shot')wfx('sh',6);
    if(b.ap<=0){b.st='stunned';b.t=0;b.vx=0;b.vy=0;b.air=0;b.y=GY;wfx('msg','His ice armour shattered! Attack now!');wfx('sfx','crack');wfx('bu',b.x|0,(b.y-150)|0,'#bfefff');wfx('sh',10)}},
  snap:b=>[Math.round(b.x),Math.round(b.y),b.hp,b.st,b.t,b.ap,+b.sy.toFixed(2),b.p2?1:0,b.fl,b.dir,+b.eye.toFixed(2),+b.inh.toFixed(2),Math.round(b.aimx||0)],
  unsnap(b,a){[b.x,b.y,b.hp,b.st,b.t,b.ap,b.sy]=a;b.p2=!!a[7];b.fl=Math.max(b.fl,a[8]);b.dir=a[9];b.eye=a[10];b.inh=a[11];b.aimx=a[12]},
  step(b,tg){let sy=1;const tx=b.aimx||b.x;
    switch(b.st){
    case'sleep':b.eye=0;if(mode==='play'&&allTargets().some(h=>h.x>ARENA+160)){b.st='intro';b.t=0}break;
    case'intro':b.eye=Math.min(1,b.t/40);if(b.t===30){wfx('sh',14);wfx('sfx','roar');wfx('msg','Grumbleflake wakes up! Break his ice armour!')}if(b.t>100){b.st='idle';b.t=0}break;
    case'idle':{b.eye=1;b.dir=tx<b.x?-1:1;const side=tx<7600?8050:7150;b.x+=clamp(side-b.x,-1.6,1.6);sy=1+Math.sin(b.t*.2)*.03;
      if(b.t>(b.p2?55:95)){const seq=['throw','slam','breath'];b.st=b.p2?seq[Math.random()*3|0]:seq[b.ai++%3];b.t=0;b.inh=0}break}
    case'throw':b.dir=tx<b.x?-1:1;if([25,55,85].includes(b.t)||(b.p2&&b.t===115)){addOrb({k:'roll',x:b.x+b.dir*50,y:b.y-200,vx:b.dir*(b.p2?5:4.2),vy:-4,l:520});wfx('sfx','whoosh')}if(b.t>135){b.st='idle';b.t=0}break;
    case'slam':if(b.t<15)sy=.86;if(b.t===15){b.vy=-13;b.vx=clamp((tx-b.x)/50,-5,5);b.air=1;wfx('sfx','jump')}
      if(b.air){b.vy+=.55;b.x+=b.vx;b.y+=b.vy;b.x=clamp(b.x,ARENA+90,WEND-90);if(b.y>=GY&&b.vy>0){b.y=GY;b.air=0;sy=.72;wfx('sh',12);wfx('sfx','boom');wfx('du',b.x|0,GY);
        const n=b.p2?7:5;for(let i=0;i<n;i++){const x=i===0&&tg?tg.x:ARENA+120+Math.random()*(WEND-ARENA-240);addOrb({k:'ice',x,y:30,t:55+i*14,l:500})}wfx('msg','Watch out for falling icicles!')}}
      if(b.t>175&&!b.air){b.st='idle';b.t=0}break;
    case'breath':b.dir=tx<b.x?-1:1;b.inh=b.t<45?b.t/45:Math.max(0,1-(b.t-45)/20);
      if(b.t===45||(b.p2&&b.t===80)){addOrb({k:'spike',x:b.x+b.dir*70,y:GY,vx:b.dir*5,l:400});if(b.p2)addOrb({k:'spike',x:b.x-b.dir*70,y:GY,vx:-b.dir*5,l:400});wfx('sfx','whoosh');wfx('sh',4)}
      if(b.t>125){b.st='idle';b.t=0}break;
    case'stunned':sy=.9;if(b.t>(b.p2?170:220)){b.ap=b.p2?8:12;b.st='idle';b.t=0;wfx('msg','His ice armour grew back!');wfx('sfx','chg')}break;
    case'dying':sy=Math.max(.3,1-b.t/200);if(b.t%10===0)wfx('bu',(b.x+rnd(-60,60))|0,(b.y-rnd(20,220))|0,'#ffffff');if(b.t>160){b.st='dead';phase='won';wfx('sfx','win')}break}
    b.sy=lerp(b.sy,sy,.15)},
  draw(b){const s=b.sy,x=b.x,y=b.y,d=b.dir||-1,dying=b.st==='dying';
    const hgt=GY-y;cx.fillStyle=`rgba(0,20,60,${clamp(.4-hgt/600,.12,.4)})`;cx.beginPath();cx.ellipse(x,GY+2,80*clamp(1-hgt/500,.4,1),13,0,0,TAU);cx.fill();
    cx.save();if(dying)cx.globalAlpha=clamp(1.2-b.t/160,0,1);
    const[c0,c1,c2]=BALLS.map(([dx,dy,r])=>[x+dx,y-dy*s,r]);
    const thr=b.st==='throw'?Math.sin((b.t%30)/30*Math.PI):0;
    for(const sd of[-1,1]){const up=sd===d?thr:0,ax=c1[0]+sd*40,ay=c1[1]-6,ex=ax+sd*48,ey=ay-30-up*60+(b.st==='stunned'?40:0);
      cx.strokeStyle='#6b4a2a';cx.lineWidth=8;cx.lineCap='round';cx.beginPath();cx.moveTo(ax,ay);cx.quadraticCurveTo(ax+sd*20,ay-24-up*30,ex,ey);cx.stroke();cx.lineWidth=4;cx.beginPath();cx.moveTo(ex-sd*14,ey+6);cx.lineTo(ex-sd*4,ey-14);cx.stroke();
      glow(ex,ey,22,'#9fe8ff',.5);iceShard(ex-12,ey-12,24,24,.7);cx.beginPath();cx.moveTo(ex,ey-15);cx.lineTo(ex+13,ey);cx.lineTo(ex,ey+14);cx.lineTo(ex-13,ey);cx.closePath();cx.fill()}
    snowBall(c0[0],c0[1],c0[2]);snowBall(c1[0],c1[1],c1[2]);
    cx.fillStyle='#d23a4f';rr(c2[0]-38,c2[1]+24,76,14,7);cx.fill();cx.fillRect(c2[0]-d*20,c2[1]+30,14,36);cx.fillStyle='#ff6a80';cx.fillRect(c2[0]-38,c2[1]+27,76,3);
    snowBall(c2[0],c2[1],c2[2]);
    cx.fillStyle='#2b2d3a';for(const k of[-18,0,18]){cx.beginPath();cx.arc(c1[0]+d*6,c1[1]+k,5,0,TAU);cx.fill()}
    const hx=c2[0],hy=c2[1],stun=b.st==='stunned',ec=b.p2?'#ffb070':'#7fe0ff';
    for(const sd of[-1,1]){const ex=hx+sd*12+d*5,ey=hy-6;if(stun){cx.strokeStyle='#2b2d3a';cx.lineWidth=2.5;cx.beginPath();for(let i=0;i<24;i++){const a=i*.5+tick*.25,rad=i/24*7;cx.lineTo(ex+Math.cos(a)*rad,ey+Math.sin(a)*rad)}cx.stroke()}
      else{cx.fillStyle='#1c1e2a';cx.beginPath();cx.arc(ex,ey,7,0,TAU);cx.fill();if(b.eye>0){glow(ex,ey,14,ec,b.eye);cx.fillStyle=ec;cx.beginPath();cx.arc(ex+d*1.5,ey,3.2*b.eye,0,TAU);cx.fill()}
        cx.strokeStyle='#5a6b8a';cx.lineWidth=5;cx.lineCap='round';cx.beginPath();cx.moveTo(ex-sd*9,ey-13+(b.eye?0:4));cx.lineTo(ex+sd*6,ey-7);cx.stroke()}}
    cx.fillStyle='#ff9b3d';cx.beginPath();cx.moveTo(hx+d*4,hy+2);cx.lineTo(hx+d*30,hy+6);cx.lineTo(hx+d*4,hy+10);cx.closePath();cx.fill();
    cx.fillStyle='#1c1e2a';cx.beginPath();cx.ellipse(hx+d*3,hy+19,14,5+b.inh*6,0,0,TAU);cx.fill();cx.fillStyle='#ffffff';for(let i=-2;i<=2;i++){cx.beginPath();cx.moveTo(hx+d*3+i*5-2,hy+15);cx.lineTo(hx+d*3+i*5,hy+20);cx.lineTo(hx+d*3+i*5+2,hy+15);cx.fill()}
    if(b.inh>0)glow(hx+d*20,hy+18,20+b.inh*30,'#bff3ff',b.inh);
    for(let i=-2;i<=2;i++){const sx=hx+i*12,h=i?16+Math.abs(i)*-2:26;iceShard(sx-5,hy-c2[2]-h,10,h,.6);cx.beginPath();cx.moveTo(sx-6,hy-c2[2]+6);cx.lineTo(sx,hy-c2[2]-h);cx.lineTo(sx+6,hy-c2[2]+6);cx.closePath();cx.fill()}
    const pc=b.st==='stunned'?0:Math.ceil(b.ap/4),dmg=b.ap%4!==0;
    const plate=(px,py,r,k)=>{glow(px,py,r*1.2,'#9fe8ff',.3);iceShard(px-r,py-r,r*2,r*2,.45);cx.beginPath();for(let i=0;i<7;i++){const a=-Math.PI*.95+i*Math.PI*.95/3+(k?.1:0),rad=r*(i%2?1.05:.92);cx.lineTo(px+Math.cos(a)*rad,py+Math.sin(a)*rad*.95)}cx.closePath();cx.fill();
      cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=2;cx.stroke();cx.beginPath();cx.moveTo(px-r*.5,py-r*.6);cx.lineTo(px-r*.2,py-r*.2);cx.stroke();
      if(dmg&&k===pc){cx.strokeStyle='rgba(20,60,120,.7)';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(px,py-r*.8);cx.lineTo(px+r*.2,py-r*.2);cx.lineTo(px-r*.15,py+r*.1);cx.lineTo(px+r*.1,py+r*.5);cx.stroke()}};
    if(pc>=1)plate(c0[0]+d*8,c0[1]+6,c0[2]*.95,1);if(pc>=2)plate(c1[0]+d*6,c1[1]+4,c1[2]*.95,2);if(pc>=3)plate(c2[0],c2[1]-c2[2]*.95,c2[2]*.5,3);
    if(b.fl>0){cx.globalAlpha=b.fl/8*.6;cx.fillStyle='#ffffff';for(const c of[c0,c1,c2]){cx.beginPath();cx.arc(c[0],c[1],c[2],0,TAU);cx.fill()}cx.globalAlpha=1}
    if(stun)for(let i=0;i<3;i++){const a=tick*.08+i*TAU/3;cx.save();cx.translate(hx+Math.cos(a)*48,hy-c2[2]-30+Math.sin(a)*10);cx.scale(10,10);cx.strokeStyle='#ffffff';cx.lineWidth=.18;cx.stroke(FLAKE);cx.restore()}
    cx.restore()}};

defineLevel({id:'glacia',order:2,name:'Glacia',sub:'The frozen moon',wend:8300,gate:6800,arena:6900,shot:'lob',
  planet:['#ffffff','#9fd4ff','#2a4f8f'],friendName:'snowlings',
  gateMsg:'Free 3 snowlings to open the ice gate',gateOpenMsg:'The ice gate is open!',
  newSkills:[{hero:'sonny',name:'Charged shot',how:'Hold the blaster button, then let go. It smashes ice!'},{hero:'billie',name:'Double jump',how:'Tap jump again while in the air.'},{hero:'both',name:'Team jump',how:'Land on your partner\'s head to bounce extra high.'}],
  outro:{title:'Glacia is free!',text:'Grumbleflake melted into a puddle and the snowlings are safe. In the puddle, Sonny and Billie spotted a glowing spore. The princess has been taken to Fungara, the mushroom jungle!'},
  theme:{sky:['#04122e','#0b2a5a','#1d5a8c','#6fa9d6'],nebula:[[.3,.2,.5,'rgba(60,220,170,.16)'],[.7,.15,.4,'rgba(140,90,255,.14)'],[.5,.6,.5,'rgba(120,200,255,.12)']],vig:'rgba(0,10,30,.55)',stars:200,
    ground:['#6d8fd0','#3a569a','#16224e'],top:['#ffffff','#e6f3ff','#a9c6ec'],topGlow:'rgba(220,245,255,.4)',bump:2,bumpF:.05,spot:'rgba(200,230,255,.10)',spore:'#bff3ff',
    plat:['#88a8e0','#2a3f78'],crumble:['#b2c4e4','#56699a'],crys:['#9fe8ff','#e8fbff'],accent:'#7fe0ff',
    pit:{wall:'#06122e',top:'#c8f2ff',mid:'#2f7fc4',bot:'#081a44',glow:'#6cc8ff',line:'rgba(230,250,255,.8)',wave:.5},
    pop:'#bfefff',orb:'#9fe8ff',dust:'#ffffff',friendGlow:'#bff3ff',arena:'#0a4a8c',wallBits:'#d8f4ff',music:{root:52,prog:[0,5,3,-2],bpm:96,lead:'triangle',bell:1},
    hills:[{par:.1,base:300,amp:150,peaks:1,g:[[0,'#ffffff'],[.25,'#bcd8f2'],[.6,'#4d6fae'],[1,'#1a2a5e']],rim:'rgba(255,255,255,.5)',ph:.7},{par:.24,base:385,amp:90,peaks:1,g:[[0,'#f4faff'],[.3,'#9dbbe2'],[1,'#22346a']],rim:'rgba(200,240,255,.6)',ph:2.2}]},
  ground:[[-400,1150],[1300,2600,{ice:1}],[2850,3500],[3800,5150],[5260,8700]],
  plats:[{x:1180,y:400,w:90,t:'crumble'},{x:1650,y:330,w:160},{x:1860,y:170,w:130,secret:1},{x:2400,y:225,w:110,secret:1},{x:2640,y:380,w:110,mx:60},
    {x:2950,y:300,w:200},{x:3600,y:350,w:100,t:'crumble'},{x:6100,y:370,w:140},{x:6300,y:290,w:140,t:'crumble'},{x:6500,y:210,w:140},{x:7250,y:345,w:150},{x:7900,y:345,w:150}],
  walls:[{x:2150,w:44,h:150,brk:1,ice:1},{x:4650,w:46,h:38},{x:5050,w:46,h:38},{x:5500,w:50,h:44}],
  icicles:[[1690,370],[1745,370],[1790,370],[2990,342],[3060,342],[3120,342],[6140,402],[6205,402]],
  winds:[{a:3380,b:3900,f:2.2}],
  chase:{from:4300,to:5900,speed:3.5,r:95,msg:'Run! A giant snowball is coming!',endMsg:'Phew! The snowball smashed!'},
  checkpoints:[2860,4200,6000],
  cages:[{x:1925,y:170},{x:4150,y:GY,ice:1},{x:6560,y:210}],
  enemies:[['w',700,GY,560,950],['f',1000,260,70],['k',1700,GY,1350,2100],['w',2450,GY,2250,2560],['f',2700,250,60],['w',3050,GY,2900,3400],['s',3250,GY],
    ['f',3650,220,60],['k',4000,GY,3850,4250],['s',6020,GY],['f',6300,180,80],['w',6650,GY,6400,6780]],
  groundGems:[200,250,300,800,850,1400,1450,2260,2310,3000,3050,4400,4450,4500,4800,4850,5300,5350,5700,5750,6050,6700],
  gems:[[3450,330],[3550,300],[3650,280],[3750,300]],
  hints:[{x:250,text:{sonny:'New skill! Hold the blaster button to charge a super shot, then let go.',billie:'New skill! Tap jump again in the air to double jump.'}},
    {x:1950,text:{sonny:'Smash the ice wall with a charged shot!',billie:'Only Sonny\'s charged shot can smash the ice wall.'}},
    {x:2250,text:{sonny:'Stars up high! Let Billie bounce off your head.',billie:'Stars up high! Double jump, or bounce off Sonny\'s head.'}},
    {x:3300,text:'Ride the wind across the water!'},
    {x:3950,text:{sonny:'A snowling is frozen! Free it with a charged shot.',billie:'A snowling is frozen solid. Sonny\'s charged shot can free it.'}}],
  boss,
  decorSeg(s,R){s.trees=[];s.crys=[];for(let x=s.a+90;x<s.b-60;x+=160+R()*260)(R()<.6?s.trees:s.crys).push([x,30+R()*40,R()])},
  drawSegBack(s){for(const[x,h]of s.trees){if(x<cam-60||x>cam+VW+60)continue;for(let k=0;k<3;k++){const w=26-k*6,y=GY-k*h*.28;cx.fillStyle='#1d4a5a';cx.beginPath();cx.moveTo(x-w,y);cx.lineTo(x,y-h*.5);cx.lineTo(x+w,y);cx.closePath();cx.fill();
      cx.fillStyle='#ffffff';cx.beginPath();cx.moveTo(x-w*.55,y-h*.22);cx.lineTo(x,y-h*.5);cx.lineTo(x+w*.55,y-h*.22);cx.quadraticCurveTo(x,y-h*.3,x-w*.55,y-h*.22);cx.fill()}}
    for(const[x,h]of s.crys){if(x<cam-60||x>cam+VW+60)continue;glow(x,GY-h*.5,h*1.4,'#9fe8ff',.35);for(let k=-1;k<=1;k++){const hh=h*(k?.6:1),bx=x+k*10;iceShard(bx-7,GY-hh,14,hh,.6);cx.beginPath();cx.moveTo(bx-7,GY+2);cx.lineTo(bx+k*3,GY-hh);cx.lineTo(bx+7,GY+2);cx.closePath();cx.fill()}}},
  drawPitExtra(a,b,top){for(let i=0;i<Math.max(1,(b-a)/90|0);i++){const x=a+30+i*80+Math.sin(tick*.02+i)*10,y=top+2+Math.sin(tick*.04+i*2)*2;cx.fillStyle='rgba(235,250,255,.9)';cx.beginPath();cx.moveTo(x-18,y);cx.lineTo(x-10,y-6);cx.lineTo(x+14,y-5);cx.lineTo(x+20,y+2);cx.lineTo(x+4,y+6);cx.closePath();cx.fill()}},
  drawSky(){setCam(0);cx.globalCompositeOperation='lighter';
    for(const[c,ph]of AUR){cx.beginPath();for(let x=-20;x<=VW+20;x+=20){const y=70+ph*14+Math.sin(x*.006+tick*.006+ph)*30+Math.sin(x*.015-tick*.01)*12;x<=-20?cx.moveTo(x,y):cx.lineTo(x,y)}
      for(let x=VW+20;x>=-20;x-=20){const y=150+ph*14+Math.sin(x*.006+tick*.006+ph)*30+Math.sin(x*.011+tick*.008)*20;cx.lineTo(x,y)}cx.closePath();const g=cx.createLinearGradient(0,40,0,230);g.addColorStop(0,rgba(c,0));g.addColorStop(.4,rgba(c,.28));g.addColorStop(1,rgba(c,0));cx.fillStyle=g;cx.fill()}
    cx.globalCompositeOperation='source-over';
    const x=VW*.76-cam*.01,y=140,r=80;glow(x,y,r*2.2,'#cfe8ff',.4);const g=cx.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);g.addColorStop(0,'#ffffff');g.addColorStop(.7,'#dbe9fb');g.addColorStop(1,'#9fb6d8');cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,TAU);cx.fill();
    cx.fillStyle='rgba(140,165,205,.35)';for(const[dx,dy,cr]of[[-25,-15,16],[20,10,22],[-10,35,10],[35,-30,9]]){cx.beginPath();cx.arc(x+dx,y+dy,cr,0,TAU);cx.fill()}
    const px=VW*.15-cam*.006,py=95;glow(px,py,40,'#a35cff',.4);cx.fillStyle='#a77ad8';cx.beginPath();cx.arc(px,py,14,0,TAU);cx.fill()},
  drawMid(){setCam(.55);const x0=cam*.55;for(const[x,h,k]of PINES){if(x<x0-80||x>x0+VW+80)continue;const base=GY+30;cx.fillStyle=k<.5?'#16324e':'#1b3c5c';
      for(let i=0;i<4;i++){const w=40-i*8,y=base-i*h*.22;cx.beginPath();cx.moveTo(x-w,y);cx.lineTo(x,y-h*.38);cx.lineTo(x+w,y);cx.closePath();cx.fill()}
      cx.fillStyle='rgba(230,245,255,.75)';for(let i=0;i<4;i++){const w=40-i*8,y=base-i*h*.22;cx.beginPath();cx.moveTo(x-w*.45,y-h*.2);cx.lineTo(x,y-h*.38);cx.lineTo(x+w*.45,y-h*.2);cx.closePath();cx.fill()}}
    cx.fillStyle='rgba(8,20,50,.3)';cx.fillRect(x0-50,GY+20,VW+100,VH+400)},
  drawCastle(){setCam(.72);const bx=ARENA*.72+140;if(cam*.72+VW<bx-500)return;
    for(const[dx,h,w]of[[-420,240,70],[-280,330,80],[-120,260,90],[40,420,110],[200,300,80],[340,350,90],[470,230,64]]){const x=bx+dx;const g=cx.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'#1e3d6e');g.addColorStop(.5,'#3c6aa8');g.addColorStop(1,'#1e3d6e');cx.fillStyle=g;
      cx.fillRect(x-w/2,GY+40-h,w,h+40);cx.beginPath();cx.moveTo(x-w/2-8,GY+40-h);cx.lineTo(x,GY-h-70);cx.lineTo(x+w/2+8,GY+40-h);cx.fill();
      const wy=GY+40-h+50;glow(x,wy,24,'#7fe0ff',.6+.2*Math.sin(tick*.05+dx));cx.fillStyle='#bff3ff';rr(x-8,wy-12,16,24,8);cx.fill()}
    cx.fillStyle='#1e3d6e';cx.fillRect(bx-470,GY-70,940,200)},
  drawWeather(){setCam(0);cx.fillStyle='#ffffff';for(const[x,y,s,sd]of SNOW){const yy=(y+tick*s*.5)%(VH+20)-10,xx=((x-cam*(.5+s*.25)-tick*s*.3+Math.sin(tick*.02+sd)*20)%(VW+40)+VW+40)%(VW+40)-20;cx.globalAlpha=.4+s*.25;cx.beginPath();cx.arc(xx,yy,s,0,TAU);cx.fill()}cx.globalAlpha=1;
    setCam(1);for(const w of WINDS){if(w.b<cam||w.a>cam+VW)continue;cx.strokeStyle='rgba(255,255,255,.45)';cx.lineWidth=2;cx.lineCap='round';for(let i=0;i<12;i++){const y=140+((i*53)%300),x=w.a+((tick*7+i*97)%(w.b-w.a)),l=40+(i%3)*20;cx.beginPath();cx.moveTo(x,y);cx.quadraticCurveTo(x+l*.5,y-6,x+l,y);cx.stroke()}}},
  drawWall(w){if(w.brk){glow(w.x+w.w/2,w.top+w.h/2,w.h*.8,'#9fe8ff',.35);iceShard(w.x,w.top,w.w,w.h,.6);rr(w.x,w.top,w.w,w.h+6,8);cx.fill();cx.strokeStyle='rgba(255,255,255,.9)';cx.lineWidth=2;cx.stroke();
      cx.strokeStyle='rgba(20,70,140,.5)';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(w.x+8,w.top+20);cx.lineTo(w.x+22,w.top+50);cx.lineTo(w.x+12,w.top+80);cx.lineTo(w.x+30,w.top+120);cx.stroke();
      cx.fillStyle='rgba(255,255,255,.6)';cx.fillRect(w.x+6,w.top+8,5,w.h*.5)}
    else{const g=cx.createLinearGradient(0,w.top,0,GY);g.addColorStop(0,'#7d8fb2');g.addColorStop(1,'#3a4870');cx.fillStyle=g;rr(w.x,w.top,w.w,w.h+6,10);cx.fill();cx.fillStyle='#ffffff';rr(w.x-2,w.top-4,w.w+4,10,5);cx.fill()}},
  drawGate(x,op){const top=GY-250;
    for(const px of[x-58,x+42]){iceShard(px,top,34,250,.55);cx.fillRect(px,top,34,250);cx.strokeStyle='rgba(255,255,255,.7)';cx.lineWidth=2;cx.strokeRect(px,top,34,250);cx.fillStyle='#ffffff';rr(px-6,top-14,46,16,6);cx.fill()}
    cx.fillStyle='#3c6aa8';cx.beginPath();cx.moveTo(x-64,top);cx.quadraticCurveTo(x,top-80,x+82,top);cx.lineTo(x+82,top+16);cx.quadraticCurveTo(x,top-56,x-64,top+16);cx.closePath();cx.fill();
    glow(x+9,top-36,34,gateOpen?'#7fe0ff':'#6c8cff',.6);cx.save();cx.translate(x+9,top-36);cx.rotate(tick*.01);cx.scale(22,22);cx.strokeStyle='#ffffff';cx.lineWidth=.12;cx.stroke(FLAKE);cx.restore();
    const lift=op*230;cx.save();cx.beginPath();cx.rect(x-24,top,66,250);cx.clip();
    for(let i=0;i<5;i++){const bx=x-20+i*13;iceShard(bx,top-lift,7,250,.75);cx.fillRect(bx,top-lift,7,250);cx.beginPath();cx.moveTo(bx-2,GY-lift);cx.lineTo(bx+3.5,GY+12-lift);cx.lineTo(bx+9,GY-lift);cx.fill()}cx.restore();
    if(!gateOpen){const n=cages.filter(c=>c.free).length;for(let i=0;i<3;i++){const lit=i<n;glow(x-10+i*19,top+30,14,lit?'#7fe0ff':'#ff6a85',.6);cx.fillStyle=lit?'#e8fbff':'#ff8a9a';cx.beginPath();cx.arc(x-10+i*19,top+30,5,0,TAU);cx.fill()}}},
  drawCage(c,i){const x=c.x,y=c.y,bob=Math.sin(tick*.06+i)*2;snowling(x,y-30+bob,14,Math.sin(tick*.03+i)*.8,i);
    glow(x,y-30,40,'#9fe8ff',c.ice?.5:.3);iceShard(x-28,y-62,56,60,c.ice?.65:.32);rr(x-28,y-62,56,60,8);cx.fill();cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=2;cx.stroke();
    cx.fillStyle='rgba(255,255,255,.55)';cx.fillRect(x-22,y-56,5,26);
    if(c.ice){cx.strokeStyle='rgba(20,70,140,.55)';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(x-20,y-50);cx.lineTo(x-4,y-34);cx.lineTo(x-14,y-14);cx.moveTo(x+18,y-58);cx.lineTo(x+8,y-38);cx.lineTo(x+22,y-20);cx.stroke()}
    helpBubble(x,y-90,c.ice?'Brrr!':'Help!')},
  drawFriend(f){const lx=me?clamp((me.x-f.x)/80,-1,1):0;glow(f.x,f.y,28,'#bff3ff',.35);for(const s of[-1,1]){cx.fillStyle='rgba(255,255,255,.75)';cx.beginPath();cx.ellipse(f.x+s*16,f.y-2,8,4,s*(.5+Math.sin(tick*.4)*.4),0,TAU);cx.fill()}snowling(f.x,f.y,11,lx,f.i)},
  skins:{
    w(e,lx,ly){const b=Math.abs(Math.sin(tick*.2+e.id))*4,y=e.ey-b;cx.fillStyle='rgba(0,20,60,.3)';cx.beginPath();cx.ellipse(e.x,e.y,e.r*.9,5,0,0,TAU);cx.fill();
      cx.strokeStyle='#6b4a2a';cx.lineWidth=3;cx.lineCap='round';for(const s of[-1,1]){const w=Math.sin(tick*.3+e.id+s)*6;cx.beginPath();cx.moveTo(e.x+s*18,y);cx.lineTo(e.x+s*32,y-10+w);cx.stroke()}
      cx.fillStyle='#2b2d3a';for(const s of[-1,1]){cx.beginPath();cx.ellipse(e.x+s*9,e.y-3,7,4,0,0,TAU);cx.fill()}
      snowBall(e.x,y,e.r);cuteEyes(e.x+lx*3,y-5,4.5,lx,ly,{angry:true});cx.fillStyle='#2b2d3a';cx.beginPath();cx.arc(e.x+lx*3,y+8,4,0,Math.PI);cx.fill()},
    k(e,lx,ly){const d=Math.sign(e.vx)||1,x=e.x,y=e.ey;if(Math.random()<.3)part({x:x-d*20,y:GY-4,vx:-d*rnd(1,3),vy:rnd(-2,-.5),l:18,s:3,c:'#ffffff',g:.1});
      cx.fillStyle='rgba(0,20,60,.3)';cx.beginPath();cx.ellipse(x,GY,26,5,0,0,TAU);cx.fill();
      cx.save();cx.translate(x,y);cx.scale(d,1);cx.fillStyle='#1f2f6a';cx.beginPath();cx.ellipse(0,0,26,15,0,0,TAU);cx.fill();cx.fillStyle='#f4f8ff';cx.beginPath();cx.ellipse(2,5,20,9,0,0,TAU);cx.fill();
      cx.fillStyle='#ff9b3d';cx.beginPath();cx.moveTo(22,-4);cx.lineTo(36,0);cx.lineTo(22,4);cx.closePath();cx.fill();cx.fillStyle='#1f2f6a';cx.beginPath();cx.ellipse(-6,-10,10,4,-.6+Math.sin(tick*.4)*.3,0,TAU);cx.fill();
      cuteEyes(14,-5,3.6,1,0,{angry:true});cx.restore()},
    f(e,lx,ly){const fl=Math.sin(tick*.35+e.id)*.6,r=e.r;
      for(const s of[-1,1]){cx.save();cx.translate(e.x+s*r*.6,e.ey-r*.2);cx.scale(s,1);cx.rotate(-fl);iceShard(0,-r,r*1.8,r*1.2,.55);cx.beginPath();cx.moveTo(0,0);cx.lineTo(r*.8,-r*1.1);cx.lineTo(r*1.8,-r*.5);cx.lineTo(r*1.2,0);cx.lineTo(r*1.4,r*.4);cx.lineTo(r*.5,r*.2);cx.closePath();cx.fill();cx.strokeStyle='rgba(255,255,255,.8)';cx.lineWidth=1.2;cx.stroke();cx.restore()}
      const g=cx.createRadialGradient(e.x-4,e.ey-5,2,e.x,e.ey,r*.8);g.addColorStop(0,'#5a78c8');g.addColorStop(1,'#1a2556');cx.fillStyle=g;cx.beginPath();cx.arc(e.x,e.ey,r*.8,0,TAU);cx.fill();
      cx.fillStyle='#1a2556';cx.beginPath();cx.moveTo(e.x-10,e.ey-12);cx.lineTo(e.x-7,e.ey-22);cx.lineTo(e.x-2,e.ey-13);cx.moveTo(e.x+10,e.ey-12);cx.lineTo(e.x+7,e.ey-22);cx.lineTo(e.x+2,e.ey-13);cx.fill();
      cuteEyes(e.x+lx*2,e.ey-2,4,lx,ly,{angry:true});cx.fillStyle='#fff';cx.beginPath();cx.moveTo(e.x-4,e.ey+7);cx.lineTo(e.x-2,e.ey+12);cx.lineTo(e.x,e.ey+7);cx.moveTo(e.x+4,e.ey+7);cx.lineTo(e.x+2,e.ey+12);cx.lineTo(e.x,e.ey+7);cx.fill()},
    s(e,lx,ly){const d=e.aim||(lx<0?-1:1),x=e.x,y=e.ey;cx.fillStyle='rgba(0,20,60,.3)';cx.beginPath();cx.ellipse(x,GY,30,6,0,0,TAU);cx.fill();
      const g=cx.createLinearGradient(x-26,0,x+26,0);g.addColorStop(0,'#5a7fb8');g.addColorStop(.5,'#9fc0ea');g.addColorStop(1,'#3a569a');cx.fillStyle=g;rr(x-26,y+10,52,GY-y-10,10);cx.fill();
      cx.save();cx.translate(x,y+8);cx.rotate(d<0?Math.PI+.5:-.5);cx.fillStyle='#2f4a86';rr(0,-11,44,22,8);cx.fill();cx.fillStyle='#1a2556';cx.beginPath();cx.ellipse(44,0,6,11,0,0,TAU);cx.fill();cx.restore();
      snowBall(x,y+6,20);cx.fillStyle='#ffffff';rr(x-28,y+6,56,10,5);cx.fill();cuteEyes(x+d*4,y+24,4,d,0,{angry:true})}}
});
}
