// Paridade original x modular: mesmo conjunto de globais, mesmos erros, mesmos
// scripts/canvas e áudio decodificável. Uso:
//   HUB_SESSIONID=<cookie> node paridade_jogo.mjs <url_original> <url_modular> <manifesto.json>
// O jogo exige login: gere o cookie com sessao_teste.py (ver README).
import chromium from "@sparticuz/chromium";
import { chromium as pw } from "playwright-core";
import fs from "node:fs";

const [urlA, urlB, manifestoPath] = process.argv.slice(2);
const manifesto = JSON.parse(fs.readFileSync(manifestoPath, "utf8"));
const browser = await pw.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });

async function contexto(url) {
  const ctx = await browser.newContext();
  const valor = process.env.HUB_SESSIONID;
  if (valor) await ctx.addCookies([{ name: "sessionid", value: valor, url: new URL("/", url).href }]);
  return ctx;
}

async function medir(url, rotulo) {
  const page = await (await contexto(url)).newPage();
  const erros = [];
  const norm = (t) => t.replace(/https?:\/\/[^ )]+/g, "<url>").slice(0, 160);
  page.on("pageerror", (e) => erros.push("pageerror: " + norm(e.message)));
  page.on("console", (m) => { if (["error", "warning"].includes(m.type())) erros.push(m.type() + ": " + norm(m.text())); });
  const t0 = Date.now();
  const resp = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 180000 });
  const dcl = Date.now() - t0;
  await page.waitForTimeout(12000);
  const r = await page.evaluate(() => {
    const padrao = new Set(Object.getOwnPropertyNames(Object.getPrototypeOf(window)).concat(Object.getOwnPropertyNames(window).filter(k => k in window && (typeof window[k] === "function" && /\[native code\]/.test(Function.prototype.toString.call(window[k]))))));
    return {
      globais: Object.getOwnPropertyNames(window).filter((k) => !padrao.has(k) && !/^on/.test(k)).sort(),
      scripts: document.scripts.length,
      modulos: [...document.scripts].filter((s) => s.type === "module").length,
      estilos: document.querySelectorAll("style").length,
      links_css: document.querySelectorAll('link[rel="stylesheet"]').length,
      canvas: document.querySelectorAll("canvas").length,
      three: window.THREE?.REVISION ?? null,
      qr: typeof window.jsQR + "/" + typeof window.QRCode,
      titulo: document.title,
      elementos: document.getElementsByTagName("*").length,
      ids: document.querySelectorAll("[id]").length,
      regrasCSS: [...document.styleSheets].reduce((n, s) => { try { return n + s.cssRules.length; } catch { return n; } }, 0),
    };
  });
  const img = `/tmp/paridade-${rotulo}.png`;
  await page.screenshot({ path: img, timeout: 20000 }).catch(() => { r.captura = 'indisponivel'; });
  if (new URL(page.url()).pathname.startsWith("/accounts/")) throw new Error("Caiu na tela de login: defina HUB_SESSIONID.");
  r.dcl_ms = dcl; r.status = resp.status(); r.erros = erros.sort();
  await page.context().close();
  return r;
}

const A = await medir(urlA, "original");
const B = await medir(urlB, "modular");

// áudio: cada arquivo extraído precisa baixar e decodificar no navegador
const page = await (await contexto(urlB)).newPage();
await page.goto(new URL("/", urlB).href, { waitUntil: "load" });
const audio = [];
for (const a of manifesto.audio) {
  const origem = new URL(manifesto.static_url + a.arquivo, urlB).href;
  audio.push(await page.evaluate(async (u) => {
    try {
      const r = await fetch(u); const buf = await r.arrayBuffer(); const n = buf.byteLength;
      const ctx = new OfflineAudioContext(1, 44100, 44100);
      const d = await ctx.decodeAudioData(buf);
      return { u: u.split("/").pop(), status: r.status, bytes: n, duracao_s: +d.duration.toFixed(2) };
    } catch (e) { return { u, erro: String(e) }; }
  }, origem));
}
// vendor: jsQR e qrcode (carregados sob demanda pelo jogo) precisam executar como script clássico
const vendor = [];
for (const v of manifesto.vendor.filter((x) => /jsQR|qrcode/.test(x.arquivo))) {
  const u = new URL(manifesto.static_url + v.arquivo, urlB).href;
  await page.addScriptTag({ url: u });
  vendor.push({ arquivo: v.arquivo, global: await page.evaluate(() => (typeof window.jsQR) + "/" + (typeof window.QRCode)) });
}
await browser.close();

// Globais que existem só no modular POR DESIGN (registro de módulos da Etapa 5). Qualquer outro extra continua reprovando.
const ESPERADOS_SO_MODULAR = ["HUB_MODULOS"];
const dif = (x, y) => ({ soNoOriginal: x.filter((k) => !y.includes(k)), soNoModular: y.filter((k) => !x.includes(k) && !ESPERADOS_SO_MODULAR.includes(k)), esperadosSoNoModular: y.filter((k) => !x.includes(k) && ESPERADOS_SO_MODULAR.includes(k)) });
const out = {
  original: { ...A, globais: A.globais.length, erros: A.erros },
  modular: { ...B, globais: B.globais.length, erros: B.erros },
  difGlobais: dif(A.globais, B.globais),
  difErros: dif(A.erros, B.erros),
  audio, vendor,
};
console.log(JSON.stringify(out, null, 1));
// HUB-010: a mesclagem das casas precisa carregar nas duas versões (o aviso indica que o mapa de importação falhou).
const vilaSemMesclagem = [...A.erros, ...B.erros].filter((e) => e.includes("[Otimização Vila]"));
if (vilaSemMesclagem.length) console.log("HUB-010 FALHOU:", vilaSemMesclagem);
const ok = !vilaSemMesclagem.length && !out.difGlobais.soNoOriginal.length && !out.difGlobais.soNoModular.length &&
  !out.difErros.soNoModular.length && B.status === 200 && B.scripts === A.scripts && B.canvas === A.canvas &&
  B.three === A.three && audio.every((a) => a.status === 200 && a.duracao_s > 0);
console.log(ok ? "PARIDADE: OK" : "PARIDADE: FALHOU");
process.exit(ok ? 0 : 1);
