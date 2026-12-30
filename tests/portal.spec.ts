import { expect, test } from "@playwright/test";
import { among, doubles, people, type Account, type Signup } from "../src/lib/audience";
import { trend } from "../src/lib/bmi";
import { sayDay, severe, sumMonth, weeks } from "../src/lib/diary";
import { dueReminder } from "../src/lib/members";
import { papers, stateOf, type Review } from "../src/lib/review-state";
import { issueHtml } from "../src/lib/issue";

const signup = (email: string, more: Partial<Signup> = {}): Signup => ({ email, status: "confirmed", since: "2026-12-01", linked_to: null, ...more });
const ACCOUNTS: Account[] = [
  { email: "jo.smith@gmail.com", name: "Jo Smith", reason: "ibd", pro: false },
  { email: "sam@example.com", name: "Sam Lee", reason: "carer", pro: true },
];

test("one person gets one email, whatever number of addresses they have", () => {
  const list = people([signup("jo.smith@gmail.com", { status: "pending" }), signup("jo@work.example", { linked_to: "jo.smith@gmail.com" }), signup("sam@example.com"), signup("nobody@example.com")], ACCOUNTS);
  expect(list).toHaveLength(3);
  expect(list[0]).toMatchObject({ name: "Jo Smith", kinds: ["ibd"], to: "jo@work.example" });
  expect(among(list, ["ibd"]).map((p) => p.key)).toEqual(["jo.smith@gmail.com"]);
  expect(among(list, ["pro"]).map((p) => p.key)).toEqual(["sam@example.com"]);
  expect(among(list, ["carer", "pro"])).toHaveLength(1);
  expect(among(list, ["none"]).map((p) => p.key)).toEqual(["nobody@example.com"]);
  // stopping one address stops the person
  expect(people([signup("jo.smith@gmail.com"), signup("jo@work.example", { linked_to: "jo.smith@gmail.com", status: "unsubscribed" })], ACCOUNTS)[0].to).toBeNull();
});

test("likely doubles are suggested, clear strangers are not", () => {
  const found = (email: string) => doubles([signup(email)], ACCOUNTS).map((d) => d.account.email);
  expect(found("josmith+news@googlemail.com")).toEqual(["jo.smith@gmail.com"]);
  expect(found("jo.smith@outlook.example")).toEqual(["jo.smith@gmail.com"]);
  expect(found("lee.sam@work.example")).toEqual(["sam@example.com"]);
  expect(found("anna@example.com")).toEqual([]);
  expect(found("sam@example.com")).toEqual([]);
});

test("a newsletter shows typed HTML as text and always has the link to stop", () => {
  const html = issueHtml("News", '## Hello\n\n<script>x</script> [here](https://example.com) [bad](javascript:alert(1))', "https://example.com/stop");
  expect(html).toContain("Hello</h2>");
  expect(html).not.toContain("<script>");
  expect(html).toContain('href="https://example.com"');
  expect(html).toContain('href="https://example.com/stop"');
  expect(html).not.toContain('href="javascript:');
});

test("a link alone is a button in the newsletter, and pictures come only from secure addresses", () => {
  const html = issueHtml("News & more", "[Read it](https://example.com/a)\n\n> A thought\n\n![x](http://example.com/bad.png)\n\n![A cake](https://example.com/cake.png)", "#");
  expect(html).toMatch(/bgcolor="#1B3A5C"[^>]*><a href="https:\/\/example.com\/a"/);
  expect(html).toContain("News &#38; more</h1>");
  expect(html).not.toContain("bad.png");
  expect(html).toContain('alt="A cake"');
  expect(html).not.toContain("&#62; A thought");
});

test("a member is reminded once before the end and once after it", () => {
  const on = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  const due = (end: number, told: number | null) => dueReminder({ renews_on: on(end), reminded_on: told === null ? null : on(told) });
  expect(due(31, null)).toBe(false);
  expect(due(30, null)).toBe(true);
  expect(due(10, -5)).toBe(false);
  expect(due(10, -300)).toBe(true);
  expect(due(-1, -15)).toBe(true);
  expect(due(-20, -10)).toBe(false);
  expect(due(-61, null)).toBe(false);
});

test("only people with IBD are promised the key", async ({ page }) => {
  await page.goto("/join");
  const why = page.getByLabel("Why are you joining?");
  await why.selectOption("ibd");
  await expect(page.locator("#join .choice")).toContainText("a radar key, a booklet");
  await why.selectOption("family");
  await expect(page.locator("#join .choice")).toContainText("In yours: a member card, a lanyard and a pin.");
  await expect(page.locator(".kit-who", { hasText: "If you have IBD" }).getByRole("heading", { name: "Booklet" })).toBeVisible();
  await expect(page.locator(".kit-who", { hasText: "If you do not have IBD" }).getByRole("heading", { name: "Booklet" })).toHaveCount(0);
  await page.goto("/donate");
  await expect(page.getByText("A booklet with the essentials", { exact: false }).first()).toBeAttached();
});

test("a review counts for the text it was given for, and an open request is not lost", () => {
  const item = { key: "learn/x", group: "", title: "X", version: "b" };
  const r = (o: Partial<Review>) => ({ page: "learn/x", version: "b", verdict: "approved", handled: false, ...o }) as Review;
  expect(stateOf(item, []).state).toBe("waiting");
  expect(stateOf(item, [r({})]).state).toBe("approved");
  expect(stateOf(item, [r({ version: "a" })]).state).toBe("old");
  expect(stateOf(item, [r({}), r({ verdict: "changes" })]).state).toBe("asked");
  expect(stateOf(item, [r({ verdict: "changes", handled: true })]).state).toBe("again");
  expect(papers("10.1000/xyz123\nhttps://pubmed.ncbi.nlm.nih.gov/1/")).toEqual(["https://doi.org/10.1000/xyz123", "https://pubmed.ncbi.nlm.nih.gov/1/"]);
  expect(papers("javascript:alert(1)")).toBeNull();
  expect(papers("")).toEqual([]);
});

test("the diary sums up a day and a month", () => {
  const visit = { type: 6, blood: true };
  const bad = { visits: Array(6).fill(visit), pain: 0, tired: 0, note: "" };
  const calm = { visits: [{ type: 4 }, { type: 4 }], pain: 0, tired: 0, note: "" };
  expect(sayDay(calm)).toBe("You opened your bowels twice. No blood. Mostly type 4.");
  expect(sayDay(bad)).toContain("6 times. Blood 6 times.");
  expect(sayDay({ ...calm, visits: [] })).toBe("You did not open your bowels.");
  expect([severe(bad), severe(calm)]).toEqual([true, false]);
  expect(sumMonth([bad, calm])).toEqual({ noted: 2, average: 4, most: 6, blood: 1, type: 6 });
  // December 2026 starts on a Tuesday
  expect(weeks(2026, 11)[0].slice(0, 2)).toEqual([null, "2026-12-01"]);
  expect(weeks(2026, 1).flat().filter(Boolean)).toHaveLength(28);
});

test("weight change looks back six months, not further", () => {
  expect(trend({ "2026-12-01": { kg: 70 } })).toBeNull();
  expect(trend({ "2025-01-01": { kg: 90 }, "2026-08-01": { kg: 80 }, "2026-12-01": { kg: 76 } })).toEqual({ lost: 5, first: "2026-08-01", last: "2026-12-01" });
});

test("the stool chart shows seven types, and the patient page every benefit", async ({ page }) => {
  await page.goto("/learn/stool-chart");
  await expect(page.locator(".stool-chart li")).toHaveCount(7);
  await page.goto("/join");
  for (const b of ["Radar key", "Stool diary", "BMI and weight tracker", "Live chat", "Card on your phone"]) await expect(page.locator(".kit li", { hasText: b }).first()).toBeVisible();
});

test("chat, wallet and newsletter links refuse strangers", async ({ page, request }) => {
  expect((await request.get("/api/chat")).status()).toBe(403);
  expect((await request.post("/api/chat", { data: { body: "Hello" } })).status()).toBe(403);
  expect((await request.get("/api/chat/desk")).status()).toBe(403);
  expect((await request.get("/api/wallet/apple")).status()).toBe(404);
  expect((await request.get("/api/wallet/google")).status()).toBe(404);
  expect((await request.post("/api/newsletter/stop?do=stop&who=YUBiLmNv&key=x")).status()).toBe(400);
  await page.goto("/newsletter?do=stop&who=YUBiLmNv&key=x");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This link did not work");
});

test("the chat at the side opens for members, tells them when nobody is there, and leaves others alone", async ({ page, context }) => {
  let peek: object = { member: true, unread: 2, talking: true, waiting: null };
  let told = false;
  const lines: object[] = [];
  await page.route("**/api/chat?*", (r) => r.fulfill({ json: r.request().url().includes("peek") ? peek : { status: "open", online: false, told, lines } }));
  await page.route("**/api/chat", (r) => {
    told = true;
    lines.push({ id: 1, mine: true, name: "", body: r.request().postDataJSON().body, at: new Date().toISOString() });
    return r.fulfill({ json: { said: "ok", told } });
  });
  await page.goto("/learn/surgery");
  await expect(page.locator(".access-btn")).toBeVisible();
  await expect(page.locator(".chat-btn")).toHaveCount(0);
  await context.addCookies([{ name: "ibd-in", value: "1", url: new URL("/", page.url()).href }]);
  await page.reload();
  await expect(page.locator(".chat-btn")).toContainText("2 new");
  await page.locator(".chat-btn").click();
  const pop = page.getByRole("region", { name: "Live chat" });
  await expect(pop).toContainText("Nobody is here right now");
  await pop.getByRole("textbox").fill("Hello");
  await page.keyboard.press("Enter");
  await expect(pop.locator(".chat-lines")).toContainText("Hello");
  await expect(pop).toContainText("We have emailed our team");
  await page.keyboard.press("Escape");
  await expect(pop).toHaveCount(0);
  await expect(page.locator(".chat-btn")).toBeFocused();
  peek = { member: false, unread: 0, talking: false, waiting: 3 };
  await page.goto("/");
  await expect(page.locator(".chat-btn")).toHaveAttribute("href", "/staff?show=chat");
  await expect(page.locator(".chat-btn")).toContainText("3 waiting");
});
