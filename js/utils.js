/* ===== utils.js ===== */
function sleep(ms){ return new Promise(r=>setTimeout(r,ms)); }
function hexToRgba(hex, alpha=1){
  const h = hex.replace('#',''); const bigint = parseInt(h,16);
  const r = (bigint>>16)&255, g = (bigint>>8)&255, b = bigint&255;
  return `rgba(${r},${g},${b},${alpha})`;
}
function pickWeighted(items){
  const total = items.reduce((s,c)=>s+c.weight,0);
  let r = Math.random()*total;
  for(const it of items){ if(r < it.weight) return it; r -= it.weight; }
  return items[0];
}
