/* Service worker mínimo do atalho (PWA) do Horizonte do Conhecimento.
   Não guarda NADA em cache: o jogo tem centenas de módulos sem hash no nome e um cache aqui serviria versões velhas.
   Serve só para (1) tornar o app instalável e (2) mostrar uma tela amigável se a rede falhar ao abrir. */
const OFFLINE_HTML = '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>Sem conexão</title><body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#0b1020;color:#f2f4ff;font:20px/1.5 system-ui,sans-serif;text-align:center">' +
  '<main><h1>Sem conexão</h1><p>O Horizonte do Conhecimento precisa de internet para carregar.<br>Verifique o Wi-Fi do headset e tente de novo.</p>' +
  '<p><button onclick="location.reload()" style="font:inherit;padding:.6em 1.4em;border-radius:.6em;border:0">Tentar de novo</button></p></main></body></html>';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return; // tudo que não é página vai direto à rede (sem interceptar)
  e.respondWith(fetch(e.request).catch(() => new Response(OFFLINE_HTML, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});
