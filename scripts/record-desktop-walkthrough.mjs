import { chromium } from "playwright";
import { mkdir, copyFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

const baseUrl = "http://127.0.0.1:4173/mostafa-ghalwash-portfolio/";
const outputDir = "recordings";
await mkdir(outputDir, { recursive: true });

for (let attempt = 0; attempt < 40; attempt++) {
  try {
    const response = await fetch(baseUrl);
    if (response.ok) break;
  } catch {}
  if (attempt === 39) throw new Error("Vite preview did not become ready.");
  await delay(750);
}

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const context = await browser.newContext({
  viewport: { width: 1600, height: 900 },
  screen: { width: 1600, height: 900 },
  deviceScaleFactor: 1,
  reducedMotion: "no-preference",
  recordVideo: { dir: outputDir, size: { width: 1600, height: 900 } }
});
const page = await context.newPage();
page.setDefaultTimeout(15000);
const pageErrors = [];
page.on("pageerror", error => pageErrors.push(error.message));

await page.goto(baseUrl, { waitUntil: "networkidle" });
await page.waitForTimeout(1800);

// 01 — Hero: reveal the color portrait and animated headline.
await page.mouse.move(1160, 430);
await page.waitForTimeout(1700);
await page.mouse.move(850, 520);
await page.waitForTimeout(1000);

// 02 — Editorial index: scroll into the unified project list and move between previews.
await page.locator("#work").scrollIntoViewIfNeeded();
await page.waitForTimeout(1500);
const rows = page.locator("[data-index-row]");
const rowCount = await rows.count();
for (const index of [0, Math.min(3, rowCount - 1), Math.min(7, rowCount - 1)]) {
  if (rowCount > 0) {
    await rows.nth(index).hover();
    await page.waitForTimeout(950);
  }
}

// 03 — Open a project to show the shared cinematic image transition and immersive case study.
if (rowCount > 0) {
  await rows.nth(0).click();
  await page.locator("[data-case-type]").waitFor({ state: "visible" });
  await page.waitForTimeout(1800);
  const modal = page.locator('[class*="modalScroll"]').first();
  if (await modal.count()) {
    await modal.evaluate(el => el.scrollTo({ top: Math.min(720, el.scrollHeight * 0.42), behavior: "smooth" }));
    await page.waitForTimeout(1500);
    await modal.evaluate(el => el.scrollTo({ top: Math.min(1500, el.scrollHeight), behavior: "smooth" }));
    await page.waitForTimeout(1500);
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(1800);
}

// 04 — Key Visual case study: show the campaign sequence and its scroll-driven reveals.
const keyVisualRow = page.locator('[data-index-row][href*="monaco-key"]').first();
if (await keyVisualRow.count()) {
  await keyVisualRow.scrollIntoViewIfNeeded();
  await keyVisualRow.hover();
  await page.waitForTimeout(900);
  await keyVisualRow.click();
  await page.locator('[data-case-type="keyvisual"]').waitFor({ state: "visible" });
  await page.waitForTimeout(1600);
  const modal = page.locator('[class*="modalScroll"]').first();
  if (await modal.count()) {
    for (const top of [450, 1050, 1750, 2450]) {
      await modal.evaluate((el, y) => el.scrollTo({ top: Math.min(y, el.scrollHeight), behavior: "smooth" }), top);
      await page.waitForTimeout(1300);
    }
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(1600);
}

// 05 — Close on the about / services / contact rhythm of the desktop page.
await page.locator("#about").scrollIntoViewIfNeeded();
await page.waitForTimeout(1500);
await page.locator("#contact").scrollIntoViewIfNeeded();
await page.waitForTimeout(2000);

const video = page.video();
await context.close();
const sourcePath = await video.path();
const finalPath = `${outputDir}/Mostafa-Ghalwash-Portfolio-Desktop-Walkthrough.webm`;
await copyFile(sourcePath, finalPath);
await browser.close();

if (pageErrors.length) {
  console.error("Browser page errors:", pageErrors);
  process.exitCode = 1;
} else {
  console.log("Desktop walkthrough recorded:", finalPath);
}
