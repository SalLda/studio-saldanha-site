// GestaoS service worker: só guarda a "casca" do app (index, ícones) para abrir rápido
// e mostrar algo se estiver sem internet. Nunca guarda dados: Supabase e qualquer
// outro domínio passam direto pela rede, então você nunca vê finanças velhas.
const CACHE = 'gestaos-shell-v1';
const SHELL = ['/gestor/', '/gestor/icon-192.png', '/gestor/icon-512.png', '/gestor/manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return; // API e outros domínios: rede direta
  if (!url.pathname.startsWith('/gestor/')) return;
  // rede primeiro (sempre a versão mais nova); cache só se estiver offline
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && (req.mode === 'navigate' || SHELL.includes(url.pathname))) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('/gestor/')))
  );
});
