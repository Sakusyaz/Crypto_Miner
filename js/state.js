/* ===== state.js ===== */
const LS_KEY = 'cm_state_v1';
const PRICE_MEME = 1.00;              // $ per MEME
const POWER_CYCLE_MS = 60000;         // 60 detik
const COOL_WATT = 80;                 // tambahan watt saat cooling ON

// coin RNG
const COINS = [
  { id:"COMMON", label:"Common", color:"#8bdcff", size:18, weight:99.0, gain:0.1 },
  { id:"LEGEND", label:"Legend", color:"#ffd166", size:30, weight:1.0,  gain:1.0 }
];

const DEFAULT_STATE = {
  balance: 0.0,         // MEME
  power: 20000,         // W
  cooling: { active:true, watt:0 },   // legacy off
  miners:{
    "1":{
      name:"Miner Alpha", running:false,
      stack:0.0, stackMax:10.0,
      cycleMs:10000, powerWatt:180, hash:320,
      cycleStartAt:null, coolingOn:true, cooldownUntil:0,
      powerCycleStart: Date.now()
    },
    "2": null
  },
  rack:{ tempC:32 },
  lastPowerTick: Date.now(),
  disableLegacyPowerTick: true
};

let state = loadState();

function saveState(){ localStorage.setItem(LS_KEY, JSON.stringify(state)); }
function loadState(){
  const raw = localStorage.getItem(LS_KEY);
  if(!raw) return structuredClone(DEFAULT_STATE);
  try{
    const parsed = JSON.parse(raw);
    return Object.assign(structuredClone(DEFAULT_STATE), parsed);
  }catch(e){
    console.warn('LocalStorage corrupted, resetting.', e);
    return structuredClone(DEFAULT_STATE);
  }
}
