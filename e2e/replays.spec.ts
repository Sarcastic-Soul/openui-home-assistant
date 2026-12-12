/**
 * End to end in a real Home Assistant (Docker, demo integration): the card streams saved
 * programs through the integration's websocket, draws native cards, and tapping them controls
 * the devices. No model call.
 */
import { expect, test, type Page } from "@playwright/test";
import { call, resetHome, state, waitFor } from "./home";
import { card, open, signIn } from "./ha-page";

const SHOTS = "screenshots";

test.beforeEach(async ({ context }) => {
  await signIn(context);
  await resetHome();
});

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && /openui/i.test(m.text())) errors.push(m.text());
  });
  return errors;
}

const pill = (page: Page) => card(page).locator(".pill");
const tile = (page: Page, name: string) => card(page).locator("hui-tile-card").filter({ hasText: name });

async function done(page: Page) {
  await expect(pill(page)).toHaveText("Replay", { timeout: 30_000 });
}

test("movie night streams in, then taps and buttons control the home", async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, "/openui-demo/replay");
  // While streaming: the panel is already partly drawn
  await expect(pill(page)).toHaveText("Streaming");
  await expect(card(page).locator(".panel-head h2")).toHaveText("Movie night");
  await page.waitForTimeout(1600);
  await page.screenshot({ path: `${SHOTS}/movie-night-streaming.png` });
  await done(page);
  await expect(card(page).locator("hui-tile-card")).toHaveCount(5);
  await expect(card(page).locator("hui-media-control-card")).toHaveCount(1);
  await expect(card(page).locator("p.text-content")).toHaveText("2 of 2 living room lights are on");
  await page.screenshot({ path: `${SHOTS}/movie-night.png` });

  // Tap the Ceiling tile's icon (HA's own toggle) -> service call -> state -> UI, and the Query follows
  await tile(page, "Ceiling").locator("ha-tile-icon").click();
  await waitFor(() => state("light.ceiling_lights"), (s) => s.state === "off");
  await expect(tile(page, "Ceiling")).toContainText("Off");
  await expect(card(page).locator("p.text-content")).toHaveText("1 of 2 living room lights are on");

  // Slider bound to $dim, then a button that runs four mutations and a custom action
  await card(page).locator('input[type="range"]').fill("40");
  await expect(card(page).locator(".slider output")).toContainText("40");
  await card(page).locator("button.btn", { hasText: "Start movie" }).click();
  const ambient = await waitFor(
    () => state("light.living_room_rgbww_lights"),
    (s) => s.state === "on" && Math.abs((s.attributes.brightness ?? 0) - 102) <= 2,
  );
  expect(ambient.attributes.brightness).toBeGreaterThan(95);
  await waitFor(() => state("cover.living_room_window"), (s) => s.state === "closing" || s.state === "closed");
  await expect(page.locator("ha-toast, notification-manager").first()).toContainText("Movie mode on", { timeout: 10_000 });
  await expect(tile(page, "Ambient")).toContainText("40");
  expect(errors).toEqual([]);
});

test("a follow-up patch merges into the panel while it streams", async ({ page }) => {
  await open(page, "/openui-demo/replay");
  await done(page);
  await card(page).locator("button.suggestion", { hasText: "Add the kitchen for snacks" }).click();
  await expect(pill(page)).toHaveText("Streaming");
  await done(page);
  await expect(card(page).locator("hui-heading-card").filter({ hasText: "Snack run" })).toHaveCount(1);
  // Everything from before is still there
  await expect(card(page).locator("hui-tile-card")).toHaveCount(7);
  await expect(card(page).locator(".panel-head p")).toHaveText("Living Room + kitchen");
  await tile(page, "Kitchen").first().locator("ha-tile-icon").click();
  await waitFor(() => state("light.kitchen_lights"), (s) => s.state === "on");
  await page.screenshot({ path: `${SHOTS}/movie-night-edit.png`, fullPage: true });
});

test("climate: queries fill stats, a chart and a table; native thermostats", async ({ page }) => {
  await open(page, "/openui-demo/climate");
  await done(page);
  await expect(card(page).locator("hui-thermostat-card")).toHaveCount(2);
  await expect(card(page).locator(".stat").first()).toContainText("15.6");
  await expect(card(page).locator(".chart path.line")).toHaveCount(1);
  // The y axis has round, readable ticks and the unit as its title; the garden series moves
  await expect(card(page).locator(".chart .axis-title")).toHaveText("°C");
  const ticks = await card(page).locator(".chart text.tick").allTextContents();
  expect(ticks.length).toBeGreaterThan(5);
  await expect(card(page).locator("tbody tr")).toHaveCount(3);
  await expect(card(page).locator("hui-history-graph-card")).toHaveCount(1);
  await page.screenshot({ path: `${SHOTS}/climate.png`, fullPage: true });
});

test("bedtime: @Each lists lights that are on; one button turns them all off", async ({ page }) => {
  await open(page, "/openui-demo/bedtime");
  await done(page);
  await expect(card(page).locator(".callout")).toContainText("2 lights are still on");
  await page.screenshot({ path: `${SHOTS}/bedtime.png`, fullPage: true });
  await card(page).locator("button.btn", { hasText: "Turn all off" }).click();
  await waitFor(() => state("light.ceiling_lights"), (s) => s.state === "off");
  await waitFor(() => state("light.living_room_rgbww_lights"), (s) => s.state === "off");
  await expect(card(page).locator(".callout")).toContainText("All lights are off");
  await expect(card(page).locator("p.text-content", { hasText: "Nothing left on" })).toHaveCount(1);

  // The form checks its fields before anything is sent
  await card(page).locator("button.btn", { hasText: "Save wake-up" }).click();
  await expect(card(page).locator(".error-text")).toHaveCount(1);
  await card(page).locator('input[name="time"]').fill("06:45");
  await expect(card(page).locator(".error-text")).toHaveCount(0);
});

test("showcase: every component renders with no issues", async ({ page }) => {
  const errors = watchErrors(page);
  await open(page, "/openui-demo/showcase");
  await done(page);
  for (const el of [
    "hui-tile-card",
    "hui-button-card",
    "hui-gauge-card",
    "hui-light-card",
    "hui-thermostat-card",
    "hui-media-control-card",
    "hui-entities-card",
    "hui-glance-card",
    "hui-sensor-card",
    "hui-history-graph-card",
    "hui-weather-forecast-card",
    "hui-area-card",
    "hui-heading-card",
    "hui-markdown-card",
  ])
    await expect(card(page).locator(el).first(), el).toBeAttached();
  await expect(card(page).locator(".issues")).toHaveCount(0);
  await expect(card(page).locator(".tab-panel .chart svg")).toHaveCount(1);
  await expect(card(page).locator(".stat")).toHaveCount(3);
  await card(page).locator(".tab", { hasText: "Lights" }).click();
  await expect(card(page).locator(".tab-panel path.slice")).toHaveCount(2);
  // State-bound controls: the text follows the toggle and slider
  await card(page).locator('input[name="guest"]').check();
  await card(page).locator('input[name="level"]').fill("30");
  await expect(card(page).locator("p.text-content", { hasText: "Guests are over" })).toContainText("30%");
  await card(page).locator("button.btn", { hasText: "Set kitchen" }).click();
  await waitFor(
    () => state("light.kitchen_lights"),
    (s) => s.state === "on" && Math.abs((s.attributes.brightness ?? 0) - 77) <= 2,
  );
  // @Reset puts the declared defaults back
  await card(page).locator("button.btn", { hasText: "Reset" }).click();
  await expect(card(page).locator(".slider output")).toContainText("60");
  // @MoreInfo opens Home Assistant's own dialog
  await card(page).locator("button.btn", { hasText: "Details" }).click();
  await expect(page.locator("ha-more-info-dialog")).toBeAttached();
  await page.keyboard.press("Escape");
  await page.screenshot({ path: `${SHOTS}/showcase.png`, fullPage: true });
  expect(errors).toEqual([]);
});

test("without a Gateway key, the Ask chips play saved answers and free text gets a note", async ({ page }) => {
  await open(page, "/openui-demo/ask");
  await expect(card(page).locator(".pill")).toHaveText(/Replays only|Live/);
  test.skip((await card(page).locator(".pill").textContent()) === "Live", "a key is set");
  await card(page).locator("button.suggestion", { hasText: "How warm is the house?" }).click();
  await expect(card(page).locator(".panel-head h2")).toHaveText("How warm is the house?");
  await expect(card(page).locator(".error")).toHaveCount(0);
  await expect(pill(page)).toHaveText("Replays only", { timeout: 30_000 });
  await card(page).locator("input.ask-input").fill("Something no replay knows");
  await card(page).locator('input[type="checkbox"]').first().uncheck();
  await card(page).locator("button.send").click();
  await expect(card(page).locator(".note")).toContainText("Live answers need an OpenUI Gateway key");
  await expect(card(page).locator(".error")).toHaveCount(0);
});

test("the standard library view: a standard-prompt program (root Stack) renders fully", async ({ page }) => {
  const errors = watchErrors(page);
  // A half-written image src ("/stati") must never be fetched while the program streams
  const missing: string[] = [];
  page.on("response", (r) => r.status() === 404 && missing.push(r.url()));
  await open(page, "/openui-demo/standard");
  await done(page);
  await expect(card(page).locator(".issues")).toHaveCount(0);
  for (const sel of [".std-card", ".tabs", ".accordion", ".card-block", ".code-block", "table", "form", ".chips", ".slider.range", ".carousel", "dialog.modal"])
    await expect(card(page).locator(sel).first(), sel).toBeAttached();
  await expect(card(page).locator("ha-icon.icon").first()).toBeAttached();
  await page.screenshot({ path: `${SHOTS}/standard.png`, fullPage: true });
  await card(page).locator("button.btn", { hasText: "Open summary" }).click();
  await expect(card(page).locator("dialog.modal")).toHaveJSProperty("open", true);
  await page.screenshot({ path: `${SHOTS}/standard-modal.png` });
  await card(page).locator("dialog.modal button.btn", { hasText: "Close" }).click();
  await expect(card(page).locator("dialog.modal")).toHaveJSProperty("open", false);
  expect(errors).toEqual([]);
  expect(missing).toEqual([]);
});

/** Section headings' y positions while a replay streams: each must stay where it first appeared. */
async function headingMoves(page: Page) {
  const first = new Map<number, number>();
  let moved = 0;
  const texts = new Set<string>();
  const sample = async () => {
    for (const t of await card(page).locator("p.text-content").allTextContents()) texts.add(t);
    const ys = await card(page).locator("hui-heading-card").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().y));
    ys.forEach((y, i) => {
      if (!first.has(i)) first.set(i, y);
      moved = Math.max(moved, Math.abs(y - first.get(i)!));
    });
  };
  while ((await pill(page).textContent()) === "Streaming") {
    await sample();
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(1500); // queries resolve, native cards settle
  await sample();
  return { moved, headings: first.size, texts: [...texts] };
}

for (const [view, headings] of [
  ["replay", 4],
  ["climate", 2],
] as const) {
  test(`the layout holds still while ${view} streams: no default data, no jumps`, async ({ page }) => {
    await open(page, `/openui-demo/${view}`);
    await expect(pill(page)).toHaveText("Streaming");
    const top = await card(page).locator("ha-card > div.body").boundingBox();
    const { moved, headings: seen, texts } = await headingMoves(page);
    expect(texts.filter((t) => t.includes("0 of 0"))).toEqual([]);
    expect(seen).toBe(headings);
    expect(moved).toBeLessThanOrEqual(1);
    // The chips row under the input keeps its height: the panel never moves down at the end
    const after = await card(page).locator("ha-card > div.body").boundingBox();
    expect(Math.abs(after!.y - top!.y)).toBeLessThanOrEqual(1);
  });
}

test.afterAll(async () => {
  await call("light", "turn_on", { entity_id: ["light.living_room_rgbww_lights", "light.ceiling_lights"] });
});
