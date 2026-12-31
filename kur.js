{
  const dugme = document.getElementById('kur');
  let istek = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); istek = e; dugme.hidden = false; });
  addEventListener('appinstalled', () => { dugme.hidden = true; });
  dugme.onclick = async () => { if (!istek) return; istek.prompt(); await istek.userChoice; istek = null; dugme.hidden = true; };
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
