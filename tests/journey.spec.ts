import { expect, test, type Page } from "@playwright/test";
import data from "../content/journey.json";

test.use({ viewport: { width: 1280, height: 800 } });
const live = (page: Page) => expect(page.locator(".journey")).toHaveAttribute("data-live", "", { timeout: 25_000 });
const current = (page: Page) => page.locator(".j-rail [aria-current]");

test("every stop can be reached from the route with the keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("link", { name: "Start the journey" }).click();
  for (const s of data.stops) {
    await page.locator(`.j-rail a[data-to="${s.id}"]`).focus();
    await page.keyboard.press("Enter");
    await expect(current(page)).toHaveAttribute("data-to", s.id);
    await expect(page.locator(`#t-${s.id}`)).toBeFocused();
    await expect(page.locator(`#t-${s.id}`)).toBeInViewport();
  }
});

test("the 3D model starts, and nothing fails on the way to the end", async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("/");
  await live(page);
  const end = await page.evaluate(() => document.querySelector(".journey")!.getBoundingClientRect().bottom + scrollY - innerHeight);
  for (let i = 0; i <= 24; i++) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), (end * i) / 24);
    await page.waitForTimeout(120);
  }
  await expect(page.locator(".journey")).toHaveAttribute("data-at", "home");
  expect(errors).toEqual([]);
});

test("saved questions survive a reload, reach the planner, and can be cleared and restored", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const q = data.stops[0].question;

  await page.locator('.j-rail a[data-to="duodenum"]').evaluate((a: HTMLElement) => a.click());
  await page.locator(`[data-ask="${q}"]`).click();
  await expect(page.locator(".j-bar [data-nb-count]")).toHaveText("1");
  await page.goto("/support/appointment-planner");
  await expect(page.locator("[data-nb-undo]")).toBeHidden();
  await expect(page.locator("[data-nb-list] li")).toHaveText([new RegExp(q.slice(0, 20).replace(/[?.]/g, "."))]);
  await page.getByRole("textbox", { name: "Write your own question" }).fill("My own <b>question</b>");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.locator("[data-nb-list] li span").last()).toHaveText("My own <b>question</b>");
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(page.locator("[data-nb-list] li")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("ibdQuestions"))).toBeNull();
  await page.getByRole("button", { name: "Undo clear" }).click();
  await expect(page.locator("[data-nb-list] li")).toHaveCount(2);
});

test("the comparison changes with the choice", async ({ page }) => {
  await page.goto("/");
  await page.locator("#stop-compare").scrollIntoViewIfNeeded();
  await page.locator('input[name="j-mode"][value="uc"]').check();
  await expect(page.locator(".j-text-uc")).toBeVisible();
  await expect(page.locator(".j-text-crohns")).toBeHidden();
  await expect(page.locator("[data-j-extent]")).toBeVisible();
  await expect(page.locator(".j-walls .wall-uc")).toBeVisible();
  await page.locator('input[name="j-mode"][value="mc"]').check();
  await expect(page.locator(".j-walls .wall-mc")).toBeVisible();
  await page.locator('input[name="j-mode"][value="crohns"]').check();
  for (const type of ["inflamed", "narrowed", "fistula"]) {
    await page.locator(`input[name="j-type"][value="${type}"]`).check();
    await expect(page.locator(".j-walls .wall:visible")).toHaveCount(1);
    await expect(page.locator(`.j-walls .wall-${type}`)).toBeVisible();
  }
});

test("the disclaimer opens on the journey and lists its sources without links", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("link", { name: "Start the journey" }).click();
  await page.getByRole("button", { name: "Disclaimer and sources" }).click();
  await expect(page.locator("#j-about")).toBeVisible();
  await expect(page.locator("#j-about")).toContainText("Physiology, Small Bowel (StatPearls)");
  await expect(page.locator("#j-about a")).toHaveCount(0);
  await page.locator("#j-about").getByRole("button", { name: "Close" }).click();
  await expect(page.locator("#j-about")).toBeHidden();
});

test("without WebGL the still pictures take over", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...a: unknown[]) {
      return type.startsWith("webgl") ? null : (get as (...x: unknown[]) => unknown).call(this, type, ...a);
    } as typeof get;
  });
  await page.goto("/");
  await page.locator('.j-rail a[data-to="caecum"]').evaluate((a: HTMLElement) => a.click());
  await expect(page.locator("[data-j-still]")).toHaveAttribute("src", /caecum\.webp/, { timeout: 15_000 });
  expect(await page.locator("[data-j-still]").evaluate((i: HTMLImageElement) => i.decode().then(() => i.naturalWidth))).toBeGreaterThan(0);
});

test("the journey can be paused and skipped", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#stop-colon");
  await page.getByRole("link", { name: "Start the journey" }).click();
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(page.getByRole("button", { name: "Play motion" })).toBeVisible();
  await page.getByRole("link", { name: "Skip the journey" }).click();
  await expect(page.locator("#paths-t")).toBeFocused();
  await expect(page.locator("#paths-t")).toBeInViewport();
});

test("cards fit between the bar and the edge, even opened on a small phone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  await page.evaluate(() => document.querySelectorAll<HTMLDetailsElement>(".j-card details").forEach((d) => (d.open = true)));
  for (const s of data.stops) {
    await page.locator(`.j-rail a[data-to="${s.id}"]`).evaluate((a: HTMLElement) => a.click());
    await expect(current(page)).toHaveAttribute("data-to", s.id);
    const [bar, card] = await Promise.all([page.locator(".j-bar").boundingBox(), page.locator(`#stop-${s.id} .j-card`).boundingBox()]);
    expect(card!.y, s.id).toBeGreaterThanOrEqual(bar!.y + bar!.height - 1);
    expect(card!.y + card!.height, s.id).toBeLessThanOrEqual(569);
  }
});
