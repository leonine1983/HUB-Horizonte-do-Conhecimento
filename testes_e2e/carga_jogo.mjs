// Teste de carga headless do jogo servido pelo Django: tempo até poder jogar, bytes baixados e erros.
// Uso: HUB_SESSIONID=<cookie> node carga_jogo.mjs http://127.0.0.1:8000/jogo/
// Os tempos valem só para a máquina que rodou (sem placa de vídeo no CI); os bytes valem para qualquer aparelho.
import chromium from "@sparticuz/chromium";
import { chromium as pw } from "playwright-core";

const url = process.argv[2] || "http://127.0.0.1:8000/jogo/";
const browser = await pw.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const ctx = await browser.newContext();
if (process.env.HUB_SESSIONID)
  await ctx.addCookies([{ name: "sessionid", value: process.env.HUB_SESSIONID, url: new URL("/", url).href }]);
const page = await ctx.newPage();

const erros = [];
const arquivos = [];
page.on("pageerror", (e) => erros.push("pageerror: " + e.message));
page.on("requestfailed", (r) => erros.push("falhou: " + r.url().slice(0, 120) + " " + (r.failure()?.errorText || "")));
page.on("response", (r) => {
  // As vozes gravadas são opcionais: o jogo pergunta por elas e segue sem.
  if (r.status() >= 400 && !r.url().includes("/audio/voices/")) erros.push(`HTTP ${r.status()} ${r.url().slice(0, 120)}`);
});
page.on("requestfinished", async (r) => {
  if (!r.url().startsWith("http")) return;
  const t = await r.sizes().catch(() => null);
  if (t) arquivos.push({ url: new URL(r.url()).pathname, bytes: t.responseBodySize });
});

const t0 = Date.now();
const resp = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 180000 });
const dcl = Date.now() - t0;
if (new URL(page.url()).pathname.startsWith("/accounts/")) throw new Error("Caiu na tela de login: defina HUB_SESSIONID.");
const pronto = await page.waitForSelector("#ra-jogar:not([disabled])", { timeout: 180000 }).then(() => Date.now() - t0, () => null);
await page.waitForTimeout(3000);

const mb = (n) => +(n / 1048576).toFixed(2);
const maiores = [...arquivos].sort((a, b) => b.bytes - a.bytes).slice(0, 6);
const primeira = { pedidos: arquivos.length, baixados: arquivos.reduce((s, a) => s + a.bytes, 0), maiores: [...maiores] };
// Segunda visita no mesmo navegador: mostra o quanto o cache poupa.
arquivos.length = 0;
const t1 = Date.now();
await page.reload({ waitUntil: "domcontentloaded", timeout: 180000 });
const pronto2 = await page.waitForSelector("#ra-jogar:not([disabled])", { timeout: 180000 }).then(() => Date.now() - t1, () => null);
await page.waitForTimeout(3000);

console.log(JSON.stringify({
  url: new URL(url).pathname,
  status: resp.status(),
  compressao_html: resp.headers()["content-encoding"] || "nenhuma",
  dcl_ms: dcl,
  pronto_para_jogar_ms: pronto,
  pedidos: primeira.pedidos,
  baixados_mb: mb(primeira.baixados),
  segunda_visita: { pronto_para_jogar_ms: pronto2, baixados_mb: mb(arquivos.reduce((s, a) => s + a.bytes, 0)) },
  maiores: primeira.maiores.map((a) => `${mb(a.bytes)} MB ${a.url}`),
  erros,
}, null, 2));
await browser.close();
process.exit(resp.status() === 200 && pronto !== null && erros.length === 0 ? 0 : 1);
