/* ===== power_temp.js (Real-Time Fixed) ===== */

// Suhu rack
function stepRackTemp(dtSec){
  const m1 = state.miners["1"];
  let delta = 0;

  if(m1?.running){
    delta += (m1.coolingOn ? -0.08 : +0.06);
  } else {
    delta += (state.rack.tempC > 25 ? -0.02 : 0);
  }

  state.rack.tempC = Math.max(20, Math.min(100, state.rack.tempC + delta * dtSec));

  // Overheat guard
  if(state.rack.tempC > 85 && m1){
    if(Date.now() > (m1.cooldownUntil || 0)){
      stopMiner("1");
      m1.cooldownUntil = Date.now() + 60000; // 1 menit
      logMsg("⚠️ Overheat! Miner cooldown 60s.");
      saveState();
    }
  }
}

// Siklus power (60 detik)
function stepPowerCycle(now){
  const m1 = state.miners["1"];
  if(!m1) return;

  const elapsed = Date.now() - (m1.powerCycleStart || Date.now());
  const left = Math.max(0, POWER_CYCLE_MS - elapsed);

  // Update bar UI
  const elLeft = document.getElementById('m1PowerTickLeft');
  const elBar = document.getElementById('m1PowerBar');
  if(elLeft) elLeft.textContent = Math.ceil(left / 1000);
  if(elBar) elBar.style.width = Math.max(0, 100 - (elapsed / POWER_CYCLE_MS) * 100).toFixed(1) + "%";

  if(elapsed >= POWER_CYCLE_MS){
    let use = 0;
    if(m1.running){
      let minerW = m1.powerWatt + (m1.coolingOn ? COOL_WATT : 0);
      if(state.rack.tempC <= 60) minerW *= 1.4;
      use += minerW;
    }

    state.power = Math.max(0, state.power - use);
    logMsg(`⚡ Power cycle -${Math.round(use)}W • Power ${Math.floor(state.power)}W`);
    m1.powerCycleStart = Date.now();

    if(elBar) elBar.style.width = "100%";
    if(elLeft) elLeft.textContent = "60";

    if(state.power <= 0 && m1.running){
      stopMiner("1");
      logMsg("Power habis → miner stop.");
    }

    saveState();
  }
}
