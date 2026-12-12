/**
 * The demo scenario for the video, played in a real browser with pauses a viewer can follow.
 * Runs only with DEMO=1 and records demo-video/*.webm (1280x800):
 *   DEMO=1 npx playwright test e2e/demo.spec.ts
 * Uses replays only (no model call). Needs the local Home Assistant (README, "Run it locally").
 * Movie night streams in about 4 s at normal speed. For a calmer recording play it slower:
 *   DEMO=1 DEMO_SPEED=0.5 npx playwright test e2e/demo.spec.ts
 * which opens every view with ?openui_speed=0.5 (the same URL works when recording by hand).
 */
import { expect, test, type Page } from "@playwright/test";
import { card, HA_URL, signIn } from "./ha-page";
import { resetHome, state, waitFor } from "./home";

// DEMO_SPEED=0.5 plays every replay at half speed, for a calmer recording
const SPEED = process.env.DEMO_SPEED ? `?openui_speed=${process.env.DEMO_SPEED}` : "";

test.skip(process.env.DEMO !== "1", "the demo runs only with DEMO=1");
test.use({ viewport: { width: 1280, height: 800 }, video: { mode: "on", size: { width: 1280, height: 800 } } });

const pause = (page: Page, ms: number) => page.waitForTimeout(ms);
const pill = (page: Page) => card(page).locator(".pill");
const tile = (page: Page, name: string) => card(page).locator("hui-tile-card").filter({ hasText: name });

async function streamDone(page: Page) {
  await expect(pill(page)).toHaveText("Replay", { timeout: 30_000 });
}

test("demo scenario", async ({ page, context }) => {
  test.setTimeout(180_000);
  await signIn(context);
  await resetHome();
  await page.goto(`${HA_URL}/openui-demo/replay${SPEED}`);
  // 1. The panel streams in, with the OpenUI Lang beside it
  await card(page).locator('button[aria-label="Show the OpenUI Lang"]').click();
  await card(page).locator('button[aria-label="Play again"]').click();
  await streamDone(page);
  await pause(page, 1500);
  await card(page).locator('button[aria-label="Show the OpenUI Lang"]').click();
  await pause(page, 1000);
  // 2. A native tile: tap the icon, the light goes off and the Query-driven text follows
  await tile(page, "Ceiling").locator("ha-tile-icon").click();
  await waitFor(() => state("light.ceiling_lights"), (s) => s.state === "off");
  await expect(card(page).locator("p.text")).toHaveText("1 of 2 living room lights are on");
  await pause(page, 1500);
  // 3. Slider bound to $dim, then one button runs four service calls
  const slider = card(page).locator('input[type="range"]');
  for (const v of ["20", "25", "30", "35", "40"]) {
    await slider.fill(v);
    await pause(page, 120);
  }
  await pause(page, 600);
  await card(page).locator("button.btn", { hasText: "Start movie" }).click();
  await expect(page.locator("ha-toast, notification-manager").first()).toContainText("Movie mode on");
  await pause(page, 2500);
  // 4. A follow-up patch merges into the panel while it streams
  await card(page).locator("button.suggestion", { hasText: "Add the kitchen" }).click();
  await streamDone(page);
  await card(page).locator("hui-heading-card").filter({ hasText: "Snack run" }).scrollIntoViewIfNeeded();
  await pause(page, 2500);
  // 5. Climate: queries feed stats, a chart and a table next to native thermostats
  await page.goto(`${HA_URL}/openui-demo/climate${SPEED}`);
  await streamDone(page);
  await pause(page, 1500);
  await page.mouse.wheel(0, 500);
  await pause(page, 2000);
  // 6. Bedtime: @Each lists what is on; one button turns it all off
  await page.goto(`${HA_URL}/openui-demo/bedtime${SPEED}`);
  await streamDone(page);
  await pause(page, 1500);
  await card(page).locator("button.btn", { hasText: "Turn all off" }).click();
  await expect(card(page).locator(".callout")).toContainText("All lights are off");
  await pause(page, 2500);
  // 7. Every component, in the dark theme the user picked
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto(`${HA_URL}/openui-demo/showcase${SPEED}`);
  await streamDone(page);
  await pause(page, 1500);
  for (let i = 0; i < 6; i++) {
    await page.mouse.wheel(0, 350);
    await pause(page, 700);
  }
  await pause(page, 1500);
});
