// === wallet.js ===
// Menangani transaksi dan riwayat wallet

export function getWalletTx() {
  return JSON.parse(localStorage.getItem('cm_wallet_tx') || '[]');
}

export function addWalletTx(type, amount, note = "") {
  const txList = getWalletTx();
  txList.push({ time: Date.now(), type, amount, note });
  localStorage.setItem('cm_wallet_tx', JSON.stringify(txList));
}

export function clearWalletTx() {
  localStorage.removeItem('cm_wallet_tx');
}
