import { SETPRICES } from './engine/calculator.js';

/** Gets the newest prices when the app opens and when the user comes back to it. The calculator checks them first, and keeps its own if anything is wrong. */
export function keepPricesFresh() {
  if (!location.protocol.startsWith('http')) return;
  let last = 0;
  const load = async () => {
    if (Date.now() - last < 10 * 60 * 1000) return;
    last = Date.now();
    try {
      const res = await fetch('/prices.json', { cache: 'no-store' });
      if (res.ok) SETPRICES(await res.json());
    } catch {
      last = 0; // Offline: the built-in prices and their date stay in use.
    }
  };
  load();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) load();
  });
}
