// Trzyma całą grę w telefonie, żeby działała bez internetu. Listę plików i numer wpisuje zbuduj.sh.
// Nowa wersja pobiera się w tle, a włącza po zamknięciu i ponownym otwarciu gry (bez podmiany w trakcie partii).
const NAZWA = 'ostatni-ogien-pwa-', PAMIEC = NAZWA + '4ca5f8c8181c', PLIKI = ['./','alegreya-sans-latin-500-normal.woff2','alegreya-sans-latin-700-normal.woff2','alegreya-sans-latin-800-normal.woff2','alegreya-sans-latin-ext-500-normal.woff2','alegreya-sans-latin-ext-700-normal.woff2','alegreya-sans-latin-ext-800-normal.woff2','gra.js','ikona-192.png','ikona-512.png','ikona-apple-180.png','ikona-maska-512.png','kroje.css','manifest.webmanifest','ognisko.woff2','pwa.js','rysunki.js','scena.js','zasady.js'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(PAMIEC).then(c => c.addAll(PLIKI.map(p => new Request(p, {cache: 'reload'}))))));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith(NAZWA) && n !== PAMIEC).map(n => caches.delete(n))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const co = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(PAMIEC).then(c => c.match(co, {ignoreSearch: true})).then(o => o || fetch(e.request)));
});
