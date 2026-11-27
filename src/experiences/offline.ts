export function initializeOffline() {
  if (!import.meta.env.PROD || !window.isSecureContext || !('serviceWorker' in navigator)) return;
  const worker = new URL('sw.js', document.baseURI);
  function register() {
    void navigator.serviceWorker.register(worker).catch(() => {
      // The online experiences remain available if service workers are disabled.
    });
  }
  function schedule() {
    if ('requestIdleCallback' in window) window.requestIdleCallback(register, { timeout: 1500 });
    else setTimeout(register, 300);
  }
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
}

export async function clearVisitedMedia() {
  if (!('caches' in window)) return;
  const prefix = `eyecon:${new URL('.', document.baseURI).pathname}:`;
  await Promise.all([caches.delete(`${prefix}visited-images`), caches.delete(`${prefix}visited-audio`)]);
}
