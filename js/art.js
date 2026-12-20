'use strict';
/* Art shared by every planet: hero sprites, eyeballs, star crystals, shots and shields. */
const HEROES={
  sonny:{name:'Sonny',suit:['#8fd3ff','#2f86e8','#163c8c'],acc:'#ffd75e',hair:'#5a3a22',skin:'#f4c3a0',glow:'#59b8ff',speed:4.5,jump:-12.7},
  billie:{name:'Billie',suit:['#ffb8dc','#f0569e','#86195a'],acc:'#7cf7e4',hair:'#9a5426',skin:'#f6caa8',glow:'#ff7cc0',speed:4.5,jump:-14}
};
const IR={red:['#ffb0bc','#e8213f','#4c0613'],teal:['#c8fff7','#26c6b4','#08424a'],gold:['#ffe7b0','#ff8c1a','#5a2300'],lime:['#f3ffb8','#9bd62a','#2a4400'],boss:['#ffc4c4','#ff1f3d','#3d000c'],violet:['#efd6ff','#a35cff','#2c0a5a'],ice:['#ffffff','#6cd2ff','#0b3a6e']};
const STAR=new Path2D();for(let i=0;i<10;i++){const r=i%2?.46:1,a=-Math.PI/2+i*Math.PI/5;i?STAR.lineTo(Math.cos(a)*r,Math.sin(a)*r):STAR.moveTo(Math.cos(a)*r,Math.sin(a)*r)}STAR.closePath();
const FLAKE=new Path2D();for(let i=0;i<6;i++){const a=i*Math.PI/3;FLAKE.moveTo(0,0);FLAKE.lineTo(Math.cos(a),Math.sin(a));const bx=Math.cos(a)*.55,by=Math.sin(a)*.55;FLAKE.moveTo(bx,by);FLAKE.lineTo(bx+Math.cos(a+.7)*.3,by+Math.sin(a+.7)*.3);FLAKE.moveTo(bx,by);FLAKE.lineTo(bx+Math.cos(a-.7)*.3,by+Math.sin(a-.7)*.3)}
function veinSet(seed,n,heavy){const R=seeded(seed),p=new Path2D();for(let i=0;i<n;i++){let a=R()*TAU,r=1,x=Math.cos(a),y=Math.sin(a);p.moveTo(x,y);const Lr=heavy?.55:.35;for(let k=0;k<5;k++){a+=(R()-.5)*.9;r-=Lr/5;x=Math.cos(a)*r+(R()-.5)*.05;y=Math.sin(a)*r+(R()-.5)*.05;p.lineTo(x,y);if(heavy&&k===2){const b=a+(R()>.5?.5:-.5);p.moveTo(x,y);p.lineTo(Math.cos(b)*(r-.15),Math.sin(b)*(r-.15));p.moveTo(x,y)}}}return p}
const VEINS=[veinSet(11,5,false),veinSet(23,6,false),veinSet(37,7,false)],BVEINS=[veinSet(91,16,true),veinSet(57,10,true)];
function lidAt(seed,per=260){const p=(tick+seed*97)%per;return p<5?1-p/5:p<10?(p-5)/5:1}

function eyeball(x,y,r,o={}){
  const ir=o.iris||IR.red,lid=o.lid??1,lx=o.lx||0,ly=o.ly||0;
  cx.save();cx.translate(x,y);if(o.rot)cx.rotate(o.rot);if(o.sx||o.sy)cx.scale(o.sx||1,o.sy||1);
  let g=cx.createRadialGradient(-r*.35,-r*.42,r*.08,0,0,r);g.addColorStop(0,'#ffffff');g.addColorStop(.62,o.blood?'#ffe4ea':'#f7eef8');g.addColorStop(1,o.blood?'#e0708c':o.edge||'#c4a2d6');
  cx.fillStyle=g;cx.beginPath();cx.arc(0,0,r,0,TAU);cx.fill();
  cx.save();cx.clip();
  if(o.veins){cx.save();cx.scale(r,r);cx.strokeStyle=o.blood?'rgba(200,10,40,.85)':'rgba(214,40,80,.55)';cx.lineWidth=(o.blood?2.6:1.4)/r;cx.lineCap='round';cx.stroke(o.veins);cx.restore()}
  const ix=lx*r*.36,iy=ly*r*.36,rr2=r*(o.ir||.5);
  g=cx.createRadialGradient(ix-rr2*.25,iy-rr2*.25,rr2*.08,ix,iy,rr2);g.addColorStop(0,ir[0]);g.addColorStop(.55,ir[1]);g.addColorStop(1,ir[2]);
  cx.fillStyle=g;cx.beginPath();cx.arc(ix,iy,rr2,0,TAU);cx.fill();
  cx.strokeStyle='rgba(255,255,255,.16)';cx.lineWidth=Math.max(.6,r*.025);cx.beginPath();for(let i=0;i<12;i++){const a=i*TAU/12;cx.moveTo(ix+Math.cos(a)*rr2*.5,iy+Math.sin(a)*rr2*.5);cx.lineTo(ix+Math.cos(a)*rr2*.92,iy+Math.sin(a)*rr2*.92)}cx.stroke();
  if(o.spiral){cx.strokeStyle='#0b0614';cx.lineWidth=r*.06;cx.beginPath();for(let i=0;i<60;i++){const a=i*.35+tick*.2,rad=i/60*rr2*.8;cx.lineTo(ix+Math.cos(a)*rad,iy+Math.sin(a)*rad)}cx.stroke()}
  else{cx.fillStyle='#0b0614';cx.beginPath();cx.arc(ix,iy,rr2*(o.pup||.45),0,TAU);cx.fill()}
  cx.fillStyle='rgba(255,255,255,.92)';cx.beginPath();cx.ellipse(ix-rr2*.36,iy-rr2*.4,rr2*.24,rr2*.17,-.5,0,TAU);cx.fill();cx.beginPath();cx.arc(ix+rr2*.3,iy+rr2*.28,rr2*.08,0,TAU);cx.fill();
  const c=1-lid;
  if(c>.01||o.angry){const sk=o.skin||'#6b2d7a';cx.fillStyle=sk;
    const base=Math.max(-r+c*r*1.08,o.angry?-r*.62:-r),an=o.angry?r*.32*(o.af||1):0;
    cx.beginPath();cx.moveTo(-r-2,-r-2);cx.lineTo(r+2,-r-2);cx.lineTo(r+2,base+an);cx.quadraticCurveTo(0,base+r*.28*Math.max(c,o.angry?.4:0),-r-2,base-an);cx.closePath();cx.fill();
    cx.strokeStyle='rgba(20,4,30,.65)';cx.lineWidth=r*.07;cx.stroke();
    if(c>.01){const e2=r-c*r*.95;cx.beginPath();cx.moveTo(-r-2,r+2);cx.lineTo(r+2,r+2);cx.lineTo(r+2,e2);cx.quadraticCurveTo(0,e2-r*.2*c,-r-2,e2);cx.closePath();cx.fill()}}
  cx.restore();
  cx.lineWidth=Math.max(1.5,r*.075);cx.strokeStyle=o.rim||'rgba(28,6,44,.9)';cx.beginPath();cx.arc(0,0,r,0,TAU);cx.stroke();
  cx.restore();
}
/* simple cartoon eyes for creatures that are not eyeballs */
function cuteEyes(x,y,s,lx,ly,o={}){for(const d of[-1,1]){const ex=x+d*s*1.05;cx.fillStyle='#fff';cx.beginPath();cx.ellipse(ex,y,s*.82,s,0,0,TAU);cx.fill();
    cx.fillStyle=o.pupil||'#1b1030';cx.beginPath();cx.arc(ex+lx*s*.3,y+ly*s*.3+s*.1,s*.48,0,TAU);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(ex+lx*s*.3-s*.15,y+ly*s*.3-s*.12,s*.16,0,TAU);cx.fill();
    if(o.angry){cx.strokeStyle=o.brow||'#1b1030';cx.lineWidth=s*.35;cx.lineCap='round';cx.beginPath();cx.moveTo(ex-d*s*.9,y-s*1.25);cx.lineTo(ex+d*s*.6,y-s*.75);cx.stroke()}}}

function drawStarGem(x,y,s,spin){glow(x,y,s*2.5,'#ffd75e',.55);cx.save();cx.translate(x,y);cx.scale(s*Math.max(.25,Math.abs(spin)),s);
  const gr=cx.createLinearGradient(0,-1,0,1);gr.addColorStop(0,'#fff7c8');gr.addColorStop(.5,'#ffd75e');gr.addColorStop(1,'#ff9b3d');cx.fillStyle=gr;cx.fill(STAR);cx.lineWidth=.12;cx.strokeStyle='#fff6d0';cx.stroke(STAR);
  cx.fillStyle='rgba(255,255,255,.7)';cx.beginPath();cx.moveTo(0,-1);cx.lineTo(.18,-.2);cx.lineTo(0,0);cx.closePath();cx.fill();cx.restore()}

function drawShots(list){for(const s of list){const x=s.x??s[0],y=s.y??s[1],d=s.vx!==undefined?Math.sign(s.vx):s[2],big=s.big??s[3];
  if(big){glow(x,y,48,'#ffd75e',1);glow(x,y,26,'#ffffff',.9);cx.fillStyle='#fffbe0';cx.beginPath();cx.arc(x,y,10,0,TAU);cx.fill();for(let i=1;i<5;i++){cx.globalAlpha=.5-i*.1;cx.beginPath();cx.arc(x-d*i*9,y,10-i*1.6,0,TAU);cx.fill()}cx.globalAlpha=1}
  else{glow(x,y,22,'#ffd75e',.9);cx.fillStyle='#fffbe0';rr(x-11,y-3,22,6,3);cx.fill();cx.fillStyle='rgba(255,215,94,.6)';cx.fillRect(x-d*26,y-1.5,18*d,3)}}}

function drawHero(h,still){
  const D=HEROES[h.hero];
  if(h.down>0){const by=h.y-50+Math.sin(tick*.1)*4;cx.save();cx.globalAlpha=.55;cx.translate(h.x,by+26);cx.scale(.7,.7);drawHeroBody(h,D,true);cx.restore();
    const g=cx.createRadialGradient(h.x-8,by-10,2,h.x,by,30);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(.8,rgba(D.glow,.15));g.addColorStop(1,rgba(D.glow,.6));cx.fillStyle=g;cx.beginPath();cx.arc(h.x,by,30,0,TAU);cx.fill();return}
  if(!still&&h.inv>0&&(tick>>2)%2)cx.globalAlpha=.45;
  if(!still&&(h.gr||h.y>GY-80)){cx.fillStyle='rgba(0,0,0,.35)';const gy=h.gr?h.y:GY,sc=h.gr?1:clamp(1-(GY-h.y)/120,.3,1);cx.beginPath();cx.ellipse(h.x,gy,15*sc,4*sc,0,0,TAU);cx.fill()}
  if(!still&&h.ch>12){const k=Math.min(1,h.ch/45),full=h.ch>=45;glow(h.x+h.f*30,h.y-31,14+k*26+(full?Math.sin(tick*.6)*6:0),full?'#ffffff':'#ffd75e',.5+k*.5);if(Math.random()<k*.6)part({x:h.x+h.f*30+rnd(-30,30),y:h.y-31+rnd(-30,30),vx:0,vy:0,l:12,s:2,c:'#ffe27a',seek:[h.x+h.f*30,h.y-31]})}
  cx.save();cx.translate(h.x,h.y);const sq=h.sq||1;cx.scale((h.f||1)*(1+(1-sq)*.7),sq);drawHeroBody(h,D,still);cx.restore();cx.globalAlpha=1;
  if(h.sh>0){const a=Math.min(1,h.sh/15),r=46+Math.sin(tick*.3)*2,y=h.y-28;glow(h.x,y,r*1.5,'#7cf7e4',.35*a);
    const g=cx.createRadialGradient(h.x,y,r*.5,h.x,y,r);g.addColorStop(0,'rgba(124,247,228,0)');g.addColorStop(.85,`rgba(124,247,228,${.22*a})`);g.addColorStop(1,`rgba(200,255,250,${.7*a})`);cx.fillStyle=g;cx.beginPath();cx.arc(h.x,y,r,0,TAU);cx.fill();
    cx.strokeStyle=`rgba(200,255,250,${.5*a})`;cx.lineWidth=1.5;cx.beginPath();for(let i=0;i<6;i++){const an=tick*.03+i*TAU/6;cx.lineTo(h.x+Math.cos(an)*r*.8,y+Math.sin(an)*r*.8)}cx.closePath();cx.stroke();
    const o=otherOf(h);if(o&&!o.down&&dist(h.x,h.y,o.x,o.y)<140){cx.strokeStyle=`rgba(124,247,228,${.4*a})`;cx.lineWidth=3;cx.beginPath();cx.moveTo(h.x,y);cx.quadraticCurveTo((h.x+o.x)/2,Math.min(y,o.y-28)-30,o.x,o.y-28);cx.stroke();glow(o.x,o.y-28,40,'#7cf7e4',.3*a)}}}
function drawHeroBody(h,D,still){
  const sp=Math.min(1,Math.abs(h.vx||0)/4),p=h.run||0,air=!h.gr&&!still;
  const legA=air?(h.vy<0?-.6:.35):Math.sin(p)*.75*sp,armA=air?-1.1:-Math.sin(p)*.7*sp;
  const leg=(a,c,boot)=>{cx.save();cx.translate(-1,-18);cx.rotate(a);cx.strokeStyle=c;cx.lineWidth=8;cx.lineCap='round';cx.beginPath();cx.moveTo(0,0);cx.lineTo(0,11);cx.stroke();cx.fillStyle=boot;cx.beginPath();cx.ellipse(2.5,14,7,4.6,0,0,TAU);cx.fill();cx.fillStyle='rgba(0,0,0,.35)';cx.fillRect(-4.5,16.5,14,2.2);cx.restore()};
  leg(-legA,D.suit[2],'#cfc8f0');
  cx.save();cx.translate(-2,-34);cx.rotate(-armA*.8);cx.strokeStyle=D.suit[2];cx.lineWidth=7;cx.lineCap='round';cx.beginPath();cx.moveTo(0,0);cx.lineTo(0,13);cx.stroke();cx.restore();
  cx.fillStyle='#bdb6e6';rr(-18,-41,10,20,4);cx.fill();cx.fillStyle=D.acc;cx.fillRect(-17,-35,8,3);
  if(air&&(h.vy||0)<0){glow(-13,-18,16,D.acc,.9);cx.fillStyle='#fff6c0';cx.beginPath();cx.moveTo(-17,-21);cx.lineTo(-13,-10-Math.random()*6);cx.lineTo(-9,-21);cx.fill()}
  let g=cx.createLinearGradient(-11,-42,11,-16);g.addColorStop(0,D.suit[0]);g.addColorStop(.55,D.suit[1]);g.addColorStop(1,D.suit[2]);cx.fillStyle=g;rr(-11,-42,22,25,9);cx.fill();
  cx.fillStyle='rgba(255,255,255,.25)';rr(-8,-40,6,15,3);cx.fill();
  cx.fillStyle='#2a1a4a';cx.fillRect(-11,-23,22,3);cx.fillStyle=D.acc;cx.fillRect(-2,-23.5,5,4);
  cx.save();cx.translate(4,-33);cx.scale(4,4);cx.fillStyle=D.acc;cx.fill(STAR);cx.restore();
  leg(legA,D.suit[1],'#efeaff');
  cx.fillStyle='#e6e3ff';rr(-10,-44,21,6,3);cx.fill();
  const hx=1,hy=-56;
  cx.save();cx.beginPath();cx.arc(hx,hy,17,0,TAU);cx.clip();
  cx.fillStyle='#1a2a5a';cx.fillRect(hx-18,hy-18,36,36);
  const fx=hx+2,fy=hy+1;cx.fillStyle=D.skin;cx.beginPath();cx.arc(fx,fy,12.5,0,TAU);cx.fill();
  cx.fillStyle=D.hair;
  if(h.hero==='billie'){cx.beginPath();cx.arc(fx-12,fy-2,6,0,TAU);cx.arc(fx+13.5,fy-2,5.5,0,TAU);cx.fill();cx.beginPath();cx.arc(fx,fy-1,13,Math.PI*1.05,TAU*.99);cx.quadraticCurveTo(fx+4,fy-6,fx-2,fy-4);cx.quadraticCurveTo(fx-7,fy-7,fx-13,fy-1);cx.fill();cx.fillStyle=D.acc;cx.beginPath();cx.arc(fx-10,fy-8,2.6,0,TAU);cx.fill()}
  else{cx.beginPath();cx.arc(fx,fy-1,13,Math.PI*1.02,TAU*.995);cx.lineTo(fx+11,fy-5);cx.lineTo(fx+6,fy-7);cx.lineTo(fx+3,fy-4);cx.lineTo(fx-1,fy-7);cx.lineTo(fx-5,fy-4);cx.lineTo(fx-10,fy-6);cx.closePath();cx.fill()}
  const bl=h.blink>0;cx.fillStyle='#1b1030';
  for(const ex of[fx+1,fx+7.5]){if(bl){cx.fillRect(ex-2,fy+1,4,1.4)}else{cx.beginPath();cx.ellipse(ex,fy+1,1.9,2.6,0,0,TAU);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(ex+.6,fy,.8,0,TAU);cx.fill();cx.fillStyle='#1b1030'}}
  cx.fillStyle='rgba(255,110,140,.45)';cx.beginPath();cx.ellipse(fx+9,fy+5.5,2.6,1.6,0,0,TAU);cx.fill();cx.beginPath();cx.ellipse(fx-3,fy+5.5,2.2,1.5,0,0,TAU);cx.fill();
  cx.strokeStyle='#7a2a3a';cx.lineWidth=1.3;cx.beginPath();cx.arc(fx+4.5,fy+5,2.6,.2,Math.PI-.2);cx.stroke();
  g=cx.createRadialGradient(hx-6,hy-7,2,hx,hy,17);g.addColorStop(0,'rgba(220,245,255,.05)');g.addColorStop(.75,'rgba(140,200,255,.12)');g.addColorStop(1,'rgba(160,210,255,.55)');cx.fillStyle=g;cx.fillRect(hx-18,hy-18,36,36);cx.restore();
  cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=1.8;cx.beginPath();cx.arc(hx,hy,17,0,TAU);cx.stroke();
  cx.strokeStyle='rgba(255,255,255,.9)';cx.lineWidth=3;cx.lineCap='round';cx.beginPath();cx.arc(hx,hy,12.5,-2.6,-1.75);cx.stroke();cx.fillStyle='#fff';cx.beginPath();cx.arc(hx+8,hy-9,1.4,0,TAU);cx.fill();
  cx.strokeStyle='#cfc8f0';cx.lineWidth=2;cx.beginPath();cx.moveTo(hx-7,hy-15);cx.lineTo(hx-11,hy-25);cx.stroke();glow(hx-11,hy-26,9,D.acc,.9);cx.fillStyle=D.acc;cx.beginPath();cx.arc(hx-11,hy-26,3,0,TAU);cx.fill();
  if(h.hero==='sonny'){const rc=(h.recoil||0)*.5;cx.save();cx.translate(3-rc,-34);cx.rotate(air?-.2:.05);cx.strokeStyle=D.suit[1];cx.lineWidth=7;cx.lineCap='round';cx.beginPath();cx.moveTo(0,0);cx.lineTo(9,5);cx.stroke();
    cx.fillStyle='#e6e3ff';rr(7,-1,17,9,3.5);cx.fill();cx.fillStyle='#8a83b8';cx.fillRect(10,6,4,5);cx.fillStyle=D.acc;rr(22,.5,7,5.5,2);cx.fill();
    glow(30,3.5,h.recoil?16:7,D.acc,h.recoil?1:.6);cx.restore()}
  else{cx.save();cx.translate(3,-34);cx.rotate(armA*.8);cx.strokeStyle=D.suit[1];cx.lineWidth=7;cx.lineCap='round';cx.beginPath();cx.moveTo(0,0);cx.lineTo(2,13);cx.stroke();cx.fillStyle='#e6e3ff';cx.beginPath();cx.arc(2,14,4.5,0,TAU);cx.fill();
    const rdy=h.shcd<=0;glow(2,14,rdy?12:6,D.acc,rdy?.9:.4);cx.fillStyle=D.acc;cx.beginPath();cx.arc(2,14,2.4,0,TAU);cx.fill();cx.restore()}
}
