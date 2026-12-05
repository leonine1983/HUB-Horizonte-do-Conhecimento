// Carrossel do portal no Chromium. Uso: node portal_carrossel.mjs <url_home> [captura.png]
import chromium from "@sparticuz/chromium";
import { chromium as pw } from "playwright-core";
const [url, captura] = process.argv.slice(2);
const browser = await pw.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const res = []; const ok = (n, c) => { res.push([n, !!c]); console.log(c ? "OK  " : "FALHA", n); };
const visiveis = (p) => p.evaluate(() => [...document.querySelectorAll(".carrossel__slide")].map(s => !s.hidden && getComputedStyle(s).display !== "none"));

// 1) comportamento normal
let ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
let p = await ctx.newPage();
const erros = []; p.on("pageerror", e => erros.push(e.message));
await p.goto(url); await p.waitForLoadState("networkidle");
ok("só o slide 1 visível ao iniciar", JSON.stringify(await visiveis(p)) === "[true,false]");
ok("sem autoplay: continua no slide 1 após 7 s", (await p.waitForTimeout(7000), JSON.stringify(await visiveis(p)) === "[true,false]"));
await p.click('[data-acao="proximo"]');
ok("botão Próximo → slide 2", JSON.stringify(await visiveis(p)) === "[false,true]");
await p.click('[data-acao="proximo"]');
ok("Próximo dá a volta → slide 1", JSON.stringify(await visiveis(p)) === "[true,false]");
await p.click('[data-acao="anterior"]');
ok("Anterior dá a volta → slide 2", JSON.stringify(await visiveis(p)) === "[false,true]");
await p.focus('[data-acao="anterior"]'); await p.keyboard.press("ArrowLeft");
ok("seta ← → slide 1", JSON.stringify(await visiveis(p)) === "[true,false]");
await p.keyboard.press("ArrowRight");
ok("seta → → slide 2", JSON.stringify(await visiveis(p)) === "[false,true]");
ok("aria-live polite com rotação parada", await p.getAttribute(".carrossel__visor", "aria-live") === "polite");
await p.click('[data-acao="pausa"]');
ok("rotação iniciada (aria-pressed=true, aria-live=off)", await p.getAttribute('[data-acao="pausa"]', "aria-pressed") === "true" && await p.getAttribute(".carrossel__visor", "aria-live") === "off");
await p.waitForTimeout(6600);
ok("rotação automática avança sozinha", JSON.stringify(await visiveis(p)) === "[true,false]");
await p.click('[data-acao="pausa"]');
ok("botão pausa para a rotação", await p.getAttribute('[data-acao="pausa"]', "aria-pressed") === "false");
await p.keyboard.press("Tab");
ok("foco visível (outline) em controle", await p.evaluate(() => { const e = document.activeElement; return parseFloat(getComputedStyle(e).outlineWidth) >= 2; }));
ok("sem erros de JS", erros.length === 0);
// skip-link
await p.goto(url); await p.keyboard.press("Tab");
ok("1º Tab foca o link 'Pular para o conteúdo'", await p.evaluate(() => document.activeElement.className === "pular-conteudo"));
ok("skip-link visível ao focar", (await p.locator(".pular-conteudo").boundingBox()).y >= 0);
// sem rolagem horizontal em celular
const m = await ctx.newPage(); await m.setViewportSize({ width: 360, height: 740 }); await m.goto(url);
ok("sem rolagem horizontal a 360 px", await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
if (captura) await p.screenshot({ path: captura, fullPage: true });
await ctx.close();

// 2) movimento reduzido: sem botão de rotação e nunca autoplay
ctx = await browser.newContext({ reducedMotion: "reduce" }); p = await ctx.newPage();
await p.goto(url);
ok("reduced-motion: botão de rotação oculto", await p.locator('[data-acao="pausa"]').isHidden());
await p.waitForTimeout(7000);
ok("reduced-motion: permanece no slide 1", JSON.stringify(await visiveis(p)) === "[true,false]");
await ctx.close();

// 3) sem JavaScript: todos os slides acessíveis
ctx = await browser.newContext({ javaScriptEnabled: false }); p = await ctx.newPage();
await p.goto(url);
ok("sem JS: os 2 slides visíveis", JSON.stringify(await visiveis(p)) === "[true,true]");
await ctx.close(); await browser.close();
const falhas = res.filter(r => !r[1]).length;
console.log(`\n${res.length - falhas}/${res.length} verificações OK`);
process.exitCode = falhas ? 1 : 0;
