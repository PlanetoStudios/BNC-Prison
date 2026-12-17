// Mude a versão sempre que atualizar o jogo, para o celular baixar a nova.
const VERSAO = 'bnc-prison-v1';
const ARQUIVOS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './bungee-400.woff2', './rubik-500.woff2', './rubik-600.woff2', './rubik-700.woff2', './rubik-900.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

// Apaga só as versões antigas deste jogo, sem mexer nos outros Brand New Criminal.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bnc-prison-') && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// O jogo tenta a internet primeiro e usa a cópia guardada se estiver sem sinal. O resto vem direto da cópia.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(VERSAO).then(c => c.put('./index.html', copia))); }
      return r;
    }).catch(() => caches.open(VERSAO).then(c => c.match('./index.html'))));
    return;
  }
  e.respondWith(caches.open(VERSAO).then(c => c.match(e.request)).then(r => r || fetch(e.request)));
});
