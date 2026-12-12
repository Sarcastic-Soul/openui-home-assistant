/**
 * One real model call through OpenUI Gateway (skipped unless OPENUI_LIVE=1 and the container was
 * started with OPENUI_LIVE=1 npm run ha:up). Saves what the model wrote to screenshots/live-*.oui.
 */
import fs from "node:fs";
import { expect, test } from "@playwright/test";
import { card, open, signIn } from "./ha-page";
import { resetHome } from "./home";

test.skip(process.env.OPENUI_LIVE !== "1", "live model calls only with OPENUI_LIVE=1");

test("a live answer streams into native cards", async ({ page, context }) => {
  test.setTimeout(180_000);
  await signIn(context);
  await resetHome();
  await open(page, "/openui-demo/ask");
  await expect(card(page).locator(".pill")).toHaveText("Live");
  const prompt = process.env.OPENUI_PROMPT ?? "Movie night in the living room";
  await card(page).locator("input.ask-input").fill(prompt);
  await card(page).locator("button.send").click();
  await expect(card(page).locator(".pill")).toHaveText("Streaming", { timeout: 30_000 });
  // Count how the panel grows while the answer streams
  const frames = new Set<number>();
  while ((await card(page).locator(".pill").textContent()) === "Streaming") {
    frames.add(await card(page).locator("openui-ha-card, .oui").count());
    if (frames.size === 3) await page.screenshot({ path: "screenshots/live-streaming.png" });
    await page.waitForTimeout(250);
  }
  const text = await card(page).evaluate((el: any) => el._response as string);
  const error = await card(page).locator(".error").count();
  const slug = prompt.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40);
  fs.writeFileSync(`screenshots/live-${slug}.oui`, text);
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `screenshots/live-${slug}.png`, fullPage: true });
  console.log(`frames while streaming: ${[...frames].join(", ")}; error box: ${error}`);
  expect(error).toBe(0);
  expect(frames.size).toBeGreaterThan(2);
  await expect(card(page).locator(".panel")).toHaveCount(1);
});

test("a live follow-up is answered as a patch and merged into the panel", async ({ page, context }) => {
  test.setTimeout(180_000);
  await signIn(context);
  await resetHome();
  // Start from a saved model answer, so this test costs one model call
  const program = fs.readFileSync("custom_components/openui/replays/model-movie-night.oui", "utf8");
  await context.addInitScript((value) => {
    localStorage.setItem(
      "openui-card:v1:/openui-demo/ask:Ask your home",
      JSON.stringify({ program: value, asked: "Movie night in the living room" }),
    );
  }, program);
  await open(page, "/openui-demo/ask");
  await expect(card(page).locator(".pill")).toHaveText("Live");
  await expect(card(page).locator("hui-tile-card").first()).toBeAttached();
  const prompt = process.env.OPENUI_EDIT_PROMPT ?? "Also add the kitchen lights and the kitchen speaker";
  await card(page).locator("input.ask-input").fill(prompt);
  await card(page).locator("button.send").click();
  await expect(card(page).locator(".pill")).toHaveText("Streaming", { timeout: 30_000 });
  await expect(card(page).locator(".pill")).toHaveText("Live", { timeout: 120_000 });
  const text = await card(page).evaluate((el: any) => el._response as string);
  fs.writeFileSync("screenshots/live-edit.oui", text);
  await page.waitForTimeout(2500);
  await page.screenshot({ path: "screenshots/live-edit.png", fullPage: true });
  expect(await card(page).locator(".error").count()).toBe(0);
  // The old panel is still there, and the kitchen joined it
  await expect(card(page).locator("hui-media-control-card").first()).toBeAttached();
  expect(text).toContain("light.kitchen_lights");
  expect(text).toContain("light.living_room_rgbww_lights");
});
