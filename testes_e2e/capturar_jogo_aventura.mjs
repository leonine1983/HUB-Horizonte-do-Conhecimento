// Captura após clicar em "Iniciar aventura". Uso: node capturar_jogo_aventura.mjs <url> <saida.png>
import chromium from "@sparticuz/chromium";
import { chromium as pw } from "playwright-core";
const [url, saida] = process.argv.slice(2);
const browser = await pw.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage();
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
await page.waitForTimeout(12000);
try {
  await page.getByText("Iniciar aventura").first().click({ timeout: 10000 });
  await page.waitForTimeout(6000);
  await page.getByText("Pular introdução").first().click({ timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(12000);
  await page.screenshot({ path: saida, timeout: 90000 });
  console.log("OK", saida);
} catch (e) {
  console.log("FALHA", e.message.split("\n")[0]);
  process.exitCode = 2;
}
await browser.close();
