/* Liga o localStorage do jogo à conta. Roda antes de qualquer script do jogo.
   O jogo passa a ver um armazenamento virtual só do usuário logado; cada mudança vai para uma fila local e para o servidor. */
(function () {
  'use strict';
  var cfg = JSON.parse(document.getElementById('hz-conta').textContent);
  var real = null; try { real = window.localStorage; } catch (e) {}
  var pre = 'hz:' + cfg.usuario + ':', mapa = new Map(), versao = new Map(), sujas = new Map();
  function ler(k) { try { return real.getItem(k); } catch (e) { return null; } }
  function gravar(k, v) { try { v === null ? real.removeItem(k) : real.setItem(k, v); } catch (e) {} }
  var origem = ler('hz:aparelho') || Math.random().toString(36).slice(2) + Date.now().toString(36);
  gravar('hz:aparelho', origem);

  Object.keys(cfg.saves).forEach(function (k) {
    var s = cfg.saves[k]; versao.set(k, s[1]); if (s[0] !== null) mapa.set(k, s[0]);
  });
  var chavesReais = []; try { chavesReais = Object.keys(real); } catch (e) {}

  var conflito = false;
  chavesReais.filter(function (k) { return k.indexOf(pre + 'p:') === 0; }).forEach(function (rk) {
    var k = rk.slice((pre + 'p:').length), p = JSON.parse(ler(rk)), s = cfg.saves[k];
    if (s && s[1] !== p.base && s[2] !== origem) { // servidor tem progresso mais novo de outro aparelho
      gravar(pre + 'conflito:' + k, p.v); gravar(rk, null); conflito = true; return;
    }
    p.v === null ? mapa.delete(k) : mapa.set(k, p.v);
    sujas.set(k, p.base);
  });

  var timer = null, enviando = false, parado = false;
  function marcar(k) {
    var v = mapa.has(k) ? mapa.get(k) : null;
    var base = sujas.has(k) ? sujas.get(k) : (versao.get(k) || 0);
    sujas.set(k, base); gravar(pre + 'p:' + k, JSON.stringify({ v: v, base: base }));
    agendar(document.visibilityState === 'hidden' ? 0 : 1500);
  }
  function agendar(ms) { if (!parado) { clearTimeout(timer); timer = setTimeout(enviar, ms); } }
  function enviar() {
    if (enviando || parado || !sujas.size) return;
    var itens = [], tam = 0;
    sujas.forEach(function (base, k) {
      var v = mapa.has(k) ? mapa.get(k) : null;
      if (itens.length && tam + (v || '').length > 1000000) return;
      tam += (v || '').length; itens.push({ chave: k, valor: v, base: base });
    });
    var corpo = JSON.stringify({ usuario: cfg.usuario, origem: origem, itens: itens });
    enviando = true;
    fetch(cfg.url, { method: 'POST', credentials: 'same-origin', keepalive: corpo.length < 20000,
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': cfg.csrf }, body: corpo })
      .then(function (r) {
        if (r.status === 401 || r.status === 403 || r.status === 409) { parado = true; aviso('Sua sessão mudou ou expirou. Entre de novo para salvar na sua conta.'); }
        // Recusa que se repetiria igual (formato ou tamanho): para de tentar e avisa; a fila continua no aparelho.
        if (r.status === 400 || r.status === 413) { parado = true; aviso('Não conseguimos salvar na sua conta. O progresso novo está só neste aparelho. Toque para tentar de novo.'); }
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then(function (resp) {
        itens.forEach(function (i) {
          var k = i.chave, atual = mapa.has(k) ? mapa.get(k) : null;
          if (resp.conflitos.indexOf(k) >= 0) { sujas.delete(k); gravar(pre + 'conflito:' + k, atual); gravar(pre + 'p:' + k, null); parado = true; return aviso('Há progresso mais novo de outro aparelho. Recarregue a página.'); }
          versao.set(k, resp.versoes[k]);
          if (atual === i.valor) { sujas.delete(k); gravar(pre + 'p:' + k, null); }
          else { sujas.set(k, resp.versoes[k]); gravar(pre + 'p:' + k, JSON.stringify({ v: atual, base: resp.versoes[k] })); }
        });
        enviando = false; if (sujas.size) agendar(500);
      })
      .catch(function () { enviando = false; agendar(15000); });
  }
  function aviso(texto) {
    if (!document.body) return document.addEventListener('DOMContentLoaded', function () { aviso(texto); });
    var a = document.createElement('a');
    a.textContent = texto; a.href = location.href;
    a.setAttribute('role', 'alert');
    a.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:2147483647;padding:12px;background:#fff3c4;color:#1b1b1b;font:16px system-ui;border-radius:8px;text-align:center';
    document.body.appendChild(a);
  }

  var api = {
    getItem: function (k) { k = String(k); return mapa.has(k) ? mapa.get(k) : null; },
    setItem: function (k, v) { k = String(k); v = String(v); if (mapa.get(k) !== v) { mapa.set(k, v); marcar(k); } },
    removeItem: function (k) { k = String(k); if (mapa.delete(k)) marcar(k); },
    clear: function () { Array.from(mapa.keys()).forEach(api.removeItem); },
    key: function (i) { var ks = Array.from(mapa.keys()); return i < ks.length ? ks[i] : null; }
  };
  var virtual = new Proxy(api, {
    get: function (t, p) { return p === 'length' ? mapa.size : p in t ? t[p] : mapa.has(p) ? mapa.get(p) : undefined; },
    set: function (t, p, v) { api.setItem(p, v); return true; },
    deleteProperty: function (t, p) { api.removeItem(p); return true; },
    has: function (t, p) { return p in t || mapa.has(p); },
    ownKeys: function () { return Array.from(mapa.keys()); },
    getOwnPropertyDescriptor: function (t, p) { return mapa.has(p) ? { value: mapa.get(p), writable: true, enumerable: true, configurable: true } : undefined; }
  });
  Object.defineProperty(window, 'localStorage', { configurable: true, get: function () { return virtual; } });

  // Progresso anterior ao login: só é vinculado com confirmação, e o original não é apagado.
  if (!Object.keys(cfg.saves).length && !sujas.size && !ler('hz:legado') &&
      (ler('zonas_conhecimento_save_v2') !== null || ler('zc_reinos_v1') !== null) &&
      window.confirm('Há um progresso salvo neste aparelho, sem conta. Vincular à conta ' + cfg.nome + '?')) {
    gravar('hz:legado', String(cfg.usuario));
    chavesReais.forEach(function (k) { if (k.indexOf('hz:') !== 0) virtual.setItem(k, ler(k)); });
  }
  // Sair: envia o que falta, confirma se algo ficou para trás e encerra a sessão.
  function sair() {
    if (!window.confirm('Sair da conta ' + cfg.nome + '?')) return;
    var limite = Date.now() + 8000;
    (function esperar() {
      if (sujas.size && !parado && Date.now() < limite) { enviar(); return setTimeout(esperar, 200); }
      if (sujas.size && !window.confirm('Parte do progresso ainda não foi enviada. Ela fica neste aparelho e sobe quando você entrar de novo. Sair mesmo assim?')) return;
      try { window.sessionStorage.clear(); } catch (e) {}
      var f = document.createElement('form'), t = document.createElement('input');
      f.method = 'post'; f.action = cfg.sair; t.type = 'hidden'; t.name = 'csrfmiddlewaretoken'; t.value = cfg.csrf;
      f.appendChild(t); document.body.appendChild(f); f.submit();
    })();
  }
  document.addEventListener('DOMContentLoaded', function () {
    var b = document.createElement('button');
    b.id = 'hz-sair'; b.type = 'button'; b.textContent = 'Sair';
    b.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top,0px) + 6px);left:50%;transform:translateX(-50%);z-index:2147483646;min-height:32px;padding:4px 14px;background:#0b1020cc;color:#fff;border:1px solid #ffffff66;border-radius:16px;font:14px system-ui;cursor:pointer';
    b.addEventListener('click', function () { b.blur(); sair(); });
    document.body.appendChild(b);
    // Sidebar do menu inicial (HTML pronto do servidor). Se o CSS falhar, não é inserido e o botão Sair continua.
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = cfg.barra.css;
    css.onload = function () {
      var caixa = document.createElement('div'); caixa.innerHTML = cfg.barra.html;
      while (caixa.firstChild) document.body.appendChild(caixa.firstChild);
      document.body.classList.add('hz-com-barra', 'hz-jogo');
      var s = document.createElement('script'); s.src = cfg.barra.js; document.body.appendChild(s);
      document.querySelector('[data-hz-sair]').addEventListener('submit', function (e) { e.preventDefault(); sair(); });
    };
    document.head.appendChild(css);
  });
  if (conflito) aviso('Carregamos o progresso mais novo da sua conta. Toque para recarregar.');
  window.addEventListener('online', function () { agendar(0); });
  window.addEventListener('pagehide', enviar);
  agendar(0);
})();
