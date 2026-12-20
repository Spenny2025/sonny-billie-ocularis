'use strict';
/* Networking. The host runs the world; each device runs its own hero and reports what it hit.
   Real play uses PeerJS (WebRTC). Add ?net=local to test with two tabs on one computer. */
const ME=Math.random().toString(36).slice(2,9);
const CODECH='ABCDEFGHJKLMNPQRSTUVWXYZ';
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('load'));document.head.appendChild(s)})}
function wrapNet(sendRaw){const n={h:null,send(m){m.from=ME;try{sendRaw(m)}catch(e){}},on(fn){n.h=fn},recv(m){if(!m||m.from===ME)return;lastNet=performance.now();n.h&&n.h(m)},close(){}};return n}
function bcNet(code){const ch=new BroadcastChannel('ocularis-'+code);const n=wrapNet(m=>ch.postMessage(m));ch.onmessage=e=>n.recv(e.data);n.close=()=>ch.close();return Promise.resolve(n)}
async function peerNet(code,host){
  if(!window.Peer)await loadScript('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js');
  return new Promise((res,rej)=>{const id='sb-ocularis-'+code.toLowerCase();let done=false;
    const peer=host?new window.Peer(id):new window.Peer();const n=wrapNet(m=>{if(n.conn&&n.conn.open)n.conn.send(m)});n.close=()=>{try{peer.destroy()}catch(e){}};
    const fail=e=>{if(!done){done=true;n.close();rej(e)}};const to=setTimeout(()=>fail(new Error('timeout')),15000);
    const hook=c=>{n.conn=c;c.on('data',d=>n.recv(d))};
    peer.on('error',e=>{if(e&&e.type==='peer-unavailable')fail(new Error('nogame'));else if(e&&e.type==='unavailable-id')fail(new Error('taken'));else if(!done)fail(e);else console.warn(e)});
    peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
    peer.on('open',()=>{if(host){peer.on('connection',c=>hook(c));clearTimeout(to);done=true;res(n)}else{const c=peer.connect(id,{reliable:true});hook(c);c.on('open',()=>{clearTimeout(to);done=true;res(n)})}})})}
function openNet(code,host){const q=new URLSearchParams(location.search).get('net');if(q==='local'||!window.RTCPeerConnection)return bcNet(code);return peerNet(code,host)}

function heroMsg(h){return{x:+h.x.toFixed(1),y:+h.y.toFixed(1),vx:+h.vx.toFixed(2),vy:+h.vy.toFixed(2),f:h.f,hp:h.hp,sh:h.sh,inv:h.inv,dn:h.down,gr:h.gr?1:0,rc:h.recoil,ch:h.ch|0,hero:h.hero,shcd:h.shcd,s:h.shots.map(s=>[s.x|0,s.y|0,s.vx>0?1:-1,s.big])}}
function mkRemote(k){const h=mkHero(k,me?me.x:100);h.remote=true;h.tx=h.x;h.ty=h.y;h.rshots=[];return h}
function onHeroMsg(m){if(!ally||ally.hero!==m.hero)ally=mkRemote(m.hero);const a=ally;a.tx=m.x;a.ty=m.y;a.vx=m.vx;a.vy=m.vy;a.f=m.f;a.hp=m.hp;a.sh=m.sh;a.inv=m.inv;a.down=m.dn;a.gr=!!m.gr;a.recoil=m.rc;a.ch=m.ch;a.shcd=m.shcd;a.rshots=m.s||[];if(Math.abs(a.x-a.tx)>300){a.x=a.tx;a.y=a.ty}}
function snapshot(){return{t:tick,e:enemies.filter(e=>e.alive).map(e=>[e.id,e.k,Math.round(e.x),Math.round(e.ey),e.aim||0]),g:gems.map(g=>g.got?1:0).join(''),c:cages.map(c=>c.free?1:0).join(''),w:WALLS.map(w=>w.broken?1:0).join(''),
  b:L.boss.snap(B),o:orbs.map(o=>[o.id,o.k,Math.round(o.x),Math.round(o.y),+o.vx.toFixed(2),+o.vy.toFixed(2),o.ref,o.t]),gt:gateOpen?1:0,q:fxQ.splice(0),ph:phase}}
function applySnap(w){
  if(Math.abs(tick-w.t)>8)tick=w.t;
  const seen=new Set();
  for(const[id,k,x,y,aim]of w.e){seen.add(id);let e=emap.get(id);if(!e){e=mkEnemy(k,x,y,0,0,id);e.ey=y;enemies.push(e);emap.set(id,e)}e.tx=x;e.ty=y;e.aim=aim;e.alive=true;if(e.pk&&tick%30===0)net.send({k:'ev',t:'kill',id})}
  for(const e of enemies)if(e.alive&&!seen.has(e.id)){e.alive=false;if(!e.pk)burst(e.x,e.ey,L.theme.pop,16,5)}
  gems.forEach((g,i)=>{const v=w.g[i]==='1';if(v&&!g.got){g.got=1;burst(g.x,g.y,'#ffd75e',8,3)}else if(!v&&g.got&&!g.pg)g.got=0});
  cages.forEach((c,i)=>{if(w.c[i]==='1'&&!c.free){c.free=1;freed(c)}});
  WALLS.forEach((wl,i)=>{if(w.w[i]==='1'&&!wl.broken)breakWall(wl)});
  const ox=B.x,oy=B.y;L.boss.unsnap(B,w.b);B.tx=B.x;B.ty=B.y;B.x=ox;B.y=oy;
  const pop=new Set(orbs.filter(o=>o.pk).map(o=>o.id));orbs=w.o.map(([id,k,x,y,vx,vy,ref,t])=>({id,k,x,y,vx,vy,ref,t,pk:pop.has(id)}));
  gateOpen=!!w.gt;for(const f of w.q||[])runFx(f);
  if(w.ph==='won')phase='won'}
function guestWorldStep(){for(const e of enemies){if(!e.alive)continue;const ox=e.x;e.x+=(e.tx-e.x)*.3;e.ey+=(e.ty-e.ey)*.3;if(e.k==='w'||e.k==='k')e.vx=e.x-ox}
  for(const o of orbs)orbMove(o);if(Math.abs(B.tx-B.x)>250)B.x=B.tx;B.x+=(B.tx-B.x)*.3;B.y+=(B.ty-B.y)*.3;B.fl=Math.max(0,B.fl-1)}
