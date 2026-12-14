import { chromium } from "@playwright/test";
import { resolve } from "node:path";

// Capture the static build in a new context. Only synthetic sample data appears.
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    reducedMotion: "reduce",
  });
  await page.goto(process.env.WEB11_BASE_URL || "http://127.0.0.1:4173", { waitUntil: "networkidle" });
  await page.evaluate(() => globalThis.document.fonts.ready);
  const capture = async (selector, file) => {
    await page.mouse.move(1, 1);
    await page
      .locator(selector)
      .screenshot({ path: resolve("docs/screenshots", file), animations: "disabled" });
  };
  await capture("#top", "web-demo-landing.png");
  await capture("#demo", "web-v2-demo.png");
  await page.locator(".navtab[data-a=guide]").click();
  await page.frameLocator("#guideframe").locator(".paper h1").waitFor();
  await capture("#app", "web-v2-guide.png");
  await page
    .frameLocator("#guideframe")
    .locator("#tree button")
    .filter({ hasText: "あとで読む" })
    .click();
  await page.frameLocator("#guideframe").locator("#feed .card").first().waitFor();
  await capture("#app", "web-v2-clips.png");

  await page.setViewportSize({ width: 1200, height: 630 });
  await page.goto(page.url().split("#")[0], { waitUntil: "networkidle" });
  // Fit the complete skyline to the social card without the next section.
  await page.locator("#top").evaluate((el) => {
    el.style.height = "630px";
    globalThis.dispatchEvent(new Event("resize"));
  });
  await page.locator("#demo").evaluate((el) => {
    el.hidden = true;
  });
  await page.waitForFunction(() => globalThis.document.querySelector("#panorama canvas.show")?.height === 1260);
  await page.evaluate(() => globalThis.scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({ path: resolve("public", "og-image.png") });
} finally {
  await browser.close();
}
