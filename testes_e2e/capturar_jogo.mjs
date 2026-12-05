// Captura real do jogo (Chromium). Uso: node capturar_jogo.mjs <url> <saida.png> [espera_ms]
import chromium from "@sparticuz/chromium";
import { chromium as pw } from "playwright-core";
const [url, saida, espera = "15000"] = process.argv.slice(2);
const browser = await pw.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage();
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
await page.waitForTimeout(Number(espera));
try {
  await page.screenshot({ path: saida, timeout: 90000 });
  console.log("OK", saida);
} catch (e) {
  console.log("FALHA", e.message.split("\n")[0]);
  process.exitCode = 2;
}
await browser.close();
