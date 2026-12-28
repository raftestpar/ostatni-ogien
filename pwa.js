// Tylko w wersji PWA: granie bez internetu i przycisk instalacji na ekranie tytułowym.
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).catch(e => console.warn('Brak trybu bez internetu:', e));
(() => {
  const nav = document.querySelector('#intro nav');
  let pytanie = null, guzik = null;
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); pytanie = e;
    if (guzik) return;
    guzik = document.createElement('button');
    guzik.id = 'instaluj'; guzik.textContent = 'Zainstaluj';
    guzik.onclick = async () => { const p = pytanie; if (!p) return; pytanie = null; p.prompt(); await p.userChoice; guzik?.remove(); guzik = null; };
    nav.after(guzik);
  });
  addEventListener('appinstalled', () => { guzik?.remove(); guzik = null; navigator.storage?.persist?.(); });
})();
