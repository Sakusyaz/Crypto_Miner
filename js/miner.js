/* ===== miner.js (Real-Time Fixed) ===== */

// Cycle time kalkulasi efektif (buff)
function effectiveCycleMs(m){ return (state.rack.tempC <= 60) ? m.cycleMs * 0.8 : m.cycleMs; }

// Validasi apakah miner boleh jalan
function canMine(id){
  const m = state.miners[id];
  if(!m) return false;
  if(state.power <= 0) return false;
  if(m.stack >= m.stackMax) return false;
  if(m.cooldownUntil && Date.now() < m.cooldownUntil) return false;
  if(state.rack.tempC > 85) return false;
  return true;
}

// Mulai mining
function runMiner(id){
  const m = state.miners[id];
  if(!canMine(id)){
    logMsg(`Miner ${id} tidak bisa run (power kosong / stack penuh / cooldown / overheat).`);
    return;
  }
  if(m.running) return;
  m.running = true;
  m.cycleStartAt = Date.now(); // waktu global
  if(!m.powerCycleStart) m.powerCycleStart = Date.now();
  logMsg(`Miner ${id} RUN`);
  saveState();
}

// Hentikan mining
function stopMiner(id){
  const m = state.miners[id];
  if(!m) return;
  if(!m.running) return;
  m.running = false;
  m.cycleStartAt = null;
  if(id === "1"){
    const bar = document.getElementById('m1Progress');
    if(bar) bar.style.width = "0%";
  }
  logMsg(`Miner ${id} STOP`);
  saveState();
}

// Update siklus mining per frame
function updateMinerCycle(id, now){
  const m = state.miners[id];
  if(!m || !m.running) return;

  if(state.power <= 0 || m.stack >= m.stackMax || state.rack.tempC > 85){
    stopMiner(id);
    return;
  }

  const effMs = effectiveCycleMs(m);
  const elapsed = Date.now() - m.cycleStartAt; // waktu real
  const pct = Math.min(1, elapsed / effMs);
  if(id === "1"){
    const p = document.getElementById('m1Progress');
    if(p) p.style.width = (pct * 100).toFixed(1) + "%";
  }

  if(elapsed >= effMs){
    const outcome = pickWeighted(COINS);
    const before = m.stack;
    m.stack = Math.min(m.stackMax, +(m.stack + outcome.gain).toFixed(1));
    logMsg(`Miner ${id} cycle → +${outcome.gain} MEME (stack: ${before.toFixed(1)} → ${m.stack.toFixed(1)})`);
    m.cycleStartAt = Date.now();
    if(m.stack >= m.stackMax){
      stopMiner(id);
      logMsg(`Stack penuh (= ${m.stackMax}). Claim dulu.`);
    }
    saveState();
  }
}

// Claim hasil mining
function claimMiner(id){
  const m = state.miners[id];
  if(!m) return;
  const amount = m.stack;
  if(amount <= 0){
    logMsg(`Miner ${id}: Tidak ada MEME untuk di-claim.`);
    return;
  }

  state.balance = +(state.balance + amount).toFixed(1);
  m.stack = 0.0;

  // Animasi bubble ke wallet
  const canvas = document.getElementById('canvas');
  const rect = canvas.getBoundingClientRect();
  const sx = rect.left + rect.width * 0.35;
  const sy = rect.top + rect.height * 0.55;
  const bubbles = Math.min(80, Math.max(10, Math.round(amount * 10)));

  for (let i = 0; i < bubbles; i++) {
    const coinVis = { id: "VIS", label: "M", color: "#00ffd1", size: 18, weight: 1 };
    spawnParticle(coinVis, sx - rect.left + (Math.random() - 0.5) * 120, sy - rect.top + (Math.random() - 0.5) * 60);
  }

  // Log transaksi wallet
  const txList = JSON.parse(localStorage.getItem('cm_wallet_tx') || '[]');
  txList.push({ time: Date.now(), type: 'CLAIM', amount, note: `Miner ${id}` });
  localStorage.setItem('cm_wallet_tx', JSON.stringify(txList));

  logMsg(`Claim miner ${id}: +${amount.toFixed(1)} MEME → Balance ${state.balance.toFixed(1)} MEME ($${(state.balance * PRICE_MEME).toFixed(2)})`);
  saveState();
}
