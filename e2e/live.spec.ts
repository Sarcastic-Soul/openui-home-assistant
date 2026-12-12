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
