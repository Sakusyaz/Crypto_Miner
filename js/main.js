/* ===== main.js (Auto Resume + Real-Time Fix) ===== */

function gameLoop(now){
  stepRackTemp(Math.min(40, (now - (window.__lastTick || now))) / 1000);
  stepPowerCycle(Date.now());
  updateMinerCycle("1", Date.now());
  drawParticles(now);
  renderHUD();

  window.__lastTick = now;
  requestAnimationFrame(gameLoop);
}

(function init(){
  initUI();
  renderHUD();

  // 🧠 Auto resume miner setelah reload
  const m1 = state.miners["1"];
  if(m1?.running){
    const elapsed = Date.now() - (m1.cycleStartAt || Date.now());
    const eff = effectiveCycleMs(m1);

    if(elapsed >= eff){
      // Jika waktu sudah lewat saat offline → kasih hasil mining otomatis
      m1.stack = Math.min(m1.stackMax, +(m1.stack + 0.1).toFixed(1));
      logMsg("⏰ Auto-progress applied after reload.");
      m1.cycleStartAt = Date.now();
      saveState();
    }
  }

  // Reset power cycle jika belum ada
  if(!m1.powerCycleStart) m1.powerCycleStart = Date.now();

  requestAnimationFrame(gameLoop);
})();
