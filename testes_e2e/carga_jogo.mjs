// Teste de carga headless do jogo servido pelo Django.
// Uso: node carga_jogo.mjs http://127.0.0.1:8000/jogo/
import chromium from "@sparticuz/chromium";
import { chromium as pw } from "playwright-core";

const url = process.argv[2] || "http://127.0.0.1:8000/jogo/";
const browser = await pw.launch({
  executablePath: await chromium.executablePath(),
  args: chromium.args,
  headless: true,
});
const page = await (await browser.newContext()).newPage();
const erros = [];
page.on("pageerror", (e) => erros.push("pageerror: " + e.message));
page.on("console", (m) => { if (m.type() === "error") erros.push("console: " + m.text().slice(0, 200)); });
const falhas = [];
page.on("requestfailed", (r) => falhas.push(r.url().slice(0, 120) + " " + (r.failure()?.errorText || "")));

const t0 = Date.now();
const resp = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
const dcl = Date.now() - t0;
await page.waitForLoadState("load", { timeout: 120000 }).catch(() => {});
const load = Date.now() - t0;
await page.waitForTimeout(8000);

const info = await page.evaluate(() => ({
  scripts: document.scripts.length,
  scriptsModule: [...document.scripts].filter((s) => s.type === "module").length,
  three: typeof window.THREE,
  threeRev: window.THREE?.REVISION ?? null,
  canvas: document.querySelectorAll("canvas").length,
  titulo: document.title,
}));
console.log(JSON.stringify({ status: resp.status(), dcl_ms: dcl, load_ms: load, ...info, erros, falhas }, null, 2));
await browser.close();
process.exit(resp.status() === 200 && erros.length === 0 ? 0 : 1);
