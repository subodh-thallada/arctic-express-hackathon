// Screens that show the balance listen for this after anything that moves credits.
export function notifyWallet() {
  window.dispatchEvent(new Event("wallet-changed"));
}
