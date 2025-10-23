/* ===== particles.js ===== */
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const activeCountEl = document.getElementById('activeCount');

function resizeCanvas(){
  canvas.width = canvas.clientWidth * devicePixelRatio;
  canvas.height = canvas.clientHeight * devicePixelRatio;
  ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
}
window.addEventListener('resize', resizeCanvas); resizeCanvas();

const particles = [];
let lastTime = performance.now();

function getWalletPos(){
  const el = document.getElementById('walletBox');
  const rect = el.getBoundingClientRect();
  return { x: rect.left + rect.width/2, y: rect.top + rect.height/2 };
}
function spawnParticle(coin, x, y){
  const p = {
    id: Math.random().toString(36).slice(2,9), coin,
    x, y, vx:(Math.random()-0.5)*80, vy: -50 + (Math.random()*-30),
    life:0, ttl: 2000 + Math.random()*1500,
    radius: coin.size + Math.random()*6,
    rotation: Math.random()*Math.PI*2, rotSpeed:(Math.random()-0.5)*2,
    collected:false,
  };
  particles.push(p); return p;
}

function drawParticles(now){
  const dt = Math.min(40, now - lastTime); lastTime = now;
  ctx.clearRect(0,0,canvas.width, canvas.height);
  const wp = getWalletPos(); const canvasRect = canvas.getBoundingClientRect();
  const wallet = { x: wp.x - canvasRect.left, y: wp.y - canvasRect.top };

  for(let i = particles.length-1; i >= 0; i--){
    const p = particles[i]; p.life += dt;
    if(!p.collected){
      p.vy += 0.06 * dt; p.vx *= 0.995; p.vy *= 0.995;
      p.x += p.vx * dt/1000; p.y += p.vy * dt/1000;
      const attractStart = p.ttl * 0.35;
      if(p.life > attractStart){
        const dx = wallet.x - p.x, dy = wallet.y - p.y; const dist = Math.max(10, Math.hypot(dx,dy));
        const strength = 0.0025 * (1 + (p.coin.size/30));
        p.vx += (dx/dist) * strength * dt; p.vy += (dy/dist) * strength * dt; p.rotSpeed *= 0.98;
      }
      if(Math.hypot(wallet.x - p.x, wallet.y - p.y) < 14){ p.collected = true; p.shrinkTime = 200; p.collectedAt = now; }
    } else {
      const elapsed = now - p.collectedAt; p.radius *= 0.85; if(elapsed > p.shrinkTime){ particles.splice(i,1); continue; }
    }
    // draw
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation); p.rotation += p.rotSpeed * dt/2000;
    ctx.beginPath(); ctx.fillStyle = hexToRgba(p.coin.color, 0.12); ctx.arc(0,0, p.radius + 8, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.fillStyle = p.coin.color; ctx.arc(0,0,p.radius,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = "#00121a"; ctx.font = "600 11px Inter, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText( p.coin.label[0], 0, 0 );
    ctx.restore();
  }
  if(activeCountEl) activeCountEl.textContent = particles.length;
}
