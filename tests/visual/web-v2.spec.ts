import { test, expect } from "@playwright/test";

for (const width of [320, 390, 768, 1024, 1366, 1920]) {
  test("Web v2 at " + width + "px", async ({ page }, info) => {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 960 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("#panorama canvas.show").first()).toBeVisible();
    const checkWidth = async () =>
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await checkWidth();
    await page.screenshot({ path: info.outputPath("landing.png"), fullPage: true });
    await page.locator("#demo").scrollIntoViewIfNeeded();
    for (const name of ["home", "records", "guide"]) {
      await page.locator('.navtab[data-a="' + name + '"]').click();
      await expect(page.locator("#" + name)).toBeVisible();
      await checkWidth();
      if (name === "guide") {
        const guide = page.frameLocator("#guideframe");
        await expect(guide.locator(".paper h1")).toBeVisible();
        if (await guide.locator('[aria-label="一覧を開く"]').isVisible())
          await guide.locator('[aria-label="一覧を開く"]').click();
        await guide.locator("#tree button").filter({ hasText: "あとで読む" }).click();
        await expect(guide.locator("#feed .card").first()).toBeVisible();
        expect(await guide.locator("html").evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
          true,
        );
      }
      await page.locator("#app").screenshot({ path: info.outputPath(name + ".png") });
    }
  });
}
