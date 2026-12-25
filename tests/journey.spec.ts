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
  await page.locator(".journey").scrollIntoViewIfNeeded();
  await live(page);
  const start = await page.evaluate(() => document.querySelector(".journey")!.getBoundingClientRect().top + scrollY);
  const end = await page.evaluate(() => document.querySelector(".journey")!.getBoundingClientRect().bottom + scrollY - innerHeight);
  for (let i = 0; i <= 24; i++) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), start + ((end - start) * i) / 24);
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
  await expect(page.locator("[data-nb-list] li strong")).toHaveText([q]);
  await page.locator("[data-nb-list] summary").click();
  await expect(page.locator("[data-nb-list] details")).toContainText(data.stops[0].answer.text);
  await page.getByRole("textbox", { name: "Write your own question" }).fill("My own <b>question</b>");
  await page.getByLabel("Who for").selectOption("nurse");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.locator("[data-nb-list] li strong").last()).toHaveText("My own <b>question</b>");
  await expect(page.locator("[data-nb-list] li small")).toHaveText("For: IBD nurse");
  await page.locator("[data-nb-list] textarea").last().fill("Call the helpline");
  await page.locator("[data-nb-list] textarea").last().blur();
  await page.reload();
  await expect(page.locator("[data-nb-list] textarea").last()).toHaveValue("Call the helpline");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("[data-nb-list] .nb-lines").last()).toBeVisible();
  await expect(page.locator("[data-nb-list] .nb-lines").last()).toHaveText("Call the helpline");
  await expect(page.locator(".nb form")).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(page.locator("[data-nb-list] li")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("ibdQuestions"))).toBeNull();
  await page.getByRole("button", { name: "Undo clear" }).click();
  await expect(page.locator("[data-nb-list] li")).toHaveCount(2);
});

test("every question on the journey has an answer, and an old list still opens", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ibdQuestions", JSON.stringify(["An old question"])));
  await page.goto("/");
  await page.locator('.j-rail a[data-to="rectum"]').evaluate((a: HTMLElement) => a.click());
  await page.locator("#stop-rectum .j-ask summary").click();
  await expect(page.locator("#stop-rectum .j-ask")).toContainText(data.stops[9].answer.text);
  await page.getByRole("button", { name: /^My questions/ }).first().click();
  await expect(page.locator("dialog [data-nb-list] strong")).toHaveText(["An old question"]);
  // on paper it is one page, not the whole journey
  await page.evaluate(() => document.documentElement.classList.add("print-notebook"));
  const pdf = (await page.pdf({ format: "A4" })).toString("latin1");
  expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
});

test("the comparison changes with the choice", async ({ page }) => {
  await page.goto("/");
  await page.locator("#stop-compare").scrollIntoViewIfNeeded();
  await expect(page.locator('input[name="j-mode"][value="healthy"]')).toBeChecked();
  await expect(page.locator("#stop-compare .j-text-healthy")).toBeVisible();
  await page.locator('input[name="j-mode"][value="uc"]').check();
  await expect(page.locator("#stop-compare .j-text-uc")).toBeVisible();
  await expect(page.locator("#stop-compare .j-text-crohns")).toBeHidden();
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

test("the switch at the top changes the model and the notes at every stop", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("link", { name: "Start the journey" }).click();
  await expect(page.locator("#stop-duodenum .j-here:visible")).toHaveCount(0);
  for (const m of ["crohns", "uc", "mc"] as const) {
    await page.locator(`.j-switch input[value="${m}"]`).check();
    for (const s of [data.stops[0], data.stops[9]]) {
      await page.locator(`.j-rail a[data-to="${s.id}"]`).click();
      await expect(current(page)).toHaveAttribute("data-to", s.id);
      await expect(page.locator(`#stop-${s.id} .j-here:visible`)).toHaveText(s.here[m].text);
    }
  }
});

test("the disclaimer opens on the journey, without references", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("link", { name: "Start the journey" }).click();
  await page.getByRole("button", { name: "Disclaimer" }).click();
  await expect(page.locator("#j-about")).toBeVisible();
  await expect(page.locator("#j-about")).not.toContainText(/StatPearls|Sources/);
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
  await expect(page.locator("#days-t")).toBeFocused();
  await expect(page.locator("#days-t")).toBeInViewport();
});

test("a stop is whole on the screen when its address is opened without the script", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 568 }, reducedMotion: "reduce" });
  await page.goto("/#stop-duodenum");
  const card = page.locator("#stop-duodenum .j-card");
  await expect.poll(async () => { const b = (await card.boundingBox())!; return b.y > 0 && b.y + b.height <= 569; }).toBe(true);
  await page.close();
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
