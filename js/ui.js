/* ===== ui.js ===== */
const walletUSDEl = document.getElementById('walletUSD');
const walletCounterEl = document.getElementById('walletCount');
const powerValEl = document.getElementById('powerVal');
const rackTempEl = document.getElementById('rackTemp');
const tempLabelEl = document.getElementById('tempLabel');

const m1Progress = document.getElementById('m1Progress');
const m1StackEl  = document.getElementById('m1Stack');
const m1StackMaxEl = document.getElementById('m1StackMax');
const m1CycleSecEl = document.getElementById('m1CycleSec');
const m1CoolStateEl = document.getElementById('m1CoolState');

function renderHUD(){
  walletUSDEl.textContent = (state.balance * PRICE_MEME).toFixed(2);
  walletCounterEl.textContent = state.balance.toFixed(1);
  powerValEl.textContent = Math.max(0, Math.floor(state.power));
  rackTempEl.textContent = Math.round(state.rack.tempC);

  if(state.rack.tempC <= 60){ tempLabelEl.textContent = 'Stable'; tempLabelEl.style.color = 'var(--good)'; }
  else if(state.rack.tempC > 85){ tempLabelEl.textContent = 'Overheat'; tempLabelEl.style.color = 'var(--bad)'; }
  else { tempLabelEl.textContent = 'Warm'; tempLabelEl.style.color = 'var(--warn)'; }

  const m1 = state.miners["1"];
  m1StackEl.textContent = m1.stack.toFixed(1);
  m1StackMaxEl.textContent = m1.stackMax.toFixed(0);
  m1CoolStateEl.textContent = m1.coolingOn ? 'ON' : 'OFF';
  m1CycleSecEl.textContent = Math.round(effectiveCycleMs(m1)/1000);
}

function logMsg(t){
  const el = document.getElementById('log');
  el.textContent += (t + "\n");
  el.scrollTop = el.scrollHeight;
}

function initUI(){
  // sidebar toggle
  const sidebar = document.getElementById('sidebar');
  document.getElementById('toggleSidebar').addEventListener('click', ()=>{ sidebar.classList.toggle('collapsed'); });

  // wallet click → wallet.html
  document.getElementById('walletBox').addEventListener('click', ()=>{ window.location.href = 'wallet.html'; });

  // slot buttons
  document.querySelectorAll('.btn-run').forEach(b=>b.addEventListener('click',()=> runMiner(b.getAttribute('data-slot'))));
  document.querySelectorAll('.btn-stop').forEach(b=>b.addEventListener('click',()=> stopMiner(b.getAttribute('data-slot'))));
  document.querySelectorAll('.btn-claim').forEach(b=>b.addEventListener('click',()=> claimMiner(b.getAttribute('data-slot'))));

  // cool ON/OFF per miner
  const btnCool1 = document.getElementById('btnCool1');
  btnCool1.addEventListener('click', ()=>{
    const m1 = state.miners["1"];
    m1.coolingOn = !m1.coolingOn;
    logMsg(`Cooling Miner 1: ${m1.coolingOn ? 'ON' : 'OFF'}`);
    saveState();
  });

  // demo spawn claim
  document.getElementById('claimBtn').addEventListener('click', async ()=>{
    logMsg("Global demo claim spawn...");
    const spawnCount = 40 + Math.floor(Math.random()*40);
    const rect = canvas.getBoundingClientRect();
    const startX = rect.left + rect.width*0.5, startY = rect.top + rect.height*0.65;
    for(let i=0;i<spawnCount;i++){
      const coin = { id:"VIS", label:"M", color:"#8bdcff", size:18, weight:1 };
      const sx = startX + (Math.random()-0.5)*200, sy = startY + (Math.random()-0.5)*80;
      spawnParticle(coin, sx - rect.left, sy - rect.top);
      await sleep(10 + Math.random()*30);
    }
  });

  // buy power
  document.getElementById('buyPowerBtn').addEventListener('click', ()=>{
    const price = 1.0, gainW = 10000;
    if(state.balance < price){ logMsg(`Tidak cukup MEME. Butuh ${price.toFixed(0)} MEME.`); return; }
    state.balance = +(state.balance - price).toFixed(1); state.power += gainW; saveState();
    const txList = JSON.parse(localStorage.getItem('cm_wallet_tx') || '[]');
    txList.push({ time: Date.now(), type:'BUY', amount: price, note:`Buy Power +${gainW}W` });
    localStorage.setItem('cm_wallet_tx', JSON.stringify(txList));
    logMsg(`Buy Power: -${price} MEME +${gainW}W → Power ${Math.floor(state.power)}W, Balance ${state.balance.toFixed(1)} MEME`);
  });
}
