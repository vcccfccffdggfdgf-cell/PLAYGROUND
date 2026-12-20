import './style.css';

const canvas = document.querySelector('#universe');
const ctx = canvas.getContext('2d', { alpha: false });
const fpsEl = document.querySelector('#fps');
const hint = document.querySelector('#hint');
const forceInput = document.querySelector('#force');
const densityInput = document.querySelector('#density');
const forceValue = document.querySelector('#force-value');
const densityValue = document.querySelector('#density-value');

let width = 0, height = 0, particles = [], pointer = { x: -9999, y: -9999, down: false };
let experiment = 'matter', mode = 'attract', force = .55, density = .65, lastTime = 0, frameCount = 0, fpsTime = 0;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand = (a,b) => Math.random() * (b-a) + a;

function resize() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  width = rect.width; height = rect.height;
  canvas.width = Math.round(width*dpr); canvas.height = Math.round(height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  createParticles();
}
function createParticles() {
  const area = width*height;
  const count = Math.max(35, Math.min(230, Math.round(area/5200*density*1.6)));
  particles = Array.from({length:count}, (_,i) => {
    const a = rand(0,Math.PI*2), r = rand(20,Math.min(width,height)*.46);
    return {x:width/2+Math.cos(a)*r,y:height/2+Math.sin(a)*r,vx:rand(-.25,.25),vy:rand(-.25,.25),r:rand(1,2.4),phase:rand(0,8),seed:i};
  });
}
function setExperiment(next) {
  experiment = next;
  const config = {
    matter:['Matter field','A cloud of particles reacts to your presence. Pull them together or push them away.','MATTER FIELD'],
    gravity:['Gravity well','Watch particles bend around an invisible centre of mass and settle into orbital paths.','GRAVITY WELL'],
    waves:['Wave engine','Send ripples through the field. Each particle passes the disturbance to its neighbours.','WAVE ENGINE']
  }[next];
  document.querySelector('#panel-title').textContent = config[0];
  document.querySelector('#panel-copy').textContent = config[1];
  document.querySelector('#experiment-label').textContent = config[2];
  document.querySelectorAll('.experiment').forEach(b=>b.classList.toggle('active',b.dataset.experiment===next));
  hint.textContent = next==='waves' ? 'Tap or drag to send a ripple' : next==='gravity' ? 'Move to bend the gravitational field' : 'Touch anywhere to disturb the field';
  createParticles();
}
function pointerMove(e) {
  const r=canvas.getBoundingClientRect(); pointer.x=e.clientX-r.left; pointer.y=e.clientY-r.top;
  if(pointer.down) hint.style.opacity='0';
}
canvas.addEventListener('pointerdown',e=>{pointer.down=true;canvas.setPointerCapture(e.pointerId);pointerMove(e);hint.style.opacity='0';});
canvas.addEventListener('pointermove',pointerMove);
canvas.addEventListener('pointerup',()=>{pointer.down=false;});
canvas.addEventListener('pointercancel',()=>{pointer.down=false;});
canvas.addEventListener('pointerleave',()=>{if(!pointer.down){pointer.x=-9999;pointer.y=-9999;}});
function update(dt,time) {
  const cx=width/2, cy=height/2, step=Math.min(dt/16.67,2);
  for(const p of particles){
    if(experiment==='gravity'){
      const dx=cx-p.x,dy=cy-p.y,d=Math.max(35,Math.hypot(dx,dy));
      const g=force*0.12/(d/100);
      p.vx+=(-dy/d)*g*step + dx/d*g*.24*step;
      p.vy+=(dx/d)*g*step + dy/d*g*.24*step;
    } else if(experiment==='waves'){
      const wave=Math.sin(Math.hypot(p.x-cx,p.y-cy)*.045-time*.003)*.035*force;
      p.vx+=(p.x-cx)*wave*.01*step;p.vy+=(p.y-cy)*wave*.01*step;
    } else {
      const dx=pointer.x-p.x,dy=pointer.y-p.y,d=Math.max(12,Math.hypot(dx,dy));
      if(d<190){const sign=mode==='repel'?-1:1;const pull=force*.19*(1-d/190)/d;
        if(mode==='orbit'){p.vx+=(-dy/d)*pull*13*step;p.vy+=(dx/d)*pull*13*step;}
        else {p.vx+=dx*pull*sign*step;p.vy+=dy*pull*sign*step;}
      }
    }
    p.vx+=(cx-p.x)*.000035*step;p.vy+=(cy-p.y)*.000035*step;
    p.vx*=.992;p.vy*=.992;p.x+=p.vx*step;p.y+=p.vy*step;
    const margin=18;
    if(p.x<margin||p.x>width-margin)p.vx*=-.85;
    if(p.y<margin||p.y>height-margin)p.vy*=-.85;
    p.x=Math.max(margin,Math.min(width-margin,p.x));p.y=Math.max(margin,Math.min(height-margin,p.y));
  }
}
function draw(time) {
  ctx.fillStyle='#090f15';ctx.fillRect(0,0,width,height);
  const cx=width/2,cy=height/2;
  const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.min(width,height)*.55);
  glow.addColorStop(0,'rgba(39,87,119,.15)');glow.addColorStop(1,'rgba(7,12,17,0)');
  ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);
  if(experiment==='gravity'||experiment==='waves'){
    ctx.beginPath();ctx.arc(cx,cy,Math.min(width,height)*.22,0,Math.PI*2);ctx.strokeStyle='rgba(117,183,224,.10)';ctx.lineWidth=1;ctx.stroke();
    ctx.beginPath();ctx.arc(cx,cy,Math.min(width,height)*.36,0,Math.PI*2);ctx.strokeStyle='rgba(117,183,224,.06)';ctx.stroke();
  }
  for(let i=0;i<particles.length;i++){
    const p=particles[i];
    for(let j=i+1;j<particles.length;j++){
      const q=particles[j],dx=p.x-q.x,dy=p.y-q.y,d2=dx*dx+dy*dy;
      if(d2<7600){const alpha=(1-Math.sqrt(d2)/88)*.17;ctx.strokeStyle=`rgba(119,185,226,${alpha})`;ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}
    }
  }
  for(const p of particles){
    const pulse=1+Math.sin(time*.001+p.phase)*.18;
    ctx.beginPath();ctx.arc(p.x,p.y,p.r*pulse,0,Math.PI*2);
    ctx.fillStyle=p.seed%7===0?'#b8e4ff':'#76b9e8';ctx.shadowColor='#69b9f4';ctx.shadowBlur=8;ctx.fill();ctx.shadowBlur=0;
  }
  if(experiment==='gravity'){ctx.beginPath();ctx.arc(cx,cy,4,0,Math.PI*2);ctx.fillStyle='#d5efff';ctx.fill();}
}
function loop(t) {
  if(!lastTime)lastTime=t;const dt=t-lastTime;lastTime=t;
  update(dt,t);draw(t);frameCount++;
  if(t-fpsTime>600){fpsEl.textContent=`${Math.round(frameCount*1000/(t-fpsTime))} FPS`;fpsTime=t;frameCount=0;}
  if(!reducedMotion)requestAnimationFrame(loop);
}
function start(){resize();draw(0);if(!reducedMotion)requestAnimationFrame(loop);}
document.querySelectorAll('.experiment').forEach(b=>b.addEventListener('click',()=>setExperiment(b.dataset.experiment)));
document.querySelectorAll('.mode-btn').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;document.querySelectorAll('.mode-btn').forEach(x=>x.classList.toggle('active',x===b));}));
forceInput.addEventListener('input',()=>{force=Number(forceInput.value)/100;forceValue.value=`${forceInput.value}%`;});
densityInput.addEventListener('input',()=>{density=Number(densityInput.value)/100;densityValue.value=`${densityInput.value}%`;createParticles();});
document.querySelector('#reset').addEventListener('click',()=>{pointer.x=-9999;pointer.y=-9999;createParticles();hint.style.opacity='1';});
window.addEventListener('resize',resize,{passive:true});
start();
