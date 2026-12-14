import { readFileSync } from "node:fs";
import { test, expect, type Page } from "@playwright/test";

const action = (page: Page, name: string) => page.locator('[data-a="' + name + '"]').first();
const openDemo = async (page: Page) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator("#demo").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
};

test("landing, three scenes, shared demo background and Windows links", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("今やる一手");
  await expect(page.locator(".scene button")).toHaveCount(2);
  await expect(page.locator(".scene select")).toHaveCount(0);
  const card = () => page.locator<HTMLCanvasElement>("#launch canvas").evaluate((el) => el.toDataURL());
  const mountain = await card();
  await expect(page.locator("#label")).toHaveText("山・夕暮れ");
  for (const name of ["海・朝焼け", "街・宵の口", "山・夕暮れ"]) {
    await action(page, "next").click();
    await expect(page.locator("#label")).toHaveText(name);
    expect((await card()) === mountain).toBe(name.startsWith("山"));
  }
  await action(page, "prev").click();
  await expect(page.locator("#label")).toHaveText("街・宵の口");
  const links = page.getByRole("link", { name: "Windows版を入手" });
  await expect(links).toHaveCount(2);
  for (const a of await links.all())
    await expect(a).toHaveAttribute(
      "href",
      "https://github.com/Takuyakou/life-launcher/releases/latest",
    );
  const faq = page.locator("details").filter({ hasText: "デモの変更" });
  await faq.locator("summary").click();
  await expect(faq.locator("p")).toBeVisible();
  await faq.locator("summary").click();
  await expect(faq.locator("p")).toBeHidden();
});

for (const width of [390, 1440]) {
  test("stable timer and filter geometry at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 920 });
    await openDemo(page);
    const geometry = () =>
      page.evaluate(() =>
        ["#launch", ".timerControls", ".tabs", "#notes"].map((s) => {
          const el = document.querySelector(s)!;
          const rect = el.getBoundingClientRect();
          return [rect.x, rect.y, rect.width, rect.height];
        }),
      );
    const before = await geometry();
    const hide = page.getByRole("switch", { name: "今日の3件を隠す" });
    await hide.click();
    await expect(page.locator("#p0 .item")).toHaveCount(6);
    expect(await geometry()).toEqual(before);
    await hide.evaluate((btn: HTMLButtonElement) => {
      btn.click();
      btn.click();
      btn.click();
    });
    await expect(page.locator("[data-exit]")).toHaveCount(0);
    await expect(page.locator("#p0 .item")).toHaveCount(3);
    expect(await geometry()).toEqual(before);
    const speed = page.getByRole("switch", { name: "タイマー30倍速" });
    await expect(speed).toBeChecked();
    await speed.click();
    await expect(speed).not.toBeChecked();
    await expect(speed).toContainText("OFF");
    await action(page, "short").press("Enter");
    await expect(action(page, "pause")).toBeFocused();
    // Click only after the entrance transition. Playwright scrolls to realign
    // moving targets on a click retry, which changes viewport coordinates.
    await expect(page.locator(".timerControls .running")).toHaveCSS("transform", "none");
    expect(await geometry()).toEqual(before);
    await action(page, "pause").click();
    await expect(action(page, "pause")).toHaveText("再開");
    expect(await geometry()).toEqual(before);
    await action(page, "pause").click();
    await action(page, "stop").click();
    await action(page, "end").click();
    await expect(page.locator("#today small")).toContainText("2 / 3");
    await action(page, "records").click();
    await expect(page.locator("#records .log")).toHaveCount(2);
    await page.reload();
    await expect(page.locator("#today small")).toContainText("1 / 3");
    await expect(speed).toBeChecked();
  });
}

test("timer expires once, extends, and ends with one record while the active row is protected", async ({
  page,
}) => {
  await page.clock.install();
  await openDemo(page);
  await action(page, "short").click();
  await action(page, "put:4").click();
  await expect(page.locator("dialog .choice")).toHaveCount(1);
  await expect(action(page, "swap:4:1")).toBeVisible();
  await page.clock.fastForward(11000);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "おつかれさまでした。" })).toBeVisible();
  await action(page, "continue").click();
  await page.clock.fastForward(11000);
  await action(page, "end").click();
  await action(page, "records").click();
  await expect(page.locator("#records .log")).toHaveCount(2);
  await expect(page.locator("#records .log").first()).toContainText("10:00");
});

test("each tab reorders independently, including a drag across the scroll edge", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDemo(page);
  await action(page, "hide").click();
  const box = await page.locator("#p0").boundingBox();
  if (!box) throw Error("missing list");
  await page.mouse.move(box.x + 16, box.y + 24);
  await page.mouse.down();
  await page.mouse.move(box.x + 16, box.y + box.height - 5, { steps: 8 });
  await expect
    .poll(() => page.locator("#p0").evaluate((p) => p.scrollTop + p.clientHeight >= p.scrollHeight - 1))
    .toBe(true);
  await page.mouse.up();
  await expect(page.locator("#p0 .item").last()).toHaveAttribute("data-id", "0");
  await action(page, "tab:1").click();
  await page.locator("#p1 .item").first().press("Shift+ArrowDown");
  await expect(page.locator("#p1 .item").first()).toContainText("旅行");
  await action(page, "tab:0").click();
  await expect(page.locator("#p0 .item").last()).toHaveAttribute("data-id", "0");
  await expect(page.locator("#today .task").first()).toContainText("メール");
});

test("built site and guide respect shipped CSP, use no backend and leave previous data untouched", async ({
  page,
  baseURL,
}) => {
  test.skip(!process.env.WEB11_PREVIEW, "requires the production build");
  const csp = readFileSync("public/_headers", "utf8").match(/Content-Security-Policy: (.*)/)![1];
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  page.on("websocket", (s) => errors.push(s.url()));
  page.on("request", (r) => {
    if (
      ["xhr", "fetch"].includes(r.resourceType()) ||
      new URL(r.url()).origin !== new URL(baseURL!).origin
    )
      errors.push(r.url());
  });
  await page.route("**/*", async (route) => {
    if (route.request().resourceType() !== "document") return route.continue();
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), "content-security-policy": csp, "x-frame-options": "DENY" },
    });
  });
  await page.addInitScript(() => localStorage.setItem("life-launcher-web-demo:v3", "old data"));
  await openDemo(page);
  await action(page, "add").click();
  await page.locator("#entry").fill("<em>メモ</em>");
  await action(page, "save").click();
  await expect(page.locator("#p0")).toContainText("<em>メモ</em>");
  await action(page, "guide").click();
  const frame = page.frameLocator("#guideframe");
  await expect(frame.locator(".paper h1")).toHaveText("メールを1通だけ返す");
  await frame.locator("[data-a=edit]").click();
  await frame.locator(".editPane textarea").fill("# 買い物\n\n<img src='/missing.png'>\n\n- [ ] たまご");
  await frame.locator("[data-a=save]").click();
  await expect(frame.locator(".paper h1")).toHaveText("買い物");
  await expect(frame.locator(".paper img")).toHaveCount(0);
  await frame.locator("#tree button").filter({ hasText: "あとで読む" }).click();
  await expect(frame.locator("#feed .card")).toHaveCount(6);
  await frame.locator("[data-a=import]").click();
  await frame.locator("[data-a=sample]").click();
  await frame.locator("[data-a=confirm]").click();
  await expect(frame.locator("#feed .card")).toHaveCount(8);
  await action(page, "reset").click();
  await expect(page.locator("#p0 .item")).toHaveCount(3);
  await expect(page.locator("#guideframe")).toHaveCount(0);
  expect(await page.evaluate(() => Object.entries(localStorage))).toEqual([
    ["life-launcher-web-demo:v3", "old data"],
  ]);
  expect(errors).toEqual([]);
});
