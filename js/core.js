'use strict';
/* Core: canvas, maths helpers, sky layer, glow sprites, audio, particles, toast, input.
   Scripts share the global scope; load order is core, art, world, net, levels, game. */
const $=id=>document.getElementById(id);
const cv=$('c');let cx=cv.getContext('2d');
const VH=540,GY=470,TAU=Math.PI*2;
let W=0,H=0,S=1,DPR=1,VW=960,Z=1;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
const dist=(ax,ay,bx,by)=>Math.hypot(ax-bx,ay-by);
function seeded(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function rgba(h,a){const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`}
function rr(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function withCtx(c,fn){const o=cx;cx=c;try{fn()}finally{cx=o}}

/* ---------- sky and vignette, cached per screen size and planet ---------- */
let bgC=null,vigC=null;
const DEFAULT_SKY={sky:['#05051a','#150b3c','#3a145e','#5c1d70'],nebula:[[.2,.25,.45,'rgba(120,40,200,.28)'],[.75,.18,.38,'rgba(40,140,200,.18)'],[.55,.55,.5,'rgba(220,60,160,.16)'],[.1,.7,.35,'rgba(60,200,170,.10)']],vig:'rgba(8,0,20,.62)',stars:260};
function buildSky(){if(!W)return;const th=(typeof L!=='undefined'&&L&&L.theme)||DEFAULT_SKY;
  bgC=mk(W*DPR,H*DPR);const b=bgC.getContext('2d'),w=bgC.width,h=bgC.height;
  const g=b.createLinearGradient(0,0,0,h);th.sky.forEach((c,i)=>g.addColorStop(i/(th.sky.length-1),c));b.fillStyle=g;b.fillRect(0,0,w,h);
  b.globalCompositeOperation='lighter';const R=seeded(9);
  for(const[x,y,r,c]of th.nebula){const rg=b.createRadialGradient(x*w,y*h,0,x*w,y*h,r*Math.max(w,h));rg.addColorStop(0,c);rg.addColorStop(1,'rgba(0,0,0,0)');b.fillStyle=rg;b.fillRect(0,0,w,h)}
  for(let i=0;i<th.stars;i++){const x=R()*w,y=R()*h*.8,s=(R()*1.4+.3)*DPR;b.fillStyle=`rgba(255,${235+R()*20|0},${200+R()*55|0},${.3+R()*.7})`;b.fillRect(x,y,s,s)}
  b.globalCompositeOperation='source-over';
  vigC=mk(W*DPR,H*DPR);const v=vigC.getContext('2d');const vg=v.createRadialGradient(w/2,h*.45,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,th.vig);v.fillStyle=vg;v.fillRect(0,0,w,h)}
function resize(){W=innerWidth;H=innerHeight;DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR|0;cv.height=H*DPR|0;S=H/VH;VW=W/(S*Z);buildSky();$('rot').hidden=!(mode==='play'&&H>W)}
addEventListener('resize',resize);
const glowC={};function glowS(c){if(!glowC[c]){const g=mk(64,64),x=g.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,rgba(c,1));r.addColorStop(.25,rgba(c,.55));r.addColorStop(1,rgba(c,0));x.fillStyle=r;x.fillRect(0,0,64,64);glowC[c]=g}return glowC[c]}
function glow(x,y,r,c,a=1){if(a<=0)return;cx.globalCompositeOperation='lighter';cx.globalAlpha=Math.min(1,a);cx.drawImage(glowS(c),x-r,y-r,r*2,r*2);cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}

/* ---------- audio: synthesised sound effects and a small music sequencer ---------- */
let AC=null,master=null,musicGain=null,mStep=0,mNext=0,muted=false;
function audioInit(){if(AC){if(AC.state==='suspended')AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.55;master.connect(AC.destination);musicGain=AC.createGain();musicGain.gain.value=.5;musicGain.connect(master);mNext=AC.currentTime+.1;setInterval(music,90)}catch(e){AC=null}}
function tone(f,d,type='square',v=.12,slide=0,delay=0,dest){if(!AC||muted)return;const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||master);o.start(t);o.stop(t+d+.05)}
let noiseBuf=null;function noise(d,v=.3,f=800){if(!AC||muted)return;if(!noiseBuf){noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=noiseBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=AC.createBufferSource(),g=AC.createGain(),fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=f;s.buffer=noiseBuf;g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);s.connect(fl);fl.connect(g);g.connect(master);s.start();s.stop(AC.currentTime+d)}
const SFX={jump:()=>tone(300,.2,'square',.06,2.4),djump:()=>{tone(500,.18,'triangle',.08,2);tone(900,.15,'sine',.05,1.5,.05)},shoot:()=>{tone(1100,.12,'sawtooth',.05,.35);tone(600,.08,'square',.04,.5)},
 blast:()=>{tone(220,.45,'sawtooth',.1,.3);noise(.35,.25,1500);tone(880,.3,'square',.05,.4)},chg:()=>[880,1320].forEach((f,i)=>tone(f,.1,'sine',.07,1,i*.06)),
 gem:()=>{tone(1320,.09,'triangle',.09);tone(1980,.16,'triangle',.07,1,.06)},hurt:()=>{tone(260,.32,'sawtooth',.1,.35);noise(.2,.15)},stomp:()=>{tone(180,.14,'square',.1,.45);tone(520,.12,'triangle',.07,1.5,.05)},
 shield:()=>tone(380,.5,'sine',.1,2.2),bounce:()=>tone(160,.35,'sine',.16,4),boom:()=>{noise(.6,.4,500);tone(90,.5,'sine',.2,.5)},laser:()=>{tone(90,.55,'sawtooth',.09,4);noise(.5,.12,2000)},
 charge:()=>tone(200,.9,'sine',.06,3),roar:()=>{tone(70,1.1,'sawtooth',.16,1.6);noise(1,.2,300)},free:()=>[660,880,990,1320].forEach((f,i)=>tone(f,.18,'triangle',.08,1,i*.08)),
 bhit:()=>{tone(420,.1,'square',.07,.6);noise(.1,.12,3000)},tink:()=>tone(1800,.08,'triangle',.06,.8),spit:()=>tone(500,.15,'sine',.05,.5),reflect:()=>tone(900,.25,'triangle',.08,2),
 splash:()=>{noise(.4,.2,900);tone(200,.3,'sine',.08,.4)},crack:()=>{noise(.25,.25,2500);tone(1200,.1,'square',.05,.4)},crumble:()=>noise(.4,.2,1200),cp:()=>[523,784,1046].forEach((f,i)=>tone(f,.2,'triangle',.08,1,i*.07)),
 win:()=>[523,659,784,1046,1318].forEach((f,i)=>tone(f,.35,'triangle',.1,1,i*.12)),gate:()=>[392,494,587,784].forEach((f,i)=>tone(f,.3,'triangle',.08,1,i*.1)),
 rumble:()=>{noise(1.2,.25,200);tone(55,1,'sine',.15,.8)},whoosh:()=>noise(.5,.12,600)};
function sfx(n){SFX[n]&&SFX[n]()}
const SCALE=[0,3,5,7,10,12,15];
function music(){if(!AC||muted||!L)return;const boss=bossActive()&&mode==='play',m=L.theme.music,bpm=boss?138:m.bpm,st=60/bpm/4;
  while(mNext<AC.currentTime+.25){const s=mStep%32,root=boss?45:m.root,prog=boss?[0,0,3,-2]:m.prog,r=root+prog[(mStep>>4)%4];const hz=n=>440*Math.pow(2,(n-69)/12),d=mNext-AC.currentTime;
    if(s%4===0)tone(hz(r-12),st*3.2,'triangle',.11,0,d,musicGain);
    if(s%2===0||boss){const n=r+12+SCALE[(s*3+(mStep>>5))%SCALE.length];tone(hz(n),st*1.6,m.lead||'sine',boss?.03:.035,0,d,musicGain)}
    if(m.bell&&!boss&&s%8===6)tone(hz(r+24+SCALE[(mStep>>3)%5]),st*3,'sine',.02,0,d,musicGain);
    if(boss&&s%8===4)noise(.08,.05,4000);mStep++;mNext+=st}}

/* ---------- particles ---------- */
let parts=[];
function part(o){if(parts.length>520)parts.splice(0,40);const p=Object.assign({vx:0,vy:0,g:0,l:30,s:4,c:'#ffffff',dr:.97},o);p.m=p.l;parts.push(p)}
function burst(x,y,c,n=16,sp=4.5){for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.8,sp);part({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(22,44),s:rnd(2,5),c,g:.06})}part({x,y,ring:30,l:20,c})}
function dust(x,y,n=6,c){for(let i=0;i<n;i++)part({x:x+rnd(-12,12),y,vx:rnd(-1.6,1.6),vy:rnd(-1.6,-.3),l:rnd(18,30),s:rnd(3,6),c:c||(L&&L.theme.dust)||'#cdb4ff',soft:1,g:-.01})}
function ftext(x,y,t,c='#fff3c4'){part({x,y,vy:-1.1,dr:.97,l:55,txt:t,c})}
function explode(x,y,c1='#ff5a7a',c2='#ffd75e'){burst(x,y,c1,22,7);burst(x,y,c2,14,5);shake(6)}
let shk=0,shx=0,shy=0,flash=0;
function shake(n){shk=Math.max(shk,reduced?n*.3:n)}

/* ---------- toast and skill card ---------- */
let toastT=0;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),3000)}

/* ---------- input ---------- */
const K={l:0,r:0,j:0,a:0};let padDir=0,jq=0,aq=0,tJ=0,tA=0;
const keymap={ArrowLeft:'l',a:'l',A:'l',ArrowRight:'r',d:'r',D:'r',ArrowUp:'j',w:'j',W:'j',' ':'j',x:'a',X:'a',j:'a',J:'a',Enter:'a',z:'a',Z:'a'};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=keymap[e.key];if(k){e.preventDefault();if(!K[k]){if(k==='j')jq=1;if(k==='a')aq=1}K[k]=1}if((e.key==='Tab'||e.key==='q'||e.key==='Q')&&!e.repeat&&mode==='play'){e.preventDefault();swap()}});
addEventListener('keyup',e=>{const k=keymap[e.key];if(k)K[k]=0});
addEventListener('blur',()=>{K.l=K.r=K.j=K.a=0;padDir=0;tJ=tA=0});
{const pad=$('pad');let pid=null;const upd=e=>{const r=pad.getBoundingClientRect();padDir=e.clientX<r.left+r.width/2?-1:1;$('pl').classList.toggle('on',padDir<0);$('pr').classList.toggle('on',padDir>0)};
 pad.addEventListener('pointerdown',e=>{e.preventDefault();audioInit();pid=e.pointerId;pad.setPointerCapture(pid);upd(e)});
 pad.addEventListener('pointermove',e=>{if(e.pointerId===pid)upd(e)});
 for(const ev of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,e=>{if(e.pointerId===pid){pid=null;padDir=0;$('pl').classList.remove('on');$('pr').classList.remove('on')}})}
for(const[id,k]of[['bJump','j'],['bAct','a']]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();audioInit();b.setPointerCapture(e.pointerId);b.classList.add('on');if(k==='j'){jq=1;tJ=1}else{aq=1;tA=1}});
 for(const ev of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{b.classList.remove('on');if(k==='j')tJ=0;else tA=0})}
document.addEventListener('gesturestart',e=>e.preventDefault());
